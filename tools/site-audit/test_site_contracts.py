import importlib.util
import hashlib
import json
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tarfile
import tempfile
import unittest

SCRIPT=Path(__file__).with_name('site_contracts.py')
spec=importlib.util.spec_from_file_location('contracts',SCRIPT)
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

class ContractsTests(unittest.TestCase):
    def setUp(self): self.temp=tempfile.TemporaryDirectory(); self.root=Path(self.temp.name)
    def tearDown(self): self.temp.cleanup()
    def run_tool(self,*args,expect=0):
        run=subprocess.run([sys.executable,str(SCRIPT),*map(str,args)],capture_output=True,text=True)
        self.assertEqual(run.returncode,expect,run.stdout+run.stderr)
        return run
    def test_application_entry_origin(self):
        root=self.root/'app'; root.mkdir()
        (root/'index.html').write_text('<html><body><main><h1>DIVE</h1><a href="https://dive.islam.museum/about/#detail">About</a></main></body></html>')
        (root/'about').mkdir(); (root/'about/index.html').write_text('<html><body><h1 id="detail">About</h1><a href="/">Home</a></body></html>')
        db=self.root/'app.sqlite'; report=self.root/'app.json'
        self.run_tool('scan','--root',root,'--db',db)
        self.run_tool('finalize','--db',db,'--report',report,'--origin','https://dive.islam.museum','--seed-route','/')
        data=json.loads(report.read_text()); self.assertEqual(data['entry_roots'],{'/':'/'}); self.assertEqual(data['reachability'],{'/':2}); self.assertEqual(data['issues'],{})

    def test_compressed_delta_export(self):
        before=self.fixture('before-compressed'); after=self.fixture('after-compressed')
        for lang in m.LANGS:
            p=after/lang/'index.html'; p.write_text(p.read_text().replace('Original complete prose.','Revised complete prose.'))
        a=self.root/'a.sqlite'; b=self.root/'b.sqlite'
        for root,db in [(before,a),(after,b)]:
            self.run_tool('scan','--root',root,'--db',db)
            self.run_tool('finalize','--db',db,'--report',self.root/(db.stem+'.json'))
        self.run_tool('compare','--before',a,'--after',b,'--report',self.root/'diff.json',expect=1)
        self.run_tool('export-differences','--db',b,'--kind','contract:main_text_sha256','--out',self.root/'details.jsonl')
        records=[json.loads(line) for line in (self.root/'details.jsonl').read_text().splitlines()]
        self.assertEqual(len(records),7)
        self.assertTrue(all(r['detail']['before']!=r['detail']['after'] for r in records))
        c=sqlite3.connect(b); self.assertLess(c.execute('select count(*) from comparison_details').fetchone()[0],c.execute('select count(*) from comparison').fetchone()[0])

    def test_nested_sitemap_supplement(self):
        root=self.fixture('sitemap-child'); (root/'sitemaps').mkdir()
        (root/'sitemap.xml').write_text('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://islam.museum/sitemaps/pages-en.xml</loc></sitemap></sitemapindex>')
        (root/'sitemaps/pages-en.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://islam.museum/en/</loc></url></urlset>')
        db=self.root/'nested.sqlite'; report=self.root/'nested.json'
        self.run_tool('scan','--root',root,'--db',db)
        run=subprocess.run([sys.executable,str(SCRIPT.with_name('sitemap_contracts.py')),'--root',str(root),'--db',str(db),'--report',str(report)],capture_output=True,text=True)
        self.assertEqual(run.returncode,0,run.stdout+run.stderr)
        self.assertEqual(json.loads(report.read_text())['added_urls'],1)
        self.run_tool('finalize','--db',db,'--report',report)
        self.assertEqual(json.loads(report.read_text())['sitemap_urls'],1)
        self.assertEqual(json.loads(report.read_text())['issues'],{})

    def test_explicit_locale_entries_match_default(self):
        root=self.fixture('entry-roots'); a=self.snapshot(root,'default-roots'); b=self.snapshot(root,'explicit-roots')
        cmd=['finalize','--db',b,'--report',self.root/'explicit.json']
        for lang in m.LANGS: cmd.extend(['--seed-route','/'+lang+'/'])
        self.run_tool(*cmd)
        self.run_tool('compare','--before',a,'--after',b,'--report',self.root/'entry-diff.json')
        cmd=['finalize','--db',b,'--report',self.root/'explicit.json']
        for lang in reversed(m.LANGS): cmd.extend(['--seed-route','/'+lang+'/'])
        self.run_tool(*cmd)
        self.run_tool('compare','--before',a,'--after',b,'--report',self.root/'entry-diff.json',expect=1)
        self.assertIn('incompatible-entry-roots',json.loads((self.root/'entry-diff.json').read_text())['changes'])

    def fixture(self,name):
        root=self.root/name; root.mkdir()
        for lang in m.LANGS:
            folder=root/lang; folder.mkdir()
            nav=''.join(f'<a href="/{x}/" hreflang="{x}">{x}</a>' for x in m.LANGS)
            body=f'<nav aria-label="Explore"><details><summary>Collections</summary><ul><li class="dd-group"><span>History</span></li><li><a href="/{lang}/detail/#intro" target="_self">Details</a></li></ul></details>{nav}</nav>'
            html=f'<!doctype html><html lang="{lang}"><head><title>{lang} museum</title><meta name="robots" content="index"><link rel="canonical" href="https://islam.museum/{lang}/"><script type="application/ld+json">{{"@type":"Museum","name":"Museum"}}</script></head><body><header>{body}</header><main id="main"><h1>Museum</h1><p>Original complete prose.</p><form action="/{lang}/" method="get"><label for="q">Search</label><input id="q" name="q"><button type="submit">Search</button></form><img src="/brand.svg" alt="Official logo"></main><script src="/shell.js"></script></body></html>'
            (folder/'index.html').write_text(html)
            (folder/'detail').mkdir(); (folder/'detail'/'index.html').write_text(f'<html lang="{lang}"><head><title>Detail</title></head><body><main><h1 id="intro">Detailed content</h1><a name="legacy"></a><a href="/{lang}/">Home</a><a href="#legacy">Older anchor</a></main></body></html>')
        (root/'brand.svg').write_text('<svg/>'); (root/'shell.js').write_text('void 0;')
        (root/'_redirects').write_text('/old/ /en/detail/ 301\n/moved/:slug/ /en/:slug/ 301\n')
        (root/'feed.xml').write_text('<feed/>'); (root/'sitemap.xml').write_text('<urlset/>')
        return root
    def snapshot(self,root,name,tar=False):
        db=self.root/(name+'.sqlite')
        if tar:
            archive=self.root/(name+'.tar')
            with tarfile.open(archive,'w') as handle: handle.add(root,arcname='dist')
            self.run_tool('scan','--tar',archive,'--db',db)
        else: self.run_tool('scan','--root',root,'--db',db)
        native=self.root/(name+'-native.sqlite')
        run=subprocess.run([sys.executable,str(SCRIPT.with_name('native_contracts.py')),'--root',str(root),'--db',str(native),'--log-json',str(self.root/(name+'-native.json'))],capture_output=True,text=True)
        self.assertEqual(run.returncode,0,run.stdout+run.stderr)
        self.run_tool('finalize','--db',db,'--native',native,'--report',self.root/(name+'.json'))
        return db
    def test_equal_directory_and_streamed_tar(self):
        root=self.fixture('original'); a=self.snapshot(root,'a'); b=self.snapshot(root,'b',True)
        report=self.root/'diff.json'
        before_bytes=hashlib.sha256(a.read_bytes()).hexdigest()
        self.run_tool('compare','--before',a,'--after',b,'--report',report)
        self.assertEqual(hashlib.sha256(a.read_bytes()).hexdigest(),before_bytes,'comparison mutated the frozen baseline')
        self.assertTrue(json.loads(report.read_text())['static_contract_pass'])
        summary=json.loads((self.root/'a.json').read_text())
        self.assertEqual(summary['pages'],14); self.assertEqual(summary['issues'],{})
        self.assertEqual(set(summary['reachability'].values()),{14})
        db=sqlite3.connect(a); c=m.unpack(db.execute("SELECT contract FROM pages WHERE route='/en/'").fetchone()[0])
        link=next(x for x in c['links'] if dict(x['attributes']).get('href')=='/en/detail/#intro')
        self.assertEqual((link['menu'],link['group'],link['text']),('Collections','History','Details'))
    def test_deliberate_contract_breaks_are_detected(self):
        root=self.fixture('before'); a=self.snapshot(root,'a'); after=self.root/'after'; shutil.copytree(root,after)
        p=after/'en/index.html'; text=p.read_text()
        text=text.replace('/en/detail/#intro','/en/missing/#gone').replace('Original complete prose.','Missing prose.')
        text=text.replace('name="q"','name="query"').replace('"Museum","name":"Museum"','"Museum","name":"Changed"')
        text=text.replace('https://islam.museum/en/','https://islam.museum/fr/')
        text=text.replace('</main>','<a href="/ar/detail/#gone">Broken anchor</a><p id="q">Duplicate</p><a href="">Empty</a></main>')
        p.write_text(text); (after/'feed.xml').write_text('<feed>changed</feed>')
        shutil.rmtree(after/'tr/detail')
        b=self.snapshot(after,'b'); report=self.root/'diff.json'
        self.run_tool('compare','--before',a,'--after',b,'--report',report,expect=1)
        changes=json.loads(report.read_text())['changes']
        for key in ['removed-route','lost-reachability','contract:links','contract:controls','contract:metadata','contract:jsonld','contract:main_text_sha256','changed-file','new-issue:missing','new-issue:missing-fragment','new-issue:duplicate-id','new-issue:empty-href']:
            self.assertIn(key,changes,key)
    def test_incomplete_partition_is_never_complete(self):
        root=self.fixture('root'); db=self.root/'part.sqlite'
        self.run_tool('scan','--root',root,'--db',db,'--partition','en')
        self.run_tool('finalize','--db',db,'--report',self.root/'part.json',expect=2)
        self.assertFalse(json.loads((self.root/'part.json').read_text())['complete'])
    def test_redirect_loop_and_alias_fragments(self):
        root=self.fixture('root'); (root/'_redirects').write_text('/a/ /b/ 301\n/b/ /a/ 301\n')
        db=self.root/'alias.sqlite'; alias=self.root/'aliases.json'; alias.write_text('{"old":"detail"}')
        p=root/'en/index.html'; p.write_text(p.read_text().replace('/en/detail/#intro','/en/old/#intro'))
        self.run_tool('scan','--root',root,'--db',db)
        self.run_tool('finalize','--db',db,'--aliases',alias,'--report',self.root/'alias.json')
        summary=json.loads((self.root/'alias.json').read_text())
        self.assertEqual(summary['issues'],{'redirect-redirect-loop':2})
        self.assertTrue(summary['aliases_included'])
    def test_partition_merge_matches_all_files(self):
        root=self.fixture('root'); whole=self.snapshot(root,'whole'); pieces=[]
        for part in m.LANGS+('shared','sitemap'):
            db=self.root/(part+'.sqlite'); pieces.append(db)
            self.run_tool('scan','--root',root,'--db',db,'--partition',part)
        merged=self.root/'merged.sqlite'
        self.run_tool('merge','--db',merged,'--input',*pieces)
        self.run_tool('finalize','--db',merged,'--native',self.root/'whole-native.sqlite','--report',self.root/'merged.json')
        self.run_tool('compare','--before',whole,'--after',merged,'--report',self.root/'merged-diff.json')
    def test_sitemap_semantics_and_ordered_headings(self):
        root=self.fixture('root')
        (root/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>https://islam.museum/en/</loc><xhtml:link rel="alternate" hreflang="ar" href="https://islam.museum/ar/"/></url></urlset>')
        p=root/'en/index.html'; p.write_text(p.read_text().replace('</main>','<h2>First</h2><h2>Second</h2></main>'))
        a=self.snapshot(root,'a')
        p.write_text(p.read_text().replace('<h2>First</h2><h2>Second</h2>','<h2>Second</h2><h2>First</h2>'))
        sitemap=root/'sitemap.xml'; sitemap.write_text(sitemap.read_text().replace('hreflang="ar"','hreflang="ur"'))
        b=self.snapshot(root,'b'); output=self.root/'diff.json'
        self.run_tool('compare','--before',a,'--after',b,'--report',output,expect=1)
        changes=json.loads(output.read_text())['changes']
        self.assertIn('sitemap-contract-change',changes); self.assertIn('contract:headings',changes)
    def test_native_control_values_and_label_associations(self):
        root=self.fixture('root'); p=root/'en/index.html'
        p.write_text(p.read_text().replace('</main>','<select name="theme"><option value="light">Light</option></select></main>'))
        a=self.snapshot(root,'a')
        p.write_text(p.read_text().replace('for="q"','for="wrong"').replace('value="light"','value="broken"'))
        b=self.snapshot(root,'b'); report=self.root/'native-diff.json'
        self.run_tool('compare','--before',a,'--after',b,'--report',report,expect=1)
        self.assertIn('contract:native-semantics',json.loads(report.read_text())['changes'])
    def test_parallel_audit_matches_serial(self):
        root=self.fixture('root');a=self.snapshot(root,'a');b=self.root/'b.sqlite'
        source=sqlite3.connect(a);copy=sqlite3.connect(b);source.backup(copy);copy.close();source.close()
        edges=self.root/'edges.sqlite'
        self.run_tool('finalize','--db',b,'--check-partition','all','--edge-db',edges,'--report',self.root/'edges.json')
        self.run_tool('finalize','--db',b,'--prechecked',edges,'--report',self.root/'b.json')
        self.run_tool('compare','--before',a,'--after',b,'--report',self.root/'parallel-diff.json')

    def test_bounded_comparison_matches_frequent_commits(self):
        root=self.fixture('before-batches'); a=self.snapshot(root,'before-batches')
        for lang in m.LANGS:
            p=root/lang/'index.html';p.write_text(p.read_text().replace('Original complete prose.','Revised complete prose.').replace('name="q"','name="query"'))
        b=self.snapshot(root,'normal-batches'); other=self.root/'frequent.sqlite';shutil.copy2(b,other)
        before_sha=hashlib.sha256(a.read_bytes()).hexdigest()
        self.run_tool('compare','--before',a,'--after',b,'--report',self.root/'normal.json',expect=1)
        frequent=self.root/'frequent.py';frequent.write_text(SCRIPT.read_text().replace('comparison_records%10000','comparison_records%2'))
        run=subprocess.run([sys.executable,str(frequent),'compare','--before',str(a),'--after',str(other),'--report',str(self.root/'frequent.json')],capture_output=True,text=True)
        self.assertEqual(run.returncode,1,run.stderr)
        self.assertEqual(json.loads((self.root/'normal.json').read_text()),json.loads((self.root/'frequent.json').read_text()))
        def rows(db):
            with sqlite3.connect(db) as c:return list(c.execute('SELECT kind,path,detail_sha FROM comparison ORDER BY kind,path,detail_sha'))
        self.assertEqual(rows(b),rows(other));self.assertEqual(hashlib.sha256(a.read_bytes()).hexdigest(),before_sha)

    def test_interrupted_comparison_cannot_export_partial_evidence(self):
        root=self.fixture('before-interrupted');a=self.snapshot(root,'before-interrupted')
        p=root/'en/index.html';p.write_text(p.read_text().replace('Original complete prose.','Revised complete prose.'))
        b=self.snapshot(root,'after-interrupted');before_sha=hashlib.sha256(a.read_bytes()).hexdigest()
        broken=self.root/'interrupted.py';code=SCRIPT.read_text().replace('comparison_records%10000','comparison_records%2').replace("print(f'compared {comparison_records} differences',flush=True)","raise RuntimeError('deliberate comparison interruption')")
        broken.write_text(code);report=self.root/'partial.json'
        run=subprocess.run([sys.executable,str(broken),'compare','--before',str(a),'--after',str(b),'--report',str(report)],capture_output=True,text=True)
        self.assertNotEqual(run.returncode,0);self.assertIn('deliberate comparison interruption',run.stderr);self.assertFalse(report.exists())
        with sqlite3.connect(b) as c:
            self.assertEqual(c.execute("SELECT value FROM meta WHERE key='comparison-complete'").fetchone(),('false',))
            self.assertGreater(c.execute('SELECT count(*) FROM comparison').fetchone()[0],0)
        export=self.root/'partial.jsonl';self.run_tool('export-differences','--db',b,'--out',export,expect=1)
        self.assertFalse(export.exists());self.assertEqual(hashlib.sha256(a.read_bytes()).hexdigest(),before_sha)

if __name__=='__main__': unittest.main()
