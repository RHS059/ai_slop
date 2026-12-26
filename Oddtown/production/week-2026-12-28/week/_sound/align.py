import numpy as np,re
from scipy.ndimage import gaussian_filter1d
def wd(w):return 0.46+len(w)*.117+.62*(w[-1] in '.?!”,')
def seg(words):
 n=len(words);best=[(0,[])]
 for i in range(1,n+1):
  candidates=[]
  for k in range(max(0,i-5),i):
   line=' '.join(words[k:i])
   if len(line)>23 and i-k>1: continue
   score=best[k][0]+((len(line)-14)/9)**2+.68*(i-k==1)
   if i<n:score+=.75*(words[i-1].lower() in ['the','a','my','to','your','that','for','in','on','one','an','is','at','and','of'])
   candidates.append((score,best[k][1]+[line]))
  best.append(min(candidates))
 return best[-1][1]
def auto(uid,v,beats):
 e=np.sqrt(np.mean(v.reshape(-1,480)**2,axis=1))
 link=np.clip((20*np.log10(e+1e-6)+45)/22,.02,1)
 lo=gaussian_filter1d(link,2)
 breaks=[]
 for k,b in enumerate(beats):
  st=b['start']*100;ed=b['end']*100
  if uid=='T05' and k==0: ed=580
  if uid=='T05' and k==1: st=870
  if k==len(beats)-1 and uid in ('T18','T21','T05'): ed-=150
  ix=np.flatnonzero(lo[st:ed]>.19)
  if len(ix)<20:raise ValueError(uid)
  start=st+ix[0];end=st+ix[-1]+1
  lines=[pp for s in re.split(r'(?<!Dr\.)(?<=[.!?”]) (?=[A-Z“])',b['text']) for pp in seg(s.split())]
  length=np.array([sum(map(wd,l.split())) for l in lines]);weights=length.cumsum()/length.sum()
  c=np.cumsum(lo[start:end]+.245);c/=c[-1]
  split=[start]
  for j,f in enumerate(weights[:-1]):
   idx=np.arange(len(c)); ideal=np.searchsorted(c,f)
   r=(.0085*(idx-ideal))**2+lo[start:end]*.088
   r+=(idx<split[-1]-start+30)*1e7
   r+=(idx>=end-start-26*(len(lines)-j-1))*1e7
   split.append(start+np.argmin(r))
  split.append(end)
  for a,b,txt in zip(split,split[1:],lines):
   ix=np.flatnonzero(lo[a:b]>.19)
   if len(ix):a+=max(0,ix[0]-4);b-=max(0,b-a-ix[-1]-9)
   if b-a<15:b=a+15
   breaks.append([float(max(0,a-4))/100,float(min(ed,b+12))/100,txt,1544 if k==0 or k==len(beats)-1 else 1448])
 for prev,nxt in zip(breaks,breaks[1:]):
  if nxt[0]-prev[1]<.25:prev[1]=nxt[0]
 assert all(x[0]<x[1] for x in breaks),breaks
 return breaks
