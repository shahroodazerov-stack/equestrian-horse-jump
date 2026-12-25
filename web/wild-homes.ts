// What people have built in each landscape: farms and villages, bridges,
// walls, fences and boats. All of it stands clear of the track.
import {flutter} from './nature/banners'
import * as T from 'three'
import {V,rand} from './mesh'
import {riverOf} from '../content/country'
import {buildings,type Building} from './estate'
import {regions} from './estate-styles'
import {skins} from './country-fence'
import {nearRows,scatter} from './cells'
import {noise,type Relief} from './wild-relief'
import {noiseShader,seat} from './wild-ground'
import {walk} from './nature/stones'
import {Kit,L,housesOf,houseMaterial,raise,sails,type C,type Stand} from './wild-houses'
import type {Species} from './groves'
import {park,clearings,parish} from './nature/park'
import {boards,inLane,laneKeep,laneOf} from './nature/broodmares'
import {wayOf} from './nature/progress'
import {wallAway,walled} from './nature/walls'
import {broken,farm,farmKeep,planFarm} from './nature/paddocks'
import {cascadeKeep} from './nature/cascade'

type Spot={x:number,v:number,r:number,field?:boolean}
export type Field={x:number,v:number,c:number,s:number,w:number,l:number}
export const rowGap=1.85
// The nearest row of a lavender field, or nothing outside one.
export function onRow(fields:readonly Field[],x:number,v:number):[number,number]|undefined{
 for(const f of fields){const a=(x-f.x)*f.c+(v-f.v)*f.s,b=-(x-f.x)*f.s+(v-f.v)*f.c;if(Math.abs(a)<f.l&&Math.abs(b)<f.w){const q=Math.round(b/rowGap)*rowGap;return [f.x+a*f.c-q*f.s,f.v+a*f.s+q*f.c]}}
}
const plan=(x:number,z:number,w:number,d:number,a:number)=>{const c=Math.cos(a),s=Math.sin(a);return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].flatMap(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export function settle(root:T.Object3D,r:Relief,sun:T.Vector3,low:boolean){
 const {b,c}=r,{f,r:river,l}=riverOf(c)!,q=rand(l.seed*6151),keep:Spot[]=[{x:c.spawn[0]-7*c.g[0].d[0],v:c.spawn[1]-7*c.g[0].d[1],r:15}],solid:{x:number,z:number,w:number,h:number}[]=[],list:Building[]=[]
 const house=(x:number,v:number,w:number,d:number,h:number,a:number,o:Partial<Building>={})=>{
  if(r.near(x,v)<Math.hypot(w,d)/2+11)return
  const y=Math.min(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>r.height(x+i*w*.4,v+j*d*.4)));list.push({k:0,h,b:0,y:y-.25,r:1,c:'',rc:'',m:'',n:'',p:plan(x,-v,w,d,a),...o});keep.push({x,v,r:Math.hypot(w,d)*.62+2});solid.push({x,z:-v,w:Math.max(w,d)*.55,h:h*.8})
 }
 // Nobody builds on the rock of a fall, and nothing hides it from the ride. Trees may stand on it.
 const fall=cascadeKeep(c);keep.push(...fall.rock,...fall.view)
 // A place for a village: open ground the track looks across.
 const seek=(near:number,far:number,from:number,to:number,flat=.10)=>{let best:[number,number]|undefined,score=1e9;for(let i=0;i<900;i++){const s=from+(to-from)*q(),t=(q()<.5?-1:1)*(near+(far-near)*q()),[x,v]=f.at(s,t),d=r.near(x,v);if(d<26||keep.some(k=>Math.hypot(k.x-x,k.v-v)<k.r+22))continue
  const e=Math.abs(t-river.centre(s))-river.wide(s);if(l.strand!==undefined?v>l.strand-46:e<9)continue
  const slope=Math.hypot(r.height(x+7,v)-r.height(x-7,v),r.height(x,v+7)-r.height(x,v-7))/14,k=slope/flat+Math.abs(d-44)/60+q()*.3;if(k<score){score=k;best=[x,v]}}return best}
 const stands:Stand[]=[],trees:{kind:Species,x:number,v:number,h:number}[]=[],made=housesOf(b.village??''),R=c.route
 // One house on its own terrace, looking towards the track unless told otherwise.
 const put=(x:number,v:number,kind:number,face?:number,size=1)=>{
  const m=made[kind];if(!m||l.strand!==undefined&&v>l.strand-34||r.near(x,v)<Math.hypot(m.w,m.d)*size/2+9||keep.some(k=>Math.hypot(k.x-x,k.v-v)<k.r+Math.min(m.w,m.d)*size*.5))return false
  if(face===undefined){let best=1e9,p=R[0];for(let i=0;i<R.length;i+=6){const e=Math.hypot(R[i][0]-x,R[i][1]-v);if(e<best){best=e;p=R[i]}}face=Math.atan2(p[0]-x,p[1]-v)}
  const cs=Math.cos(face),sn=Math.sin(face),w=m.w*size,d=m.d*size,ys=[[-1,-1],[1,-1],[1,1],[-1,1],[0,1]].map(([i,j])=>r.height(x+i*w*.45*cs+j*d*.45*sn,v-i*w*.45*sn+j*d*.45*cs)),lo=Math.min(...ys),hi=Math.max(...ys);if(hi-lo>3.6)return false
  stands.push({kind,x,y:Math.max(lo+.1,Math.min(lo+1.05*size,(lo+hi)/2)),z:-v,turn:Math.PI-face,size,tone:.86+.24*q(),far:r.near(x,v)>(low?38:115)})
  keep.push({x,v,r:Math.hypot(w,d)*.52+1.5});solid.push({x,z:-v,w:Math.max(w,d)*.55,h:m.h*.8});return true
 }
 // The landmark of a place stands where the rider looks at it for longest.
 const landmark=(near:number,far:number,room:number):Stand|undefined=>{
  const kind=made.findIndex(m=>m.rare);if(kind<0)return;const m=made[kind];let best:[number,number,number]|undefined,score=0
  for(let i=0;i<700;i++){
   const k=Math.floor(q()*R.length),a=q()*6.283,d=near+(far-near)*q(),x=R[k][0]+d*Math.cos(a),v=R[k][1]+d*Math.sin(a);if(r.near(x,v)<near*.8||l.strand!==undefined&&v>l.strand-60||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+room))continue
   const [s,t]=f.local(x,v);if(l.strand===undefined&&Math.abs(t-river.centre(s))<river.wide(s)+room*.8)continue
   const y=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].map(([a,b])=>r.height(x+a*m.w*.42,v+b*m.w*.42)),fall=Math.max(...y)-Math.min(...y);if(fall>5)continue
   let seen=0,sx=0,sv=0;for(let j=8;j<R.length-8;j+=9){const dx=x-R[j][0],dv=v-R[j][1],e=Math.hypot(dx,dv);if(e>330)continue;const hx=R[j+6][0]-R[j-6][0],hv=R[j+6][1]-R[j-6][1],c=(dx*hx+dv*hv)/e/Math.hypot(hx,hv);if(c<.78)continue;const w=(c-.78)*Math.min(1,140/e);seen+=w;sx-=dx/e*w;sv-=dv/e*w}
   const g=seen/(1+fall*.12)*(1+Math.min(1,Math.max(0,Math.max(...y)-r.height(R[k][0],R[k][1]))/6)*.4);if(g>score){score=g;best=[x,v,Math.atan2(sx,sv)]}
  }
  if(!best)return;const [x,v,face]=best,y=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>r.height(x+a*m.w*.42,v+b*m.d*.42)),at={kind,x,y:Math.max(Math.min(...y)+.3,(Math.min(...y)+Math.max(...y))/2),z:-v,turn:Math.PI-face,size:1,tone:1,far:false};stands.push(at)
  keep.push({x,v,r:room},{x:x+room*Math.sin(face),v:v+room*Math.cos(face),r:room*.75},{x:x+room*2*Math.sin(face),v:v+room*2*Math.cos(face),r:room*.5});solid.push({x,z:-v,w:Math.max(m.w,m.d)*.5,h:m.h*.7})
  // The lawn between the great house and the ride belongs to the view: no tree may stand before its front.
  if(b.village==='hamlet')for(let j=0;j<R.length;j+=10){const e=Math.hypot(R[j][0]-x,R[j][1]-v);if(e<175)for(const u of [.38,.52,.66,.80])keep.push({x:x+(R[j][0]-x)*u,v:v+(R[j][1]-v)*u,r:10})}
  return at
 }
 // Houses along both sides of a lane.
 const lane=(at:[number,number]|undefined,n:number,gap:number,back:number,pick:(i:number)=>number,size=1)=>{
  if(!at)return;const a=q()*6.28,cs=Math.cos(a),sn=Math.sin(a);for(let i=0;i<n;i++){const s=i%2?-1:1,u=((i>>1)-(n>>1)/2)*gap+(q()-.5)*gap*.3,o=s*(back+(q()-.5)*3),bend=2.4*Math.sin(u*.045);put(at[0]+u*cs-(o+bend)*sn,at[1]+u*sn+(o+bend)*cs,pick(i),Math.atan2(s*sn,-s*cs)+(q()-.5)*.22,size*(.94+.12*q()))}
 }
 const loose=(at:[number,number]|undefined,n:number,spread:number,pick:(i:number)=>number,size=1)=>{if(!at)return;const a=q()*6.28;for(let i=0;i<n;i++)for(let k=0;k<5;k++){const t=i*2.4+a+k*.7,d=i?spread*Math.sqrt(i/n)*(.8+.4*q()+k*.12):0;if(put(at[0]+d*Math.cos(t),at[1]+d*Math.sin(t),pick(i),undefined,size*(.94+.12*q())))break}}
 // Trees that belong to a house: orchards, cypresses by the gate, a walnut over the yard.
 const garden=(kind:Species,h:number,share:number)=>{for(const s of [...stands])if(q()<share)for(let i=0;i<3;i++){const m=made[s.kind],t=q()*6.28,d=Math.hypot(m.w,m.d)*.5*s.size+h*.22+3*q(),x=s.x+d*Math.cos(t),v=-s.z+d*Math.sin(t);if(r.near(x,v)>9&&!(b.village==='hamlet'&&m.rare)&&!stands.some(o=>Math.hypot(o.x-x,-o.z-v)<Math.max(made[o.kind].w,made[o.kind].d)*.5+h*.16))trees.push({kind,x,v,h:h*(.8+.4*q())})}}
 const h=f.half,fields:Field[]=[]
 if(c.land==='lavender'){
  // Long fields beside the track, their rows running with it.
  const R=c.route;for(let i=120;i<R.length-160;i+=150+Math.floor(q()*60)){
   const p=R[i],e=R[i+30],n=Math.hypot(e[0]-p[0],e[1]-p[1]),cs=(e[0]-p[0])/n,sn=(e[1]-p[1])/n,side=q()<.5?-1:1
   for(const o of [side,-side]){const w=13+9*q(),l=26+16*q(),x=p[0]-sn*o*(w+12.5),v=p[1]+cs*o*(w+12.5)
    if(fields.some(k=>Math.hypot(k.x-x,k.v-v)<k.l+l*.8)||[-1,0,1].some(a=>[-1,0,1].some(b=>{const u=x+a*l*cs-b*w*sn,t=v+a*l*sn+b*w*cs,[m,z]=f.local(u,t);return r.near(u,t)<9||Math.abs(z-river.centre(m))<river.wide(m)+6})))continue
    fields.push({x,v,c:cs,s:sn,w,l});for(let a=-l;a<=l;a+=9)keep.push({x:x+a*cs,v:v+a*sn,r:w+2});break}
  }
  lavender(root,r,fields)
 }
 const common=made.filter(m=>!m.rare).length,V3=()=>Math.floor(q()*common),mark=b.village==='hamlet'?landmark(95,175,52):b.village==='croft'?landmark(85,170,42):b.village==='shore'?landmark(48,110,14):undefined
 // The house of the place has the first choice, then temples, gates and fallen trees. Farms and walls keep clear of them.
 // In Kentucky the mares choose before the barns: theirs is the open stretch between two fences, not what is left at the end.
 const stud=c.land==='bluegrass'||c.land==='alps'?laneOf(r,[...keep,...clearings(r)]):undefined,held:Spot[]=stud?laneKeep(r,stud).map(o=>c.land==='bluegrass'?{...o,field:true}:o):[];keep.push(...held)
 park(root,r,keep,solid,trees,low)
 if(b.village==='ranch'){loose(seek(38,85,-h*.7,h*.7),3,36,i=>[0,2,1][i]);for(let i=0;i<3;i++)loose(seek(100,320,-300,300,.2),3,40,V3);garden('cypress',17,.6)}
 if(b.village==='hamlet'){
  const at=seek(70,140,-h*.6,h*.6);if(at){
   // The church has the best place near the lane: dry ground, room for its yard, and close enough to the ride to be looked up at.
   let best=1e9,x=0,v=0;for(let i=0;i<72;i++){const a=i*.262,l=34+12*(i%3),u=at[0]+l*Math.cos(a),w=at[1]+l*Math.sin(a),n=r.near(u,w),[s,t]=f.local(u,w);if(n<30||Math.abs(t-river.centre(s))<river.wide(s)+24||keep.some(k=>Math.hypot(k.x-u,k.v-w)<k.r+14))continue;const y=[0,1,2,3].map(j=>r.height(u+13*Math.cos(j*1.57),w+13*Math.sin(j*1.57))),e=n*.6+(Math.max(...y)-Math.min(...y))*7+l*.2;if(e<best){best=e;x=u;v=w}}
   if(best<1e9){parish(root,r,x,v,low);keep.push({x,v,r:21});solid.push({x,z:-v,w:15,h:16})}
  }
  lane(at,12,17,11.5,i=>(i*7+(i>>2))%3);loose(seek(38,80,-h,h),3,26,i=>i);loose(seek(120,330,-280,280),4,34,V3);garden('olive',11,.8)
 }
 if(b.village==='minka'){loose(seek(36,80,-h*.7,h*.7),4,31,i=>i%2);for(let i=0;i<3;i++)loose(seek(100,300,-280,280,.16),5,36,V3);garden('olive',8,.9)}
 if(b.village==='mas'){
  loose(seek(40,95,-h*.7,h*.7),2,34,i=>i);for(let i=0;i<3;i++)loose(seek(110,320,-300,300,.16),2,34,V3);garden('cypress',10,1);garden('olive',7,.6)
  const at=seek(330,430,-200,200,.4);if(at){house(at[0],at[1]+4,7,7,24,.3,{k:9,r:2,c:'#c9b48f'});loose(at,24,62,V3,.8)}
 }
 if(b.village==='croft'){loose(seek(36,90,-h*.9,h*.9),2,26,i=>i%2);for(let i=0;i<3;i++)loose(seek(110,310,-280,280,.2),2,30,V3)}
 if(b.village==='farm'){for(const at of [seek(45,100,-h*.7,h*.7),seek(110,300,-280,280),seek(110,300,-280,280)])loose(at,4,48,i=>[1,0,2,2][i]);garden('olive',15,.7)}
 if(b.village==='fazenda'){loose(seek(34,75,-h*.7,h*.7,.2),2,30,i=>i%2);loose(seek(60,200,-h,h,.25),3,38,V3)}
 if(b.village==='shore'){
  // A row of striped huts at the foot of the dunes, cabanas behind them.
  const hut=[['#2f6f9f'],['#f2efe6'],['#c8553d'],['#f2efe6'],['#3d7f5f'],['#e0b040']]
  for(let i=0;i<16;i++){const x=l.a[0]+150+i*4.1+(i>7?26:0),v=l.strand!-31-(i%3)*.4;if(r.near(x,v)>13)house(x,v,2.9,3.4,3.5,.03,{k:7,c:hut[i%6][0],rc:'#d8d4c8'})}
  loose(seek(36,90,-300,300),4,30,i=>i%2);loose(seek(80,200,-300,300),6,46,V3)
 }
 raise(root,b.village??'',stands,b.rig.sun!>4?.10:.55)
 let turning:T.Mesh|undefined;if(mark&&b.village==='shore'){const g=new T.Group();turning=new T.Mesh(sails(),houseMaterial(.1));turning.name='Mill sails';turning.castShadow=true;turning.position.set(0,14.75,3.9);g.position.set(mark.x,mark.y,mark.z);g.rotation.y=mark.turn;g.add(turning);root.add(g)}
 if(list.length)buildings(root,list,regions[b.style??'weald'] as never,sun,1,false,'Farms and villages')
 const skin=skins(),set=(g:T.BufferGeometry,m:T.Material,at:T.Matrix4[],name:string)=>scatter(root,g,m,at,name,60),
  // A shadow of a wall far off is a line under it that nobody sees. Near by it is thrown by a plain block.
  row=(g:T.BufferGeometry,m:T.Material,at:T.Matrix4[],name:string,plain=g)=>nearRows(root,m,at,name,[{g,to:low?180:420}],{g:plain,to:low?80:130,near:48})
 const tinted=(g:T.BufferGeometry,l=1)=>{const n=g.getAttribute('position').count;g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*n).fill(l),3));return g}
 const between=(a:T.Vector3,e:T.Vector3,y=1,z=1)=>{const d=e.clone().sub(a),m=new T.Matrix4().makeBasis(d.clone().normalize(),V(0,1,0).cross(d.clone().normalize()).normalize().cross(d.clone().normalize()).negate(),V());const x=d.clone().normalize(),w=x.clone().cross(V(0,1,0)).normalize(),u=w.clone().cross(x);return m.makeBasis(x.multiplyScalar(d.length()),u.multiplyScalar(y),w.multiplyScalar(z)).setPosition(a.clone().add(e).multiplyScalar(.5))}
 // The boards run through what was held for the mares.
 for(const o of held)keep.splice(keep.indexOf(o),1)
 // Kentucky is a horse farm: its fences are planned one by one (nature/paddocks.ts).
 const beds=c.land==='bluegrass'?broken(r,keep):[];for(const m of beds)keep.push({x:m.elements[12],v:-m.elements[14],r:4.6,field:true})
 const plan_=c.land==='bluegrass'?planFarm(r,keep):undefined;if(plan_)farm(root,r,plan_,beds,low)
 // Fences and walls keep an even distance from the track for long stretches.
 if(b.fence&&!plan_){
  const posts:T.Matrix4[]=[],bars:T.Matrix4[]=[],R=c.route,away=wallAway(r),gap=b.fence==='board'?2.5:b.fence==='wall'?1.15:2.9,
   // Where the mares run beside the rider the boards have no gap.
   way=stud&&wayOf(r)
  for(const side of [-1,1]){
   let run=0,last:T.Vector3|undefined
   for(let i=2;i<R.length-3;i++){
    const off=way?boards(stud,side,way.metres[i],away):away,dx=R[i+2][0]-R[i-2][0],dv=R[i+2][1]-R[i-2][1],n=Math.hypot(dx,dv),x=R[i][0]+dv/n*off*side,v=R[i][1]-dx/n*off*side,lay=walled(r,side,i)||!!way&&inLane(stud,side,way.metres[i])
    if(!lay||r.near(x,v)<off-.7||keep.some(k=>Math.hypot(k.x-x,k.v-v)<k.r)||r.height(x,v)<r.level[Math.round((-v-r.z0)/2.5)*r.nx+Math.round((x-r.x0)/2.5)]+.5){last=undefined;continue}
    const p=V(x,r.height(x,v),-v);if(last&&p.distanceTo(last)<gap)continue
    if(last&&p.distanceTo(last)<gap*1.6){
     const e=last
     if(b.fence==='board')for(const y of [.38,.72,1.06,1.40])bars.push(between(e.clone().setY(e.y+y),p.clone().setY(p.y+y),.15,.032))
     else if(b.fence==='rail')for(const y of [.45,.95])bars.push(between(e.clone().setY(e.y+y+.06*(q()-.5)),p.clone().setY(p.y+y+.06*(q()-.5)),.12+.03*q(),.10))
     else bars.push(between(e.clone().lerp(p,-.02),p.clone().lerp(e,-.02)))
    }
    if(b.fence!=='wall')posts.push(new T.Matrix4().makeRotationFromEuler(new T.Euler((q()-.5)*.05,q()*.2+Math.atan2(dx,dv),(q()-.5)*.05)).setPosition(p.x,p.y+(b.fence==='board'?.62:.42),p.z))
    last=p;run++
   }
   void run
  }
  const wood=b.fence==='board'?new T.MeshStandardMaterial({color:0xe9e7df,roughness:.62}):skin.timber
  if(b.fence==='wall'){
   // A yard of dry limestone: laid courses that lean in, and a row of stones on edge along the top.
   // Old stone in the shade of trees is grey and mossy, a good deal darker than grass in the sun.
   const k=new Kit(),t:C=[.205,.185,.142],top=.98;for(const e of [-1,1])k.face([-.5*e,-.35,.27*e],[.5*e,-.35,.27*e],[.5*e,top,.19*e],[-.5*e,top,.19*e],L.rubble,t);k.face([-.5,top,.19],[.5,top,.19],[.5,top,-.19],[-.5,top,-.19],L.stucco,t)
   for(let i=0;i<7;i++){const w=noise(i*3.7,2.2),h=.17+.13*w,v=.72+.62*noise(i*5.1,7.3);k.box(-.5+(i+.5)/7,top+h/2-.02,.02*(w-.5),.128+.02*w,h,.36+.10*w,L.stucco,[t[0]*v,t[1]*v,t[2]*v*(.92+.12*w)],.10*(w-.5))}row(k.geometry(),houseMaterial(0),bars,'Dry stone wall',new T.BoxGeometry(1,1.49,.44).translate(0,.395,0))
  }else{row(tinted(new T.BoxGeometry(1,1,1),.9),wood,bars,'Rails');row(tinted(new T.BoxGeometry(.13,b.fence==='board'?1.7:1.35,.13),.85),wood,posts,'Posts')}
 }
 keep.push(...held,...plan_?farmKeep(r,plan_):[])
 // One bridge upstream or downstream of a crossing, in sight of it.
 if(b.span){
  const s0=h+(b.falls?64:74),c0=river.centre(s0),w=river.wide(s0)+4.5,y=river.level(s0),n=28,deck=b.span==='red'?2.3:b.span==='stone'?4.4:3,rise=b.span==='red'?2.6:b.span==='stone'?2.0:.5,foot=1.15
  const top=(u:number)=>y+foot+rise*(1-u*u),pos:number[]=[],col:number[]=[],uv:number[]=[],idx:number[]=[],at=(t:number,z:number,o:number)=>{const [x,v]=f.at(s0+o,c0+t);return [x,z,-v]}
  // Without `sv` the courses of a wall lie level, as high as they are anywhere else.
  const strip=(P:number[][],Q:number[][],L:number,su:number,sv:number)=>{const k=pos.length/3;P.forEach((p,i)=>{pos.push(...p,...Q[i]);col.push(L,L,L,L,L,L);const t=i/(P.length-1);if(sv)uv.push(t*su,0,t*su,sv);else uv.push(t*su,p[1]/1.5,t*su,Q[i][1]/1.5);if(i){const j=k+2*i;idx.push(j-2,j-1,j,j,j-1,j+1)}})}
  const line=(z:(u:number)=>number,o:number,from=-1,to=1)=>Array.from({length:n+1},(_,i)=>{const u=from+(to-from)*i/n;return at(u*w,z(u),o)})
  let material:T.Material
  if(b.span==='stone'){
   const arch=(u:number)=>{const k=Math.abs(u)<.70?Math.sqrt(1-(u/.70)**2):0;return Math.abs(u)<.70?Math.min(top(u)-.55,y-.6+(foot+rise+.05)*k):y-3}
   for(const o of [-deck/2,deck/2]){strip(line(u=>top(u)+.95,o),line(arch,o),.80,w*1.33,0);strip(line(u=>top(u)+.95,o),line(u=>top(u)+.95,o+(o<0?.42:-.42)),1.05,w*1.33,.28);strip(line(u=>top(u)+.95,o+(o<0?.42:-.42)),line(top,o+(o<0?.42:-.42)),.78,w*1.33,.6)}
   // The arch itself: long stones set on edge that stand a little forward, turned with the curve.
   const wideOf=.70*w,high=foot+rise+.05,ring=(o:number,far:number)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*(1-i/n),c=Math.cos(a),h=Math.sin(a),L=Math.hypot(c/wideOf,h/high);return at(c*wideOf+far*c/wideOf/L,y-.6+h*high+far*h/high/L,o)})
   for(const e of [-1,1]){const o=e*(deck/2+.05),i0=pos.length/3;strip(ring(o,0),ring(o,.46),.98,0,1);strip(ring(o,.46),ring(o-e*.05,.46),1.06,0,1);for(let i=0;i<=2*n+1;i++){const k=2*(i0+2*i),t=(i%(n+1))/n*wideOf*2.2;uv[k]=.02;uv[k+1]=uv[k+3]=t;uv[k+2]=i>n?.05:.33}}
   strip(line(arch,-deck/2,-.7,.7),line(arch,deck/2,-.7,.7),.46,w*1.33,3);strip(line(top,-deck/2),line(top,deck/2),1,w*1.33,3);material=skin.stone.clone();(material as T.MeshStandardMaterial).side=T.DoubleSide;material.onBeforeCompile=skin.stone.onBeforeCompile;material.customProgramCacheKey=()=>'bridge-stone'
  }else{
   const red=b.span==='red',beam=(z:(u:number)=>number,o:number,tall:number,thick:number,L:number)=>{strip(line(u=>z(u)+tall,o-thick),line(u=>z(u)+tall,o+thick),L*1.15,w,.2);strip(line(u=>z(u)+tall,o-thick),line(z,o-thick),L,w,.2);strip(line(u=>z(u)+tall,o+thick),line(z,o+thick),L,w,.2);strip(line(z,o-thick),line(z,o+thick),L*.5,w,.2)}
   strip(line(top,-deck/2),line(top,deck/2),.55,w,1);strip(line(u=>top(u)-.28,-deck/2),line(u=>top(u)-.28,deck/2),.3,w,1)
   for(const o of [-deck/2,deck/2]){beam(u=>top(u)-.30,o,.34,.09,.9);beam(u=>top(u)+.92,o,.12,.07,1);beam(u=>top(u)+.52,o,.07,.04,.95)}
   material=red?new T.MeshStandardMaterial({color:0xb5301c,roughness:.42,side:T.DoubleSide,vertexColors:true}):new T.MeshStandardMaterial({color:0x6b4a30,roughness:.8,side:T.DoubleSide,vertexColors:true})
   const m:T.Matrix4[]=[];for(let i=0;i<=16;i++){const u=-1+i/8;for(const o of [-deck/2,deck/2]){const [x,z,k]=at(u*w,top(u)+.42,o);m.push(new T.Matrix4().makeRotationY(Math.atan2(f.e[0],-f.e[1])).setPosition(x,z,k))}}
   for(const u of [-.45,.45])for(const o of [-deck/2,deck/2]){const [x,z,k]=at(u*w,y-1+(top(u)-y)*.5,o);m.push(new T.Matrix4().makeScale(1.7,(top(u)-y+2)/1.3,1.7).setPosition(x,z,k))}
   set(tinted(new T.BoxGeometry(.13,1.3,.13),1),material,m,'Bridge posts')
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const o=new T.Mesh(g,material);o.name='Bridge';o.castShadow=o.receiveShadow=true;root.add(o)
  for(const t of [-w-3,w+3]){const [x,v]=f.at(s0,c0+t);keep.push({x,v,r:6})}
 }
 for(const o of fall.rock)keep.splice(keep.indexOf(o),1)
 // The woods stand back from the fences. Houses and walls have found their own distance.
 keep.push(...clearings(r))
 return {keep,solid,fields,trees,homes:stands,step:(t:number)=>{flutter.value=t;const p=seat.at?.value;if(p)walk.step?.(p.x,p.z);if(turning)turning.rotation.z=-t*.75}}
}

