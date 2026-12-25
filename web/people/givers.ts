// The people of the prize-giving, in the frame of the horse whose rider is honoured: a lady of
// the committee, the president of the show and a young steward with the tray. They have
// walked up when his picture begins. She takes the rosette off the tray, goes to the horse's head, where the
// horse knows about her before she is there, and pins it to the end of the browband. The president
// holds his hand up to the rider. Then they stand clear, she claps, and he has something to
// say about it to whoever stands beside him.
//
//   const g=givers(scene,{actor,rosette,low,times:{you,next,end}})     once the pair and its rosette are there
//   g.pose(seconds,place,eye,rider)      before each picture; g.reach says where his hand is; g.drop() at the end
//
// Nobody moves at the same time as another, nobody goes behind a horse, and all of it is
// a function of the seconds. The bodies come from public/crowd/givers.bin, only when a ceremony is ahead.
import * as T from 'three'
import type {Mood,Way} from '../horse/reactions'
import {load,packOf} from './cast-body'
import {ahead,clap,clip,ease,mix,path,rig,steps,swell,toward,tread,type Doing,type Hold,type Look,type Path,type Person,type Place,type Rig,type Turn} from './cast-rig'
import {Joy,Warm,Worry,talks} from './cast-say'
import {moment} from './ride-moments'
import type {Sees} from './ride-pose'

