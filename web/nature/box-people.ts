// Who sends him off. The starter stands at the front corner of the box, a stopwatch in his left hand and a flag in the
// other: it goes up before he counts and comes down with the word go. An official beside him reads the list. The groom
// holds the rein until the horse stands, lets go, steps back to the rail and looks up at the two of them.
//
// They are people of the prize-giving and the lane (web/people/cast-rig.ts), who are posed from what their hands and feet
// do. All of it is a function of the ride at its tick, of how far the horse has gone, and of the tick at which somebody
// says go (web/show/ring/box.ts). Without anybody who counts, as in a replay, the flag comes down when the horse sets off.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {packOf} from '../people/cast-body'
import {clip,ease,path,rig,steps,swell,toward,type Doing,type Hold,type Path,type Person,type Place,type Rig,type Steps,type Turn} from '../people/cast-rig'
import {Joy,Warm,Worry,talks} from '../people/cast-say'
import {list,type Thing} from '../people/cast-things'
import {fetchGivers} from '../people/givers'
import {awaited} from '../view/awaited'
import {count} from '../show/ring/box'
import {onVenue} from '../venue/parts'
import {relief} from '../wild-relief'
import {boxOf} from './box-place'

const {PI,sin,cos,hypot}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
type Who='steward'|'president'|'groom'
const people:Record<Who,Person>={
 steward:{who:'steward',ball:.146,wide:.10,apart:.10,beat:.12,slack:.003},
 president:{who:'president',ball:.142,wide:.105,belly:.055,apart:.135,beat:.77,slack:.006},
 groom:{who:'groom',ball:.128,wide:.072,apart:.10,beat:.53,slack:.004}}
// In the frame of the horse: X ahead of him, Z to his right. The starter and the official stand to his left, in front of the
// flowers, the groom is at his head on the right and goes back to the rail.
export const places={starter:[4.55,-2.75],official:[3.75,-4.45],holds:[1.18,.86],waits:[1.02,2.02]} as const
// What they wear in each land, from the colour in which they were painted to another one.
const blazer=0x14412f,chinos=0x8d806a,suit=0x23262e,jumper=0x2a4258,breeches=0x72675a
const wears:Record<string,readonly [number,number,number,number,number]>={ // blazer, trousers of the starter, suit, jumper, breeches
 alps:[0x6a3a24,0x39465c,0x4a4436,0x7a2a22,0x4a5262],jungle:[0xb7a67e,0x5d6350,0x6e6a58,0x1d6a58,0x9a8c70],shore:[0x1f3552,0xa59a80,0x37475a,0x9a2f28,0x3b4454],autumn:[0x4b5232,0x8a6a44,0x5a4632,0x7a3a20,0x6d6250],
 blossom:[0x3a3f58,0x6f6a62,0x2b2e38,0x8d4a5e,0x5a5650],lavender:[0x8c8468,0x4f5a48,0x6d5f4a,0x5a4a7a,0x8f836c],heather:[0x5a5238,0x6b5a44,0x3f4a3a,0x2f4a64,0x5b5648],bluegrass:[0x1f4a34,0xa39474,0x2a3348,0x8a2024,0x6d675c]}
