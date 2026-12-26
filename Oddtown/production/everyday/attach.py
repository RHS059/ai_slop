"""Attach an approved 48 kHz AAC soundtrack from the matching release without re-encoding."""
from pathlib import Path
import hashlib,json,math,subprocess,sys,tempfile
ROOT=Path(__file__).resolve().parent

def attach(tag,source):
    if len(tag)!=3 or not tag[1:].isdigit() or tag[0]!='T':
        raise ValueError('Expected an episode ID, for example T04')
    p=json.loads((ROOT/'week'/tag/'project.json').read_text())
    samples=round(p['frames']*48000/p['fps'])
    out=ROOT/'key/studio/audio'
    out.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        file=Path(tmp)/(tag+'.m4a')
        subprocess.run(['ffmpeg','-v','error','-nostdin','-i',str(source),'-map','0:a:0','-c:a','copy','-movflags','+faststart','-map_metadata','-1',file],check=True)
        data=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0','-show_packets','-show_entries','stream=sample_rate,channels,codec_name,profile,duration_ts,time_base:packet=pts,pos,size','-of','json',file]))
        track=data['streams'][0]
        assert (track['codec_name'],track['profile'],track['channels'],track['sample_rate'],track['time_base'])==('aac','LC',2,'48000','1/48000'),track
        assert abs(track['duration_ts']-samples)<=48,(track,samples)
        packets=[x for x in data['packets'] if 0<=x['pts']<samples]
        assert len(packets)==math.ceil(samples/1024) and all(x['pts']==i*1024 for i,x in enumerate(packets)),(tag,len(packets),samples)
        index=[[int(x['pos']),int(x['size'])] for x in packets]
        contents=file.read_bytes()
        assert all(n>0 and 0<=at<=len(contents)-n for at,n in index)
        file.replace(out/file.name)
        (out/(tag+'.json')).write_text(json.dumps(index,separators=(',',':'))+'\n')
        print(tag,len(packets),'AAC packets',hashlib.sha256(contents).hexdigest())

if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('python3 attach.py T04 /path/to/T04-NoDrums.mp4')
    attach(sys.argv[1],Path(sys.argv[2]))
