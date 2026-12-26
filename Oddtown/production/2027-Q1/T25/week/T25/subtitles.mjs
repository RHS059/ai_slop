import fs from 'node:fs';
const phrases=[
 [0,'In this town,'],[1.14,'every Sunday'],[1.94,'our beds'],[2.59,'roll us'],[3.02,'to breakfast.'],
 [4.8,'Mine went'],[5.59,'straight past'],[6.19,'the bakery.'],
 [8.02,'Up Main Street.'],[9.62,'In my pajamas!'],
 [12.55,'Then I spotted'],[13.37,'a piece of'],[13.86,'burnt toast.'],
 [15.59,'And another.'],[16.99,'And another.'],
 [18.86,'I followed'],[19.59,'the trail to...'],[20.75,'Dad!'],
 [22.39,'He was trying'],[23.21,'to carry our'],[23.95,'whole breakfast'],[24.53,'home by himself.'],
 [26.9,'I steered over'],[28.01,'and scooted'],[28.73,'across.'],
 [30.34,'We ate toast'],[31.28,'all the way home.'],
 [33.78,'Dad finally got'],[34.77,'breakfast in bed.'],
 [38.02,'Where should'],[38.5,'your bed'],[39.03,'take you?']
];
const clock=f=>{const t=Math.round(100*f/60);return '0:'+String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')};
export function caption(meta,path){
 const cues=phrases.map(([s,text],i)=>({start:Math.round(60*s),end:Math.round(60*Math.min(s+1.76,phrases[i+1]?.[0]??40)),text,y:1587}));
 if(cues.map(x=>x.text).join(' ')!==meta.beats.map(x=>x.text).join(' '))throw Error('Caption text mismatch');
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
  const s=v.text.toUpperCase().replace(/\b(SUNDAY|BEDS?|ROLL|BREAKFAST|PAST|BAKERY|MAIN STREET|PAJAMAS|BURNT TOAST|TOAST|ANOTHER|DAD|HIMSELF|STEERED|SCOOTED|HOME|YOU)\b/g,'{\\c&H004BD9FF&}$1{\\c&H00FFFFFF&}');
  return 'Dialogue: 0,'+clock(v.start)+','+clock(v.end)+',Town,,0,0,0,,{\\an5\\pos(511,'+v.y+')\\fs'+(v.text.length>15?61:68)+'}'+s;
 });
 fs.writeFileSync(path+'captions.ass',pre+lines.join('\n')+'\n');
}
