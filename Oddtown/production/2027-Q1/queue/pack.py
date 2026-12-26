"""Split a finished Q1 MP4 into independently verifiable 6 MB GitHub parts."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile


def package(movie, destination, expected):
    if not re.fullmatch(r'[ET]\d{2,3}-[A-Za-z0-9_-]+\.mp4', movie.name):
        raise ValueError('Use an episode-prefixed MP4 filename with letters, digits, dashes or underscores.')
    if 'draft' in movie.stem.lower():
        raise ValueError('Keep draft files private.')
    if movie.name.startswith('T22-'):
        import ledger
        report = ledger.load(ledger.HERE / 'reports')['T22']
        if report.get('master', {}).get('sha256') != expected:
            raise ValueError('T22 requires a user-resolved voice hold and a matching final master report.')
    if not re.fullmatch('[a-f0-9]{64}', expected):
        raise ValueError('Expected SHA-256 must contain 64 lowercase hexadecimal characters.')
    if destination.exists() or destination.is_symlink():
        raise ValueError('Choose a new media directory.')
    with tempfile.TemporaryDirectory(dir=destination.parent) as stage:
        folder = Path(stage) / 'media'
        folder.mkdir()
        parts, checksum, size = [], hashlib.sha256(), 0
        with movie.open('rb') as source:
            while block := source.read(6_000_000):
                name = f'{movie.name}.{len(parts)+1:03d}'
                (folder / name).write_bytes(block)
                parts.append(dict(name=name, bytes=len(block), sha256=hashlib.sha256(block).hexdigest()))
                checksum.update(block)
                size += len(block)
        if not size or checksum.hexdigest() != expected:
            raise ValueError('Empty movie or SHA-256 mismatch.')
        manifest = dict(file=movie.name, bytes=size, sha256=expected, parts=parts)
        (folder / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
        template = Path(__file__).with_name('restore.py.in').read_text()
        restore = template.replace('@filename@', movie.name).replace('@sha256@', expected)
        restore = restore.replace('@bytes@', str(size)).replace('@count@', str(len(parts)))
        (folder / 'restore.py').write_text(restore)
        (folder / 'README.md').write_text(
            f'# Restore {movie.name}\n\n'
            f'Keep all {len(parts)} numbered pieces in this folder. From here run '
            '`python3 restore.py --verify-only` to check the pieces, total length and combined SHA-256. '
            'Run `python3 restore.py` to rebuild the MP4 in the parent directory. '
            'Use `--output-dir PATH` for another existing directory. Existing files stay intact. '
            'On Linux, `sha256sum -c SHA256SUMS` also checks the manifest, script and this guide.\n\n'
            f'The master is {size:,} bytes with SHA-256 `{expected}`.\n')
        sums = [f"{p['sha256']}  {p['name']}" for p in parts]
        for name in ('manifest.json', 'restore.py', 'README.md'):
            sums.append(f'{hashlib.sha256((folder / name).read_bytes()).hexdigest()}  {name}')
        (folder / 'SHA256SUMS').write_text('\n'.join(sums) + '\n')
        subprocess.run([sys.executable, str(folder / 'restore.py'), '--verify-only'], check=True)
        folder.rename(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('movie', type=Path)
    parser.add_argument('destination', type=Path)
    parser.add_argument('--sha256', required=True)
    args = parser.parse_args()
    try:
        package(args.movie, args.destination, args.sha256)
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))
