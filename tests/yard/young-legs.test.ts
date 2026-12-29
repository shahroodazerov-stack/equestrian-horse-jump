// A young horse in motion: hip and shoulder stay in their joints, no bone changes its length, the leg ends in its foot, and what
// happened to a horse in twelve years is not on a foal of seven weeks.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {landmarks} from '../../web/anatomy'
import {loose} from '../../web/yard/loose'
import {buildAt} from '../../web/yard/barn/newborn'
import {gait,track,trot,walk} from '../../web/yard/barn/gait'
import {known,youth} from '../../web/horse/marks'
const {loose}=await import('../../web/yard/loose'),{lookOf}=await import('../../web/wardrobe'),{animal}=await import('../../web/yard/barn/herd'),{buildAt}=await import('../../web/yard/barn/newborn')
const V=()=>new Vector3(),legs=['LH','LF','RH','RF'],cm=(v:number)=>(100*v).toFixed(1)
for(const weeks of [1,7,30,58,104]){
 const h=loose(await mare(true),{look:{...lookOf(0).horse,mane:'long',bonnet:'none',marks:'none'} as never,who:{seed:3,lively:.5},low:true,build:buildAt(weeks)}),bone=new Map(h.skeleton.bones.map(b=>[b.name,b.matrix]))
 const at=(n:string,p:Vector3)=>p.clone().applyMatrix4(bone.get(n)!),way=track([[0,0],[12,0],[24,3]]);let hip=0,torn=0,joint=0,foot=0,n=0;const long=new Map<number,[number,number]>()
 for(const g of [gait,trot])for(const pitch of [0,.10,-.10])for(let s=1;s<1+2*g.stride;s+=g.stride/48){
  const w=walk(way,s,1,0,g);w.sway[4]+=pitch;h.pose(s,w);n++
  legs.forEach((l,i)=>{const fore=i%2===1,[H,A,B,C]=landmarks(i),upper=l+'Upper',lower=l+'Lower',cannon=l+'Cannon'
   const out=at(fore?l+'Blade':'Pelvis',H).distanceTo(at(upper,H));hip=Math.max(hip,out);if(out>.02)torn++
   joint=Math.max(joint,at(upper,A).distanceTo(at(lower,A)),at(lower,B).distanceTo(at(cannon,B)),at(upper,A).distanceTo(at(l+(fore?'Elbow':'Stifle'),A)))
   foot=Math.max(foot,at(cannon,C).distanceTo(at(l+'Pastern',C)))
   ;[at(upper,H).distanceTo(at(upper,A)),at(lower,A).distanceTo(at(lower,B)),at(cannon,B).distanceTo(at(cannon,C))].forEach((d,k)=>{const q=long.get(4*i+k)??[9,0];long.set(4*i+k,[Math.min(q[0],d),Math.max(q[1],d)])})
  })
 }
 const grows=Math.max(...[...long.values()].map(([a,b])=>b-a));console.log(weeks,'weeks: hip out by',cm(hip),'cm, over 2 cm in',(100*torn/4/n).toFixed(1)+' %, joints',cm(joint),'foot',cm(foot),'bones',cm(grows))
 assert(hip<(weeks<4?.14:weeks<20?.09:.03),`${weeks} weeks: the hip leaves its joint by ${cm(hip)} cm`);assert(torn<(weeks<4?.06:weeks<20?.03:.002)*4*n,'and hardly ever by two');assert(joint<.002,`a joint is open by ${cm(joint)} cm`);assert(foot<.015,`the leg ends ${cm(foot)} cm beside its foot`);assert(grows<.002,`a bone grows by ${cm(grows)} cm`)
 h.dispose()
}
for(const m of known){const foal=youth(m,buildAt(7).trunk[1]);assert(!foal.scars.length&&!foal.rubs.length&&!foal.nick&&!foal.rubbed);assert.deepEqual([foal.whorls,foal.socks,foal.spots],[m.whorls,m.socks,m.spots]);assert.equal(youth(m,1),m)}
