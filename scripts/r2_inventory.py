"""Read-only R2 inventory. Object metadata and classifications, never object deletion.

Uses the S3 credentials already used by deployment workflows. Each top-level prefix
is streamed to a gzip JSONL partition; memory does not grow with the object listing.
Public URLs are not used, since cached manifests are unsuitable for cleanup.
"""
import argparse
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import gzip
import hashlib
import json
import os
from pathlib import Path
import re

MANIFEST = '_r2-sync/manifest.json'
APPS = ('games', 'dive', 'university')
LANGS = ('ar', 'en', 'ur', 'fr', 'es', 'tr', 'id')
OWNED = {*LANGS, *(f'pagefind-{x}' for x in LANGS), 'api', 'media', 'edu',
         'timeline-data', 'gift-shop', 'brand', 'openapi', 'podcast'}
ROOT = re.compile(r'^(sitemap[\w-]*\.xml|feed\.xml|robots\.txt|BingSiteAuth\.xml|'
                  r'llms(-full)?\.txt|search-synonyms\.[\w]+\.json|'
                  r'favicon[\w-]*\.(png|svg|ico)|apple-touch-icon\.png|\.well-known/api-catalog)$')
RELEASE = re.compile(r'^(games|dive|university)/r/([0-9]{8}-[a-f0-9]{7,40}(?:-p)?)/(.+)$')


def valid_key(key):
    return (isinstance(key, str) and bool(key) and not key.startswith('/') and
            not any(x in ('', '.', '..') for x in key.split('/')) and
            not any(ord(c) < 32 for c in key) and '\\' not in key)


def classify(key, referenced, channels):
    if key in referenced:
        return 'museum-live'
    if key.startswith('_r2-sync/'):
        return 'sync-metadata'
    app = key.split('/')[0]
    if app in APPS:
        channel = channels.get(app)
        if not channel:
            return 'application-blocked-missing-channel'
        release = RELEASE.fullmatch(key)
        if release:
            if release[2] in (channel['current'], channel.get('previous')):
                return 'application-current-or-rollback'
            return 'application-old-release'
        return 'application-shared-or-metadata'
    if not valid_key(key):
        return 'unknown-protected'
    if key.startswith('_staging/'):
        return 'staging'
    if app in OWNED or ROOT.fullmatch(key):
        return 'museum-unreferenced'
    return 'unknown-protected'


def validate_manifest(value):
    if value.get('version') != 1 or value.get('partial') is not False:
        raise ValueError('Missing version or complete manifest; publish may be in progress')
    files = value.get('files')
    if not isinstance(files, dict) or len(files) < 1000:
        raise ValueError('Missing or unexpectedly small manifest')
    if any(not valid_key(k) or not isinstance(v, str) or not re.fullmatch('[a-f0-9]{64}', v)
           for k, v in files.items()):
        raise ValueError('Invalid manifest key/hash')
    return files


def read_json(s3, bucket, key, optional=False):
    try:
        obj = s3.get_object(Bucket=bucket, Key=key)
    except Exception as error:
        code = getattr(error, 'response', {}).get('Error', {}).get('Code')
        if optional and code in ('NoSuchKey', '404'):
            return None, {'key': key, 'etag': None}
        raise
    body = obj['Body'].read()
    return json.loads(body), {'key': key, 'etag': obj['ETag'],
                              'sha256': hashlib.sha256(body).hexdigest(),
                              'modified': obj['LastModified'].isoformat()}


def check_snapshots(s3, bucket, snapshots):
    for snapshot in snapshots:
        try:
            etag = s3.head_object(Bucket=bucket, Key=snapshot['key'])['ETag']
        except Exception as error:
            code = getattr(error, 'response', {}).get('Error', {}).get('Code')
            if code not in ('NoSuchKey', '404', 'NotFound'):
                raise
            etag = None
        if etag != snapshot['etag']:
            raise ValueError(f"Changed during inventory: {snapshot['key']}; discard candidates and repeat")


def list_pages(s3, bucket, **kwargs):
    cursor = None
    while True:
        page = s3.list_objects_v2(Bucket=bucket, MaxKeys=1000,
                                 **kwargs, **({'ContinuationToken': cursor} if cursor else {}))
        yield page
        if not page.get('IsTruncated'):
            break
        next_cursor = page.get('NextContinuationToken')
        if not next_cursor or next_cursor == cursor:
            raise ValueError('Invalid pagination cursor')
        cursor = next_cursor


