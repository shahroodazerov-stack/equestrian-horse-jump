// The farewell from its first second to its last for a view that only takes notes. The rider
// stands on the ground, no foot slides, the hands reach what they hold, the rug is whole in
// the end, the gate shuts behind them, and afterwards everything is as it was before.
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {plant} from '../show/planted'
import {blank} from '../../web/horse/reactions'
import {Stage} from '../../web/career/last/stage'
import type {Body} from '../../web/people/ride-fall'
const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
const frame={thigh:.43,shin:.42,upper:.28,fore:.25,hip:.09,shoulder:new T.Vector3(-.02,.46,.17),nape:new T.Vector3(-.01,.56,0),face:new T.Vector3(0,.66,0)}
// A barrel with a skin on two bones is horse enough for a rug and a saddle.
function skinned(at:number[],tri:number[]){
 const g=new T.BufferGeometry(),n=at.length/3;g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Array(n*4).fill(0),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:n*4},(_,i)=>i%4?0:1),4));g.setIndex(tri)
 return new T.SkinnedMesh(g,new T.MeshStandardMaterial())
}
function horse(){
 const at:number[]=[];for(let x=-1;x<.8;x+=.02)for(let a=0;a<48;a++)at.push(x,1.28+.36*Math.cos(a/24*Math.PI),.30*Math.sin(a/24*Math.PI))
 const root=new T.Object3D(),body=skinned(at,[0,1,2]),bones=[new T.Bone(),new T.Bone()],skeleton=new T.Skeleton(bones),tack=new T.Object3D(),saddle=new T.Object3D(),head=new T.Object3D()
 // One triangle of the saddle, one of the girth and one of the bridle.
 const worn=skinned([0,1.6,.1,.1,1.6,.1,0,1.7,.1, .1,1.0,.2,.2,1.0,.2,.1,.9,.2, 1.3,1.8,.1,1.4,1.8,.1,1.3,1.7,.1],[0,1,2,3,4,5,6,7,8]);worn.name='Leather work'
 body.bind(skeleton,new T.Matrix4());worn.bind(skeleton,new T.Matrix4());tack.name='Tack';tack.add(worn);root.add(...bones,body,tack,saddle);head.matrixAutoUpdate=false
 return {root,horse:body,saddle,head,worn,way:{mood:blank()} as {mood:ReturnType<typeof blank>,follow?:(s:Float32Array,r:number,t:number)=>void,afoot?:(f:unknown,t:number)=>{body:Body,reins:T.Vector3[]}}}
}
const rate=1/30;let pictures=0,most=0,flatly=0
for(const i of [1,4,7,8,13,20]){
 const c=visit(coursesAt(i)[2%coursesAt(i).length],i,0,stops[i].sand);if(c.mode!==0&&c.mode!==3)continue
 plant(c);const actor=horse(),scene=new T.Scene(),paper=new T.Object3D(),whole=actor.worn.geometry;paper.name='Paper';scene.add(actor.root,paper);const things=scene.children.length,parts=actor.root.children.length
 let feet:{p:T.Vector3,down:boolean}[]=[],slide=0,sees:number[]=[],gate=0,folded=0
 const view={scene,actor,reset(){feet=[]},lend(){},draw(s:Float32Array,_d:number,clock:number,...rest:unknown[]){
  actor.way.mood=blank();actor.way.follow?.(s,21,clock);actor.root.position.set(s[1],s[33],-s[2]);actor.root.rotation.y=Math.PI/2-s[3];ok.equal(paper.layers.mask,0,'Nobody throws paper')
  sees.push(rest[6] as number);const q=actor.way.afoot?.(frame,clock);if(!q)return
  for(const [k,l] of Object.entries(q.body))for(const v of Array.isArray(l)?l:[l])for(const n of v.toArray())ok.ok(Number.isFinite(n),`${stops[i].city} ${stage.shot} ${stage.at.toFixed(1)}: ${k}`)
  for(const j of [0,1]){
   const p=q.body.ankles[j],was=feet[j];ok.ok(p.y>.05&&p.y<.40,`foot ${p.y.toFixed(2)} in ${stage.shot}`)
   // Flat on the ground, not rolling over heel or toes: there the ankle has to travel.
   const down=p.y<.0835;if(was?.down&&down&&stage.shot==='walk')flatly++;if(was?.down&&down)slide=Math.max(slide,Math.hypot(p.x-was.p.x,p.z-was.p.z)/rate);feet[j]={p:p.clone(),down}
   ok.ok(q.body.wrists[j].distanceTo(q.body.shoulders[j])<(frame.upper+frame.fore)*1.001)
  }
  ok.ok(q.body.head.y>1.2&&q.body.head.y<1.9)
 }}
 const stage=new Stage(view as never,c,{wasm,horse:0,version:21},{name:'Paperboat',place:stops[i].city,years:'31 shows'},i),rug=actor.root.getObjectByName('Winner rug') as T.SkinnedMesh;ok.ok(rug,'It has a rug')
 const flat=(rug.geometry.getAttribute('position').array as Float32Array).slice()
 while(stage.at<stage.seconds-1e-6){
  stage.draw(rate,{calm:false,depth:1,aspect:16/9});pictures++;const now=rug.geometry.getAttribute('position').array as Float32Array
  if(stage.shot==='rug'&&!folded){folded=now.reduce((n,v,k)=>Math.max(n,Math.abs(v-flat[k])),0);ok.ok(rug.visible)}
  if(stage.shot==='walk')ok.ok(now.every((v,k)=>Math.abs(v-flat[k])<1e-6),'The rug lies as it was cut')
  if(stage.shot==='alone')ok.ok(!rug.visible&&!actor.way.afoot);if(stage.shot==='gate')gate=stage.gate
  if(stage.shot==='saddle')ok.equal(actor.worn.geometry.index!.count,3,'Only the bridle stays on')
  stage.step(rate)
 }
 ok.ok(folded>.3,'It was folded first');ok.ok(gate<.01,'The gate is shut');ok.ok(slide<.12,`${stops[i].city}: a foot slides ${slide.toFixed(2)} m a second`);ok.ok(sees.some(v=>v===Infinity)&&sees.at(-1)!<10,'They get up and stay on their feet')
 most=Math.max(most,slide);stage.end();ok.equal(actor.way.afoot,undefined);ok.equal(actor.way.follow,undefined);ok.equal(actor.worn.geometry,whole,'The saddle is on again');ok.equal(scene.children.length,things);ok.equal(actor.root.children.length,parts);ok.equal(paper.layers.mask,1)
}
ok.ok(flatly>100,'Feet were on the ground while he walked: '+flatly)
console.log('farewell on the stage: '+pictures+' pictures, a foot on the ground moves '+most.toFixed(3)+' m a second at most')
