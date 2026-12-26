import fs from 'node:fs';
import assert from 'node:assert/strict';
const phrases=[
 ['In this town,','the fountain','gives your wish','to the next kid','in line.'],
 ['I tossed in','my penny','and wished','for a puppy.'],
 ['My best friend','got one.','Look at','those ears!'],
 ['He whispered','his wish.','The last kid','got a red leash.'],
 ['Wait.','Nobody','was standing','behind her.','I ran.'],
 ['Just in time.','She dropped','her coin','and pointed','at me.'],
 ['She wished','for somebody','to help walk','the dog.'],
 ['I got the best','job ever.','He picked','the route.'],
 ['Who would you','stand behind?']
];
const clock=f=>{const t=Math.round(100*f/60);return '0:'+String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')};
export function caption(meta,path){
 const cc=[];
 for(const [i,b] of meta.beats.entries()){
  const parts=phrases[i];
  assert.equal(parts.join(' '),b.text);
  const weights=parts.map(p=>p.replace(/[^a-z]/gi,'').length**.61+(p.match(/[.!?]/)?.85:0));
  const total=weights.reduce((a,b)=>a+b,0);
  let start=Math.round(60*b.start),sum=0;
  for(const [j,text]of parts.entries()){
   sum+=weights[j];
   const end=Math.round(60*(b.start+sum/total*(b.end-b.start)));
   cc.push({start,end,text,y:1587});start=end
  }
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
  const s=v.text.toUpperCase().replace(/\b(FOUNTAIN|WISH|NEXT|PENNY|PUPPY|EARS|RED LEASH|NOBODY|BEHIND|RAN|COIN|ME|WALK|DOG|BEST|ROUTE)\b/g,'{\\c&H004BD9FF&}$1{\\c&H00FFFFFF&}');
  return 'Dialogue: 0,'+clock(v.start)+','+clock(v.end)+',Town,,0,0,0,,{\\an5\\pos(511,'+(v.y||1587)+')\\fs'+(v.text.length>15?61:68)+'}'+s;
 });
 fs.writeFileSync(path+'captions.ass',pre+lines.join('\n')+'\n');
}
