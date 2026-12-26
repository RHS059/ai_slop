"""Reassemble Oddtown masters. Only Python 3.10+ and the checked-out parts are needed."""
import argparse, hashlib, json, os
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parent

def check(path, expected):
    with path.open('rb') as stream:
        digest = hashlib.sha256()
        for data in iter(lambda: stream.read(1024*1024), b''):
            digest.update(data)
    if path.stat().st_size != expected['size'] or digest.hexdigest() != expected['sha256']:
        raise ValueError(f'Checksum mismatch for {path}')

def restore(tag, output, verify_only):
    folder = ROOT / tag
    spec = json.loads((folder / 'index.json').read_text(encoding='utf-8'))
    if spec['file'] != f'{tag}.mp4':
        raise ValueError(f'Invalid entry for {tag}')
    target = output / spec['file']
    if not verify_only and target.exists():
        check(target, spec)
        print(f'{tag} verified existing {target}')
        return
    if not verify_only:
        output.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256()
    length = 0
    temp = None
    try:
        if not verify_only:
            temp = NamedTemporaryFile(prefix=f'.{tag}-', dir=output, delete=False)
        for number, part in enumerate(spec['parts'], 1):
            if part['file'] != f'{tag}.mp4.{number:03d}':
                raise ValueError('Unexpected part order')
            source = folder / part['file']
            data = source.read_bytes()
            if len(data) != part['size'] or hashlib.sha256(data).hexdigest() != part['sha256']:
                raise ValueError(f'Invalid part {source}')
            digest.update(data)
            length += len(data)
            if temp:
                temp.write(data)
        if length != spec['size'] or digest.hexdigest() != spec['sha256']:
            raise ValueError(f'Assembled checksum failed for {tag}')
        if temp:
            temp.close()
            check(Path(temp.name), spec)
            os.link(temp.name, target)
        print(f'{tag}  {digest.hexdigest()}  {length:,} bytes')
    finally:
        if temp:
            temp.close()
            Path(temp.name).unlink(missing_ok=True)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('episodes', nargs='*', help='One or more episode codes, for example T02 T09')
    parser.add_argument('--out', type=Path, default=ROOT / 'restored')
    parser.add_argument('--verify-only', action='store_true', help='Check all parts and assembled SHA-256 without writing MP4s')
    args = parser.parse_args()
    episodes = [f'T{i:02}' for i in range(1,22)]
    for tag in args.episodes or episodes:
        if tag not in episodes:
            parser.error(f'Unknown episode {tag}')
        restore(tag, args.out, args.verify_only)

if __name__ == '__main__':
    main()

