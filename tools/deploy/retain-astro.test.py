import copy
import importlib.util
import io
import json
from pathlib import Path
import stat
import tempfile
import unittest
import zipfile

spec = importlib.util.spec_from_file_location('retain_astro', Path(__file__).with_name('retain-astro.py'))
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
A = '_astro/old.AAAAAAAA.js'
B = '_astro/new.BBBBBBBB.js'
C = '_astro/chunk.CCCCCCCC.js'
F = '_astro/font.DDDDDDDD.woff2'

def source(n):
    return {'repository': 'amado2k5/islam-museum', 'commit': f'{n:040x}', 'build_run': n}

def package(files, n=1):
    return r.package_from_assets(files, source(n))

def zipped(entries):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, 'w') as z:
        for name, data in entries:
            z.writestr(name, data)
    return stream.getvalue()

class FakeStore:
    def __init__(self, stamp=source(1), prior=None):
        self.data = {'api/v1/meta/deploy.json': json.dumps(stamp).encode()} if stamp else {}
        self.etags = {k: '"old-stamp"' for k in self.data}
        if prior:
            self.data[r.KEY] = prior; self.etags[r.KEY] = '"old-archive"'
        self.calls = []; self.conflict = False; self.bad_readback = False
    def get(self, key):
        self.calls.append(('get', key))
        if self.bad_readback and key == r.KEY and any(c[0] == 'put' for c in self.calls):
            return b'bad', '"other"'
        return self.data.get(key), self.etags.get(key)
    def put(self, key, data, previous_etag):
        self.calls.append(('put', key, previous_etag))
        if self.conflict or self.etags.get(key) != previous_etag:
            raise r.ContractError('conditional conflict')
        self.data[key] = data; self.etags[key] = '"' + r.sha(data) + '"'
        return self.etags[key]

class RetentionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / '_astro').mkdir()
    def tearDown(self): self.temp.cleanup()
    def write(self, path, data):
        file = self.root / path; file.parent.mkdir(parents=True, exist_ok=True); file.write_bytes(data)
    def assertContract(self, call):
        with self.assertRaises((r.ContractError, ValueError, TypeError)): call()
    def test_exact_roundtrip_and_deterministic_bytes(self):
        p = package({A: b'import "./chunk.CCCCCCCC.js"', C: b'export default 1', F: b'font'})
        data = r.write_package(p)
        self.assertEqual(r.read_package(data), p)
        self.assertEqual(r.write_package(p), data)
    def test_union_retains_transitive_chunk_and_font(self):
        p = r.merge([package({A:b'old', C:b'chunk', F:b'font'}), package({B:b'new', F:b'font'},2)])
        self.assertEqual(set(p[1]), {A,B,C,F})
        self.assertEqual(p[0]['files'][F]['sources'], sorted([r.source_id(source(1)),r.source_id(source(2))]))
    def test_immutable_path_collision_is_fatal(self):
        self.assertContract(lambda:r.merge([package({A:b'old'}),package({A:b'changed'},2)]))
    def test_source_metadata_collision_is_fatal(self):
        p=package({A:b'a'}); q=package({A:b'a'});sid=r.source_id(source(1))
        p[0]['sources'][sid]['artifact_sha256']='a'*64;q[0]['sources'][sid]['artifact_sha256']='b'*64
        self.assertContract(lambda:r.merge([p,q]))
    def test_shared_source_metadata_can_enrich(self):
        p=package({A:b'a'});q=package({A:b'a'});q[0]['sources'][r.source_id(source(1))]['artifact_sha256']='a'*64
        self.assertIn('artifact_sha256',next(iter(r.merge([p,q])[0]['sources'].values())))
    def test_unsafe_and_nonhashed_paths_rejected(self):
        for path in ['../_astro/old.AAAAAAAA.js','/_astro/old.AAAAAAAA.js','_astro/../old.AAAAAAAA.js','_astro/sub/../../old.AAAAAAAA.js','_astro/old.js','shell/shell.js','_astro/a%2fb.AAAAAAAA.js','_astro/a\\b.AAAAAAAA.js']:
            with self.subTest(path=path):self.assertContract(lambda:r.package_from_assets({path:b'a'},source(1)))
    def test_extra_zip_file_rejected(self):
        p=package({A:b'a'});self.assertContract(lambda:r.read_package(zipped([('manifest.json',r.encoded(p[0])),(A,b'a'),('index.html',b'x')])))
    def test_missing_file_rejected(self):
        p=package({A:b'a'});self.assertContract(lambda:r.read_package(zipped([('manifest.json',r.encoded(p[0]))])))
    def test_tampered_bytes_rejected(self):
        p=package({A:b'a'});self.assertContract(lambda:r.read_package(zipped([('manifest.json',r.encoded(p[0])),(A,b'b')])))
    def test_duplicate_zip_member_rejected(self):
        p=package({A:b'a'})
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter('ignore');data=zipped([('manifest.json',r.encoded(p[0])),(A,b'a'),(A,b'a')])
        self.assertContract(lambda:r.read_package(data))
    def test_zip_symlink_rejected(self):
        p=package({A:b'a'});stream=io.BytesIO()
        with zipfile.ZipFile(stream,'w') as z:
            z.writestr('manifest.json',r.encoded(p[0]));info=zipfile.ZipInfo(A);info.external_attr=(stat.S_IFLNK|0o777)<<16;z.writestr(info,b'a')
        self.assertContract(lambda:r.read_package(stream.getvalue()))
    def test_source_identity_and_references_validated(self):
        p=package({A:b'a'});p[0]['files'][A]['sources']=['unknown']
        self.assertContract(lambda:r.validate(*p))
        p=package({A:b'a'});p[0]['sources']['fake']=p[0]['sources'].pop(r.source_id(source(1)))
        self.assertContract(lambda:r.validate(*p))
    def test_capacity_fails_instead_of_pruning(self):
        original=r.MAX_BYTES;r.MAX_BYTES=2
        try:self.assertContract(lambda:r.merge([package({A:b'aa'}),package({B:b'bb'},2)]))
        finally:r.MAX_BYTES=original
    def test_install_preserves_candidate_and_unrelated_content(self):
        self.write(B,b'new');self.write('en/index.html',b'html');self.write('_headers',b'headers')
        p=r.merge([package({A:b'old'}),package({B:b'new'},2)])
        self.assertEqual(r.install(p,self.root),1)
        self.assertEqual((self.root/'en/index.html').read_bytes(),b'html')
        self.assertEqual((self.root/'_headers').read_bytes(),b'headers')
        self.assertEqual(r.install(p,self.root),0)
    def test_collision_preflight_adds_nothing(self):
        self.write(B,b'different');p=r.merge([package({A:b'old'}),package({B:b'new'},2)])
        self.assertContract(lambda:r.install(p,self.root));self.assertFalse((self.root/A).exists())
    def test_tree_symlink_rejected(self):
        (self.root/A).symlink_to('/etc/hosts');self.assertContract(lambda:r.read_tree(self.root,source(1)))
    def test_install_symlink_ancestor_rejected(self):
        (self.root/'_astro/sub').symlink_to(self.root,target_is_directory=True)
        self.assertContract(lambda:r.install(package({'_astro/sub/a.AAAAAAAA.js':b'x'}),self.root))
    def test_initial_release_persists_union_before_any_external_publish(self):
        self.write(B,b'new');store=FakeStore();report=r.release(self.root,r.write_package(package({A:b'old'})),source(2),store)
        self.assertEqual(set(r.read_package(store.data[r.KEY])[1]),{A,B});self.assertEqual(report['added_to_candidate'],1)
        self.assertEqual(store.calls[2][0],'put');self.assertIsNone(store.calls[2][2]);self.assertEqual(store.calls[3],('get',r.KEY))
    def test_unknown_deployed_generation_stops_before_write(self):
        self.write(B,b'new');store=FakeStore(source(99))
        self.assertContract(lambda:r.release(self.root,r.write_package(package({A:b'old'})),source(2),store))
        self.assertFalse(any(c[0]=='put' for c in store.calls));self.assertFalse((self.root/A).exists())
    def test_corrupt_previous_package_never_bootstraps_over(self):
        self.write(B,b'new');store=FakeStore(prior=b'bad')
        with self.assertRaises(zipfile.BadZipFile):r.release(self.root,r.write_package(package({A:b'old'})),source(2),store)
        self.assertFalse(any(c[0]=='put' for c in store.calls))
    def test_cas_conflict_stops_release_and_preserves_remote(self):
        self.write(B,b'new');old=r.write_package(package({A:b'old'}));store=FakeStore(prior=old);store.conflict=True
        self.assertContract(lambda:r.release(self.root,old,source(2),store));self.assertEqual(store.data[r.KEY],old)
    def test_failed_readback_stops_release(self):
        self.write(B,b'new');store=FakeStore();store.bad_readback=True
        self.assertContract(lambda:r.release(self.root,r.write_package(package({A:b'old'})),source(2),store))
    def test_first_empty_environment_requires_explicit_seed(self):
        self.write(B,b'new');boot=r.write_package(package({A:b'old'}));store=FakeStore(None)
        self.assertContract(lambda:r.release(self.root,boot,source(2),store))
        r.release(self.root,boot,source(2),store,allow_empty=True)
    def test_missing_stamp_with_existing_retention_never_treated_as_empty(self):
        self.write(B,b'new');boot=r.write_package(package({A:b'old'}));store=FakeStore(None,boot)
        self.assertContract(lambda:r.release(self.root,boot,source(2),store,allow_empty=True))
    def test_forward_then_rollback_retains_both_generations(self):
        boot=r.write_package(package({A:b'old',C:b'old dependency'}));self.write(B,b'new');store=FakeStore()
        r.release(self.root,boot,source(2),store)
        # Simulate actual HTML stamp after approved forward deployment; a fresh old artifact has only old assets.
        store.data['api/v1/meta/deploy.json']=json.dumps(source(2)).encode()
        (self.root/B).unlink()
        r.release(self.root,boot,source(1),store)
        self.assertEqual(set(r.read_package(store.data[r.KEY])[1]),{A,B,C});self.assertEqual((self.root/B).read_bytes(),b'new')
    def test_partial_release_keeps_new_assets_without_new_stamp(self):
        boot=r.write_package(package({A:b'old'}));self.write(B,b'new');store=FakeStore()
        r.release(self.root,boot,source(2),store)
        # The Worker/HTML publication failed after durable union; stamp remains old.
        (self.root/B).unlink();r.release(self.root,boot,source(1),store)
        self.assertIn(B,r.read_package(store.data[r.KEY])[1])


