// The railway of the Highlands and the avenue of Karuizawa stand where nobody rides into them: nothing solid within
// six metres of either way a horse can take, the line never ends in the air and meets no building, the same ride
// shows the same thing also after a jump, and both stay inside their share of the picture.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import * as T from 'three'
import {trails,inWater} from '../../content/country'
import {suggested} from '../../content/courses'
import {relief} from '../../web/wild-relief'
import {settle} from '../../web/wild-homes'
import {wayOf} from '../../web/nature/progress'
import {places,stood} from '../../web/nature/park'
import {train,railOf,goal} from '../../web/nature/moments/train'
import {avenue,stretch} from '../../web/nature/moments/avenue'
import type {Keep,Tree,Moment} from '../../web/nature/moments/cue'

const wrong=new Set<string>(),ok=(good:boolean,text:string)=>{if(!good)wrong.add(text)},sun=new T.Vector3(.5,.6,.5).normalize()
const warn=console.warn;console.warn=()=>{}
const land=(id:string,low=false)=>{
 const c=trails.find(t=>t.land===id)!,r=relief(c)!,way=wayOf(r),ways=[c.route,suggested(c,true)],root=new T.Group(),homes=settle(root,r,sun,low),keep=homes.keep as Keep[],before=[...keep],trees:Tree[]=[],plan=id==='heather'?train:avenue
 const away=(x:number,v:number)=>Math.min(...ways.map(w=>{let b=1e9;for(let i=0;i<w.length;i++)b=Math.min(b,(w[i][0]-x)**2+(w[i][1]-v)**2);return Math.sqrt(b)}))
 plan.claim?.(r,keep,trees,low);const known=new Set(root.children),grid=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial());grid.userData.groundGrid=true;root.add(grid)
 const moment=plan.raise({root,r,way,sun,key:new T.Vector3(2.7,2.7,2.7),sky:1.4,clock:{value:0},low})!,mine=root.children.filter(o=>!known.has(o)&&o!==grid) as T.Mesh[]
 return {c,r,way,before,trees,moment,mine,away}
}
// A ride at ten metres a second along the course, or from a jump into the middle of it.
const ride=(m:Moment,c:ReturnType<typeof land>['c'],way:ReturnType<typeof wayOf>,from:number,to:number,pace=10)=>{
 const s=new Float32Array(64),p:[number,number,number]=[0,0,0];let t=from/pace;s[0]=1e7;way.follow(s)
 for(let at=from;at<=to;at+=pace/12,t+=1/12){way.point(at,0,p);s[0]=Math.round(t*120);s[1]=p[0];s[2]=p[1];s[3]=Math.PI/2-p[2];s[4]=pace;way.follow(s);m.step(s[0]/120,s);m.roam?.(new T.Vector3(p[0]-6*Math.cos(p[2]),4,-p[1]+6*Math.sin(p[2])))}
 return {at:m.at.clone(),level:m.level}
}
const count=(o:T.Mesh)=>{const g=o.geometry as T.InstancedBufferGeometry,n=(g.index?.count??g.getAttribute('position')?.count??0)/3;return n*(g.isInstancedBufferGeometry?g.instanceCount:1)}
for(const id of ['heather','blossom'])for(const low of [false,true]){
 const {c,r,way,before,trees,moment,mine,away}=land(id,low)
 for(const o of mine)if(!o.userData.air){const p=o.geometry.getAttribute('position');if(o.name==='Steam train')continue;const near=o.name==='Railway banks'?20:6
  for(let i=0;i<p.count;i++){const x=p.getX(i)+o.position.x,y=p.getY(i)+o.position.y,v=-p.getZ(i)-o.position.z;assert.ok(Number.isFinite(x+y+v),o.name+' has a hole in it');const h=y-r.height(x,v);if(h>.12&&h<4.5&&r.near(x,v)<near+2)ok(away(x,v)>=near-.01,`${id} ${o.name}: ${away(x,v).toFixed(1)} m from the way`)}}
 const book=JSON.parse(readFileSync('public/trees/wild.json','utf8')) as Record<string,unknown>
 for(const t of trees){const n=t.name!.replace(/[+!]$/,'');ok(away(t.x,t.v)>6.8,`${id}: ${t.name} ${away(t.x,t.v).toFixed(1)} m from the way`);ok(!!book[n]||existsSync(`public/trees/${n}.webp`),n+' has no picture');ok(!inWater(c,t.x,t.v),`${id}: ${t.name} in the water`)}
 // How much it draws at its height.
 let most=0,calls=0;const all=id==='heather'?[980,1420]:[stretch.from-60,stretch.to+60];ride(moment,c,way,all[0],all[0]+1)
 for(let m=all[0];m<all[1];m+=12){ride(moment,c,way,m,m+2);const seen=mine.filter(o=>o.visible);most=Math.max(most,seen.reduce((n,o)=>n+count(o)*(o.castShadow&&o.name==='Steam train'?2:1),0));calls=Math.max(calls,seen.length)}
 console.log(id,low?'Performance':'full',Math.round(most),'triangles',calls,'draws');ok(most<=(low?26000:90000),`${id}: ${most} triangles`);ok(calls<=8,`${id}: ${calls} draws`)
 // The same place in the same ride: once ridden from before it, once jumped into. The clock may differ by a breath.
 for(const m of id==='heather'?[1040,1180,1290]:[stretch.from+30,stretch.from+80]){const a=ride(moment,c,way,all[0]-60,m),b=ride(moment,c,way,m-1,m);ok(a.at.distanceTo(b.at)<6,`${id}: after a jump ${a.at.distanceTo(b.at).toFixed(1)} m elsewhere at ${m}`);ok(Math.abs(a.level-b.level)<.12,`${id}: level ${a.level.toFixed(2)} and ${b.level.toFixed(2)} at ${m}`)}
 if(id==='heather'){
  const line=railOf(r),p:[number,number,number]=[0,0,0];let worst=1e9
  for(let s=-20;s<=line.end+20;s+=2){line.at(s,0,p);worst=Math.min(worst,away(p[0],p[2]));for(const k of before)if(k.r>=6&&Math.hypot(k.x-p[0],k.v-p[2])<k.r*.6+5&&away(k.x,k.v)>16)ok(false,`the line meets something at ${p[0].toFixed(0)},${p[2].toFixed(0)}`)
   // On the bridge or on a bank, never higher over the ground than a bank can be.
   if(s<line.bridge[0]||s>line.bridge[1])ok(p[1]-r.height(p[0],p[2])<13,`the line hangs ${(p[1]-r.height(p[0],p[2])).toFixed(1)} m high at ${s}`)}
  ok(worst>45,`the line comes to ${worst.toFixed(0)} m`);for(const s of [line.mouth-14,line.end+14]){line.at(s,0,p);ok(r.height(p[0],p[2])>p[1]+1.5,`the train is not in the hill at ${s}`)}
  for(const g of stood.get(r)??[])for(let s=0;s<line.end;s+=5){line.at(s,0,p);ok(Math.hypot(g.x-p[0],g.v-p[2])>g.mark.room+8,g.mark.name+' stands on the line')}
  // He gains on nobody: from fence 8A on the engine is before him all the way.
  for(let m=1020;m<1360;m+=20){const e:[number,number,number]=[0,0,0];way.point(m,0,e);line.at(goal(m),0,p);const a=Math.atan2(p[2]-e[1],p[0]-e[0])-e[2],left=Math.atan2(Math.sin(a),Math.cos(a));ok(left>.05&&left<.60,`the engine is ${(left*57.3).toFixed(0)} degrees beside him at ${m}`)}
 }else ok(places.blossom!.length>0,'')
}
console.warn=warn;assert.deepEqual([...wrong],[])
