// Your two hands on the horse: what is in the right one, how it lies on the
// coat, and the left one, that lies on him too, as everybody's does.
import * as T from 'three'
import {V,clip,rand} from '../../mesh'
import {coat as coatOf} from '../../../content/coats'
import type {Loose} from '../loose'
import {arm,belowAt,chestAt,shoulderAt,type Shapes} from './arm'
import {contact,type Lies} from './contact'
import {halter} from './halter'
import {thing,type Thing} from './things'
import {soiled,type Cloth} from './sleeve'
import type {Hit} from './touch'

export type Tool='dandy'|'body'|'pick'|'hand'|'clip'
type Held={palm:readonly [number,number,number],turn:number,way?:readonly [number,number,number],back?:readonly [number,number,number],lift:number,shapes:Shapes,what:Lies['what']}
// Where the palm is on each thing, how far the fingers are turned across it, how
// high the thing stands over the coat, and what the fingers do.
const held:Record<Tool,Held>={
 dandy:{palm:[-.012,.030,-.006],turn:.20,lift:.046,shapes:{brush:{by:1,round:.030}},what:'brush'},
 body:{palm:[.004,.0235,-.030],turn:0,lift:.020,shapes:{flat:.72,brush:{by:.28,round:.05}},what:'body'},
 pick:{palm:[.124,.026,0],turn:.10,lift:.004,shapes:{pick:{by:1,round:.012}},what:'fist'},
 hand:{palm:[0,.001,0],turn:0,lift:0,shapes:{flat:1},what:'flat'},
 // The machine lies across the hand: the palm on its right side, the fingers over it
 // and round to the left, the thumb underneath.
 clip:{palm:[-.0150,.0595,-.118],turn:0,way:[.76,.50,.42],back:[-.62,.78,0],lift:0,shapes:{wrap:{by:1,round:.0235}},what:'fist'}
}
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// How thick the leg is where the hand meets it. Above the knee it is too thick to
// be held, and there the hand lies flat.
export const roundLeg=(h:Hit|undefined,press:number)=>{if(!h||press<.02||h.region!=='legs'||h.rest.y>.62)return 0;const y=h.rest.y;return y<.12?.045:y<.24?.040:y<.46?.034:.050}
// What a flat thing needs under it. It asks the horse where its two ends and its two sides
// would be. Where one of them would stick out over the edge of him, the whole thing goes in a
// little, and it lies as those four places lie, not as the one point under the pointer does.
const right_=V(),up_=V(),gap_=V(),ask=V(),flat_=V(),ends_=[V(),V(),V(),V()]
export function bed(h:Hit,cast:(p:T.Vector3)=>Hit|undefined,camera:T.PerspectiveCamera,long=.096,wide=.042):Hit{
 const e=camera.matrixWorld.elements;right_.set(e[0],e[1],e[2]);up_.set(e[4],e[5],e[6]);let mid=h
 const ways=[[long,.018],[-long,-.018],[-.010,wide],[.010,-wide]] as const,look=(a:number,b:number)=>{const q=cast(ask.copy(mid.at).addScaledVector(right_,a).addScaledVector(up_,b));return q&&Math.abs(ask.subVectors(q.at,mid.at).dot(mid.normal))<.075&&q.normal.dot(mid.normal)>.25?q:undefined}
 for(let n=0;n<3;n++){
  let a=0,b=0;for(const [x,y] of ways)if(!look(x,y)){a-=x*.45;b-=y*.45}
  if(!a&&!b)break
  const q=cast(ask.copy(mid.at).addScaledVector(right_,a).addScaledVector(up_,b));if(!q||q.at.distanceTo(mid.at)>.14)break;mid=q
 }
 const own=ways.map(([x,y],i)=>{const q=look(x,y);ends_[i].copy(q?q.at:mid.at);return q});flat_.copy(mid.normal)
 for(const q of own)if(q)flat_.add(q.normal)
 flat_.normalize();const across=ask.subVectors(ends_[0],ends_[1]).cross(up_.subVectors(ends_[2],ends_[3]));if(own.every(q=>q)&&across.lengthSq()>1e-8){across.normalize();if(across.dot(flat_)>.5)flat_.lerp(across,.6).normalize()}
 // Nobody holds it so that he looks at the bristles from the side: it stays turned to the eye.
 const eye=ask.subVectors(camera.position,mid.at).normalize(),faces=eye.dot(flat_);if(faces<.74)flat_.addScaledVector(eye,(.74-faces)*1.15).normalize()
 // The ends lie on him and the middle gives way, or the middle does and the ends stand off a little.
 let high=0;for(const p of ends_)high+=up_.subVectors(p,mid.at).dot(flat_)/4
 return {...mid,at:mid.at.clone().addScaledVector(flat_,Math.max(-.012,Math.min(.012,high*.6))),normal:flat_.clone()}
}
// What a brush brings home: dust that greys the bristles from their tips, and hairs of his that
// hang between them and stand out at the edge. Drawn once for each brush, and shown little by little.
const loads=new WeakMap<T.Material,{own:T.Material,load:{value:number},give:{value:T.Vector4}}>()
const woods=new WeakMap<T.Material,T.Material>()
function filled(g:T.Group,name:Tool,l?:Loose){
 const mesh=g.children.find((m):m is T.Mesh=>m instanceof T.Mesh&&m.name.endsWith('bristle'));if(!mesh)return {name,show(_x:number){},press(_x:number,_way:T.Vector3){},drop(){}}
 const m=mesh.material as T.Material;let own=loads.get(m);mesh.geometry.computeBoundingBox();const {min:a,max:b}=mesh.geometry.boundingBox!
 if(!own){
  const load={value:0},give={value:new T.Vector4()},c=m.clone(),key=m.customProgramCacheKey;own={own:c,load,give};loads.set(m,own)
  const made=m.onBeforeCompile;c.onBeforeCompile=(s,r)=>{made.call(m,s,r);s.uniforms.load_=load;s.uniforms.give_={value:give.value}
   // Bristles that stand free are straight and close together. Under the hand they are shorter than they are long: they bend out
   // to all sides from the wood, those at the rim most, and all of them trail behind the way it goes.
   s.vertexShader='uniform vec4 give_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {float u_=clamp((${b.y.toFixed(4)}-position.y)/${(b.y-a.y).toFixed(4)},0.,1.),p_=give_.w;vec2 m_=vec2(${((a.x+b.x)/2).toFixed(4)},${((a.z+b.z)/2).toFixed(4)});
     transformed.y+=u_*${(b.y-a.y).toFixed(4)}*mix(${name==='dandy'?'.14,.40':'.0,.18'},p_);
     transformed.xz+=(position.xz-m_)*u_*u_*mix(vec2(-.10,-.26),vec2(.035,.12),p_)-give_.xy*u_*u_*(.4+.6*fract(position.x*913.+position.z*571.));}`);s.fragmentShader='uniform float load_;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   {float n_=nn_(on_*vec3(170.,60.,170.)),t_=nn_(on_*vec3(38.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.185,.135,.092)*(.7+.6*n_),clamp(load_*(.35+.9*t_)*(.55+.6*n_),0.,.78));roughnessFactor=mix(roughnessFactor,1.,load_);}`)}
  c.customProgramCacheKey=()=>key.call(m)+'-filled'
 }
 mesh.material=own.own
 // The wood gets it too: in the pores, along the lower edge and where the fingers are not.
 const board=g.children.find((m):m is T.Mesh=>m instanceof T.Mesh&&m.name.endsWith('beech'));if(board){const m=board.material as T.Material;let mine=woods.get(m);if(!mine){
  const c=m.clone(),key=m.customProgramCacheKey,made=m.onBeforeCompile,{load}=own;c.onBeforeCompile=(s,r)=>{made.call(m,s,r);s.uniforms.load_=load;s.fragmentShader='uniform float load_;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   {float n_=nn_(on_*vec3(60.,90.,240.)),t_=nn_(on_*vec3(27.)),low_=smoothstep(.022,.004,on_.y);float d_=clamp(load_*(.22+.55*low_+.75*smoothstep(.45,.8,t_))*(.35+.9*n_),0.,.72);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.175,.138,.102),d_);roughnessFactor=mix(roughnessFactor,.95,d_);}`)}
  c.customProgramCacheKey=()=>key.call(m)+'-worked';mine=c;woods.set(m,c)}
  board.material=mine}
 // His own hairs, in the colour of his coat, lost as they are: bent, across each other, in small tangles.
 const many=420,at=new Float32Array(many*18),d=rand(name==='dandy'?77:78),mid=V().addVectors(a,b).multiplyScalar(.5),half=V().subVectors(b,a).multiplyScalar(.5),p=V(),q=V(),c=V(),turn=V()
 for(let i=0;i<many;i++){
  // Most of them at the rim and near the tips, some in knots of a dozen.
  const knot=Math.floor(d()*26),w=(knot*2.399+(d()-.5)*.42)%(2*Math.PI),r=.80+.24*d(),k=(knot*.618)%1;p.set(mid.x+half.x*r*Math.cos(w)*(Math.abs(Math.cos(w))>.7?1:.97),a.y+(b.y-a.y)*clip(.10+.42*k+.22*(d()-.5)),mid.z+half.z*r*Math.sin(w));turn.set(d()-.5,(d()-.62)*.9,d()-.5).normalize()
  const long=.008+.013*d();for(let n=0;n<3;n++){c.set(d()-.5,d()-.6,d()-.5);q.copy(p).addScaledVector(turn,long/3);turn.addScaledVector(c,.9).normalize();at.set([p.x,p.y,p.z,q.x,q.y,q.z],i*18+n*6);p.copy(q)}
 }
 const hairs=new T.BufferGeometry();hairs.setAttribute('position',new T.BufferAttribute(at,3));hairs.setDrawRange(0,0)
 const lines=new T.LineSegments(hairs,new T.LineBasicMaterial({color:hairOf(l),transparent:true,opacity:.62,depthWrite:false}));lines.name='Hairs in the brush';lines.visible=false;g.add(lines);own.load.value=0
 const {load}=own;return {show(x:number){load.value=.85*x;const n=Math.floor(many*Math.min(1,x*1.25));lines.visible=n>0;hairs.setDrawRange(0,n*6)},press(x:number,way:T.Vector3){own!.give.value.set(way.x,way.z,0,x)},drop(){hairs.dispose();lines.material.dispose()},name}
}
const hairOf=(l?:Loose)=>{const c=l?coatOf(l.look.coat).coat:[.12,.07,.04] as const;return new T.Color().setRGB(c[0]*.9+.012,c[1]*.9+.010,c[2]*.9+.008)}
export type Grip=ReturnType<typeof grip>
export function grip(world:T.Object3D,camera:T.PerspectiveCamera,l?:Loose,{few=false,cloth}:{few?:boolean,cloth?:Cloth}={}){
 const fills:ReturnType<typeof filled>[]=[],root=new T.Group(),rightArm=arm(world,1,{few,cloth}),leftArm=arm(world,-1,{few,cloth}),felt=l&&contact(l),collar=l&&halter(l),tools=new Map<Tool,T.Group>();root.name='Hand';root.matrixAutoUpdate=false;world.add(root)
 for(const t of ['dandy','body','pick'] as const){const g=thing(t as Thing);g.visible=false;if(t==='body')g.rotation.y=Math.PI/2+.08 // the hand goes in under the strap from the end
  root.add(g);tools.set(t,g);if(t!=='pick')fills.push(filled(g,t,l))}
 // `right` is the arm that works and `left` the one that holds him. On his other side they are
 // changed over, and then `way` is -1: everything that lay to the right lies to the left.
 let right=rightArm,left=leftArm,way:1|-1=1
 const other_=():1|-1=>way>0?-1:1
 let tool:Tool='dandy',seen:((p:T.Vector3)=>Hit|undefined)|undefined,clock=0,shapes:Shapes|undefined,what:Lies['what']|undefined
 const x=V(),y=V(),z=V(),m=new T.Matrix4(),q=new T.Quaternion(),at=V(),to=V(),out=V(),was=V(),drag=V(),shoulder=V(),body=V(),pole=V(),bulge=V(),mine=V(),theirs=V(),bent=V(),leaves=V();let fresh=true,alone=9
 const other={on:0,held:V(),goal:V(),u:1,from:V(),normal:V(0,0,1),want:V(),to:V(),seek:0,lost:0,hoof:0,rest:V(),gap:V(),tied:false,holds:0 as 0|1|-1,shut:0,lain:0,pet:0,leaves:false,fits:true,goals:[0,0,0,0,0],works:Array.from({length:14},()=>V(9,9,9)),beat:0,next:0,stood:0,turn:0,skin:undefined as Hit|undefined,yields:[0,0,0,0,0],gaps:[9,9,9,9,9],tips:[V(),V(),V(),V(),V()],lag:V(),strap:{at:V(),out:V(),up:V(),nose:V()}}
 function take(t:Tool){
  tool=t;for(const [k,g] of tools)g.visible=k===t
  // The tip of the hook is where the pointer is. The handle lies beside it, a
  // little towards the elbow.
  if(t==='pick'){const g=tools.get(t)!;q.setFromAxisAngle(V(0,1,0),.55);g.quaternion.setFromRotationMatrix(m.makeBasis(V(0,-1,0),V(-1,0,0),V(0,0,-1))).premultiply(q);g.position.set(.124,.037,0).applyQuaternion(q)}
 }
 // The left hand at the strap of his headcollar. That is where it is as long as the work is
 // on his neck and the strap can be reached. Says whether it had the hand in this picture.
 const near_=V(),hold={at:V(),to:V(),out:V()}
 function strap(near:T.Vector3|undefined,crosses:(p:T.Vector3)=>boolean,dt:number,head:boolean){
  const o=other,e=camera.matrixWorld.elements,wide=camera.aspect,s=o.strap;if(!collar)return false
  let fits=false;const side=o.holds||(l!.root.matrix.elements[8]*(e[12]-l!.root.matrix.elements[12])+l!.root.matrix.elements[10]*(e[14]-l!.root.matrix.elements[14])<0?-1:1),kept=!!o.holds
  if((near||kept)&&collar.at(side,s)&&near&&head){
   const slack=kept?1:0,d=near.distanceTo(s.at),eye=hold.at.subVectors(camera.position,s.at).normalize(),p=near_.copy(s.at).project(camera),far=s.at.distanceTo(shoulderAt(camera,other_(),s.at,shoulder))
   // Not under the other arm.
   hold.to.subVectors(right.elbow,near);const k=clip(hold.out.subVectors(s.at,near).dot(hold.to)/Math.max(1e-4,hold.to.lengthSq())),under=hold.out.addScaledVector(hold.to,-k).length()
   fits=d>.235-.035*slack&&d<.70+.24*slack&&eye.dot(s.out)>.34-.12*slack&&Math.abs(p.x)*wide<Math.max(wide-.16,wide*.82)+Math.min(.10,wide*.12)*slack&&p.y>-.86-.1*slack&&p.y<.80+.1*slack&&far<.80+.16*slack&&under>.15-.04*slack&&!crosses(s.at)
  }
  if(!kept){
   if(!fits||o.u<1&&o.on>.02)return false
   o.holds=side;o.lost=0;o.tied=false;o.shut=0;o.lag.set(0,0,0);if(o.on>.02){o.from.copy(o.held);o.u=0}else{o.on=.021;o.u=1;o.normal.copy(s.out)}
  }else o.lost=fits?0:o.lost+dt
  // Whoever lets go opens the fingers first.
  const stays=o.lost<.55;if(!stays&&o.shut<.08&&near){collar.give(side,0);o.held.copy(s.at).addScaledVector(s.out,.02);o.holds=o.shut=0;o.lost=0;return false}
  if(o.u<1)o.u=Math.min(1,o.u+dt/.80)
  o.on=clip(o.on+(stays||o.shut>.3?dt/.50:near?0:-dt/.50));if(o.on<=.02){collar.give(side,0);left.show(false);felt?.lay(1);o.on=0;o.u=1;o.holds=o.shut=0;return true}
  const come=soft((o.on-.02)/.98),there=Math.min(o.u,come),goal=stays&&there>.80?1:0;o.shut+=(goal-o.shut)*(1-Math.exp(-dt*(goal?7:12)))
  // An arm has weight. When he moves his head the strap gives first, and then the hand comes along.
  if(o.shut<.5||o.lag.lengthSq()>.04)o.lag.set(0,0,0);else o.lag.add(near_.subVectors(o.rest,s.at)).multiplyScalar(Math.exp(-dt*11)).clampLength(0,.011)
  o.rest.copy(s.at)
  const pull=hold.at.copy(o.lag).addScaledVector(V(0,-1,0),.0025),high=collar.give(side,o.shut,pull),up=Math.sin(Math.PI*clip(o.u)),away=(1-clip((o.on-.02)/.98))**2
  o.held.lerpVectors(o.from,s.at,soft(o.u));if(o.u>=1)o.held.copy(s.at);o.normal.lerp(s.out,Math.min(1,dt*(o.u<1?5:20))).normalize()
  // The way a fist closes on an upright bar: its back looks at you and to his nose at once, the knuckles go in
  // behind the leather, and the tips of the fingers come out again on the side of his cheek.
  y.copy(o.normal).multiplyScalar(.72).addScaledVector(s.nose,.69).normalize();z.copy(s.nose).multiplyScalar(.72).addScaledVector(o.normal,-.69).addScaledVector(s.up,.24).addScaledVector(y,-z.dot(y)).normalize()
  at.copy(o.held).addScaledVector(pull,o.shut).addScaledVector(o.normal,high+.040*up).addScaledVector(y,.005*o.shut+.036*(1-o.shut))
  // Your shoulder stays before your own chest: the forearm comes up to him from the right.
  shoulderAt(camera,other_(),s.at,shoulder);{const q=near_.copy(shoulder).applyMatrix4(camera.matrixWorldInverse).x;if(q*way<-.06)shoulder.addScaledVector(near_.set(e[0],e[1],e[2]),(-.06-q*way)*way)}
  at.lerp(belowAt(camera,other_(),s.at,to),away);to.copy(z);out.copy(y)
  if(away>.01){to.lerp(mine.subVectors(s.at,shoulder).normalize(),Math.min(1,away*2.2)).normalize();out.addScaledVector(to,-out.dot(to)).normalize()}
  left.show(true);left.lay({at,to,out,shoulder,body:chestAt(camera,other_(),body),pole:pole.set(0,-.62,0).addScaledVector(s.nose,-.95).addScaledVector(o.normal,.45),off:o.normal,shapes:{hook:Math.max(.001,o.shut),rest:.7*(1-o.shut),flat:.3*(1-o.shut)},press:.5*o.shut,seconds:clock})
  felt?.lay(1,{at,to,out,elbow:left.elbow,side:other_(),press:.9*o.shut*(1-away),what:'fist'});return true
 }
 take(tool)
 return {
  root,get right(){return right},get left(){return left},felt,take,get tool(){return tool},get other(){return other},
  // Round on his other side he is held with the right hand and brushed with the left, as his head is
  // to the right there. The two arms change their work and everything else is the same in a mirror.
  change(to:1|-1){
   if(to===way)return
   way=to;right=to>0?rightArm:leftArm;left=to>0?leftArm:rightArm;rightArm.show(false);leftArm.show(false);felt?.lay(0);felt?.lay(1)
   if(other.holds)collar?.give(other.holds,0);Object.assign(other,{on:0,u:1,holds:0,shut:0,tied:false,lost:0,seek:0});fresh=true
  },
  // What has come out of his coat, 0 to 1: it is in the brush, and on both your hands.
  soil(x:number){for(const f of fills)f.show(x);soiled.value=.62*x;rightArm.hand.soil(.55*x);leftArm.hand.soil(.30*x)},
  // Another way to hold it, for instance round a leg.
  shape(s?:Shapes,as?:Lies['what']){shapes=s;what=as},
  show(on:boolean){root.visible=on;right.show(on);if(!on){felt?.lay(0);fresh=true}},
  // Laid on the coat at a point, pressed a little into it. `run` is the way the
  // fingers point, if not away from the elbow.
  // The first touch after a while makes his skin shiver once, as for a fly.
  // `lean` turns the fingers in to the middle of the picture, as a hand lies that is low on him.
  // `away` from 0 to 1 is the way back to where your arm hangs, with whatever is in the hand.
  lay(p:T.Vector3,normal:T.Vector3,press:number,{tilt=0,hit,dt=1/60,run,around=0,shove,away=0,lean=0,quiet=false}:{quiet?:boolean,lean?:number,tilt?:number,hit?:Hit,dt?:number,run?:T.Vector3,around?:number,shove?:T.Vector3,away?:number}={}){
   const h=held[tool];clock+=dt;y.copy(normal);if(press>.45){if(alone>4&&hit&&!around&&!quiet)felt?.shiver(hit.rest);alone=0}else alone+=dt
   shoulderAt(camera,way,p,shoulder)
   if(away>0){const e=camera.matrixWorld.elements,u=soft(away);around=0;p=leaves.copy(p).lerp(to.copy(shoulder).addScaledVector(V(e[4],e[5],e[6]),-.12),.86*u);y.lerp(to.set(e[4],e[5],e[6]),Math.min(.7,u)).normalize()}
   // The fingers point away from the elbow, and trail a little behind the hand.
   if(fresh){was.copy(p);drag.set(0,0,0)}drag.lerp(at.subVectors(p,was).divideScalar(Math.max(dt,1e-3)).clampLength(0,1.2),Math.min(1,dt*7));was.copy(p)
   if(run)z.copy(run);else z.subVectors(p,shoulder).addScaledVector(V(0,1,0),.34);z.addScaledVector(drag,-.10);if(lean){const e=camera.matrixWorld.elements;z.addScaledVector(ask.set(e[0],e[1],e[2]),-lean*way)}z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   if(tilt){q.setFromAxisAngle(x,tilt);y.applyQuaternion(q);z.applyQuaternion(q)}
   m.makeBasis(x,y,z).setPosition(at.copy(p).addScaledVector(normal,h.lift+.016*(1-press)-(tool==='dandy'?.026:tool==='body'?.010:.003)*press));root.matrix.copy(m);root.matrixWorldNeedsUpdate=true
   {const f=fills.find(f=>f.name===tool);if(f)f.press(press,at.set(x.dot(drag),0,z.dot(drag)).multiplyScalar(.013*press).applyAxisAngle(ask.set(0,1,0),-tools.get(tool)!.rotation.y))}
   if(around){
    // Round a leg: the palm at the side of it, the fingers behind the tendon and
    // the thumb in front.
    const e=camera.matrixWorld.elements;z.subVectors(camera.position,p).setY(0).normalize();out.set(e[0]*way,0,e[2]*way).normalize().addScaledVector(z,.42).normalize();to.copy(z).negate().addScaledVector(V(0,1,0),.10);to.addScaledVector(out,-to.dot(out)).normalize()
    at.copy(p).addScaledVector(normal,-around).addScaledVector(out,around+.012*(1-press));// Deep down at a hoof the elbow goes out to the side and the shoulder stays over it, or they would be in the floor.
    const deep=soft((.42-p.y)/.25);shoulder.y=Math.max(shoulder.y,p.y+.34*deep-(1-deep)*9);pole.set(0,-1+1.15*deep,0).addScaledVector(ask.set(e[0]*way,0,e[2]*way).normalize(),1.1*deep).normalize()
    right.lay({at,to,out,shoulder,pole,body:chestAt(camera,way,body),shapes:shapes??{wrap:{by:1,round:around}},press,seconds:clock})
    felt?.lay(0,{at,to,out,elbow:right.elbow,side:way,press,what:'wrap'});felt?.step(dt);fresh=false;return
   }
   const turn=h.turn*way;at.set(...h.palm);at.x*=way;if(tool==='pick')at.applyAxisAngle(V(0,1,0),.55);at.applyMatrix4(m)
   if(h.way&&h.back){to.set(...h.way).transformDirection(m);out.set(...h.back).transformDirection(m)}
   else{to.set(Math.sin(turn+(tool==='pick'?.55:0)),0,Math.cos(turn+(tool==='pick'?.55:0))).transformDirection(m);out.copy(y)}
   // What of him is behind the elbow, as one sees it. He is round: beside the withers his shoulder stands out farther than the place where the hand is.
   const rib=seen&&!fresh?seen(right.elbow):undefined,off_=rib&&rib.normal.dot(normal)>.2?bulge.lerp(rib.normal,bulge.lengthSq()?Math.min(1,dt*9):1).normalize():bulge.copy(normal),beside=rib&&off_!==normal?rib.at:undefined,flank=seen&&!fresh?seen(mine.lerpVectors(right.elbow,right.shoulder,.5)):undefined
   // Somebody pushes the arm: the elbow goes with him and the shoulder a little.
   if(shove)shoulder.addScaledVector(shove,.85)
   right.lay({at,to,out,shoulder,body:chestAt(camera,way,body),pole:pole.set(0,-1,0).addScaledVector(x,-.75*way).addScaledVector(normal,.30).addScaledVector(shove??ask.set(0,0,0),6),off:off_,beside,over:flank,shapes:shapes??h.shapes,press,seconds:clock})
   felt?.lay(0,{at,to,out,elbow:right.elbow,side:way,press,what:what??h.what,hit});felt?.step(dt);fresh=false
  },
  // Time goes on without a hand on him: the hair stands up again.
  rest(dt:number){alone+=dt;felt?.lay(0);felt?.step(dt)},
  // The left hand, flat on him, as everybody's is who brushes: on the shoulder, the
  // neck or the back, to the left of the work and mostly a little lower. It stays
  // where it is until it is in the way, out of reach or out of sight. `cast` asks the
  // horse what is under a point of the picture. `calm` from 0 to 1 says that he has stepped away and you stand
  // back and quiet him: then it goes to his shoulder and stays there, however far that is.
  // `cups` closes the fingers a little over the round of his shoulder. Two hands that lie flat side by side were one that is there twice.
  second(near:T.Vector3|undefined,cast:(p:T.Vector3)=>Hit|undefined,{dt=1/60,aside=.29,low=.07,calm=0,cups=0,carry,shove,head=true,free}:{free?:T.Vector3,cups?:number,dt?:number,aside?:number,low?:number,calm?:number,carry?:(rest:T.Vector3)=>T.Vector3,shove?:T.Vector3,head?:boolean}={}){
   seen=cast
   const o=other,e=camera.matrixWorld.elements,wide=camera.aspect,go=(p:T.Vector3,a:number,b:number,out:T.Vector3)=>out.set(p.x+e[0]*a+e[4]*b,p.y+e[1]*a+e[5]*b,p.z+e[2]*a+e[6]*b)
   // Two arms that cross, as one sees them: the left one from its shoulder to the place, the right one from its shoulder over the elbow to the work.
   const side=(a:T.Vector3,b:T.Vector3,c:T.Vector3)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),cuts=(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
   const plane=(p:T.Vector3,o:T.Vector3)=>{o.copy(p).applyMatrix4(camera.matrixWorldInverse);const z=Math.max(.06,-o.z);return o.set(o.x/z,o.y/z,0)}
   const crosses=(p:T.Vector3)=>{if(!near)return false;plane(p,x);plane(shoulderAt(camera,other_(),p,shoulder),mine);plane(near,y);plane(right.elbow,bent);plane(right.shoulder,theirs);x.addScaledVector(at.subVectors(x,mine).normalize(),.10);return cuts(mine,x,y,bent)||cuts(mine,x,bent,theirs)}
   if(near&&(o.beat+=dt)>.15){o.beat=0;o.works.unshift(o.works.pop()!.copy(near))}
   // What speaks against a place, from nothing to everything. One that is taken already is given up later.
   const against=(h:Hit|undefined,kept:boolean)=>{
    // His head is held by the strap and not by the skin.
    if(!h||!near||h.region==='poll'||h.region==='face'||h.region==='legs'||h.rest.y<.80+.38*calm)return 9
    if(crosses(h.at))return 9
    // While he dozes nothing lies before his face, no hand and no sleeve either.
    if(free){if(h.at.distanceTo(free)<(kept?.40:.46))return 9
     plane(h.at,x);plane(shoulderAt(camera,other_(),h.at,shoulder),mine);plane(free,y);bent.subVectors(x,mine);const u=clip(theirs.subVectors(y,mine).dot(bent)/Math.max(1e-4,bent.lengthSq()));if(y.distanceTo(bent.multiplyScalar(u).add(mine))<(kept?.25:.29))return 9}
    // And not where the brush has just been and will be again in a moment, or it would have to get out of its way with every stroke.
    if(!kept&&o.works.some(w=>w.distanceTo(h.at)<.235))return 9
    const slack=kept?.05:0,faces=h.normal.dot(at.subVectors(camera.position,h.at).normalize());if(faces<.46-2*slack)return 9
    const d=h.at.distanceTo(near);if(d<.250-slack||d>.62+3*slack+.35*calm)return 9
    // Not under the other arm, and not on the far side of it: nobody works with crossed arms.
    if(at.subVectors(h.at,near).dot(ask.set(e[0],e[1],e[2]))*way>.07+slack)return 9
    to.subVectors(right.elbow,near);const along=clip(at.subVectors(h.at,near).dot(to)/Math.max(1e-4,to.lengthSq()));if(at.addScaledVector(to,-along).length()<.175-slack)return 9
    // In the picture, as far as that can be, with some of the wrist.
    at.copy(h.at).project(camera);const out_=Math.max(0,Math.abs(at.x)*wide-Math.max(wide-.30,wide*.66))+Math.max(0,-at.y-.62)+Math.max(0,at.y-.80);if(out_>.22+4*slack+.10*calm)return 9
    const far=h.at.distanceTo(shoulderAt(camera,other_(),h.at,shoulder));if(far>.70+slack+.30*calm)return 9
    return h.at.distanceTo(go(near,(wide<1?-.12:-aside)*way,wide<1?-.27:-low,out))+.35*(1-faces)+1.2*Math.max(0,far-.52)+1.5*out_
   }
   // Which way the fingers point there: away from your shoulder and up, and never across his hair by more than a wrist can.
   const points=(h:Hit,z:T.Vector3,x:T.Vector3)=>{z.subVectors(h.at,shoulderAt(camera,other_(),h.at,shoulder)).addScaledVector(at.set(0,1,0),.20).addScaledVector(at.set(e[0],e[1],e[2]),(.10-.26*cups)*way);z.addScaledVector(h.normal,-z.dot(h.normal)).normalize();x.crossVectors(h.normal,z)}
   // The whole hand must find room there, from the heel to the tips, and a finger's breadth round it as well: then it lies on him and
   // not half over his edge. Where he is rounder than fingers can bend it does not lie either.
   const holds=(h:Hit,slack=0)=>{points(h,flat_,ask);return ([[-.050,0,.020],[.045,.036,.022],[.045,-.036,.022],[.100,.024,.036],[.100,-.024,.036],[.140,0,.062],[.020,.074,.048],[.020,-.074,.048],[.050,.108,.085],[.050,-.108,.085]] as const).every(([a,b,most])=>{const q=cast(o.to.copy(h.at).addScaledVector(flat_,a).addScaledVector(ask,b));return !!q&&q.region!=='poll'&&q.region!=='face'&&q.region!=='legs'&&Math.abs(o.to.subVectors(q.at,h.at).dot(h.normal))<most+.014*slack&&q.normal.dot(h.normal)>(Math.abs(b)>.1?.30:.60)-.16*slack})}
   // How the skin lies under the whole of it, from the heel to the knuckles and from side to side.
   const leans=(h:Hit,z:T.Vector3,x:T.Vector3,o:T.Vector3)=>{for(const [i,[a,b]] of ([[-.042,0],[.062,0],[0,.034],[0,-.034]] as const).entries()){const q=cast(gap_.copy(h.at).addScaledVector(z,a).addScaledVector(x,b));if(q&&Math.abs(gap_.subVectors(q.at,h.at).dot(h.normal))<.040)ends_[i].copy(q.at);else ends_[i].copy(h.at).addScaledVector(z,a).addScaledVector(x,b)}
    o.subVectors(ends_[1],ends_[0]).cross(gap_.subVectors(ends_[2],ends_[3])).normalize();return o.dot(h.normal)<.5?o.copy(h.normal):o}
   // How far each finger will have to close there, before it is there: a hand that comes down on something round is round already.
   const fits_=(h:Hit)=>{points(h,flat_,ask);const n=leans(h,flat_,ask,theirs);flat_.addScaledVector(n,-flat_.dot(n)).normalize();ask.crossVectors(n,flat_)
    for(let k=0;k<5;k++){const q=cast(o.to.copy(h.at).addScaledVector(flat_,[.055,.104,.112,.104,.088][k]).addScaledVector(ask,[.050,.024,.003,-.017,-.036][k]*way)),off=q?o.to.subVectors(q.at,h.at).dot(n):0;o.goals[k]=Math.max(-28,Math.min(24,-Math.max(-.05,Math.min(.05,off))/(k?.085:.055)*57.3-(k?6:0)))}}
   // Whoever bends down to a leg needs it for himself, on his own knee.
   if(e[9]>(o.on>.02?.56:.50))near=undefined;if(!near&&o.on<=.02&&!o.holds){left.show(false);felt?.lay(1);return}
   if(strap(near,crosses,dt,head))return
   // He breathes, leans and nods, and the hand goes with the hair it lies on.
   if(o.tied&&carry&&o.on>.02)o.held.copy(carry(o.rest)).add(o.gap)
   // It is not laid down there and forgotten. After a while it goes along his hair for a hand's breadth, comes off him, and lies down where it was.
   o.lain=o.tied&&o.on>.98?o.lain+dt:0;o.pet=o.lain%5.6-3.1;const slides=o.pet>0?o.pet<1.35?soft(o.pet/1.35):1-soft((o.pet-1.35)/.85):0,lifts=o.pet>1.35&&o.pet<2.2?Math.sin(Math.PI*(o.pet-1.35)/.85):0
   o.seek-=dt;let lies=o.on>.02?cast(o.held):undefined
   // He may draw away from under it faster than it leaves. Then it goes from where it was.
   if(lies)o.skin=lies;else if(o.on>.02&&o.skin)lies={...o.skin,at:o.held.clone()}
   // Where it lies at least three fingers and the palm feel him. It finds out in half a second, and where that is not so it does not stay.
   const settled=o.u>=1&&o.on>.98;o.stood=settled&&o.gaps.filter(g=>Math.abs(g)<.0055).length<3?o.stood+dt:0;o.turn=(o.turn+1)%60
   if(settled&&lies&&o.turn%8===0)o.fits=holds(lies,1);if(!settled)o.fits=true
   const bad=o.u>=1?against(lies,true)>=9||!o.fits||o.stood>.45:o.on<=.02;o.lost=bad&&o.on>.02?o.lost+dt:0
   if(near&&bad&&!o.leaves&&o.seek<=0&&(o.u>=1||o.on<=.02)){
    o.seek=.18;const found:[number,Hit][]=[]
    for(const a of wide<1?[-.19,-.14,-.09,-.03,.04]:[-.38,-.30,-.23,-.13,0])for(const b of wide<1?[.30,.25,.20,-.21,-.27,-.33,-.40]:[.27,.16,.04,-.07,-.19,-.31,-.42]){const h=cast(go(near,a*way,b,o.want)),c=against(h,false);if(c<9)found.push([c,h!])}
    found.sort((a,b)=>a[0]-b[0]);// Of the places where it has room the one where it can lie flat. Where the fingers would have to close like a claw it does not go.
    let best:Hit|undefined,least=9;for(const [c,h] of found.slice(0,14))if(c<least&&holds(h)){fits_(h);const bends=o.goals.slice(1).reduce((s,g)=>s+Math.abs(g+6),0)/4,cost=c+.016*bends;if(Math.max(...o.goals.slice(1))<15&&cost<least){least=cost;best=h}}
    // To a place beside it, it goes over the coat. To one farther away it does not fly: it goes out of the picture and comes again.
    if(best&&(o.on<=.02||best.at.distanceTo(o.held)<.24)){const first=o.on<=.02;o.from.copy(first?best.at:o.held);o.goal.copy(best.at);o.u=first?1:0;o.held.copy(o.from);o.tied=false;o.stood=0;fits_(best);if(first){o.on=.021;for(let k=0;k<5;k++)o.yields[k]=o.goals[k];o.skin=best}lies=cast(o.held)??best}
   }
   if(o.u<1){o.u=Math.min(1,o.u+dt/.64);o.held.lerpVectors(o.from,o.goal,soft(o.u));lies=cast(o.held)??lies}
   else if(lies&&!o.tied&&carry){o.rest.copy(lies.rest);o.gap.subVectors(lies.at,carry(o.rest));o.tied=true}
   // It leaves him when there is no work, when he has gone from under it, and when there is no good place left for it. It never waits in the air
   // beside him: once it goes it goes all the way, over the lower edge of the picture, and it does not come back at once.
   if(!near||o.lost>.18||!lies||near.distanceTo(o.held)<.12||o.u<1&&near.distanceTo(o.goal)<.17)o.leaves=o.on>.02
   o.on=o.on<=.02?0:clip(o.on+(o.leaves?-dt/.48:dt/.50))
   if(slides>0&&lies&&!o.leaves){const goes=cast(ask.copy(o.held).addScaledVector(lies.lay,.050*slides));if(goes&&goes.region!=='legs'&&goes.normal.dot(lies.normal)>.6)lies=goes}
   if(o.on<=.02||!lies){left.show(false);felt?.lay(1);o.on=0;o.u=1;o.tied=false;if(o.leaves)o.seek=2.2;o.leaves=false;o.stood=0;return}
   const up=Math.max(Math.sin(Math.PI*clip(o.u)),.30*lifts),away=(1-clip((o.on-.02)/.98))**2
   // It lies as the skin under the whole of it lies, from the heel to the knuckles and from side to side, not as the one point under its middle.
   points(lies,z,x);if(away<.6)leans(lies,z,x,flat_);else flat_.copy(lies.normal)
   o.normal.lerp(flat_,o.on<.1?1:Math.min(1,dt*9)).normalize();y.copy(o.normal);z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   at.copy(lies.at).addScaledVector(y,-.0062*(1-up)*(1-away)+.045*up+.030*Math.sin(Math.PI*Math.sqrt(away)));// It comes from below the picture and goes back there, in one reach.
   at.lerp(belowAt(camera,other_(),lies.at,to),away);to.copy(z);// On its way the fingers go ahead and the back of the hand is up, as in every reach.
   if(away>.01){to.lerp(mine.subVectors(lies.at,shoulder).normalize(),Math.min(1,away*2.2)).normalize();y.lerp(bent.set(e[4],e[5],e[6]),Math.min(.85,away*1.8)).addScaledVector(to,-y.dot(to)).normalize()}
   if(up>.01)to.addScaledVector(y,.25*up).normalize();out.copy(y).addScaledVector(to,-.25*up).normalize()
   const press=(1-up)*(1-away)*.55,free_=Math.max(.6*up,.8*Math.min(1,away*2));if(shove)shoulder.addScaledVector(shove,.85);left.show(true);left.lay({at,to,out,shoulder,body:chestAt(camera,other_(),body),pole:pole.set(0,-1,0).addScaledVector(x,.60*way).addScaledVector(o.normal,.30).addScaledVector(shove??ask.set(0,0,0),6),off:o.normal,shapes:{feel:{by:1-free_,round:.35},rest:free_},press,yields:o.yields,seconds:clock})
   // Each finger closes until it feels him. One of them asks in every picture, so it is a fifth of a second for all.
   const touches=up<.40&&away<.16;if(touches)for(let n=0;n<2;n++){
    const k=o.next=(o.next+1)%5,pad=left.hand.pad(k,ask),q=cast(pad);if(!q){o.gaps[k]=.05;continue}
    const gap=o.gaps[k]=pad.sub(q.at).dot(q.normal);o.tips[k].copy(q.rest);if(Math.abs(gap)<.09)o.yields[k]=Math.max(-30,Math.min(20,o.yields[k]+Math.max(-14,Math.min(14,(gap+.0012)/(k?.085:.055)*57.3))*(1-Math.exp(-dt*13))))
   }else{o.gaps.fill(.05);for(let k=0;k<5;k++)o.yields[k]+=(o.goals[k]-o.yields[k])*(1-Math.exp(-dt*7))}
   felt?.lay(1,{at,to,out,elbow:left.elbow,side:other_(),press:press*1.7,what:'flat',hit:up<.1&&away<.1?lies:undefined,...(touches?{tips:o.tips.map((rest,k)=>({rest,at:left.hand.pad(k,V()),on:clip(1.4-Math.abs(o.gaps[k])/.006)*(1-away*6)}))}:{})})
  },
  // The left hand round the front of a hoof, from below.
  hold(hoof?:T.Matrix4){
   if(!hoof){if(other.hoof){other.hoof=0;left.show(false);other.on=0}return}
   if(other.holds){collar?.give(other.holds,0);other.holds=other.shut=0}other.hoof=1;// It comes from the left, whichever foot it is, and the fingers go round the toe to the right.
   const e=camera.matrixWorld.elements,way=(e[0]*hoof.elements[8]+e[1]*hoof.elements[9]+e[2]*hoof.elements[10])<0?-1:1
   at.set(.070,.014,-.022*way).applyMatrix4(hoof);to.set(.18,.06,way).normalize().transformDirection(hoof);out.set(1,.05,-.18*way).normalize().transformDirection(hoof)
   left.show(true);left.lay({at,to,out,shoulder:shoulderAt(camera,other_(),at,shoulder),body:chestAt(camera,other_(),body),shapes:{under:{by:.42,round:.055},wrap:{by:.58,round:.050}},press:.8,seconds:clock});felt?.lay(1)
  },
  dispose(){world.remove(root);for(const f of fills)f.drop();rightArm.dispose();leftArm.dispose();felt?.dispose();collar?.dispose()}
 }
}
