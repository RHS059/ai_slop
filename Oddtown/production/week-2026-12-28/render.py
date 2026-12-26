"""Run from the distribution root, with Node dependencies installed and the EGL bridge built."""
from pathlib import Path
import argparse,sys
sys.path.insert(0,str(Path("week/render").resolve()))
from jobs import Title,run
p=argparse.ArgumentParser()
p.add_argument("episode",nargs="+",choices=[f"T{i:02}" for i in range(1,22)])
p.add_argument("--mux",action="store_true",help="Require a local mix.wav and render final captions and audio")
p.add_argument("--frames",default=None,help="Render selected diagnostic pictures instead of the video, e.g. 0,800,1200 or mid")
opt=p.parse_args()
for tag in opt.episode:
 t=Title(int(tag[1:]))
 if opt.frames:
  run("node","engine/weekly-ring.cjs","540",opt.frames,t.work/"frames",t.d/"project.json")
  continue
 t.motion()
 if opt.mux:
  t.encode()
  t.check()
