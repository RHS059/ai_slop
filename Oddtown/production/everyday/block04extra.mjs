import fs from 'node:fs';
import {loadImage,panel,ink,image,make,zero,bx,cy,bl,disc,ring,sign,cream,white,navy,wood,gold,gray,green,red,blue,ice,orange,brown} from './week/shapes.mjs';
const model='key/studio/models/';
const pair=fn=>[-1,1].flatMap(fn), seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).flat();
const oak='#8a4823', mint='#4b8f8d',glow='#f9d076', lake='#2679a5',salmon='#c5624d',smoke='#d7e3ed',frost='#f1fcff',pale='#e4cab1',coal='#274459',honey='#c38a50';
function put(name,shapes){make('SET_'+name,shapes);fs.renameSync(model+'week/SET_'+name+'.glb',model+'places/'+name+'.glb')}
const base=(c=smoke)=>[bx(0,-.1,0,50,.21,50,c)];
const window=(x,y,z,w=1.45,h=1.7,c=glow)=>[bx(x,y,z,w+.2,h+.2,.11,coal),bx(x,y,z+.074,w,h,.046,c),bx(x,y,z+.119,w,.07,.061,cream),bx(x,y,z+.131,.063,h,.061,cream),bx(x,y-h*.5-.118,z+.137,w+.36,.138,.319,cream)];
const tree=(x,z,r=1)=>[cy(x,.64*r,z,.135*r,1.35*r,oak),...seq(3,i=>[cy(x,(1.49+i*.511)*r,z,.13*r,1.37*r,['#24634a','#3e7957',mint][i],zero,(1-.18*i)*r,7),cy(x,(1.78+i*.47)*r,z,.04*r,.86*r,frost,zero,(.673-i*.122)*r,7)])];
const drifts=(x,z)=>seq(7,i=>[bl(x+(i-3)*.83,.06,z+(i%3)*.187,1.9,.829+.233*(i%3),1.213,frost)]);
const mailRoom=(x,c,w=4)=>[bx(x,2.19,-2.085,w,4.38,.15,c),bx(x,.51,-1.958,w,1.02,.108,oak),bx(x,1.016,-1.874,w,.112,.149,honey),
 ...pair(s=>[bx(x+s*.723,1.908,-1.913,.182,1.32,.104,cream),bx(x+s*.722,1.908,-1.831,.114,1.23,.075,glow)]),
 bx(x-1.08,2.377,-1.85,.904,.771,.109,oak),bx(x-1.08,2.377,-1.766,.776,.64,.063,smoke),disc(x-.953,2.457,-1.723,.164,.044,gold)];
const view=(x,c,width=3.8)=>[...mailRoom(x,c,width),...pair(s=>[bx(x+s*(width/4+.383),1.74,.321,width*.5-.756,3.48,.113,c),bx(x+s*.798,1.77,.417,.107,1.11,.191,cream)]),bx(x,2.834,.313,width,1.148,.146,c),bx(x,2.379,.418,1.851,.127,.31,frost),
 bx(x,.422,.388,1.562,.849,.098,c),bx(x,1.003,.591,1.828,.119,.223,frost)];
