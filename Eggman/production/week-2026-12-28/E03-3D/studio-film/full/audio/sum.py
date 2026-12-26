"""Mix the three aligned, post-fader stems at unity."""
from pathlib import Path
import numpy as np
import subprocess,json,wave
folder=Path(__file__).resolve().parent
def stem(name,channels):
    file=folder/(name+'.flac')
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',file]))['streams'][0]
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-f','f64le','-'])
    data=np.frombuffer(raw,dtype='<f8')
    if int(info['sample_rate'])!=48000 or info['channels']!=channels or len(data)!=45*48000*channels:
        raise ValueError('Expected 45 seconds at 48 kHz, '+str(channels)+' channel(s) for '+name)
    return data.reshape(-1,channels)
x=stem('Music',2)+stem('Effects',2)+stem('Voice',1)
if not np.isfinite(x).all() or np.max(np.abs(x))>=1.:
    raise ValueError('Out of range sample in the stem sum')
with wave.open(str(folder/'mix.wav'),'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(48000)
    w.writeframes(np.rint(x*32768).astype('<i2').tobytes())
