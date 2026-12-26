// What stands about in the middle of the ring. A yard has forty poles and nobody carries them back to the
// rail when tomorrow somebody rides again. So a stack of them lies in the sand, two jumps wait for their
// turn and a few old troughs with geraniums mark a corner. They give the eye something at twenty
// and forty metres, and the speed something it can be measured by.
// Every course has other lines. Each of these things looks for its place anew with every course, well away from
// the way and from both sides of every fence, and where there is no room it is not there.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {freeId,standing} from '../../content/home'
import {Craft,M,painted} from '../arena/fences-craft'
import {rand} from '../mesh'
import {cones,faded,things,wing} from './gear'
import {standsAt} from './people'
const {abs,atan2,cos,hypot,max,min,sin,PI}=Math
export type Stood={x:number,z:number,r:number,h:number,yaw:number}
// How much ground each of them takes, and how high it is.
const sizes=[{r:2.0,h:.9},{r:2.0,h:1.5},{r:1.5,h:.8},{r:2.0,h:1.5}] as const
export const clear={way:4.6,fence:4.5,before:17,trainer:5,each:15} as const
const near2=(x:number,v:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dv=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(v-a[1])*dv)/(dx*dx+dv*dv||1))),p=x-a[0]-dx*t,q=v-a[1]-dv*t;return p*p+q*q}
export function middleOf(c:Course,round?:{x:number,z:number,r:number}):(Stood|undefined)[]{
 // In the free ride every part of the sand is somebody's way.
 if(c.id===freeId)return sizes.map(()=>undefined)
 const way=[[c.spawn[0],c.spawn[1]] as const,...c.route],fences=standing(c).map(q=>q.g),her=standsAt(c),out:(Stood|undefined)[]=[]
 // How far each place is from the way, and which piece of it is the nearest. Reckoned once for all of them.
 const cells:{x:number,v:number,room:number,at:number}[]=[],least=clear.way+min(...sizes.map(q=>q.r))
 for(let x=-33;x<=33;x+=2)for(let v=-46;v<=46;v+=2){
  let room=1e4,at=0;for(let k=1;k<way.length&&room>least*least;k++){const d=near2(x,v,way[k-1],way[k]);if(d<room){room=d;at=k}}
  if(room>least*least)cells.push({x,v,room:Math.sqrt(room),at})
 }
 for(const [i,{r,h}] of sizes.entries()){
  let best=-1e9,found:Stood|undefined
  for(const {x,v,room,at} of cells){
   if(room<clear.way+r||round&&hypot(x-round.x,v+round.z)<round.r+r+2||hypot(x-her.x,v+her.z)<clear.trainer+r||things.some(q=>hypot(x-q.x,v+q.z)<q.r+r+3)||out.some(q=>q&&hypot(x-q.x,v+q.z)<clear.each))continue
   if(fences.some(g=>{const dx=x-g.p[0],dv=v-g.p[1];return hypot(dx,dv)<g.w/2+clear.fence+r||abs(dx*g.d[1]-dv*g.d[0])<g.w/2+1+r&&abs(dx*g.d[0]+dv*g.d[1])<clear.before+r}))continue
   // Best a few lengths beside the way and early on it, and rather in the middle than at the rail. Nobody has set them out in a row.
   const score=-abs(room-8-2*(i%3))*.35-6*at/way.length-.05*hypot(x,v*.7)+1.6*(((x*7+v*13+i*29)%11+11)%11)/11;if(score>best){best=score;const a=way[at-1],b=way[at];found={x,z:-v,r,h,yaw:atan2(b[1]-a[1],b[0]-a[0])+[.12,PI/2+.2,-.1,PI/2-.28][i]}}
  }
  out.push(found)
 }
 return out
}

