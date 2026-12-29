// Every ring has the size of its row in content/small.ts, and what belongs to a ring
// stands where that row says: the rail closes round the sand, the boards close round the
// lane behind it, nothing stands in the ring that is not meant to, and nobody who walks
// behind the rail meets a wall. A field in the open air keeps the size it always had.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt,floorOf,floors,inside,sideOf,type Floor} from '../../content/small'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{enclosure}=await import('../../web/perimeter'),{openAt}=await import('../../web/arena/rail-table')
const {abs,cos,max,min,sin,PI}=Math

// --- The table --------------------------------------------------------------------
for(const site of stops.keys())if(!floors[site])assert.deepEqual(floorAt(site),{half:44,north:59,south:59,gate:-30},stops[site].name)
assert.deepEqual(floorOf({...visit(coursesAt(5)[0],5,0,true),home:true}),floorAt(),'the ring at home is no hall')

// --- The courses -------------------------------------------------------------------
let near=99
for(const site of Object.keys(floors).map(Number))for(const c of coursesAt(site)){
 const f=floorAt(site)
 for(const p of c.route)near=min(near,inside(f,p[0],-p[1]))
 // A wing reaches a metre and a half past its poles. Where the fences are the ones of the real
 // event, a panel is .76 m wide and its START and FINISH stand where web/arena/real/gear.ts says.
 const own=stops[site].real
 for(const g of c.g)if(g.k||!own)for(const s of [-1,1])for(const l of [0,g.l]){const e=s*(g.w/2+(g.k?own?.78:1.5:0)),d=inside(f,g.p[0]+l*g.d[0]+e*g.d[1],-(g.p[1]+l*g.d[1]-e*g.d[0]));// The start and the finish are two flags in the sand.
  assert(d>(own?.05:g.k?1:.6),`${c.name}: fence ${g.num} is ${d.toFixed(1)} m from the rail`)}
}
assert(near>=1.7,`a course comes ${near.toFixed(2)} m near to the rail`)

