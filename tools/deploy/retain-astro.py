#!/usr/bin/env python3
"""Retain immutable Astro assets across release and rollback. Python stdlib only.

Local `pack`/`union` never contact a service. `release --persist-r2` is intended
only for the existing approved deployment jobs; it uses their existing AWS CLI
and bucket credentials. It never publishes a Worker, HTML, or a cache policy.
"""
from __future__ import annotations
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import tempfile
import zipfile

KEY = '_asset-retention/astro.zip'
MAX_FILES = 4096
MAX_BYTES = 64 * 1024 * 1024
MAX_SOURCES = 256
MAX_MANIFEST = 4 * 1024 * 1024
HASH = re.compile(r'^[a-f0-9]{64}$')
COMMIT = re.compile(r'^[a-f0-9]{40}$')
ASSET = re.compile(r'^_astro/(?:[A-Za-z0-9_.-]+/)*[A-Za-z0-9_.-]+\.[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+(?:\.map)?$')

class ContractError(ValueError):
    pass


def require(ok, message):
    if not ok:
        raise ContractError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def encoded(value):
    return (json.dumps(value, sort_keys=True, separators=(',', ':'), ensure_ascii=True) + '\n').encode()


def asset_path(path):
    require(isinstance(path, str) and ASSET.fullmatch(path) and all(p not in ('.', '..') for p in path.split('/')), f'not a content-hash _astro path: {path!r}')
    return path


def source_id(source):
    require(isinstance(source, dict), 'source must be an object')
    require(COMMIT.fullmatch(source.get('commit', '')) is not None, 'source commit must be a full Git SHA')
    require(type(source.get('build_run')) is int and source['build_run'] > 0, 'source build_run must be positive integer')
    require(source.get('repository') == 'amado2k5/islam-museum', 'unexpected source repository')
    if 'artifact_sha256' in source:
        require(HASH.fullmatch(source['artifact_sha256']) is not None, 'invalid artifact digest')
    return f"{source['build_run']}:{source['commit']}"


def validate(manifest, assets):
    require(isinstance(manifest, dict) and manifest.get('version') == 1, 'unsupported retention manifest')
    sources = manifest.get('sources')
    records = manifest.get('files')
    require(isinstance(sources, dict) and 0 < len(sources) <= MAX_SOURCES, 'invalid or excessive source count')
    for sid, source in sources.items():
        require(sid == source_id(source), 'source identity mismatch')
    require(isinstance(records, dict) and 0 < len(records) <= MAX_FILES, 'invalid or excessive file count')
    require(set(records) == set(assets), 'package file set differs from manifest')
    total = 0
    for path, record in records.items():
        asset_path(path)
        require(isinstance(record, dict), f'invalid record {path}')
        require(type(record.get('size')) is int and record['size'] >= 0, f'invalid size {path}')
        require(HASH.fullmatch(record.get('sha256', '')) is not None, f'invalid digest {path}')
        owners = record.get('sources')
        require(isinstance(owners, list) and owners and owners == sorted(set(owners)) and all(s in sources for s in owners), f'invalid source references {path}')
        data = assets[path]
        require(len(data) == record['size'] and sha(data) == record['sha256'], f'asset checksum mismatch: {path}')
        total += len(data)
    require(total <= MAX_BYTES, f'retention exceeds {MAX_BYTES} bytes; review capacity without silently pruning')
    require(len(encoded(manifest)) <= MAX_MANIFEST, 'retention manifest exceeds capacity; review without pruning')
    return manifest, assets


def package_from_assets(assets, source):
    sid = source_id(source)
    manifest = {'version': 1, 'sources': {sid: source}, 'files': {path: {'size': len(data), 'sha256': sha(data), 'sources': [sid]} for path, data in sorted(assets.items())}}
    return validate(manifest, assets)


def read_tree(root, source):
    root = Path(root)
    require(root.is_dir() and not root.is_symlink(), 'candidate root must be a real directory')
    folder = root / '_astro'
    require(folder.is_dir() and not folder.is_symlink(), 'missing or symbolic _astro directory')
    assets = {}
    total = 0
    for base, dirs, names in os.walk(folder, followlinks=False):
        for name in dirs:
            require(not (Path(base) / name).is_symlink(), 'symlink directory in _astro')
        for name in sorted(names):
            file = Path(base) / name
            require(stat.S_ISREG(file.lstat().st_mode), f'not a regular asset: {file}')
            path = asset_path(file.relative_to(root).as_posix())
            total += file.stat().st_size
            require(len(assets) < MAX_FILES and total <= MAX_BYTES, 'candidate asset capacity exceeded')
            assets[path] = file.read_bytes()
    return package_from_assets(assets, source)


