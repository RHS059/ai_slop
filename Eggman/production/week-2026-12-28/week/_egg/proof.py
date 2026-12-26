import sys
uid=sys.argv[1]
args=sys.argv[2:]
picks=[float(x)for x in args]
sys.argv=sys.argv[:2]
exec(open('run.py').read().split('if len(sys.argv)>2:')[0])
dst=Image.new('RGB',(W*3,412*ceil(len(picks)/3)))
for i,pick in enumerate(picks):dst.paste(shot(round(pick*60)).crop((0,62,W,474)),(i%3*W,i//3*412))
dst.save(uid+'-eyes.png')
