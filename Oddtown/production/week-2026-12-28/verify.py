"""Inspect the complete offline source graph without rendering or opening a network connection."""
from pathlib import Path
import json,struct,re,hashlib
P=Path(__file__).resolve().parent
S=P/'key'/'studio'
def read(f):return json.loads(f.read_text())
episodes=shots=frames=cc=0
models=set()
for n in range(1,22):
 d=P/'week'/f'T{n:02}'
 p=read(d/'project.json')
 assert p['fps']==60 and p['frames']==read(d/'beats.json')['frames'] and not p.get('audioSource')
 f=0
 for shot in p['shots']:
  assert f==shot['start']<shot['end']
  f=shot['end']
  ids=[a['id'] for a in shot['subjects']]
  assert len(set(ids))==len(ids)
  for a in shot['subjects']:
   if a.get('attach'):assert a['attach']['owner'] in ids
   if a.get('outfitTexture'):assert (S/a['outfitTexture']).is_file()
  used={shot['stage']}|{a['asset'] for a in shot['subjects']}
  assert used<=set(p['assets'])
  shots+=1
 assert f==p['frames']
 assert len(p['captions'])==(d/'captions.ass').read_text().count('Dialogue:')
 assert all(0<=c['start']<c['end']<=f for c in p['captions'])
 models.update(S/q for q in p['assets'].values())
 frames+=f;episodes+=1;cc+=len(p['captions'])
for a in read(S/'models/accessories/hair-accessories.json').values():models.add(S/a['file'])
for model in sorted(models):
 with model.open('rb') as file:
  assert struct.unpack('<4sII',file.read(12))==(b'glTF',2,model.stat().st_size),model
for js in S.rglob('*.js'):
 for m in re.findall(r"""(?:from\s*|import\(\s*)["'](\.[^'"?]+\.js)""",re.sub(r"/\*.*?\*/","",js.read_text(),flags=re.S)):
  assert (js.parent/m).is_file(),(js,m)
print(f'{episodes} stories, {shots} shots, {frames} frames, {cc} caption groups, {len(models)} referenced glTF assets')
if (P/'checksums.json').is_file():
 for f,h in read(P/'checksums.json').items():assert hashlib.sha256((P/f).read_bytes()).hexdigest()==h,f
 print('All original files match the distribution checksums.')
