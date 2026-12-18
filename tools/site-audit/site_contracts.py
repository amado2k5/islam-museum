#!/usr/bin/env python3
"""Exhaustive local build contracts, using one HTML document at a time and SQLite.

scan --root dist --db baseline.sqlite --partition ar
scan --root dist --db baseline.sqlite --partition shared
finalize --db baseline.sqlite --report baseline.json
compare --before baseline.sqlite --after candidate.sqlite --report comparison.json

No production requests. HTML parsing failures, missing partitions, and unscanned
files are never treated as a pass. Raw contracts and every issue remain in SQLite.
"""
import argparse
import collections
import functools
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tarfile
import time
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit
import xml.etree.ElementTree as ET
import zlib

LANGS = ('ar', 'en', 'ur', 'fr', 'es', 'tr', 'id')
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
CONTROLS = {'button','input','select','textarea','summary','audio','video','iframe','canvas'}
ASSET_ATTRS = {'img':('src','srcset'), 'script':('src',), 'link':('href',),
               'audio':('src',), 'video':('src','poster'), 'source':('src','srcset'),
               'track':('src',), 'iframe':('src',), 'object':('data',), 'embed':('src',)}
def norm(s): return re.sub(r'\s+', ' ', s).strip()
def dump(v): return json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(',',':'))
def digest(v): return hashlib.sha256(v).hexdigest()
def pack(v): return zlib.compress(dump(v).encode(), 6)
def unpack(v): return json.loads(zlib.decompress(v))
def attrs_semantic(attrs): return sorted((k,v) for k,v in attrs if k not in {'class','style'})

class Document(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.c = {k:[] for k in ('titles','headings','ids','named_anchors','links','forms','controls',
                                'scripts','islands','assets','metadata','jsonld','landmarks','texts')}
        self.stack=[]; self.captures=[]; self.script=None; self.script_text=[]
        self.base=None; self.main_depth=0; self.main_text=[]; self.body_text=[]
        self.active_links=[]; self.nav_label=None; self.menu_label=None; self.menu_group=None; self.group_text=None
        self.form=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag not in VOID: self.stack.append(tag)
        if tag=='html': self.c['html']=attrs_semantic(attrs)
        if 'id' in a: self.c['ids'].append(a['id'])
        if tag=='a' and 'name' in a: self.c['named_anchors'].append(a['name'])
        if tag=='nav': self.nav_label=a.get('aria-label') or a.get('id'); self.menu_label=None; self.menu_group=None
        if 'dd-group' in (a.get('class') or '').split(): self.group_text=[]
        if tag in {'a','area'}:
            link={'tag':tag,'attributes':attrs_semantic(attrs),'text':'','region':[t for t in self.stack if t in {'header','main','footer','nav','aside'}],
                  'navigation':self.nav_label if 'nav' in self.stack else None,
                  'menu':self.menu_label if 'nav' in self.stack else None,
                  'group':self.menu_group if 'nav' in self.stack else None}
            self.c['links'].append(link)
            if tag=='a': self.active_links.append([link,[]])
        if tag=='base': self.base=a.get('href')
        if tag=='form': self.form=attrs_semantic(attrs); self.c['forms'].append(self.form)
        if tag in CONTROLS: self.c['controls'].append({'tag':tag,'attributes':attrs_semantic(attrs),'form':self.form})
        if tag in {'main','nav','header','footer','aside'} or 'role' in a:
            self.c['landmarks'].append({'tag':tag,'attributes':attrs_semantic(attrs)})
        if tag=='meta' or (tag=='link' and set((a.get('rel') or '').split()) & {'canonical','alternate'}):
            self.c['metadata'].append({'tag':tag,'attributes':attrs_semantic(attrs)})
        if tag in ASSET_ATTRS:
            for key in ASSET_ATTRS[tag]:
                if a.get(key) is not None:
                    self.c['assets'].append({'tag':tag,'attribute':key,'url':a[key],
                                             'attributes':attrs_semantic(attrs)})
        if tag=='script': self.script=attrs_semantic(attrs); self.script_text=[]
        if tag.startswith('astro-') or any(k.startswith('client:') for k in a):
            self.c['islands'].append({'tag':tag,'attributes':attrs_semantic(attrs)})
            for key in ('component-url','renderer-url'):
                if a.get(key): self.c['assets'].append({'tag':tag,'attribute':key,'url':a[key],'attributes':attrs_semantic(attrs)})
        if tag in {'title','h1','h2','h3','h4','h5','h6','button','summary','label','option'}:
            self.captures.append([tag,a.get('id'),[],len(self.stack)])
        if tag=='main': self.main_depth+=1
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag,attrs)
        if tag not in VOID: self.handle_endtag(tag)
    def handle_data(self, data):
        if self.script is not None: self.script_text.append(data)
        if 'script' in self.stack or 'style' in self.stack: return
        for capture in self.captures: capture[2].append(data)
        for link,text in self.active_links: text.append(data)
        if self.group_text is not None: self.group_text.append(data)
        if 'body' in self.stack: self.body_text.append(data)
        if self.main_depth: self.main_text.append(data)
    def handle_endtag(self, tag):
        if tag=='a' and self.active_links:
            link,text=self.active_links.pop(); link['text']=norm(''.join(text))
        if tag=='li' and self.group_text is not None:
            self.menu_group=norm(''.join(self.group_text)); self.group_text=None
        if tag=='details': self.menu_label=None; self.menu_group=None
        if tag=='form': self.form=None
        if tag=='script' and self.script is not None:
            text=''.join(self.script_text); attrs=dict(self.script)
            if attrs.get('type')=='application/ld+json':
                try: self.c['jsonld'].append(json.loads(text))
                except json.JSONDecodeError as e: self.c['jsonld'].append({'invalid':text,'error':str(e)})
            else: self.c['scripts'].append({'attributes':self.script,'inline_sha256':digest(text.encode())})
            self.script=None; self.script_text=[]
        for i in range(len(self.captures)-1,-1,-1):
            cap=self.captures[i]
            if cap[0]==tag:
                item={'tag':tag,'id':cap[1],'text':norm(''.join(cap[2]))}
                if tag=='summary' and 'nav' in self.stack: self.menu_label=item['text']
                self.c['titles' if tag=='title' else 'headings' if re.fullmatch('h[1-6]',tag) else 'texts'].append(item)
                self.captures.pop(i); break
        if tag=='main': self.main_depth=max(0,self.main_depth-1)
        if tag in self.stack:
            self.stack=self.stack[:len(self.stack)-1-self.stack[::-1].index(tag)]
    def result(self):
        self.c['base']=self.base
        self.c['main_text_sha256']=digest(norm(''.join(self.main_text)).encode())
        self.c['body_text_sha256']=digest(norm(''.join(self.body_text)).encode())
        # Preserve document order: heading outlines, navigation and execution order
        # are contracts, not sets. Duplicate entries are kept as well.
        return self.c

