#!/usr/bin/env python3
"""Supplement all HTML with native form/disclosure and generic ARIA attributes.

Regex selects well-quoted start tags; HTMLParser decodes their attributes. Text is
covered by the primary inventory. This also conservatively records HTML templates
inside inline scripts; primary script hashes independently preserve those scripts.
"""
import argparse,hashlib,json,re,sqlite3,subprocess,tarfile,time,zlib
from html.parser import HTMLParser
from pathlib import Path
TAGS={b'label',b'option',b'optgroup',b'output',b'progress',b'meter',b'details',b'fieldset',b'legend',b'datalist',b'use',b'image'}
TAG=re.compile(rb'<([A-Za-z][A-Za-z0-9:_-]*)\b(?:[^<>"\']|"[^"]*"|\'[^\']*\')*>')
ARIA=re.compile(rb'\s(?:aria-[\w-]+|role|tabindex|hidden|inert)(?:\s|=|>)',re.I)
class Tags(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.rows=[]
 def handle_starttag(self,tag,attrs):self.rows.append([tag,sorted((k,v) for k,v in attrs if k not in {'class','style'})])
 def handle_startendtag(self,tag,attrs):self.handle_starttag(tag,attrs)
def contract(raw):
 selected=[m[0] for m in TAG.finditer(raw) if m[1].lower() in TAGS or ARIA.search(m[0])]
 parser=Tags();parser.feed(b''.join(selected).decode('utf-8','strict'));parser.close()
 value=json.dumps(parser.rows,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
 return hashlib.sha256(value).hexdigest(),zlib.compress(value,6)
def main():
 p=argparse.ArgumentParser();g=p.add_mutually_exclusive_group(required=True);g.add_argument('--artifacts');g.add_argument('--root');p.add_argument('--db',required=True);p.add_argument('--log-json',required=True);p.add_argument('--partition');a=p.parse_args()
 db=sqlite3.connect(a.db);db.execute('pragma journal_mode=WAL');db.executescript('create table if not exists native_sets(sha text primary key,contract blob);create table if not exists native_pages(path text primary key,sha text);create table if not exists native_parts(partition text primary key,pages integer,seconds real);')
 def save(path,raw):
  sha,blob=contract(raw);db.execute('insert or ignore into native_sets values(?,?)',(sha,blob));db.execute('insert into native_pages values(?,?)',(path,sha))
 if a.artifacts:
  for archive in sorted(Path(a.artifacts).glob('*/dist-*.tar.zst')):
   part='shared' if archive.name=='dist-shared.tar.zst' else archive.name.removeprefix('dist-lang-').removesuffix('.tar.zst')
   if a.partition and part!=a.partition:continue
   start=time.monotonic();n=0;proc=subprocess.Popen(['zstd','-dc','--',str(archive)],stdout=subprocess.PIPE)
   with tarfile.open(fileobj=proc.stdout,mode='r|') as tar:
    for member in tar:
     tar.members.clear()
     if member.isfile() and member.name.endswith('.html'):
      path=member.name.removeprefix('./').removeprefix('dist/')
      with tar.extractfile(member) as stream:save(path,stream.read())
      n+=1
      if n%1000==0:db.commit()
      if n%10000==0:print(part,n,flush=True)
   if proc.wait()!=0:raise ValueError('decompression failed')
   seconds=round(time.monotonic()-start,3);db.execute('insert into native_parts values(?,?,?)',(part,n,seconds));db.commit();print(json.dumps({'partition':part,'pages':n,'seconds':seconds}),flush=True)
 else:
  start=time.monotonic();n=0
  for file in sorted(Path(a.root).rglob('*.html')):save(file.relative_to(a.root).as_posix(),file.read_bytes());n+=1
  db.execute('insert into native_parts values(?,?,?)',('all',n,round(time.monotonic()-start,3)));db.commit()
 result={'pages':db.execute('select count(*) from native_pages').fetchone()[0],'unique_semantic_sets':db.execute('select count(*) from native_sets').fetchone()[0],'partitions':[list(x) for x in db.execute('select * from native_parts')]}
 Path(a.log_json).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
if __name__=='__main__':main()
