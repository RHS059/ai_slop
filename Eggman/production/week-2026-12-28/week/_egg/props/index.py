"""Render the actual stacks with nearest-palette supersampling."""
from staging import *
from test import fit
from PIL import ImageDraw,ImageFont
import os
P=assets();M=bind()
angles={'V':(-26,22),'P':(19,13),'H':(18,15),'T':(22,17),'A':(34,17),'J':(-23,19),'W':(19,13),'Q':(19,15),'R':(26,15),'L':(16,47),'F':(-23,22),'D':(21,31),'B':(24,21),'C':(-27,22)}
def thumb(k):
 g=subset(P,k)
 cam=fit(g,M,*angles.get(k,(16,19)),w=256,h=256,margin=1.08,info=True)
 buf=raster(g,M,cam,256,256)
 return np.dstack([pixels(buf),((buf!=0)*255).astype('u1')])
def thumbnails():
 np.savez('review/icons.npz',**{g['id']:thumb(g['id'])for g in setup['groups']})
def shot(k,w,h):
 m={i:v for i,v in enumerate(M)}
 a,e=angles.get(k,(0,19));p=1.115
 if k=='gems':
  g={}
  for j in range(7):
   code='E'+str(j+1);g.update(subset(P,code))
   ang=pi/3*(j-1)
   place=[0,0,0] if j==0 else [46*cos(ang),0,42*sin(ang)]
   assign(code,translate(place)@spin(0,0,j*12+8),m)
  e=15
 else:
  g=subset(P,k)
  if k in ['C','F','J','A','H','D']:
   G={d['id']:np.eye(4) for d in setup['groups']}
   o={'C / Handle':spin(-65),'J / Cover':spin(0,0,-137),'J / Leaf':spin(0,0,-58),'F / Drawer':translate([0,-23,0]),'A / Cradle':spin(-11)}
   assemble(m,G,o)
   if k=='J':
    a,e=12,20
    # Show both cover and inside.
    for i in list(g):
     g[i+3000]=g[i];m[i+3000]=translate([-60,-15,0])@spin(0,0,-33)@M[i]
   if k=='C':
    o['C / Latch.R']=spin(65);o['C / Latch.L']=spin(65);o['C / Lid']=spin(-76)
    assemble(m,G,o);a=21;e=26
   if k=='D':
    for i in range(7):
     q='E'+str(i+1);g.update(subset(P,q))
     v=i*2*pi/7-pi/2
     assign(q,translate([76*cos(v),76*sin(v),126]),m)
 if k in ['R','W','Q']:m={i:spin(0,0,0)@spin(0,-16,0)@v for i,v in m.items()}
 cam=fit(g,m,a,e,w,h,p,True)
 return raster(g,m,cam,w,h)
def font(size,bold=True):
 f='Inter_'+('700Bold' if bold else '400Regular')+'.ttf'
 for fname in [str(Path(os.getenv('FONT_DIR','.'))/f),'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf']:
  try:return ImageFont.truetype(fname,size)
  except OSError:pass
 return ImageFont.load_default(size)
def sheet():
 order=['V','A','H','P','T','D','gems','J','R','Q','W','B','C','F','L']
 labels={g['id']:g['label'] for g in setup['groups']};labels.update({'gems':'Chaos Emeralds × 7','P':'Plasma condenser','V':'Command skiff','L':'Power cable','J':'Gerald’s diary','H':'Service arm'})
 w=488;h=356;gap=14;pad=60;top=164;row=456
 W=2*pad+5*w+4*gap;H=top+row*3+35
 dest=Image.new('RGB',(W,H),'#f6f7f5');ink=ImageDraw.Draw(dest)
 ink.text((pad,78),'EGGMAN     /     PROP LIBRARY',fill='#132941',anchor='lm',font=font(60))
 ink.text((W-pad,80),'ODDTOWN      •      21 PROPS',fill='#51667a',anchor='rm',font=font(34))
 for i,k in enumerate(order):
  X=pad+(i%5)*(w+gap);Y=top+i//5*row
  buf=shot(k,w,h)
  bg=np.broadcast_to(np.linspace((225,234,240),(194,211,221),h)[:,None],(h,w,3)).copy()
  yy,xx=np.ogrid[:h,:w]
  b,a=np.where(buf)
  if k!='gems':
   shadow=.19*np.exp(-((xx-w/2)/((a.max()-a.min())*.35))**2-((yy-b.max()+1)/9)**2)
   bg*=1-shadow[...,None]
  dest.paste(Image.fromarray(np.where((buf>0)[...,None],pixels(buf),bg).astype('u1')),(X,Y))
  ink.text((X+w*.5,Y+h+39),labels[k],anchor='mm',font=font(32),fill='#23394d')
 dest.save('out/Eggman-Prop-Library.png')
if __name__=='__main__':thumbnails();sheet()