def connect(path):
    db=sqlite3.connect(path)
    db.execute('PRAGMA journal_mode=WAL'); db.execute('PRAGMA synchronous=NORMAL')
    db.executescript('''
      CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS partitions(name TEXT PRIMARY KEY,root TEXT,files INTEGER,html INTEGER);
      CREATE TABLE IF NOT EXISTS files(path TEXT PRIMARY KEY,partition TEXT,size INTEGER,sha256 TEXT);
      CREATE TABLE IF NOT EXISTS pages(id INTEGER PRIMARY KEY,path TEXT UNIQUE,route TEXT UNIQUE,partition TEXT,
        sha256 TEXT,contract BLOB,ids BLOB,links BLOB,reach INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS edges(source INTEGER,target INTEGER,PRIMARY KEY(source,target)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS issues(kind TEXT,source TEXT,target TEXT,detail TEXT);
      CREATE TABLE IF NOT EXISTS redirects(source TEXT PRIMARY KEY,target TEXT,status INTEGER);
      CREATE TABLE IF NOT EXISTS sitemap(url TEXT PRIMARY KEY,contract BLOB);
      CREATE TABLE IF NOT EXISTS native_sets(sha TEXT PRIMARY KEY,contract BLOB);
      CREATE TABLE IF NOT EXISTS native_pages(path TEXT PRIMARY KEY,sha TEXT);
      CREATE TABLE IF NOT EXISTS queue(id INTEGER PRIMARY KEY,mask INTEGER);
    ''')
    db.execute("INSERT OR IGNORE INTO meta VALUES('schema','1')")
    db.commit()
    return db

def selected(path, partition):
    if partition=='all': return True
    first=path.split('/')[0]
    if partition=='sitemap': return first.startswith('sitemap')
    if partition=='shared': return first not in LANGS and not first.startswith('pagefind-') and not first.startswith('sitemap')
    return first in {partition,'pagefind-'+partition}

def route_for(path):
    if path=='index.html': return '/'
    if path.endswith('/index.html'): return '/'+path[:-10]
    return '/'+path

def input_files(args):
    """Yield one open binary file at a time; compressed tar never reaches disk."""
    if args.tar:
        archive=Path(args.tar).resolve()
        command=['zstd','-dc','--',str(archive)] if archive.name.endswith(('.zst','.zstd')) else ['cat',str(archive)]
        proc=subprocess.Popen(command,stdout=subprocess.PIPE)
        try:
            with tarfile.open(fileobj=proc.stdout,mode='r|') as tar:
                for member in tar:
                    tar.members.clear()  # tarfile otherwise retains every header, even in streaming mode
                    if member.isdir(): continue
                    if not member.isfile(): raise ValueError('Unsupported tar member: '+member.name)
                    path=member.name.removeprefix('./').removeprefix('dist/')
                    if path.startswith('/') or '..' in Path(path).parts: raise ValueError('Unsafe archive path: '+path)
                    if selected(path,args.partition):
                        with tar.extractfile(member) as handle: yield path,member.size,handle
            if proc.wait()!=0: raise ValueError('Archive decompression failed')
        finally:
            if proc.poll() is None: proc.terminate(); proc.wait()
    else:
        root=Path(args.root).resolve()
        if not root.is_dir(): raise ValueError('Build directory does not exist')
        for directory,dirs,files in os.walk(root):
            dirs.sort(); files.sort()
            for name in files:
                file=Path(directory)/name; path=file.relative_to(root).as_posix()
                if not selected(path,args.partition): continue
                if file.is_symlink(): raise ValueError('Symlink in build: '+path)
                with file.open('rb') as handle: yield path,file.stat().st_size,handle