const {PI,sin,cos,max,min,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const crew=['madame','president','steward'] as const
let coming:Promise<void>|undefined,failed=false
// They come with the first ceremony. `giversPending` is true while a picture should still wait for them.
export const fetchGivers=()=>coming??=load('./crowd/givers.bin').catch(e=>{failed=true;console.warn('Nobody hands over the prize: '+(e as Error).message)})
export const giversReady=()=>crew.every(w=>packOf(w))
let asked=0
export const giversPending=()=>{if(giversReady()||failed)return false;void fetchGivers();asked||=performance.now();return performance.now()-asked<6000}

const HEEL=.185                                    // how much steeper her foot stands, tools/assets/people/givers.py
const people:Record<typeof crew[number],Person>={
 madame:{who:'madame',heel:HEEL,ball:.126,wide:.066,apart:.085,beat:.31,slack:.004},
 president:{who:'president',ball:.142,wide:.105,belly:.055,apart:.135,beat:.77,slack:.006},
 steward:{who:'steward',ball:.146,wide:.085,apart:.10,beat:.12,slack:.003}}
// Seconds of the ceremony: when the picture of the rider begins, when the next one begins, when it is over.
export type Times={you:number,next:number,end:number}
export type Reach={at:T.Vector3,up:number,held:number} // the middle of his palm in the world, how far it is up, and how much of a handshake it is
export type Givers=ReturnType<typeof givers>
// Everything that happens has its second here, so that whoever films it can ask.
export function score({you,next}:Times){
 const long=min(4.2,next-you),pin=you+.20*long+.30,free=pin+.62,up=free+.02,hold=up+.55,down=max(hold+.85,you+long-.10)
 return {take:you-1.15,go:you-.87,pin,free,back:down+.62,step:pin-.30,up,hold,down,away:down+.05,clap:down+2.75,word:down+4.0}
}
// Where they stand. The tray keeps clear of the lens at the horse's head.
const spots={tray:[.74,-2.10],waits:[1.26,-1.34],pins:[1.06,-.475],clear:[1.36,-1.52],his:[-.04,-1.60],hand:[.50,-.92],off:[-.06,-1.70]} as const
export function givers(world:T.Object3D,{actor,rosette,low=false,times,place:rank=1}:{actor:{horse:T.SkinnedMesh,way:Way},rosette?:T.Object3D,low?:boolean,times:Times,place?:number}){
 const s=score(times),[lady,his,boy]=crew.map(w=>rig(world,people[w],low)),shadows=[lady,his,boy].map(()=>tread(world)),tray=traySet(rank),poll=actor.horse.skeleton.getBoneByName('Poll')!
 world.add(tray.root)
 const at=(k:keyof typeof spots,turn:number)=>({x:spots[k][0],z:spots[k][1],turn}),faces=(k:keyof typeof spots,x:number,z:number)=>toward(x-spots[k][0],z-spots[k][1])
 // They come from his side, across the grass, and not in one line.
 const from=(k:keyof typeof spots,lag:number,d:number):{x:number,z:number,turn:number}=>({x:spots[k][0]+.50*d+lag,z:spots[k][1]-.87*d,turn:toward(-.50*d-lag,.87*d)})
 const P:Record<string,Path>={
  madame:path([{at:s.take-.70-4.6,...from('waits',.30,5.7)},{at:s.take-.60,go:s.go,...at('waits',faces('waits',.80,-1.75))},{at:s.pin-.36,go:s.back,...at('pins',toward(.86,.50)),soft:.36},{at:s.back+2.0,...at('clear',faces('clear',.05,.15)),back:true}]),
  president:path([{at:s.take+.10-4.4,...from('his',-.45,5.0)},{at:s.take+.25,go:s.step,...at('his',faces('his',.35,.4))},{at:s.step+1.0,go:s.away,...at('hand',faces('hand',.16,.1)),soft:.36},{at:s.away+1.7,...at('off',faces('off',.75,.45)),back:true}]),
  steward:path([{at:s.take-1.05-4.6,...from('tray',.05,5.5)},{at:s.take-.85,...at('tray',faces('tray',.98,0)),soft:.7}])}
 const S=Object.fromEntries(Object.entries(P).map(([k,w])=>[k,steps(w,-1.4,times.end+2,k==='steward'?.55:k==='madame'?.47:.58,people[k as 'madame'].wide,k==='president'?1:0)]))
 // ---- What moves while they are there, in the frame of the horse.
 const pinned=rosette?.matrix.clone(),keep=rosette?{p:rosette.position.clone(),q:rosette.quaternion.clone()}:undefined,frame=new T.Matrix4(),back=new T.Matrix4(),bridle=new T.Matrix4(),head=new T.Matrix4()
 const seat=V(1.176,1.95,-.12),out=V(0,0,-1),upward=V(0,1,0),cheek=V(1.20,1.74,-.13),eyeOf=V(1.24,1.86,-.10),rider=V(-.02,2.42,0),lens=V(3,1.6,-3),nose=V(1.55,1.45,0)
 const reach:Reach={at:V(),up:0,held:0}
 const trayAt=(t:number)=>{const b=P.steward(t),sway=.006*sin(t*1.7),c=cos(b.turn),z=sin(b.turn),d=.395+.004*sin(t*.9);return {p:V(b.x+c*d,1.045+sway+.012*sin(t*5.7)*moving(P.steward,t),b.z-z*d),turn:b.turn}}
 const onTray=(t:number,x:number,y:number,z:number)=>{const q=trayAt(t),c=cos(q.turn),n=sin(q.turn);return V(q.p.x+c*x+n*z,q.p.y+y,q.p.z-n*x+c*z)}
 const own=(me:Rig,p:T.Vector3)=>me.own(p),dir=(me:Rig,x:number,y:number,z:number)=>me.inward(V(x,y,z))
 // ---- Her hands. She holds the rosette by its lower edge, the fingers behind it and the thumb in front.
 const carried=(_t:number,me:Rig):Hold=>({at:me.chest(.30,1.20,.10),to:V(.42,.80,-.38),palm:V(-.72,.52,.22),reach:.14,off:.030,curl:-.05,thumb:.75,pinch:1,out:V(-.45,-1,.42)})
 const picks=(t:number,me:Rig):Hold=>({at:own(me,onTray(t,.032,.058,.10)),to:dir(me,-.55,.10,-.75),palm:V(-.15,1,.05),reach:.14,off:.030,curl:-.05,thumb:.6,pinch:.7,out:V(-.4,-.8,.6)})
 const pins=(t:number,me:Rig):Hold=>{const push=.026*(1-ease((t-s.pin)/.22))+.004*sin((t-s.pin)*15)*swell(t-s.pin,.62,.1,.2);return {at:own(me,seat.clone().addScaledVector(out,.004+push)),to:dir(me,upward.x-.12-.35*out.x,upward.y-.35*out.y,upward.z+.10-.35*out.z),palm:dir(me,out.x,out.y,out.z),reach:.14,off:.030,curl:-.05,thumb:.75,pinch:1,out:V(-.15,-1,.55)}}
 const steadies=(_t:number,me:Rig):Hold=>({at:own(me,cheek),to:dir(me,.30,.92,.10),palm:dir(me,.05,.05,1),reach:.13,off:.016,curl:.22,thumb:.25,out:V(-.2,-1,-.5)})
 const strokes=(t:number,me:Rig):Hold=>({...steadies(t,me),at:own(me,cheek.clone().add(V(.012*sin(t*5),.035*cos(t*5)-.02,0)))})
 // Done: the fingers close, the hand comes away from it and down.
 const opens=(_t:number,me:Rig):Hold=>({at:own(me,seat.clone().addScaledVector(out,.11).addScaledVector(upward,-.17)),to:dir(me,.35,.55,.25),palm:dir(me,.30,-.55,.65),reach:.10,off:.013,curl:.42,thumb:.15,out:V(-.2,-1,.5)})
 const folds=(j:number)=>(t:number,me:Rig):Hold=>({at:me.chest(.215,1.10+.004*sin(t*1.7),j?.035:-.030),to:V(.25,.12,j?-1:1),palm:j?V(-1,.10,0):V(-1,-.1,0),reach:.10,off:.012,curl:.38,thumb:.4,out:V(-.4,-1,j?.7:-.7)})
 const ladyRight:Turn[]=[[-9,1,folds(1)],[s.take-.48,.48,picks],[s.take+.05,.40,carried],[s.pin-.62,.62,pins],[s.free,.42,opens],[s.free+.36,.80,()=>undefined],[s.clap-.7,.6,(t,me)=>clap(t,2.55,1,me,1.40)],[s.clap+6.5,.8,folds(1)]]
 const ladyLeft:Turn[]=[[-9,1,folds(0)],[s.take-.30,.6,()=>undefined],[s.pin-.80,.62,steadies],[s.free+.25,.40,strokes],[s.back-.15,.75,()=>undefined],[s.clap-.7,.55,(t,me)=>clap(t,2.55,0,me,1.40)],[s.clap+6.5,.8,folds(0)]]
 const face=(me:Rig)=>()=>me.eye.clone().add(V(0,-.03,0)),far=()=>V(9,1.2,-4)
 const ladyLooks:Look[]=[[-9,.5,()=>rider],[s.take-1.5,.5,t=>onTray(t,0,.02,0)],[s.take+.12,.6,()=>eyeOf],[s.pin-.55,.4,()=>seat],[s.free+.10,.45,()=>rider],[s.back+.35,.5,()=>nose],[s.back+1.15,.6,()=>rider],[s.word+.45,.6,face(his)],[s.word+2.3,.7,()=>rider]]
 // ---- His. One hand up to the rider, open, and it waits there.
 const offered=(t:number,me:Rig):Hold=>{const shake=.020*sin((t-s.hold)*13)*swell(t-s.hold-.18,.80,.15,.35);return {at:own(me,V(.30,1.63+shake,-.47)),to:dir(me,-.22,.62,.72),palm:dir(me,.93,.22,.05),reach:.10,off:.02,curl:mix(.24,.46,swell(t-s.hold-.05,s.down-s.hold+.1,.25,.3)),thumb:.25,out:V(-.1,-1,.45)}}
 const lapel=(_t:number,me:Rig):Hold=>({at:me.chest(.245,1.13,-.035),to:V(.30,-.10,1),palm:V(-1,.05,.15),reach:.10,off:.014,curl:.34,thumb:.5,out:V(-.4,-1,-.75)})
 const behind=(j:number)=>(_t:number,me:Rig):Hold=>({at:me.chest(-.185,.93+.02*j,j?.02:-.02),to:V(-.1,-.35,j?-1:1),palm:V(-1,.15,0),reach:.08,curl:.5,thumb:.4,out:V(-1,-.4,j?.6:-.6)})
 const saying=(_t:number,me:Rig):Hold=>({at:me.chest(.34,1.17+.02*sin(_t*3.1),.17),to:V(.85,.30,-.25),palm:V(-.1,.75,-.65),reach:.10,curl:.24,thumb:.1,out:V(-.6,-1,.4)})
 const hisRight:Turn[]=[[-9,1,()=>undefined],[s.take-.2,.8,behind(1)],[s.up-.42,.95,offered],[s.down,.75,()=>undefined],[s.clap+.55,.6,(t,me)=>clap(t,1.9,1,me,1.36,1.15)],[s.word,.7,saying],[s.word+1.9,.7,(t,me)=>clap(t,1.9,1,me,1.36,1.15)],[s.word+7,.9,()=>undefined]]
 const hisLeft:Turn[]=[[-9,1,()=>undefined],[s.take-.1,.8,behind(0)],[s.step+.1,.8,lapel],[s.down+.2,.8,()=>undefined],[s.clap+.55,.6,(t,me)=>clap(t,1.9,0,me,1.36,1.15)],[s.word,.8,lapel],[s.word+1.9,.7,(t,me)=>clap(t,1.9,0,me,1.36,1.15)],[s.word+7,.9,()=>undefined]]
 const hisLooks:Look[]=[[-9,.5,()=>rider],[s.take,.5,()=>seat],[s.up-.55,.5,()=>rider],[s.away+.55,.6,()=>eyeOf],[s.away+1.5,.6,()=>rider],[s.word-.1,.5,face(lady)],[s.word+2.0,.7,()=>rider]]
 // ---- The boy with the tray. He has been told four times not to drop anything.
 const rim=(j:number)=>(t:number,me:Rig):Hold=>({at:own(me,onTray(t,-.050,-.004,(j?1:-1)*.215)),to:V(.80,.02,(j?-1:1)*.42),palm:V(0,1,(j?-1:1)*.10),reach:.10,off:.010,curl:.16,thumb:.9,out:V(-.6,-1,(j?1:-1)*.55)})
 const boyLooks:Look[]=[[-9,.5,()=>eyeOf],[s.take-1.0,.4,t=>onTray(t,0,0,0)],[s.take+.45,.5,()=>seat],[s.free+.35,.6,()=>rider],[s.hold+.3,.4,t=>onTray(t,0,0,0)],[s.hold+1.0,.5,()=>rider],[s.clap+1.4,.5,far],[s.clap+2.6,.6,face(lady)],[s.clap+4.2,.6,()=>rider]]
 // ---- The horse knows about it: the head comes down and round to her, one ear is with her, and it blinks when she is at the strap.
 const way=actor.way,before=way.follow;let now=0
 way.follow=(st,revision,clock)=>{
  before?.(st,revision,clock);const m=way.mood as Mood,w=ease((now-times.you+1.5)/1.1)*(1-ease((now-s.free-.6)/1.6)),touch=swell(now-s.pin+.05,1.1,.14,.5);if(w<=0&&touch<=0)return
  m.neck=mix(m.neck,-.20,w);m.bend=mix(m.bend,.17,w);m.head+=.03*w-.05*touch;m.lid+=.30*touch;m.ears[0]=mix(m.ears[0],-.85+.45*touch,w);m.ears[1]=mix(m.ears[1],.28,w*.8);m.nostril+=.18*w
 }
 const doing=(t:number):[Rig,Doing][]=>{
  const wary=ease((t-s.go)/.5)*(1-ease((t-s.pin)/.4)),lent=swell(t-s.pin+.62,1.75,.55,.6),glad=ease((t-s.free+.1)/.7),told=swell(t-s.word-.75,2.3,.25,.9),given=swell(t-s.up+.5,s.down-s.up+1.1,.6,.7),say=swell(t-s.word-.1,1.75,.2,.3)
  return [
   [lady,{path:P.madame,steps:S.madame,right:ladyRight,left:ladyLeft,looks:ladyLooks,lean:.02+.130*lent-.035*wary,side:.020*sin(t*.31+1),chin:.02,tilt:.05*glad*(1-lent),arms:.8,
    face:f=>{f[Warm]=max(.35*(1-wary),.95*glad*(1-told));f[Worry]=.42*wary;f[Joy]=max(.30*glad*(1-told),.95*told);talks(f,t,s.free+.38,.75,1)}}],
   [his,{path:P.president,steps:S.president,right:hisRight,left:hisLeft,looks:hisLooks,lean:-.035+.10*given,side:.026*sin(t*.23+2),chin:.03,arms:.75,nod:-.055*swell(t-s.hold,.5,.2,.25)-.04*swell(t-s.hold-.5,.45,.2,.2),
    face:f=>{f[Warm]=.55+.35*given;f[Joy]=max(.75*given,.35*say);talks(f,t,s.hold+.15,.75,2);talks(f,t,s.word+.15,1.5,3)}}],
   [boy,{path:P.steward,steps:S.steward,right:[[-9,1,rim(1)]],left:[[-9,1,rim(0)]],looks:boyLooks,lean:-.025,side:.014*sin(t*.27+3),arms:0,sway:.5,
    face:f=>{f[Worry]=.55*(1-ease((t-s.take-.1)/.8));f[Warm]=.75*ease((t-s.free-.4)/.9);f[Joy]=.30*swell(t-s.clap-2.7,1.8,.4,.8)}}]
  ]
 }
 const M=new T.Matrix4(),turned=new T.Quaternion(),X=V(),U=V(),Z=V()
 const self={
  score:s,reach,people:[lady,his,boy] as const,
  // `t` the seconds of the ceremony, `h` where the horse stands and which way it looks (angle about Y), `eye` the lens and
  // `saddle` what they look up to: the face of the rider, in the world.
  pose(t:number,h:Place,eye:T.Vector3,saddle?:T.Vector3){
   now=t;frame.makeRotationY(h.turn).setPosition(h.x,0,h.z);back.copy(frame).invert()
   actor.horse.updateWorldMatrix(true,false);poll.updateWorldMatrix(true,false);head.copy(back).multiply(poll.matrixWorld)
   if(pinned&&keep){bridle.compose(keep.p,keep.q,V(1,1,1)).premultiply(head);bridle.extractBasis(X,U,Z);seat.setFromMatrixPosition(bridle);upward.copy(U).normalize();out.copy(Z).normalize()}
   cheek.set(1.215,1.775,-.118).applyMatrix4(head);eyeOf.set(1.24,1.90,-.10).applyMatrix4(head);nose.set(1.42,1.60,-.04).applyMatrix4(head)
   // Bones of the horse rest in the frame of the horse: a place at rest goes with its bone.
   if(saddle)rider.copy(saddle).applyMatrix4(back);lens.copy(eye).applyMatrix4(back)
   for(const [i,[me,d]] of doing(t).entries()){const p=me.pose(t,d,h,eye.distanceTo(V(h.x,1.2,h.z)));shadows[i].set(p.feet,h,me.person.ball)}
   const b=trayAt(t);tray.root.position.copy(b.p).applyMatrix4(frame);tray.root.rotation.set(.012*sin(t*1.1),h.turn+b.turn,.010*sin(t*1.4+1))
   // The rosette is on the tray, then in her fingers, then on the bridle.
   if(rosette&&keep){
    const lifted=t>=s.take+.02
    if(t>=s.pin+.25){rosette.position.copy(keep.p);rosette.quaternion.copy(keep.q)}
    else{
     const q=trayAt(t),k=lifted?ease((t-s.take-.02)/.24):0
     M.makeRotationY(q.turn-PI/2).multiply(new T.Matrix4().makeRotationX(-.95)).setPosition(onTray(t,.045,.055,.10)).premultiply(back.copy(head).invert()).decompose(rosette.position,rosette.quaternion,Z)
     if(k){M.copy(lady.held(1,.14,.030)).premultiply(back).decompose(X,turned,Z);rosette.position.lerp(X,k);rosette.quaternion.slerp(turned,k)}
     if(t>s.pin){const k=ease((t-s.pin)/.25);rosette.position.lerp(keep.p,k);rosette.quaternion.slerp(keep.q,k)}
    }
   }
   reach.at.copy(his.hands[1]).applyMatrix4(frame);reach.up=swell(t-s.up+.42,s.down-s.up+.95,.9,.6);reach.held=swell(t-s.hold,s.down-s.hold,.2,.2)
  },
  show(yes:boolean){for(const p of [lady,his,boy])p.show(yes);for(const q of shadows)q.show(yes);tray.root.visible=yes},
  drop(){way.follow=before;if(rosette&&keep){rosette.position.copy(keep.p);rosette.quaternion.copy(keep.q)}for(const p of [lady,his,boy])p.drop();for(const q of shadows)q.drop();tray.drop()}
 }
 void abs;void clip;void ahead
 return self
}
// For the prize-giving as it is filmed (web/show/honour/stage.ts): the pair, its rosette, where it stands and the
// shots in their order. In the one picture without movement his hand is up to the rider.
export function attend(world:T.Object3D,o:{actor:{root:T.Object3D,horse:T.SkinnedMesh,way:Way,face:T.Object3D},ribbon?:{root:T.Object3D},place:number,s:Float32Array,cuts:readonly {shot:string,long:number}[]}){
 if(!giversReady())return
 const from=(shot:string)=>{let at=0;for(const c of o.cuts){if(c.shot===shot)return at;at+=c.long}return at},you=from('you'),one=o.cuts.length===1,long=one?4.2:o.cuts.find(c=>c.shot==='you')?.long??4,h={x:o.s[1],z:-o.s[2],turn:PI/2-o.s[3]},face=V()
 const g=givers(world,{actor:o.actor,rosette:o.ribbon?.root,times:{you,next:you+long,end:o.cuts.reduce((t,c)=>t+c.long,0)},place:o.place})
 // The rider leans down to the hand that is held up to him: his own takes it .75 s into the moment (ride-moments.ts).
 const thanks=(at:number)=>{const t=at-g.score.hold+.75;if(t>0&&t<3.2)moment(o.actor,'taken',t,{to:g.reach.at});else moment(o.actor)}
 // What the rider has eyes for: the rosette on its way to the bridle, then the face of the man whose hand it is. From one to the
 // other they go in a blink, and when he steps back they are free again.
 const sees={at:V(),much:0} satisfies Sees,watch=(at:number)=>{
  const s=g.score,his=at>s.up-.12,hers=o.ribbon?.root;sees.much=his?1-ease((at-s.down-.70)/.45):.9*ease((at-s.take+.1)/.5)
  if(his||!hers)sees.at.copy(g.people[1].eye).applyMatrix4(ground);else hers.getWorldPosition(sees.at)
  o.actor.root.userData.sees=sees
 },ground=new T.Matrix4().makeRotationY(h.turn).setPosition(h.x,0,h.z)
 return {...g,drop(){moment(o.actor);o.actor.root.userData.sees=undefined;g.drop()},pose:(at:number,eye:T.Vector3)=>{thanks(one?g.score.hold+.5:at);watch(one?g.score.hold+.5:at);o.actor.face.updateWorldMatrix(true,false);g.pose(one?g.score.hold+.5:at,h,eye,face.setFromMatrixPosition(o.actor.face.matrixWorld))}}
}
const moving=(w:Path,t:number)=>{const a=w(t-.1),b=w(t+.1);return clip(Math.hypot(a.x-b.x,a.z-b.z)/.2)}

// ---- The tray: silver, a cloth of dark velvet in it, two rosettes that have still to go, a sash folded in three.
function traySet(rank:number){
 const root=new T.Group(),own:{dispose():void}[]=[],add=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);own.push(g);return o}
 const metal=new T.MeshStandardMaterial({color:0xc9c6bd,metalness:.85,roughness:.30}),velvet=new T.MeshPhysicalMaterial({color:0x101a33,roughness:.96,sheen:1,sheenRoughness:.4,sheenColor:new T.Color(.10,.13,.24)}),satin=new T.MeshPhysicalMaterial({roughness:.42,sheen:.5,sheenRoughness:.4,sheenColor:new T.Color(.5,.5,.5),vertexColors:true,side:T.DoubleSide});own.push(metal,velvet,satin)
 // The sides rise and roll over: one outline, drawn round the corners.
 const round=(w:number,d:number,r:number,n=5)=>{const out:[number,number][]=[];for(let c=0;c<4;c++)for(let i=0;i<=n;i++){const a=(c+i/n)*PI/2,sx=[1,-1,-1,1][c],sz=[1,1,-1,-1][c];out.push([sx*(w/2-r)+r*cos(a),sz*(d/2-r)+r*sin(a)])}return out}
 const rows:[number,number][]=[[-.150,.0],[-.030,.0],[-.012,.004],[-.002,.017],[.004,.021],[.010,.019],[.009,.015],[.002,.013],[-.010,-.003],[-.150,-.004]],P:number[]=[],I:number[]=[],outline=rows.map(([g])=>round(.31+2*g,.45+2*g,max(.004,.045+g))),n=outline[0].length
 rows.forEach(([,y],k)=>outline[k].forEach(([x,z])=>P.push(x,y,z)));for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();metal.side=T.DoubleSide;add(g,metal);add(new T.BoxGeometry(.285,.006,.425),velvet,0,.003,0)
 const tones=[0xa8231f,0x1d4f9a,0x2f7d46,0xc9992a],flat=(r:number,x:number,z:number,tone:number)=>{
  const p:number[]=[],c:number[]=[],ix:number[]=[],rows_:[number,number,number,T.Color][]=[[.016,.060,.0,new T.Color(tone)],[.014,.046,.005,new T.Color(0xf3efe6)],[.010,.032,.009,new T.Color(tone)]]
  for(const [r0,r1,y,col] of rows_){const m=88,b=p.length/3;for(let i=0;i<=m;i++)for(let k=0;k<2;k++){const f=i%4,a=(i+[-.1,.4,.2,-.5][f])/m*2*PI,q=(k?r1:r0)*r,up=[0,.0022,.0022,-.0008][f];p.push(cos(a)*q,y+up*(k?1:.4)+.001*(1-k),sin(a)*q);const w=(k?1.05:.62)*(f===0||f===3?.62:1);c.push(col.r*w,col.g*w,col.b*w);if(i<m&&!k){const o=b+2*i;ix.push(o,o+3,o+1,o,o+2,o+3)}}}
  const b=p.length/3,gold=new T.Color(0xd9a521);p.push(0,.0155,0);c.push(gold.r,gold.g,gold.b);for(let i=0;i<16;i++){const a=i/16*2*PI;p.push(cos(a)*.019*r,.010,sin(a)*.019*r);c.push(gold.r,gold.g,gold.b);ix.push(b,b+1+(i+1)%16,b+1+i)}
  // Two tails that lie on the velvet.
  for(const [turn,long,col] of [[.22,.16,new T.Color(tone)],[-.12,.145,new T.Color(0xf3efe6)]] as const){const o=p.length/3;for(let i=0;i<=5;i++)for(const k of [-1,0,1]){const u=.02+long*i/5,w=k*.014;p.push(-(u*cos(turn))+w*sin(turn),.0015+.0025*sin(i*1.3+turn*9)**2,u*sin(turn)+w*cos(turn));c.push(col.r*.85,col.g*.85,col.b*.85);if(i<5&&k<1){const v=o+3*i+k+1;ix.push(v,v+1,v+3,v+1,v+4,v+3)}}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);q.computeVertexNormals();add(q,satin,x,.0085,z)
 }
 const left=[1,2,3].filter(k=>k!==rank);flat(1,.055,-.005,tones[left[0]-1]);flat(1,.060,-.135,tones[left[1]-1])
 // The sash: broad silk with a stripe, folded over itself.
 {const p:number[]=[],c:number[]=[],ix:number[]=[],L=[new T.Color(0x14412f),new T.Color(0xd9d2be),new T.Color(0x8a1f24)];for(let f=0;f<3;f++)for(let i=0;i<=8;i++)for(let k=0;k<=6;k++){const u=i/8,v=k/6,e=abs(u-.5)*2,y=.0070+.0065*f+.0035*(1-e**6)+.0012*sin(v*9+f*2);p.push(-.125+.006*f+.085*v,y,-.17+.33*u+.004*sin(f*3));const col=L[v<.36||v>.64?0:v<.45||v>.55?1:2],w=.80+.20*sin(u*7+f);c.push(col.r*w,col.g*w,col.b*w);if(i<8&&k<6){const o=f*63+i*7+k;ix.push(o,o+7,o+1,o+1,o+7,o+8)}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);q.computeVertexNormals();add(q,satin)}
 return {root,drop(){root.removeFromParent();for(const o of own)o.dispose()}}
}
