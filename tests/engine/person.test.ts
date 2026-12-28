// The heavy body of engine/fall/person.h by itself, without muscles that help it up: thrown from the height of a saddle in
// many ways it hangs together, gains nothing from the ground, comes to rest and does the same again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Quaternion,Vector3} from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {Bend,heavy,Part,parts,size} from '../../web/engine/person'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),about=(x:number,y:number,z:number,a:number)=>new Quaternion().setFromAxisAngle(V(x,y,z).normalize(),a)
const b={thigh:.44,shin:.43,upper:.29,fore:.26,hip:.09,shoulder:V(0,.47,.185),nape:V(-.01,.55,0),weight:72}
// Where each bone meets the next one, in both of them.
const meets:[number,number,Vector3,Vector3][]=[[Part.pelvis,Part.chest,V(0,.225,0),V(0,-.135,0)],[Part.chest,Part.head,V(b.nape.x,b.nape.y-.36,0),V(0,-.10,0)]]
for(const j of [0,1]){const o=j?1:-1;meets.push([Part.chest,Part.arm[j],V(0,b.shoulder.y-.36,b.shoulder.z*o),V(0,b.upper/2,0)],[Part.arm[j],Part.fore[j],V(0,-b.upper/2,0),V(0,b.fore/2,0)],[Part.pelvis,Part.thigh[j],V(0,0,b.hip*o),V(0,b.thigh/2,0)],[Part.thigh[j],Part.shin[j],V(0,-b.thigh/2,0),V(0,b.shin/2,0)],[Part.fore[j],Part.hand[j],V(0,-b.fore/2,0),V(0,.085,0)],[Part.shin[j],Part.foot[j],V(0,-b.shin/2,0),V(-.055,.045,0)])}
const bends=[about(0,0,1,-.2),new Quaternion(),...[0,1].flatMap(()=>[about(0,0,1,.8),about(0,0,1,.9),about(0,0,1,.9),about(0,0,1,-1.1),new Quaternion(),new Quaternion()])]
const bend=[Bend.back,Bend.neck,...[0,1].flatMap(j=>[Bend.shoulder[j],Bend.elbow[j],Bend.hip[j],Bend.knee[j],Bend.wrist[j],Bend.ankle[j]])]
let apart=0,took=0
function thrown(speed:number,lean:number,tip:number,slope:number,tone:number){
 const he=heavy(b)!,P=(i:number)=>V().fromArray(he.part,i*size),Q=(i:number)=>new Quaternion().fromArray(he.part,i*size+3),up=V(-slope,1,0).normalize()
 const put=(i:number,p:Vector3,q:Quaternion)=>he.part.set([...p.toArray(),...q.toArray(),speed,.6,1.2,0,0,0],i*size)
 put(0,V(0,1.7,0),about(1,0,0,lean).multiply(about(0,0,1,-tip)));meets.forEach(([a,c,pa,pc],k)=>{const q=Q(a).multiply(bends[k]);put(c,P(a).add(pa.clone().applyQuaternion(Q(a))).sub(pc.clone().applyQuaternion(q)),q)})
 he.on([0,0,0],up.toArray());he.begin()
 const energy=()=>{let e=0;for(let i=0;i<parts;i++){const m=he.kg[i],v=V().fromArray(he.part,i*size+7);e+=m*(v.lengthSq()/2+9.81*he.part[i*size+1])}return e}
 const from=energy(),t0=performance.now();let lowest=9,most=0
 for(let n=0;n<600;n++){
  bends.forEach((q,k)=>he.want(bend[k],q,n<90?1:tone));he.step();if(n>100)most=Math.max(most,energy())
  for(const [a,c,pa,pc] of meets)apart=Math.max(apart,P(a).add(pa.clone().applyQuaternion(Q(a))).distanceTo(P(c).add(pc.clone().applyQuaternion(Q(c)))))
  for(let i=0;i<11;i++)lowest=Math.min(lowest,P(i).dot(up));for(const i of Part.hand)assert(P(i).dot(up)>.008)
 }
 took=Math.max(took,(performance.now()-t0)/600);const what=`${speed} m/s, ${lean}, ${tip}, slope ${slope}`
 assert([...he.part].every(Number.isFinite),what);assert(most<from,`${what}: the ground gives him energy`);assert(lowest>.02,`${what}: a bone lies ${(lowest*100).toFixed(1)} cm above the ground`)
 let still=0;for(let i=0;i<parts;i++)still=Math.max(still,V().fromArray(he.part,i*size+7).length());assert(still<(slope?.6:.25),`${what}: he does not come to rest, ${still.toFixed(2)} m/s`)
 return he.part.slice()
}
for(const speed of [0,4,9])for(const lean of [-1.4,0,1.4])for(const tip of [-.8,.6,2.2])thrown(speed,lean,tip,0,.3)
thrown(5,1,1,.12,.3);thrown(5,-1,1,-.12,.3)
assert.deepEqual(thrown(6,1,.5,0,.2),thrown(6,1,.5,0,.2),'The same fall twice')
assert(apart<.03,`A joint comes ${(apart*1000).toFixed(0)} mm apart`)
console.log(`29 falls: joints at most ${(apart*1000).toFixed(1)} mm apart, ${took.toFixed(2)} ms for a tick with all this measuring`)
