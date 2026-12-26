"""Restore the original 45-second E03 master using only the Python standard library."""
import hashlib,json,os,tempfile
from pathlib import Path
home=Path(__file__).resolve().parent
info=json.loads((home/'proof/verify.json').read_text())
target=home/'E03-Knuckles-and-the-Master-Emerald.mp4'
assert target.name==info['file']
def verify(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
    if path.stat().st_size!=info['bytes'] or h.hexdigest()!=info['sha256']:
        raise SystemExit('File differs from the approved release. Original files were kept.')
if target.exists() or target.is_symlink():
    verify(target)
else:
    hashes={name:sha for sha,name in (s.split('  ',1)for s in (home/'SHA256SUMS').read_text().splitlines())}
    with tempfile.TemporaryDirectory(dir=home) as scratch:
        temp=Path(scratch)/'master'
        with temp.open('wb') as out:
            for i in range(1,9):
                part='media/'+target.name+'.%03d'%i
                src=home/part
                if not src.is_file():raise SystemExit('Missing '+part)
                chunk=src.read_bytes()
                if hashlib.sha256(chunk).hexdigest()!=hashes[part]:raise SystemExit('Checksum mismatch for '+part)
                out.write(chunk)
        verify(temp)
        os.link(temp,target)
print('Verified',target.name,info['bytes'],'bytes')
