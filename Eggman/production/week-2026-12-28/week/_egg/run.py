from film import *
import film
uid=sys.argv[1].upper()
if not re.fullmatch('E0[1-7]',uid):raise SystemExit('Use an episode ID from E01 to E07')
folder=base.parent/uid;render=folder/'render';render.mkdir(exist_ok=True)
info=json.load(open(folder/'beats.json'));mp4=folder/(uid+' - '+info['title']+'.mp4');qa=render/'verdict.json'
def shot(i):
 global t
 t=film.t=i/60
 movie()
 return film.out
exec(open(uid.lower()+'.py').read())
if len(sys.argv)>2:
 frames=[float(x)for x in sys.argv[2:] if x!='qa']or[i*1.5+.77 for i in range(30)]
 sheet=Image.new('RGB',(6*180,320*ceil(len(frames)/6)),ink)
 for i,j in enumerate(frames):sheet.paste(shot(round(j*60)).resize((180,320)),(i%6*180,i//6*320))
 sheet.save(uid+'-qa.jpg',quality=93);exit()
fps=info['fps'];frames=info['frames'];started=time.time()
audio=folder/'mix.wav'
if audio.exists():
 aud=dict(source='mix.wav',sha256=hashlib.sha256(audio.read_bytes()).hexdigest())
 audioargs=['-i',str(audio)]
else:
 aud=dict(source='silent preview')
 audioargs=['-f','lavfi','-i','anullsrc=r=48000:cl=stereo:d='+str(frames/fps)]
cmd=['ffmpeg','-y','-nostdin','-loglevel','error','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-s','360x640','-r','60','-i','-',*audioargs,'-t',str(frames/fps),'-filter_threads','1','-vf',f'scale=1080:1920:flags=neighbor:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=../{uid}/captions.ass','-threads','3','-c:v','libx264','-preset','superfast','-crf','16','-maxrate','13M','-bufsize','13M','-g','120','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-ar','48000','-ac','2','-b:a','192k','-movflags','+faststart','-metadata','title='+info['title'],str(mp4)]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE);dups=maxdups=duprun=0;prev=None
for i in range(frames):
 raw=shot(i).tobytes()
 if prev==raw:dups+=1;duprun+=1;maxdups=max(maxdups,duprun)
 else:duprun=0
 prev=raw;proc.stdin.write(raw)
 if i%300==0:print(i,'%.1fs'%(time.time()-started),flush=True)
proc.stdin.close();assert proc.wait()==0
dat=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(mp4)]));v,a=dat['streams']
assert v['width']==1080 and v['height']==1920 and int(v['nb_frames'])==2700 and v['r_frame_rate']=='60/1' and float(v['duration'])==45 and abs(float(a['duration'])-45)<.04
subprocess.run(['ffmpeg','-v','error','-xerror','-y','-threads','2','-i',str(mp4),'-filter_threads','1','-vf','fps=2/3,scale=180:320,tile=6x5','-frames:v','1','-q:v','2',str(render/'frames.jpg')],check=True)
res=dict(id=uid,name=mp4.name,path=str(mp4),size=mp4.stat().st_size,sha256=hashlib.sha256(mp4.read_bytes()).hexdigest(),frames=2700,fps=60,duration=45,audio=aud,duplicate_frames=dups,longest_hold=maxdups,seconds=time.time()-started)
qa.write_text(json.dumps(res,indent=2));print(res)