def count():
    return {'objects': 0, 'bytes': 0}


def release_candidates(releases, days, now, pins=()):
    """Whole old releases only. The youngest member sets the retention clock."""
    return {key: value for key, value in releases.items()
            if key not in pins and value['category'] == 'application-old-release'
            and value['manifest_present']
            and (now - datetime.fromisoformat(value['newest'])).total_seconds() >= days * 86400}


def multipart_inventory(s3, bucket):
    """Incomplete upload parts are billed storage but are not ordinary objects."""
    uploads, marker = [], {}
    while True:
        page = s3.list_multipart_uploads(Bucket=bucket, **marker)
        for upload in page.get('Uploads', []):
            parts, part_marker, size = 0, {}, 0
            while True:
                listed = s3.list_parts(Bucket=bucket, Key=upload['Key'], UploadId=upload['UploadId'], **part_marker)
                parts += len(listed.get('Parts', []))
                size += sum(x['Size'] for x in listed.get('Parts', []))
                if not listed.get('IsTruncated'):
                    break
                next_part = listed.get('NextPartNumberMarker')
                if next_part is None or next_part == part_marker.get('PartNumberMarker'):
                    raise ValueError('Invalid multipart part cursor')
                part_marker = {'PartNumberMarker': next_part}
            uploads.append({'key': upload['Key'], 'initiated': upload['Initiated'].isoformat(), 'parts': parts, 'bytes': size})
        if not page.get('IsTruncated'):
            break
        following = {'KeyMarker': page.get('NextKeyMarker'), 'UploadIdMarker': page.get('NextUploadIdMarker')}
        if not all(following.values()) or following == marker:
            raise ValueError('Invalid multipart upload cursor')
        marker = following
    return {'uploads': uploads, 'bytes': sum(x['bytes'] for x in uploads)}


