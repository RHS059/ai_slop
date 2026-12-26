import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,sign,navy,white,gold,cream,ice,black,orange} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const {PI,sin,cos}=Math,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat(),pair=f=>sides.flatMap(f);
const teal='#008888',peach='#ffb05d',blue='#39c6e3',red='#d12544',pink='#f95067',ruby='#841f40',violet='#7335de',lilac='#a772f2',plum='#472274',ochre='#b96523',wood='#784034',bark='#54253b',ink='#191439',mint='#9af4c3',pear='#85d047',leaf='#269558';
const ball=(x,y,z,w,h,d,c,r=zero)=>[new T.SphereGeometry(1,10,6).scale(w/2,h/2,d/2),x,y,z,c,r];
function tube(points,w,c,n=12){let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return [new T.TubeGeometry(curve,n,w,6,false),0,0,0,c,zero]}
export function models(){
 asset('glint',[ball(0,0,0,.024,.134,.022,gold),ball(0,0,0,.101,.023,.018,cream)]);
 const leaves=(x,y,z,w=1)=>pair(s=>[ball(x+.19*s*w,y+.085*w,z,.48*w,.15*w,.23*w,s>0?pear:leaf,[0,s*.12,s*.49])]);
 const legs=c=>pair(s=>pair(j=>[bx(.32*s,.24,.27*j,.092,.5,.09,c,[j*-.09,0,s*.122]),bx(.34*s,.045,.29*j,.106,.086,.104,ochre)]));
 asset('stool',[...legs(ochre),cy(0,.49,0,.493,.14,red,zero,.49,16),cy(0,.562,0,.463,.038,peach,zero,.46,16)]);
 asset('dirt',[ball(0,.017,0,2.4,.32,1.6,wood),...seq(15,i=>[ball(cos(PI*2*i/15)*1.14,.045,sin(PI*2*i/15)*.77,.269,.21,.25,i%2?peach:ochre)])]);
 for(const [i,c] of [red,teal,violet,gold].entries())asset('chair'+i,[
  ...legs(c),bx(0,.506,0,.92,.115,.744,c),bx(0,.578,.051,.815,.047,.599,cream),
  ...pair(s=>[bx(s*.386,.893,-.335,.095,.888,.109,c),ball(s*.381,1.361,-.333,.149,.145,.149,peach)]),
  bx(0,1.243,-.327,.797,.19,.093,c),...seq(3,k=>[bx(.19*(k-1),.873,-.33,.059,.621,.069,c)]),disc(0,1.249,-.278,.071,.025,cream),
  ...(i===3?pair(s=>[tube([[-.99,-.078,s*.295],[-.48,-.321,s*.295],[0,-.375,s*.295],[.598,-.301,s*.295],[1.028,-.09,s*.295]],.064,wood),bx(0,-.132,s*.288,.085,.414,.09,ochre),bx(s*.535,.827,.077,.108,.107,.771,ochre),bx(s*.533,.515,.318,.104,.716,.086,ochre)]):[])
 ]);
 asset('seed',[cy(0,.082,0,.287,.36,ochre,zero,.183,12),cy(0,.251,0,.32,.083,peach,zero,.32,12),cy(0,.294,0,.277,.018,bark,zero,.26,12),...leaves(0,.282,0)]);
 asset('tree',[
  cy(0,2.29,0,.123,4.56,ochre,zero,.366,10),
  ...pair(s=>[tube([[0,1.412,0],[s*.654,1.92,0],[s*1.183,2.21,.039],[s*1.246,2.65,0]],.136,wood),tube([[0,2.102,0],[s*.58,2.842,-.316],[s*.84,3.52,-.6],[s*.831,3.87,-.607]],.131,ochre),...leaves(s*1.24,2.463,.14,1.71),...leaves(s*.856,3.625,-.5,1.94),...leaves(s*.626,1.857,.128,1.24),...leaves(s*.382,2.575,.024,1.09),...leaves(s*1.772,2.411,-.264,1.25),...leaves(s*.481,4.093,-.622,1.8)]),
  ...leaves(0,4.327,.192,1.94),...leaves(0,1.185,.297,1.08)
 ]);
 asset('rung',[...pair(s=>[bx(.415*s,-.172,0,.106,.373,.12,teal),disc(s*.412,-.102,.065,.037,.018,gold)]),bx(0,-.099,0,.769,.087,.244,peach)]);
 asset('platform',[bx(0,-.063,0,1.038,.132,.702,gold),bx(0,-.156,0,.972,.078,.68,teal)]);
 asset('table',[bx(0,.794,0,2.787,.127,1.59,ochre),bx(0,.866,0,2.843,.044,1.68,teal),bx(0,.893,0,2.863,.027,.593,mint),...pair(s=>pair(j=>[bx(s*1.193,.356,j*.629,.122,.759,.127,wood),cy(.768*s,.908,.457*j,.271,.047,cream),cy(.769*s,.94,.457*j,.182,.041,gold),ball(s*.756,.978,j*.437,.208,.135,.248,red)])),cy(0,.953,0,.411,.134,cream),...seq(5,i=>[ball(cos(1.3*i)*.202,1.073,sin(i*1.3)*.201,.261,.189,.243,i%2?peach:orange)])]);
 asset('bough',[tube([[-2.51,2.76,-.126],[-2.03,.63,-.141],[-.98,.279,-.04],[.23,.227,-.02],[1.29,.39,0],[1.53,.71,0]],.149,wood),...leaves(-1.71,.476,0,2.21),...leaves(1.372,.526,.041,1.736)]);
}
