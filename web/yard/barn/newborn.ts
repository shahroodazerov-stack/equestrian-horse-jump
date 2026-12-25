// How a foal gets up for the first time. A horse rises in front first: out with
// the forelegs, a heave from behind, and then it depends. Nobody has told this
// one. Each try goes a little further than the last, and it comes down with
// the weight that it has. All of it is a function of the time that has passed,
// so any moment can be drawn again.
import * as T from 'three'
import {landmarks} from '../../anatomy'
import {bearingToe} from '../../hoof'
import {V,clip,mix} from '../../mesh'
import {ease,shaping,type Build,type Shape,type Pose} from '../loose'
import {partOf} from '../growth'
import {lay} from './lying'

const {PI,sin,cos,acos,sqrt,abs,min,max,hypot,atan2,exp}=Math
// A newborn beside its dam, as shares of a grown horse.
export const newborn:Build={trunk:[.46,.46,.42],neck:.50,head:.58,ear:.68,leg:.80,bone:.70}

// --- Where the body and four feet are at one moment ---------------------------
// `down` 0 has the leg folded under the body, 1 has the foot on the ground, `x`
// and `z` metres from where it would stand by itself, `up` off the ground.
export type Leg={down:number,x:number,z:number,up:number}
export type Stance={front:number,rear:number,roll:number,x:number,z:number,yaw:number,legs:[Leg,Leg,Leg,Leg],rests?:1|-1}
const chest=V(-.02,1.10,0),lie=.262,ahead=.30,behind=-.40
const at=(p:T.Vector3,q:T.Quaternion,about:T.Vector3)=>new T.Matrix4().compose(p.clone().sub(about.clone().applyQuaternion(q)),q,V(1,1,1))
// Holds back softly instead of stopping at a limit.
const soft=(v:number,most:number,by:number)=>{const x=v-most+by;return x<0?v:most-by*exp(-x/by)}
const basis=(d:T.Vector3,n:T.Vector3)=>new T.Matrix4().makeBasis(d,n.clone().cross(d),n)
const limits=[{a:1.46,b:.33},{a:1.12,b:.20}]                    // how far stifle and elbow open, and how near fetlock and stifle or elbow come
export function pose(s:Stance,shape:Shape):Pose&{slip:number}{
 // What lies flat was measured on a foal. A grown horse has a longer and a deeper trunk over the same legs.
 const more=shape.trunk.elements[5]/(newborn.trunk[1]/newborn.leg),far_=shape.trunk.elements[0]/(newborn.trunk[0]/newborn.leg)
 // Older ones sink deeper into the grass: the trunk of a yearling would hang a hand's breadth over it. Measured on the skin.
 const sinks=s.rests?.055+.38*(shape.trunk.elements[5]-.583):0,high=(k:number)=>mix(lie*more-sinks,chest.y,k),yF=high(s.front),yR=high(s.rear),pitch=atan2(yF-yR,ahead-behind),q=new T.Quaternion().setFromEuler(new T.Euler(s.roll,s.yaw,pitch,'YZX'))
 // On its side it lies a little flatter than on its chest.
 const y=mix(yR,yF,(chest.x-behind)/(ahead-behind))-.035*(1-ease(max(s.front,s.rear)*3))*ease(abs(s.roll)/.8)
 const trunk=at(V(chest.x+s.x,y,s.z),q,chest),side=clip(s.roll/.35,-1,1),low=1-ease(s.rear*1.6)
 const croup=V(-.495,1.387,0).applyMatrix4(shape.trunk),hips=trunk.clone().multiply(at(croup,new T.Quaternion().setFromEuler(new T.Euler(.30*side*low,0,.10*low)),croup))
 const limbs:T.Matrix4[][]=[],shoulders:T.Vector3[]=[],soles:T.Matrix4[]=[],points:T.Vector3[][]=[],turn=new T.Quaternion().setFromAxisAngle(V(0,1,0),s.yaw);let slip=0
 const deep=shape.trunk.elements[5],side_=s.rests??1
 for(let i=0;i<4;i++){
  const fore=i%2===1,own=i<2?-1:1,[H,A,B,C,D]=landmarks(i),body=fore?trunk:hips,h=H.clone().applyMatrix4(shape.trunk),l=s.legs[i],on=ease(l.down),root=h.clone().add(V(0,0,own*(fore?.066:.022)*(1-on))).applyMatrix4(body)
  const a=H.distanceTo(A)*deep,b=A.distanceTo(B),c=B.distanceTo(C),lim=limits[+fore]
  // On the ground: the toe stays, whatever the body does.
  const flex=.9*clip(l.up/.10)*(fore?1:.8),sole=new T.Matrix4().makeRotationY(s.yaw*.5).multiply(new T.Matrix4().makeRotationZ(-flex)).multiply(new T.Matrix4().makeTranslation(-bearingToe,0,0))
  sole.premultiply(new T.Matrix4().makeTranslation(h.x+D.x-H.x+bearingToe+l.x,.015+l.up,h.z+l.z))
  const planted=sole.clone().multiply(new T.Matrix4().makeTranslation(-D.x,0,-D.z)),rest=C.clone().applyMatrix4(planted)
  // Folded: the forefoot under the elbow, the hind foot forward beside the belly,
  // both hind legs on the side that the belly shows.
  const outer=own*-side,fold=fore?V(.30+.03*own,.085,own*.165-.05*side):V(-.29+.06*outer,.075+.045*max(0,-outer),own*.14-.19*side)
  if(far_!==1||more!==1){fold.x*=far_;fold.z*=mix(1,more,.6)}
  if(s.rests)fold.y+=.045
  fold.applyQuaternion(turn).add(V(s.x,0,s.z));if(fore)fold.y+=max(0,root.y-.42)*.9;else fold.y+=max(0,root.y-.46)*.8
  // Under a trunk so low a foot goes round its elbow and not through it.
  const end=fold.lerp(rest,on);if(s.rests)end.z+=own*.13*sin(PI*on);else end.y+=.05*sin(PI*on)
  const d=end.clone().sub(root);let far=d.length();const most=a+(b+c)*.992;d.divideScalar(far)
  const reach=soft(far,most,.03);if(far-reach>slip&&on>.98)slip=far-reach;far=reach;end.copy(root).addScaledVector(d,far)
  // The plane of the leg holds hip and foot and lies along the body.
  const n=V(0,0,1).transformDirection(body);n.addScaledVector(d,-n.dot(d)).normalize()
  // Folded, elbow and stifle lie beside the body and not in it.
  const apart=(1-on)*(fore?.46:.56+1.05*max(0,outer)*(far_!==1?1:0))*own*(fore?-1:1);n.multiplyScalar(cos(apart)).addScaledVector(n.clone().normalize().cross(d),-sin(apart)).normalize();const f=n.clone().cross(d),put=(u:number,v:number)=>root.clone().addScaledVector(d,u).addScaledVector(f,v)
  const free=acos(clip((a*a+far*far-(fore?.783:.812)**2)/(2*a*far),-1,1)),need=(e:number)=>acos(clip((a*a+far*far-e*e)/(2*a*far),-1,1))
  const angle=clip(soft(free,mix(lim.a,fore?.95:1.30,on),.25),need(lim.b),need((b+c)*.996)),w=fore?-1:1
  const p1=put(a*cos(angle),w*a*sin(angle)),e=end.clone().sub(p1),g=min(e.length(),(b+c)*.9995);e.normalize();const k=acos(clip((b*b+g*g-c*c)/(2*b*g),-1,1)),v=n.clone().cross(e),p2=p1.clone().addScaledVector(e,b*cos(k)).addScaledVector(v,-w*b*sin(k))
  // At rest it folds its legs as the grown ones do, bone after bone: elbow at the chest, knee out in front, and both
  // hind feet out on the side that the belly shows. The nearer a foot is to the ground, the more it goes its own way.
  const bent=s.rests?1-ease(on/(fore?.55:.9)):0,out=[n,n.clone(),n.clone()]
  if(bent>0){
   const own_=side_<0,f=lay.fold[own_?i:i^2],m=own_?1:-1,line=[p1,p2,end];let from=root
   const was=[p1.clone().sub(root),p2.clone().sub(p1),end.clone().sub(p2)]
   line.forEach((p,j)=>{
    const long=[a,b,c][j],before=j?f.at[j-1]:fore?[.69,.4,-.17]:[-.75,.42,-.15],go=V(f.at[j][0]-before[0],0,(f.at[j][2]-before[2])*m).normalize(),y=clip((f.at[j][1]+(j?.012:.03)-from.y)/long,-.97,.97)
    const d=go.multiplyScalar(sqrt(1-y*y)).setY(y).lerp(was[j].divideScalar(was[j].length()),1-bent).normalize();p.copy(from).addScaledVector(d,long);from=p
    const w=V(f.out[j][0],f.out[j][1],f.out[j][2]*m).multiplyScalar(own).normalize();out[j]=n.clone().lerp(w,bent);out[j].addScaledVector(d,-out[j].dot(d)).normalize()})
  }
  const z=V(0,0,1),link=(from:T.Vector3,to:T.Vector3,p:T.Vector3,q:T.Vector3,n:T.Vector3)=>{const m=basis(q.clone().sub(p).normalize(),n).multiply(basis(to.clone().sub(from).normalize(),z).transpose());return m.setPosition(q.clone().sub(to.clone().applyMatrix4(m)))}
  const upper=link(H,A,root,p1,out[0]),lower=link(A,B,p1,p2,out[1]),cannon=link(B,C,p2,end,out[2])
  // A foot in the air hangs from the fetlock, folded a little.
  const loose_=new T.Quaternion().setFromRotationMatrix(cannon).multiply(new T.Quaternion().setFromAxisAngle(z,fore?-.75:-.55)),flat=new T.Quaternion().setFromRotationMatrix(planted)
  let turned_=loose_.slerp(flat,on)
  if(s.rests){
   const f=lay.fold[side_<0?i:i^2],m=side_<0?1:-1,way=D.clone().sub(C).normalize(),go=fore?ease((on-.50)/.50):on,d=V(f.at[3][0]-f.at[2][0],f.at[3][1]-f.at[2][1],(f.at[3][2]-f.at[2][2])*m).normalize().lerp(way.clone().applyQuaternion(flat),go).normalize()
   const nn=V(f.out[3][0],f.out[3][1],f.out[3][2]*m).multiplyScalar(own).normalize().lerp(z.clone().applyQuaternion(flat),go);nn.addScaledVector(d,-nn.dot(d)).normalize();const zz=z.clone().addScaledVector(way,-way.dot(z)).normalize()
   turned_=new T.Quaternion().setFromRotationMatrix(basis(d,nn).multiply(basis(way,zz).transpose()))}
  const foot=at(end,turned_,C)
  limbs.push([upper,lower,cannon,foot]);points.push([root,p1,p2,end,D.clone().applyMatrix4(foot)]);shoulders.push(H.clone().applyMatrix4(body));soles.push(foot.clone().multiply(new T.Matrix4().makeTranslation(D.x,0,D.z)))
 }
 return {trunk,hips,limbs,shoulders,soles,points,pitch,roll:s.roll,yaw:s.yaw,slip}
}

