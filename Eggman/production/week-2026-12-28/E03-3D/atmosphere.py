"""World-space sky, procedural cloud volumes and marine aerial perspective. Units in metres."""
from math import sin,cos,radians
from functools import lru_cache
import random
import numpy as np
SUN=(-.434,.852,.297)
HAZE=(209,233,245)
@lru_cache(1)
def cloudfield():
    rng=random.Random(301133)
    spheres=[]
    # Each bank is a collection of ellipsoidal participating volumes.
    def bank(angle,dist,base,radius,height,n,light):
        theta=radians(angle)
        breeze=rng.uniform(-1,1)*.16
        for i in range(n):
            u=2*i/(n-1)-1
            center=theta+(u+breeze)*radius/dist
            d=dist+rng.uniform(-.23,.23)*radius
            x,y=d*sin(center),d*cos(center)
            w=radius*rng.uniform(1.28,2.55)/n
            h=height*rng.uniform(.48,1.1)*(1-.62*abs(u))
            if i==n//2:h=max(h,height*.76)
            rz=.61*h
            z=base+rz*.69+rng.uniform(-.038,.038)*height
            spheres.append([x,y,z,w,w*.88,rz,rng.uniform(4,9),light])
            for side in (-1,1):
                size=rng.uniform(.27,.54)
                spheres.append([x+side*w*.69,y-.28*w,z+rz*rng.uniform(-.29,.48),w*size,w*size,rz*size,5,light])
    # Individual cloud banks range from 740 m to 7.8 km from the action.
    for a in range(-180,180,17):
        bank(a+rng.uniform(-3,3),rng.uniform(4200,7800),rng.uniform(111,197),rng.uniform(570,1150),rng.uniform(98,255),rng.randrange(8,13),.45)
    for a in range(-180,180,29):
        bank(a+rng.uniform(-4,4),rng.uniform(1730,2460),rng.uniform(107,150),rng.uniform(214,407),rng.uniform(70,177),rng.randrange(7,13),.74)
    for a,d,h,r,b in [(-55,1020,160,179,95),(-33,1340,137,135,104),(-21.8,920,128,99,73),
        (-6,1480,246,149,82),(5.3,820,112,128,68),(20.2,1210,150,85,43),(34,1030,94,120,89),(56,740,127,95,74),
        (-11,1400,379,122,18),(15,1110,298,161,28),(44,904,244,118,45)]:
        bank(a,d,h,r,b,9,.91 if b>30 else .47)
    for a in [-159,-122,-98,-78,78,116,134,161]:
        bank(a,1350,147,159,95,9,.89)
    spheres.sort(key=lambda p:-(p[0]**2+p[1]**2))
    return np.ascontiguousarray(spheres,'f')

def sky(frame,m,sea):
    """Build rays using the camera's world rotation and position. The sun stays at infinity."""
    from renderer import lib
    if not hasattr(frame,'rgb'):
        frame.sea=sea
        return
    w,h=frame.w,frame.h
    q=m.copy()
    q[:3]*=frame.S
    c=np.linalg.inv(q)
    o=(c@np.array([w/2,h/2,frame.focal,1]))[:3]*.01
    o[2]-=sea*.01
    rotation=q[:3,:3].copy()
    rotation/=np.linalg.norm(rotation,axis=1)[:,None]
    a=np.ascontiguousarray([*o,*rotation.ravel(),*SUN,*HAZE],'f')
    p=cloudfield()
    lib.sky(w,h,frame.focal,frame.rgb.ctypes.data,frame.depth.ctypes.data,a.ctypes.data,len(p),p.ctypes.data)
