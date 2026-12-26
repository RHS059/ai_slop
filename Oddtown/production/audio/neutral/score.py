"""Mix the supplied stereo lead with a new bass, pad, kick and snare.
Run in this folder using Python 3 with numpy, scipy, and ffmpeg.
"""
import os, sys, hashlib
from pathlib import Path
os.environ['OPENBLAS_NUM_THREADS']='1'
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
import numpy as np
root=Path(__file__).resolve().parent
os.chdir(root)
S=48000
N=980640
bar=N//8
beat=N//32
pi=np.pi
rng=np.random.default_rng(293)
def db(x):return 10**(x/20)
def level(x):return 20*np.log10(1e-12+np.mean(x*x)**.5)
def gain(x,L):return x*db(L-level(x))
def ramp(t,a,b):return .5-.5*np.cos(pi*np.clip((t-a)/(b-a),0,1))
def hz(f,n=2,mode='lowpass'):return butter(n,f,btype=mode,fs=S,output='sos')
def smooth(x,f,n=2,mode='lowpass'):return sosfiltfilt(hz(f,n,mode),x,axis=0)
def osc(f,t):return np.sin(2*pi*f*t)
def mono(x):return np.column_stack([x,x])
def tail(x):return np.r_[x[-S:],x,x[:S]]
def write(file,x):
    assert np.max(abs(x))<.999 and np.isfinite(x).all()
    wavfile.write(file,S,np.round(x*32768).astype('<i2'))
def lead():
    file=Path('clean.wav')
    assert hashlib.md5(file.read_bytes()).hexdigest()=='9ab8f69feaf96b9fc1cc7df42b0396ce'
    sr,x=wavfile.read(file)
    assert sr==S and x.shape==(N,2)
    x=tail(x/32768)
    # Keep the input performance intact. Tame the upper partials and the
    # short attack while preserving note lengths, stereo image and phase.
    x=.73*x+.27*x.mean(axis=1,keepdims=True)
    y=smooth(x,525,5)*.74+smooth(x,1090,3)*.29+smooth(x,1900,4)*.09
    y=smooth(np.tanh(2.05*y),1580,3)
    y=smooth(y,138,2,'highpass')[S:-S]
    # A short diffuse room around the close, dry keys.
    room=sum(np.roll(y[:,::-1] if i%2 else y,int(d*S),axis=0)*g for i,(d,g) in enumerate(
      [(.0217,.065),(.0381,.047),(.058,.033),(.089,.031),(.132,.027),(.152,.014),(.207,.011)]))
    return gain(y+room,-19.7)
# Wide voicings and bass are tuned to the unaltered pitch of the supplied audio.
def freq(midi):return 285.80*2**((midi-62)/12)
harmony=[(26,[50,57,64,66]),(30,[54,57,59,62]),(35,[50,54,59,62]),(34,[50,54,58,62])]
def add(dst,at,x):
    n=min(len(x),len(dst)-at)
    dst[at:at+n]+=x[:n]
    if len(x)>n: dst[:len(x)-n]+=x[n:]