def inventory(s3, bucket, out, now=None, threads=4):
    now = now or datetime.now(timezone.utc)
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        raise ValueError('Output directory must be empty')
    main, snapshot = read_json(s3, bucket, MANIFEST)
    referenced = validate_manifest(main)
    snapshots = [snapshot]
    channels = {}
    for app in APPS:
        channel, snap = read_json(s3, bucket, f'{app}/channel.json', optional=True)
        if channel is not None:
            expected = {'games': 'im.play.channel', 'dive': 'im.dive.channel', 'university': 'im.university.channel'}[app]
            if channel.get('format') != expected or channel.get('version') != 1:
                raise ValueError(f'Invalid {app} channel format')
            for name in ('current', 'previous'):
                rid = channel.get(name)
                if (name == 'current' or rid is not None) and (
                        not isinstance(rid, str) or not RELEASE.fullmatch(f'{app}/r/{rid}/index.html')):
                    raise ValueError(f'Invalid {app} {name} release')
        channels[app] = channel
        snapshots.append(snap)

    # Delimiter partitions cover every root object and every top-level prefix exactly once.
    prefixes, roots = [], []
    for page in list_pages(s3, bucket, Delimiter='/'):
        prefixes.extend(x['Prefix'] for x in page.get('CommonPrefixes', []))
        roots.extend(page.get('Contents', []))
    if len(prefixes) != len(set(prefixes)):
        raise ValueError('Repeated top-level prefix')

    def scan(task):
        index, prefix = task
        totals = defaultdict(count)
        ages = {str(d): count() for d in (7, 14, 30)}
        releases = {}
        filename = f'objects-{index:03}.jsonl.gz'
        with gzip.open(out / filename, 'wt', encoding='utf-8') as stream:
            pages = [{'Contents': roots}] if prefix is None else list_pages(s3, bucket, Prefix=prefix)
            for page in pages:
                for obj in page.get('Contents', []):
                    key, size = obj['Key'], obj['Size']
                    modified = obj['LastModified']
                    category = classify(key, referenced, channels)
                    age = (now - modified).total_seconds() / 86400
                    row = {'key': key, 'size': size, 'etag': obj['ETag'],
                           'modified': modified.isoformat(), 'category': category}
                    stream.write(json.dumps(row, ensure_ascii=False) + '\n')
                    totals[category]['objects'] += 1
                    totals[category]['bytes'] += size
                    if category == 'museum-unreferenced':
                        for days in ages:
                            if age >= int(days):
                                ages[days]['objects'] += 1
                                ages[days]['bytes'] += size
                    match = RELEASE.fullmatch(key)
                    if match:
                        rid = f'{match[1]}/r/{match[2]}'
                        release = releases.setdefault(rid, {**count(), 'newest': modified.isoformat(),
                                                           'manifest_present': False, 'category': category})
                        release['objects'] += 1
                        release['bytes'] += size
                        release['newest'] = max(release['newest'], modified.isoformat())
                        manifest_name = 'deploy-manifest.json' if match[1] == 'university' else 'release.json'
                        if match[3] == manifest_name:
                            release['manifest_present'] = True
        result = {'prefix': prefix or '(root)', 'partition': filename,
                  'categories': dict(totals), 'museum_candidates_by_days': ages, 'releases': releases}
        print(json.dumps({'scanned': result['prefix'], 'objects': sum(v['objects'] for v in totals.values())}), flush=True)
        return result

    with ThreadPoolExecutor(max_workers=threads) as pool:
        partitions = list(pool.map(scan, enumerate([None, *prefixes])))
    multipart = multipart_inventory(s3, bucket)
    check_snapshots(s3, bucket, snapshots)
    categories, ages, releases = defaultdict(count), {str(d): count() for d in (7, 14, 30)}, {}
    for part in partitions:
        for name, value in part['categories'].items():
            for metric in ('objects', 'bytes'):
                categories[name][metric] += value[metric]
        for days, value in part['museum_candidates_by_days'].items():
            for metric in ('objects', 'bytes'):
                ages[days][metric] += value[metric]
        releases.update(part['releases'])
    release_days = 7 if bucket == 'islam-museum-uat' else 30
    release_plan = release_candidates(releases, release_days, now)
    report = {'version': 1, 'mode': 'read-only', 'bucket': bucket, 'started_at': now.isoformat(),
              'completed_at': datetime.now(timezone.utc).isoformat(), 'snapshots': snapshots,
              'manifest_count': len(referenced), 'manifest_meta': {k: v for k, v in main.items() if k != 'files'},
              'channels': channels, 'categories': dict(categories), 'museum_candidates_by_days': ages,
              'releases': releases, 'partitions': partitions, 'incomplete_multipart': multipart,
              'release_retention_days': release_days, 'potential_old_releases': release_plan,
              'total': {m: sum(v[m] for v in categories.values()) for m in ('objects', 'bytes')}}
    (out / 'summary.json').write_text(json.dumps(report, indent=2) + '\n')
    lines = [f'# R2 inventory: {bucket}', '', 'Read only; nothing deleted.', '',
             '| Classification | Objects | GB |', '|---|---:|---:|']
    for name, value in categories.items():
        lines.append(f"| {name} | {value['objects']:,} | {value['bytes']/1e9:.4f} |")
    lines.extend(['', f"Total: {report['total']['objects']:,} objects, {report['total']['bytes']/1e9:.4f} GB.",
                  f"Incomplete multipart: {len(multipart['uploads'])} uploads, {multipart['bytes']/1e9:.4f} GB in parts.",
                  '', 'Museum orphan candidates (independent applications excluded):'])
    for days, value in ages.items():
        lines.append(f"- {days} days: {value['objects']:,} objects, {value['bytes']/1e9:.4f} GB")
    lines.extend(['', f'Potential old releases at {release_days} days: {len(release_plan)} directories, '
                  f"{sum(v['bytes'] for v in release_plan.values())/1e9:.4f} GB (before any additional pins)."])
    lines.extend(['', 'Old release directories are inventory categories, not approved deletion candidates.',
                  'Shared application media, missing channels, unknown paths, and sync metadata are protected.',
                  'Manifest and channel ETags were unchanged at the end of the scan.'])
    summary = '\n'.join(lines) + '\n'
    (out / 'summary.md').write_text(summary)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            f.write(summary)
    print(summary)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', default='r2-inventory')
    args = parser.parse_args()
    bucket = os.environ['R2_BUCKET']
    if bucket not in ('islam-museum-search', 'islam-museum-uat'):
        raise ValueError('Unexpected bucket')
    import boto3
    from botocore.config import Config
    client = boto3.client('s3', endpoint_url=f"https://{os.environ['CLOUDFLARE_ACCOUNT_ID']}.r2.cloudflarestorage.com",
                          region_name='auto', config=Config(retries={'mode': 'standard', 'max_attempts': 10},
                                                           max_pool_connections=8))
    inventory(client, bucket, args.output)


if __name__ == '__main__':
    main()