def read_package(data):
    require(len(data) <= MAX_BYTES + MAX_MANIFEST + 1024 * 1024, 'package compressed size exceeds limit')
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        infos = archive.infolist()
        require(len(infos) <= MAX_FILES + 1, 'package has too many members')
        require(len({i.filename for i in infos}) == len(infos), 'duplicate ZIP member')
        names = {i.filename for i in infos}
        require('manifest.json' in names, 'missing manifest')
        total = 0
        for info in infos:
            require(not info.is_dir() and not info.flag_bits & 1, 'directory or encrypted ZIP member')
            mode = info.external_attr >> 16
            require(not stat.S_ISLNK(mode), 'symbolic ZIP member')
            require(not stat.S_IFMT(mode) or stat.S_ISREG(mode), 'nonregular ZIP member')
            if info.filename == 'manifest.json':
                require(info.file_size <= MAX_MANIFEST, 'manifest too large')
            else:
                asset_path(info.filename)
                total += info.file_size
        require(total <= MAX_BYTES, 'package expands beyond limit')
        manifest = json.loads(archive.read('manifest.json'))
        assets = {name: archive.read(name) for name in sorted(names - {'manifest.json'})}
    return validate(manifest, assets)


def write_package(package):
    manifest, assets = validate(*package)
    target = io.BytesIO()
    with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in [('manifest.json', encoded(manifest)), *sorted(assets.items())]:
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            archive.writestr(info, data, compresslevel=9)
    return target.getvalue()


def merge(packages):
    sources, records, assets = {}, {}, {}
    for manifest, data in packages:
        validate(manifest, data)
        for sid, source in manifest['sources'].items():
            if sid in sources:
                # Enrich archive provenance only when shared fields agree.
                require(all(sources[sid][k] == v for k, v in source.items() if k in sources[sid]), f'source provenance collision: {sid}')
                sources[sid].update(source)
            else:
                sources[sid] = dict(source)
        for path, body in data.items():
            if path in assets:
                require(assets[path] == body, f'immutable path/hash collision: {path}')
                records[path]['sources'] = sorted(set(records[path]['sources']) | set(manifest['files'][path]['sources']))
            else:
                assets[path] = body
                records[path] = dict(manifest['files'][path])
    result = {'version': 1, 'sources': dict(sorted(sources.items())), 'files': dict(sorted(records.items()))}
    return validate(result, assets)


def install(package, root):
    """Two-phase collision validation; exclusively add missing files, never overwrite."""
    manifest, assets = validate(*package)
    root = Path(root)
    require(root.is_dir() and not root.is_symlink(), 'target must be an existing real directory')
    missing = []
    for path, body in assets.items():
        target = root / path
        parent = target.parent
        while parent != root:
            require(not parent.is_symlink(), 'symbolic target ancestor')
            parent = parent.parent
        require(not target.is_symlink(), 'symbolic target asset')
        if target.exists():
            require(target.is_file() and target.read_bytes() == body, f'target collision: {path}')
        else:
            missing.append((target, body))
    created = []
    try:
        for target, body in missing:
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open('xb') as file:
                created.append(target)
                file.write(body)
    except Exception:
        for target in created:
            target.unlink(missing_ok=True)
        raise
    return len(created)


def summary(package):
    manifest, assets = package
    return {'files': len(assets), 'bytes': sum(map(len, assets.values())), 'sources': list(manifest['sources']), 'manifest_sha256': sha(encoded(manifest)), 'limits': {'files': MAX_FILES, 'bytes': MAX_BYTES, 'sources': MAX_SOURCES}}


BRIDGE_PATHS = frozenset([
    'shell/shell.js', 'shell/page-tools.js', 'shell/graph-views.js',
    'shell/place-map.js', 'shell/workbench.js', 'shell/festivity/kuffiyeh.css',
    'brand/museum-arcade.svg', 'brand/museum-vault.svg',
    'brand/museum-court.svg', 'brand/museum-screen.svg',
    'brand/museum-ink-knowledge.svg', 'brand/museum-ink-trace.svg',
    'brand/museum-ink-thread.svg', 'brand/museum-ink-LICENSE.txt',
])


def regular_under(root, relative, may_be_missing=False):
    root = Path(root)
    require(root.is_dir() and not root.is_symlink(), 'bridge root must be a real directory')
    file = root / relative
    cursor = file
    while cursor != root:
        require(not cursor.is_symlink(), 'symbolic compatibility resource')
        cursor = cursor.parent
    if not file.exists():
        require(may_be_missing, f'missing required compatibility resource: {relative}')
        return None
    require(file.is_file(), f'nonregular compatibility resource: {relative}')
    return file.read_bytes()