// --- The score --------------------------------------------------------------------
// Each line: a moment in seconds, and what is reached then. How it gets there:
// `s` softly, `h` in one heave that dies away, `f` falling, `w` slowly.
type Way='s'|'h'|'f'|'w'
type Key=[at:number,to:number,way:Way]
const how:Record<Way,(u:number)=>number>={s:u=>u*u*u*(u*(6*u-15)+10),h:u=>1-(1-u)**2.6,f:u=>u*u*(1.35-.35*u),w:ease}
type Channel='front'|'rear'|'roll'|'x'|'z'|'yaw'|'level'|'shake'|'wobble'|'limp'|`${'a'|'x'|'z'}${0|1|2|3}`
const keys=new Map<Channel,Key[]>()
// A foot that moves while it stands is lifted, unless it slips.
const slides=new Set<string>()
function line(t:number,took:number,to:Partial<Record<Channel,number>>,way:Way='s'){
 for(const [k,v] of Object.entries(to) as [Channel,number][]){
  const list=keys.get(k)??[[0,rest[k]??0,'s'] as Key],last=list[list.length-1];keys.set(k,list)
  // It stays as it was until this begins.
  if(t>last[0]+1e-6)list.push([t,last[1],'s']);list.push([max(t,last[0])+took,v,way])
  if(way==='f'||way==='h'&&k[0]!=='a')slides.add(k+'@'+(max(t,last[0])+took).toFixed(3))
 }
}
const rest:Partial<Record<Channel,number>>={roll:.30,level:-.25}
// Moments at which it may lie as long as it likes. It goes on when it is quiet.
export const rests=[8.6,17.2,27.4,38.6,51.0] as const
// When each try begins, when it stands for good, comes to the milk and drinks.
export const moments={lifts:1.2,shakes:4.4,tries:[9,18,28.2,39.4,51.8],thumps:[13.05,21.18,33.35,45.6],stands:58,walks:64,finds:77.5,drinks:80} as const
function compose_(){
 // It lifts its head for the first time, and the ears are in the way.
 line(.6,1.7,{level:.30});line(2.7,.8,{level:-.05});line(3.6,.8,{level:.35});line(4.3,.25,{shake:1});line(5.2,.5,{shake:0})
 // One. A leg goes out in front, then the other. Something ought to happen now.
 line(9,.95,{a1:1,x1:.70,z1:-.05});line(9.2,.8,{level:.55});line(10.3,.9,{a3:1,x3:.62,z3:.06});line(11.5,.3,{level:.05})
 line(11.8,.62,{front:.26,rear:.05,level:.95},'h');line(11.8,.5,{wobble:.6});line(12.55,.5,{front:0,rear:0},'f');line(12.7,.5,{level:-.35},'f');line(13.05,.7,{roll:.24,wobble:0});line(13.7,1.6,{level:.20})
 // Two. With the hind legs it is quite different. Up goes the wrong end.
 line(18,.5,{level:-.20,roll:.05});line(18.1,.7,{a0:1,x0:.30,z0:-.10});line(18.35,.7,{a2:1,x2:.24,z2:.10})
 line(18.9,.75,{rear:.60,front:.20,level:.85,x:.07},'h');line(18.9,.4,{wobble:1});line(19.75,.55,{roll:-.10,z:-.03});line(20.05,.55,{front:.30})
 line(20.42,.74,{roll:-.74,rear:0,front:0,z:-.17},'f');line(20.5,.6,{a0:0,a2:0,x0:0,x2:0,z0:0,z2:0});line(20.6,.45,{a1:0,x1:0,z1:0});line(20.9,.45,{level:-1},'f');line(20.42,.8,{wobble:0,limp:1})
 line(21.16,.16,{roll:-.63},'h');line(21.32,.24,{roll:-.70});line(22.6,1.1,{level:.10,limp:0});line(23.1,1.5,{roll:-.30});line(23.6,1.0,{a3:0,x3:0,z3:0})
 // Three. The rump stands, the chest does not come after, and the forelegs part.
 line(28.2,.8,{a3:1,x3:.52,z3:.10,level:.30});line(28.9,.8,{a1:1,x1:.58,z1:-.12});line(29.2,.7,{a0:1,x0:.22,z0:-.13,roll:-.08});line(29.4,.7,{a2:1,x2:.20,z2:.14})
 line(30.05,.4,{level:-.25});line(30.35,.85,{rear:.90,front:.34,x:.10,level:.7},'h');line(30.35,.6,{roll:.03,wobble:1});line(31.15,.7,{front:.66,x:.13},'h')
 line(31.95,.75,{z1:-.36,x1:.66,z3:.30},'h');line(32.05,.55,{front:.03},'f');line(32.35,.4,{level:-.9},'f');line(32.62,.72,{rear:0,roll:.60,z:-.02,x:.03},'f');line(32.75,.6,{a0:0,a2:0,x0:0,x2:0,z0:0,z2:0,wobble:0,limp:.8})
 line(33.34,.16,{roll:.50},'h');line(33.5,.4,{roll:.56,front:0});line(34.6,1.2,{level:.25,limp:0});line(35,1.3,{roll:.28});line(34.7,.9,{a1:0,x1:0,z1:0})
 line(35.6,.9,{a3:0,x3:0,z3:0});line(36.6,.25,{shake:.8});line(37.3,.4,{shake:0})
 // Four. All four, for as long as it takes to be surprised by it.
 line(39.4,.75,{a1:1,x1:.44,z1:-.13,level:.35});line(40,.75,{a3:1,x3:.36,z3:.14});line(40.4,.6,{a0:1,x0:.24,z0:-.14,roll:.05});line(40.55,.6,{a2:1,x2:.12,z2:.17});line(41,.35,{level:-.2})
 line(41.3,.75,{front:.60,rear:.35,level:1,x:.10},'h');line(41.3,.5,{wobble:1.2});line(41.85,.85,{rear:.94,front:.80,x:.14},'h');line(42.5,.6,{front:.93,level:.5,roll:-.03})
 line(43.0,.32,{x1:.24,z1:-.20});line(43.45,.34,{x0:-.02,z0:-.20,x:.08});line(43.9,.3,{z3:.24,x3:.30})
 line(44.4,.5,{roll:.10,z:.05});line(44.55,.55,{x2:.36,z2:.05},'h');line(44.75,.85,{rear:.02,roll:.20,x:-.02},'f');line(45.15,.5,{front:.55},'f');line(45.2,.4,{level:.9});line(45.35,.4,{a0:.0,x0:0,z0:0,a2:0,x2:0,z2:0})
 line(46.2,.8,{front:.40});line(47.0,.7,{front:0,roll:.40,x:0},'f');line(47.1,.6,{a1:0,x1:0,z1:0,wobble:0});line(47.4,.4,{level:-.6},'f');line(48.3,1.1,{level:.3,roll:.26});line(48.6,.8,{a3:0,x3:0,z3:0})
 // Five.
 line(51.8,.65,{a3:1,x3:.40,z3:.12,level:.30});line(52.25,.65,{a1:1,x1:.42,z1:-.14});line(52.7,.6,{a2:1,x2:.20,z2:.15,roll:.02});line(52.85,.6,{a0:1,x0:.22,z0:-.16});line(53.3,.4,{level:-.30})
 line(53.75,.7,{front:.64,rear:.42,level:1,x:.08},'h');line(53.75,.5,{wobble:1.3});line(54.3,.95,{front:.86,rear:.95,x:.13},'h');line(55.2,.6,{front:.945,level:.4})
 line(55.55,.3,{x1:.20,z1:-.24});line(55.95,.34,{x0:-.13,z0:-.24});line(56.4,.32,{x3:.02,z3:.17,x:.05});line(56.85,.34,{x2:.10,z2:.20});line(57.3,.8,{wobble:.55,rear:.955,z:.01})
 line(58,1.2,{level:.55});line(60,.25,{shake:.7});line(60.7,.4,{shake:0});line(60.5,2,{wobble:.32})
}
compose_()
function read(k:Channel,t:number):{v:number,u:number,far:number,slides:boolean}{
 const list=keys.get(k);if(!list)return {v:rest[k]??0,u:1,far:0,slides:false}
 let i=0;while(i<list.length&&list[i][0]<=t)i++
 if(i===0)return {v:list[0][1],u:1,far:0,slides:false}
 if(i===list.length)return {v:list[i-1][1],u:1,far:0,slides:false}
 const [a,from]=list[i-1],[b,to,way]=list[i],u=clip((t-a)/(b-a));return {v:from+(to-from)*how[way](u),u,far:abs(to-from),slides:slides.has(k+'@'+b.toFixed(3))}
}
const wave=(t:number,s:number)=>.5*sin(t*2.1+s*5.1)+.3*sin(t*3.7+s*9.7)+.2*sin(t*6.1+s*2.3)