def chords():
    pad=np.zeros((N,2))
    t=np.arange(bar+round(.53*S))/S
    a=ramp(t,0,.275)*(1-ramp(t,bar/S-.21,bar/S+.51))*(.93+.07*np.cos(2*pi*t*S/bar))
    for i in range(8):
      ch=harmony[i%4][1]
      for j,m in enumerate(ch):
        f=freq(m)
        pan=(-1)**j*(.24 if j//2==0 else .41)
        for side in [-1,1]:
          phi=2*pi*f*t*2**((side*3.6)/1200)+rng.random()*6.28
          phi+=.28*osc(.48+.08*j,t+side*.28)
          wave=np.sin(phi)+.245*np.sin(2*phi-.3)+.10*np.sin(3*phi+.12)+.026*np.sin(4*phi)
          w=(.97,.92,.72,.49)[j]
          x=np.outer(w*wave*a,np.sqrt([1-pan-side*.45,1+pan+side*.45]))
          add(pad,i*bar,x)
    return gain(smooth(tail(pad),870,3)[S:-S],-26)
def bass():
    v=np.zeros(N)
    t=np.arange(2*beat)/S
    gate=ramp(t,0,.025)*(1-ramp(t,2*beat/S-.153,2*beat/S-.032))
    for i in range(16):
        m=harmony[(i//2)%4][0]
        f=freq(m)
        z=2*pi*f*t+.115*(1-np.exp(-t*30))
        tone=np.sin(z)+.235*np.sin(2*z+.18)+.14*np.sin(3*z)+.042*np.sin(4*z)
        q=tone*gate*(.76+.24*np.exp(-t*1.6))*(.95 if i%2 else 1.02)
        add(v,i*beat*2,np.tanh(1.23*q))
    return mono(gain(v,-21.9))
def drums():
    kick=np.zeros((N,2))
    snare=np.zeros_like(kick)
    t=np.arange(round(.58*S))/S
    kshape=ramp(t,0,.0006)*(1-ramp(t,.40,.57))
    sshape=ramp(t,0,.0006)*(1-ramp(t,.33,.51))
    # A two-component bass drum and a damped paper snare. Nothing off beat.
    for i in range(16):
        phase=2*pi*(47.8*t+2.15*(1-np.exp(-t/.023))+.20*(1-np.exp(-t/.0023)))
        click=smooth(rng.standard_normal(len(t)),[540,3200],2,'bandpass')
        beater=1.1*click*np.exp(-t/.0042)
        shell=(np.sin(phase)+.21*np.sin(2*phase-.19))*np.exp(-t/.123)
        hit=np.tanh(1.55*(shell+beater))*kshape
        add(kick,i*beat*2,mono(hit*db(-7.1)/np.max(abs(hit))*(1 if i%2==0 else .96)))
        phase=2*pi*(175*t+1.07*(1-np.exp(-t/.018)))
        body=(np.sin(phase)+.53*np.sin(1.64*phase)*np.exp(-t/.047))*np.exp(-t/.054)
        wire=smooth(rng.standard_normal(len(t)),[850,5500],2,'bandpass')
        wire2=smooth(rng.standard_normal(len(t)),[630,3000],2,'bandpass')
        wire=wire*np.exp(-t/.073)*1.37+wire2*np.exp(-t/.11)*.6
        hit=np.tanh((.69*body+wire)*1.32)*sshape
        x=mono(hit)+.057*np.column_stack([np.roll(hit,357),np.roll(hit,582)])
        add(snare,(2*i+1)*beat+285,x*db(-13.2)/np.max(abs(x))*(.92 if i%2==0 else 1))
    return kick,snare

def build():
    global rng
    rng=np.random.default_rng(293)
    keys,pad,sub=lead(),chords(),bass()
    kick,snare=drums()
    t=np.arange(N)/S
    phase=t%(2*beat/S)
    pocket=mono(np.exp(-phase/.105)*(1-ramp(phase,.26,.44)))
    # Half-time change in pad and bass volume leaves room for each kick.
    return keys,pad,sub,kick,snare,pocket

def sum_loop(stems):
    keys,pad,sub,kick,snare,pocket=stems
    return keys+pad*(1-.17*pocket)+sub*(1-.46*pocket)+kick+snare

def mix(stems,seconds,fade=True):
    if not 41<=seconds<=49:raise ValueError('Choose a length from 41–49 seconds.')
    n=round(S*seconds)
    out=np.zeros((n,2))
    for at in range(0,n,N):
        size=min(n-at,N)
        t=(at+np.arange(size)[:,None])/S
        keys,pad,sub,kick,snare,pocket=(x[:size] for x in stems)
        drums_in=ramp(t,bar/S,4*bar/S)
        pad_in=.26+.74*ramp(t,.0,1.92)
        bass_in=.16+.84*ramp(t,.0,3.36)
        x=keys+pad*pad_in*(1-.17*pocket*drums_in)+sub*bass_in*(1-.46*pocket*drums_in)+(kick+snare)*drums_in
        out[at:at+size]=x*ramp(t,0,.012)*(1-ramp(t,seconds-1.21,seconds-.02) if fade else 1)
    return out

def master(x):
    # Soft-knee peak control. Keep headroom for playback resampling.
    x=x*db(-1.55)
    return np.sign(x)*np.where(abs(x)<.59,abs(x),.59+.284*np.tanh((abs(x)-.59)/.284))

if __name__=='__main__':
    stems=build()
    if len(sys.argv)>1:
        length=float(sys.argv[1])
        write(f'Oddtown-Theme-{length:g}s.wav',master(mix(stems,length)))
    else:
        for name,x in zip(['Keys','Pad','Sub','Kick','Snare'],stems):
            print(name,round(level(x),2),np.max(abs(x)))
        for name,x in [('Oddtown-Theme-Loop',sum_loop(stems)),('Oddtown-Theme-45s',mix(stems,45)),('music',mix(stems,49,False))]:
            y=master(x)
            print(name,round(level(y),2),np.max(abs(y)))
            write(name+'.wav',y)
