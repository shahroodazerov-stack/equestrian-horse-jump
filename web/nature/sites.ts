// Places that a file of their own builds: the ring of stones on the moor, the burnt valley, the beaver pond, the village
// that nobody lives in. A room of rooms.ts names one in `place`; the room says from where to where, this file what stands
// there, and all of it keeps out of the way, of the water and of the view of the next fence like every other room.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {wayOf} from './progress'
import {clearOf,hides,roomsOf,sightsOf,type Room} from './rooms'
import {inStream} from './streams'
import {growStems,type Spot,type Stem} from './stems'
import {raiseSnags,type Snag} from './snags'
import {ringKeep,rings,slabs,standing} from './gneiss'
import {clachan,clapper,peatbank} from './clachan'
import {beaver} from './beaver'
import {drape} from './drape'
import {moorOf} from './drifts'

export type Ground={root:T.Object3D,r:Relief,o:Room,no:number,clock:T.IUniform<number>,low:boolean,q:()=>number,
 // The place at a metre and so far to the side: x, v, height, metres to the nearer way, and whether something of a height may stand there.
 at:(m:number,off:number)=>{x:number,v:number,y:number,free:number,seen:boolean},
 // Metres to the nearer way, and whether something so high at a point leaves the fences in sight.
 free:(x:number,v:number)=>number,clear:(x:number,v:number,tall:number)=>boolean}
