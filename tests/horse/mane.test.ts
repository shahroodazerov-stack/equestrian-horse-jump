// A loose mane hangs from the crest, keeps its length, never goes into the neck and
// looks the same after a seek however the ride got there.
import '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {pair} from '../../web/pair'
import {schooling} from '../../content/courses'
import {lookOf} from '../../web/wardrobe'
import {maneStrands} from '../../web/horse/mane-strands'

const dye=new T.Color(.1,.1,.1),dyes={at:():[T.Color,T.Color]=>[dye,dye]},root=new T.Group()
for(const mount of [2,4]){
 const {horse}=pair(await mare(false),mount,0,false,schooling),bones=horse.skeleton.bones,neck=bones.filter(b=>/^(Neck|Nape|Poll)$/.test(b.name))
 const rest=neck.map(b=>b.matrix.clone())
 for(const style of ['pulled','long'] as const){
  const m=maneStrands(root,horse,style,true,dyes),{rows,n,crest,step,room}=m.rest
  // The neck goes up and down as at the canter.
  const pose=(t:number)=>neck.forEach((b,i)=>b.matrix.copy(rest[i]).premultiply(new T.Matrix4().makeTranslation(.575,1.46,0).multiply(new T.Matrix4().makeRotationZ(.10*Math.sin(t*11.9))).multiply(new T.Matrix4().makeTranslation(-.575,-1.46,0))))
  const check=(when:string)=>{
   let deep=0,out=0
   for(let i=0;i<rows;i++)for(let j=1;j<=n;j++){
    const k=3*(i*(n+1)+j),l=k-3,p=m.points,d=Math.hypot(p[k]-p[l],p[k+1]-p[l+1],p[k+2]-p[l+2])
    assert.ok(Math.abs(d/step[i]-1)<.02,`${style} lock ${i} is ${(100*d/step[i]).toFixed()} % of its length ${when}`)
    // Against the nearest skin that is known.
    let near=9,h=0;const top=m.skin[3*i*(n+1)+2]-m.rest.skin[3*i*(n+1)+2],over=(v:number)=>v<top?2*top-v:v,z=over(p[k+2])  // the other side is this one in a mirror
    for(let q=0;q<crest*(n+1);q++){const e=Math.hypot(p[k]-m.skin[3*q],p[k+1]-m.skin[3*q+1],z-over(m.skin[3*q+2]));if(e<near){near=e;h=(p[k]-m.skin[3*q])*m.out[3*q]+(p[k+1]-m.skin[3*q+1])*m.out[3*q+1]+(z-over(m.skin[3*q+2]))*m.out[3*q+2]*(m.skin[3*q+2]<top?-1:1)}}
    if(i<crest&&near<.05){deep=Math.max(deep,-h);if(h<-.004)out++;}
   }
   return [deep,out]
  }
  pose(0);m.set(0,0,0);const still=check('at rest')
  let worst=[0,0]
  for(const speed of [6,14])for(let i=1;i<=60;i++){pose(i/60);m.set(speed*10+i/60,speed,0);if(i%6===0){const c=check('at '+speed);worst=worst.map((w,k)=>Math.max(w,c[k]))}}
  assert.ok(worst[0]<.020&&worst[1]<.01*rows*n,`${style} on mount ${mount}: hair ${(1e3*worst[0]).toFixed(1)} mm in the neck, ${worst[1]} joints`)
  // It swings with the neck and does not whip by itself: no lock is folded, no end darts.
  let last:Float32Array|undefined,dart=0,fold=0;const count=60
  for(let i=0;i<=count;i++){
   pose(i/60);m.set(900+i/60,6,0);const p=m.points
   for(let l=0;l<crest;l++){
    const r=3*l*(n+1),e=r+3*n;if(last&&i>20)dart+=Math.hypot(...[0,1,2].map(c=>p[e+c]-p[r+c]-last![e+c]+last![r+c]))/(count-20)/crest
    for(let j=1;j<n;j++){const k=r+3*j;let c=0;for(let z=0;z<3;z++)c+=(p[k+z]-p[k-3+z])*(p[k+3+z]-p[k+z]);if(c<.3*step[l]**2)fold++}
   }
   last=Float32Array.from(p)
  }
  fold/=count*crest*(n-1)
  assert.ok(dart<(style==='long'?.040:.020)&&fold<.015,`${style}: ends dart ${(1e3*dart).toFixed(1)} mm in 1/60 s, ${(100*fold).toFixed(1)} % folded`)
  // At the gallop it streams, at rest it lies.
  let lie=0,fly=0
  pose(0);m.set(500,0,0);for(let i=0;i<crest;i++)lie+=m.points[3*(i*(n+1)+n)]-m.points[3*i*(n+1)]
  pose(0);m.set(600,14,0);for(let i=0;i<crest;i++)fly+=m.points[3*(i*(n+1)+n)]-m.points[3*i*(n+1)]
  const first=Float32Array.from(m.points);pose(3);m.set(700,3,0);pose(0);m.set(600,14,0)
  assert.ok(first.every((v,i)=>v===m.points[i]),'the mane remembers across a seek');assert.ok(first.every(Number.isFinite))
  assert.ok(fly<lie-.02*crest,'it does not stream')
  // At the canter it lifts and falls once a stride, by centimetres and not by a hand, and the picture knows nothing of the one before.
  const own=m.rest.own,ends=(kind:number)=>Array.from({length:rows},(_,i)=>i).filter(i=>own[4*i+3]===kind&&(kind===1||i<crest)),stride=(phase:number)=>({steps:[{phase,gaits:{walk:0,trot:0,canter:1}}],ground:1,touch:9,flight:0,bounce:0})
  const over=(phase:number)=>{m.set(800+phase,6,0,stride(phase));return Float32Array.from(m.points)}
  pose(0);const round=Array.from({length:12},(_,k)=>over(k*Math.PI/6)),back=Array.from({length:12},(_,k)=>over((11-k)*Math.PI/6)).reverse()
  assert.ok(round.every((p,k)=>p.every((v,i)=>v===back[k][i])),'ridden backwards the mane looks another way')
  const moved:number[]=[];for(const kind of [0,1]){
   const list=ends(kind),travel=list.map(i=>Math.max(...round.map(p=>Math.max(...round.map(q=>Math.hypot(...[0,1,2].map(c=>p[3*(i*(n+1)+n)+c]-q[3*(i*(n+1)+n)+c]))))))),mean=travel.reduce((x,y)=>x+y,0)/list.length
   moved.push(+(100*mean).toFixed(1));assert.ok(mean>.008&&mean<(style==='long'?.11:.06),`${style}: at the canter the ends of the ${kind?'forelock':'mane'} travel ${(100*mean).toFixed(1)} cm`)
  }
  // The ears turn between the hairs and take none of them along: a lock with a part of its weight on an ear stood up by a hand's breadth.
  pose(0);m.set(500,0,0);const laid=Float32Array.from(m.points),ears=bones.filter(b=>/^[LR]Ear$/.test(b.name)),stood=ears.map(b=>b.matrix.clone());assert.equal(ears.length,2)
  for(const b of ears)b.matrix.multiply(new T.Matrix4().makeRotationZ(.5));for(const b of ears)b.matrixWorldNeedsUpdate=true
  pose(0);m.set(500,0,0);const pulled=Math.max(...laid.map((v,i)=>Math.abs(v-m.points[i])));ears.forEach((b,i)=>b.matrix.copy(stood[i]))
  assert.ok(pulled<.002,`an ear pulls hair along by ${(1e3*pulled).toFixed(1)} mm`)
  // The index holds the strands twice, with all joints and with fewer for farther away. The range says which are drawn.
  assert.ok((m.hairs.geometry as T.InstancedBufferGeometry).instanceCount*m.hairs.geometry.drawRange.count/3<=125000)
  console.log(mount,style,rows,'locks, in the neck',still.map(v=>+v.toFixed(4)),worst.map(v=>+v.toFixed(4)),'ends move, mm in 1/60 s',+(1e3*dart).toFixed(1),'folded',+fold.toFixed(4),'ends behind the roots',(lie/crest).toFixed(3),'cm at the canter, mane and forelock',moved,(fly/crest).toFixed(3))
 }
}
// On low the cards of public/horse/hair.glb stay, and a plaited horse has none of it. A shaved one stands in single bristles.
for(const [low,mane,want] of [[true,'pulled',false],[false,'pulled',true],[false,'plaited',false],[false,'hogged',true]] as const){
 const look=lookOf(2),{mane:hair}=pair(await mare(low),2,0,low,schooling,false,{...look,horse:{...look.horse,mane}} as never)
 assert.equal(!!hair.getObjectByName('Mane strands'),want,mane+low)
}
