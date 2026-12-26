module.exports=function modify(x,next,c){
 const res=next(x,c);if(!process.env.FAST)return res;
 if(x.endsWith('studio-render-v13.js')){
 let s=res.source.toString().replace('i<32','i<12').replace('/32.)','/12.)').replace('i<24','i<10').replace('maxLen/24.','maxLen/10.').replace('volumeTarget.setSize(Math.ceil(w/2),Math.ceil(h/2))','volumeTarget.setSize(Math.ceil(w/4),Math.ceil(h/4))')
 .replace('i=-2;i<=2','i=-1;i<=1').replace('j=-2;j<=2','j=-1;j<=1').replace('exp(-dot(o,o)*.28)','exp(-dot(o,o)*.4)');
 if(process.env.FAST==='2')s=s.replace('target.samples=4','target.samples=0');
 if(process.env.PROF)s=s.replace('const draws=',"renderer.getContext().finish(); console.log('pre-fx',performance.now()-globalThis.ts);const draws=");
 return {...res,source:s}
 }
 if(x.endsWith('lighting-rig-v15.js'))return {...res,source:res.source.toString().replaceAll('2048','1024')};
 return res
}
