import gzip
import json
from pathlib import Path
import tempfile
import unittest
from datetime import datetime, timezone
import r2_s3_cleanup as c

STAMP = datetime(2026, 10, 1, tzinfo=timezone.utc)
SNAPSHOTS = [{'key': c.MANIFEST, 'etag': 'manifest'}]
ROW = {'key': 'pagefind-ar/index/old.pf_index', 'etag': 'content', 'size': 123, 'modified': STAMP.isoformat()}

class Missing(Exception):
    response = {'Error': {'Code': '404'}}

class Store:
    def __init__(self, rows, fail=None):
        self.rows = {x['key']: x for x in rows}
        self.fail = fail
        self.calls = []
        self.manifest = 'manifest'
    def head_object(self, Bucket, Key):
        if Key == c.MANIFEST: return {'ETag': self.manifest}
        if Key not in self.rows: raise Missing()
        row = self.rows[Key]
        return {'ETag': row['etag'], 'ContentLength': row['size'], 'LastModified': datetime.fromisoformat(row['modified'])}
    def delete_objects(self, Bucket, Delete):
        self.calls.append(Delete)
        deleted, errors = [], []
        for x in Delete['Objects']:
            if x['Key'] == self.fail:
                errors.append({'Key': x['Key'], 'Code': 'AccessDenied'})
            else:
                self.rows.pop(x['Key'], None)
                deleted.append(x)
        return {'Deleted': deleted, 'Errors': errors}

class CleanupTests(unittest.TestCase):
    def test_verified_deletion_and_idempotent_resume(self):
        store = Store([ROW])
        with tempfile.TemporaryDirectory() as out:
            result = c.delete_plan(store, 'bucket', [ROW], SNAPSHOTS, out)
            self.assertEqual(result['deleted_bytes'], 123)
            again = c.delete_plan(store, 'bucket', [ROW], SNAPSHOTS, out)
            self.assertEqual(again['deleted_bytes'], 0)
            self.assertEqual(again['already_absent'], 1)
            self.assertEqual(len(store.calls), 1)

    def test_changed_objects_and_owner_block_before_delete(self):
        for change in ('owner', 'object'):
            store = Store([dict(ROW)])
            if change == 'owner': store.manifest = 'new'
            else: store.rows[ROW['key']]['etag'] = 'new'
            with tempfile.TemporaryDirectory() as out, self.assertRaises(ValueError):
                c.delete_plan(store, 'bucket', [ROW], SNAPSHOTS, out)
            self.assertEqual(store.calls, [])

    def test_head_seconds_require_exact_fresh_listing_match(self):
        row = {**ROW, 'modified': STAMP.replace(microsecond=251000).isoformat()}
        head = {k: ROW[k] for k in ('etag', 'size', 'modified')}
        class Listed:
            def list_objects_v2(self, **kwargs):
                self.args = kwargs
                return {'Contents': [self.object]}
        store = Listed()
        store.object = {'Key': row['key'], 'ETag': row['etag'], 'Size': row['size'],
                        'LastModified': datetime.fromisoformat(row['modified'])}
        self.assertTrue(c.matches_inventory(store, 'bucket', row, head))
        self.assertEqual(store.args, {'Bucket':'bucket', 'Prefix':row['key'], 'MaxKeys':1})
        store.object['LastModified'] = STAMP.replace(microsecond=252000)
        self.assertFalse(c.matches_inventory(store, 'bucket', row, head))
        self.assertFalse(c.matches_inventory(store, 'bucket', row, {**head, 'etag':'changed'}))

    def test_partial_delete_records_only_confirmed_success(self):
        rows = [ROW, {**ROW, 'key': 'ar/old/index.html', 'size': 200}]
        store = Store(rows, fail=rows[1]['key'])
        with tempfile.TemporaryDirectory() as out:
            with self.assertRaises(ValueError): c.delete_plan(store, 'bucket', rows, SNAPSHOTS, out)
            result = json.loads((Path(out) / 'deletion-summary.json').read_text())
            self.assertEqual(result['deleted_bytes'], 123)
            self.assertEqual(result['deleted_objects'], 1)
            self.assertEqual(result['failed_objects'], 1)
            self.assertEqual(len(store.calls), 1)

    def test_canary_then_s3_batch_size(self):
        rows = [{**ROW, 'key': f'ar/old-{i}/index.html'} for i in range(1030)]
        store = Store(rows)
        with tempfile.TemporaryDirectory() as out:
            c.delete_plan(store, 'bucket', rows, SNAPSHOTS, out)
        self.assertEqual([len(x['Objects']) for x in store.calls], [25, 1000, 5])

    def test_live_recent_unknown_and_application_files_excluded_from_museum(self):
        rows = [{**ROW, 'category': 'museum-unreferenced'},
                {**ROW, 'key': 'ar/live/index.html', 'category': 'museum-unreferenced'},
                {**ROW, 'key': 'ar/recent/index.html', 'modified': '2026-12-15T00:00:00+00:00', 'category': 'museum-unreferenced'},
                {**ROW, 'key': 'games/media/audio.m4a', 'category': 'museum-unreferenced'},
                {**ROW, 'key': 'unknown/file.bin', 'category': 'museum-unreferenced'}]
        report = {'started_at': '2026-12-16T00:00:00+00:00', 'releases': {}, 'partitions': [{'partition': 'objects-000.jsonl.gz'}]}
        with tempfile.TemporaryDirectory() as out:
            with gzip.open(Path(out)/'objects-000.jsonl.gz', 'wt') as f:
                for row in rows: f.write(json.dumps(row)+'\n')
            plan = c.plan_from_inventory(out, report, 'museum', 30, {'ar/live/index.html'}, {})
        self.assertEqual([x['key'] for x in plan], [ROW['key']])

    def test_app_scope_preserves_live_previous_shared_and_pinned(self):
        old = 'games/r/20261001-abcdef12345'
        rollback = 'games/r/20261002-abcdef12345'
        rows = [{**ROW, 'key': old+'/index.html', 'category': 'application-old-release'},
                {**ROW, 'key': rollback+'/index.html', 'category': 'application-old-release'},
                {**ROW, 'key': 'games/media/a.bin', 'category': 'application-shared-or-metadata'}]
        report = {'started_at': '2026-12-16T00:00:00+00:00', 'releases': {
            k: {'category':'application-old-release', 'manifest_present':True, 'newest':STAMP.isoformat()}
            for k in (old, rollback)}, 'partitions':[{'partition':'objects-000.jsonl.gz'}]}
        channels = {'games': {'current':'20261214-abcdef12345', 'previous':'20261002-abcdef12345'}}
        with tempfile.TemporaryDirectory() as out:
            with gzip.open(Path(out)/'objects-000.jsonl.gz', 'wt') as f:
                for row in rows: f.write(json.dumps(row)+'\n')
            self.assertEqual([x['key'] for x in c.plan_from_inventory(out, report, 'games', 30, {}, channels)], [old+'/index.html'])
            self.assertEqual(c.plan_from_inventory(out, report, 'games', 30, {}, channels, pins=[old]), [])

if __name__ == '__main__': unittest.main()
