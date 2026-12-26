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
(0,1.4,'You’re Doctor Eggman.'),
(1.57,2.46,'*Sage* has'),
(2.46,3.37,'*stopped* taking'),
(3.37,4.4,'your *calls*.'),
(4.58,5.43,'You can see her'),
(5.43,6.57,'through the *glass*.'),
(7.94,8.56,'She puts you'),
(8.56,9.18,'on *hold*,'),
(9.18,9.89,'*again*.'),
(10.72,11.37,'You *override*'),
(11.37,12.02,'the *switchboard*'),
(12.02,12.78,'and listen.'),
(14.08,15.04,'Someone’s *reading*'),
(15.04,15.62,'her a'),
(15.62,16.59,'*bedtime story*.'),
(17.03,17.84,'The little *star*'),
(17.84,18.48,'was afraid'),
(18.48,19.43,'of the *dark*.'),
(20.93,22.08,'That’s *your voice*.'),
(22.85,23.58,'You recorded'),
(23.58,24.38,'*one chapter*'),
(24.38,25.25,'years ago.'),
(26.18,26.95,'She plays it'),
(26.95,27.89,'*every night*.'),
(29.02,30.17,'You pull up a *chair*.'),
(31.67,32.87,'*Chapter two*.'),
(33.42,34.25,'So the *moon*'),
(34.25,35.41,'left a *light* on.'),
(36.92,37.66,'*Sage* cuts'),
(37.66,38.68,'*every other* line'),
(38.68,39.29,'on the ship,'),
(39.29,40.67,'*one by one*.'),
(41.51,42.21,'Which *story*'),
(42.21,42.93,'could you finish'),
(42.93,44.18,'without the *book*?')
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
    if 36.9<a<40.72:y=1548
    mark=re.sub(r'\*([^*]+)\*',lambda m:r'{\c&H004BD9FF&}'+m.group(1)+r'{\c&H00FFFFFF&}',s.upper())
    ass.append(f'Dialogue: 0,{tm(a,True)},{tm(b,True)},Town,,0,0,0,,{{\\an5\\pos(511,{y})\\fs{size}}}'+mark)
    srt.append(f'{i+1}\n{tm(a,False)} --> {tm(b,False)}\n{text}\n')
(dir/'captions.ass').write_text(header+'\n'.join(ass)+'\n')
(dir/'captions.srt').write_text('\n'.join(srt))

