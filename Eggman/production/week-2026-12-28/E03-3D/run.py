from pathlib import Path
import os,sys,multiprocessing as mp,time
os.environ['OPENBLAS_NUM_THREADS']='1'
os.chdir(Path(__file__).resolve().parent)
exec(open('stage.py').read())
uid=sys.argv[1];start=int(sys.argv[2]);stop=int(sys.argv[3]);workers=int(sys.argv[4]);base=Path(__file__).resolve().parent
exec(open(uid.lower()+'.py').read())
output=base/'renders'/uid;output.mkdir(exist_ok=True,parents=True)
def drawrange(args):
 first,last=args
 start=time.time()
 for i in range(first,last):
  path=output/f'{i:04}.png'
  im=drawframe(i/60)
  tmp=path.with_suffix('.part')
  im.save(tmp,format='PNG',compress_level=1)
  tmp.replace(path)
 print(first,last,round(time.time()-start,2),'s',flush=True)
if __name__=='__main__':
 begin=time.time()
 with mp.get_context('fork').Pool(workers) as p:
  list(p.imap_unordered(drawrange,[(i,min(i+30,stop))for i in range(start,stop,30)]))
 print(stop-start,'frames',time.time()-begin,'elapsed',flush=True)
