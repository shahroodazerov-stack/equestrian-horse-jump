// What stands on the roofs: tanks, fans, stair heads, crowns, masts and a crane.
import {luck,part,type Site} from './kit'

const {cos,sin,max,min,round}=Math
const wood=0x5d4636,zinc=0x868a8a,dark=0x24272a,copper=0x7fae9c
// A tank of staves on four legs. Every old roof higher than six floors has one.
export function tank(s:Site,u:number,w:number,y:number,k:number,skin:number,low:boolean){
 const h=4.2*k,r=2.1*k,H=3.9*k,n=low?6:9;for(const i of [-1,1])for(const j of [-1,1])s.strut([u+i*r*.8,y,w+j*r*.8],[u+i*r*.66,y+h,w+j*r*.66],.17,skin,dark)
 if(!low)for(const i of [-1,1])s.strut([u-i*r*.78,y+.4,w+r*.8],[u+i*r*.68,y+h-.3,w+r*.66],.1,skin,dark)
 s.round(u,w,[[r,y+h],[r*.96,y+h+H],[r*1.08,y+h+H]],n,skin,luck(u,w,y)<.4?0x6e6257:wood);s.round(u,w,[[r*1.08,y+h+H],[.1,y+h+H+1.5*k]],n,skin,0x3c3a38)
}
// Fans in a row behind a screen of slats.
export function coolers(s:Site,u:number,w:number,y:number,n:number,skin:number){
 for(let i=0;i<n;i++){const q=u+(i-(n-1)/2)*4.6;s.lump(q-2,q+2,w-2,w+2,y,y+2.9,skin,i%2?0x8c9090:0x7b7f7e);s.round(q,w,[[1.5,y+2.9],[1.35,y+3.7]],6,skin,0x6c706f)}
}
export function stairhead(s:Site,u:number,w:number,y:number,skin:number,tint:number,lit=false){
 s.lump(u-1.7,u+1.7,w-2.2,w+2.2,y,y+3,skin,tint);s.lump(u-1.9,u+1.9,w-2.4,w+2.4,y+3,y+3.25,skin,0x55534f);if(lit)s.lamp(u,y+2.6,w+2.4,0xffd9a0,.9)
}
// The clutter between: ducts, pipes, a dish, a rail.
export function clutter(s:Site,W:number,D:number,y:number,skin:number,seed:number,many:number){
 for(let i=0;i<many;i++){const a=luck(seed,i),b=luck(seed,i,3),c=luck(seed,i,5),u=(a-.5)*W*.8,w=(b-.5)*D*.7;if(c<.45)s.lump(u-1-c*2,u+1+c*2,w-1,w+1,y,y+1.2+1.6*b,skin,c<.2?0xa7a9a6:zinc);else if(c<.8)s.round(u,w,[[.45,y],[.45,y+1.7+a],[.8,y+2+a],[.1,y+2.6+a]],5,skin,zinc);else s.strut([u,y,w],[u,y+4+3*a,w],.12,skin,dark)}
}
export function mast(s:Site,u:number,w:number,y:number,h:number,r:number,skin:number,tint=0x9aa0a2){
 s.round(u,w,[[r,y],[r*.8,y+h*.35],[r*.5,y+h*.37],[r*.42,y+h*.68],[r*.22,y+h*.7],[.16,y+h]],6,skin,tint);s.lamp(u,y+h+.6,w,0xff2a14,5,1,1.25);if(h>30)for(const t of [.36,.69])for(const e of [-1,1])s.lamp(u+e*r*.8,y+h*t,w+r*.6,0xff2a14,2.4,1)
}
// What no architect ever drew and every roof has: aerials of the telephone in threes, a cradle for the men who
// clean the glass, huts, pipes, a rail, and now and then a garden. It is what keeps the edge from being a line.
export function fringe(s:Site,W:number,D:number,y:number,skin:number,seed:number,low:boolean,way:'glass'|'stone'='stone'){
 const r=(n:number)=>luck(seed,n,91),a=W/2,d=D/2;for(let i=0;i<(low?1:3);i++){const u=(i-1)*a*.92+(r(i)-.5)*3;if(r(i+4)<.7)for(let j=0;j<3;j++)s.lump(u+j*.85-.22,u+j*.85+.22,d-.5,d-.15,y+.3,y+2.2+.9*r(j+7),skin,0xc9ccca)}
 const u=(r(11)-.5)*W*.5,h=2.4+2.2*r(12);s.lump(u-W*(.08+.1*r(13)),u+W*(.06+.1*r(14)),-d*.5,d*(.1+.5*r(15)),y,y+h,skin,way==='glass'?0x6f787b:0x8d7c69);if(low)return
 for(let i=0;i<4;i++){const v=(r(20+i)-.5)*W*.86,g=.5+1.3*r(24+i);s.lump(v-g,v+g,d*.2,d*.8,y,y+.8+1.8*r(28+i),skin,[0x8a8e8c,0xa5a196,0x5e6264,0x77706a][i])}
 for(let i=0;i<3;i++){const v=(r(32+i)-.5)*W*.9;s.strut([v,y,d*.6],[v+.1,y+3+5*r(35+i)**2,d*.6],.13,skin,dark)}
 if(way==='glass'){const v=(r(40)<.5?-1:1)*a*(.3+.4*r(41));s.lump(v-1.3,v+1.3,d-4,d-1.6,y,y+1.8,skin,0xb9b6aa);s.strut([v,y+1.6,d-2.6],[v+1.2,y+4.4,d-1],.22,skin,0xb9b6aa);s.strut([v+1.2,y+4.4,d-1],[v+4.6,y+3.7,d+1.6],.18,skin,0xb9b6aa);if(r(42)<.5){const t=y-9-28*r(43);s.strut([v+3.4,y+3.6,d+.9],[v+3.4,t+1.2,d+.9],.05,skin,dark);s.strut([v+6,y+3.6,d+.9],[v+6,t+1.2,d+.9],.05,skin,dark);s.lump(v+2.6,v+6.8,d+.4,d+1.2,t,t+1.2,skin,0xc87a2c)}}
 else if(r(44)<.34)for(let i=0;i<5;i++){const v=-a*.8+i*W*.17+r(45+i),q=1+1.1*r(50+i);s.round(v,d-2.4,[[q*.5,y+.3],[q,y+q],[q*.7,y+q*1.9],[.1,y+q*2.3]],6,skin,[0x3c4c2b,0x4c5a30,0x566038][i%3],part.leaf)}
}
const ring=(w:number,d:number):[number,number][]=>[[-w,d],[w,d],[w,-d],[-w,-d]]
const eight=(w:number,d:number,c:number):[number,number][]=>[[-w+c,d],[w-c,d],[w,d-c],[w,-d+c],[w-c,-d],[-w+c,-d],[-w,-d+c],[-w,d-c]]
export {eight,ring}
export type Crown='pyramid'|'lantern'|'steps'|'spire'|'temple'|'cut'|'house'
// The last floors of a tower of the thirties. w and d are half of the floor it stands on. Returns the height.
export function crown(s:Site,kind:Crown,w:number,d:number,y:number,skin:number,lit:number,tint:number,low:boolean){
 const n=low?1:2
 if(kind==='pyramid'){
  // Steep copper with dormers, a lantern of stone and a needle.
  const h=w*2.9,a=ring(w*.94,d*.94),m=ring(w*.46,d*.46),b=ring(w*.15,d*.15),p=part.plain;s.tube(ring(w*1.02,d*1.02),ring(w*1.02,d*1.02),y-1.2,y+.9,skin,p,tint);s.tube(a,m,y+.9,y+h*.52,skin,p,copper);s.tube(m,b,y+h*.52,y+h,skin,p,0x8bb8a5)
  for(let j=0;j<n+1;j++)for(const e of [-1,0,1]){if(j===2&&e)continue;const t=.08+.17*j,r=1-.92*t,u=e*w*.48*r,v=y+.9+h*.52*t*1.9;for(const f of [0,1]){const o=s;if(f){o.lump(-w*r*.96,-w*r*.7,u-1,u+1,v,v+3.2,skin,0x6d9c8a);o.lump(-w*r*.965,-w*r*.95,u-.55,u+.55,v+.5,v+2.5,skin,0x20282a)}else{o.lump(u-1,u+1,d*r*.7,d*r*.96,v,v+3.2,skin,0x6d9c8a);o.lump(u-.55,u+.55,d*r*.95,d*r*.965,v+.5,v+2.5,skin,0x20282a)}}}
  s.tube(eight(w*.17,d*.17,w*.05),eight(w*.17,d*.17,w*.05),y+h*.93,y+h*1.16,skin,part.lamp,0xffd7a0,.9);s.round(0,0,[[w*.24,y+h*1.16],[w*.1,y+h*1.3],[.2,y+h*1.62]],8,skin,copper);s.lamp(0,y+h*1.63,0,0xff2a14,4,1,1.2);return y+h*1.62}
 if(kind==='lantern'){
  // An open belfry with eight sides, lit from within, under a cap.
  const a=eight(w*.8,d*.8,w*.26),h=w*1.5;s.tube(a,a,y,y+h*.5,skin,part.plain,tint);s.tube(eight(w*.9,d*.9,w*.3),eight(w*.9,d*.9,w*.3),y+h*.5,y+h*.6,skin,part.plain,tint);const g=eight(w*.52,d*.52,w*.17);s.tube(g,g,y+h*.6,y+h*1.3,skin,part.lamp,0xffc987,lit?1.1:.4)
  for(let i=0;i<8;i++){const [u,v]=eight(w*.68,d*.68,w*.22)[i];s.lump(u-.55,u+.55,v-.55,v+.55,y+h*.6,y+h*1.3,skin,tint)}s.tube(eight(w*.78,d*.78,w*.26),eight(w*.78,d*.78,w*.26),y+h*1.3,y+h*1.42,skin,part.plain,tint);s.tube(eight(w*.66,d*.66,w*.2),eight(w*.2,d*.2,w*.06),y+h*1.42,y+h*1.95,skin,part.plain,0x9a9c93);mast(s,0,0,y+h*1.95,w*2.1,w*.12,skin);return y+h*1.95+w*2.1}
 if(kind==='steps'){
  let v=y;for(let i=0;i<4;i++){const r=.86-.2*i,h=w*(.62-.06*i);s.box(-w*r,w*r,-d*r,d*r,v,v+h,skin,part.plain,i%2?tint:0xc9bfa8);for(const e of [-1,1])for(const q of [-1,1])s.lump(e*w*r-.7,e*w*r+.7,q*d*r-.7,q*d*r+.7,v,v+h+1.3,skin,tint);v+=h}s.lamp(0,v+1,0,0xff2a14,2.4,1);mast(s,0,0,v,w*1.05,w*.09,skin);return v+w*1.05}
 if(kind==='spire'){
  // Steel that shines, fold upon fold.
  let v=y,r=.9;for(let i=0;i<5;i++){const h=w*(1.05-.1*i),q=r*.68,a=eight(w*r,d*r,w*r*.42),b=eight(w*q,d*q,w*q*.42);s.tube(a,b,v,v+h,skin,part.pane,0xb9c0c2);for(const e of [-.45,.05,.5])s.lump(e*w*r-.35,e*w*r+.35,d*r*.75,d*r*.82,v+h*.2,v+h*.5,skin,0xffd9a6,lit?1.3:.3);v+=h;r=q}mast(s,0,0,v,w*2.3,w*.13,skin,0xc3c9ca);return v+w*2.3}
 if(kind==='temple'){
  s.box(-w*.86,w*.86,-d*.86,d*.86,y,y+3,skin,part.plain,tint);const h=9;s.box(-w*.62,w*.62,-d*.62,d*.62,y+3,y+3+h,skin,part.lamp,0xffcf94,.55);for(let i=0;i<7;i++)for(const f of [0,1]){const u=(i-3)*w*.25;if(f)s.lump(-w*.83,-w*.83+1.3,u*d/w-.55,u*d/w+.55,y+3,y+3+h,skin,tint);else s.lump(u-.55,u+.55,d*.83-1.3,d*.83,y+3,y+3+h,skin,tint)}
  s.box(-w*.9,w*.9,-d*.9,d*.9,y+3+h,y+5.4+h,skin,part.plain,tint);s.tube(ring(w*.8,d*.8),ring(w*.3,d*.3),y+5.4+h,y+5.4+h+w*.55,skin,part.plain,copper);mast(s,0,0,y+5.4+h+w*.5,w*1.1,.7,skin);return y+6+h+w*1.6}
 // A brick house for the lift and the tank, with an arch in each side.
 s.box(-w*.6,w*.6,-d*.6,d*.6,y,y+w*.62,skin,part.plain,tint);s.lump(-w*.66,w*.66,-d*.66,d*.66,y+w*.62,y+w*.68,skin,0xbdb19a);for(const e of [-.3,0,.3])s.lump(e*w-.8,e*w+.8,d*.6,d*.6+.15,y+w*.12,y+w*.5,skin,0x2b2724);s.lamp(w*.6,y+w*.72,d*.6,0xff2a14,1.8,1);return y+w*.68
}
// A crane that climbs with the building: lattice, a long arm, a short one with its weights.
export function crane(s:Site,u:number,w:number,y0:number,y1:number,arm:number,turn:number,skin:number,low:boolean){
 const Y=0xd9a032,r=1.1,c=cos(turn),q=sin(turn),P=(l:number,y:number,o=0):[number,number,number]=>[u+l*c+o*q,y,w-l*q+o*c]
 for(const e of [-1,1])s.strut([u+e*r,y0,w+r],[u+e*r,y1,w+r],.2,skin,Y);const n=round((y1-y0)/(low?6:3));for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n,k=i%2?1:-1;s.strut([u-k*r,a,w+r],[u+k*r,b,w+r],.12,skin,Y)}
 const top=y1+8;s.lump(u+1,u+3,w,w+2,y1-1,y1+1.6,skin,0xcfd3d2);for(const [l,o] of [[arm,1.5],[-arm*.32,1.3]]){s.strut(P(0,y1),P(l,y1),.26,skin,Y);s.strut(P(0,y1+o*1.2),P(l*.96,y1+.7),.16,skin,Y);const m=low?6:Math.max(4,round(Math.abs(l)/3));for(let i=0;i<m;i++){const a=l*i/m,b=l*(i+.5)/m,e=l*(i+1)/m,h=1.2*o*(1-.6*(i+.5)/m);s.strut(P(a,y1),P(b,y1+h),.1,skin,Y);s.strut(P(b,y1+h),P(e,y1),.1,skin,Y)}}
 s.strut(P(0,y1),P(0,top),.35,skin,Y);s.strut(P(0,top),P(arm*.66,y1+.9),.09,skin,dark);s.strut(P(0,top),P(-arm*.3,y1+.9),.09,skin,dark);s.lump(u-arm*.31*c-1.6,u-arm*.31*c+1.6,w+arm*.31*q-1,w+arm*.31*q+1,y1-3,y1,skin,0x77756f)
 s.strut(P(arm*.55,y1),P(arm*.55,y1-min(22,max(9,(y1-y0)*.4))),.07,skin,dark);const p=[P(arm,y1+.6),P(0,top+.4),P(-arm*.32,y1+.6)];p.forEach(v=>s.lamp(v[0],v[1],v[2],0xff2a14,3.4,1));for(let i=1;i<5;i++){const v=P(arm*i/5,y1-.3);s.lamp(v[0],v[1],v[2],0xfff0d8,.8,0,.7)}
}
