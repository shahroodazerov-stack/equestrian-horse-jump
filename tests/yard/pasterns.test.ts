// The feet of a foal. The ride gave every horse a joint more in each leg, and the yard, which draws a horse in to the
// measures of his age joint by joint, did not know it: the newborn stood on skis.
import assert from 'node:assert/strict'
import * as T from 'three'
import {landmarks} from '../../web/anatomy'
import {CHEST,limber} from '../../web/horse/rig-bend'
import {foalish,pasterns,young} from '../../web/yard/pasterns'
import {shaping} from '../../web/yard/loose'
import {buildAt} from '../../web/yard/barn/newborn'

const names=['Spine','Loin','Pelvis',...['LH','LF','RH','RF'].flatMap((l,i)=>['Lower',i%2?'Carpus':'Hock','Cannon','Fetlock','Foot'].map(k=>l+k))]
const parent=new T.Object3D(),bones=names.map(name=>{const b=new T.Bone();b.name=name;b.matrixAutoUpdate=false;parent.add(b);return b}),all=limber(new T.Skeleton(bones)).bones,at=new Map(all.map(b=>[b.name,b]))
// What the ride adds has to be known here. A new joint in rig-bend.ts needs a line in loose.ts or in pasterns.ts.
assert.deepEqual(all.map(b=>b.name).filter(n=>!names.includes(n)).sort(),[CHEST,'LFPastern','LHPastern','RFPastern','RHPastern'].sort(),'the ride has a joint that the yard does not place')
let most=0
for(const w of [0,2,7,26,60,300]){
 const s=shaping(buildAt(w)),thick=Math.cbrt(Math.abs(s.trunk.determinant()))
 for(const [i,l] of ['LH','LF','RH','RF'].entries())at.get(l+'Foot')!.matrix.copy(s.legs[i].all[7]).premultiply(new T.Matrix4().makeTranslation(.3,.1,0))
 pasterns(at.get('Spine')!,thick)
 for(const [i,l] of ['LH','LF','RH','RF'].entries()){
  const D=landmarks(i)[4],where=(name:string,y:number)=>new T.Vector3(D.x-.03,y,D.z).applyMatrix4(at.get(l+name)!.matrix)
  const gap=where('Pastern',.07).distanceTo(where('Foot',.07));most=Math.max(most,gap)
  assert(gap<.016,`${l} at ${w} weeks: the pastern stands ${(gap*100).toFixed(1)} cm beside its hoof`)
 }
}
assert.equal(foalish(1),0);assert.equal(foalish(.58),1)
// A hoof keeps its sole on the ground, and is steeper and smaller than that of a grown horse.
for(const i of [0,1,2,3]){const D=landmarks(i)[4],y=young(i,1),sole=new T.Vector3(D.x,0,D.z).applyMatrix4(y.foot),toe=new T.Vector3(D.x+.07,0,D.z).applyMatrix4(y.foot),up=new T.Vector3(D.x+.03,.07,D.z).applyMatrix4(y.foot)
 assert(Math.abs(sole.y)<1e-9&&Math.abs(toe.y)<1e-9);assert(Math.atan2(up.y,toe.x-up.x)>1.12,`the wall stands at ${(Math.atan2(up.y,toe.x-up.x)*57.3).toFixed(0)} degrees`)}
console.log(`pasterns: at most ${(most*100).toFixed(1)} cm between pastern and hoof`)
