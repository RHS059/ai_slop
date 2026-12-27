import fs from 'node:fs';
import assert from 'node:assert/strict';
const clock=f=>{const t=Math.round(100*f/60);return '0:'+String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')};
export function caption(meta,path){
 const cues=JSON.parse(fs.readFileSync(path+'aligned.json'));
 assert.equal(cues.map(c=>c.text).join(' '),meta.beats.map(b=>b.text).join(' '));
 fs.writeFileSync(path+'captions.json',JSON.stringify(cues,null,2)+'\n');
 const pre=`[Script Info]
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
`;
 const lines=cues.map(v=>{
  const s=v.text.toUpperCase().replace(/\b(TOWN|HOME|TWO|CAB|TAXI|HALF|BOX|SANDWICH|LUNCHBOX|SNOW|ANGEL|WINGS|WARM|MELTING|GRASS|MORNING|THIRD|SIZE|DUTY|MAP|PORCH|PAPER|SOCK|COINS|MARBLE|MITTEN|KNEES|POP|JUMP|BARREL|DAD)\b/g,'{\\c&H004BD9FF&}$1{\\c&H00FFFFFF&}');
  return 'Dialogue: 0,'+clock(v.start)+','+clock(v.end)+',Town,,0,0,0,,{\\an5\\pos(511,'+(v.y||1587)+')\\fs'+(v.text.length>15?61:68)+'}'+s;
 });
 fs.writeFileSync(path+'captions.ass',pre+lines.join('\n')+'\n');
}
