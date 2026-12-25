// Mares and foals in Kentucky: behind the fence, clear of the track, and within
// the triangles that were set aside for them. One band gallops beside the rider,
// and a jump into the middle of the ride finds it where the ride itself has it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {clearings} from '../../web/nature/park'
globalThis.fetch=(async(f:string)=>{const b=readFileSync('public/'+f);return {json:async()=>JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}) as never
const {boards,loadMares,mares,paddocks}=await import('../../web/nature/broodmares')
const {wayOf}=await import('../../web/nature/progress')
await loadMares()
const rows=JSON.parse(readFileSync('public/wild/horses.json','utf8')).poses as Record<string,number>,runs=[rows['mare-run0'],rows['mare-run9']+1],trots=[rows['mare-trot0'],rows['mare-trot7']+1]
let seen=0
for(const c of trails.filter(c=>c.land==='bluegrass'))for(const low of [false,true]){
 const r=relief(c)!,keep=clearings(r),places=paddocks(r,keep),root=new T.Group(),clock={value:0},herd=mares(root,r,places,clock,low)!,lane=places[0].lane!
 assert.ok(places.length>=3,'there is room for them: '+places.length);assert.ok(lane.long>=60,'a stretch long enough to run: '+lane.long)
 const meshes=root.children.filter(o=>o.name==='Mares and foals') as T.InstancedMesh[],flying=root.children.filter(o=>!meshes.includes(o as T.InstancedMesh)) as T.InstancedMesh[],at=(m:T.InstancedMesh,i:number)=>{const M=new T.Matrix4();m.getMatrixAt(i,M);return new T.Vector3().setFromMatrixPosition(M)}
 const eye=new T.Vector3(),s=new Float32Array(64),R=c.route,way=wayOf(r);let most=0,calls=0,thrown=0,galloped=0,trotted=0,beside=0,first:T.Vector3[]|undefined,end:T.Vector3[]=[],was:T.Vector3[]=[],fastest=0
 // All seven of the band, in the same order whichever mesh draws them: by their seed.
 const all=()=>{const out:[number,T.Vector3,number[],number[]][]=[];for(const m of meshes){if(!m.visible)continue;const g=m.geometry.attributes;for(let i=0;i<m.count;i++)out.push([g.coat_.getY(i),at(m,i),[0,1,2,3].map(k=>g.row_.getComponent(i,k)),[0,1,2,3].map(k=>g.part_.getComponent(i,k))])}return out.sort((a,b)=>a[0]-b[0])}
 const k0=(m:number)=>{let i=way.metres.findIndex(q=>q>=m);if(i<0)i=R.length-4;return Math.min(R.length-4,Math.max(3,i))}
 const ride=(k:number,t:number)=>{const [x,v]=R[k],o=R[Math.min(R.length-1,k+3)],p=R[Math.max(0,k-3)];s[0]=t*120;s[1]=x;s[2]=v;s[3]=Math.atan2(o[0]-p[0],o[1]-p[1]);s[4]=9.5;clock.value=t;herd.meet(s);herd.roam(eye.set(x,2,-v))}
 const near=new Map<number,ReturnType<typeof all>>()
 for(let k=0,t=0;k<R.length;k++){
  t+=k?Math.hypot(R[k][0]-R[k-1][0],R[k][1]-R[k-1][1])/9.5:0;ride(k,t)
  let sum=0,on=0;for(const m of meshes){if(!m.visible)continue;on++;sum+=m.count*m.geometry.index!.count/3}
  // Sod and dust from their hooves: two more calls while they run, none before and after.
  for(const m of flying)if(m.visible){assert.ok(m.count<=m.instanceMatrix.count);thrown=Math.max(thrown,m.count)}
  const now=all(),u=way.metres[k]-lane.from
  for(const [,p,rows,w] of now){// Every one is behind the boards of its own stretch (nature/paddocks.ts).
   const away=r.near(p.x,-p.z),m=way.nearest(p.x,-p.z),side=Math.sign((p.x-R[k0(m)][0])*(R[k0(m)+3][1]-R[k0(m)-3][1])-(-p.z-R[k0(m)][1])*(R[k0(m)+3][0]-R[k0(m)-3][0]));assert.ok(away>boards(lane,side,m)+1,`${low?'low ':''}a horse stands ${away.toFixed(1)} m from the track`);assert.ok(Math.abs(p.y-r.height(p.x,-p.z))<.3,'on the ground')
   const full=w.reduce((a,b)=>a+b,0);assert.ok(Math.abs(full-1)<.02,'its poses add up to one: '+full)
   for(const [j,row] of rows.entries())if(w[j]>.3){if(row>=runs[0]&&row<runs[1])galloped++;if(row>=trots[0]&&row<trots[1])trotted++}}
  if(u>-46&&u<lane.long){const band=now.filter(o=>Math.hypot(o[1].x-R[k][0],-o[1].z-R[k][1])<75).map(o=>o[1])
   if(band.length>=(low?4:7)){first??=band;end=band;if(was.length===band.length){const step=way.metres[k]-way.metres[k-1],go=Math.max(...band.map((p,i)=>p.distanceTo(was[i])));fastest=Math.max(fastest,go/step);if(go/step>.8)beside+=step}was=band}}
  if(k%60===7&&u>-60&&u<lane.long+60)near.set(k,now)
  most=Math.max(most,sum);calls=Math.max(calls,on)
 }
 // Into the middle of the ride, backwards and forwards in any order.
 for(const k of [...near.keys()].reverse()){s[0]=0;ride(R.length-1,1000);ride(k,1);const now=all(),then=near.get(k)!;assert.equal(now.length,then.length);now.forEach((o,i)=>assert.ok(o[1].distanceTo(then[i][1])<.05,`a jump to ${k} shows a horse ${o[1].distanceTo(then[i][1]).toFixed(2)} m away`))}
 const n=Math.max(...meshes.map(m=>m.instanceMatrix.count)),far=first!.reduce((m,p,i)=>Math.max(m,p.distanceTo(end[i])),0);seen=Math.max(seen,n)
 assert.ok(galloped>0&&trotted>0,'they gallop and come back to a trot');assert.ok(beside>=50&&far>=60&&far<=145,`they run beside him for ${beside.toFixed(0)} m and end ${far.toFixed(0)} m away`);assert.ok(fastest<1.35,'nobody flies: '+fastest)
 // The stretch may be 118 m long now (it was 92), so they end up to 145 m from where they grazed.
 // Seven run and six graze. It was twelve while only two of them trotted.
 assert.ok(low?!flying.length:flying.length===2&&thrown>10&&flying.every(m=>!m.visible),'turf flies while they run: '+thrown)
 // Eight run and twenty-six graze: since December 2026 they stand in all the paddocks along the way. What they may cost is the same.
 assert.ok(n<=34,'thirty-four at most');assert.ok(most<=(low?9000:60000),'triangles '+most);assert.ok(calls<=3,'calls '+calls)
 console.log(low?'low':'high',n,'horses at',places.map(p=>r.near(p.x,p.v).toFixed(0)+' m').join(', '),'most triangles',most,'calls',calls,'beside him',beside.toFixed(0),'m, moved',far.toFixed(0),'m, fastest',fastest.toFixed(2))
}
assert.ok(seen>=9,'a herd and not a few: '+seen)
// In Montana the band breaks out of the trees and races him along a rail fence: never nearer to the ride than twelve
// metres, at least six seconds of it before his eyes, and twice the same when he rides the same.
for(const c of trails.filter(c=>c.land==='alps'))for(const low of [false,true]){
 const r=relief(c)!,places=paddocks(r,clearings(r)),root=new T.Group(),clock={value:0},herd=mares(root,r,places,clock,low)!,way=wayOf(r),s=new Float32Array(64),p:[number,number,number]=[0,0,0],M=new T.Matrix4(),eye=new T.Vector3(),pace=10.4
 const stand=(m:number)=>{
  way.point(m,0,p);const [x,v,a]=p;s[0]=m/pace*120;s[1]=x;s[2]=v;s[3]=Math.PI/2-a;s[4]=pace;clock.value=m/pace;herd.meet(s);const cx=x-6*Math.cos(a),cv=v-6*Math.sin(a);herd.roam(eye.set(cx,r.height(cx,cv)+2.6,-cv))
  let seen=0,tris=0,where='';for(const o of root.children as T.InstancedMesh[]){if(!o.visible)continue;tris+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3*(o.count??1)*(o.castShadow?2:1);if(o.name!=='Mares and foals')continue
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const X=M.elements[12],V=-M.elements[14],d=Math.hypot(X-cx,V-cv),b=Math.atan2(V-cv,X-cx)-a;assert.ok(r.near(X,V)>=12,`a horse runs ${r.near(X,V).toFixed(1)} m from the ride`);where+=X.toFixed(2)+' '+V.toFixed(2)+' ';if(d<62&&Math.abs(Math.atan2(Math.sin(b),Math.cos(b)))<.68)seen++}}
  return {seen,tris,where}
 }
 let long=0,most=0;const once=new Map<number,string>()
 for(let m=120;m<420;m+=2){const e=stand(m);most=Math.max(most,e.tris);if(e.seen>=(low?4:8))long+=2;once.set(m,e.where)}
 assert.ok(long/pace>=6,`the band is seen for ${(long/pace).toFixed(1)} s`);assert.ok(most<=(low?22500:90000),'triangles of the band: '+most)
 for(let m=120;m<420;m+=2)assert.equal(stand(m).where,once.get(m),'the same ride, the same band')
 console.log(`Montana${low?' on Performance':''}: ${(long/pace).toFixed(1)} s before his eyes, at most ${most|0} triangles`)
}
