"""Match the E03 type treatment to the approved 42-second voice take."""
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
 (0,1.39,'You’re Doctor Eggman.'),
 (1.48,2.74,'Sonic finally'),
 (2.74,3.32,'asked you'),
 (3.32,4.32,'to *slow down*.'),
 (4.55,5.43,'You nearly fly'),
 (5.43,6.08,'straight into'),
 (6.08,6.91,'the *ocean*.'),
 (7.42,8.13,'Then you see'),
 (8.13,9.29,'what he’s carrying.'),
 (10.37,11.47,'The Tornado’s'),
 (11.47,12.52,'missing its *left wheel*.'),
 (12.58,13.48,'Sonic’s running'),
 (13.48,14.56,'down the runway,'),
 (14.58,15.51,'holding up'),
 (15.51,16.85,'the *entire wing*.'),
 (17.03,17.83,'And he’s'),
 (17.83,18.59,'running out'),
 (18.59,19.61,'of *runway*.'),
 (20,20.81,'You ease off'),
 (20.81,21.59,'the throttle.'),
 (21.78,23.09,'A *little more*.'),
 (23.32,24.02,'You slip the'),
 (24.02,24.94,'*Egg Mobile*'),
 (24.94,25.59,'right under'),
 (25.59,26.76,'that *bare axle*.'),
 (27.70,28.69,'Sonic finally'),
 (28.69,29.31,'*lets go*.'),
 (29.61,30.40,'You pull off'),
 (30.40,31.63,'a *perfect landing*.'),
 (32.18,33.05,'Tails hands you'),
 (33.05,33.91,'his *logbook*.'),
 (33.99,35.63,'Your very first flight!'),
 (35.86,36.96,'As the *pilot*?'),
 (37.53,39.24,'As *landing gear*.'),
 (39.69,40.46,'Would you sign'),
 (40.46,41.75,'that *logbook*?')
]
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
    y=322 if 15.3<=a<17 else 1544
    if a>=32.1:y=1564
    mark=re.sub(r'\*([^*]+)\*',lambda m:r'{\c&H004BD9FF&}'+m.group(1)+r'{\c&H00FFFFFF&}',s.upper())
    ass.append(f'Dialogue: 0,{tm(a,True)},{tm(b,True)},Town,,0,0,0,,{{\\an5\\pos(511,{y})\\fs{size}}}'+mark)
    srt.append(f'{i+1}\n{tm(a,False)} --> {tm(b,False)}\n{text}\n')
(dir/'captions.ass').write_text(header+'\n'.join(ass)+'\n')
(dir/'captions.srt').write_text('\n'.join(srt))

