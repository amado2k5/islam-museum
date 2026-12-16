"""Apply a reviewed inventory under the matching publisher's GitHub concurrency lock.

Dry-run by default. No broad prefix deletion: only the saved, aged candidate keys.
Metadata is rechecked before each batch; current manifests/channels must not move.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import gzip
import hashlib
import json
import os
from pathlib import Path
import re

from r2_inventory import (APPS, MANIFEST, RELEASE, classify, valid_key,
                          validate_manifest, read_json, check_snapshots, release_candidates)


def metadata(s3, bucket, key):
    try:
        result = s3.head_object(Bucket=bucket, Key=key)
        return {'etag': result['ETag'], 'size': result['ContentLength'],
                'modified': result['LastModified'].isoformat()}
    except Exception as error:
        if getattr(error, 'response', {}).get('Error', {}).get('Code') in ('NoSuchKey', '404', 'NotFound'):
            return None
        raise


def matches_inventory(s3, bucket, row, head):
    expected = {k: row[k] for k in ('etag', 'size', 'modified')}
    if head == expected:
        return True
    # ListObjectsV2 can retain milliseconds while HTTP HEAD Last-Modified only
    # has whole seconds. Confirm the exact original timestamp with a fresh LIST;
    # do not discard timestamp precision or relax the ETag/size comparison.
    if (head['etag'] != row['etag'] or head['size'] != row['size'] or
            datetime.fromisoformat(head['modified']) !=
            datetime.fromisoformat(row['modified']).replace(microsecond=0)):
        return False
    objects = s3.list_objects_v2(Bucket=bucket, Prefix=row['key'], MaxKeys=1).get('Contents', [])
    return len(objects) == 1 and objects[0]['Key'] == row['key'] and {
        'etag': objects[0]['ETag'], 'size': objects[0]['Size'],
        'modified': objects[0]['LastModified'].isoformat()} == expected


def plan_from_inventory(folder, report, scope, days, referenced, channels, pins=()):
    if scope not in ('museum', *APPS) or not isinstance(days, int) or days < 7:
        raise ValueError('Invalid scope or retention (minimum 7 days)')
    now = datetime.fromisoformat(report['started_at'])
    releases = release_candidates(report['releases'], days, now, pins)
    candidates = {}
    for part in report['partitions']:
        name = part['partition']
        if not re.fullmatch(r'objects-[0-9]+\.jsonl\.gz', name):
            raise ValueError('Unsafe partition filename')
        with gzip.open(Path(folder) / name, 'rt', encoding='utf-8') as f:
            for line in f:
                row = json.loads(line)
                key = row['key']
                if not valid_key(key):
                    continue
                category = classify(key, referenced, channels)
                if scope == 'museum':
                    wanted = category == 'museum-unreferenced' and row['category'] == category
                else:
                    match = RELEASE.fullmatch(key)
                    wanted = (category == 'application-old-release' and row['category'] == category
                              and match and match[1] == scope and f'{match[1]}/r/{match[2]}' in releases)
                if not wanted:
                    continue
                if (now - datetime.fromisoformat(row['modified'])).total_seconds() < days * 86400:
                    continue
                if key in candidates:
                    raise ValueError('Duplicate inventory key')
                if not isinstance(row['size'], int) or row['size'] < 0 or not isinstance(row['etag'], str):
                    raise ValueError('Invalid candidate metadata')
                candidates[key] = {k: row[k] for k in ('key', 'size', 'etag', 'modified')}
    return [candidates[k] for k in sorted(candidates)]


def fingerprint(rows):
    return hashlib.sha256(json.dumps(rows, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def delete_plan(s3, bucket, rows, snapshots, output, max_objects=0):
    """First batch is a 25-object canary. Every successful deletion is verified."""
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    selected = rows[:max_objects] if max_objects else rows
    stats = {'planned_objects': len(rows), 'planned_bytes': sum(x['size'] for x in rows),
             'selected_objects': len(selected), 'deleted_objects': 0, 'deleted_bytes': 0,
             'already_absent': 0, 'failed_objects': 0}
    # Appending receipts makes interrupted reruns auditable. Missing objects on a
    # resumed run count as absent, never as bytes reclaimed again.
    with open(output / 'receipts.jsonl', 'a') as receipt, ThreadPoolExecutor(max_workers=8) as pool:
        def record(row):
            receipt.write(json.dumps(row) + '\n')
            receipt.flush()
        def inspect(row):
            head = metadata(s3, bucket, row['key'])
            return head, head is None or matches_inventory(s3, bucket, row, head)
        offset = 0
        try:
            while offset < len(selected):
                size = 25 if offset == 0 else 1000
                batch = selected[offset:offset + size]
                check_snapshots(s3, bucket, snapshots)
                checks = list(pool.map(inspect, batch))
                present = []
                for row, (head, unchanged) in zip(batch, checks):
                    if head is None:
                        stats['already_absent'] += 1
                        record({'key': row['key'], 'status': 'already-absent', 'bytes_reclaimed': 0})
                    elif not unchanged:
                        raise ValueError(f"Object changed since inventory: {row['key']}; inventory={row}; head={head}")
                    else:
                        present.append(row)
                check_snapshots(s3, bucket, snapshots)
                if present:
                    response = s3.delete_objects(Bucket=bucket, Delete={
                        'Objects': [{'Key': row['key']} for row in present], 'Quiet': False})
                    deleted = {x['Key'] for x in response.get('Deleted', [])}
                    errors = {x['Key']: x.get('Code', 'unknown') for x in response.get('Errors', [])}
                    expected = {x['key'] for x in present}
                    if deleted - expected or set(errors) - expected or deleted & set(errors):
                        raise ValueError('Invalid multi-delete acknowledgement')
                    acknowledged = [x for x in present if x['key'] in deleted]
                    after = list(pool.map(lambda x: metadata(s3, bucket, x['key']), acknowledged))
                    for row, head in zip(acknowledged, after):
                        if head is not None:
                            errors[row['key']] = 'still-present-after-delete'
                            continue
                        stats['deleted_objects'] += 1
                        stats['deleted_bytes'] += row['size']
                        record({'key': row['key'], 'status': 'deleted-and-verified', 'bytes_reclaimed': row['size']})
                    failures = expected - deleted | set(errors)
                    for key in sorted(failures):
                        record({'key': key, 'status': 'failed', 'error': errors.get(key, 'missing-acknowledgement')})
                    stats['failed_objects'] += len(failures)
                    if failures:
                        raise ValueError(f'{len(failures)} deletions failed; stopping after recording successes')
                offset += len(batch)
                print(json.dumps(stats), flush=True)
            check_snapshots(s3, bucket, snapshots)
        finally:
            (output / 'deletion-summary.json').write_text(json.dumps(stats, indent=2) + '\n')
    return stats


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--inventory', required=True)
    parser.add_argument('--output', default='r2-cleanup')
    parser.add_argument('--scope', choices=('museum', *APPS), default='museum')
    parser.add_argument('--retention-days', type=int, default=30)
    parser.add_argument('--max-objects', type=int, default=0)
    parser.add_argument('--pin', action='append', default=[])
    args = parser.parse_args()
    bucket = os.environ['R2_BUCKET']
    if bucket not in ('islam-museum-search', 'islam-museum-uat') or args.max_objects < 0:
        raise ValueError('Invalid bucket or limit')
    apply = os.environ.get('DRY_RUN', 'true') == 'false'
    if apply and os.environ.get('CONFIRM') != f'DELETE-{bucket}':
        raise ValueError('Explicit bucket confirmation required')
    report = json.loads((Path(args.inventory) / 'summary.json').read_text())
    if report.get('version') != 1 or report.get('mode') != 'read-only' or report.get('bucket') != bucket:
        raise ValueError('Inventory does not match bucket/version')
    import boto3
    from botocore.config import Config
    s3 = boto3.client('s3', endpoint_url=f"https://{os.environ['CLOUDFLARE_ACCOUNT_ID']}.r2.cloudflarestorage.com",
                      region_name='auto', config=Config(retries={'mode': 'standard', 'max_attempts': 10},
                                                       max_pool_connections=10))
    owner_key = MANIFEST if args.scope == 'museum' else f'{args.scope}/channel.json'
    snapshots = [x for x in report['snapshots'] if x['key'] == owner_key]
    if len(snapshots) != 1 or not snapshots[0]['etag']:
        raise ValueError('Missing owner snapshot; cannot clean this scope')
    check_snapshots(s3, bucket, snapshots)
    main_manifest, _ = read_json(s3, bucket, MANIFEST)
    referenced = validate_manifest(main_manifest)
    channels = report['channels'].copy()
    if args.scope != 'museum':
        channels[args.scope], _ = read_json(s3, bucket, owner_key)
        if not channels[args.scope] or not channels[args.scope].get('current'):
            raise ValueError('Missing live channel')
    if args.scope == 'museum' and (datetime.now(timezone.utc) - datetime.fromisoformat(snapshots[0]['modified'])).total_seconds() > 14 * 86400:
        raise ValueError('Manifest older than 14 days; inventory/publish must be reviewed')
    pins = args.pin + [x.strip() for x in os.environ.get('R2_PINNED_RELEASES', '').split(',') if x.strip()]
    if any(not RELEASE.fullmatch(x + '/index.html') for x in pins):
        raise ValueError('Invalid pinned release prefix')
    rows = plan_from_inventory(args.inventory, report, args.scope, args.retention_days, referenced, channels, pins)
    out = Path(args.output)
    out.mkdir(parents=True, exist_ok=True)
    plan = {'bucket': bucket, 'scope': args.scope, 'dry_run': not apply,
            'retention_days': args.retention_days, 'objects': len(rows), 'bytes': sum(x['size'] for x in rows),
            'sha256': fingerprint(rows), 'snapshots': snapshots}
    (out / 'plan-summary.json').write_text(json.dumps(plan, indent=2) + '\n')
    with gzip.open(out / 'candidate-plan.jsonl.gz', 'wt') as f:
        for row in rows:
            f.write(json.dumps(row) + '\n')
    print(json.dumps(plan, indent=2), flush=True)
    if apply:
        stats = delete_plan(s3, bucket, rows, snapshots, out, args.max_objects)
        print(json.dumps(stats, indent=2))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            f.write(f"## R2 {'cleanup' if apply else 'dry run'}: {bucket} / {args.scope}\n\n")
            f.write('```json\n' + json.dumps(stats if apply else plan, indent=2) + '\n```\n')


if __name__ == '__main__':
    main()
