export const captions=[[0,1.024,"In this town,",1],[1.024,2.118,"whenever the sirens",0],[2.118,2.706,"go off,",0],[2.706,3.835,"everyone has to play",0],[3.835,4.74,"hide-and-seek.",1],[5.13,6.179,"My dad is",0],[6.179,7.62,"terrible at it.",1],[8.1,8.901,"He knows all",0],[8.901,9.82,"the best spots.",0],[9.9,11.42,"Under the hotel stairs,",0],[11.55,12.508,"behind the coffee",0],[12.508,13.32,"shop counter…",0],[13.61,14.601,"He even found",0],[14.601,15.638,"a luggage cart",0],[15.638,16.72,"I could fit in.",0],[17.08,18.113,"But as soon as",0],[18.113,19.321,"anyone gets close,",0],[19.321,20.65,"he blows his whistle.",1],[21.05,22.24,"I asked him why.",0],[22.56,23.775,"He said grown-ups",0],[23.775,25.119,"have to make a noise",0],[25.119,26.505,"every thirty seconds,",1],[26.505,27.72,"or it’s too easy.",0],[28.07,29.155,"My teacher rings",0],[29.155,30.24,"her school bell.",1],[30.53,31.443,"The mayor yells",0],[31.443,32.238,"‘Over here!’",1],[32.238,33.33,"through a megaphone.",0],[33.59,34.849,"Even the dog next door",0],[34.849,36.178,"runs out into the street",0],[36.178,36.95,"and barks.",1],[37.22,38.32,"I didn’t know",0],[38.32,39.62,"dogs could count.",1],[40.11,41.169,"So the next time",0],[41.169,41.961,"we played,",0],[41.961,43.1,"I counted for Dad.",0],[43.56,44.04,"One.",1],[44.54,45,"Two.",1],[45.55,46.17,"Three…",1],[47,47.49,"Seven.",1],[47.81,48.22,"Eight.",1],[50.08,51.034,"He still had",0],[51.034,52.5,"twenty-two seconds left!",1],[52.68,53.786,"So I peeked out",0],[53.786,54.75,"to tell him.",0],[55.09,55.885,"That’s when I",0],[55.885,56.89,"realized something.",0],[57.13,58.28,"None of the grown-ups",0],[58.28,59.134,"were counting",0],[59.134,59.86,"to thirty.",1]]

export const phrase=t=>captions.find(([a,b])=>a<=t&&t<b)
export function caption(ctx,now,w,h){
 const c=phrase(now)
 if(!c)return
 const z=w/1080,sz=Math.min(89,Math.round(1690/(c[2].length+.75)))
 ctx.save();ctx.scale(z,z);ctx.translate(540,now<1.024?1552:1420)
 ctx.font='800 '+sz+'px Inter, sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.scale(Math.min(1,914/ctx.measureText(c[2]).width),1)
 ctx.lineJoin='round';ctx.strokeStyle='#100f19';ctx.lineWidth=16
 ctx.shadowBlur=3;ctx.shadowOffsetY=6;ctx.shadowColor='#100f19'
 ctx.strokeText(c[2],0,0)
 ctx.shadowColor='transparent';ctx.fillStyle=c[3]?'#ffe346':'white';ctx.fillText(c[2],0,0)
 ctx.restore()
}
