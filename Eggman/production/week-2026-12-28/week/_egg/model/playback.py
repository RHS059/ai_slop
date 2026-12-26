from draw import *
ev=np.load('review/evaluated.npz');P=ev['world'];V=ev['view'];S=ev['span']
def cameraMatrix(w,h,j):
 cam=V[j].copy()
 cam[0]*=h/S[j];cam[1]*=-h/S[j];cam[0,3]+=w/2;cam[1,3]+=h/2
 return cam
def take(j,w=384,h=384):
 mat=cameraMatrix(w,h,j);objs=assets()
 pix=raster(objs,P[j],mat,w,h)
 i,jj=np.ogrid[0:h,0:w]
 # Simple backdrop and contact shadows. Neither is added to the palette of the sprite itself.
 dy=(i-h*.43)/h;dx=(jj-w*.5)/w
 glow=np.exp(-2.5*(dx*dx+dy*dy))
 bg=np.array([41,56,75])[None,None,:]+glow[:,:,None]*[59,83,94]+(dy[:,:,None])*[14,16,18]
 if j<312:
  shadows=np.zeros((h,w))
  for part,where,rx,ry in [('Hips',[0,0,-139],78.,9.),('Foot.L',[3,-4,-33],37.,5.),('Foot.R',[-3,-4,-33],37.,5.),('Toe.L',[7,-7,-12],20.,3.),('Toe.R',[-7,-7,-12],20.,3.)]:
   p=P[j,names.index(part)]@np.array([*where,1.]);off=max(0,p[2]);p[2]=-.8;X,Y=(mat@p)[:2]
   width=(h/S[j]);op=.43 if part!='Hips' else .25
   shadows+=op*np.exp(-off*.095-((i-Y)/(ry*width))**2-((jj-X)/(rx*width))**2)
  bg*=1-np.clip(shadows[:,:,None],0,.76)
 im=np.where(pix[:,:,None]!=0,pixels(pix),np.clip(bg,0,255).astype('u1'))
 return im,pix
def sample():
 frs=[1,22,37,73,130,165,172,181,194,205,218,233,243,255,279,286,295,311,324,348,365]
 shots=[take(i-1,232,232)[0] for i in frs]
 Image.fromarray(np.vstack([np.hstack(shots[i:i+7])for i in range(0,len(shots),7)])).save('review/frames.png')
def movie():
 pipe=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-s','384x384','-pix_fmt','rgb24','-r','24','-i','-','-vf','scale=1536:1536:flags=neighbor:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','5','-preset','fast','-crf','12','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','-an','out/Eggman-Motion.mp4'],stdin=subprocess.PIPE)
 extremes=[];colors=set()
 for j in range(len(P)):
  im,fg=take(j)
  y,x=np.where(fg)
  if j<312:extremes.append(min(x.min(),y.min(),383-x.max(),383-y.max()))
  colors.update(np.unique(fg).tolist());pipe.stdin.write(im.tobytes())
 pipe.stdin.close();assert pipe.wait()==0
 assert (colors-{0,0xff080e1d}).issubset(set(int(k)|0xff000000 for k in setup['palette']))
 print('Frames',len(P),'min full body margin',min(extremes),'art colors',len(colors)-2)
 assert min(extremes)>1
if __name__=='__main__':sample() if len(sys.argv)==1 else movie()