def plan_bridge(workflow_root, dist, manifest_data, workflow_sha):
    """Validate a narrow reviewed bridge completely before changing any artifact."""
    require(COMMIT.fullmatch(workflow_sha) is not None, 'bridge workflow revision must be a full Git SHA')
    require(len(manifest_data) <= 65536, 'bridge manifest too large')
    manifest = json.loads(manifest_data)
    require(manifest.get('version') == 1 and manifest.get('interface') == 'museum-2', 'unknown compatibility interface')
    records = manifest.get('files')
    require(isinstance(records, dict) and set(records) == BRIDGE_PATHS, 'bridge must contain exactly the reviewed allowlist')
    changes = {}
    for path, record in records.items():
        require(isinstance(record, dict) and record.get('source') == 'site/public/' + path, 'bridge source outside reviewed public file')
        require(HASH.fullmatch(record.get('sha256', '')) is not None, 'invalid bridge source hash')
        replaceable = record.get('replaceable_sha256')
        require(isinstance(replaceable, list) and all(isinstance(h, str) and HASH.fullmatch(h) for h in replaceable), 'invalid replaceable bridge hashes')
        require(type(record.get('allow_missing')) is bool, 'bridge absence permission must be explicit')
        body = regular_under(workflow_root, record['source'])
        require(len(body) == record.get('size') and sha(body) == record['sha256'], f'workflow bridge bytes changed; review manifest: {path}')
        previous = regular_under(dist, path, record['allow_missing'])
        require(previous is None or sha(previous) == record['sha256'] or sha(previous) in replaceable, f'unreviewed stable artifact version: {path}')
        changes[path] = {'bytes': body, 'previous': previous}
    require(sum(len(c['bytes']) for c in changes.values()) <= 512 * 1024, 'compatibility bridge capacity exceeded')
    return {'files': changes, 'workflow_sha': workflow_sha, 'manifest_sha256': sha(manifest_data), 'interface': manifest['interface']}


def install_bridge(plan, dist):
    root = Path(dist)
    # Detect an artifact changing between validation and application, before replacing any file.
    for path, change in plan['files'].items():
        current = regular_under(root, path, change['previous'] is None)
        require(current == change['previous'], f'compatibility artifact changed after preflight: {path}')
    report = {'interface': plan['interface'], 'workflow_sha': plan['workflow_sha'], 'manifest_sha256': plan['manifest_sha256'], 'files': {}}
    for path, change in plan['files'].items():
        target = root / path
        body, previous = change['bytes'], change['previous']
        if body != previous:
            target.parent.mkdir(parents=True, exist_ok=True)
            handle, temporary = tempfile.mkstemp(prefix='.museum-compat-', dir=target.parent)
            try:
                with os.fdopen(handle, 'wb') as file:
                    file.write(body)
                os.chmod(temporary, 0o644)
                os.replace(temporary, target)
            finally:
                Path(temporary).unlink(missing_ok=True)
        report['files'][path] = {'sha256': sha(body), 'size': len(body), 'previous_sha256': sha(previous) if previous is not None else None, 'changed': body != previous}
    return report


class AwsStore:
    """Existing deployment AWS CLI, explicit bucket, no credential output."""
    def __init__(self, bucket, endpoint):
        require(bool(re.fullmatch(r'[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]', bucket)), 'invalid bucket')
        require(bool(re.fullmatch(r'https://[a-f0-9]{32}\.r2\.cloudflarestorage\.com', endpoint)), 'unexpected R2 endpoint')
        self.base = ['aws', 's3api']
        self.args = ['--bucket', bucket, '--endpoint-url', endpoint, '--output', 'json', '--no-cli-pager']
        # Fail before any upload if the installed AWS CLI lacks conditional PUT.
        p = subprocess.run(self.base + ['put-object', '--generate-cli-skeleton', 'input'], capture_output=True, text=True)
        require(p.returncode == 0 and {'IfMatch', 'IfNoneMatch'} <= set(json.loads(p.stdout)), 'AWS CLI must support conditional put-object')

    def get(self, key):
        with tempfile.TemporaryDirectory(prefix='retain-astro-get-') as tmp:
            file = Path(tmp) / 'object'
            p = subprocess.run(self.base + ['get-object', '--key', key, *self.args, str(file)], capture_output=True, text=True)
            if p.returncode:
                if re.search(r'\((?:NoSuchKey|404)\)', p.stderr):
                    return None, None
                raise ContractError(f'R2 read failed for {key}; refusing missing-state fallback (AWS exit {p.returncode})')
            meta = json.loads(p.stdout)
            etag = meta.get('ETag')
            require(isinstance(etag, str) and etag.startswith('"') and etag.endswith('"'), 'missing strong R2 ETag')
            require(file.stat().st_size <= MAX_BYTES + MAX_MANIFEST + 1024 * 1024, 'R2 object exceeds limit')
            return file.read_bytes(), etag

    def put(self, key, data, previous_etag):
        with tempfile.TemporaryDirectory(prefix='retain-astro-put-') as tmp:
            file = Path(tmp) / 'object.zip'
            file.write_bytes(data)
            condition = ['--if-match', previous_etag] if previous_etag else ['--if-none-match', '*']
            p = subprocess.run(self.base + ['put-object', '--key', key, '--body', str(file), '--content-type', 'application/zip', *condition, *self.args], capture_output=True, text=True)
            require(p.returncode == 0, f'conditional retention write failed (AWS exit {p.returncode}); no Worker may deploy')
            result = json.loads(p.stdout)
            require(isinstance(result.get('ETag'), str), 'conditional write returned no ETag')
            return result['ETag']