function letters(){
 put('home_mail',[...base(honey),...mailRoom(0,lake,15),...pair(s=>window(s*1.48,1.96,-1.849,1.19,1.59,'#8dcce3'))]);
 put('sister_window',[...base(),...view(0,salmon,12)]);
 put('joe_window',[...base(),...view(0,lake,12)]);
 put('double_window',[...base(),bx(0,3.671,.409,9,.491,.363,oak),bx(0,3.955,.409,9.194,.092,.453,frost),...view(-.86,lake,1.72),...view(.86,salmon,1.72),...pair(s=>[bx(s*3.67,1.76,.332,3.944,3.521,.128,s<0?lake:salmon)])]);
 put('door_drift',[...base(),bx(0,2.92,-2.114,16,5.88,.313,lake),bx(0,1.199,-1.823,1.414,2.394,.171,cream),bx(0,1.17,-1.697,1.244,2.34,.145,navy),disc(.43,1.209,-1.576,.077,.111,gold),...drifts(0,-1.31),...pair(s=>window(s*1.874,1.759,-1.92))]);
 put('snowy_post',[...base(),...pair(s=>[bx(s*2.876,1.651,-3.764,3.665,3.308,1.254,s<0?lake:salmon),...window(s*1.79,1.963,-3.112,1.084,1.397),bx(s*2.865,3.354,-3.662,4.126,.194,1.674,frost),...tree(1.823*s,-6.77,1.376),...tree(.811*s,-10.6,1.776),...drifts(s*3.538,-2.497)]),bx(0,1.563,-17.5,26,3.111,3,smoke)]);
}
function buried(){
 put('snow_path',[...base(),...pair(s=>[...seq(5,i=>tree(s*(2.92+i*.326),-1.98-i*2.3,1.185+.16*(i%3))),...drifts(s*4.231,-1.797)]),bx(0,1.963,-9.07,6.58,3.918,2.74,'#b4543a'),bx(0,3.984,-8.804,7.019,.196,3.75,frost),...window(0,2.312,-7.6,1.877,1.321),...drifts(0,-7.176)]);
 put('warm_shelter',[...base(),bx(0,2.89,-1.554,15,5.78,.73,pale),
 ...seq(18,i=>seq(16,j=>[bx((j-8)*.815+(i%2)*.403,.142+i*.299,-1.164,.798,.279,.109,['#9f4731','#b25c47','#b1523f','#ad5a47'][(i+j)%4])])),
 ...pair(s=>[...window(s*1.878,1.635,-1.062,1.096,1.435),bx(s*.755,1.069,-1.028,.117,2.146,.211,cream),...drifts(s*4.194,-.532)]),
 bx(0,2.242,-1.002,1.897,.218,.343,oak),bx(0,2.375,-.965,1.95,.092,.401,frost),bx(0,.979,-1.006,1.502,1.921,.103,coal)]);
}
function noCoat(s){
 s.subjects=s.subjects.filter(a=>!a.asset.startsWith('winter_'));for(const a of s.subjects)for(const k of [a,...(a.keys||[])])delete k.outfitTexture
}
export function extra(p,tag){
 if(tag==='T10'){clockhouse();for(const i of [0,3,4,6,13])p.shots[i].camera.eye[2]*=1.16;for(const s of p.shots)if(['belfry','service'].includes(s.stage))s.lighting='indoor';}
 if(tag==='T11'){breadshop();for(const s of p.shots)if(s.stage==='bakery')s.lighting='indoor';}
 if(tag==='T12'){midnight();for(const i of [1,3,5,10,13,14])p.shots[i].camera.eye[2]*=1.169;}
 if(tag==='T08'){snowyHall();poster();p.shots[1].camera.eye[2]*=1.125;}
 if(tag==='T09'){chairShop(); p.shots[10].camera.target[1]=1.45; p.shots[10].camera.eye[2]=6.072; p.shots[5].camera.eye[1]+=.536; p.shots[5].camera.eye[0]-=1.56;for(const i of [1,4,5,6,7,12])p.shots[i].camera.eye[2]*=i===12?1.35:1.153;}
 if(tag==='T07'){ p.shots[7].camera=structuredClone(JSON.parse(fs.readFileSync('key/studio/places.json')).upper_row.camera); p.shots[7].camera.eye[0]-=.2; for(const i of [1,2,4]){const c=p.shots[i].camera;c.eye[0]-=i===2?2.124:.511} for(const i of [1,2,4,5,9,11,12,13])p.shots[i].camera.eye[2]*=1.12; }
 if(tag==='T05'){
  letters();for(const [i,s] of p.shots.entries()){
   noCoat(s);
   if(s.stage==='home_mail')s.lighting='indoor';
   if(i===14){s.camera.eye=[.316,2.225,2.647];s.camera.target=[0,.462,.31];s.camera.fov=43}
   if(s.stage==='double_window'){s.camera.eye[2]=8.619;s.camera.target[1]=1.208}
   if(s.stage==='snowy_post')s.camera.eye[0]=[.419,-.414,.612][[7,9,11].indexOf(i)];
  }
 }
 if(tag==='T06'){
  buried();for(const [i,s] of p.shots.entries()){
   if(s.stage==='kitchen'||i===2||i===13)noCoat(s);
   if(i===14){
    s.subjects=s.subjects.filter(a=>a.asset!=='winter_woman-2');
    for(const a of s.subjects)if(a.asset==='woman-2')for(const k of [a,...(a.keys||[])])delete k.outfitTexture;
   }
   if(i===13){s.subjects=s.subjects.filter(a=>!['door','T06_sign'].includes(a.asset))}
   if(i===14)s.camera.eye[2]=6.34;
  }
 }
}
const plaque=(label,x,y,z,w,h,c,fg)=>sign(label,w,h,c,fg).map(([g,a,b,d,...rest])=>[g,a+x,b+y,d+z,...rest]);
function chairShop(){
 put('chairs_shop',[...base('#cfbda8'),bx(0,2.704,-3.49,22,5.41,1.472,oak),
 ...seq(13,i=>[bx(0,.195+i*.391,-2.724,19,.382,.088,i%2?'#578973':'#528473')]),
 ...pair(s=>[...window(s*1.721,1.327,-2.59,1.493,1.65,'#97cfd5'),bx(s*.847,1.206,-2.49,.126,2.41,.147,honey)]),
 bx(0,1.201,-2.676,1.523,2.402,.252,oak),bx(0,1.62,-2.504,1.202,1.32,.177,glow),disc(.498,1.082,-2.362,.083,.116,gold),
 bx(0,2.557,-2.39,10,.121,.832,pale),
 ...seq(20,i=>[bx((i-9.5)*.416,3.449,-2.287,.413,.212,1.04,i%2?orange:cream,[.089,0,0])]),...plaque('FURNITURE',0,2.973,-2.318,2.86,.604,oak,cream)]);
}
function snowyHall(){
 const building=[bx(0,3.97,-3.311,16,7.941,1.773,pale),...seq(14,i=>[bx(0,.329+i*.665,-2.424,16,.653,.118,i%4?'#d7c5a2':'#c3ae91')]),
 ...pair(s=>[cy(s*1.31,1.914,-1.694,.249,3.795,cream),bx(s*1.31,.169,-1.694,.632,.343,.637,cream),bx(s*1.31,3.764,-1.694,.642,.272,.637,cream),...window(s*2.621,1.874,-2.247,1.269,2.076)]),
 bx(0,3.973,-1.85,17,.21,1.257,cream),bx(0,4.157,-1.85,17,.16,1.328,frost),...plaque('TOWN HALL',0,3.364,-1.772,2.015,.582,coal,glow)];
 put('snow_hall',[...base(),...building,...pair(s=>drifts(s*4.213,-.916))]);
 put('slush',[...base(smoke),...building,...pair(s=>[...drifts(s*3.393,-1.145),...seq(9,i=>[bl(s*(1.372+(i%3)*.147),.011,(i-1)*.429,.727,.21+(i%2)*.135,.752,frost)])]),
 ...seq(8,i=>[bl((i%2-.5)*.423,.005,-.161+i*.291,1.773,.029,1.875,'#adbfce')])]);
}
const photo=await loadImage('week/banner/mayor.jpg');
function poster(){
 const step=(x,y,d)=>[bx(x,y-.098,d,.138,.098,.019,orange),bx(x,y+.041,d,.166,.113,.019,orange),bl(x,y+.091,d,.161,.114,.019,orange),bx(x,y+.059,d+.012,.156,.012,.005,cream)];
 const banner=()=>[bx(0,1.398,0,1.471,2.803,.045,ice),panel(0,1.4,-.033,1.41,2.765,image(420,780,(c,w,h)=>{c.fillStyle=gold;c.fillRect(0,0,w,h);c.drawImage(photo,35,123,380,614,18,22,384,619);ink(c,'MAYOR',210,698,389,119,navy)}),[0,Math.PI,0]),...[-1,1].map(s=>bx(s*.72,1.394,0,.034,2.81,.075,blue))];
 make('T08_banner',banner());make('T08_printed',[...banner(),...seq(6,i=>step(i%2?.167:-.167,.26+i*.45,.047))]);
}
function clockhouse(){
 const gear=(x,y,z,r)=>[ring(x,y,z,r,.052,gold),cy(x,y,z,.108,.124,honey,[Math.PI/2,0,0]),...seq(4,i=>[bx(x,y,z,2*r,.061,.051,honey,[0,0,i*Math.PI/4])]),...seq(14,i=>{const a=i*Math.PI/7;return [bx(x+r*Math.sin(a),y+r*Math.cos(a),z,.116,.223,.101,gold,[0,0,-a])]})];
 const wall=[bx(0,3.029,-2.883,16,6.07,.762,'#583621'),...seq(18,i=>[bx(0,.165+i*.336,-2.477,16,.319,.101,i%2?oak:'#7c3b26')]),...pair(s=>[bx(s*1.394,2.38,-2.296,.25,4.76,.32,honey),...window(s*2.469,2.141,-2.423,1.246,2.197,'#91d6df')])];
 put('belfry',[...base('#b1764d'),...wall,...gear(1.146,2.186,-1.986,.608),...gear(-.649,2.797,-2.153,.773),...gear(-1.434,1.786,-1.836,.431),...seq(4,i=>[bx(-1.57+i*.56,.276+i*.172,-1.916,.636,.546+i*.346,.828,honey)]),...pair(s=>[cy(s*.748,1.693,-1.687,.057,3.401,gold),bl(s*.748,.613,-1.687,.307,.452,.307,honey)])]);
 put('service',[...base(honey),bx(0,3.32,-1.327,14,6.64,.489,pale),...seq(11,i=>[bx(0,.221+i*.461,-1.107,14,.446,.105,i%2?smoke:'#c1b89e')]),...pair(s=>[bx(s*.784,1.124,-.921,.162,2.247,.163,oak),cy(s*1.46,1.684,-.764,.071,3.372,gold)]),bx(0,2.17,-.919,1.826,.178,.291,oak),bx(0,1.046,-.984,1.46,2.092,.108,coal),...plaque('SERVICE',0,2.425,-.862,1.171,.311,navy,glow)]);
}
function breadshop(){
 const bread=(x,y,z)=>[bl(x,y,z,.483,.266,.232,'#dc8433'),...seq(3,i=>[bx(x+(i-1)*.108,y+.096,z+.029,.028,.037,.148,glow,[.28,.176,0])])];
 put('bakery_door',[...base('#c7b494'),bx(0,2.984,-1.246,14,6,.197,mint),...pair(s=>[...window(s*1.763,1.638,-.954,1.131,1.654),bx(s*.798,1.112,-.29,.154,2.232,.174,cream),bx(s*1.568,1.112,-.691,1.473,2.22,.713,mint)]),
 bx(0,2.271,-.27,1.931,.173,.316,cream),bx(0,2.578,-.591,4,.594,.782,mint),...plaque('BAKERY',0,2.592,-.176,1.55,.416,oak,cream)]);
 put('bakery',[...base('#c48356'),bx(0,2.964,-2.724,17,5.912,.139,'#f2c981'),...seq(18,i=>[bx((i-9)*.41,.634,-2.611,.409,1.268,.081,mint)]),
 ...pair(s=>[bx(s*1.854,1.316,-2.42,1.957,2.692,.462,oak),...seq(3,i=>[bx(s*1.848,.834+i*.631,-2.091,1.963,.092,.527,honey),...seq(3,j=>bread(s*1.846+(j-1)*.608,1.008+i*.631,-1.986))])]),bx(0,1.107,-2.219,1.782,2.211,.984,'#ab5136'),bx(0,1.01,-1.699,1.419,1.102,.086,coal),disc(0,1.402,-1.684,.728,.088,coal),bx(0,.728,-1.639,1.212,.352,.077,orange),...seq(6,i=>[bl((i-2.5)*.176,.898,-1.539,.224,.295+(i%2)*.239,.069,gold)]),
 bx(0,2.273,-2.224,1.881,.139,1.113,oak),...plaque('BAKERY',0,2.581,-2.133,1.866,.463,oak,cream)]);
}
function midnight(){
 const bulbs=['#ffc742','#30cbe5','#c1a3fc','#f3c667'];
 put('countdown',[...base('#697987'),...seq(14,i=>[bx((i-7)*1.358,-.007,-.126,1.347,.031,18,'#768190')]),
 ...pair(s=>[...seq(5,i=>[bx(s*4.095,2.832,-i*4.742,3.354,5.664,4.653,['#7e5b69',coal,'#825e3a','#3e737d','#a56437'][i]),...seq(4,j=>[bx(s*2.388,1.931+(j%2)*2.231,-i*4.742+(j<2?-1:1),.117,1.48,1.128,j%3?glow:skyColor)])])]),
 ...seq(4,i=>[bx((i-1.5)*3.625,3.316,-21.292,3.572,6.651,2.373,coal),...seq(6,j=>[bx((i-1.5)*3.625+(j%2?-.823:.823),1.197+Math.floor(j/2)*2.131,-20.077,.818,1.286,.139,j%2?glow:skyColor)])]),
 ...seq(5,i=>[...pair(s=>[cy(s*2.194,2.083,-1.465-i*3.707,.063,4.188,navy)]),...seq(13,j=>[bl((j-6)*.354,2.922+i*.263+.021*(j-6)**2,-1.465-i*3.707,.149,.151,.149,bulbs[(i+j)%4]),bx((j-6)*.354,3.022+i*.263+.021*(j-6)**2,-1.465-i*3.707,.383,.027,.027,navy,[0,0,(j-6)*.116])])])]);
}
const skyColor='#88cfea';