// Clipped rows, mounded and close. Single plants stand on them near the lens.
function lavender(root:T.Object3D,r:Relief,fields:readonly Field[]){
 const p:number[]=[],col:number[]=[],idx:number[]=[],side=[[-.56,.02],[-.44,.30],[-.17,.47],[.17,.47],[.44,.30],[.56,.02]]
 for(const f of fields)for(let b=-Math.floor(f.w/rowGap);b<=f.w/rowGap;b++){
  const o=b*rowGap,n=Math.ceil(2*f.l/1.1);let old=-1
  for(let i=0;i<=n;i++){
   const a=-f.l+2*f.l*i/n+.5*noise(b*3.1,i*.7),x=f.x+a*f.c-o*f.s,v=f.v+a*f.s+o*f.c
   if(r.near(x,v)<8){old=-1;continue}
   const k=.78+.42*noise(a*.8+b*17,b*5.3),k0=p.length/3
   side.forEach(([w,h])=>{const px=x-w*k*f.s,pv=v+w*k*f.c;p.push(px,r.height(px,pv)+h*k*(i&&i<n?1:.1),-pv);col.push(h/.47,k,noise(a*1.7,b*9.1))})
   if(old>=0)for(let j=0;j<5;j++){const a0=old+j,b0=k0+j;idx.push(a0,b0,a0+1,a0+1,b0,b0+1)}
   old=k0
  }
 }
 if(!idx.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({roughness:.95,vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 at3;'+noiseShader+'vec2 nap;\n'+s.fragmentShader.replace('#include <color_fragment>',`{
   vec2 q=at3.xz;float up=vColor.r,d=length(vViewPosition),away=smoothstep(14.,90.,d);vec3 a=pn(q*7.),e=pn(q*19.+at3.y*30.);nap=(a.yz*.35+e.yz*.45)*(1.-.7*away);
   float spike=mix(smoothstep(.25,.75,a.x*.45+e.x*.55),.55,away),bloom=smoothstep(.10,.62,up+.5*(a.x-.5));vec3 leaf=vec3(.085,.105,.052)*(.6+.7*e.x),purple=mix(vec3(.085,.034,.165),vec3(.255,.125,.400),spike)*(.85+.3*vColor.b);
   diffuseColor.rgb=mix(leaf,purple,bloom)*(.45+.55*smoothstep(-.05,.5,up));}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal-mat3(viewMatrix)*vec3(nap.x,0.,nap.y)*.8);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.3;')
 }
 m.customProgramCacheKey=()=>'lavender'
 const o=new T.Mesh(g,m);o.name='Lavender rows';o.castShadow=o.receiveShadow=true;root.add(o)
}