class AwsBoundaryTests(unittest.TestCase):
    def run_result(self, code=0, out='{}', err=''):
        from subprocess import CompletedProcess
        return CompletedProcess([], code, out, err)
    def store(self):
        from unittest.mock import patch
        with patch.object(r.subprocess, 'run', return_value=self.run_result(out='{"IfMatch":"", "IfNoneMatch":""}')):
            return r.AwsStore('islam-museum-search', 'https://'+'a'*32+'.r2.cloudflarestorage.com')
    def test_cli_without_conditional_put_fails_before_store_use(self):
        from unittest.mock import patch
        with patch.object(r.subprocess,'run',return_value=self.run_result(out='{}')):
            with self.assertRaises(r.ContractError):self.store_without_patch()
    def store_without_patch(self):
        return r.AwsStore('islam-museum-search','https://'+'a'*32+'.r2.cloudflarestorage.com')
    def test_only_not_found_allows_bootstrap_not_access_denied(self):
        from unittest.mock import patch
        store=self.store()
        with patch.object(r.subprocess,'run',return_value=self.run_result(1,err='An error occurred (NoSuchKey)')):
            self.assertEqual(store.get(r.KEY),(None,None))
        with patch.object(r.subprocess,'run',return_value=self.run_result(1,err='An error occurred (AccessDenied)')):
            with self.assertRaises(r.ContractError):store.get(r.KEY)
    def test_put_uses_exact_compare_and_swap_precondition(self):
        from unittest.mock import patch
        store=self.store()
        for etag, expected in [(None,['--if-none-match','*']),('"prior"',['--if-match','"prior"'])]:
            with patch.object(r.subprocess,'run',return_value=self.run_result(out=json.dumps({'ETag': '"new"'}))) as run:
                self.assertEqual(store.put(r.KEY,b'archive',etag),'"new"')
                args=run.call_args.args[0];at=args.index(expected[0]);self.assertEqual(args[at:at+2],expected)
                self.assertNotIn('--no-verify-ssl',args)
    def test_failed_put_is_not_retried_without_condition(self):
        from unittest.mock import patch
        store=self.store()
        with patch.object(r.subprocess,'run',return_value=self.run_result(1,err='PreconditionFailed')) as run:
            with self.assertRaises(r.ContractError):store.put(r.KEY,b'archive','"prior"')
            self.assertEqual(run.call_count,1)
    def test_unexpected_endpoint_is_refused_before_network(self):
        from unittest.mock import patch
        with patch.object(r.subprocess,'run') as run:
            with self.assertRaises(r.ContractError):r.AwsStore('islam-museum-search','https://other.example/')
            run.assert_not_called()


class CompatibilityBridgeTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.base=Path(self.temp.name);self.workflow=self.base/'workflow';self.dist=self.base/'dist';self.dist.mkdir();self.workflow.mkdir()
        records={}
        for path in r.BRIDGE_PATHS:
            src=self.workflow/'site/public'/path;src.parent.mkdir(parents=True,exist_ok=True);body=('new:'+path).encode();src.write_bytes(body)
            dst=self.dist/path;dst.parent.mkdir(parents=True,exist_ok=True);old=('old:'+path).encode()
            missing=path=='shell/page-tools.js' or path.startswith('brand/')
            if not missing:dst.write_bytes(old)
            records[path]={'source':'site/public/'+path,'size':len(body),'sha256':r.sha(body),'replaceable_sha256':[r.sha(old)],'allow_missing':missing}
        self.manifest={'version':1,'interface':'museum-2','files':records}
    def tearDown(self):self.temp.cleanup()
    def plan(self):return r.plan_bridge(self.workflow,self.dist,r.encoded(self.manifest),'a'*40)
    def test_bridge_replaces_only_reviewed_old_bytes_and_adds_expected_files(self):
        (self.dist/'index.html').write_bytes(b'old HTML');(self.dist/'_headers').write_bytes(b'old headers')
        report=r.install_bridge(self.plan(),self.dist)
        self.assertEqual(len(report['files']),14)
        for path in r.BRIDGE_PATHS:self.assertEqual((self.dist/path).read_bytes(),('new:'+path).encode())
        self.assertEqual((self.dist/'index.html').read_bytes(),b'old HTML');self.assertEqual((self.dist/'_headers').read_bytes(),b'old headers')
        self.assertTrue(all(not x['changed'] for x in r.install_bridge(self.plan(),self.dist)['files'].values()))
    def test_every_new_ornament_and_licence_is_required_in_workflow_source(self):
        for path in ['brand/museum-ink-knowledge.svg', 'brand/museum-ink-trace.svg', 'brand/museum-ink-thread.svg', 'brand/museum-ink-LICENSE.txt']:
            with self.subTest(path=path):
                src=self.workflow/'site/public'/path;body=src.read_bytes();src.unlink()
                with self.assertRaises(r.ContractError):self.plan()
                self.assertFalse((self.dist/'shell/page-tools.js').exists())
                src.write_bytes(body)
    def test_unreviewed_ornament_or_licence_bytes_are_not_overwritten(self):
        for path in ['brand/museum-ink-knowledge.svg', 'brand/museum-ink-trace.svg', 'brand/museum-ink-thread.svg', 'brand/museum-ink-LICENSE.txt']:
            with self.subTest(path=path):
                dest=self.dist/path;dest.write_bytes(b'unknown unreviewed artifact')
                with self.assertRaises(r.ContractError):self.plan()
                self.assertEqual(dest.read_bytes(),b'unknown unreviewed artifact')
                self.assertFalse((self.dist/'shell/page-tools.js').exists())
                dest.unlink()
    def test_omitting_licence_from_manifest_fails_before_mutation(self):
        del self.manifest['files']['brand/museum-ink-LICENSE.txt']
        with self.assertRaises(r.ContractError):self.plan()
        self.assertFalse((self.dist/'shell/page-tools.js').exists())
    def test_unreviewed_artifact_hash_fails_before_any_mutation(self):
        (self.dist/'shell/shell.js').write_bytes(b'unreviewed')
        with self.assertRaises(r.ContractError):self.plan()
        self.assertFalse((self.dist/'shell/page-tools.js').exists())
    def test_workflow_bytes_need_new_review_if_changed(self):
        (self.workflow/'site/public/shell/shell.js').write_bytes(b'edited')
        with self.assertRaises(r.ContractError):self.plan()
    def test_arbitrary_public_overlay_is_rejected(self):
        self.manifest['files']['brand/logo-mark.svg']=dict(self.manifest['files']['brand/museum-court.svg'])
        with self.assertRaises(r.ContractError):self.plan()
    def test_missing_preexisting_script_is_not_assumed_safe(self):
        (self.dist/'shell/shell.js').unlink()
        with self.assertRaises(r.ContractError):self.plan()
    def test_absence_and_symlinks_are_explicit(self):
        (self.workflow/'site/public/shell/shell.js').unlink();(self.workflow/'site/public/shell/shell.js').symlink_to('/etc/hosts')
        with self.assertRaises(r.ContractError):self.plan()
    def test_changed_artifact_after_preflight_stops_application(self):
        plan=self.plan();(self.dist/'shell/workbench.js').write_bytes(b'concurrent')
        with self.assertRaises(r.ContractError):r.install_bridge(plan,self.dist)
        self.assertFalse((self.dist/'shell/page-tools.js').exists())
    def test_bridge_error_stops_retention_write(self):
        (self.dist/'_astro').mkdir();(self.dist/B).write_bytes(b'candidate');store=FakeStore();plan=self.plan()
        (self.dist/'shell/workbench.js').write_bytes(b'concurrent')
        with self.assertRaises(r.ContractError):r.release(self.dist,r.write_package(package({A:b'old'})),source(2),store,bridge=plan)
        self.assertFalse(any(c[0]=='put' for c in store.calls))


