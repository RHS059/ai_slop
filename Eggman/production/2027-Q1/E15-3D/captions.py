"""Match the E15 type treatment to the approved 42-second voice take."""
from pathlib import Path
import re,csv
from PIL import ImageFont
dir=Path(__file__).resolve().parent
header="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Town,DejaVu Sans,65,&H00FFFFFF,&H00FFFFFF,&H00121316,&H00000000,-1,0,0,0,100,100,0,0,1,6,2,5,80,150,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
cues=[]
phrases=['You’re Doctor Eggman.', '*Knuckles* agreed|to help you move|*one piano*.', 'You point to|the *heavy end*.', '*Up* it goes.', 'The *music room*|*rises*.', 'The *piano*|stays *put*.', 'You *crawl* under|the *building*|and undo the last|*two bolts*.', 'You *free* the piano.', '*Knuckles* lowers|the *room*|one *key* to the left.', 'You open the *front door*.', 'It plays a *low note*.', 'Would you move|the *room* back|or keep the *doorbell*?']
for (start,end),phrase in zip([(0.0, 1.4), (1.57, 4.33), (5.68, 7.28), (9.05, 10.01), (11.04, 12.68), (14.05, 15.49), (16.93, 20.17), (21.52, 22.96), (24.93, 27.49), (30.11, 31.39), (33.92, 35.36), (37.68, 40.08)],phrases):
    parts=phrase.split('|')
    weights=[sum(.45+len(w)**.53 for w in z.replace('*','').split()) for z in parts]
    last=start
    for i,z in enumerate(parts):
        finish=start+(end-start)*sum(weights[:i+1])/sum(weights)
        finish=max(last+.45,finish)
        cues.append((last,finish,z))
        last=finish
(dir/'cue-count.txt').write_text(str(len(cues))+'\n')
def tm(t,ass):
    c=round(t*100)
    return f'0:00:{c//100:02}.{c%100:02}' if ass else f'00:00:{c//100:02},{10*(c%100):03}'
def plain(s):return s.replace('*','')
with (dir/'narration.tsv').open() as f:
    assert ' '.join(row['line'] for row in csv.DictReader(f,delimiter='\t'))==' '.join(plain(s)for _,_,s in cues)
ass=[];srt=[]
font=ImageFont.truetype('DejaVuSans-Bold.ttf',68)
for i,(a,b,s) in enumerate(cues):
    text=plain(s)
    size=min(68,int(68*915/font.getlength(text.upper())))
    y=1530
    mark=re.sub(r'\*([^*]+)\*',lambda m:r'{\c&H004BD9FF&}'+m.group(1)+r'{\c&H00FFFFFF&}',s.upper())
    ass.append(f'Dialogue: 0,{tm(a,True)},{tm(b,True)},Town,,0,0,0,,{{\\an5\\pos(511,{y})\\fs{size}}}'+mark)
    srt.append(f'{i+1}\n{tm(a,False)} --> {tm(b,False)}\n{text}\n')
(dir/'captions.ass').write_text(header+'\n'.join(ass)+'\n')
(dir/'captions.srt').write_text('\n'.join(srt))