// --- The ring as it is built ---------------------------------------------------------
type Tri=[T.Vector3,T.Vector3,T.Vector3]
function build(site:number){
 const sc=new T.Scene(),out:Record<string,Tri[]>={}
 venue(sc,visit(coursesAt(site)[3],site,0,stops[site].sand),true,false);sc.updateMatrixWorld(true)
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.geometry.attributes.position||o.geometry instanceof T.InstancedBufferGeometry)return
  let up:T.Object3D|null=o,name='';while(up&&!name){name=up.name;up=up.parent}
  const {position:p}=o.geometry.attributes,x=o.geometry.index,v=(k:number)=>new T.Vector3().fromBufferAttribute(p,x?x.getX(k):k).applyMatrix4(o.matrixWorld),list=out[name]??=[]
  for(let k=0;k<(x?.count??p.count);k+=3)list.push([v(k),v(k+1),v(k+2)])
 })
 return {out,things:sc.userData.ringThings?.things as {x:number,z:number,r:number}[]}
}
// The longest piece of a side that nothing covers, out of what lies `deep` metres behind the
// rail. `skip` are the pieces that are meant to be open.
function gap(list:Tri[],f:Floor,side:number,deep:number,wide:number,skip:number[][],from:number,to:number){
 const e=sideOf(f,side),a=side*PI/2,parts=skip.map(q=>[...q])
 for(const t of list){
  const q=t.map(v=>[v.x*cos(a)-v.z*sin(a),-v.x*sin(a)-v.z*cos(a)-e.d-deep])
  if(q.every(p=>abs(p[1])<wide))parts.push([min(...q.map(p=>p[0])),max(...q.map(p=>p[0]))])
 }
 parts.sort((p,q)=>p[0]-q[0]);let at=from,worst=0
 for(const [p,q] of parts){if(p>=to)break;worst=max(worst,p-at);at=max(at,q)}
 return max(worst,to-at)
}
const level=(t:Tri,x:number,z:number)=>{const s=(a:T.Vector3,b:T.Vector3)=>(b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x),u=s(t[0],t[1]),v=s(t[1],t[2]),w=s(t[2],t[0]);return u>=-1e-6&&v>=-1e-6&&w>=-1e-6||u<=1e-6&&v<=1e-6&&w<=1e-6}
// Whether a line from one point to another, a metre above the ground, meets something.
const meets=(list:Tri[],x0:number,z0:number,x1:number,z1:number,up=1)=>list.some(t=>{const cut:number[][]=[];for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];if((a.y-up)*(b.y-up)<0){const k=(up-a.y)/(b.y-a.y);cut.push([a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k])}}if(cut.length<2)return false;const s=(p:number[])=>(x1-x0)*(p[1]-z0)-(z1-z0)*(p[0]-x0),[p,q]=cut,o=(a:number,b:number)=>(q[0]-p[0])*(b-p[1])-(q[1]-p[1])*(a-p[0]);return s(p)*s(q)<=0&&o(x0,z0)*o(x1,z1)<=0})
const lane=2.96
// A place that is built as it really is has a rail and a lane of its own: tests/arenas/real.test.ts.
for(const site of [5,1].filter(s=>!stops[s].real)){
 const f=floorAt(site),{out,things}=build(site),at=stops[site].name,rail=out['Ring rail'],boards=[...out['Tied perimeter panels'],...out['Clipped hedges']??[]],walk=out['Press walkway']
 for(let side=0;side<4;side++){
  const {from,to}=sideOf(f,side),gate=side===2?[[-f.gate-2.9,-f.gate+2.9]]:[],bare=gap(rail,f,side,.1,.45,gate,from,to)
  assert(bare<.5,`${at}: the rail of side ${side} is open for ${bare.toFixed(2)} m`)
 }
 // From the rail one looks at the boards everywhere, also into the corners, but not through the gate.
 let open=0,wet=0,looks=0
 for(let side=0;side<4;side++){
  const e=sideOf(f,side),a=side*PI/2,world=(x:number,z:number):[number,number]=>[x*cos(a)-(e.d+z)*sin(a),-x*sin(a)-(e.d+z)*cos(a)]
  // Where the table of the rails has an opening, for the great stair or a door, a board is left out.
  const left=enclosure(side,f.gate,f).flatMap(q=>Array.from({length:q.count},(_,i)=>q.start+(i+.5)*q.pitch).filter(m=>['none','pots'].includes(openAt(site,side,m)??'')).map(m=>[m,q.pitch/2]))
  for(let x=e.from+.13;x<=e.to;x+=.5){
   // Beside the gate the place frames its own picture instead (web/perimeter.ts).
   if(side===2&&abs(x+f.gate)<6.2)continue
   // Between two cloths there is a hand's breadth of air, so the next look counts as well.
   const look=(x:number)=>meets(boards,...world(x,.3),...world(x,4)),[u,v]=world(x,1.4);looks++
   if(!left.some(([m,h])=>abs(x-m)<h)&&!look(x)&&!look(x+.3)&&!look(x-.3))open++
   if(!walk.some(t=>level(t,u,v)))wet++
  }
  for(let k=1;k<9;k++){const [cx,cz]=world(e.to,0),b=k*PI/18,dx=sin(b),dz=cos(b),far=(r:number)=>{const x=dx*r,z=dz*r;return [cx+x*cos(a)-z*sin(a),cz-x*sin(a)-z*cos(a)]},[x0,z0]=far(.4),[x1,z1]=far(5.5),[u,v]=far(1.4);looks++;if(!meets(boards,x0,z0,x1,z1))open++;if(!walk.some(t=>level(t,u,v)))wet++}
 }
 assert(!open,`${at}: ${open} of ${looks} looks go past the boards`);assert(!wet,`${at}: the lane has ${wet} holes in ${looks} places`)
 // What is made for the ring stands on its line and nothing of the house comes nearer than the boards.
 for(const t of rail)for(const v of t){const d=inside(f,v.x,v.z);assert(d<.75&&d>-lane-.5||v.z>f.south,`${at}: a piece of the rail ${d.toFixed(2)} m inside, at ${v.x.toFixed(1)}, ${v.z.toFixed(1)}`)}
 for(const t of out['Tied perimeter panels'])for(const v of t)assert(inside(f,v.x,v.z)<-.5,`${at}: a board stands in the ring at ${v.x.toFixed(1)}, ${v.z.toFixed(1)}`)
 for(const o of things??[])assert(inside(f,o.x,o.z)-o.r>.8,`${at}: something grows in the rail at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`)
 if(!floors[site])continue
 for(const name of ['Grandstand frame','Printed signs','Grand Palais','Iron stair','Stair iron','Iron tower','Vault iron','Scrolled iron','Ringside rooms','Lamps of the stands','Broadcast camera'])for(const t of out[name]??[]){
  if(min(...t.map(v=>v.y))>2.3)continue
  const c=t.map(v=>inside(f,v.x,v.z)),x=(t[0].x+t[1].x+t[2].x)/3,z=(t[0].z+t[1].z+t[2].z)/3
  // A carpet or a mat over the cables is no obstacle.
  if(max(...t.map(v=>v.y))<.12)continue
  assert(max(...c,inside(f,x,z))<-lane+.25,`${at}: ${name} stands ${max(...c).toFixed(2)} m from the rail, at ${x.toFixed(1)}, ${z.toFixed(1)}`)
 }
}
// The places that are built from photographs have the boards of the real ring, in its real outline and at its height. From the sand
// one looks at them everywhere but through the ways in (in Bercy it is a rail of black tubes over a low cloth, and a curtain with boards before it closes the way in while they ride), and nothing of the house stands on the sand.
for(const site of [7,8,32]){
 const f=floorAt(site),{out}=build(site),at=stops[site].name,line=f.outline!,n=line.length,house=['Al Shaqab','Hall in Palexpo','Hall in Bercy','Curtain of the gate','Boards of the gate','LED boards','Grandstand frame','Greens','Planters'].flatMap(k=>out[k]??[]).filter(t=>max(...t.map(v=>v.y))>.12&&min(...t.map(v=>v.y))<.8&&t.some(v=>inside(f,v.x,v.z)>-6))
 let open=0,looks=0,worst=0,run=0
 for(let i=0;i<n;i++){
  const [x0,z0]=line[i],[x1,z1]=line[(i+1)%n],l=Math.hypot(x1-x0,z1-z0);let nx=(z1-z0)/l,nz=-(x1-x0)/l;if(inside(f,(x0+x1)/2+nx*.5,(z0+z1)/2+nz*.5)>0){nx=-nx;nz=-nz}
  for(let d=.3;d<l-.2;d+=.5){const x=x0+(x1-x0)*d/l,z=z0+(z1-z0)*d/l;looks++;if([.12,.55,.8].some(up=>meets(house,x-nx*.7,z-nz*.7,x+nx*4,z+nz*4,up)))run=0;else{open++;run+=.5;worst=max(worst,run)}}
 }
 console.log(`${at}: ${open} of ${looks} looks from the sand go past the boards, the widest way is ${worst.toFixed(1)} m`)
 assert(worst<4.5&&open<looks*.03,`${at}: the ring is open for ${worst.toFixed(1)} m, ${open} of ${looks} looks go past the boards`)
 // On the sand stand fences, plants and the crew, all of them with names of their own.
 for(const name of ['Al Shaqab','Hall in Palexpo','Hall in Bercy','LED boards','Grandstand frame'])for(const t of out[name]??[])for(const v of t)if(v.y>.3&&v.y<3)assert(inside(f,v.x,v.z)<1,`${at}: ${name} stands ${inside(f,v.x,v.z).toFixed(2)} m inside, at ${v.x.toFixed(1)}, ${v.y.toFixed(1)}, ${v.z.toFixed(1)}`)
}
console.log(`the courses of the halls keep ${near.toFixed(2)} m from the rail, all rings are closed`)
