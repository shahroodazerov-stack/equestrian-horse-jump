// No pose jumps into the next. Coat, breeches, boots, gloves and helmet over a stretch of a real ride with its leg aids,
// its fences and its mistakes: how much the speed of each piece changes from one tick to the next. Somebody who moves
// does it by a centimetre, a landing by two. A leg that was let go of all at once stood at four.
//   npx tsx tests/people/leaps.test.ts      SHOW=1 prints the worst, SKILL= SEED= WHO= FROM= TO= another ride
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,type RideEvent} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {sampleGround} from '../../tools/riding/sample'
// What a mistake does to horse and rider comes to the pose here, and it asks the page for the game.
;(document as unknown as {getElementById?:unknown}).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const {SKILL,SEED,WHO,FROM,TO,SHOW}=process.env,low=await mare(true),course=visit(coursesAt(5)[0],5,0,stops[5].sand),version=newest(course.mode)
type Stretch={skill:keyof typeof skills,seed:string,who:number,from:number,to:number}
// Marcus is late at two fences in a row and throws an arm up. Luana jumps again .57 s after a landing.
const rides:Stretch[]=SKILL?[{skill:SKILL as keyof typeof skills,seed:SEED??'1',who:+(WHO??0),from:+(FROM??0),to:+(TO??5000)}]:[{skill:'good',seed:'1',who:1,from:1850,to:3500},{skill:'keyboard',seed:'3',who:4,from:2100,to:3400}]
const wrong:string[]=[]
for(const {skill,seed,who,from,to} of rides){
 await loadRider(who);const help=packAssists(skills[skill].help),run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,help,0,3,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:sampleGround(course)}),man=new Rider(course,skills[skill],seed)
 const actor=pair(low,0,course.mode,true,course,false,{...lookOf(0),who}),events:RideEvent[]=[];(actor.way as {ride?:unknown}).ride={events,c:course,version}
 let suit!:SkinnedMesh;actor.person.root.traverse(o=>{if(o.name==='Rider suit')suit=o as SkinnedMesh})
 // Sixteen places of every piece that hangs on one joint more than on any other.
 const {skinIndex:J,skinWeight:W}=suit.geometry.attributes,by=new Map<number,number[]>();for(let i=0;i<J.count;i++){let m=0;for(let k=1;k<4;k++)if(W.getComponent(i,k)>W.getComponent(i,m))m=k;const b=J.getComponent(i,m);if(!by.has(b))by.set(b,[]);by.get(b)!.push(i)}
 const picked=[...by].flatMap(([b,v])=>Array.from({length:Math.min(16,v.length)},(_,k,n=Math.min(16,v.length))=>({i:v[Math.floor((k+.5)/n*v.length)],bone:suit.skeleton.bones[b].name})))
 const worst=new Map<string,{much:number,tick:number}>();let one:Vector3[]|undefined,two:Vector3[]|undefined
 while(!run.finished&&run.s[0]<to){
  run.step(man.ride(run.s),e=>events.push({...e}));const s=run.s;if(s[0]<from)continue
  actor.pose(s,s[0]/120,0,run.sinceTouchdown(),false,run.prepared,run.leanAt(s),run.lookAt(s),version,run.shoesAt(s));actor.root.updateMatrixWorld(true);suit.skeleton.update()
  const now=picked.map(q=>suit.getVertexPosition(q.i,new Vector3()))
  if(one&&two)now.forEach((v,k)=>{const {bone}=picked[k],much=v.clone().addScaledVector(one![k],-2).add(two![k]).length()*1000;if(much>(worst.get(bone)?.much??0))worst.set(bone,{much,tick:s[0]})})
  two=one;one=now
 }
 const list=[...worst].sort((a,b)=>b[1].much-a[1].much);assert(list.length>20,'There is nobody to look at')
 if(SHOW)console.log(skill,seed,who,list.slice(0,12).map(([b,q])=>`${b} ${q.much.toFixed(1)} at ${q.tick}`).join(', '))
 for(const [bone,{much,tick}] of list)if(much>26)wrong.push(`${['Elena','Marcus','Marta','Halvard','Luana','Valentin'][who]}: ${bone} jumps by ${much.toFixed(1)} mm at ${tick}`)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('No piece of the rider jumps from one picture to the next')
