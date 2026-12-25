// The cup changes hands. No foot slides, nobody walks through the table, the horse or somebody else, the hands of the
// president are where the cup is as long as it is his, it never jumps, and nobody claps into the hymn.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {known} from '../../web/people/cast-body'
import {unpackCast} from '../../web/people/cast-pack'
import {givers} from '../../web/people/givers'
import {handing,meet} from '../../web/people/handing'
import {ear,given} from '../../web/people/ride-moments'
import {given as shot,hymn,lifts} from '../../web/show/honour/cuts'
import {stands} from '../../web/horse/life'
import {plain} from '../../web/horse/style-table'

const raw=readFileSync('public/crowd/givers.bin');for(const p of await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer))known(p)
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{hypot,max,abs}=Math,poll=new T.Bone();poll.name='Poll'
const horse={skeleton:new T.Skeleton([poll]),updateWorldMatrix(){}} as unknown as T.SkinnedMesh,ribbon=new T.Object3D();poll.add(ribbon)
const world=new T.Group(),g=givers(world,{actor:{horse,way:{mood:{}} as never},rosette:ribbon,times:{you:4.9,next:7.7,end:13},place:1}),h={x:3,z:-7,turn:.8}
const c=handing(world,g,h),eye=V(5,1.6,-3),saddle=V(-.02,2.42,0),frame=new T.Matrix4().makeRotationY(h.turn).setPosition(h.x,0,h.z),back=frame.clone().invert(),head=saddle.clone().applyMatrix4(frame)
const [lady,his,boy]=g.people,lifting=shot.long+hymn.reduce((t,q)=>t+q.long,0)+lifts
let was:T.Vector3|undefined,feet:{x:number,z:number,up:number,held:number}[][]=[],slide=0,fast=0,short=0,step=0
for(let t=0;t<lifting+3;t+=1/60){
 c.pose(t,eye,head)
 const now=g.people.map(q=>[...q.feet]);now.forEach((two,k)=>two.forEach((f,j)=>{const a=feet[k]?.[j];if(a&&a.up===0&&f.up===0&&a.held>0&&f.held>0)slide=max(slide,hypot(a.x-f.x,a.z-f.z))}));feet=now
 for(const q of g.people)step=max(step,hypot(q.feet[0].x-q.feet[1].x,q.feet[0].z-q.feet[1].z))
 // The saddle is .33 wide to each side, and he stands at the knee: nearer than that he is in the horse.
 for(const q of g.people)assert(abs(q.root.z)>.62||q.root.x>2,`${t.toFixed(2)}: ${q.who} stands in the horse, ${q.root.x.toFixed(2)} ${q.root.z.toFixed(2)}`)
 for(const [a,b] of [[lady,his],[lady,boy],[his,boy]])assert(hypot(a.root.x-b.root.x,a.root.z-b.root.z)>.42,`${t.toFixed(2)}: ${a.who} and ${b.who} are in each other`)
 if(t<given.let-.1){
  const p=V().setFromMatrixPosition(c.cup.at);if(was)fast=max(fast,p.distanceTo(was)*60);was=p
  assert.equal(c.cup.his,1);if(t>.3)short=max(short,...his.short)
 }else if(t>given.let+.2)assert.equal(c.cup.his,0)
}
console.log(`a foot that carries moves ${(1000*slide).toFixed(2)} mm, the longest step ${step.toFixed(2)} m, the cup goes at most ${fast.toFixed(2)} m/s, his arms are short of it by ${(100*short).toFixed(1)} cm`)
assert(slide<1e-6);assert(step<.85);assert(fast<2.4);assert(short<.03)
// Where both have it the two ears are as far apart as the ears of the cup, at the place where the rider reaches.
c.pose(given.meet+.35,eye,head);const [a,b]=c.ears.map(q=>q.clone().applyMatrix4(back));assert(abs(a.distanceTo(b)-2*ear)<1e-4);assert(a.clone().add(b).multiplyScalar(.5).distanceTo(V(meet.at[0],meet.at[1]+.196,meet.at[2]))<.03)
// Hidden, shown, and gone: nothing of it stays in the ring.
const n=world.children.length;c.drop();assert.equal(world.children.length,n-1);g.drop()

// The horse whom it comes to turns his head to it, to the left if it is there, and both ears go. He is another one than
// the horse beside him, and a thrilled one does more with his feet than he would at home.
const at=(row?:Parameters<typeof stands>[1]['row'],seed=5)=>stands(20,{seed,ease:0,manner:plain,row}),none=at(),left=at({thrill:0,rung:1e3,to:.8,keen:1}),right=at({thrill:0,rung:1e3,to:-.8,keen:1})
assert(left.bend>.15&&right.bend<-.15);assert(left.ears[0]>.85&&right.ears[1]>.85);assert.deepEqual(at({thrill:0,rung:1e3}),none)
const busy=(thrill:number,seed:number)=>{let n=0;for(let t=5;t<65;t+=.1)if(max(...stands(t,{seed,ease:0,manner:{...plain,fret:.2},row:{thrill,rung:1e3}}).picks)>.25)n++;return n}
let more=0,less=0;for(const s of [3,17,256,3194,8998]){more+=busy(.24,s);less+=busy(0,s)}
console.log('of five minutes a foot is up for',(more/10).toFixed(0),'s, without the day',(less/10).toFixed(0));assert(more>1.4*less&&more>60)
