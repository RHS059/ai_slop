"""Match the E03 type treatment to the approved 45-second voice take."""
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
cues=[
 (0,1.40,'You’re Doctor Eggman.'),
 (2.65,3.54,'Somebody just'),
 (3.54,4.09,'*knocked* on'),
 (4.09,4.95,'your *submarine*.'),
 (5.70,6.56,'You’re *six hundred*'),
 (6.56,7.75,'*feet* underwater.'),
 (8.65,9.50,'Knuckles holds'),
 (9.50,10.04,'a *parcel*'),
 (10.04,11.01,'against the glass.'),
 (11.96,13.25,'*Postage due.*'),
 (13.75,15.06,'You shake your head.'),
 (16.30,17.13,'The *ocean*'),
 (17.13,18.22,'takes his side.'),
 (18.62,19.83,'That’s your good *carpet*.'),
 (19.98,21.27,'You just *paid it off*.'),
 (22.10,23.24,'You feed a *coin*'),
 (23.24,23.75,'into the'),
 (23.75,24.81,'*sample tube*.'),
 (26.45,27.68,'Out goes the *coin*.'),
 (27.99,29.45,'In comes the *parcel*.'),
 (29.78,30.58,'Inside is a'),
 (30.58,31.69,'*rubber seal*.'),
 (32.47,33.45,'For your *hatch*.'),
 (34.35,35.22,'The one you'),
 (35.22,35.87,'*sent back*'),
 (35.87,37.20,'to save on *shipping*.'),
 (39.10,39.91,'It fits'),
 (39.91,40.99,'*beautifully*.'),
 (41.48,42.44,'How much is *dry*'),
 (42.86,44.31,'*carpet* worth to you?')
]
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
    if 18.6<=a<19.85 or 27.95<=a<29.55:y=1508
    mark=re.sub(r'\*([^*]+)\*',lambda m:r'{\c&H004BD9FF&}'+m.group(1)+r'{\c&H00FFFFFF&}',s.upper())
    ass.append(f'Dialogue: 0,{tm(a,True)},{tm(b,True)},Town,,0,0,0,,{{\\an5\\pos(511,{y})\\fs{size}}}'+mark)
    srt.append(f'{i+1}\n{tm(a,False)} --> {tm(b,False)}\n{text}\n')
(dir/'captions.ass').write_text(header+'\n'.join(ass)+'\n')
(dir/'captions.srt').write_text('\n'.join(srt))

