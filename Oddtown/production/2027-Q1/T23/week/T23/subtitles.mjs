import fs from 'node:fs';
import assert from 'node:assert/strict';
const phrases=[
 ['In this town,','you buy weather','by the cup.'],
 ['I ordered','a little rain','for my tomatoes.'],
 ['On the way home,','I spilled mine','in the library.'],
 ['The cloud','floated up to','the geography','shelf','and turned gray.'],
 ['Priya grabbed','an atlas.','Quick!','Find somewhere','that needs rain!'],
 ['I tipped','the cloud toward','the Atlantic','Ocean.'],
 ['Every book','stayed perfectly','dry.','Well, except','the atlas.'],
 ['Then we heard','a tiny horn.','The boats moved!'],
 ['They’d been stuck','on page twelve','for a hundred','years.'],
 ['Where would you','pour your rain?']
];
const timing=[
 [0,.94,1.68,3.042],[4.20,5.02,5.91,7.11],[7.84,9.043,9.702,11.166],
 [11.958,12.511,13.014,13.777,14.971,15.981],[16.862,17.592,18.258,18.879,19.414,20.77],
 [21.436,22.022,22.669,23.288,24.085],[25.109,25.693,26.496,27.268,28.051,28.976],
 [29.418,30.077,31.528,32.752],[33.681,34.527,35.841,36.667,37.584],[38.096,39.103,40.621]
];
const clock=f=>{const t=Math.round(100*f/60);return '0:'+String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')};
export function caption(meta,path){
 const cc=[];
 for(const [i,b] of meta.beats.entries()){
  const parts=phrases[i];
  assert.equal(parts.join(' '),b.text);
  for(const [j,text] of parts.entries())cc.push({start:Math.round(60*timing[i][j]),end:Math.round(60*timing[i][j+1]),text,y:1540});
 }
 const cues=fs.existsSync(path+'aligned.json')?JSON.parse(fs.readFileSync(path+'aligned.json')):cc;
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
  const s=v.text.toUpperCase().replace(/\b(CUP|WEATHER|RAIN|SPILLED|LIBRARY|CLOUD|GEOGRAPHY|GRAY|ATLAS|ATLANTIC|BOATS|TWELVE|YEARS)\b/g,'{\\c&H004BD9FF&}$1{\\c&H00FFFFFF&}');
  return 'Dialogue: 0,'+clock(v.start)+','+clock(v.end)+',Town,,0,0,0,,{\\an5\\pos(511,'+(v.y||1587)+')\\fs'+(v.text.length>15?61:68)+'}'+s;
 });
 fs.writeFileSync(path+'captions.ass',pre+lines.join('\n')+'\n');
}
