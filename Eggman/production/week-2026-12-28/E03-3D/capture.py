"""Record the native mesh hierarchy and camera from an episode for Blender."""
from pathlib import Path
import numpy as np
import json, os, tempfile, subprocess, sys, argparse
import renderer as D
src=Path(__file__).resolve().parent
class Capture:
    def __init__(self, code, args):
        self.args = args
        self.identifier=code
        self.stage=dict(__name__='shot3d')
        self.objects=[]
        self.tracks=[]
        self.assets=[]
        self.seen={}
        self.props=['Set']
        self.frames={}
        self.lenses=[]
        if code.lower().startswith('e') and code[1:].isdigit():
            for name in ['stage',code.lower()]:
                script=src/(name+'.py')
                exec(compile(script.read_text(),str(script),'exec'),self.stage)
            def frozen_environment(key,build):
                previous=self.stage['t'];self.stage['t']=0.
                try:build()
                finally:self.stage['t']=previous
            self.stage['bake']=frozen_environment
            for key in ['clouds','sea','platform','gem','lunch','island','cage','dock','brush','paint','paintpot','winch','provisions']:
                if key in self.stage:self.wrap(key)
        self.rigs={}
    def wrap(self,key):
        original=self.stage[key]
        def run(*a,**kw):
            self.props.append(key.title())
            result=original(*a,**kw)
            self.props.pop()
            return result
        self.stage[key]=run
    def id_for(self,g):
        key=id(g)
        if key not in self.seen:
            self.seen[key]=len(self.assets)
            self.assets.append(g)
        return self.seen[key]
    def joint(self,name,group,transform,geo=None,parent=None):
        i=self.i;self.i+=1
        if self.first:
            rec=dict(name=name,group=group,parent=parent,geo=self.id_for(geo) if geo else None)
            self.objects.append(rec)
        if i>=len(self.objects) or self.objects[i]['name']!=name:
            raise ValueError('Scene changed during this shot. Choose a shorter frame range.')
        if not self.first and geo:
            old=self.assets[self.objects[i]['geo']]
            if old is not geo:
                pre,post=old[0],geo[0]
                assert pre.shape==post.shape
                if not np.array_equal(pre,post):
                    d=np.ptp(pre,axis=0)
                    s=np.divide(np.ptp(post,axis=0),d,out=np.ones(3),where=d>1.e-6)
                    t=post.min(0)-s*pre.min(0)
                    move=np.diag([*s,1.])
                    move[:3,3]=t
                    transform=transform@move
        self.tracks.append(transform)
        return i
    def add(self,geo,m):
        group=self.props[-1]
        self.joint(group,group,self.inv@m,geo)
    def draw(self,parts,bones,m):
        _,fk=self.rigs[id(parts)]
        group='Knuckles' if 'Lock0.L' in parts else 'Eggman' if 'Moustache' in parts else self.props[-1]
        indices={None:None}
        for key,parent,_ in fk:
            local=np.linalg.inv(bones[parent])@bones[key] if parent else self.inv@m@bones[key]
            indices[key]=self.joint(key,group,local,parts.get(key),indices[parent])
    def image(self):
        return None

    def camera(self,w,h,S=1,bg=0xff203245,focal=850,depth_scale=1,**kw):
        v=self.stage['m']
        self.inv=np.linalg.inv(v)
        origin=(self.inv@np.array([w/2,h/2,focal,1]))[:3]
        cam=np.eye(4)
        basis=self.inv[:3,:3].copy()
        basis/=np.linalg.norm(basis,axis=0)[None,:];basis[:,1]*=-1
        cam[:3,:3]=basis;cam[:3,3]=origin
        self.joint('Camera','Light and camera',cam)
        self.width,self.height=w,h
        self.lenses.append(36*focal/h)
        self.bg=bg
        return self
    def capture(self):
        rig,view=D.rig,D.Frame
        def register(key):
            pair=rig(key);self.rigs[id(pair[0])]=pair;return pair
        D.rig=register;D.Frame=self.camera
        times=list(range(self.args.start,self.args.end+1,self.args.step))
        if times[-1]!=self.args.end:times.append(self.args.end)
        for i,f in enumerate(times):
            self.i=0;self.first=not i;self.tracks=[]
            if 'drawframe' in self.stage:
                self.stage['drawframe'](f/60)
            else:
                if len(times)>1:raise ValueError('For a neutral rig, select a single frame')
                rigdata,b=register(self.identifier)
                self.stage['m']=D.view(720,1080,-28,8,0,251,(0,5,101))
                self.stage['m'][2]*=1080/251
                self.camera(720,1080,focal=2510,bg=0xffe2e7ed)
                self.draw(rigdata,D.bind(b),self.stage['m'])
            if len(self.tracks)!=len(self.objects):raise ValueError('Nonconstant object count')
            self.frames[f]=np.asarray(self.tracks,dtype='f')
        D.rig=rig;D.Frame=view
    def write(self,directory,dest):
        manifest=dict(objects=self.objects,frames=list(self.frames.keys()),fps=60,width=self.width,height=self.height,lenses=self.lenses,bg=self.bg,sea=getattr(self,'sea',None),shader=[])
        np.save(directory/'track.npy',np.stack(list(self.frames.values())))
        for index,(v,f,c,n,smooth,cull) in enumerate(self.assets):
            np.savez(directory/f'{index}.npz',v=v,f=f,c=c,n=n)
            manifest['shader'].append(bool(smooth))
        (directory/'scene.json').write_text(json.dumps(manifest))
        subprocess.run(['blender','-b','--factory-startup','-t','2','--python-exit-code','1','-P',str(src/'editor3d.py'),'--',str(directory),str(dest)],check=True)
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('id',help='E03 for the animated scene or knuckles for the rig')
    ap.add_argument('--start',type=int,default=0,help='Original first frame, inclusive')
    ap.add_argument('--end',type=int,help='Original last frame, inclusive')
    ap.add_argument('--step',type=int,default=3)
    ap.add_argument('--dest',type=Path)
    args=ap.parse_args()
    if args.end is None:args.end=args.start
    capture=Capture(args.id,args)
    capture.capture()
    print('Captured',len(capture.assets),'meshes and',len(capture.objects),'objects over',len(capture.frames),'frames',flush=True)
    with tempfile.TemporaryDirectory() as dst:
        capture.write(Path(dst),(args.dest or Path(args.id+'.blend')).resolve())
