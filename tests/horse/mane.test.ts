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
    let near=9,h=0;const top=m.skin[3*i*(n+1)+2],z=p[k+2]<top?2*top-p[k+2]:p[k+2]  // the other side is this one in a mirror
    for(let q=0;q<crest*(n+1);q++){const e=Math.hypot(p[k]-m.skin[3*q],p[k+1]-m.skin[3*q+1],z-m.skin[3*q+2]);if(e<near){near=e;h=(p[k]-m.skin[3*q])*m.out[3*q]+(p[k+1]-m.skin[3*q+1])*m.out[3*q+1]+(z-m.skin[3*q+2])*m.out[3*q+2]}}
    if(i<crest&&near<.05){deep=Math.max(deep,-h);if(h<-.004)out++;}
   }
   return [deep,out]
  }
  pose(0);m.set(0,0,0);const still=check('at rest')
  let worst=[0,0]
  for(const speed of [6,14])for(let i=1;i<=60;i++){pose(i/60);m.set(speed*10+i/60,speed,0);if(i%6===0){const c=check('at '+speed);worst=worst.map((w,k)=>Math.max(w,c[k]))}}
  assert.ok(worst[0]<.020&&worst[1]<.01*rows*n,`${style} on mount ${mount}: hair ${(1e3*worst[0]).toFixed(1)} mm in the neck, ${worst[1]} joints`)
  // At the gallop it streams, at rest it lies.
  let lie=0,fly=0
  pose(0);m.set(500,0,0);for(let i=0;i<crest;i++)lie+=m.points[3*(i*(n+1)+n)]-m.points[3*i*(n+1)]
  pose(0);m.set(600,14,0);for(let i=0;i<crest;i++)fly+=m.points[3*(i*(n+1)+n)]-m.points[3*i*(n+1)]
  const first=Float32Array.from(m.points);pose(3);m.set(700,3,0);pose(0);m.set(600,14,0)
  assert.ok(first.every((v,i)=>v===m.points[i]),'the mane remembers across a seek');assert.ok(first.every(Number.isFinite))
  assert.ok(fly<lie-.02*crest,'it does not stream')
  assert.ok((m.hairs.geometry as T.InstancedBufferGeometry).instanceCount*m.hairs.geometry.index!.count/3<=125000)
  console.log(mount,style,rows,'locks, in the neck',still.map(v=>+v.toFixed(4)),worst.map(v=>+v.toFixed(4)),'ends behind the roots',(lie/crest).toFixed(3),(fly/crest).toFixed(3))
 }
}
// On low the cards of public/horse/hair.glb stay, and a plaited or shaved horse has none of it.
for(const [low,mane,want] of [[true,'pulled',false],[false,'pulled',true],[false,'plaited',false],[false,'hogged',false]] as const){
 const look=lookOf(2),{mane:hair}=pair(await mare(low),2,0,low,schooling,false,{...look,horse:{...look.horse,mane}} as never)
 assert.equal(!!hair.getObjectByName('Mane strands'),want,mane+low)
}