export function groundOf(root:T.Object3D,r:Relief,o:Room,no:number,clock:T.IUniform<number>,low:boolean):Ground{
 const way=wayOf(r),clear=clearOf(r),sights=sightsOf(r.c),p:[number,number,number]=[0,0,0]
 return {root,r,o,no,clock,low,q:rand(8800+Math.round(o.from)*3),free:clear,clear:(x,v,tall)=>tall<.8||sights.every(s=>!hides(s,x,v,.5)),at:(m,off)=>{way.point(m,off,p);const [x,v]=p;return {x,v,y:r.height(x,v),free:clear(x,v),seen:sights.every(s=>!hides(s,x,v,.3))}}}
}
// Clumps strewn over a strip beside the way, thick where `full` says so (0 to 1), as many for a square metre as `dense`.
export function strew(g:Ground,kind:Stem,from:number,to:number,near:number,far:number,sides:readonly number[],dense:number,size:number,full:(m:number,off:number)=>number,name=kind as string,reach=1,least=4.7){
 const out:Spot[]=[],n=Math.round((to-from)*(far-near)*sides.length*dense*(g.low?.45:1));for(let i=0;i<n;i++){const m=from+(to-from)*g.q(),off=sides[Math.floor(g.q()*sides.length)]*(near+(far-near)*g.q());if(g.q()>full(m,off))continue;const e=g.at(m,off);if(e.free<least||inStream(g.r,e.x,e.v,.35)||!e.seen)continue;const wide=noise(e.x*.13+9,e.v*.13),own=g.q();out.push({x:e.x,y:e.y-.02,z:-e.v,s:size*(.72+.5*g.q()),tone:.62+.62*wide+.18*(own-.5),hue:kind==='fireweed'?[1+.18*(own-.5),1+1.5*smooth(.5,.8,noise(e.x*.31,e.v*.31+4))*g.q(),.86+.34*wide]:undefined})}
 growStems(g.root,kind,out,g.clock,g.low,name,reach);return out.length
}
const builders:Record<string,(g:Ground)=>void>={
 clachan,clapper,peatbank,pond:beaver,
 // Callanish, on a moor of our own: the slabs, wool of the bog cotton in their lee, moor grass at their feet.
 ring(g){
  const {r,root,low,clock,q}=g,o=rings[r.c.land!]!;standing(root,r,low);const tuft:Spot[]=[],wool:Spot[]=[]
  for(const s of slabs(r)){const n=low?5:15,half=(s.down?s.h*.5:s.wide*.5)
   for(let i=0;i<n;i++){const u=(q()*2-1)*(half+.25),w=(s.down?s.wide*.55:s.thick*.6)+.05+.35*q()*q(),e=q()<.5?-1:1,x=s.x+u*Math.cos(s.turn)-e*w*Math.sin(s.turn),v=s.v+u*Math.sin(s.turn)+e*w*Math.cos(s.turn);tuft.push({x,y:r.height(x,v)-.02,z:-v,s:.75+.65*q(),tone:.9})}}
  growStems(root,'sedge',tuft,clock,low,'Moor grass at the stones')
  // Ling in the lee of the stones, and in a few low cushions between them.
  const ling:Spot[]=[];for(const s of slabs(r))for(let i=0;i<(low?2:6);i++){const a=q()*6.283,d=(s.down?s.h*.45:s.wide*.5)+.25+.9*q()*q(),x=s.x+d*Math.cos(a),v=s.v+d*Math.sin(a);if(g.free(x,v)>4.7)ling.push({x,y:r.height(x,v)-.03,z:-v,s:.75+.5*q()})}
  for(let i=0,n=low?80:420;i<n;i++){const m=o.m-32+64*q(),off=(q()<.5?-1:1)*(4.9+17*q()),e=g.at(m,off);if(e.free>4.8&&e.seen&&noise(e.x*.13+21,e.v*.13)*.75+noise(e.x*.47,e.v*.47+4)*.25>.60)ling.push({x:e.x,y:e.y-.03,z:-e.v,s:.7+.6*q()})}
  growStems(root,'heath',ling,clock,low,'Ling at the stones')
  // Bog cotton stands in drifts where the ground stays wet.
  for(let i=0,n=low?150:620;i<n;i++){const m=o.m-34+68*q(),off=(q()<.5?-1:1)*(4.7+17*q()**1.4),e=g.at(m,off);if(e.free<4.55||noise(e.x*.16+5,e.v*.16)*.7+noise(e.x*.5,e.v*.5+9)*.3<.50||!e.seen||slabs(r).some(s=>Math.hypot(s.x-e.x,s.v-e.v)<.9))continue;wool.push({x:e.x,y:e.y-.01,z:-e.v,s:.9+.5*q()})}
  growStems(root,'cotton',wool,clock,low,'Bog cotton',1.2)
 },
 // Two summers after the fire: silver and black trunks, and between them, by the thousand, the plant that comes first.
 burnt(g){
  const {o,q,low}=g,list:Snag[]=[],from=o.from+3,to=o.to-2
  // Ash still lies between the stems, black where a log has burnt out, and brown with the needles that fell afterwards.
  drape(g.root,g.r,{name:'ash',from:o.from-8,to:o.to+6,near:4.1,far:46,sides:[-1,1],dm:low?3:1.6,wide:low?3:1.5,dye:[[.088,.080,.072],[.088,.060,.041],[.026,.023,.021]],grain:.85,share:(m,off,x,v)=>{const dry=inStream(g.r,x,v,.2)?0:1,edge=dry*smooth(4.1,6.2,Math.abs(off))*smooth(o.from-8,o.from+8,m)*(1-smooth(o.to-8,o.to+6,m)),n=noise(x*.071+3,v*.071),c=noise(x*.17+40,v*.17);return [edge*(.40+.55*n),edge*(.12+.66*smooth(.42,.70,c)),edge*.82*smooth(.58,.74,noise(x*.12+80,v*.12))]}},low)
  const put=(m:number,off:number,h:number,sure=false)=>{const e=g.at(m,off);if(e.free<5.0||inStream(g.r,e.x,e.v,.5)||!e.seen||!sure&&list.some(s=>Math.hypot(s.x-e.x,-s.z-e.v)<1.7))return;const k=q();list.push({x:e.x,y:e.y-.1,z:-e.v,h,kind:h<6?2:k<.55?0:1,turn:q()*6.283,lean:(q()<.12?.24:.07)*(q()-.5)*2,burnt:q()<.42?.25+.75*q():q()<.5?.12*q():0})}
  // Beside the way every few steps one, behind them the burnt wood stands in ranks up the slope.
  for(const side of [-1,1])for(let m=from;m<to;m+=3.1+6.5*q())put(m,side*(side*1>0?(q()<.35?5.7+.5*q():12.6+3*q()):5.7+2.2*q()),7+7*q(),true)
  for(let i=0,n=low?90:230;i<n;i++){const side=q()<.5?-1:1;put(from-6+(to-from+12)*q(),side*(9+37*q()**.85),q()<.16?3+3*q():8+8*q())}
  // What has come down lies where it fell, and the short stumps between are black through and through.
  for(let i=0,n=low?14:46;i<n;i++){const side=q()<.5?-1:1,m=from+(to-from)*q(),off=side*(side>0?13+16*q():5.6+20*q()**1.4),e=g.at(m,off);if(e.free<(i%2?9.5:5.2)||inStream(g.r,e.x,e.v,.8)||!e.seen)continue
   if(i%2)list.push({x:e.x,y:e.y+.16,z:-e.v,h:6.5+4*q(),kind:q()<.5?0:1,turn:q()*6.283,lean:1.50+.10*q(),burnt:.3+.6*q()});else list.push({x:e.x,y:e.y-.25,z:-e.v,h:1.5+1.6*q(),kind:2,turn:q()*6.283,lean:.1*(q()-.5),burnt:1})}
  raiseSnags(g.root,list,low)
  const drift=(m:number,off:number)=>{const n=noise(m*.052+3,off*.09)*.62+noise(m*.17,off*.21+5)*.38;return smooth(.36,.52,n)};
  strew(g,'fireweed',from-4,to+4,4.9,15,[-1],2.3,1.0,(m,off)=>drift(m,off)*(1-.25*smooth(9,15,-off)),'Fireweed by the way')
  strew(g,'fireweed',from-4,to+4,12.0,24,[1],2.0,1.05,drift,'Fireweed beyond the burn')
  strew(g,'fireweed',from-6,to+6,15,42,[-1,1],.62,1.35,(m,off)=>Math.abs(off)<24&&off>0?0:drift(m,off),'Fireweed on the slope',.9)
  strew(g,'fireweed',from,to,4.9,6.4,[1],1.0,.86,(m,off)=>noise(m*.12+31,off)>.62?1:0,'Fireweed at the water')
  strew(g,'sedge',from,to,4.8,13,[1],1.3,1,(m,off)=>.25+.6*noise(m*.3,off*.5),'Moor grass at the water')
 }
}
export function raiseSites(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const moor=moorOf(r);if(moor)drape(root,r,{name:'moor',from:moor.from,to:moor.to,near:3.2,far:78,sides:[-1,1],dm:low?5:3,wide:low?5:2.6,dye:[[.108,.068,.080],[.128,.074,.032],[.030,.022,.015]],close:[[.052,.040,.024],[.085,.050,.022],[.026,.019,.013]],bare:.55,grain:.95,share:moor.share,reach:low?300:600},low)
 roomsOf(r.c).forEach((o,no)=>{if(o.place)builders[o.place]?.(groundOf(root,r,o,no,clock,low))})}
// Ground that the woods, the flocks and the houses leave to these places.
export const siteKeep=(r:Relief)=>ringKeep(r)