def release(dist, bootstrap, source, store, allow_empty=False, bridge=None):
    """Persist union BEFORE Worker publication, so failed/partial releases are retained."""
    current = read_tree(dist, source)
    boot = read_package(bootstrap)
    previous_data, previous_etag = store.get(KEY)
    stamp_data, _ = store.get('api/v1/meta/deploy.json')
    packages = [boot, current]
    if previous_data is not None:
        packages.append(read_package(previous_data))  # corruption is fatal, never bootstrap over it
    if stamp_data is None:
        require(previous_data is None and allow_empty, 'no deployed stamp; only an explicitly empty seeded environment may initialize')
    else:
        stamp = json.loads(stamp_data)
        stamp_id = source_id({'repository': 'amado2k5/islam-museum', 'commit': stamp.get('commit'), 'build_run': stamp.get('build_run')})
        known = set(boot[0]['sources']) | (set(packages[-1][0]['sources']) if previous_data is not None else set())
        require(stamp_id in known, f'deployed generation {stamp_id} has no verified retained assets; obtain exact artifact before release')
    combined = merge(packages)
    packed = write_package(combined)
    bridge_report = install_bridge(bridge, dist) if bridge is not None else None
    added = install(combined, dist)
    # New state becomes durable before any Worker change. A failed CAS stops the job.
    next_etag = store.put(KEY, packed, previous_etag)
    verify, observed_etag = store.get(KEY)
    require(verify == packed and observed_etag == next_etag, 'retention read-back mismatch; no Worker may deploy')
    return {**summary(combined), 'compatibility_bridge': bridge_report, 'added_to_candidate': added, 'package_sha256': sha(packed), 'previous_package_sha256': sha(previous_data) if previous_data is not None else None, 'previous_etag': previous_etag, 'next_etag': next_etag, 'private_key': KEY, 'bootstrap_sha256': sha(bootstrap), 'source': source}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    pack = commands.add_parser('pack', help='Local only: package an exact _astro tree with provenance')
    pack.add_argument('--root', required=True); pack.add_argument('--source', required=True); pack.add_argument('--out', required=True)
    union = commands.add_parser('union', help='Local only: validate and union complete immutable packages')
    union.add_argument('--package', action='append', required=True); union.add_argument('--out', required=True)
    live = commands.add_parser('release', help='Approved deployment only: union and persist into existing R2 bucket')
    for name in ['dist', 'bootstrap', 'commit', 'build-run', 'bucket', 'endpoint', 'report', 'bridge-root', 'bridge-manifest', 'bridge-source-sha']:
        live.add_argument('--' + name, required=True)
    live.add_argument('--persist-r2', action='store_true', required=True)
    live.add_argument('--allow-empty', action='store_true')
    args = parser.parse_args()
    if args.command == 'pack':
        package = read_tree(args.root, json.loads(Path(args.source).read_text()))
    elif args.command == 'union':
        package = merge([read_package(Path(p).read_bytes()) for p in args.package])
    else:
        require(not Path(args.report).exists(), 'report already exists; refuse an ambiguous release receipt')
        source = {'repository': 'amado2k5/islam-museum', 'commit': args.commit, 'build_run': int(args.build_run)}
        bridge = plan_bridge(args.bridge_root, args.dist, Path(args.bridge_manifest).read_bytes(), args.bridge_source_sha)
        report = release(args.dist, Path(args.bootstrap).read_bytes(), source, AwsStore(args.bucket, args.endpoint), args.allow_empty, bridge)
        with Path(args.report).open('x') as file:
            file.write(json.dumps(report, indent=2) + '\n')
        print(json.dumps(report, indent=2)); return
    packed = write_package(package)
    with Path(args.out).open('xb') as file:
        file.write(packed)
    print(json.dumps({**summary(package), 'package_sha256': sha(packed), 'output': args.out}, indent=2))


if __name__ == '__main__':
    main()
