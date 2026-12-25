// Your groom at your knee while the class is decided. He looks at the same board as you do. If you have
// won, both of you know it in the same moment: a fist goes up, and then he has you by the knee. If you
// have not, there is a hand on the neck of the horse and a look up at you.
//
// The frame is that of the horse: X where it looks, Z to its right. All of it follows from the seconds.
import {Vector3,type Object3D} from 'three'
import {elsewhere,feels} from '../../people/cast'
import {packOf} from '../../people/cast-body'
import {people,roofed} from '../../people/cast-lane'
import {ease,path,rig,steps,swell,tread,type Hold,type Rig,type Turn} from '../../people/cast-rig'
import {Hurt,Joy,Warm,Worry,talks} from '../../people/cast-say'
const {abs,sin,cos,hypot,PI}=Math,V=(x=0,y=0,z=0)=>new Vector3(x,y,z)
// Metres before the middle of the horse and beside it, where he stands, and where the knee and the neck are
// that he can reach. `grips` is the second after the news at which the hand is on the knee.
const stand={x:.74,z:.78},knee={x:.20,y:1.13,z:.37},neck={x:.88,y:1.46,z:.20},grips=1.55
export const comes=()=>!!feels('tomek')&&!!packOf('tomek')
// `hand` is the side of the horse on which he stands, 1 the right, and `knows` the second of the news.
export class Groom{
 readonly me:Rig
 private readonly shade:ReturnType<typeof tread>
 private readonly way
 private readonly feet
 constructor(world:Object3D,private readonly hand:number,private readonly won:boolean,private readonly knows:number,low=false){
  this.me=rig(world,people.tomek,low);this.shade=tread(world);elsewhere.add('tomek')
  // First he looks where the horse looks. Then he goes one step to the knee and turns half round, no further: one still sees his face.
  const at={x:stand.x,z:hand*stand.z},turns=knows+(won?grips-.55:.9)
  this.way=path([{at:-20,...at,turn:hand*.55},{at:-10,go:turns,...at,turn:hand*.55},{at:turns+.8,x:.48,z:at.z-hand*.02,turn:hand*.95}])
  this.feet=steps(this.way,-1,knows+6,.42,people.tomek.wide,hand>0?1:0)
 }
 // `place` is the horse, and `high` how far up the eyes of the one who sits on it are.
 pose(t:number,place:{x:number,z:number,turn:number},eye:readonly number[],high:number){
  const {hand,won,knows,me}=this,own=t-knows,to=own-grips,near=hand>0?0:1
  // The hand comes down on the knee twice, and then it stays there.
  const beat=won?abs(sin(PI*to*2.2))*(to>0&&to<.91?1:0):0
  const hold=(_t:number,me:Rig):Hold=>({at:me.own(V(knee.x,knee.y+.09*beat,hand*(knee.z+.05*beat))),to:me.inward(V(-.30,.72,-hand*.45)),palm:me.inward(V(-.15,-.35,-hand)),reach:.10,off:.02,curl:.22,thumb:.35,out:V(-.4,-1,(near?1:-1)*.3)})
  const rests=(t:number,me:Rig):Hold=>({at:me.own(V(neck.x+.012*sin(t*1.7),neck.y,hand*neck.z)),to:me.inward(V(.50,.80,-hand*.35)),palm:me.inward(V(0,-.1,-hand)),reach:.10,off:.014,curl:.32,thumb:.3,out:V(-.4,-1,(near?1:-1)*.3)})
  // Closed, over his head, and it shakes once.
  const fist=(_t:number,me:Rig):Hold=>{const s=near?-1:1,shake=.06*swell(own-.42,.30,.12,.16);return {at:me.chest(.16,1.88-shake,s*.30),to:V(.05,1,-s*.10),palm:V(-.7,.1,-s*.7),reach:.05,curl:1.1,thumb:.7,pinch:.55,out:V(-.2,-.3,s)}}
  const close:Turn[]=won?[[-20,1,rests],[knows+grips-.50,.52,hold]]:[[-20,1,rests],[knows+1.05,.7,hold]],other:Turn[]=won?[[-20,1,()=>undefined],[knows+.02,.34,fist],[knows+1.45,.6,()=>undefined]]:[[-20,1,()=>undefined]]
  const board=()=>V(15,4.6,hand*2.5),up=()=>V(.04,high,0),glad=ease((own-.02)/.24),turn=place.turn,c=cos(turn),s=sin(turn),x=place.x+c*stand.x+s*hand*stand.z,z=place.z-s*stand.x+c*hand*stand.z
  // The lamp beside the lens reaches him as well, so the roof of the lane takes less from him than on the way in.
  me.pose(t,{path:this.way,steps:this.feet,left:near?other:close,right:near?close:other,sway:.5,toes:won?.38*swell(own,1.0,.22,.4):0,lean:won?.06*ease(to/.4):.03,low:won?.02*swell(own+.12,.2,.08,.08):0,
   looks:[[-20,.5,board],[knows+(won?1.05:.95),.36,up]],nod:won?0:-.10*swell(own-1.5,.7,.25,.35),
   face:f=>{f[Worry]=won?.55*(1-glad):.55-.2*ease(own/.6);f[Joy]=won?1.0*glad*(1-.25*ease((own-1.6)/.8)):0;f[Warm]=won?.7*glad:.6*ease((own-1.0)/.7);f[Hurt]=won?0:.45*ease(own/.4)*(1-.5*ease((own-1.4)/.8))
    if(won){talks(f,t,knows+.16,.75,3);talks(f,t,knows+1.75,1.1,1)}else talks(f,t,knows+1.9,.9,2)}},place,hypot(eye[0]-x,eye[2]-z),1,.4*roofed(x,z))
  this.shade.show(true);this.shade.set(me.feet,place,people.tomek.ball)
 }
 drop(){this.me.drop();this.shade.drop();elsewhere.delete('tomek')}
}
