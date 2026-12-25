// Bodies are bent out of one sculpture. What the simulation and the rider count on
// must not move, and what lies on the horse must go along.
import '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {blend,breeds,buildOf,builds,displace,fitOf,moved,plainBody,shaped,standard,type Build} from '../../web/horse/build'
import {fit} from '../../web/fit'
import {recordOf} from '../../content/horse'
import {pointAt,rigPoints} from '../../web/horse/rig-points'
import {schooling} from '../../content/courses'
import {mare} from '../rig-canvas'

const far=(a:readonly number[],b:readonly number[])=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
// The horse the game began with: trunk and legs are the same objects, so the same pixels. Her head has been bent to the mean
// of living horses since slice 19, by up to two centimetres, as everybody's.
const box=new T.BoxGeometry()
assert.equal(shaped(box,standard),box);assert.ok(plainBody(builds[0]));assert.deepEqual(fitOf(standard).dock,fit.dock)
{const by=far(fitOf(standard).eye,fit.eye);assert.ok(by>.003&&by<.025,`the eye of the first horse lies ${(1e3*by).toFixed(1)} mm from that of the sculpture`)}
assert.equal(builds.length,6)
const all:[string,Readonly<Build>][]=[...Object.entries(breeds),...builds.map((b,i)=>['mount '+i,b] as [string,Readonly<Build>])]
for(let i=0;i<60;i++)all.push(['career '+i,buildOf({...recordOf({id:i,name:'x',look:i%6,sex:i%3,age:3+i%24}),health:{condition:i%5*25,soundness:100,feet:100}})])
// The same horses from the day nobody has ever ridden them to years of Grand Prix.
for(let i=0;i<60;i++){const r=recordOf({id:i,name:'x',look:i%6,sex:i%3,age:3+i%24}),strength=[0,100,83,25][i%4];all.push([`career ${i} of strength ${strength}`,buildOf({...r,training:{...r.training,strength},health:{condition:i%5*25,soundness:100,feet:100}})])}
const q=rigPoints(),model=await mare(false),skin=(model.getObjectByName('Thalia') as T.SkinnedMesh).geometry.attributes.position
for(const [name,b] of all){
 // Seat, leathers and the soles stay to the millimetre.
 for(const k of ['saddle','seat','pommel','cantle','stirrupBarL','stirrupBarR','back','foreHoofL','hindHoofR'] as const)
  assert.ok(far(moved(b,q[k].at),q[k].at)<.004,`${name}: ${k} moves by ${(1e3*far(moved(b,q[k].at),q[k].at)).toFixed(1)} mm`)
 // Where the rider's leg lies the barrel keeps its width.
 for(const [x,y] of [[.0,1.2],[.1,1.3],[.2,1.15],[-.1,1.45]])for(const side of [-1,1])assert.ok(far(moved(b,[x,y,.30*side]),[x,y,.30*side])<.006,name+': the barrel under the leg moves')
 // Left and right are the same, and nothing on the skin folds over or is squeezed flat.
 const o=[0,0,0],r=[0,0,0],e=.002
 for(let i=0;i<skin.count;i+=37){
  const x=skin.getX(i),y=skin.getY(i),z=skin.getZ(i)
  displace(b,x,y,z,o);displace(b,x,y,-z,r);assert.ok(Math.abs(o[0]-r[0])+Math.abs(o[1]-r[1])+Math.abs(o[2]+r[2])<1e-12)
  assert.ok(far(o,[x,y,z])<.17,`${name} moves ${x.toFixed(2)} ${y.toFixed(2)} by ${far(o,[x,y,z]).toFixed(3)}`)
  const J=[[x+e,y,z],[x,y+e,z],[x,y,z+e]].map(p=>{const v=[0,0,0];displace(b,p[0],p[1],p[2],v);return v.map((c,k)=>(c-o[k])/e)})
  const det=new T.Matrix3().set(...J.flat() as [number,number,number,number,number,number,number,number,number]).determinant()
  assert.ok(det>.25&&det<2.6,`${name} folds at ${x.toFixed(2)} ${y.toFixed(2)} ${z}: ${det.toFixed(2)}`)
 }
}
// The three frames differ where a horse person looks.
const at=(b:Readonly<Build>,x:number,y:number,z=0)=>moved(b,[x,y,z]),{thoroughbred:light,pony:cob}=breeds
assert.ok(at(light,-.38,.98)[1]-at(cob,-.38,.98)[1]>.09,'flank');assert.ok(at(light,1.08,2.08)[0]-at(cob,1.08,2.08)[0]>.07,'length of the neck')
assert.ok(at(cob,-.72,1.2,.3)[2]-at(light,-.72,1.2,.3)[2]>.05,'width of the quarters')
assert.deepEqual(blend(standard,cob,1),{...cob})
// Six coats on six heads: whoever knows them tells any two apart by at least two of these, without the colour.
const [ex,ey,ez]=fit.eye as [number,number,number],lidAt=[ex+.0065,ey+.0149,ez-.0215] as const // on the edge of the upper lid
const tip=(b:Readonly<Build>)=>far(at(b,1.262,2.147,-.131),fitOf(b).ear)
const traits=(b:Readonly<Build>)=>{const f=fitOf(b);return {
 nose:far(f.nostril,f.eye)/.340,ears:tip(b)/.148,eye:f.globe/fit.globe,forehead:Math.abs(f.eye[2])/Math.abs(ez),muzzle:at(b,1.41,1.50,.05)[2]/.05,
 cheek:far(at(b,1.10,1.665),at(b,1.30,1.86))/.279,bridge:1+4*(at(b,1.355,1.735)[0]-(at(b,1.27,1.93)[0]+at(b,1.445,1.56)[0])/2)-4*(1.355-(1.27+1.445)/2),set:Math.abs(f.ear[2])/Math.abs(fit.ear[2])}}
