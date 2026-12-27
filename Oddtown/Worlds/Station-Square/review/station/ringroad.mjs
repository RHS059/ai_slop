// Distances in metres along the horizontal centreline. Positive offset is left.
// Keep the historic arc intact, and use the exact same line for deck, cars and cameras.
const {sin,cos,PI,min,max}=Math,Q=PI/2
export const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const hill=16+13*Q,crest=hill+10,turn=crest+53.5,top=turn+28*Q,west=top+72,drop=west+56*Q,coast=drop+31,
 beach=coast+34+32*Q,arch=beach+49.8,harbor=arch+32.5*Q,gate=harbor+8.3,size=gate+7.7*Q+5
const wrap=n=>(n%size+size)%size
const flat=(x,y,a)=>[x,y,a],arc=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a),a+Q]
function xy(s){
 if(s<16)return flat(18+s,-7.5,0)
 if(s<hill)return arc(34,5.5,13,(s-16)/13-Q)
 if(s<turn)return flat(47,5.5+s-hill,Q)
 if(s<top)return arc(19,69,28,(s-turn)/28)
 if(s<west)return flat(19-(s-top),97,PI)
 if(s<drop)return arc(-53,41,56,Q+(s-west)/56)
 if(s<coast+34)return flat(-109,10-(s-coast),-Q)
 if(s<beach)return arc(-77,-24,32,PI+(s-coast-34)/32)
 if(s<arch)return flat(-77+(s-beach),-56,0)
 if(s<harbor)return arc(-27.2,-23.5,32.5,(s-arch)/32.5-Q)
 if(s<gate)return flat(5.3,-23.5+s-harbor,Q)
 if(s<size-5){let a=(s-gate)/7.7;return flat(13-7.7*cos(a),-15.2+7.7*sin(a),Q-a)}
 return flat(18+s-size,-7.5,0)
}
const ramp=turn-5
// Hermite end transitions with constant grade in the middle.
function curve(x,w=.19){let u=min(1,max(0,x)),v=min(u,1-u),t=(v<w?v*v/(2*w):v-w/2)/(1-w);return u>.5?1-t:t}
function elev(s){
 if(s<16)return .006
 if(s<hill)return .006+3.4*((s-16)/(13*Q)-.066*sin(2*(s-16)/13))
 if(s<crest)return .006+3.4+.172*(s-hill)
 if(s<ramp)return 5.126
 if(s<west)return 5.126+11.874*curve((s-ramp)/(top+30-ramp))
 if(s<coast)return 17-16.62*curve((s-west)/(coast-west-12))
 if(s<arch+16)return .38
 if(s<gate)return .38+1.18*ease((s-arch-16)/18)-1.514*ease((s-arch-34)/(gate-arch-34))
 if(s<size-5)return .046-.032*ease((s-gate)/(7.7*Q))
 return .014-.008*ease((s-size+5)/5)
}
function pt(n,offset=0,z=0){
 let s=wrap(n),[x,y,a]=xy(s)
 return [x-offset*sin(a),y+offset*cos(a),z+elev(s)]
}
function angle(s){return xy(wrap(s))[2]}
function width(n){let s=wrap(n);return 2.92+.84*ease((s-crest)/10)-1.24*ease((s-arch-26)/28)+.4*ease((s-size+3)/3)}
export const circuit={hill,crest,turn,ramp,top,west,drop,coast,beach,arch,harbor,gate,size,pt,angle,width,wrap}
