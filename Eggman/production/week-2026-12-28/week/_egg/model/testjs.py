"""Smoke test the delivered JavaScript with real RGBA strips and a headless canvas adapter."""
from stacks import *
import subprocess
s=Path('out/Eggman-Viewer.html').read_text().split('<script>')[1].split('</script>')[0]
Path('review/rgba').write_bytes(b''.join(Image.open(path/n['strip']).convert('RGBA').tobytes() for n in nodes if n.get('strip')))
mock="""
const fs=require('node:fs');let strips=fs.readFileSync('review/rgba'),nextStripe=0;
globalThis.Image=class{async decode(){let n=rig.nodes[parts.length||2];this.width=n.size[0]*n.size[2];this.height=n.size[1]}};
const controls={},window={},document={getElementById(id){if(!controls[id])controls[id]={value:({yaw:28,elev:6,roll:0,frame:145,isolate:-1,mode:'4'})[id],add(){},width:352,checked:true,getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}}};return controls[id]},createElement(){return {getContext(){return {drawImage(){},getImageData(x,y,w,h){let chunk=strips.subarray(nextStripe,nextStripe+4*w*h);nextStripe+=4*w*h;return {data:chunk}}}}}}};function Option(){};function requestAnimationFrame(f){f()}
"""
test="""
setImmediate(()=>{
 if(!ready||parts.length!=36) throw Error('loading failed');
 function save(i){fs.writeFileSync('review/view'+i+'.rgba',img);console.log(i,$('tag').textContent,pix.filter(v=>v).length)}
 save(0);let t=performance.now();
 for(let [j,k] of ['side','back','front','point','laugh','top'].entries()){$(k).onclick();save(j+1)}
 $('mode').value='flat';$('mode').onchange();save(7);
 $('mode').value='4';$('mode').onchange();$('isolate').value=9;$('front').onclick();save(8);
 console.log('elapsed',performance.now()-t);
 for(let j=2;j<rig.nodes.length;j++){
  $('isolate').value=j;angle(30,10);if(pix.filter(v=>v).length<=50)throw Error('stack '+j)
 }
 console.log('All 34 isolation tests passed')
})
"""
subprocess.run(['node','-'],input=(mock+s+test).encode(),check=True)
frames=[]
for i in range(9):
 im=Image.frombytes('RGBA',(352,352),Path('review/view%d.rgba'%i).read_bytes())
 bg=Image.new('RGB',im.size,(66,88,109));bg.paste(im,mask=im.getchannel('A'))
 frames.append(np.array(bg))
Image.fromarray(np.vstack([np.hstack(frames[i:i+3]) for i in range(0,9,3)])).save('review/view.png')