def scan(args):
    started=time.monotonic()
    root=Path(args.tar or args.root).resolve(); db=connect(args.db)
    db.execute("INSERT OR REPLACE INTO meta VALUES('scanner-sha256',?)",(digest(Path(__file__).read_bytes()),))
    if db.execute('SELECT 1 FROM partitions WHERE name=?',(args.partition,)).fetchone():
        raise ValueError('Partition already scanned; use a fresh snapshot database to prevent stale routes')
    n=html=0
    for path,size,handle in input_files(args):
            name=Path(path).name
            sha=hashlib.sha256()
            chunks=[]
            xml=ET.XMLPullParser(events=('end',)) if name.startswith('sitemap') and name.endswith('.xml') else None
            for chunk in iter(lambda: handle.read(1024*1024),b''):
                sha.update(chunk)
                if path.endswith('.html') or name=='_redirects': chunks.append(chunk)
                if xml:
                    xml.feed(chunk)
                    for _,elem in xml.read_events():
                        if elem.tag.rsplit('}',1)[-1]=='url':
                            loc=next((child.text for child in elem if child.tag.rsplit('}',1)[-1]=='loc'),None)
                            if not loc: raise ValueError('Sitemap URL without loc in '+path)
                            contract=[{'tag':child.tag,'text':child.text,'attributes':child.attrib} for child in elem]
                            db.execute('INSERT INTO sitemap VALUES(?,?)',(loc,pack(contract)))
                            elem.clear()
            if xml: xml.close()
            existing=db.execute('SELECT sha256 FROM files WHERE path=?',(path,)).fetchone()
            if existing and existing[0]!=sha.hexdigest(): raise ValueError('Conflicting partition bytes: '+path)
            db.execute('INSERT OR IGNORE INTO files VALUES(?,?,?,?)',(path,args.partition,size,sha.hexdigest()))
            if path.endswith('.html'):
                parser=Document(); parser.feed(b''.join(chunks).decode('utf-8',errors='strict')); parser.close()
                c=parser.result(); links=[]
                for link in c['links']:
                    a=dict(link['attributes'])
                    if 'href' in a: links.append(a['href'])
                db.execute('INSERT OR IGNORE INTO pages(path,route,partition,sha256,contract,ids,links) VALUES(?,?,?,?,?,?,?)',
                    (path,route_for(path),args.partition,digest(dump(c).encode()),pack(c),
                     pack(sorted(set(c['ids']+c['named_anchors']))),pack(sorted(set(links)))))
                html+=1
            elif name=='_redirects':
                for line in b''.join(chunks).decode('utf-8',errors='strict').splitlines():
                    words=line.split()
                    if not words or words[0].startswith('#'): continue
                    if len(words)<2: raise ValueError('Invalid redirect: '+line)
                    db.execute('INSERT OR REPLACE INTO redirects VALUES(?,?,?)',(words[0],words[1],int(words[2]) if len(words)>2 else 301))
            n+=1
            if n%1000==0: db.commit()
            if n%10000==0: print(f'scanned {n} files, {html} HTML',flush=True)
    if not n: raise ValueError('Empty partition: '+args.partition)
    if args.tar:
        archive_sha=hashlib.sha256()
        with root.open('rb') as handle:
            for chunk in iter(lambda:handle.read(1024*1024),b''): archive_sha.update(chunk)
        db.execute('INSERT OR REPLACE INTO meta VALUES(?,?)',('archive:'+args.partition,dump({'path':str(root),'bytes':root.stat().st_size,'sha256':archive_sha.hexdigest()})))
    db.execute('INSERT INTO partitions VALUES(?,?,?,?)',(args.partition,str(root),n,html)); db.commit()
    print(dump({'partition':args.partition,'files':n,'html':html,'db':args.db,'seconds':round(time.monotonic()-started,3)}))

def merge(args):
    db=connect(args.db)
    for source in args.input:
        db.execute('ATTACH DATABASE ? AS part',(str(Path(source).resolve()),))
        if not db.execute('SELECT 1 FROM part.partitions').fetchone(): raise ValueError('Unfinished partition: '+source)
        existing=db.execute("SELECT value FROM meta WHERE key='scanner-sha256'").fetchone()
        incoming=db.execute("SELECT value FROM part.meta WHERE key='scanner-sha256'").fetchone()
        if existing and incoming!=existing: raise ValueError('Different scanner versions: '+source)
        if db.execute('SELECT 1 FROM partitions a JOIN part.partitions b ON a.name=b.name').fetchone(): raise ValueError('Duplicate partition: '+source)
        if db.execute('SELECT 1 FROM files a JOIN part.files b ON a.path=b.path WHERE a.sha256 != b.sha256').fetchone(): raise ValueError('Conflicting file bytes: '+source)
        db.execute('INSERT OR IGNORE INTO files SELECT * FROM part.files')
        db.execute('INSERT INTO pages(path,route,partition,sha256,contract,ids,links) SELECT path,route,partition,sha256,contract,ids,links FROM part.pages')
        db.execute('INSERT INTO partitions SELECT * FROM part.partitions')
        db.execute('INSERT OR IGNORE INTO redirects SELECT * FROM part.redirects')
        db.execute('INSERT OR IGNORE INTO sitemap SELECT * FROM part.sitemap')
        db.execute("INSERT OR IGNORE INTO meta SELECT * FROM part.meta WHERE key != 'finalized'")
        db.commit(); db.execute('DETACH DATABASE part')
        print('merged '+source,flush=True)

