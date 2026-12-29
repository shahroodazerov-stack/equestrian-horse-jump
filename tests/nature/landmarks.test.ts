// Fences as landmarks, and the places in the park: nothing solid may stand
// where a horse can jump or land, nobody stands in the way or in the water,
// no tree in the run-up, and all of it stays inside its share of the picture.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,waterAt,inWater} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {landmarks,ideaOf,gap} from '../../web/nature/landmarks'
import {park,clearings,marks} from '../../web/nature/park'
import {roster} from '../../web/crowd'
import {loadProps,propsOf,sizeOf} from '../../web/nature/props'
import {readFileSync} from 'node:fs'
import {sown} from '../../web/flora'

// The scanned things beside the fences, corner by corner, from the files the game loads. Their pictures need a browser, their sizes do not.
const told=JSON.parse(readFileSync('public/props/shapes.json','utf8')).things as Record<string,{near:number[],far:number[],size:number,box:number[][]}>,blob=readFileSync('public/props/shapes.bin'),bytes=new DataView(blob.buffer,blob.byteOffset,blob.length)
{const fetch_=globalThis.fetch,say=console.warn;globalThis.fetch=(async(u:string)=>new Response(readFileSync('public/'+u.replace('./','')))) as never;console.warn=()=>{};await loadProps().catch(()=>{});for(let i=0;i<50&&!sizeOf('crate');i++)await new Promise(r=>setTimeout(r,20));globalThis.fetch=fetch_;console.warn=say;assert.ok(sizeOf('crate'),'the props have their sizes')}
const corners=new Map(Object.entries(told).map(([name,{near:[first,n],size}])=>[name,Array.from({length:Math.ceil(n/3)},(_,i)=>new T.Vector3(...[0,2,4].map(e=>bytes.getInt16((first+i*3)*18+e,true)/32767*size) as [number,number,number]))]))
// Everything that is wrong is said at once.
const wrong=new Map<string,number>(),ok=(good:boolean,text:string,by=0)=>{if(!good)wrong.set(text,Math.min(wrong.get(text)??1e9,by))}
const triangles=(o:T.Object3D)=>{let n=0;o.traverse(m=>{if(m instanceof T.Mesh){const p=m.geometry.getAttribute('position');for(let i=0;i<p.array.length;i++)if(!Number.isFinite(p.array[i]))assert.fail(m.name+' has a hole in it');n+=(m.geometry.index?.count??p.count)/3*(m instanceof T.InstancedMesh?m.count:1)}});return n}
// What stands within reach of the lens, as sight() in web/cells.ts decides it, in the direction of the ride.
const inView=(root:T.Object3D,x:number,z:number,dx:number,dz:number)=>{
 let n=0,calls=0;for(const o of root.children as T.Mesh[]){const b=o.geometry.boundingSphere!,ex=b.center.x-x,ez=b.center.z-z,d=Math.hypot(ex,ez);if(d-b.radius>(o.userData.far??1e9)||d-b.radius<(o.userData.instead?.userData.far??-1e9))continue;if(d>b.radius&&(ex*dx+ez*dz)/d<.62-b.radius/Math.max(d,1))continue;calls++;n+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3}return [n,calls]
}
// Flowers are drawn in shared batches. A bed is 1 300 triangles near the lens and a picture far away.
const most={fence:0,calls:0,park:0,parkCalls:0,low:0,lowPark:0};let fences=0,people=0,places=0
for(const c of trails){
 const r=relief(c)!,jumps=c.g.filter(g=>g.k&&g.num>0&&g!==c.g.at(-1))
 const marks_=jumps.at(-1)!.num
 for(const low of [false,true]){
  roster.length=0;const beds=sown.length,root=new T.Group();landmarks(root,r,low)
  for(const g of jumps){
   assert.ok(ideaOf(c,g),`${c.land} ${g.num} has an idea of its own`)
   // Around the later elements and on the longer way the first fence of the question stands near by. There the last stride and the landing count, and tests/nature/courses.test.ts goes along both ways.
   const lone=!g.alt&&!g.part&&g.w>4,crowded=c.g.some(o=>o!==g&&o.k&&Math.hypot(o.p[0]-g.p[0],o.p[1]-g.p[1])<50),half=g.w/2+gap,side=(x:number,v:number)=>Math.abs((x-g.p[0])*g.d[1]-(v-g.p[1])*g.d[0]),ahead=(x:number,v:number)=>(x-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1]
   // Free between the flags over the whole height of a horse and rider in flight, from the last stride before to the second after.
   // Every face of the wings is felt for at least each quarter of a metre.
   const p=(root.children.find(o=>o.name.startsWith('Landmark '+g.num+' ')) as T.Mesh).geometry.toNonIndexed().getAttribute('position') as T.BufferAttribute,P=[new T.Vector3,new T.Vector3,new T.Vector3],name=ideaOf(c,g)![0];let low_=1e9
   for(let i=0;i<p.count;i+=3){
    P.forEach((q,j)=>q.fromBufferAttribute(p,i+j));const n=Math.min(40,Math.max(1,Math.ceil(Math.max(P[0].distanceTo(P[1]),P[1].distanceTo(P[2]),P[2].distanceTo(P[0]))/.25)))
    for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){const u=j/n,w=k/n,t=1-u-w,x=P[0].x*u+P[1].x*w+P[2].x*t,v=-(P[0].z*u+P[1].z*w+P[2].z*t),a=side(x,v),f=ahead(x,v);if(a>=half-.02||f<(lone?-32:-6)||f>(lone?26:5))continue
     const h=P[0].y*u+P[1].y*w+P[2].y*t-r.height(x,v);low_=Math.min(low_,h);ok(h>(a<1.8?4.2:3.6),`${c.land} ${g.num} ${name}: solid between the flags, metres from the middle`,a)}
   }
   for(const t of propsOf(root)){const q=P[0].setFromMatrixPosition(t.m);const far=Math.hypot(q.x-g.p[0],q.z+g.p[1]);if(far>40)continue
    // The next fence has its own things. Of those only what stands in the last stride or the landing is in the way.
    const mine=lone&&jumps.every(o=>o===g||Math.hypot(q.x-o.p[0],q.z+o.p[1])>=far)
    assert.ok(told[t.name],t.name+' is a prop that exists')
    for(const k of corners.get(t.name)!){q.copy(k).applyMatrix4(t.m);const a=side(q.x,-q.z),f=ahead(q.x,-q.z);if(a<half-.02&&f>(mine?-32:-6)&&f<(mine?26:5))ok(q.y-r.height(q.x,-q.z)>(a<1.8?4.2:3.6),`${c.land} ${g.num} ${t.name}: a prop between the flags, metres from the middle`,a)}
   }
   for(const p of roster){const a=side(p.x,-p.z),f=ahead(p.x,-p.z);if(lone&&f>(crowded?-18:-45)&&f<(crowded?18:35))ok(a>(crowded?5:6.6),`${c.land} ${g.num}: somebody in the way, metres from the line`,a)}
  }
  // Nobody stands in the water or in the ground, and nobody on the track of another fence.
  for(const p of roster){ok(!inWater(c,p.x,-p.z),c.land+': somebody in the water');ok(Math.abs(p.y-r.height(p.x,-p.z))<.06,c.land+': feet off the ground');ok(r.near(p.x,-p.z)>5,c.land+': somebody on the track',r.near(p.x,-p.z))}
  // People come in groups. Whoever stands has company within two metres, but for the judge and the photographer.
  if(!low){people+=roster.length;const alone=roster.filter(p=>roster.every(q=>q===p||Math.hypot(q.x-p.x,q.z-p.z)>2.2)).length;ok(alone<=marks_*1.4,`${c.land}: ${alone} stand alone`);ok(roster.length>=marks_*5,`${c.land}: ${roster.length} came`)}
  // Flowers grow beside the flags, not between them.
  for(const b of sown.slice(beds)){for(const g of jumps){const e={x:b.x,z:b.z},a=Math.abs((e.x-g.p[0])*g.d[1]-(-e.z-g.p[1])*g.d[0]),f=(e.x-g.p[0])*g.d[0]+(-e.z-g.p[1])*g.d[1];if(Math.abs(f)<(g.w>4&&!g.alt&&g.part<2?20:4))ok(a>g.w/2+gap,`${c.land} ${g.num} ${ideaOf(c,g)![0]}: flowers in the way`,a)}}
  const kept:{x:number,v:number,r:number}[]=[],trees:{x:number,v:number}[]=[],grounds=new T.Group();park(grounds,r,kept,[],trees as never,low)
  // What stands in the park keeps off the track, up to the height of a rider with an arm in the air.
  for(const o of grounds.children as T.Mesh[]){const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),v=-p.getZ(i);if(r.near(x,v)<4.6)ok(p.getY(i)+o.position.y-r.height(x,v)>4,`${c.land} ${o.name}: too close, metres from the line`,r.near(x,v))}}
  for(const t of trees)ok(r.near(t.x,t.v)>8,c.land+': a tree in the ride')
  if(!low)places+=grounds.children.length
  triangles(root);triangles(grounds)
  for(let i=0;i<c.route.length-12;i+=10){
   const [x,v]=c.route[i],[u,w]=c.route[i+10],l=Math.hypot(u-x,w-v),d=[(u-x)/l,(w-v)/l],at=[x-6*d[0],-(v-6*d[1]),d[0],-d[1]] as const,[a,b]=inView(root,...at),[e,f]=inView(grounds,...at)
   if(low){most.low=Math.max(most.low,a);most.lowPark=Math.max(most.lowPark,e)}else{most.fence=Math.max(most.fence,a);most.calls=Math.max(most.calls,b);most.park=Math.max(most.park,e);most.parkCalls=Math.max(most.parkCalls,f)}
  }
 }
 // The woods stand back from the last sixty metres.
 const open=clearings(r);for(const g of jumps){
  let k=0,best=1e9;c.route.forEach((p,i)=>{const e=Math.hypot(p[0]-g.p[0],p[1]-g.p[1]);if(e<best){best=e;k=i}});let run=0
  for(let i=k;i>0&&run<60;i--){run+=Math.hypot(c.route[i][0]-c.route[i-1][0],c.route[i][1]-c.route[i-1][1]);const [x,v]=c.route[i],[u,w]=c.route[i-1],l=Math.hypot(u-x,w-v)||1
   // The woods add two metres to what they are asked to keep free (web/wild.ts).
   for(const e of [-1,1])for(const a of [0,6,11.4]){const X=x+e*a*(w-v)/l,V=v-e*a*(u-x)/l;ok(open.some(o=>Math.hypot(o.x-X,o.v-V)<o.r+2),`${c.land} ${g.num}: a tree could stand in the run-up, metres before the fence`,run)}}
 }
 for(const m of marks[c.land!]??[])assert.ok(m.at<c.route.reduce((n,p,i)=>i?n+Math.hypot(p[0]-c.route[i-1][0],p[1]-c.route[i-1][1]):0,0),m.name)
 fences+=jumps.length;void waterAt
}
for(const [t,k] of wrong)console.log('wrong:',t,k?k.toFixed(2):'')
if(process.env.SEE)console.log(most)
assert.equal(wrong.size,0,'see above')
assert.ok(most.fence<=110000,'fences: '+most.fence);assert.ok(most.calls<=11,'calls for fences: '+most.calls)
assert.ok(most.park<=120000,'park: '+most.park);assert.ok(most.parkCalls<=12,'calls for the park: '+most.parkCalls)
assert.ok(most.low<=37500,'fences on Performance: '+most.low);assert.ok(most.lowPark<=30000,'park on Performance: '+most.lowPark)
console.log(`landmarks: ${fences} fences, ${people} people, ${places} places; at most in view ${most.fence} triangles in ${most.calls} calls for fences, ${most.park} in ${most.parkCalls} for the park, ${most.low} and ${most.lowPark} on Performance`)
