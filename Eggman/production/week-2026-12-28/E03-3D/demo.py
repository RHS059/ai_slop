from pathlib import Path
import os,sys
os.chdir(Path(__file__).resolve().parent)
exec(open('stage.py').read())
uid=sys.argv[1]
exec(open(uid.lower()+'.py').read())
if len(sys.argv)>2:
 args=[tuple(map(float,item.split('/')))for item in sys.argv[2:]]
 w=360;h=640;n=min(4,len(args));sheet=Image.new('RGB',(n*w,h*ceil(len(args)/n)))
 for i,a in enumerate(args):
  start=time.time();im=drawframe(*a);print(i,'%.3fs'%(time.time()-start));im.save(uid+'-%02d.png'%i);sheet.paste(im.resize((w,h)),(i%n*w,i//n*h))
 sheet.save(uid+'-proof.jpg',quality=93)

