#!/usr/bin/env python3
"""Expand every XML urlset/sitemapindex, regardless of filename, against inventoried bytes."""
import argparse,hashlib,json,sqlite3,zlib
from pathlib import Path
import xml.etree.ElementTree as ET
NS='http://www.sitemaps.org/schemas/sitemap/0.9'
def dump(v): return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def pack(v): return zlib.compress(dump(v).encode(),6)
def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for block in iter(lambda:f.read(1048576),b''):h.update(block)
 return h.hexdigest()
def scan(root,db):
 db.executescript('CREATE TABLE IF NOT EXISTS sitemap_sources(path TEXT PRIMARY KEY,kind TEXT,sha256 TEXT,entries INTEGER); CREATE TABLE IF NOT EXISTS sitemap_indexes(source TEXT,url TEXT,lastmod TEXT,PRIMARY KEY(source,url));')
 result={'xml_files':0,'urlsets':0,'indexes':0,'url_entries':0,'index_entries':0,'added_urls':0}
 for path in sorted(root.rglob('*.xml')):
  rel=path.relative_to(root).as_posix(); row=db.execute('SELECT sha256 FROM files WHERE path=?',(rel,)).fetchone()
  if not row or row[0]!=sha(path):raise ValueError('Sitemap supplement bytes not in primary snapshot: '+rel)
  result['xml_files']+=1;kind=None;n=0
  for event,elem in ET.iterparse(path,events=('start','end')):
   if kind is None:
    kind=elem.tag
    if kind not in {'{'+NS+'}urlset','{'+NS+'}sitemapindex'}:break
   if event!='end':continue
   tag=elem.tag.rsplit('}',1)[-1]
   if tag not in {'url','sitemap'}:continue
   loc=next((child.text for child in elem if child.tag=='{'+NS+'}loc'),None)
   if not loc:raise ValueError('Missing sitemap location: '+rel)
   if tag=='url':
    contract=[{'tag':child.tag,'text':child.text,'attributes':child.attrib} for child in elem]
    old=db.execute('SELECT contract FROM sitemap WHERE url=?',(loc,)).fetchone()
    if old and json.loads(zlib.decompress(old[0]))!=contract:raise ValueError('Conflicting sitemap URL contract: '+loc)
    if not old:db.execute('INSERT INTO sitemap VALUES(?,?)',(loc,pack(contract)));result['added_urls']+=1
    result['url_entries']+=1
   else:
    lastmod=next((child.text for child in elem if child.tag=='{'+NS+'}lastmod'),None)
    db.execute('INSERT OR REPLACE INTO sitemap_indexes VALUES(?,?,?)',(rel,loc,lastmod));result['index_entries']+=1
   n+=1;elem.clear()
  if kind in {'{'+NS+'}urlset','{'+NS+'}sitemapindex'}:
   isurl=kind.endswith('urlset');result['urlsets' if isurl else 'indexes']+=1
   db.execute('INSERT OR REPLACE INTO sitemap_sources VALUES(?,?,?,?)',(rel,'urlset' if isurl else 'sitemapindex',row[0],n))
 db.execute("INSERT OR REPLACE INTO meta VALUES('sitemap-supplement-sha256',?)",(sha(Path(__file__)),));db.commit();return result
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',required=True);p.add_argument('--db',required=True);p.add_argument('--report',required=True);a=p.parse_args()
 result=scan(Path(a.root).resolve(),sqlite3.connect(a.db));Path(a.report).write_text(json.dumps(result,indent=2)+'\n');print(dump(result))