def finalize(args):
    started=time.monotonic()
    db=connect(args.db)
    audit=connect(args.edge_db) if args.edge_db else db
    if args.edge_db and not args.check_partition:raise ValueError('--edge-db requires --check-partition')
    if args.native:
        for file in args.native:
            db.execute('ATTACH DATABASE ? AS native',(str(Path(file).resolve()),))
            db.execute('INSERT OR IGNORE INTO native_sets SELECT * FROM native.native_sets')
            db.execute('INSERT OR REPLACE INTO native_pages SELECT * FROM native.native_pages')
            db.commit();db.execute('DETACH DATABASE native')
    parts={r[0] for r in db.execute('SELECT name FROM partitions')}
    missing=[] if 'all' in parts else sorted(set(LANGS+('shared','sitemap'))-parts)
    if args.aliases:
        aliases=json.loads(Path(args.aliases).read_text())
        for former,current in aliases.items():
            for lang in LANGS:
                db.execute('INSERT OR IGNORE INTO redirects VALUES(?,?,301)',('/'+lang+'/'+former+'/', '/'+lang+'/'+current+'/'))
        db.execute("INSERT OR REPLACE INTO meta VALUES('aliases-sha256',?)",(digest(Path(args.aliases).read_bytes()),))
    audit.execute('DELETE FROM issues'); audit.execute('DELETE FROM edges')
    if not args.edge_db:
        db.execute('DELETE FROM queue'); db.execute('UPDATE pages SET reach=0 WHERE reach!=0')
    if args.prechecked:
        covered=set()
        for file in args.prechecked:
            db.execute('ATTACH DATABASE ? AS checked',(str(Path(file).resolve()),))
            row=db.execute("SELECT value FROM checked.meta WHERE key='checked-partition'").fetchone()
            if not row:raise ValueError('Incomplete audit '+file)
            checked=json.loads(row[0]);part=checked['partition']
            if checked.get('source_db')!=str(Path(args.db).resolve()):raise ValueError('Audit belongs to a different source DB')
            if part in covered:raise ValueError('Duplicate checked partition '+part)
            covered.add(part)
            expected=db.execute('SELECT count(*) FROM pages WHERE partition=?',(part,)).fetchone()[0]
            if expected!=checked['pages']:raise ValueError('Wrong page count for '+part)
            db.execute('INSERT INTO edges SELECT * FROM checked.edges')
            db.execute('INSERT INTO issues SELECT * FROM checked.issues')
            db.commit();db.execute('DETACH DATABASE checked')
        wanted={x[0] for x in db.execute('SELECT DISTINCT partition FROM pages')}
        if covered!=wanted:raise ValueError('Incomplete checked partitions '+str(wanted-covered))
    redirects=list(db.execute('SELECT source,target,status FROM redirects'))
    dynamic=[]; exact={}
    for source,target,status in redirects:
        if '*' in source or ':' in source:
            tokens=re.split(r'(\*|:[A-Za-z_]\w*)',source); names=[]; pattern=''
            for token in tokens:
                if token=='*': names.append('splat'); pattern+='(.*)'
                elif token.startswith(':'): names.append(token[1:]); pattern+='([^/]+)'
                else: pattern+=re.escape(token)
            dynamic.append((re.compile('^'+pattern+'$'),names,target))
        else: exact[source]=target
    def redirect(path):
        if path in exact: return exact[path]
        for pattern,names,target in dynamic:
            match=pattern.match(path)
            if match:
                values=dict(zip(names,match.groups()))
                return re.sub(r':(\w+)',lambda m:values.get(m[1],m[0]),target)
        return None
    @functools.lru_cache(maxsize=100000)
    def resolve(path):
        seen=set()
        for _ in range(32):
            if path in seen: return ('redirect-loop',None,path)
            seen.add(path)
            to=redirect(path)
            if to:
                u=urlsplit(urljoin(args.origin,path)); v=urlsplit(urljoin(args.origin,to))
                if v.netloc!=u.netloc: return ('external',None,to)
                path=unquote(v.path); continue
            candidates=[path]
            if path.endswith('/index.html'): candidates.append(path[:-10])
            if not path.endswith('/') and not Path(path).suffix: candidates.append(path+'/')
            for candidate in candidates:
                row=db.execute('SELECT id FROM pages WHERE route=?',(candidate,)).fetchone()
                if row: return ('page',row[0],candidate)
            file=path.lstrip('/')
            if db.execute('SELECT 1 FROM files WHERE path=?',(file,)).fetchone(): return ('asset',None,path)
            return ('missing',None,path)
        return ('redirect-limit',None,path)
    @functools.lru_cache(maxsize=2000)
    def anchors(page): return set(unpack(db.execute('SELECT ids FROM pages WHERE id=?',(page,)).fetchone()[0]))
    host=urlsplit(args.origin).netloc
    @functools.lru_cache(maxsize=100000)
    def url_parts(raw): return urlsplit(raw)
    def link_url(raw,base):
        # Generated menus repeat hundreds of root-relative and absolute URLs on
        # every page. Parse those once, without rebuilding their unchanged base.
        if raw.startswith('/') and not raw.startswith('//'): return url_parts(raw)
        if raw.startswith(('https://','http://')): return url_parts(raw)
        return url_parts(urljoin(base,raw))
    def issue(kind,source,target,detail=''): audit.execute('INSERT INTO issues VALUES(?,?,?,?)',(kind,source,target,detail))
    checked_pages=0
    rows=[] if args.prechecked else db.execute('SELECT id,route,contract,links FROM pages'+(' WHERE partition=?' if args.check_partition else '')+' ORDER BY id', (args.check_partition,) if args.check_partition else ())
    for row in rows:
        checked_pages+=1
        pid,route,blob,links=row; c=unpack(blob)
        base=urljoin(args.origin,route)
        if c.get('base'):base=urljoin(base,c['base'])
        base_host=url_parts(base).netloc
        for value,count in collections.Counter(c['ids']).items():
            if count>1: issue('duplicate-id',route,value,str(count))
        if any(isinstance(v,dict) and 'invalid' in v for v in c['jsonld']): issue('invalid-jsonld',route,'')
        anchor_targets=unpack(links)+[dict(link['attributes'])['xlink:href'] for link in c['links'] if 'xlink:href' in dict(link['attributes'])]
        for raw in anchor_targets:
            if raw is None or raw=='': issue('empty-href',route,str(raw)); continue
            url=link_url(raw,base)
            if (url.scheme and url.scheme not in {'http','https'}) or ((url.netloc or base_host)!=host): continue
            status,tid,dest=resolve(unquote(url.path))
            if status in {'missing','redirect-loop','redirect-limit'}: issue(status,route,raw,dest)
            if status=='page':
                audit.execute('INSERT OR IGNORE INTO edges VALUES(?,?)',(pid,tid))
                fragment=unquote(url.fragment)
                if fragment and fragment not in anchors(tid) and not fragment.startswith(':~:text='):
                    issue('missing-fragment',route,raw,dest+'#'+fragment)
        for asset in c['assets']:
            # Alternate/canonical links are metadata, not fetched assets.
            attr=dict(asset['attributes']); rel=set((attr.get('rel') or '').split())
            if asset['tag']=='link' and rel & {'alternate','canonical'}: continue
            urls=[asset['url']]
            if asset['attribute']=='srcset':
                # Inline data URLs contain commas, and have no local file contract.
                urls=[] if asset['url'].lstrip().startswith('data:') else [part.strip().split()[0] for part in asset['url'].split(',') if part.strip()]
            for raw in urls:
                url=link_url(raw,base)
                if (url.scheme and url.scheme not in {'http','https'}) or ((url.netloc or base_host)!=host): continue
                status,_,dest=resolve(unquote(url.path))
                if status in {'missing','redirect-loop','redirect-limit'}: issue('asset-'+status,route,raw,dest)
        for meta in c['metadata']:
            attrs=dict(meta['attributes'])
            if meta['tag']!='link' or attrs.get('rel') not in {'canonical','alternate'} or not attrs.get('href'): continue
            url=link_url(attrs['href'],base)
            if (url.scheme and url.scheme not in {'http','https'}) or ((url.netloc or base_host)!=host): continue
            state,_,dest=resolve(unquote(url.path))
            if state in {'missing','redirect-loop','redirect-limit'}: issue(attrs['rel']+'-'+state,route,attrs['href'],dest)
        if checked_pages%1000==0: audit.commit()
        if checked_pages%10000==0: print(f'checked {checked_pages} pages',flush=True)
    if args.edge_db:
        result={'partition':args.check_partition,'pages':checked_pages,'source_db':str(Path(args.db).resolve()),'seconds':round(time.monotonic()-started,3)}
        audit.execute("INSERT OR REPLACE INTO meta VALUES('checked-partition',?)",(dump(result),));audit.commit()
        Path(args.report).write_text(json.dumps(result,indent=2)+'\n');print(dump(result));return 0
    # Check redirect graphs even where no current page links to the legacy URL.
    for source,target,status in redirects:
        if '*' in source or ':' in source: continue
        state,_,dest=resolve(source)
        if state in {'missing','redirect-loop','redirect-limit'}: issue('redirect-'+state,source,target,dest)
    for (url,) in db.execute('SELECT url FROM sitemap'):
        parsed=urlsplit(url)
        if parsed.netloc!=host: issue('sitemap-external-origin','sitemap',url); continue
        state,_,dest=resolve(unquote(parsed.path))
        if state!='page': issue('sitemap-'+state,'sitemap',url,dest)
    if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='sitemap_indexes'").fetchone():
        for source,url in db.execute('SELECT source,url FROM sitemap_indexes'):
            parsed=urlsplit(url)
            if parsed.netloc!=host: issue('sitemap-index-external-origin',source,url); continue
            state,_,dest=resolve(unquote(parsed.path))
            if state!='asset': issue('sitemap-index-'+state,source,url,dest)
    # Actual-anchor propagation from explicit application entries, or the seven locale roots.
    explicit_roots=getattr(args,'seed_route',None)
    root_items=[(path,path) for path in explicit_roots] if explicit_roots else [(lang,'/'+lang+'/') for lang in LANGS]
    if len(root_items)>62: raise ValueError('At most 62 entry routes fit in the reachability mask')
    for i,(label,path) in enumerate(root_items):
        state,pid,_=resolve(path)
        if state=='page': db.execute('INSERT INTO queue VALUES(?,?) ON CONFLICT(id) DO UPDATE SET mask=mask|excluded.mask',(pid,1<<i))
        else: issue('missing-entry-root' if explicit_roots else 'missing-locale-root',path,'','')
    propagated=0
    while True:
        batch=db.execute('SELECT id,mask FROM queue LIMIT 1000').fetchall()
        if not batch: break
        for pid,_ in batch:
            pending=db.execute('SELECT mask FROM queue WHERE id=?',(pid,)).fetchone()
            if not pending: continue
            mask=pending[0]
            db.execute('DELETE FROM queue WHERE id=?',(pid,))
            current=db.execute('SELECT reach FROM pages WHERE id=?',(pid,)).fetchone()[0]
            delta=mask & ~current
            if not delta: continue
            db.execute('UPDATE pages SET reach=reach|? WHERE id=?',(delta,pid))
            db.execute('''INSERT INTO queue SELECT e.target, ? FROM edges e JOIN pages p ON p.id=e.target
                WHERE e.source=? AND (p.reach & ?) != ?
                ON CONFLICT(id) DO UPDATE SET mask=mask|excluded.mask''',(delta,pid,delta,delta))
        db.commit()
        propagated+=len(batch)
        if propagated%10000==0: print(f'propagated {propagated} reachability updates',flush=True)
    summary={'schema':1,'complete':not missing,'missing_partitions':missing,
             'files':db.execute('SELECT count(*) FROM files').fetchone()[0],
             'pages':db.execute('SELECT count(*) FROM pages').fetchone()[0],
             'anchor_edges':db.execute('SELECT count(*) FROM edges').fetchone()[0],
             'sitemap_urls':db.execute('SELECT count(*) FROM sitemap').fetchone()[0],
             'native_semantics_pages':db.execute('SELECT count(*) FROM native_pages n JOIN pages p ON p.path=n.path').fetchone()[0],
             'issues':dict(db.execute('SELECT kind,count(*) FROM issues GROUP BY kind')),
             'archive_provenance':{key:json.loads(value) for key,value in db.execute("SELECT key,value FROM meta WHERE key LIKE 'archive:%'")},
             'aliases_included':bool(db.execute("SELECT 1 FROM meta WHERE key='aliases-sha256'").fetchone()),
             'entry_roots':dict(root_items),'entry_order':[path for label,path in root_items],
             'reachability':{label:db.execute('SELECT count(*) FROM pages WHERE reach & ? != 0',(1<<i,)).fetchone()[0] for i,(label,path) in enumerate(root_items)},
             'unlinked':db.execute('SELECT count(*) FROM pages WHERE reach=0').fetchone()[0]}
    summary['seconds']=round(time.monotonic()-started,3)
    db.execute("INSERT OR REPLACE INTO meta VALUES('finalized',?)",(dump(summary),)); db.commit()
    Path(args.report).write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
    print(dump(summary))
    return 0 if summary['complete'] else 2