const whites=[0xc9c1ae,0xbfb7a4,0xd0c8b4] as const
function pole(k:Craft,x:number,y:number,z:number,l:number,c:number,yaw:number,low:boolean){k.in(x,y,z,()=>{const n=5,p=l/n;for(let i=0;i<n;i++)k.rod(painted(i%2?c:whites[(c>>3)%3],{wear:.95,rough:.6}),[-l/2+p*i,0,0],[-l/2+p*(i+1),0,0],.0505,.0505,low?8:14)},{ry:yaw})}
// Eleven poles on three beams, laid down by somebody who still had time, and two by somebody who had not.
function stack(k:Craft,q:()=>number,low:boolean){
 for(const x of [-1.2,.05,1.25])k.box(M('oak',0x5f5142,{wear:.9}),x,.055,0,.11,.11,.86,{ry:(q()-.5)*.12})
 let n=0;for(const [row,many] of [[0,5],[1,4],[2,2]] as const)for(let i=0;i<many;i++)pole(k,(q()-.5)*.24,.162+.090*row,(i-(many-1)/2)*.108+(q()-.5)*.01,3.5,faded[(n++*5+row)%6],(q()-.5)*.012,low)
 pole(k,.35,.052,.92,3.5,faded[1],.16,low);pole(k,-.30,.052,-1.02,3.0,faded[3],-.09,low)
 for(const [x,z,ry] of [[-1.0,1.42,.2],[.15,1.52,-.1]] as const)k.in(x,.05,z,()=>wing(k,1,faded[(x>0?0:2)],1.5,false),{rx:-PI/2+.03,ry})
 cones(k,1.75,0,.55,3)
}
function spare(k:Craft,q:()=>number,low:boolean,a:number,b:number,down:boolean){
 for(const s of [-1,1])k.in(s*1.86,0,0,()=>wing(k,(a+(s>0?1:0))%3,faded[b],1.50+.05*s,s<0),{ry:.07*s,rz:.012*s})
 pole(k,.02,.92,.04,3.6,faded[b],0,low);if(!down)pole(k,-.02,.56,.05,3.6,faded[(b+2)%6],0,low)
 else k.in(0,.50,.05,()=>pole(k,0,0,0,3.6,faded[(b+2)%6],0,low),{rz:.27})
 pole(k,.2,.052,.62+.2*q(),3.5,faded[(b+4)%6],.10,low)
 if(!down)trough(k,q,low,.05,-.42,0)
}
// An old trough of boards with geraniums in it. What hangs over the edge has been stepped on.
function trough(k:Craft,q:()=>number,low:boolean,x:number,z:number,ry:number){
 k.in(x,0,z,()=>{
  const wood=(c:number)=>M('wood',c,{wear:.85})
  for(const s of [-1,1]){k.box(wood(0x6f6453),0,.16,s*.17,1.10,.25,.026,{rx:s*.10});k.box(wood(0x63594a),s*.55,.16,0,.026,.25,.33)}
  k.box(M('soil',0x2c231a,{rough:1,wear:0}),0,.255,0,1.07,.02,.32)
  const leaves=low?26:120,heads=low?7:20
  for(let i=0;i<leaves;i++){
   const u=(q()-.5)*1.12,w=(q()-.5)*.46,y=.29+.20*q()*(1-abs(w)*1.7),a=q()*6.3,s=.034+.026*q(),c=cos(a)*s,d=sin(a)*s,t=.022*(q()-.3)
   k.raw(M('canvas',[0x3f5a2c,0x4c6833,0x35502a,0x5a7038][i%4],{wear:.05,rough:.85}),[u-c,y+t,w-d,u+d,y+.012,w-c,u+c,y-t,w+d,u-d,y+.018,w+c],[0,1,0,0,1,0,0,1,0,0,1,0],[0,2,1,0,3,2])
  }
  for(let i=0;i<heads;i++){const u=(q()-.5)*1.02,w=(q()-.5)*.34,y=.45+.12*q();for(let j=0;j<(low?1:5);j++)k.ball(M('canvas',[0xa3322b,0xb8443a,0xc7746c][i%3],{wear:0,rough:.8}),u+(q()-.5)*.05,y+(q()-.5)*.03,w+(q()-.5)*.05,[.022,.016,.022],5)}
 },{ry})
}
const troughs=(k:Craft,q:()=>number,low:boolean)=>{trough(k,q,low,-.66,0,.08);trough(k,q,low,.62,.10,-.12);cones(k,0,0,-.62,1)}

export function middle(root:T.Object3D,material:T.Material,c:Course,low:boolean,told:{x:number,z:number,r:number,h:number}[],round:(c:Course)=>{x:number,z:number,r:number}|undefined=()=>undefined){
 const fixed=told.length,made=[stack,(k:Craft,q:()=>number,l:boolean)=>spare(k,q,l,0,0,false),troughs,(k:Craft,q:()=>number,l:boolean)=>spare(k,q,l,1,2,true)].map((make,i)=>{
  const k=new Craft(low,410+i,.6);make(k,rand(77+i*31),low);const m=k.build(material);m.name='Middle of the ring';m.castShadow=true;root.add(m);return m
 })
 const change=(next:Course)=>{
  told.length=fixed;middleOf(next,round(next)).forEach((q,i)=>{const m=made[i];m.visible=!!q;if(!q)return;m.position.set(q.x,0,q.z);m.rotation.y=q.yaw;m.updateMatrixWorld(true);told.push({x:q.x,z:q.z,r:q.r,h:q.h})})
 }
 change(c);return {change}
}
