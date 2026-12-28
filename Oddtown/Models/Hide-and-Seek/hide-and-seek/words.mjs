export const captions=[[0,1.024,"In this town,",1],[1.024,2.118,"whenever the sirens",0],[2.118,2.706,"go off,",0],[2.706,3.835,"everyone has to play",0],[3.835,4.74,"hide-and-seek.",1],[5.13,6.179,"My dad is",0],[6.179,7.62,"terrible at it.",1],[8.08,9.02,"Dad taught me",0],[9.02,9.76,"the rules.",0],[9.76,10.58,"Hide down low,",1],[10.58,11.48,"under the stairs",0],[11.54,12.25,"or behind",0],[12.25,13.32,"the flowers.",1],[13.59,14.97,"Cover your mouth.",0],[14.97,15.98,"Even if somebody",0],[15.98,16.84,"calls you.",1],[17.09,18.14,"Then Dad goes",0],[18.14,19.28,"way down the street",0],[19.28,20.83,"and blows his whistle.",1],[21.05,22.24,"I asked him why.",0],[22.58,23.74,"He said grown-ups",0],[23.74,24.94,"count to thirty,",1],[24.94,26.04,"then make noise",0],[26.04,26.92,"as far away",0],[26.92,27.85,"as they can.",0],[28.02,29.01,"My teacher rings",0],[29.01,29.85,"her bell across",0],[29.85,30.47,"the lobby.",1],[30.54,31.44,"The mayor yells",0],[31.44,32.15,"‘Over here!’",1],[32.15,33.4,"across the fountain.",0],[33.54,34.79,"Ben hides by the tire.",0],[34.79,35.97,"Even his dog plays.",0],[35.97,36.81,"He barks across",0],[36.81,37.48,"the street.",1],[37.65,38.51,"I didn’t know",0],[38.51,39.83,"dogs could count.",1],[40.11,41.169,"So the next time",0],[41.169,41.961,"we played,",0],[41.961,43.1,"I counted for Dad.",0],[43.56,44.04,"One.",1],[44.54,45,"Two.",1],[45.55,46.17,"Three…",1],[47,47.49,"Seven.",1],[47.81,48.22,"Eight.",1],[50.08,51.034,"He still had",0],[51.034,52.5,"twenty-two seconds left!",1],[52.68,53.786,"So I peeked out",0],[53.786,54.75,"to tell him.",0],[55.09,55.885,"That’s when I",0],[55.885,56.89,"realized something.",0],[57.13,58.28,"None of the grown-ups",0],[58.28,59.134,"were counting",0],[59.134,59.86,"to thirty.",1]]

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
