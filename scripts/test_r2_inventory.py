import importlib.util
import io
import json
from datetime import datetime, timezone
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('inventory', Path(__file__).with_name('r2_inventory.py'))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
NOW = datetime(2026, 12, 16, tzinfo=timezone.utc)

class InventoryTests(unittest.TestCase):
    def test_release_plan_preserves_recent_incomplete_pinned_and_rollback(self):
        old = {'category': 'application-old-release', 'manifest_present': True,
               'newest': '2026-10-01T00:00:00+00:00'}
        releases = {'old': old, 'pinned': old,
                    'recent': {**old, 'newest': NOW.isoformat()},
                    'incomplete': {**old, 'manifest_present': False},
                    'rollback': {**old, 'category': 'application-current-or-rollback'},
                    'unknown': {**old, 'category': 'application-blocked-missing-channel'}}
        self.assertEqual(set(m.release_candidates(releases, 30, NOW, pins=['pinned'])), {'old'})

    def test_ownership_and_retention_boundaries(self):
        channels = {'games': {'current': '20261214-abcdef12345', 'previous': '20261101-abcdef12345'}}
        for key, expected in [
            ('ar/person/x/index.html', 'museum-live'),
            ('pagefind-ar/index/old.pf_index', 'museum-unreferenced'),
            ('games/r/20261101-abcdef12345/index.html', 'application-current-or-rollback'),
            ('games/r/20261001-abcdef12345/index.html', 'application-old-release'),
            ('games/media/music/a.m4a', 'application-shared-or-metadata'),
            ('university/r/20261001-abcdef12345/index.html', 'application-blocked-missing-channel'),
            ('_r2-sync/manifest.json', 'sync-metadata'),
            ('ar-other/x', 'unknown-protected'),
            ('ar/../secret', 'unknown-protected'),
            ('unexpected.bin', 'unknown-protected'),
        ]:
            self.assertEqual(m.classify(key, {'ar/person/x/index.html'}, channels), expected, key)

    def test_partial_invalid_empty_manifest_rejected(self):
        files = {f'ar/{i}/index.html': 'a' * 64 for i in range(1000)}
        self.assertEqual(m.validate_manifest({'version': 1, 'partial': False, 'files': files}), files)
        for data in [{}, {'version': 1, 'partial': True, 'files': files},
                     {'version': 1, 'partial': False, 'files': {}},
                     {'version': 1, 'partial': False, 'files': {**files, '../bad': 'a' * 64}}]:
            with self.assertRaises(ValueError): m.validate_manifest(data)

    def test_pagination_fails_closed(self):
        class Client:
            def list_objects_v2(self, **kw): return {'IsTruncated': True}
        with self.assertRaises(ValueError): list(m.list_pages(Client(), 'bucket'))

    def test_complete_partitioned_inventory_and_byte_totals(self):
        class Missing(Exception):
            response = {'Error': {'Code': 'NoSuchKey'}}
        class Client:
            def list_multipart_uploads(self, **kw): return {'Uploads': []}
            def get_object(self, Bucket, Key):
                if Key != m.MANIFEST: raise Missing()
                data = {'version': 1, 'partial': False, 'files': {f'ar/{i}/index.html': 'a'*64 for i in range(1000)}}
                return {'Body': io.BytesIO(json.dumps(data).encode()), 'ETag': 'manifest-etag', 'LastModified': NOW}
            def head_object(self, Bucket, Key):
                if Key != m.MANIFEST: raise Missing()
                return {'ETag': 'manifest-etag'}
            def list_objects_v2(self, **kw):
                def obj(key, size): return {'Key': key, 'Size': size, 'ETag': key, 'LastModified': datetime(2026, 10, 1, tzinfo=timezone.utc)}
                if 'Delimiter' in kw: return {'Contents': [obj('robots.txt', 5)], 'CommonPrefixes': [{'Prefix': 'ar/'}]}
                if 'ContinuationToken' not in kw:
                    return {'Contents': [obj('ar/0/index.html', 10)], 'IsTruncated': True, 'NextContinuationToken': 'next'}
                return {'Contents': [obj('ar/old/index.html', 20)]}
        with tempfile.TemporaryDirectory() as out:
            result = m.inventory(Client(), 'bucket', out, now=NOW)
            self.assertEqual(result['total'], {'objects': 3, 'bytes': 35})
            self.assertEqual(result['museum_candidates_by_days']['30'], {'objects': 2, 'bytes': 25})
            self.assertEqual(len(list(Path(out).glob('objects-*.jsonl.gz'))), 2)

    def test_multipart_parts_are_counted_separately_with_pagination(self):
        class Client:
            def list_multipart_uploads(self, **kw):
                return {'Uploads': [{'Key': '_staging/a.zip', 'UploadId': 'upload', 'Initiated': NOW}]}
            def list_parts(self, **kw):
                if 'PartNumberMarker' not in kw:
                    return {'Parts': [{'Size': 10}], 'IsTruncated': True, 'NextPartNumberMarker': 1}
                return {'Parts': [{'Size': 20}]}
        result = m.multipart_inventory(Client(), 'bucket')
        self.assertEqual(result['bytes'], 30)
        self.assertEqual(result['uploads'][0]['parts'], 2)

    def test_manifest_change_blocks_report(self):
        class Client:
            def head_object(self, **kw): return {'ETag': 'changed'}
        with self.assertRaises(ValueError):
            m.check_snapshots(Client(), 'bucket', [{'key': m.MANIFEST, 'etag': 'before'}])

if __name__ == '__main__': unittest.main()
