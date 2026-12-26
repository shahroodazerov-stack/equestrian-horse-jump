// A flat ear lies along the crest whether the nose is up or in, half back it still stands, and it does not
// sink into the neck. The nostril goes with the breath, one to a stride.
import '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {carried,folded,lay,upright} from '../../web/horse/ears'
import {builds} from '../../web/horse/build'
import {living,still} from '../../web/horse/face-life'
import {breathing} from '../../web/coat'
import {fit} from '../../web/fit'
import {calm,blank} from '../../web/horse/reactions'
import {mare} from '../rig-canvas'

const model=await mare(false),mesh=model.getObjectByName('Thalia') as T.SkinnedMesh,g=mesh.geometry,p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight
const bone=(n:string)=>mesh.skeleton.bones.findIndex(b=>b.name===n),of=(i:number,b:number)=>[0,1,2,3].reduce((s,k)=>s+(j.getComponent(i,k)===b?w.getComponent(i,k):0),0)
assert.equal(bone('REar'),bone('LEar')+1,'the shader counts on it')
const poll=[1.08,1.969],root=new T.Vector3(fit.ear[0],fit.ear[1],Math.abs(fit.ear[2])),shell:T.Vector3[]=[],neck:T.Vector3[]=[]
for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i);if(of(i,bone('REar'))>.95)shell.push(v.sub(root));else if(v.z>0&&v.y>1.85&&v.x>.85&&v.x<1.12&&of(i,bone('REar'))<.02)neck.push(v)}
assert.ok(shell.length>300&&neck.length>300)
const tip=shell.reduce((a,b)=>a.length()>b.length()?a:b),deg=180/Math.PI
// Where a point of the right ear lies against the neck: folded, then carried by the head.
const at=(v:T.Vector3,e:number,head:number)=>{
 const now=upright();lay(now,1,e,head);const q=new T.Vector3(...folded(now,1,[v.x,v.y,v.z])).add(root),x=q.x-poll[0],y=q.y-poll[1]
 return q.set(poll[0]+Math.cos(head)*x-Math.sin(head)*y,poll[1]+Math.sin(head)*x+Math.cos(head)*y,q.z)
}
const middle=(e:number,head:number,far:boolean)=>{const s=shell.filter(v=>far?v.length()>.13:v.length()<.075&&v.length()>.055);return s.reduce((a,v)=>a.add(at(v,e,head)),new T.Vector3()).divideScalar(s.length)}
for(const head of [-.38,-.25,-.15,0,.15,.3]){
 const way=middle(-1,head,true).sub(middle(-1,head,false)),up=Math.atan2(way.y,-way.x)*deg
 assert.ok(way.x<-.05&&up>-24&&up<30,`flat with the head at ${head}: the ear points ${up.toFixed()} degrees up`)
 let sunk=0,all=0
 for(const v of shell)if(v.length()>.07){const q=at(v,-1,head);let top=0;for(const n of neck)if(Math.abs(n.x-q.x)<.012&&Math.abs(n.z-q.z)<.010)top=Math.max(top,n.y);if(top){all++;if(q.y<top-.006)sunk++}}
 assert.ok(sunk<=.25*all,`with the head at ${head} ${sunk} of ${all} points of the ear are in the neck`)
 // Listening to his rider he has turned it and not laid it down.
 const half=middle(-.45,head,true).sub(middle(-.45,head,false));assert.ok(Math.atan2(half.y,-half.x)*deg-head*deg>35,`half back at ${head}`)
}
// Every horse carries them his own way: Mistral hangs them out, Orion has them up, Vesper keeps one behind her. Laid flat they are alike.
{const of_=(n:number,e:number,k=1)=>{const now=carried(upright(),fit.ear,builds[n]);lay(now,k,e,0);return new T.Vector3(...folded(now,k,[tip.x,tip.y,k?tip.z:-tip.z]))},plain=at(tip,0,0).sub(root)
 // Whoever sits on her looks into a wide V (slice 22): the sculpture held the tips a hand apart, films from a helmet show them nearly two breadths of the neck apart.
 // Five centimetres on each side while he is calm (slice 23), so the one who hangs them out has less far to go; over a fence they come together.
 const out=of_(0,0).z-plain.z,pair=of_(0,0,0);assert.ok(out>.034&&out<.058&&of_(4,0).z>of_(0,0).z+.008&&of_(1,0).z<of_(0,0).z-.008,`out ${out}, ${of_(4,0).z-of_(0,0).z}, ${of_(1,0).z-of_(0,0).z}`);assert.ok(Math.hypot(pair.x-of_(0,0).x,-pair.z-of_(0,0).z)>.004,'two ears like twins');assert.ok(of_(0,1).z<of_(0,0).z-.014,'pricked they stay apart');const l=of_(5,0,0),r=of_(5,0);assert.ok(l.x<r.x-.012,'she listens with neither');for(const n of [1,2,3,4,5])assert.ok(of_(n,-1).distanceTo(of_(0,-1))<1e-3)}
// One ear alone is at the rider: it stands, however far it has gone back, and leans by 34 degrees. By 22 one could not
// tell it from a pricked ear from in front.
{const now=upright();lay(now,1,-1,0,.2);assert.ok(now[7]===0&&now[4]>.55&&now[4]<.62);lay(now,1,-1,0,-.95);assert.ok(now[7]>.9)}
// Nothing moves that is not asked to, and there is no jump on the way.
{const now=upright();lay(now,1,.8,.2);assert.ok(at(tip,.8,0).distanceTo(tip.clone().add(root))<1e-3)}
for(const head of [-.4,0,.3])for(let e=0;e>-1;e-=.02)assert.ok(at(tip,e,head).distanceTo(at(tip,e-.02,head))<.030,`the tip jumps at ${e.toFixed(2)}`)

const face=(phase:number,more:Partial<Parameters<typeof living>[3]>={})=>living(still(),20,1,{breath:breathing(20,phase,6),speed:6,blown:.3,chew:0,mood:calm,air:0,...more}).x
const stride=Array.from({length:40},(_,i)=>face(i/40)),peaks=stride.filter((v,i)=>v>stride[(i+39)%40]&&v>=stride[(i+1)%40]).length
assert.equal(peaks,1,'one breath to a stride');assert.ok(Math.max(...stride)-Math.min(...stride)>.3)
assert.ok(face(.2,{speed:0,breath:0,blown:1})>face(.2,{speed:0,breath:0,blown:0})+.3,'wide after the finish')
{const m=blank();m.puff=1;const v=living(still(),20.01,1,{breath:0,speed:0,blown:0,chew:0,mood:m,air:0});assert.ok(Math.abs(v.y)>0)}
console.log('ears and nostrils ok')