def compare(args):
    # The frozen baseline is evidence. Comparing must not add indexes, migrate
    # its schema or alter its bytes; candidate comparison tables live only in b.
    a=sqlite3.connect(Path(args.before).resolve().as_uri()+'?mode=ro',uri=True)
    b=connect(args.after)
    report={'schema':1,'changes':collections.Counter(),'examples':{},'static_contract_pass':False}
    def change(kind,path,detail=None):
        report['changes'][kind]+=1
        bucket=report['examples'].setdefault(kind,[])
        if len(bucket)<args.examples: bucket.append({'path':path,'detail':detail})
    # Persist ALL differences, not just the bounded examples printed in JSON.
    b.execute("INSERT OR REPLACE INTO meta VALUES('comparison-complete','false')")
    b.commit()
    comparison_records=0
    b.execute('DROP TABLE IF EXISTS comparison'); b.execute('DROP TABLE IF EXISTS comparison_details')
    b.execute('CREATE TABLE comparison(kind TEXT,path TEXT,detail_sha TEXT)')
    b.execute('CREATE TABLE comparison_details(sha TEXT PRIMARY KEY,detail BLOB)')
    @functools.lru_cache(maxsize=4096)
    def detail_key(raw):
        encoded=raw.encode(); sha=digest(encoded)
        b.execute('INSERT OR IGNORE INTO comparison_details VALUES(?,?)',(sha,zlib.compress(encoded,6)))
        return sha
    def record(kind,path,detail=None):
        nonlocal comparison_records
        change(kind,path,detail); b.execute('INSERT INTO comparison VALUES(?,?,?)',(kind,path,detail_key(dump(detail))))
        comparison_records+=1
        # Candidate-only commits bound WAL growth; partial results remain explicitly incomplete.
        if comparison_records%10000==0:
            b.commit()
            print(f'compared {comparison_records} differences',flush=True)
    for key,db in [('before',a),('after',b)]:
        row=db.execute("SELECT value FROM meta WHERE key='finalized'").fetchone()
        report[key]=json.loads(row[0]) if row else {'complete':False,'error':'not finalized'}
        report[key]['bytes']={ext:db.execute('SELECT coalesce(sum(size),0) FROM files WHERE path LIKE ?',('%.'+ext,)).fetchone()[0] for ext in ('html','js','css','woff2','webp')}
    if a.execute("SELECT value FROM meta WHERE key='scanner-sha256'").fetchone()!=b.execute("SELECT value FROM meta WHERE key='scanner-sha256'").fetchone():
        record('incompatible-scanner-version','snapshot')
    default_roots={lang:'/'+lang+'/' for lang in LANGS}
    if report['before'].get('entry_order',list(default_roots.values()))!=report['after'].get('entry_order',list(default_roots.values())):
        record('incompatible-entry-roots','snapshot')
    if a.execute("SELECT value FROM meta WHERE key='sitemap-supplement-sha256'").fetchone()!=b.execute("SELECT value FROM meta WHERE key='sitemap-supplement-sha256'").fetchone():
        record('incompatible-sitemap-supplement','snapshot')
    for path,sha,blob,reach in a.execute('SELECT path,sha256,contract,reach FROM pages'):
        other=b.execute('SELECT sha256,contract,reach FROM pages WHERE path=?',(path,)).fetchone()
        if not other: record('removed-route',path); continue
        if reach & ~other[2]: record('lost-reachability',path,{'before':reach,'after':other[2]})
        if sha!=other[0]:
            old=unpack(blob); new=unpack(other[1])
            for field in sorted(set(old)|set(new)):
                before,after=old.get(field),new.get(field)
                if before!=after:
                    if isinstance(before,list) and isinstance(after,list):
                        left=collections.Counter(map(dump,before));right=collections.Counter(map(dump,after))
                        removed=[json.loads(x) for x in (left-right).elements()]
                        added=[json.loads(x) for x in (right-left).elements()]
                        detail={'removed':removed,'added':added} if removed or added else {'order_before':before,'order_after':after}
                    else: detail={'before':before,'after':after}
                    record('contract:'+field,path,detail)
    for (path,) in b.execute('SELECT path FROM pages'):
        if not a.execute('SELECT 1 FROM pages WHERE path=?',(path,)).fetchone(): record('added-route',path)
    html_churn={'changed':0,'unchanged':0,'upload_bytes':0}
    for path,sha,size in b.execute("SELECT path,sha256,size FROM files WHERE path LIKE '%.html'"):
        old=a.execute('SELECT sha256 FROM files WHERE path=?',(path,)).fetchone()
        if not old or old[0]!=sha:
            html_churn['changed']+=1; html_churn['upload_bytes']+=size
        else: html_churn['unchanged']+=1
    report['rendered_html_churn']=html_churn
    for key in ('before','after'):
        if report[key].get('native_semantics_pages')!=report[key].get('pages'): record('incomplete-native-semantics',key)
    for path,sha in a.execute('SELECT path,sha FROM native_pages'):
        row=b.execute('SELECT sha FROM native_pages WHERE path=?',(path,)).fetchone()
        if row and row[0]!=sha:
            old=unpack(a.execute('SELECT contract FROM native_sets WHERE sha=?',(sha,)).fetchone()[0])
            new=unpack(b.execute('SELECT contract FROM native_sets WHERE sha=?',(row[0],)).fetchone()[0])
            record('contract:native-semantics',path,{'before':old,'after':new})
    for path,sha in a.execute("SELECT path,sha256 FROM files WHERE path NOT LIKE '%.html'"):
        row=b.execute('SELECT sha256 FROM files WHERE path=?',(path,)).fetchone()
        if not row: record('removed-file',path)
        elif sha!=row[0]: record('changed-file',path)
    for (path,) in b.execute("SELECT path FROM files WHERE path NOT LIKE '%.html'"):
        if not a.execute('SELECT 1 FROM files WHERE path=?',(path,)).fetchone(): record('added-file',path)
    for kind,source,target,detail in b.execute('SELECT kind,source,target,detail FROM issues'):
        if not a.execute('SELECT 1 FROM issues WHERE kind=? AND source=? AND target=? AND detail=?',(kind,source,target,detail)).fetchone():
            record('new-issue:'+kind,source,{'target':target,'detail':detail})
    for src,target,status in a.execute('SELECT source,target,status FROM redirects'):
        row=b.execute('SELECT target,status FROM redirects WHERE source=?',(src,)).fetchone()
        if row!=(target,status): record('redirect-change',src,{'before':[target,status],'after':row})
    for (src,) in b.execute('SELECT source FROM redirects'):
        if not a.execute('SELECT 1 FROM redirects WHERE source=?',(src,)).fetchone(): record('added-redirect',src)
    for url,contract in a.execute('SELECT url,contract FROM sitemap'):
        row=b.execute('SELECT contract FROM sitemap WHERE url=?',(url,)).fetchone()
        if not row: record('removed-sitemap-url',url)
        elif unpack(contract)!=unpack(row[0]): record('sitemap-contract-change',url)
    for (url,) in b.execute('SELECT url FROM sitemap'):
        if not a.execute('SELECT 1 FROM sitemap WHERE url=?',(url,)).fetchone(): record('added-sitemap-url',url)
    report['static_contract_pass']=bool(report['before']['complete'] and report['after']['complete'] and not report['changes'])
    report['comparison_storage']={'format':'compressed-deduplicated-v1','differences':b.execute('SELECT count(*) FROM comparison').fetchone()[0],'unique_details':b.execute('SELECT count(*) FROM comparison_details').fetchone()[0]}
    report['note']='Every difference is retained in candidate SQLite comparison table, joined by detail_sha to zlib JSON in comparison_details; export-differences writes exact JSONL. Intentional visual/script/text changes require explicit review; no automatic waiver. No runtime or browser equivalence is claimed.'
    b.execute("INSERT OR REPLACE INTO meta VALUES('comparison-complete','true')")
    b.commit(); a.commit()
    b.execute('PRAGMA wal_checkpoint(TRUNCATE)')
    Path(args.report).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n'); print(dump(report))
    return 0 if report['static_contract_pass'] else 1