// A flag on a short staff: red over white, furled a little by its own weight. In a hand Y goes along the fingers and Z out of the palm,
// so the staff lies across it, on X.
function flag(clock:T.IUniform<number>):Thing&{swing:T.IUniform<number>}{
 const g=new T.BufferGeometry(),p:number[]=[],c:number[]=[],w:number[]=[],swing={value:0},put=(a:number[],q:readonly number[],v:number)=>{p.push(...a);c.push(...q);w.push(v)},wood=[.36,.24,.12],n=6
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,at=(e:number,x:number)=>[x,.0085*cos(e),.0085*sin(e)];for(const [e,x] of [[a,-.10],[b,-.10],[b,.74],[a,-.10],[b,.74],[a,.74]])put(at(e,x),wood,0)}
 const nu=8,nv=6,at=(i:number,j:number)=>[.73-.40*j/nv,-.52*i/nu,0];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=i+.5<nu/2===j+.5<nv/2?[.50,.030,.018]:[.70,.68,.62];for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])put(at(i+a,j+b),j+.5<nv/2?[.50,.030,.018]:[.70,.68,.62],(i+a)/nu);void q}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('free',new T.Float32BufferAttribute(w,1));g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{clock,swing});s.vertexShader='attribute float free;uniform float clock,swing;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=free*(.050*sin(clock*5.+free*6.)+.022*sin(clock*9.+free*11.+position.x*7.))+swing*free*free*.34;transformed.x-=free*free*(.10-.08*abs(swing));')};m.customProgramCacheKey=()=>'starter flag'
 const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.frustumCulled=false;return {mesh,swing,drop(){mesh.removeFromParent();g.dispose();m.dispose()}}
}
// The watch on its cord: a steel case with a white face.
function watch():Thing{
 const parts:number[]=[],col:number[]=[],n=18,R=.027,ring=(r:number,z:number,i:number)=>[r*cos(i/n*2*PI),.085+r*sin(i/n*2*PI),z],tri=(a:number[],b:number[],c:number[],t:readonly number[])=>{parts.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(...t)},steel=[.42,.44,.46],face=[.72,.71,.66]
 for(let i=0;i<n;i++){tri([0,.085,.034],ring(R*.82,.034,i),ring(R*.82,.034,i+1),face);for(const [r0,z0,r1,z1] of [[R*.82,.034,R,.032],[R,.032,R,.020],[R,.020,0,.018]]){tri(ring(r0,z0,i),ring(r1,z1,i),ring(r1,z1,i+1),steel);tri(ring(r0,z0,i),ring(r1,z1,i+1),ring(r0,z0,i+1),steel)}}
 tri([-.001,.085,.0345],[.001,.085,.0345],[.010,.103,.0345],[.05,.05,.05]);tri([-.004,.085+R,.022],[.004,.085+R,.022],[0,.085+R+.012,.026],steel)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(parts,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.3,side:T.DoubleSide}),mesh=new T.Mesh(g,m);mesh.frustumCulled=false;return {mesh,drop(){mesh.removeFromParent();g.dispose();m.dispose()}}
}
export function boxPeople(world:T.Object3D,course:Course,low:boolean){
 const r=relief(course)!,f=boxOf(r),tint=wears[course.land!]??wears.autumn
 // The frame of the horse: he looks along X. At an angle a somebody looks along (cos a, -sin a).
 const turn=PI/2-course.yaw,lane:Place={x:f.x,z:-f.v,turn},F=new T.Matrix4().makeRotationY(turn).setPosition(f.x,0,-f.v),ground=(x:number,z:number)=>f.at(z,0,x)[1]
 const clock={value:0},staff=flag(clock),dial=watch(),paper=list(),things=[staff,dial,paper];for(const o of things){world.add(o.mesh);o.mesh.visible=false}
 const [sx,sz]=places.starter,[ox,oz]=places.official,[hx,hz]=places.holds,[wx,wz]=places.waits,still=(x:number,z:number,a:number):Path=>()=>({x,z,turn:a})
 const starts=still(sx,sz,toward(-1.2-sx,.4-sz)),reads=still(ox,oz,toward(.6-ox,.2-oz))
 // Two seconds at the head of the horse, then two steps to the rail with the face to them.
 const goes=path([{at:-40,x:hx,z:hz,turn:toward(-.30,-1)},{at:-30,go:2.0,x:hx,z:hz,turn:toward(-.30,-1)},{at:3.35,x:wx,z:wz,turn:toward(.15,-1),back:true,soft:.35}])
 const feet:Record<Who,Steps>={steward:steps(starts,-2,1,.5,.10),president:steps(reads,-2,1,.5,.105),groom:steps(goes,-2,6,.46,.075)},of:Record<Who,Path>={steward:starts,president:reads,groom:goes}
 const wear:Record<Who,readonly (readonly [number,number])[]>={steward:[[blazer,tint[0]],[chinos,tint[1]]],president:[[suit,tint[2]]],groom:[[jumper,tint[3]],[breeches,tint[4]]]}
 let figures:Map<Who,Rig>|undefined,here=true
 const rest=()=>{if(!here)return;here=false;for(const m of figures?.values()??[])m.show(false);for(const o of things)o.mesh.visible=false}
 const make=()=>{figures=new Map();for(const who of ['steward','president','groom'] as const){const me=rig(world,people[who],low);me.wears(wear[who]);figures.set(who,me)}}
 let over=false
 const enter=()=>{if(!figures&&!over&&(['steward','president','groom'] as const).every(w=>packOf(w)))make();return !!figures}
 return {
  // As soon as they are fetched, whether or not anybody looks: their shaders are made with those of the place.
  enter(){if(enter()&&!here)for(const m of figures!.values())m.show(false)},
  update(s:Float32Array,eye?:T.Vector3){
   const X=s[1]-f.x,U=s[2]-f.v,ahead=X*f.fx+U*f.fv,right=X*f.fv-U*f.fx
   // Nobody sees them any more from the first fence on.
   if(ahead>120||hypot(X,U)>150||s[29]===1)return rest()
   if(!enter())return
   here=true;const t=s[0]/120;clock.value=t
   // How far he has gone out of the box, which is all that a replay knows of the start.
   const off=ease((ahead-.12)/.75),go=count.go>=0?count.go/120:1e6,down=Math.max(off,ease((t-go)/.30)),since=down>0?t-Math.min(go,t):0
   const horse=(x:number,y:number,z=0)=>V(ahead+x*cos(0),y,right+z)
   for(const [who,me] of figures!){
    const p=of[who],q=p(t),y=ground(q.x,q.z);let d:Doing
    if(who==='steward'){
     // The flag straight up from the shoulder, and then in one sweep to the ground.
     const up=(t_:number,m:Rig):Hold=>({at:m.chest(.10+.012*sin(t_*1.3),1.98+.006*sin(t_*2.1),.20),to:V(.10,1,.10),palm:V(.95,-.08,-.30),reach:.08,off:.015,curl:.86,thumb:.8,out:V(-.25,.10,1)})
     const low_=(_t:number,m:Rig):Hold=>({at:m.chest(.34,.86,.40),to:V(.55,-.78,.30),palm:V(-.35,-.55,-.75),reach:.08,off:.015,curl:.86,thumb:.8,out:V(-.6,-.5,.7)}),ready=(_t:number,m:Rig):Hold=>({at:m.chest(.16,.84,.30),to:V(.35,-.90,.10),palm:V(-.2,-.1,-1),reach:.08,off:.015,curl:.86,thumb:.8,out:V(-.8,-.3,.6)})
     // Down as far as the horse is gone or the word is old.
     const sweep:Turn[]=down>0?[[-30,.01,ready],[.35,.75,up],[t-.30*Math.min(1,down*.999+.001),.30,low_]]:[[-30,.01,ready],[.35,.75,up]]
     const clockHand=(t_:number,m:Rig):Hold=>({at:m.chest(.30,1.24+.004*sin(t_*2.3),-.09),to:V(.36,.72,.58),palm:V(-.86,.36,.20),reach:.085,off:.02,curl:.50,thumb:.55,out:V(-.25,-1,-.55)})
     const dialAt=()=>V(q.x+.32*cos(q.turn),1.26,q.z-.32*sin(q.turn)),him=()=>horse(1.0,1.75)
     d={path:p,steps:feet[who],left:[[-30,.01,clockHand]],right:sweep,heed:0,looks:down>0?[[-30,.5,dialAt],[t-Math.min(.6,since+.6*off),.4,him]]:[[-30,.5,him],[1.2,.45,dialAt]],lean:.02,face:e=>{if(count.go>=0)for(let i=0;i<6;i++)talks(e,t,go-5+i,.42,i);e[Warm]=.25+.5*down;e[Worry]=.25*(1-down)}}
    }else if(who==='president'){
     const page=(_t:number,m:Rig):Hold=>({at:m.chest(.335,1.165,-.105),to:V(.42,.22,.88),palm:V(-.62,.70,.12),reach:.08,curl:.30,thumb:.45,out:V(-.35,-1,-.45)}),pen_=(t_:number,m:Rig):Hold=>({at:m.chest(.36+.008*sin(t_*7)*swell(t_%5.3,1.6,.2,.3),1.18,.02),to:V(.45,-.30,-.84),palm:V(-.35,-.90,.1),reach:.10,curl:.55,thumb:.8,out:V(-.3,-1,.6)})
     const sheet=()=>V(q.x+.45*cos(q.turn),1.12,q.z-.45*sin(q.turn)),him=()=>horse(.05,2.35)
     d={path:p,steps:feet[who],left:[[-30,.01,page]],right:[[-30,.01,pen_]],heed:0,looks:t%5.3<1.9&&!off?[[-30,.5,him],[t-t%5.3,.4,sheet]]:[[-30,.5,sheet],[t-t%5.3+1.9,.4,him]],face:e=>{e[Warm]=.3+.4*off}}
    }else{
     // Whoever sets off before that takes the rein out of her hand; then she is quicker.
     const u=t+3.4*clip(ahead/.5)*(t<3.4?1:0),g=goes(u)
     const rein=(_t:number,m:Rig):Hold=>({at:m.own(V(ahead+1.02,1.36,right+.20)),to:m.inward(V(-.25,.30,-1)),palm:m.inward(V(-1,-.05,.1)),reach:.09,off:.02,curl:.72,thumb:.6,out:m.inward(V(-.3,-1,.5))})
     const pat=(t_:number,m:Rig):Hold=>({at:m.own(V(ahead+.62,1.50+.02*sin(t_*6.5),right+.24)),to:m.inward(V(-.75,.42,-.5)),palm:m.inward(V(.05,-.1,-1)),reach:.10,off:.005,curl:.08,thumb:.1,out:m.inward(V(-.5,-1,.5))})
     const lets=u>1.75
     d={path:goes,steps:feet[who],left:lets?[[-30,.01,rein],[1.75,.5,()=>undefined]]:[[-30,.01,rein]],right:lets?[[-30,.01,pat],[1.55,.45,()=>undefined]]:[[-30,.01,pat]],heed:0,looks:[[-30,.5,()=>horse(1.3,1.7)],[1.2,.5,()=>horse(.05,2.45)]],face:e=>{e[Warm]=.55;e[Joy]=.25+.25*off;talks(e,u,1.9,1.0,3)}}
     void g;pose(who,me,u,d);continue}
    pose(who,me,t,d);void y
   }
   function pose(who:Who,me:Rig,t:number,d:Doing){
    const p=d.path(t),y=ground(p.x,p.z),W=f.at(p.z,0,p.x);me.pose(t,d,lane,eye?hypot(eye.x-W[0],eye.z-W[2]):7)
    // The rig stands on a floor at nought. Here the ground rises and falls.
    me.stage[52*4+1]=y;(me.mesh as unknown as {boundingSphere:T.Sphere}).boundingSphere.center.y=y+.95;me.show(true)
    const into=(o:Thing,m:T.Matrix4)=>{m.premultiply(F);m.elements[13]+=y;m.decompose(o.mesh.position,o.mesh.quaternion,o.mesh.scale);o.mesh.visible=true}
    if(who==='steward'){into(staff,me.held(1,.080,.028));into(dial,me.held(0,.0,.0));staff.swing.value=swell(down,1,.4,.4)}
    if(who==='president')into(paper,me.held(0,0,0))
   }
  },
  dispose(){over=true;rest();for(const m of figures?.values()??[])m.drop();for(const o of things)o.drop()}
 }
}
onVenue('start box',({scene,course,low})=>{
 if(!course.land||course.mode!==2||typeof document==='undefined')return
 // They are fetched with the land, while its picture is still made.
 const p=boxPeople(scene,course,low);awaited(fetchGivers().then(()=>p.enter()));return {update:s=>p.update(s),dispose:p.dispose}
})