const heads=builds.map(traits)
for(let i=0;i<6;i++)for(let j=0;j<i;j++){const own=(Object.keys(heads[0]) as (keyof typeof heads[0])[]).filter(k=>Math.abs(heads[i][k]-heads[j][k])>.055);assert.ok(own.length>1,`the heads of ${j} and ${i} differ only in ${own.join()||'nothing'}`)}
// The lids lie on the globe of every one of them, or there is a slit beside the eye or skin before it.
for(const [name,b] of all){const f=fitOf(b),was=far(lidAt,fit.eye)/fit.globe,is=far(moved(b,lidAt),f.eye)/f.globe;assert.ok(Math.abs(is/was-1)<.02,`${name}: the lid stands at ${is.toFixed(3)} of the globe and not at ${was.toFixed(3)}`)}
// The same horse is always the same, and two of one shape are not.
const rec=(id:number,age=8)=>recordOf({id,name:'x',look:1,sex:1,age})
assert.deepEqual(buildOf(rec(4)),buildOf(rec(4)));assert.notDeepEqual(buildOf(rec(4)),buildOf(rec(5)))
assert.ok(buildOf(rec(4,24)).age>.9&&buildOf(rec(4,9)).age===0)
// Half a year of work is seen on the neck before the withers, on loin, croup and buttock, and on no horse that has no record.
for(const b of [...Object.values(breeds),...builds])assert.equal(b.work,0)
const after=(strength:number,p:readonly number[])=>{const r=rec(4);return at(buildOf({...r,training:{...r.training,strength}}),p[0],p[1],p[2])}
for(const [where,p,least] of [['loin',[-.44,1.62,0],.016],['croup',[-.64,1.60,.06],.010],['quarters',[-.66,1.22,.28],.012],['buttock',[-.90,1.26,.12],.012],['neck',[.72,1.72,.05],.006]] as const)
 assert.ok(far(after(66,p),after(32,p))>least,`${where}: ${(1e3*far(after(66,p),after(32,p))).toFixed(1)} mm`)
// On a whole pair: one copy of a geometry for each body, points and eyes go along.
const {pair}=await import('../../web/pair')
const [plain,one,two]=[0,4,4].map(i=>pair(model,i,0,true,schooling))
assert.ok(plain.horse.geometry.attributes.rest,'the first horse has her own head');assert.equal(one.horse.geometry,two.horse.geometry);assert.notEqual(one.horse.geometry,plain.horse.geometry)
assert.equal(one.horse.geometry.attributes.skinWeight,plain.horse.geometry.attributes.skinWeight)
for(const o of [plain,one])o.root.updateMatrixWorld(true)
const nose=[plain,one].map(o=>pointAt(o.horse.skeleton,'nose')),seat=[plain,one].map(o=>pointAt(o.horse.skeleton,'seat'))
assert.ok(nose[0].distanceTo(nose[1])>.01&&seat[0].distanceTo(seat[1])<1e-6)
console.log('Bodies hold saddle and soles, never fold, and carry points and tack along.')