class CheckedInCompatibilityTests(unittest.TestCase):
    def test_reviewed_bridge_manifest_matches_actual_workflow_resources(self):
        repo=Path(__file__).resolve().parents[2]
        manifest=Path(__file__).with_name('compatibility-bridge.json').read_bytes()
        # Fixture identity only; the approved workflow supplies its actual SHA.
        plan=r.plan_bridge(repo,repo/'site/public',manifest,'0'*40)
        self.assertEqual(set(plan['files']),r.BRIDGE_PATHS)
    def test_outlined_words_keep_the_bundled_font_licence(self):
        public=Path(__file__).resolve().parents[2]/'site/public/brand'
        licence=(public/'museum-ink-LICENSE.txt').read_text()
        self.assertIn('Copyright 2010-2022 The Amiri Project Authors',licence)
        self.assertIn('SIL OPEN FONT LICENSE Version 1.1',licence)
        for name in ['museum-ink-knowledge.svg','museum-ink-trace.svg']:
            self.assertIn('museum-ink-LICENSE.txt',(public/name).read_text())
    def test_verified_bootstrap_bytes_and_complete_file_manifest(self):
        data=Path(__file__).with_name('retained-astro-bootstrap.zip').read_bytes()
        self.assertEqual(r.sha(data),'5c2c6d870eb833c71e41ea9532ef274fa74fdc83cd226f60187072fe3ac40dd1')
        manifest,assets=r.read_package(data)
        self.assertEqual(len(assets),80)
        self.assertEqual(len(manifest['sources']),3)

if __name__ == '__main__':unittest.main(verbosity=2)