def export_differences(args):
    db=connect(args.db)
    state=db.execute("SELECT value FROM meta WHERE key='comparison-complete'").fetchone()
    if state and state[0]!='true': raise ValueError('Comparison is incomplete; refusing a partial difference export')
    where=' WHERE c.kind=?' if args.kind else ''
    rows=db.execute('SELECT c.kind,c.path,d.detail FROM comparison c JOIN comparison_details d ON d.sha=c.detail_sha'+where,(args.kind,) if args.kind else ())
    count=0
    with Path(args.out).open('w') as f:
        for kind,path,raw in rows:
            f.write(dump({'kind':kind,'path':path,'detail':unpack(raw)})+'\n'); count+=1
    print(dump({'differences_exported':count,'file':args.out}))


def show(args):
    db=connect(args.db)
    row=db.execute('SELECT path,contract,reach FROM pages WHERE route=?',(args.route,)).fetchone()
    if not row: raise ValueError('No such emitted route: '+args.route)
    result={'route':args.route,'file':row[0],'reachability_mask':row[2],'contract':unpack(row[1])}
    Path(args.out).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

def main():
    p=argparse.ArgumentParser(description=__doc__); sub=p.add_subparsers(dest='command',required=True)
    s=sub.add_parser('scan'); source=s.add_mutually_exclusive_group(required=True)
    source.add_argument('--root'); source.add_argument('--tar'); s.add_argument('--db',required=True)
    s.add_argument('--partition',choices=LANGS+('shared','sitemap','all'),default='all')
    f=sub.add_parser('finalize'); f.add_argument('--db',required=True); f.add_argument('--report',required=True)
    f.add_argument('--origin',default='https://islam.museum')
    f.add_argument('--seed-route',action='append',help='Application entry route; repeat for multiple entries (defaults to seven locale roots)')
    f.add_argument('--aliases',help='JSON alias map from repository scanAliases(), frozen with data snapshot')
    f.add_argument('--native',nargs='+',help='Native/ARIA supplemental inventory database(s)')
    f.add_argument('--check-partition',help='Check only this stored partition into a separate audit DB')
    f.add_argument('--edge-db',help='Independent link/fragment audit output, without reachability')
    f.add_argument('--prechecked',nargs='+',help='Merge complete per-partition audits, then compute global reachability')
    c=sub.add_parser('compare'); c.add_argument('--before',required=True); c.add_argument('--after',required=True)
    c.add_argument('--report',required=True); c.add_argument('--examples',type=int,default=20)
    join=sub.add_parser('merge'); join.add_argument('--db',required=True); join.add_argument('--input',nargs='+',required=True)
    export=sub.add_parser('export-differences'); export.add_argument('--db',required=True); export.add_argument('--out',required=True); export.add_argument('--kind')
    page=sub.add_parser('show'); page.add_argument('--db',required=True); page.add_argument('--route',required=True); page.add_argument('--out',required=True)
    args=p.parse_args(); return globals()[args.command.replace('-','_')](args) or 0

if __name__=='__main__':
    sys.exit(main())
