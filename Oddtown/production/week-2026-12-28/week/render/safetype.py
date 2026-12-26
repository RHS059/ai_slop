from jobs import *
for d in sorted(W.glob('T??')):
 cc=d/'captions.ass'
 if not cc.is_file():continue
 qa=d/'type-check.json';sig=checksum(cc)
 if qa.is_file() and sig==json.loads(qa.read_text())['sig']:continue
 dur=json.loads((d/'beats.json').read_text())['duration']
 p=run('ffmpeg','-hide_banner','-loglevel','info','-f','lavfi','-i',f'color=c=black:s=270x480:r=10:d={dur}','-filter_threads','1','-vf',f'ass={cc},bbox=min_val=56','-f','null','-',stderr=sp.PIPE)
 frames=[(float(t),int(x1),int(x2),int(y1),int(y2)) for t,x1,x2,y1,y2 in re.findall(r'pts_time:([\d.]+) x1:(\d+) x2:(\d+) y1:(\d+) y2:(\d+)',p.stderr.decode())]
 bounds=[fn(v)*4 for fn,v in zip([min,max,min,max],list(zip(*frames))[1:])]
 outside=[t for t,x1,x2,y1,y2 in frames if x1<12 or x2>244 or y1<27 or y2>413]
 rpt=dict(id=d.name,sig=sig,bounds=bounds,outside=outside,coverage=round(len(frames)*.1/dur,2))
 qa.write_text(json.dumps(rpt));print(rpt['id'],bounds,len(outside),rpt['coverage'])
