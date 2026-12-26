"""Verify each part and restore the exact MP4 without re-encoding."""
from pathlib import Path
import argparse,hashlib,json,os,tempfile
here=Path(__file__).resolve().parent
info=json.loads((here/'manifest.json').read_text())
filename='E09-Someone-Knocked-on-Your-Submarine.mp4'
expected='2ad2effcb2aa55e6caea259f7a2d192559156717af4553e57ba03795609a476f'
if (info['file'],info['sha256'],info['bytes'],len(info['parts']))!=(filename,expected,81625437,14):
    raise SystemExit('Unexpected release manifest')
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--verify-only',action='store_true',help='Check all parts without writing an MP4.')
cli.add_argument('--output-dir',type=Path,default=here.parent,help='Existing destination folder. Defaults to the parent of media.')
args=cli.parse_args()
target=args.output_dir.resolve()/filename
def verify(path):
    digest=hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda:stream.read(1024*1024),b''):digest.update(block)
    if path.stat().st_size!=info['bytes'] or digest.hexdigest()!=expected:
        raise SystemExit('Existing file differs from the release. It was kept unchanged.')
def pieces(out=None):
    sha=hashlib.sha256()
    for i,entry in enumerate(info['parts'],1):
        path=here/(filename+'.%03d'%i)
        if entry['name']!=path.name or not path.is_file():
            raise SystemExit('Check missing part '+path.name)
        data=path.read_bytes()
        if len(data)!=entry['bytes'] or hashlib.sha256(data).hexdigest()!=entry['sha256']:
            raise SystemExit('Checksum mismatch on '+path.name)
        if out is not None:out.write(data)
        sha.update(data)
    if sum(p['bytes'] for p in info['parts'])!=info['bytes'] or sha.hexdigest()!=expected:raise SystemExit('Combined checksum mismatch')
if args.verify_only:
    pieces()
elif target.exists() or target.is_symlink():
    pieces();verify(target)
else:
    with tempfile.TemporaryDirectory(dir=target.parent) as d:
        tmp=Path(d)/'output'
        with tmp.open('xb') as output:pieces(output)
        verify(tmp)
        os.link(tmp,target)
print('Verified',filename,info['bytes'],'bytes',expected)
