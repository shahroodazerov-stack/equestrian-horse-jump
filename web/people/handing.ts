// The cup changes hands. After the names the president takes it off the table, carries it across
// the sand to whoever has won, and holds it up; two hands come down for it, and for half a
// second four hands are on it, because it weighs three kilos. Then his go. The lady stands
// behind him, and the young man beside the table holds his breath until it is over.
//
//   const h=handing(world,people,{h,low})   the three of givers.ts, and where the winner's horse stands
//   h.pose(u,eye,saddle)                    before each picture; u are the seconds of the shot
//   h.cup        where it stands in the world while he has it, and how much it is his, 1 to 0
//   h.ears       where its two ears are: the hands of the rider go there (`given` in ride-moments.ts)
//
// The bodies are those that have pinned the rosette. In this shot they stand elsewhere, and it begins
// with a cut. All of it is a function of the seconds.
import * as T from 'three'
import {clap,ease,mix,near,path,steps,swell,toward,type Doing,type Hold,type Look,type Path,type Place,type Rig,type Turn} from './cast-rig'
import {Joy,Warm,Worry,talks} from './cast-say'
import {ear,given as when} from './ride-moments'
import {given as giving,hymn,lifts} from '../show/honour/cuts'

const {PI,sin,cos,max}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// In the frame of the horse: x ahead, z to its right. He stands behind the table, and the lens is on the other side of it.
const table={x:2.55,z:-3.10,turn:toward(.72,.69),high:.775},far_=.46,spot={knee:[.33,-.93],aside:[-.10,-1.62],lady:[-.62,-1.98],boy:[2.66,-3.99]} as const
// The foot of the cup when both have it, and how far round it is turned to the hands of the rider.
export const meet={at:[.285,1.615,-.505],yaw:.36} as const
const GRIP=.196
// Nobody claps into the hymn: hands down before its first note, and up again when the cup goes up.
const quiet=giving.long-1.1,again=giving.long+hymn.reduce((t,c)=>t+c.long,0)+lifts
export type Handing=ReturnType<typeof handing>
type People={people:readonly [Rig,Rig,Rig],shadows:readonly {set(feet:Rig['feet'],h:Place,ball:number):void}[],tray:T.Object3D}
export function handing(world:T.Object3D,{people:[lady,his,boy],shadows,tray}:People,h:Place){
 const board=desk(),frame=new T.Matrix4().makeRotationY(h.turn).setPosition(h.x,0,h.z),back=frame.clone().invert(),dx=cos(table.turn),dz=-sin(table.turn)
 board.root.position.set(table.x,0,table.z).applyMatrix4(frame);board.root.rotation.y=h.turn+table.turn;world.add(board.root)
 const start={x:table.x-dx*far_,z:table.z-dz*far_},[kx,kz]=spot.knee,off_=table.turn+near(toward(kx-start.x,kz-start.z)-table.turn),[ax,az]=spot.aside
 const P:Record<'lady'|'his'|'boy',Path>={
  his:path([{at:-20,go:-19,...start,turn:table.turn},{at:-18,go:when.lift+.22,...start,turn:table.turn},{at:when.lift+.72,...start,turn:mix(table.turn,off_,.45)},{at:when.lift+3.6,go:when.let+.45,x:kx,z:kz,turn:toward(.30,.95),soft:.5},{at:when.let+1.65,x:ax,z:az,turn:toward(.10-ax,-.05-az),back:true}]),
  lady:()=>({x:spot.lady[0],z:spot.lady[1],turn:toward(.15-spot.lady[0],-spot.lady[1]-.2)}),
  boy:()=>({x:spot.boy[0],z:spot.boy[1],turn:toward(.1-spot.boy[0],-.3-spot.boy[1])})}
 const S={his:steps(P.his,-1.4,30,.52,.105,1),lady:steps(P.lady,-1.4,30,.47,.066),boy:steps(P.boy,-1.4,30,.55,.085)}
 // ---- Where the cup is while it is his: on the table, before his chest, and up at the hands of the rider. In his own frame.
 const own=(me:Rig,t:number)=>{
  const off=ease((t-when.lift)/.75),up=ease((t-when.raise)/(when.meet-when.raise)),low=V(far_-.045,table.high+.012,.0),held=me.chest(.335,1.045+.006*sin(t*9.6)*(1-up),0),high=me.own(V(...meet.at))
  // Whoever carries something full of light walks so that it hangs still: the arms give, not the cup.
  held.y+=.8*(1.045-held.y)
  const p=low.lerp(held,off);p.y+=.05*sin(PI*off);p.lerp(high,up);p.x-=.05*sin(PI*up)
  // It gives a little when the second pair of hands takes hold.
  p.y-=.012*swell(t-when.meet-.12,.9,.25,.4)
  return {p,yaw:meet.yaw*up,lean:-.10*sin(PI*up)}
 }
 const X=V(),Y=V(),Z=V(),cup={at:new T.Matrix4(),his:1},ears:[T.Vector3,T.Vector3]=[V(),V()]
 // ---- His hands. First both round the bowl, then the right one goes under the foot, and there the weight is.
 const round=(j:number)=>(t:number,me:Rig):Hold=>{const {p}=own(me,t),s=j?1:-1,a=V(-.42,0,s*.91).normalize();return {at:p.clone().add(V(a.x*.114,.158,a.z*.114)),to:V(.86,.30,-s*.10),palm:a.clone().negate().setY(.12),reach:.105,off:.006,curl:.27,thumb:.34,out:V(-.30,-.8,s*.62)}}
 const under=(t:number,me:Rig):Hold=>{const {p}=own(me,t);return {at:p.clone().add(V(.004,-.002,.004)),to:V(.80,.10,-.58),palm:V(-.06,1,.06),reach:.088,off:.008,curl:.16,thumb:.25,out:V(-.35,-1,.45)}}
 // Then they are empty, and stay open for a moment, in case.
 const open=(j:number)=>(t:number,me:Rig):Hold=>({at:me.own(V(meet.at[0]+(j?-.13:.15),meet.at[1]-.09,meet.at[2]-.10)),to:V(.72,.52,j?-.20:.20),palm:V(-.35,.80,j?-.45:.45),reach:.09,curl:.18,thumb:.1,out:V(-.3,-1,j?.5:-.5)})
 // Open hands on both sides of it first, then they close, and only then it rises.
 const near_=(j:number)=>(t:number,me:Rig):Hold=>{const h=round(j)(t,me),s=j?1:-1;h.at.add(V(-.02,.012,s*.045));return {...h,curl:.06,thumb:.12,open:.35}}
 const his_=(j:number):Turn[]=>[[-9,1,near_(j)],[when.lift-.42,.30,round(j)],...j?[[when.lift+.62,.55,under] as Turn]:[],[when.let,.30,open(j)],[when.let+.62,.75,()=>undefined],[when.let+1.75,.6,(t,me)=>clap(t,2.05,j,me,1.38,1.1)],[quiet,.8,()=>undefined],[again,.6,(t,me)=>clap(t,2.05,j,me,1.38,1.1)]]
 const saddle=V(-.02,2.42,0),mid=V(),lens=V()
 const hisLooks:Look[]=[[-9,.4,()=>mid],[when.lift+.75,.55,()=>saddle],[when.lift+2.6,.4,()=>mid],[when.raise+.25,.4,()=>saddle],[when.meet+.05,.3,()=>mid],[when.let+.25,.4,()=>saddle]]
 const folds=(j:number)=>(t:number,me:Rig):Hold=>({at:me.chest(.215,1.10+.004*sin(t*1.7),j?.035:-.030),to:V(.25,.12,j?-1:1),palm:j?V(-1,.10,0):V(-1,-.1,0),reach:.10,off:.012,curl:.38,thumb:.4,out:V(-.4,-1,j?.7:-.7)})
 const hers=(j:number):Turn[]=>[[-9,1,folds(j)],[when.let+.15,.55,(t,me)=>clap(t,2.55,j,me,1.40)],[quiet+.3,.7,folds(j)],[again+.2,.5,(t,me)=>clap(t,2.55,j,me,1.40)]]
 // An arm that hangs is never straight, and its fingers are not in a row.
 const idle=(j:number)=>(t:number,me:Rig):Hold=>{const h=me.hang(j,.05+.02*sin(t*.6+j*2));h.at.add(V(.035,.045,0));return {...h,curl:.30+.05*j,open:.4,thumb:.28,to:h.to.add(V(.16,0,0))}}
 const boys=(j:number):Turn[]=>[[-9,1,idle(j)],[when.let+.75,.6,(t,me)=>clap(t,2.3,j,me,1.36)],[quiet+.2,.7,idle(j)],[again+.1,.5,(t,me)=>clap(t,2.3,j,me,1.36)]]
 const doing=(t:number):[Rig,Doing][]=>{
  const lifts=ease((t-when.raise)/.9)*(1-ease((t-when.let-.2)/.9)),bends=1-ease((t-when.lift)/.8),glad=ease((t-when.let)/.7),care=ease((t-when.lift)/.4)*(1-ease((t-when.let-.1)/.5))
  return [
   [lady,{path:P.lady,steps:S.lady,right:hers(1),left:hers(0),looks:[[-9,.5,()=>mid],[when.meet-.9,.5,()=>saddle],[when.meet,.4,()=>mid],[when.let+.35,.5,()=>saddle]],side:.018*sin(t*.31+1),chin:.02,tilt:.05,arms:.8,face:f=>{f[Warm]=.55+.40*glad;f[Joy]=.75*glad}}],
   [his,{path:P.his,steps:S.his,right:his_(1),left:his_(0),looks:hisLooks,lean:.21*bends-.03+.07*lifts,side:.010*sin(t*.23+2),toes:.30*lifts,chin:.02,arms:.1,face:f=>{f[Worry]=.30*care*(1-lifts);f[Warm]=.45+.50*glad;f[Joy]=max(.55*ease((t-when.raise)/.8),.95*glad);talks(f,t,when.raise+.15,1.1,2);talks(f,t,when.let+.35,.6,3)}}],
   [boy,{path:P.boy,steps:S.boy,right:boys(1),left:boys(0),looks:[[-9,.4,()=>mid],[when.let+.5,.4,()=>saddle]],lean:-.02,side:.012*sin(t*.27+3),arms:0,sway:1,nod:-.13*swell(t-when.lift-.35,.22,.06,.38),face:f=>{f[Worry]=.55*(1-ease((t-when.let-.1)/.6));f[Warm]=.8*ease((t-when.let-.2)/.7);f[Joy]=.45*glad}}]]
 }
 return {
  cup,ears,
  pose(u:number,eye:T.Vector3,look?:T.Vector3){
   if(look)saddle.copy(look).applyMatrix4(back);lens.copy(eye).applyMatrix4(back)
   const all=doing(u)
   // His body first: the cup goes with it, and the others look at the cup.
   for(const i of [1,0,2]){const [me,d]=all[i],p=me.pose(u,d,h,eye.distanceTo(V(h.x,1.2,h.z)));shadows[i].set(p.feet,h,me.person.ball)
    if(i!==1)continue
    const {p:q,yaw,lean}=own(me,u),foot=me.out(q);X.copy(me.outward(V(sin(yaw),0,-cos(yaw))));Y.copy(me.outward(V(-lean,1,0))).normalize();X.addScaledVector(Y,-X.dot(Y)).normalize();Z.crossVectors(X,Y)
    cup.at.makeBasis(X,Y,Z).setPosition(foot);mid.copy(foot).addScaledVector(Y,.17);cup.at.premultiply(frame);cup.his=1-ease((u-when.let+.10)/.20)
    for(const j of [0,1])ears[j].set((j?1:-1)*ear,GRIP,0).applyMatrix4(cup.at)
   }
   tray.position.set(-.02,table.high+.004,.30).applyMatrix4(board.root.matrixWorld);tray.rotation.set(0,board.root.rotation.y,0)
   board.root.updateMatrixWorld(true)
  },
  show(yes:boolean){board.root.visible=yes},
  drop(){board.drop()}
 }
}
// A table with a cloth to the ground: heavy linen, in the folds that it makes where nobody has pinned it.
function desk(){
 const long=.58,deep=.27,r=.05,n=208,rows=16,P:number[]=[],I:number[]=[],C:number[]=[],round:[number,number,number,number][]=[]
 // Once round the edge at an even pace: the place, and which way is out.
 const straight=[2*(long-r),2*(deep-r)],arc=PI/2*r,whole=2*(straight[0]+straight[1])+4*arc
 for(let i=0;i<n;i++){
  let d=i/n*whole,k=0;for(;;k++){const s=straight[k%2]+arc;if(d<s)break;d-=s}
  const [x,z,a]=d<straight[k%2]?[d-straight[k%2]/2,(k%2?long:deep),0]:[straight[k%2]/2+r*sin((d-straight[k%2])/r),(k%2?long:deep)-r+r*cos((d-straight[k%2])/r),(d-straight[k%2])/r],t=k*PI/2,c=cos(t),s=sin(t)
  round.push([x*c+z*s,-x*s+z*c,sin(a)*c+cos(a)*s,-sin(a)*s+cos(a)*c])
 }
 for(let k=0;k<=rows;k++)for(let i=0;i<n;i++){
  const v=k/rows,[x,z,nx,nz]=round[i],s=i/n*2*PI,wave=sin(17*s+1.2*sin(3*s))+.45*sin(29*s+2*v)+.3*sin(7*s+1),out=.004+.030*v**1.1+(.004+.021*v)*wave*ease(v*3)
  P.push(z+nz*out,table.high*(1-v)+(k===rows?.004:0)-.002,x+nx*out);const w=.80+.20*Math.tanh(1.1*wave)*ease(v*2.5);C.push(w,w,w)
  if(k<rows){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}
 }
 const mid=P.length/3;P.push(0,table.high,0);C.push(.96,.96,.96);for(let i=0;i<n;i++)I.push(mid,i,(i+1)%n)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xe9e5da,roughness:.93,vertexColors:true,side:T.DoubleSide}),cloth=new T.Mesh(g,m),root=new T.Group();cloth.castShadow=cloth.receiveShadow=true;cloth.name='Prize table';root.add(cloth)
 return {root,drop(){root.removeFromParent();g.dispose();m.dispose()}}
}
