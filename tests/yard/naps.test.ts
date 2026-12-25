// Lying down in the field: on the skin of the real body, down, asleep and up again, for a grown horse, for a foal
// and for a yearling. Nothing hangs in the air, nothing goes deep into the ground and no leg jumps on the way.
import assert from 'node:assert/strict'
import '../../web/home/land'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import type {Sheep} from '../../web/yard/barn/herd'
const {loose}=await import('../../web/yard/loose'),{lookOf}=await import('../../web/wardrobe'),{animal}=await import('../../web/yard/barn/herd'),{buildAt}=await import('../../web/yard/barn/newborn')
const part=(n:string)=>/Poll|Jaw|Nostril|Lid|Cerv|Neck|Nape/.test(n)?'head':/^[LR][HF]/.test(n)&&!/Blade|Hip|Upper/.test(n)?'legs':/Tail|Dock|Ear/.test(n)?'':'trunk'
for(const [name,build,more,flat] of [['grown',undefined,{},[5,12]],['foal',buildAt(9),{dam:2},undefined],['yearling',buildAt(60),{},undefined]] as const){
 const h=loose(await mare(true),{look:{...lookOf(0).horse,mane:'long',bonnet:'none',marks:'none'} as never,who:{seed:3,lively:.5},low:true,...(build?{build}:{})}),mesh=h.horse,{position:p,skinIndex:I,skinWeight:W}=mesh.geometry.attributes,v=new Vector3()
 // The light body keeps a few points that no triangle uses, and they lie at nought.
 const drawn=new Set(mesh.geometry.index!.array)
 const of=Array.from({length:p.count},(_,i)=>{if(!drawn.has(i))return '';let b=0,w=-1;for(let k=0;k<4;k++)if(W.getComponent(i,k)>w){w=W.getComponent(i,k);b=I.getComponent(i,k)}return part(mesh.skeleton.bones[b].name)}),marks=of.flatMap((k,i)=>k&&i%41===0?[i]:[])
 const herd:Sheep[]=[],around={ground:()=>0,near:()=>9,box:{x0:-30,x1:30,z0:-30,z1:30},trough:new Vector3(-20,.8,20),wind:0,gate:20,still:false,wet:0,cold:0,others:()=>herd,say(){},hears(){},print(){}}
 const a=animal({id:1,look:{},who:{seed:3,lively:.5},trust:.9,...(build?{build}:{}),...more} as never,h,{x:0,z:0,heading:0,doing:'graze'},around);herd.push(a);for(let i=0;i<200;i++)a.tick(1/60)
 a.s.nap={long:17,...(flat?{flat}:{})};a.go('rest');let was:Vector3[]|undefined,fast=0,when='',most=-9,slept=false;const low:Record<string,number>={}
 for(let i=0;i<60*40&&a.s.doing==='rest';i++){
  a.tick(1/60);h.root.updateMatrixWorld(true);mesh.skeleton.update();if(a.s.shake<2.2)break
  const at=(j:number)=>mesh.applyBoneTransform(j,v.fromBufferAttribute(p as never,j)).applyMatrix4(mesh.matrixWorld),now=marks.map(j=>at(j).clone())
  if(was)now.forEach((q,j)=>{const d=q.distanceTo(was![j])*60;if(d>fast){fast=d;when=of[marks[j]]+' after '+a.s.t.toFixed(2)+' s'}});was=now
  if(i%12===0){const m:Record<string,number>={};for(let j=0;j<p.count;j+=5)if(of[j]&&!(m[of[j]]<=at(j).y))m[of[j]]=v.y;for(const k in m)low[k]=Math.min(low[k]??9,m[k]);if(a.s.down>.999&&(!flat||a.s.t<8||a.s.t>19.5))most=Math.max(most,m.trunk);if((h.state as {shut?:number}|undefined)&&a.s.down>.999)slept=true}
 }
 assert(slept,name+' did not lie down');assert(a.s.t>17+4&&a.s.down<.05,name+' is not up again');assert(fast<10,`${name}: ${fast.toFixed(1)} m/s, ${when}`)
 assert(most<.09,`${name} hangs ${(100*most).toFixed(0)} cm over the grass`);for(const [k,d] of [['trunk',.07],['legs',.13],['head',.05]] as const)assert(low[k]>-d,`${name}: ${k} ${(-100*low[k]).toFixed(0)} cm in the ground`)
 console.log(`${name}: lies ${(100*most).toFixed(0)} cm over the ground at most, trunk ${(100*low.trunk).toFixed(0)}, legs ${(100*low.legs).toFixed(0)}, head ${(100*low.head).toFixed(0)} at the lowest, no part faster than ${fast.toFixed(1)} m/s`)
}
process.exit()
