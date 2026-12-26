"""Match the E13 type treatment to the approved 39-second voice take."""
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
phrases=['You’re Doctor Eggman.', '*Shadow* found|the one *noisy step*|in your *secret*|*entrance*.', 'He walks *up*|and *down* it.', 'You *oil* the hinges.', 'You put a *new board* in.', 'You take the *whole*|staircase *apart*.', '*Shadow* steps|onto the *concrete*.', 'The *squeak*|follows him.', 'You peel a tiny|*rubber duck*|off his *heel*.', 'He sets it|on the *bare floor*.', 'And steps on it|*again*.', 'Would you give the|*duck* back to Shadow?']
for (start,end),phrase in zip([(0.0, 1.4), (1.57, 5.41), (6.3, 7.54), (9.69, 11.05), (12.73, 14.17), (15.57, 17.41), (19.72, 21.64), (23.1, 24.78), (25.65, 28.13), (29.94, 31.74), (33.08, 34.8), (35.58, 37.34)],phrases):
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

