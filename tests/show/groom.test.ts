// The groom at your knee while the class is decided: his hands get where they are meant to be, he does not stand in the
// horse, his feet do not slide, and the lens sees his face until he has known it for a second.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {known} from '../../web/people/cast-body'
import {unpackCast} from '../../web/people/cast-pack'
import {elsewhere,present} from '../../web/people/cast'
import {Groom,comes} from '../../web/show/finish/groom'
import './planted'

const raw=readFileSync('public/crowd/cast.bin');for(const p of await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer))known(p)
const {hypot,cos,sin,abs,max,min,PI}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
present();assert(comes());present({hanneke:'rest'});assert(!comes());present()
let far=0,slide=0,turned=0
for(const hand of [1,-1])for(const won of [true,false])for(const yaw of [PI,.4]){
 const world=new T.Group(),knows=.75,g=new Groom(world,hand,won,knows,true),place={x:2,z:68,turn:PI/2-yaw},name=`${hand} ${won}`
 assert(elsewhere.has('tomek'))
 // The way the lens stands from the horse, and into the frame of the horse.
 const a=yaw+hand*24*PI/180,lens=V(place.x+sin(a)*4.3,2.5,place.z-cos(a)*4.3),own=(p:T.Vector3)=>{const x=p.x-place.x,z=p.z-place.z,c=cos(place.turn),s=sin(place.turn);return V(c*x-s*z,p.y,s*x+c*z)}
 let was:{x:number,z:number,up:number}[]=[],touched=false,up=0,nearest=9
 for(let t=0;t<5.2;t+=1/30){
  g.pose(t,place,lens.toArray(),2.52);const {me}=g,after=t-knows
  far=max(far,...me.short);const at=me.root;assert(abs(at.z)>.72&&abs(at.x)<.95,`${name}: he stands in the horse`)
  me.feet.forEach((f,j)=>{assert(abs(f.z)>.55,`${name}: a foot under the horse`);const p=was[j];if(p&&p.up<.004&&f.up<.004)slide=max(slide,hypot(f.x-p.x,f.z-p.z))});was=me.feet.map(f=>({...f}))
  // His eyes and where the lens is: no more than a quarter turn away for as long as he looks at the board.
  if(after<1){const e=me.eye,l=own(lens),look=V(1,0,0).applyAxisAngle(V(0,1,0),at.turn);turned=max(turned,look.angleTo(l.sub(e).setY(0)))}
  for(const h of me.hands){nearest=min(nearest,h.distanceTo(V(.20,1.13,hand*.37)));up=max(up,h.y);if(after>2.6&&h.distanceTo(V(.20,1.13,hand*.37))<.10)touched=true}
 }
 assert(touched,`${name}: the hand is ${nearest.toFixed(2)} m from the knee`);assert(won?up>1.85:up<1.75,`${name}: ${up.toFixed(2)}`)
 g.drop();assert(!elsewhere.has('tomek')&&world.children.length===0)
}
assert(far<.06,`an arm is ${far.toFixed(3)} m too short`);assert(slide<.012,`a foot slides ${slide.toFixed(3)} m`);assert(turned<PI/2,`${turned}`)
console.log(`Tomek at the knee: arms at most ${(far*100).toFixed(1)} cm short, feet ${(slide*1000).toFixed(1)} mm a picture, his face ${(turned*180/PI).toFixed(0)} degrees from the lens`)