// --- The way to the milk --------------------------------------------------------------
// Eleven short steps along her side. `goal` is where it ends: metres ahead and to
// the side, and how far it has turned, all from where it stood up.
export type Goal={x:number,z:number,yaw:number}
const paces=12,order=[2,3,0,1] as const,home=[[-.406,-.0877],[.397,-.0877],[-.406,.0877],[.397,.0877]] as const
const straddle=[[-.13,-.16],[.10,-.17],[-.02,.17],[.02,.15]] as const,narrow=[[-.05,-.075],[.03,-.07],[-.02,.08],[.04,.07]] as const
function along(u:number,g:Goal){const v=ease(u),w=u*u*(3-2*u);return {x:.05+(g.x-.05)*v,z:.01+(g.z-.01)*v*mix(.55,1,v)+.035*sin(PI*2*u)*(1-u),yaw:g.yaw*w}}
function place(i:number,u:number,g:Goal,open:number){
 const b=along(u,g),[hx,hz]=home[i],x=hx+mix(narrow[i][0],straddle[i][0],open),z=hz+mix(narrow[i][1],straddle[i][1],open);return [b.x+x*cos(b.yaw)+z*sin(b.yaw)-hx,b.z-x*sin(b.yaw)+z*cos(b.yaw)-hz] as const
}
const step=(moments.finds-moments.walks-1.2)/paces
export type Moment_=Stance&{level:number,shake:number,limp:number,wobble:number,going:number}
export function moment(t:number,goal:Goal={x:.4,z:.3,yaw:.4}):Moment_{
 const g=(k:Channel)=>read(k,t).v,w=g('wobble'),walked=clip((t-moments.walks)/(paces*step)),on=t>moments.walks
 const legs=[0,1,2,3].map(i=>{
  const down=g(`a${i as 0}`),x=read(`x${i as 0}`,t),z=read(`z${i as 0}`,t)
  const u=x.far>.02?x.u:z.far>.02?z.u:1;let up=down>.99&&u<1&&!x.slides&&!z.slides?.085*sin(PI*u)**1.3:0,px=x.v,pz=z.v
  if(on){
   // Each foot in turn. It is lifted too high and put down somewhere near.
   let from=[px,pz] as readonly [number,number];for(let n=0;n<paces;n++){
    if(order[n%4]!==i)continue
    const v=(t-moments.walks-n*step)/(step*1.25);if(v<=0)break
    const to=place(i,min(1,(n+2.6)/paces),goal,n>=paces-4?.10:.62-.3*n/paces),e=how.s(clip(v));px=mix(from[0],to[0],e);pz=mix(from[1],to[1],e);up=v<1?.115*sin(PI*v)**1.2:0;from=to
   }
  }
  // The legs shake where they carry.
  return {down,x:px,z:pz,up}
 }) as [Leg,Leg,Leg,Leg]
 const b=on?along(walked,goal):{x:g('x'),z:g('z'),yaw:g('yaw')},s=on?mix(.05-b.x,0,1):0;void s
 const start=on?{x:g('x')-.05,z:g('z')-.01}:{x:0,z:0},left=1-ease(walked*4),beat=on&&walked<1?sin(2*PI*(t-moments.walks)/(4*step)):0
 // Late, too much, and then too much the other way.
 const high=max(g('front'),g('rear')),sway=w*(.35+.65*high)
 return {front:g('front')+sway*.014*wave(t*1.3,3)+.004*w*sin(47*t),rear:g('rear')+sway*.012*wave(t*1.2,7)+.004*w*sin(43*t+1),roll:g('roll')+sway*.055*wave(t,1)+.05*beat*(1-walked*.6),
  x:b.x+start.x*left+sway*.022*wave(t*.8,5),z:b.z+start.z*left+sway*.030*wave(t*.9,2)+.022*beat,yaw:b.yaw+sway*.035*wave(t*.7,4),legs,level:g('level'),shake:g('shake'),limp:g('limp'),wobble:w,going:on&&walked<1?1:0}
}
// Half a year later it is one movement. It folds up beside its mother, `t` seconds since it began, and
// gets up again after `long`, forelegs first, that one before the other which has less on it. What comes back is a stance and how far it is down.
export function curls(t:number,long:number,side:1|-1):Stance&{press:number,pull:number}{
 const e=(from:number,l:number)=>ease((t-from)/l),b=(from:number,l:number)=>ease((t-long-from)/l),heave=(from:number,l:number)=>{const u=clip((t-long-from)/l),x=(u-.10*(1-exp(-u/.10)))/(.90+.10*exp(-10));return 1-(1-x)**2.4}
 const front=(1-ease(clip((t-.10)/1.05)**1.3))+.62*heave(.62,.55)+.38*b(1.15,.55),rear=(1-.35*e(.45,.55)-.65*clip((t-.95)/.42)**1.7)+heave(1.05,.62)
 const leg=(i:number):Leg=>{const fore=i%2===1,k=i>>1,own=i<2?-1:1,folds=fore?e(.05+.12*k,.55):e(.92+.08*k,.42),out=fore?b(own===side?.38:.02,.64):b(own===side?.84:.74,.34),x=fore?.36*out*(1-b(1.0,.75)):.16*out*(1-b(1.15,.6));return {down:1-folds+out,x,z:own*(fore?.02:.03)*out*(1-b(1.2,.6)),up:0}}
 return {front:clip(front),rear:clip(rear),roll:side*.30*e(.75,.75)*(1-b(.10,.80)),x:.10*b(.70,.6)*(1-b(1.35,.6)),z:0,yaw:0,legs:[leg(0),leg(1),leg(2),leg(3)],rests:side,press:1-max(clip(front),clip(rear)),pull:-.18*b(.15,.45)*(1-b(.62,.30))+.16*b(.62,.35)*(1-b(1.0,.35))-.24*b(.95,.35)*(1-b(1.40,.55))}
}
export const curled=2.2
// The next moment at which it may wait, after `t`.
export const nextRest=(t:number)=>rests.find(r=>r>t-1e-6)
export {hypot,sqrt,shaping}
// The body of a youngster so many weeks old, from the curves of `growth.ts`. At
// nought it is the newborn above, at four years it is grown.
export function buildAt(w:number):Build{
 const p=(k:'trunk'|'depth'|'neck'|'head'|'leg'|'joint')=>partOf(k,w),deep=p('depth')
 // It grows wide last of all: a yearling is still narrow from the front.
 return {trunk:[p('trunk')*mix(1.045,1,clip(w/52)),deep,deep*mix(.915,1,clip((w-40)/160))],neck:p('neck'),head:p('head'),ear:min(1,p('head')+.10*(1-clip(w/150))),leg:p('leg'),bone:p('joint')*mix(.972,1,clip(w/40))}
}
