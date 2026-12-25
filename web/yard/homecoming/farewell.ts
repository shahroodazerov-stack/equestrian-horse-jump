// The end of the way home: a cord hangs from the lamp down to the door, with a wooden knob
// that many hands have worn. You take it and pull, it clicks, and the lamp is out. What is
// left is the night that comes in from the yard, as broad as the big door is open, and then
// somebody rolls that shut. The scene (coming.ts) keeps the time. In here is what one sees.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {arm,chestAt,shoulderAt} from '../barn/arm'
import type {Box} from '../barn/door'
import type {Lens,Stage} from '../barn/stage'
import {made} from '../barn/things'
import {ease} from '../loose'

const {PI,sin,exp,min,max}=Math
const pull=.050,high=1.735                      // how far one pulls, and how high the knob hangs, metres
export function farewell(set:Stage,b:Box,few=false){
 const own=arm(set.world,-1,{few,cloth:'quilt'}),root=new T.Group(),line=made(new T.CylinderGeometry(.0021,.0021,1.2,7).translate(0,.60,0),'wood',.1)
 const knob=made(new T.LatheGeometry([[0,-.030],[.007,-.029],[.0125,-.022],[.0145,-.010],[.0125,.002],[.0075,.012],[.0050,.017],[0,.018]].map(([x,y])=>new T.Vector2(x,y)),22),'beech',.7)
 root.add(line,knob);root.visible=false;set.world.add(root);root.traverse(q=>{q.castShadow=false})
 // What comes in through the big door, as a slide before the light: a strip that gets narrower. Its edges are as wide as the sky it comes from, so that nobody is cut off by them. The half door keeps the lowest part of it.
 const wide=128,tall=32,data=new Uint8Array(4*wide*tall).fill(255),gap=new T.DataTexture(data,wide,tall);gap.magFilter=gap.minFilter=T.LinearFilter;gap.needsUpdate=true
 let was=1
 const at=V(),to=V(),out=V(),thumb=V(),shoulder=V(),body=V(),hangs=V(),p=V(),cam=(c:T.Camera,x:number,y:number,z:number,o:T.Vector3)=>o.set(x,y,z).applyQuaternion(c.quaternion)
 return {
  gap,own,knob,
  show(on:boolean){root.visible=on},
  // How open the big door is, from 1 to 0. The last of the light falls on his face. Before the light goes out nobody asks, and the slide is clear.
  open(x:number){
   if(x===was)return
   was=x;const soft=[mix(.03,.52,x),mix(.03,.16,x)],half=.23*x,mid=.50+.15*(1-x)
   for(let i=0;i<wide;i++){const u=(i+.5)/wide,off=u-mid,v=x<=0?0:ease((half-Math.abs(off))/(off<0?soft[0]:soft[1])+.5);for(let j=0;j<tall;j++){const y=(j+.5)/tall,k=4*(j*wide+i);data[k]=data[k+1]=data[k+2]=Math.round(255*v*clip((y-.20)/.10))}}
   gap.needsUpdate=true
  },
  // How far one has straightened up: a little when he has begun to eat, all the way with the hand. Without movement it is one cut.
  sees(eats:number,hand:number,still:boolean){return still?Number(eats>2.2):max(.86*ease((eats-1.9)/1.7),ease(hand/.75))},
  // Eyes that get used to the dark.
  eyes:(off:number)=>mix(1,1.75,ease((off-.15)/1.1)),
  // `hand` from 0 to 1: on its way, round the knob, and down until it clicks. `off` are the seconds after that.
  lay(time:number,hand:number,off:number,c:T.PerspectiveCamera,lens:Lens,aspect:number){
   const seen=hand>.001&&off<1;own.show(seen);if(!root.visible)return
   const narrow=clip((1.2-aspect)/.6),comes=ease(hand/.62)*(1-ease((off-.25)/.6)),grips=ease((hand-.50)/.20)*(1-ease((off-.12)/.22)),down=ease((hand-.74)/.26)*(1-ease(off/.16))*pull
   // Drawn by a hand or not, it is a cord: it goes back up, and for a while it swings.
   const free=off>0?exp(-off*1.3):0,swings=.010*sin(time*1.9)*(1-grips)+.05*free*sin(off*7.5)
   hangs.copy(b.at(mix(-.415,-.235,narrow)+swings,high-down,.075));root.position.copy(hangs);root.rotation.z=swings*.6
   if(!seen)return
   c.position.copy(lens.from);c.fov=lens.fov;c.aspect=aspect;c.lookAt(lens.to);c.updateMatrixWorld()
   // The left hand: the thumb up along the cord, the back of it to the left, the fingers round it from the far side.
   thumb.set(0,1,0).addScaledVector(cam(c,1,0,0,p),.18).normalize();cam(c,.52,.10,-.85,to).addScaledVector(thumb,-to.dot(thumb)).normalize();out.crossVectors(thumb,to)
   at.copy(hangs).addScaledVector(thumb,.022).addScaledVector(to,-.017).addScaledVector(out,.013).add(cam(c,-.16*(1-comes),-.46*(1-comes),.10*(1-comes)-.05*sin(PI*min(1,comes)),p))
   own.lay({at,to,out,shoulder:shoulderAt(c,-1,at,shoulder),body:chestAt(c,-1,body),shapes:{rope:{by:grips,round:.0125},flat:{by:.55*(1-grips),round:.09},rest:.45*(1-grips)},press:.7*grips,seconds:time})
  },
  dispose(){own.dispose();set.world.remove(root);line.geometry.dispose();knob.geometry.dispose();gap.dispose()}
 }
}
