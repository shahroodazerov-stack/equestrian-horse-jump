import {hindClearance} from './clearance'
import {hairMaterial,hairDepth} from './hair'
import {fit} from './fit'
import {coat} from '../content/coats'
import type {Horse} from '../content/wardrobe'
import * as T from 'three'
import {mesh,rand,clip,V} from './mesh'
import {gaits,type Gaits} from './horse/gait-trunk'
import {strands} from './horse/tail-strands'
import {builds,moved,plainBody,standard,type Build} from './horse/build'
import {careOf,straws,type Care} from './horse/care'
import {fleshOf,hangingRopes,horseOf,skinOf,STEP,lates,type Breeze,type Hanging} from './horse/tail-ropes'
import {hanks,hankOf,shapeOf} from './horse/tail-shape'
import {ropes,points} from './physics/tail'
import {fenceIn} from './jump/tail-calm'
import {flight as flown,fanned} from './horse/tail-flight'
import {worldModule} from './physics/module'
import {economy} from './lite'
import {wetNow} from './light/soak'
import {engineTail} from './engine/tail'
import {floorOf} from './horse/lying'
import {lateOf} from './engine/engine'

// The tail in three layers that share one set of curves: a dense heart of
// broad locks, finer locks over it, and single strands that
// run between them (horse/tail-strands.ts). There the broad locks are only the dark heart and
// end above the hocks: what one sees, and all of the lower third, is drawn strand by strand.
// Locks gather into wisps, wisps into seven uneven hanks, and each hank comes after the core in
// its own time (horse/tail-shape.ts). That is what opens the tail in every stride and closes it.
// Everything follows from phase and time, so a replay may run backwards.
//
// Bone and muscle reach a hand and a half into the tail. There it is slim, the
// hair lies close, and it points where the horse points it. Hair grows from it
// along its whole length. From where each lock leaves it, the lock only hangs
// from the dock and trails in the air. How a rope of hair of this length behaves
// behind a dock that rises and sinks 12 cm in every stride was worked out once,
// link by link with weight and wind: a wave of .3 radians in the middle and
// of .5 at the ends runs down it and arrives half a stride late.
//
// That is how it still goes far away, on LOW=1 and without world.wasm. Near the camera the dock
// alone is worked out, and from its end hang the nine ropes of web/physics/tail.ts
// (horse/tail-ropes.ts): each bundle of locks lies between the two nearest to it.
const LONG=1.265,DOCK=.199                       // metres; share of it that is bone. It ends a hand above the fetlock, as at a show: with 1.36 it swept the ground
const DX=fit.dock[0]-.012,DY=fit.dock[1]-.022
const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
const quietly={clamp:0,flag:0,swish:0}
// How far back the quarters reach at the height above the ground, every 5 cm.
const seat=[-.42,-.70,-.862,-.928,-.950,-.960,-.971,-.981,-.987,-.985,-.976,-.957,-.927,-.890,-.834,-.72]
// On a horse with fuller quarters they reach farther, and the place where the tail is set
// on has moved with them: seen from there, by the same bend as the skin (horse/build.ts).
// Without this the tail of the two round ones ran through the flesh for a hand's breadth.
const clear=.0045
function rump(b:Readonly<Build>){
 if(plainBody(b))return seat
 const at=moved(b,fit.dock),dx=at[0]-fit.dock[0],dy=at[1]-fit.dock[1],line=seat.map((x,i)=>moved(b,[x,.85+.05*i,0]))
 return seat.map((_,i)=>{
  const y=.85+.05*i+dy;let k=1;while(k<line.length-1&&line[k][1]<y)k++
  const [p,q]=[line[k-1],line[k]],f=clip((y-p[1])/Math.max(1e-4,q[1]-p[1]),-.5,1.5);return p[0]+(q[0]-p[0])*f-dx-clear
 })
}
// Nobody sees beyond this what hangs on ropes and what does not. Metres, through the lens of the game.
const NEAR=25
// How far down a lock no longer stands where it grew on the dock but where its ropes have it,
// and how much of its own width the ropes then make for it.
const WALKS=-2.21,TROTS=-1.08,CANTERS=-1.96              // when in the stride the dock is highest
const roped=(h:number)=>ease((h-DOCK)*LONG/.42),HELD=.62
export function plume(parent:T.Object3D,low:boolean,which=0,look?:Horse,build:Readonly<Build>=builds[which]??standard,care:Readonly<Care>=careOf(build),breeze?:Breeze){
 const own=horseOf(parent),behindHim=own&&!low?skinOf(own.body.geometry):undefined
 // Where the skin is there to be asked it says itself how far the quarters reach.
 const reachOf=behindHim?seat.map((x,i)=>i<2?x:Math.min(-.5,behindHim.back(.85+.05*i+parent.position.y,0,.01,.012))-parent.position.x):rump(build),sits=reachOf.slice(),behind=(y:number)=>{const s=clip((y-.85)/.05,0,14.999),i=Math.floor(s);return sits[i]+(sits[i+1]-sits[i])*(s-i)}
 // When he tucks his croup under him or lets it up, the flesh below the dock turns with the pelvis, by three
 // centimetres a hand's breadth down. Asked of the standing horse alone, the hair there ran under the skin.
 const pelvis=own?.body.skeleton.getBoneByName('Pelvis'),rest=parent.position.clone(),turned=new T.Matrix4(),spot=new T.Vector3(),seatX=new Float64Array(16),seatY=seatX.slice()
 // How far the pelvis has rolled against the back, nose up for more.
 const leans=()=>{
  if(!pelvis)return 0
  for(const o of [parent.parent!,parent])if(o.matrixAutoUpdate)o.updateMatrix()
  const e=turned.multiplyMatrices(parent.parent!.matrix,parent.matrix).invert().multiply(pelvis.matrix).elements;return Math.atan2(e[1],e[0])
 }
 const settle=(back:number,rise:number,much:number)=>{
  if(!pelvis||!much)return
  for(const o of [parent.parent!,parent])if(o.matrixAutoUpdate)o.updateMatrix()
  turned.multiplyMatrices(parent.parent!.matrix,parent.matrix).invert().multiply(pelvis.matrix)
  for(let i=0;i<16;i++){spot.set(reachOf[i]+rest.x,.85+.05*i+rest.y,rest.z).applyMatrix4(turned);seatX[i]=spot.x-back;seatY[i]=spot.y-rise}
  for(let i=0,k=1;i<16;i++){const y=.85+.05*i;while(k<15&&seatY[k]<y)k++;const f=clip((y-seatY[k-1])/Math.max(.01,seatY[k]-seatY[k-1]),-1,2);sits[i]=reachOf[i]+(seatX[k-1]+(seatX[k]-seatX[k-1])*f-reachOf[i])*much*ease((y-1.10)/.18)}
 }
 const random=rand(20542),count=low?60:264,n=low?13:21
 const geo=new T.BufferGeometry(),indices:number[]=[],colors:number[]=[]
 let pos=new T.BufferAttribute(new Float32Array(3*count*(n+1)*3),3).setUsage(T.DynamicDrawUsage)
 const {hair:{tail:palette,tip,silver=false},pied}=coat(look?.coat??'darkbay')
 const [er,eg,eb]=coat(look?.coat??'darkbay').coat,skin=new T.Color(1.1*er,1.1*eg,1.1*eb),sun=new T.Color(tip),hair=new T.Color(),snow=new T.Color(0xb9b2a4)
 // A tail cut level hangs in one straight line above the fetlocks.
 const level=look?.tail==='banged',full=look?.tail==='full'?1.2:1
 const fine=4*n,heart=Math.floor((low?.55:.34)*count)
 // Hair that has been brushed falls into bundles. They part from halfway down.
 const clumps=Array.from({length:low?12:25},(_,c)=>{
  const phi=c*2.39996323+.4*random(),dist=c?.34+.86*Math.sqrt(c/(low?11:24)):0
  const x=dist*Math.cos(phi),z=dist*Math.sin(phi),hank=c?hankOf((Math.atan2(x,-z)/(2*Math.PI)+1)%1):0
  return {phi,x,z,hank,pull:.12*((c*.382+.21)%1)**2.2,wave:random()*6.28,reach:.86+.175*random()**.7,drift:c?.014+.026*((c*.755+.4)%1):0,way:c*1.7+.6,group:c?1+c%6:0,tone:.70+.62*((c*.618+.2)%1)}
 })
 const uv:number[]=[],filament:number[]=[]
 const along=(j:number)=>(j/n)**(low?1.05:1.12)
 const locks=Array.from({length:count},(_,i)=>{
  const inner=i<heart,k=inner?i/heart:(i-heart)/(count-heart),phi=i*2.39996323
  const dist=i===0?0:inner?.78*Math.sqrt(k):.62+.42*Math.sqrt(random())
  // Where it grows: over the whole dock, thickest towards its end.
  const root=i===0?0:i%4===1?-.021+.05*random():DOCK*(inner?1.02*random()**.62:random()**.8)
  // The hair grows on the back and the sides of the dock. Below it is bare.
  const turn=((phi/Math.PI+1)%2+2)%2-1,sit=turn*1.95
  const x=dist*Math.cos(phi),z=dist*Math.sin(phi)
  let clump=clumps[0],best=9;for(const c of clumps){const d=(c.x-x)**2+(c.z-z)**2-c.pull+(i?.05*random():0);if(d<best&&(i>0||c===clumps[0])){best=d;clump=c}}
  const width=full*(low?.052+.020*random():inner?.031+.014*random():.010+.036*random()**2.4)
  const grown=clump.reach*(inner?.955+.05*random():.80+.23*random()**.6)
  const reach=i===0?level?.77:.985:level?Math.min(grown+.1,.775)+.010*Math.sin(83.367*i):Math.max(root+.42,grown+.35*(root-DOCK*.6))
  const tint=new T.Color(palette[i%6])
  // On a coloured horse white hair falls from the sides of the dock.
  if(pied&&Math.sin(phi+.6*dist)>(pied===2?.35:-.25))tint.copy(snow)
  const twist=1.1*(random()-.5),roll=.9*(random()-.5),stay=.15+.55*random(),wave=random()*6.28,curl=.6+.8*random(),bright=(inner?.66:.86)+.42*random()
  // One lock in six does not keep to its bundle and falls across the others.
  const crosses=!inner&&(i*.618+.05)%1<.17?.30:1
  const strip=random()*3,wide=(low?.34:.24)*(.8+.4*random())
  for(let j=0;j<=n;j++)for(let side=0;side<3;side++){
   const a=3*(i*(n+1)+j)+side
   const f=along(j),h=root+(reach-root)*f
   // The sun bleaches the ends, and most of all the hair that lies outside.
   const bleach=silver?(.10+.34*dist+.16*h+.29*h*dist+.08*Math.cos(3*phi+2*h)):.03*dist+.26*(.2+.8*dist)*clip((h-.25)/.75)**2
   // The first hair on the dock is still that of the croup, and the long hair comes out from under it.
   hair.copy(tint).lerp(sun,clip(bleach)).lerp(skin,h<.052?ease((.052-h)/.045)*(.35+.6*((i*.618)%1)):0)
   const tone=bright*(1+(clump.tone-1)*ease((h-.12)/.25))*(.80+.34*f)*(1+.07*Math.sin(8*h+phi))
   colors.push(tone*hair.r,tone*hair.g,tone*hair.b)
   uv.push(.93*dist+.016*side,.98*f)
   // Little light reaches the heart of the tail.
   filament.push(strip+wide*side/2,.066+(level?.74:.92)*f,1-(inner?.62-.42*k:.10)*ease(4*(h-root)+.2)*(1-.5*f))
  }
  const sections=Array.from({length:n+1},(_,j)=>{
   const f=along(j),h=root+(reach-root)*f,s=h*fine,index=Math.max(0,Math.min(fine-1,Math.floor(s)))
   const free=(h-root)*LONG,past=(DOCK+h-root)*fine,later=Math.min(fine-1,Math.floor(past))
   // Slim over the dock, widest at the hocks, then the bundles close.
   const open=ease(free/(low?.34:.46)),part=ease((h-.30)/.48)*(low?.86:.92)*(i?crosses:0)
   const {w,d}=shapeOf(h,full,low)
   const px=x+(clump.x+.12*(x-clump.x)-x)*part,pz=z+(clump.z+.12*(z-clump.z)-z)*part
   const crimp=(.012+.016*ease((h-.45)/.5)*(level?.4:1))*curl*open*Math.sin((6.5+5*((i*.755)%1))*h+wave)
   // The bundles wind slowly round each other on the way down, or all of them fall in one curve like the bristles of a broom.
   const away=clump.drift*ease((h-.22)/.45)*(level?.5:1),winds=clump.way+3.1*h
   const turned_=Math.atan2(z*w,-x*d)+(twist+roll*f)*ease(free/.3)
   return {f,h,index,a:s-index,later,b:past-later,frame:Math.max(0,Math.min(fine,Math.round(s))),
    // Leaves the line of the dock and hangs from the place where it grows.
    fall:ease(free/.24)*(i?stay:0),
    // The first hairs come out of the skin.
    under:.013*(1-ease(h*11))*(i?.6:1),
    q:(i?-.021:0)*Math.cos(sit)*(1-open)-d*px*open+crimp*Math.cos(wave*3)+away*Math.cos(winds),w:.024*Math.sin(sit)*(1-open)+w*pz*open+crimp*Math.sin(wave*3)+away*Math.sin(winds),
    outer:Math.hypot(px,pz)*open,open,near:1-ease(free/.11),roped:roped(h),
    r:.5*width*(.24+.76*ease(free/.22))*(1-.30*ease((f-.45)/.4))*(level?1:low?1-.93*ease((f-.52)/.44):1-.62*ease((f-.62)/.40)),
    // Everything about this place that no moment changes, so that a picture costs additions and no sines.
    co:Math.cos(turned_),si:Math.sin(turned_),sway:ease((h-.3)/.7),nq:0,nw:0,waves:[clump.wave-3.6*h,wave-13*h,clump.wave*1.7-3.1*h,wave*2-12*h,wave-9*h,clump.wave-15*h].flatMap(p=>[Math.sin(p),Math.cos(p)])}
  })
  // Lit as one rounded body, and each bundle as a smaller one on it.
  for(const S of sections){const even=1/Math.max(.018,Math.hypot(S.q,S.w));S.nq=S.q*even;S.nw=S.w*even}
  return {long:hanks[clump.hank].long,group:clump.group,tuft:clumps.indexOf(clump),dist,wide:width,sections,wave,clump:clump.wave,lag:i===0?0:.12+.70*dist*dist}
 })
 // The same as one row of numbers for every place of every lock, for the loop that runs through all of them in every picture.
 const EACH=30,fixed=new Float64Array(EACH*count*(n+1)),spots=new Int32Array(3*count*(n+1))
 locks.forEach(({sections},i)=>sections.forEach((S,j)=>{const k=i*(n+1)+j
  spots.set([3*S.index,3*S.later,9*S.frame],3*k);fixed.set([S.a,S.b,S.fall,S.open,S.sway,S.outer,S.q,S.w,S.under,S.r,S.near,S.h,S.roped,S.co,S.si,S.nq,S.nw,...S.waves,clip(S.h*5.5)*clip((.79-S.h)*4.3)],EACH*k)}))
 // First every lock with all its joints, then the same once more with half of them and flat: that is enough for the
 // shadow, and for the dark heart of the tail wherever single strands lie over it.
 const strips=(js:readonly number[],across:readonly number[])=>{for(let i=0;i<count;i++)for(let k=1;k<js.length;k++)for(let c=1;c<across.length;c++){const a=3*(i*(n+1)+js[k-1]),b=3*(i*(n+1)+js[k]),l=across[c-1],r=across[c];indices.push(a+l,b+l,b+r,b+r,a+r,a+l)}}
 const all_=Array.from({length:n+1},(_,j)=>j);strips(all_,[0,1,2]);const full_=indices.length;strips(all_.filter(j=>j%2===0||j===n),[0,2]);let first_=full_,many_=indices.length-full_
 // Which two of the eight outer ropes a bundle lies between, how far out, and how near to each.
 // The first of them hangs to his left, the third above, and so round.
 const strung=clumps.map(({x,z,hank},c)=>{const turn=(Math.atan2(x,-z)/(2*Math.PI)+1)%1,a=turn*8,i=Math.floor(a)%8,out=Math.min(1.1,Math.hypot(x,z));return {one:1+i,two:1+(i+1)%8,f:a-Math.floor(a),out,hank,late:(level?.65:1)*hanks[hank].late*(.45+.55*Math.min(1,out))*(.88+.24*((c*.618)%1))}})
 const middles=hanks.map((_,h)=>{const own=clumps.filter(q=>q.hank===h),n=Math.max(1,own.length);return {x:own.reduce((a,q)=>a+q.x,0)/n,z:own.reduce((a,q)=>a+q.z,0)/n}})
 const members=hanks.map((_,h)=>strung.flatMap((q,c)=>q.hank===h?[c]:[]))
 // The ropes hang from the end of the dock to the end of the hair.
 const lowest=level?.79:1,spare=economy(false);economy(spare)
 let hung:Hanging|undefined|false=spare?false:undefined,distance=0,nearest=Infinity
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('uv1',new T.Float32BufferAttribute(filament,3))
 const thin={value:1},tint=new T.Color(1,1,1),gloss=(silver?.8:1)*(1+.35*care.bloom)
 const o=mesh(parent,geo,hairMaterial({root:tint,tip:tint,own:true,cover:.33,gloss,thin,bare:low}));o.frustumCulled=false;o.name='Tail'
 // Under single strands, and there are some at every distance, only the short list of triangles is drawn, and only its corners
 // are worked out as soon as somebody looks. The long list is for whoever asks without a picture.
 let whole_=true
 const lens=V(),here=V()
 o.onBeforeRender=(_r,_s,camera)=>{const e=camera.projectionMatrix.elements;if(e[15])return;const far=lens.setFromMatrixPosition(camera.matrixWorld).distanceTo(here.setFromMatrixPosition(o.matrixWorld))/e[5];nearest=Math.min(nearest,far*2.3);whole_=false;geo.setDrawRange(first_,many_)}
 o.onBeforeShadow=()=>{geo.setDrawRange(first_,many_)}
 geo.setDrawRange(0,full_)
 o.customDepthMaterial=hairDepth(true)
 let nor=new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('normal',nor)
 // Which way the hair runs, for the glint across it.
 let flow=new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('flow',flow)
 const single=strands(o,{count,n,colors,gloss,level,heart,combed:care.bloom-.8*care.dust,full:full>1,locks,low}),straw=!low&&straws(o,care,single,2*(n+1),count,n)
 const P_=pos.array as Float32Array,N_=nor.array as Float32Array,F_=flow.array as Float32Array
 const ends=locks.map(()=>V())
 const {leg:limb,constrain,parts:bars}=hindClearance(),hocks=[V(9,.5,0),V(9,.5,0)]
 const leg=(i:number,points:T.Vector3[])=>{limb(i,points);hocks[i].copy(points[1])}
 const curves=single.data

 // A small family of curves keeps adjacent locks together. Recompute
 // them analytically so a seek never needs the previous frame.
 const bundles=[0,-.55,-.93,-.36,.28,.97,.62].map(lag=>({
  lag,guide:Array.from({length:n+1},()=>V()),line:Array.from({length:fine+1},()=>V())
 }))
 const guide=bundles[0].line,cx=new Float32Array(n+1),cy=cx.slice(),cz=cx.slice(),slid=cx.slice()
 const frames=guide.map(()=>({normal:V(),binormal:V(),fan:0,drift:0,burst:0}))
 const tangent=V(),m0=V(),m1=V()
 // One line for each bundle, and the last one for the middle of the tail.
 const stretch=3*(fine+1),middle=new Float64Array(stretch),spun=new Float64Array(stretch*Math.max(clumps.length,bundles.length)),laid=new Float32Array(3*(fine+1)),hung_=new Float32Array(3*points*clumps.length),whole=new Float32Array(3*points*hanks.length),asked={at:V(),along:V(),up:V()};let strungNow=false
 // How far the bundles stand from the core and how much a hank has gathered, at each of the twelve points.
 const wideAt=Array.from({length:points},(_,j)=>{const h=DOCK+(lowest-DOCK)*j/(points-1);return full**.5*(.30+.42*ease((h-.30)/.34)-.34*ease((h-.64)/.36))}),gather=wideAt.map((_,j)=>(level?.30:.74)*ease((j/(points-1)-.34)/.5))
 // How each wisp differs from the others of its hank, and where it is over a fence, seen from the middle of the tail.
 const wilful=clumps.map((_,c)=>c?2*((c*.618+.37)%1)-1:0),away_=new Float32Array(3*points*clumps.length),rolls=new Float64Array(2*(fine+1))
 const ropedAt=Array.from({length:fine+1},(_,j)=>roped(j/fine)),cross_=new Float64Array(9*(fine+1))
 // All of it in C++ if the engine is there, and then what is uploaded lies in its memory. The script from here on is for a browser without it.
 const engine=engineTail({count,joints:n+1,which,low,level,full,places:fixed,steps:spots,locks:locks.map(({group,tuft,wave,clump,dist,lag})=>[tuft,group,wave,clump,dist,lag]),
  wisps:strung.map(({one,two,f,out,hank,late},c)=>[clumps[c].x,clumps[c].z,hank,one,two,f,out,late,wilful[c]]),reach:reachOf,root:[DX,DY],rest,dock:parent,horse:own?.root,pelvis,flesh:low||spare?undefined:fleshOf(parent),air:breeze})
 if(engine){
  // The engine lays only the short list of triangles, two corners at every second joint. So that is all that there is, and all that is sent.
  const js=all_.filter(j=>j%2===0||j===n),keep=locks.flatMap((_,i)=>js.flatMap(j=>[3*(i*(n+1)+j),3*(i*(n+1)+j)+2])),faces:number[]=[],wide=2*js.length
  for(let i=0;i<count;i++)for(let k=0;k<js.length-1;k++){const a=wide*i+2*k;faces.push(a,a+2,a+3,a+3,a+1,a)}
  for(const name of ['color','uv','uv1']){const q=geo.getAttribute(name) as T.BufferAttribute,to=new Float32Array(keep.length*q.itemSize);keep.forEach((v,i)=>{for(let k=0;k<q.itemSize;k++)to[i*q.itemSize+k]=q.array[v*q.itemSize+k]});geo.setAttribute(name,new T.BufferAttribute(to,q.itemSize))}
  pos=new T.BufferAttribute(engine.position,3);nor=new T.BufferAttribute(engine.normal,4,true);flow=new T.BufferAttribute(engine.flow,4,true)
  for(const [name,q] of [['position',pos],['normal',nor],['flow',flow]] as const)geo.setAttribute(name,q.setUsage(T.DynamicDrawUsage))
  geo.setIndex(faces);first_=0;many_=faces.length;geo.setDrawRange(0,many_)
  engine.moved=()=>{pos.array=engine.position;nor.array=engine.normal;flow.array=engine.flow;single.moved(engine.curves)};single.moved(engine.curves)
  for(const q of [pos,nor,flow])lateOf(q,'array',engine.errand);single.late(engine.errand)
 }
 // A smooth curve through the links, so the hair never shows a corner.
 function smooth(g:T.Vector3[],line:T.Vector3[]){
  for(let j=0;j<n;j++){
   m0.subVectors(g[j+1],g[Math.max(0,j-1)]).multiplyScalar(j?.5:1);m1.subVectors(g[Math.min(n,j+2)],g[j]).multiplyScalar(j<n-1?.5:1)
   for(let i=0;i<4;i++){
    const a=i/4,b=a*a,c=b*a
    line[4*j+i].copy(g[j]).multiplyScalar(2*c-3*b+1).addScaledVector(m0,c-2*b+a).addScaledVector(g[j+1],3*b-2*c).addScaledVector(m1,c-b)
   }
  }
  line[fine].copy(g[n])
 }
 // Puts the ropes to the end of the dock, which the lines of the waves have found, and lays the
 // middle of the tail and every bundle along them.
 type Moving={fence:number|undefined,t:number,drive:number,speed:number,phase:number,touch:number,flight:number,gait:Gaits,swish:number,wet:number,turn:number,still:number,held:number,open:number,over:ReturnType<typeof flown>|undefined,pitch:number}
 function onRopes(ropes_:Hanging,{fence,t,drive,speed,phase,touch,flight,gait,swish,wet,turn,still,held,open,over,pitch}:Moving,x:number,y:number,z:number){
  const s=DOCK*fine,first=Math.floor(s),long=lowest-DOCK
  asked.at.lerpVectors(guide[first],guide[first+1],s-first);asked.along.subVectors(guide[first+1],guide[first-1]).normalize()
  asked.up.set(asked.along.y,-asked.along.x,0).normalize();x+=DX;y+=DY;asked.at.x+=x;asked.at.y+=y;asked.at.z+=z
  // How high the dock was a moment ago, for a tail that has no past: over the stride, or over the fence.
  const rate=.78*gait.walk+1.38*gait.trot+(1.5+.035*speed)*gait.canter
  const bob=(p:number)=>.033*gait.walk*Math.cos(2*p-WALKS)+.022*gait.trot*Math.cos(2*p-TROTS)+.07*gait.canter*Math.cos(p-CANTERS)
  const arc=(at:number)=>{const u=(at+flight)/Math.max(.1,flight);return u<=0||u>=1?0:1.22*flight*flight*4*u*(1-u)}
  const before=(ago:number)=>arc(touch-ago)-arc(touch)+(touch>0?bob(phase-2*Math.PI*rate*ago)-bob(phase):0)
  const lines=ropes_.to(t,{at:asked.at,along:asked.along,up:asked.up,speed,turn,long:long*LONG,swing:-.60*swish*Math.abs(swish)**.6,wet,fence,before}),core=lines[0]
  const from=Math.ceil(s),last=points-1
  // A smooth line through the twelve points of a rope, in as many steps as the locks need.
  const curve=(p:ArrayLike<number>,at:number,to:(j:number,x:number,y:number,z:number)=>void)=>{for(let j=from;j<=fine;j++){
   const u=(j-s)/(fine*long)*last,i=Math.min(last-1,Math.floor(u)),f=u-i,g=f*f,h=g*f,a=at+3*Math.max(0,i-1),b=at+3*i,c=b+3,d=at+3*Math.min(last,i+2)
   // A tail that is cut level ends above the last of these steps, and its hair falls from places farther down the dock:
   // straight on from there. A curve that is drawn out past its end flies off.
   if(f>1){to(j,p[c]+(p[c]-p[b])*(f-1),p[c+1]+(p[c+1]-p[b+1])*(f-1),p[c+2]+(p[c+2]-p[b+2])*(f-1));continue}
   const A=-.5*f+g-.5*h,B=1-2.5*g+1.5*h,C=.5*f+2*g-1.5*h,D=-.5*g+.5*h
   to(j,A*p[a]+B*p[b]+C*p[c]+D*p[d],A*p[a+1]+B*p[b+1]+C*p[c+1]+D*p[d+1],A*p[a+2]+B*p[b+2]+C*p[c+2]+D*p[d+2])
  }}
  curve(core,0,(j,x,y,z)=>{laid[3*j]=x;laid[3*j+1]=y;laid[3*j+2]=z})
  // A tail that he presses on is held by its muscles and lies between his thighs: there it goes by the
  // line that was worked out, or his hocks kick it about like a rag. The ropes go on all the same.
  for(let j=from;j<=fine;j++){
   const m=3*j,firm=Math.max(still,held),dx=firm*(guide[j].x+x-laid[m]),dy=firm*(guide[j].y+y-laid[m+1]),dz=Math.max(still,.85*held*clip(1-1.2*open))*(guide[j].z+z-laid[m+2])
   guide[j].set(laid[m]+dx-x,laid[m+1]+dy-y,laid[m+2]+dz-z)
  }
  // The ropes know nothing of the flight and hang. What lies round the core has to turn up with it, or a tail that flies is as flat as a board.
  const fly=over?.on??0,ajar=over?.open??0
  if(fly)for(let j=from;j<=fine;j++){
   const a=Math.max(from,j-2),b=Math.min(fine,j+2),A=guide[a],B=guide[b],by=fly*T.MathUtils.euclideanModulo(Math.atan2(B.y-A.y,B.x-A.x)-Math.atan2(laid[3*b+1]-laid[3*a+1],laid[3*b]-laid[3*a])+Math.PI,2*Math.PI)-fly*Math.PI
   rolls[2*j]=Math.cos(by);rolls[2*j+1]=Math.sin(by)
  }
  // Every bundle hangs between its two ropes, where they were a moment ago, and the longer ago the
  // farther down: so the hanks come one after the other and the tail parts when it turns round.
  // Over a fence the air is thrown into it from below, and after the landing it comes down in pieces.
  const apart=(touch>-.3?.95*Math.exp(-(((touch-.16)/.17)**2)):0)*(1-.8*still)*(1-.8*wet)
  // And there no hank stays long behind the core, or the last of them still stand up when he canters on.
  const slow=(1-.75*still)*(1-.65*wet)*(1-Math.max(.80*fly,.75*(fence??0))),away=(level?.024:.036)*drive*gait.canter*(1-still)*(1-.8*wet)
  // Water draws the hair of a hank together into one string that is pointed at its end. The strings hang closer to each other
  // than dry hair does, with air between them.
  const strings_=ease((wet-.15)/.6),narrow=1-.38*strings_
  whole.fill(0)
  strung.forEach(({one,two,f,out,hank,late},c)=>{
   const H=hanks[hank]
   for(let j=0;j<points;j++){
    const u=j/last,ago=Math.min(lates-1.001,late*slow*u/STEP),k=Math.floor(ago),g=ago-k,a=lines[k],b=lines[k+1],m=3*j,A=3*(points*one+j),B=3*(points*two+j),to=3*(points*c+j)
    const w=(out+(.80-out)*strings_*(out>.1?1:0))*narrow*wideAt[j]*(1+u*(apart*(.8+.6*Math.cos(H.beat*2))+.34*open*(1-wet))),n=1/members[hank].length
    // Once in a stride, as the hair falls back, the hanks also swing apart, each at its own moment.
    const by=out*away*u*u*Math.sin(phase-3.4*u+H.beat),gap=strings_*(.036*H.side*ease(u*1.7)+.007*Math.sin(5.5*u+3*H.beat)*u)
    for(let q=0;q<3;q++){
     const mid=a[m+q]+(b[m+q]-a[m+q])*g,ring=a[A+q]+(b[A+q]-a[A+q])*g,next=a[B+q]+(b[B+q]-a[B+q])*g,v=mid+w*(ring+(next-ring)*f-mid)+(q===2?by*H.side+gap:q?.4*by:strings_*.030*Math.cos(2.1*H.beat+1)*ease(u*1.6))
     hung_[to+q]=v;whole[3*(points*hank+j)+q]+=n*v
    }
   }
  })
  // Over a fence every wisp flies on its own line. How far each is from the middle was worked out seen from the ground.
  // The single ropes jerk when the dock is thrown about, and the picture showed every one of them. So in the air a wisp takes its
  // place round the middle from the table alone.
  if(over&&fly)strung.forEach(({hank},c)=>{
   const to=3*points*c,G=middles[hank];fanned(over,hank,wilful[c],pitch,long*LONG,points,away_,to)
   for(let j=1;j<points;j++){
    const i=Math.min(fine-1,Math.round(s+j/last*(fine*long))),A=guide[i-1],B=guide[i+1],dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy)||1,k=gather[j]*(1-.38*ajar),w=fly*.052*wideAt[j]*(1+.5*ajar),x=w*(clumps[c].x+(G.x-clumps[c].x)*k),z=w*(clumps[c].z+(G.z-clumps[c].z)*k),m=to+3*j
    away_[m]+=x*dy/l;away_[m+1]-=x*dx/l;away_[m+2]+=z
   }
  })
  for(let j=0;j<=fine;j++)guide[j].toArray(middle,3*j)
  strung.forEach(({hank},c)=>{
   const line=stretch*c
   // Down there the wisps of a hank hold together.
   for(let j=0;j<points;j++){const k=(gather[j]+(.97*ease((j/(points-1)-.04)/.34)-gather[j])*strings_)*(1-.38*ajar);for(let q=0;q<3;q++){const to=3*(points*c+j)+q;hung_[to]+=(whole[3*(points*hank+j)+q]-hung_[to])*k}}
   for(let m=0;m<3*from;m++)spun[line+m]=middle[m]
   curve(hung_,3*points*c,(j,x,y,z)=>{const w=ropedAt[j]*(1-fly),m=3*j,to=line+m,dx=x-laid[m],dy=y-laid[m+1],co=fly?rolls[2*j]:1,si=fly?rolls[2*j+1]:0;spun[to]=middle[m]+w*(co*dx-si*dy);spun[to+1]=middle[m+1]+w*(si*dx+co*dy);spun[to+2]=middle[m+2]+w*(z-laid[m+2])})
   if(fly)curve(away_,3*points*c,(j,x,y,z)=>{const to=line+3*j;spun[to]+=x;spun[to+1]+=y;spun[to+2]+=z})
  })
 }
 function set(t:number,speed:number,phase:number,k:number,bend:number,seek:number,receive:number,touch=Infinity,lead=1,backPitch=0,dock=V(),flight=0,prepare=0,gathering=false,mood:{clamp:number,flag:number,swish:number,lay?:number,open?:number,still?:number}=quietly,gait:Gaits=gaits(speed),turning=0,calmed=false){
  if(nearest<1e9){distance=nearest;nearest=Infinity}
  if(engine){
   engine.lay(t,{speed,phase,k,bend,seek,receive,touch,lead,pitch:backPitch,x:dock.x,y:dock.y,z:dock.z,flight,prepare,gathering:+gathering,clamp:mood.clamp,flag:mood.flag,swish:mood.swish,lay:mood.lay??0,open:mood.open??0,still:mood.still??0,turning,calmed:+calmed,wet:wetNow(),near:distance},gait,hocks,bars,floorOf(parent))
   pos.needsUpdate=nor.needsUpdate=flow.needsUpdate=true;single.done();if(straw)straw.set();return
  }
  if(hung===undefined&&worldModule())hung=!low&&hangingRopes(parent,breeze)||false
  // One that was on ropes stays on them a little longer than it takes to get there.
  const strings=hung&&distance<NEAR+(strungNow?3:0)?hung:undefined;strungNow=!!strings
  // He strikes with his tail or he only sways with it. A back that swings under his rider sends it out by a hand's breadth or two;
  // passed on whole, that sway went half a metre to and fro in every stride of a good round, like the pendulum of a clock.
  const sways=Math.abs(mood.swish);if(sways&&sways<.9)mood={...mood,swish:mood.swish*(.42+.58*ease((sways-.5)/.4))}
  if(strings){const [flag,clamp,swish]=strings.begin(t,[mood.flag,mood.clamp,mood.swish],[8,8,26]);mood={flag,clamp,swish,open:mood.open,still:mood.still}}
  // The wave has no weight: what the turn does to it was worked out and is given to it.
  else if(mood.lay)mood={...mood,swish:mood.swish+mood.lay}
  const drive=clip(speed/8),push=.53*drive+.41*k,beat=drive*(1-k)
  // What each gait asks of the tail. All of it has faded where the core jumps
  // from the phase of the trot to that of the canter, and over a fence.
  const grounded=1-ease(1.7*k),bound=gait.canter*grounded,moving=clip(speed/1.1)
  const waveAt=(delay:number)=>Math.sin(phase-delay)*(1-seek)+Math.sin(receive-delay)*seek
  const swish=Math.pow(Math.max(0,Math.cos(t*1.26+.43*Math.sin(.91*t))),12)*Math.cos(2.02*t)
  const energy=.72+.23*drive+.08*Math.sin(1.7*t+which)
  // Integrate unit tangents along a guide of fixed length. Every link
  // feels the landing a little later, even on a backwards replay seek.
  // Bound the bend between neighbours and keep the hair behind the rump.
  const pulse=(time:number,width:number)=>Math.exp(-((time/width)**2))
  // During the bascule the dock rises before the flowing ends. Carry
  // the impulse over first support. Use the same launch duration on both
  // sides of contact so a replay can start on any frame of the flick.
  // In a one-stride double the old recovery clock disappears at
  // the next launch. Ease the remaining motion out as the new aid
  // gathers the horse, including the sideways sweep and settling arc.
  const ramp=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
  const quiet=touch>0?clip(prepare)*(gathering?clip((touch-.17)/.185):clip((touch-.16)/.24)):0
  const loose=1-quiet*quiet*(3-2*quiet)
  // Soften the peak tip speed under the early aid. Rejoin the
  // ordinary curve before the recovery window ends.
  const release=gathering?clip(loose)**(1-.15*ramp((.50-touch)/.14)):loose
  const effort=clip((flight-.803)/.151)
  const carriage=[1,.84,.94,.76,1.08,.89][which]
  // Raising the dock into suspension sends a bend towards the
  // loose ends. Rebuild its phase from elapsed flight and length
  // along the lock, including the delay between heavy and fine hair.
  const air=flight>0&&touch<0?1+touch/flight:0
  const arch=air>0?(.46+.20*effort)*(.87+.13*carriage)*(.73+.27*drive):0
  // On longer efforts the weight of the middle keeps travelling up
  // after the dock has turned. Let it rejoin before hind support,
  // with less carry in a combination.
  const inertia=touch>-.143&&touch<.58?.194*ramp((flight-.897)/.026)*carriage*release:0
  const cohesion=1-1.1*inertia*pulse(touch-.162,.143)*ramp((touch+.14)/.136)
  const kick=carriage*effort*(.82+.18*drive)
  const envelope=clip((touch+.59)/.21)*clip((.46-touch)/.16)
  // Let the long hair stream behind at contact. Ease the
  // impulse out sooner so the ends fall with the first canter stride.
  const flick=.72*kick*release*envelope*envelope*(3-2*envelope)
  // In a fast combination the next launch can arrive before the
  // longest locks settle. Ease out their lift before the base catches up.
  const coastGain=gathering?1-ramp(prepare/.65):1
  const coast=(time:number)=>{
   const u=clip((.421-time)/.259)
   return coastGain*.72*kick*u*u*(3-2*u)*clip((touch+.52)/.14)
  }
  const momentum=coast(touch)
  // As the forefeet take the weight the quarters are still going up and the tail is
  // thrown over them: on Muybridge's plate 638 the dock stands steeply up between the
  // first forefoot and the first hind foot. The hair runs after it and falls over last.
  const landed=.70*carriage*(.70+.30*drive)*release
  const thrown=(f:number,delay:number)=>{
   const u=touch+.130-.10*f-.03*delay
   return u<=0?0:landed*ease(u/.24)*(1-ease((u-.23)/.33))*(1.62*(1-ease((f-.10)/.48))-.52*ease((f-.40)/.50))
  }
  // The heavy locks turn down first. Let the lighter locks ride the
  // crest through first hind support. Stretch only the falling part of
  // the wave and gather the ends before a second takeoff.
  const hang=.12*drive*(2-drive)*ramp((touch-.12)/.23)*ramp((.52-touch)/.17)
  // A flying change can reverse the lead at the first hind beat.
  // Ease the landing swing through centre on the same beat as the
  // rib cage. Airborne phase runs separately until forefoot contact.
  const stride=phase/(2*Math.PI)
  const landingLead=touch>0?lead*ramp(Math.abs(stride-Math.round(stride))/.185):lead
  // Selene flags her tail on a driving turn. Fade the gesture
  // through the approach and keep it out of the landing flick.
  // Use the smoothed steering aid and continuous canter phase.
  const turn=which===3?ramp((Math.abs(bend)-.32)/.415)*ramp((speed-4.4)/1.59)
   *ramp((touch-.49)/.51)*(1-ramp(prepare*1.51))*(1-k)
   *(.72+.28*Math.cos(2.32*t+2.7*Math.sin(t*.73))):0
  // The muscular dock leads the flick. The dense hair next to it
  // carries less lift than the tips as the quarters roll down.
  const weight=.50*kick*ramp((touch+.125)/.16)
  // The dock is carried away from the quarters, more the livelier the gait, and
  // the wave that its rise and fall sends down the hair arrives half a stride late.
  const carried=((.46+.10*gait.gallop)*bound*carriage+.20*gait.trot*grounded)*(1-release*pulse(touch-.07,.23))
  const rolling=(f:number,delay:number)=>carried*(.55+.45*ease(f/.11))*Math.exp(-((f/.25)**4))
   +bound*(.05+.24*ease((f-.10)/.32)+.20*f**3)*waveAt(1.95+5.97*f+.5*delay)
   +grounded*moving*gait.trot*.15*ease(f/.4)*Math.cos(2*phase-2.6*2*Math.PI*(f-.34)*.42+.5*delay)
  const hips=(f:number,delay:number)=>grounded*moving*f*(gait.walk*.20*Math.cos(phase-.7*f-.4*delay)+gait.trot*.11*Math.cos(phase-3.5-1.5*f-.4*delay))
  // Fear presses the dock down between the quarters, pride and effort put it up and
  // the hair falls over the end of it like water.
  const felt=(f:number,delay:number)=>mood.flag*(1.42*(1-ease((f-.17-.1*delay)/.40))+.26*(1-ease((f-.45)/.4)))-mood.clamp*(.95*(1-ease((f-.12)/.34))+.12)
  // Both at once is not twice as high.
  // On ropes the throw of the landing comes by itself out of the croup that shoots up: there the muscle does half.
  // And a dock that is carried by the canter already has little room above it: more than level it does not go, and the hair falls from it.
  const room=1.18-Math.min(.6,carried)
  const cast=(f:number,delay:number)=>{const a=thrown(f,delay)*(strings?.12:1),x=felt(f,delay),b=x>0?room*Math.tanh(x/room):x;return a+b*(b>0?1-.75*clip(a/1.3):1)}
  // At the canter and over a fence on ropes: how far below level each link points, seen from the ground. A jumper
  // carries the dock a third of a right angle down in a soft arch. It goes half of the way with the croup that
  // rocks under it and no more, so that the angle between them hardly changes, and all else is left to the ropes.
  // The wave without ropes, far away and on LOW, has its own lines over a fence and takes part of this between them.
  const carries=strings?ease(clip(1.4*Math.max(gait.canter,k))):.7*bound*ease(clip((touch-.55)/.35))*(1-ease(clip(prepare*1.6))),croup=backPitch+(carries?leans():0)
  const aloft=air?.36*ease((air-.30)/.45)-.16*ease(air/.10)*(1-ease((air-.10)/.35)):0,down_=touch>=0&&touch<1?(.36+.12*effort)*(1-ease((touch-.06)/.36)):0
  const borne=(f:number,delay:number)=>{
   const x=felt(f,delay),mine=x>0?.95*room*Math.tanh(x/room):x,loose_=ease((f-.10)/.30)
   return -(.51+.20*(1-carriage))-.62*ease(f/.27)-.16*ease((f-.20)/.5)+(aloft+down_)*(1-.7*loose_)+backPitch-.38*(1-loose_)*croup+(.01+.13*loose_)*bound*waveAt(4.6+3.6*f+.5*delay)+mine+(turn?turn*.5:0)
  }
  // calmed: from the riding on whose landings are drawn anew. Older pictures keep the throw that they had.
  const over=calmed?fenceIn(touch,flight,prepare):0,fence=over*clip((speed-2.5)/2)
  // The jump itself: thrown up as he leaves the ground, borne by the air, and down again in pieces behind the landing (horse/tail-flight.ts).
  const over_=calmed?flown(touch,flight,prepare,t,{drive:clip((speed-2.5)/2),carriage,flag:mood.flag-.8*mood.clamp,wet:ease((wetNow()-.12)/.48)}):undefined
  for(const {guide:path,line,lag} of strings?bundles.slice(0,1):bundles){
   const drag=Math.max(0,lag)*hang
   let yaw=0,pitch=0
   for(let j=1;j<=n;j++){
    const f=(j-.5)/n,delay=lag*f*f
    // The heavier base turns over first. A shallower, slower lift
    // reaches the ends after the forefeet have taken the load.
    const time=touch-drag*f
    const age=time-.236*f-.045*delay
    const lift=release*energy*pulse(age-.037,.238),settle=release*pulse(age-.399,.205)
    const crest=time+.073-.244*f-.047*delay
    const stroke=flick*(.71+.44*f)*pulse(crest,.217+.035*f)
    // As the quarters drop on a bigger jump the distal hair keeps
    // travelling upwards. Start at the middle, then fold the ends
    // over the crest as the first foreleg takes the load.
    const curlTime=time-.109-.161*f-.023*delay
    const carry=(drag?coast(time):momentum)*f*(1.48+.31*f)*pulse(curlTime,.159)
    // The loose bundles see different drag. Let their tips separate
    // as speed builds, then gather again for the landing flick.
    const stream=drive*drive*(1-clip(1.6*lift+k))
    const ripple=Math.sin(7.6*t-5.3*f+1.4*lag)
    const drape=f*f*(.37*drive+.29*lift+.128*lag)
      +stream*f*lag*(.31+.14*ripple)
    // Cancel most of the rotation of the back towards the free ends.
    // Treat the air and the downward pull of gravity in the ground frame.
    // Carry a wave out from the dock. The tuft opens once the
    // heavier first half has lifted, then falls back into the stream.
    const sweep=turn?turn*(.66+.64*f)*(.77+.69*Math.cos(phase-2.68*f-.51*delay)):0
    // Share the bend at the root, then let lighter bundles ride up
    // as the heavy centre drops. Integrate each link at full length.
    const shaft=weight*(1-ramp((f-.37)/.34))*(1-.4*lag*ramp((f-.12)/.36))
    const elapsed=air-(.121*f+.018*delay)
    const carryUp=arch?arch*ramp((elapsed-.054)/.353)*(1-ramp((elapsed-.566)/.282))*(1.17-.43*f):0
    const through=inertia?inertia*(.49+f)*ramp((time+.143-.033*f)/.214)*(1-ramp((time-.205-.026*f)/.206)):0
    const desired=through+carryUp+sweep-.325-1.105*(1-Math.exp(-10*f))-.098*Math.sin(5*f)
       +beat*(.116+.184*f)*(1-release*pulse(touch-.136,.243))+push*(.28+.91*f)+rolling(f,delay)-drape
       +(.68+.73*f-shaft)*lift+stroke+carry-.105*settle+backPitch*(1-Math.exp(-5*f))+cast(f,delay)
    const plain=carries?desired+(borne(f,delay)-desired)*carries:desired,wants=over_?plain+(over_.at(f,.055*lag)+.10*lag*f*over_.open+backPitch-plain)*over_.on-.24*over_.press*(1-f):plain
    const swing=.095*Math.sin(t*2.3-4*f)+.36*waveAt(4.66*f)*beat*f+
       f*(.22*Math.sin(t*2.9-2.4*f)+.66*swish-.95*bend)+.14*delay*(drive+lift)
       +landingLead*(.40*lift-.25*settle)*f
    // Behind a fence it streams out and does not stand up: against the ground, not against his back (jump/tail-calm.ts).
    // The ropes see to that by themselves.
    const high=strings?1.29:1.29+(-.04+backPitch*(1-Math.exp(-5*f))-1.29)*fence,aside=.88-.70*fence
    pitch=clip(j===1?wants:pitch+clip(wants-pitch,-6/n,6/n),-1.56,high)
    yaw=clip(j===1?swing:yaw+clip(swing-yaw,-4/n,4/n),-aside,aside)
    // The tail swings even when pointing straight down. Rotate the
    // hanging component around the spine after applying the turn.
    // A delayed wave from the pelvis changes sign along the length.
    const side=(1-.8*fence)*(f*clip((f-.32)/.43)*(1-.96*clip(k+lift*1.8))*(.29*beat*waveAt(5.55*f+.51*delay)+
      (.085+.15*drive)*Math.sin(2.84*t-2.8*f+which)+.38*swish-.48*bend)-.45*carries*turning*ease(f/.5)+hips(f,delay)+mood.swish*(.16+.80*f-.20*delay))
    const down=Math.sin(pitch),across=Math.cos(pitch)*Math.sin(yaw)
    path[j].set(-Math.cos(pitch)*Math.cos(yaw),down*Math.cos(side)+across*Math.sin(side),
      across*Math.cos(side)-down*Math.sin(side))
      .multiplyScalar(1.358/n).add(path[j-1])
   }
   smooth(path,line)
  }
  // Hair on hair: a real tail of a hundred thousand strands is stiller than nine ropes. A part of its line is the one
  // that was worked out, most after a landing, or the ends whip up over the croup.
  const held=carries*(.34+(touch>-.05&&touch<.9?.30*ease((touch+.05)/.15)*(1-ease((touch-.40)/.45)):0))
  const flies=over_?.on??0,back=dock.x,rise=dock.y,wet=strings?ease((wetNow()-.12)/.48):0
  // One that is pressed on hangs there like a wet one, thin and dead.
  if(strings)onRopes(strings,{fence:calmed?over:undefined,t,drive,speed,phase,touch,flight,gait,swish:mood.swish,wet:Math.max(wet,.85*mood.clamp),turn:turning,still:Math.max(.88*ease((mood.clamp-.15)/.7),.60*(mood.still??0)*grounded),held:held+(.90-held)*flies,open:mood.open??0,over:over_,pitch:backPitch},back,rise,dock.z)
  settle(back,rise,strings?1:clip(speed/.5))
  // Sweep each actual lock around the curved guide. The cross-section
  // must rotate through the crest of the flick or the fan turns edge-on.
  // The lateral axis stays well defined even when the hair hangs vertically.
  for(let j=0;j<=fine;j++){
   const a=frames[j],f=j/fine,age=touch-.22*f
   tangent.subVectors(guide[Math.min(j+1,fine)],guide[Math.max(0,j-1)]).normalize()
   if(strings&&j){const flat=Math.hypot(tangent.x,tangent.y),k=ease((.5-flat)/.4);a.normal.set(-tangent.y,tangent.x,0).multiplyScalar((1-k)/Math.max(.01,flat)).addScaledVector(frames[j-1].normal,k).addScaledVector(tangent,-a.normal.dot(tangent)).normalize()}
   else a.normal.set(-tangent.y,tangent.x,0).normalize()
   a.binormal.crossVectors(tangent,a.normal)
   // Successive groups of locks ride the pressure wave at slightly
   // different times. Use the same impulse on every seek and on both LODs.
   // The centre stretches the fan on longer flights. Keep the
   // loose locks together through the fastest part of that rise.
   if(strings){a.fan=a.drift=a.burst=0;continue}
   const gust=(.027*release*pulse(age+.042,.153)+.047*momentum*pulse(age-.105,.129))*cohesion
   const flare=turn?.063*turn*(1+Math.cos(phase-2.71*f)):0
   a.burst=f*(gust+flare*.65)*drive
   a.fan=f*(.022*drive*f+gust+flare)
   a.drift=.010*drive*f*f*waveAt(4.2*f)
  }
  // Plain numbers from here on: this runs through every place of every lock in every picture.
  const {sqrt,max,min,tanh,exp}=Math,wind=.35+.65*drive,A=(p:number)=>Math.cos(p),B=(p:number)=>Math.sin(p)
  const c0=A(4.2*t),s0=B(4.2*t),c1=A(10*t),s1=B(10*t),c2=A(3.7*t),s2=B(3.7*t),c3=A(9*t),s3=B(9*t),c4=A(7.1*t),s4=B(7.1*t),c5=A(11.3*t),s5=B(11.3*t)
  const open_=.62*(mood.open??0),gale=.30*drive*drive,fans=low?5.2:2.6,bursts=low?2.2:1.5,soaked=ease((wet-.15)/.6),damp=.93*soaked,cling_=.74*wet,held_=.50*mood.clamp,trails=strings?0:clip((k-.03)*2.4),step_=1.1/n,keeps=1-.9/n,air0=.25+.75*drive,air1=.4*drive,stirs=drive*(strings?.5:1)
  // In the air the hair stands off the dock as well, and the strands of a wisp come apart.
  const ajar=over_?.open??0,puffs=.60*ajar,frays=.45*ajar
  const sx=back+DX,sy=rise+DY,[h0,h1]=hocks,h0x=h0.x,h0y=h0.y,h1x=h1.x,h1y=h1.y
  for(let j=0;j<=fine;j++){const a=frames[j],u=a.normal,b=a.binormal,m=9*j;cross_[m]=u.x;cross_[m+1]=u.y;cross_[m+2]=u.z;cross_[m+3]=b.x;cross_[m+4]=b.y;cross_[m+5]=b.z;cross_[m+6]=a.fan;cross_[m+7]=a.drift;cross_[m+8]=a.burst;guide[j].toArray(middle,3*j)}
  if(!strings)bundles.forEach(({line},b)=>line.forEach((p,j)=>p.toArray(spun,stretch*b+3*j)))
  let v=0
  for(let i=0;i<count;i++){
   const {group,tuft,wave,clump,dist,lag}=locks[i],line=stretch*(strings?tuft:group),place=i*(n+1),K0=EACH*place
   const row=8*(n+1)*i,air_=.004*wind*Math.sin(1.7*t+clump),side_=.006*wind*Math.sin(1.3*t+2.1*clump),slap=strings?0:.55+Math.sin(wave*6.4)
   // Where the lock leaves the dock, and the end of the dock, from where the hair hangs free.
   const g=spots[3*place],l0=line+spots[3*place+1],a0=fixed[K0],b0=fixed[K0+1]
   const mx=middle[g]+(middle[g+3]-middle[g])*a0-spun[l0]-(spun[l0+3]-spun[l0])*b0,my=middle[g+1]+(middle[g+4]-middle[g+1])*a0-spun[l0+1]-(spun[l0+4]-spun[l0+1])*b0,mz=middle[g+2]+(middle[g+5]-middle[g+2])*a0-spun[l0+2]-(spun[l0+5]-spun[l0+2])*b0
   for(let j=0;j<=n;j++){
    const K=K0+EACH*j,P=3*(place+j),index=spots[P],later=line+spots[P+1],m=spots[P+2]
    const a=fixed[K],b=fixed[K+1],fall=fixed[K+2]*(1-.86*soaked*fixed[K+12]),open=fixed[K+3],sway=fixed[K+4],outer=fixed[K+5],r=fixed[K+9]
    const ux=cross_[m],uy=cross_[m+1],uz=cross_[m+2],bx=cross_[m+3],by=cross_[m+4],bz=cross_[m+5],fan=cross_[m+6],burst=cross_[m+8]
    const at=line+index;let ax=spun[at]+(spun[at+3]-spun[at])*a,ay=spun[at+1]+(spun[at+4]-spun[at+1])*a,az=spun[at+2]+(spun[at+5]-spun[at+2])*a
    if(!strings){const f=lag*open,x=middle[index]+(middle[index+3]-middle[index])*a,y=middle[index+1]+(middle[index+4]-middle[index+1])*a,z=middle[index+2]+(middle[index+5]-middle[index+2])*a;ax=x+(ax-x)*f;ay=y+(ay-y)*f;az=z+(az-z)*f}
    if(fall){ax+=(spun[later]+(spun[later+3]-spun[later])*b+mx-ax)*fall;ay+=(spun[later+1]+(spun[later+4]-spun[later+1])*b+my-ay)*fall;az+=(spun[later+2]+(spun[later+5]-spun[later+2])*b+mz-az)*fall}
    // The bundles open in the wind and when the tail slaps down, each at its own
    // moment. Single locks at the edge flutter by themselves.
    const spread=(1+open_*open+sway*(gale+fans*fan+bursts*burst))*(strings?(1-HELD*fixed[K+12])*(1-damp*open)*(1-held_*open)*(1+puffs*(1-fixed[K+12])):1),stir=sway*stirs*outer,W=K+17
    const q=fixed[K+6]*spread+stir*(.034*(fixed[W]*c0+fixed[W+1]*s0)+.012*(fixed[W+2]*c1+fixed[W+3]*s1))+sway*air_-1.75*burst*sway*outer*slap
    const w=fixed[K+7]*spread+stir*(.026*(fixed[W+4]*c2+fixed[W+5]*s2)+.010*(fixed[W+6]*c3+fixed[W+7]*s3))+cross_[m+7]*dist+sway*side_
    const x=sx+fixed[K+8]+ax+q*ux+w*bx,y=sy+ay+q*uy+w*by,across=az+q*uz+w*bz
    // Keep the upper locks between the hocks as they trail behind
    // the saddle. Release the fan towards the tips and on landing.
    const trail=trails*fixed[K+29],z=dock.z+across+(trail?trail*(.03*tanh(az/.03)-az-.14*(across-az)):0)
    cx[j]=x;cy[j]=y;cz[j]=z
    if(!j){slid[0]=0;continue}
    // Nothing goes into the quarters: the hair lies over them and slides. A hock
    // that comes up behind takes the hair on its own side with it.
    const high=y-rise;let push=0
    if(high>.84){const over=x-back-behind(high)-.030*fixed[K+10]+.35*r;if(over>-.02)push=(over>.02?over:(over+.02)**2/.08)*ease((high-.84)/.10)}
    let over=x-h0x+.15+r,beside:number
    if(over>0&&(beside=ease((.01-z)/.07))>0)push=max(push,.17*tanh(over*over/(over+.05)/.17)*beside*exp(-(((y-h0y)/.20)**2)))
    over=x-h1x+.15+r
    if(over>0&&(beside=ease((.01+z)/.07))>0)push=max(push,.17*tanh(over*over/(over+.05)/.17)*beside*exp(-(((y-h1y)/.20)**2)))
    slid[j]=push
   }
   // What has been pushed back hangs down from there.
   for(let j=1;j<=n;j++)slid[j]=max(slid[j],slid[j-1]*keeps)
   for(let j=n-1;j>0;j--)slid[j]=max(slid[j],slid[j+1]-step_*fixed[K0+EACH*j+3])
   for(let j=0;j<=n;j++){const K=K0+EACH*j;cx[j]-=slid[j];if(fixed[K+11]>=.06)cz[j]=constrain(cx[j],cy[j],cz[j],fixed[K+9])}
   for(let j=0;j<=n;j++){
    const K=K0+EACH*j,m=spots[3*(place+j)+2],r=fixed[K+9],sway_=fixed[K+4],co=fixed[K+13],si=fixed[K+14],q=fixed[K+15],w=fixed[K+16],before=j?j-1:0,after=j<n?j+1:n
    const ux=cross_[m],uy=cross_[m+1],uz=cross_[m+2],bx=cross_[m+3],by=cross_[m+4],bz=cross_[m+5],X=cx[j],Y=cy[j],Z=cz[j]
    let tx=cx[after]-cx[before],ty=cy[after]-cy[before],tz=cz[after]-cz[before],one=1/(sqrt(tx*tx+ty*ty+tz*tz)||1);tx*=one;ty*=one;tz*=one
    // The broad side of a lock lies along the surface of the tail, give or take.
    let ax=co*ux+si*bx,ay=co*uy+si*by,az=co*uz+si*bz;const lies=ax*tx+ay*ty+az*tz
    ax-=lies*tx;ay-=lies*ty;az-=lies*tz;one=1/(sqrt(ax*ax+ay*ay+az*az)||1);ax*=one;ay*=one;az*=one
    const ex=ty*az-tz*ay,ey=tz*ax-tx*az,ez=tx*ay-ty*ax,nx=q*ux+w*bx+.55*ax,ny=q*uy+w*by+.55*ay,nz=q*uz+w*bz+.55*az
    if(curves){
     const at=row+4*j,to=at+4*(n+1),W=K+25
     curves[at]=X;curves[at+1]=Y;curves[at+2]=Z;curves[at+3]=r*(1-.45*wet*fixed[K+3])*(1+frays*sway_)
     one=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);curves[to]=nx*one;curves[to+1]=ny*one;curves[to+2]=nz*one
     // What the air does to the strands that stand off, a wave that runs down the lock.
     curves[to+3]=air0*(fixed[W]*c4+fixed[W+1]*s4)+air1*(fixed[W+2]*c5+fixed[W+3]*s5)
    }
    if(!whole_&&(j&1)&&j<n){v+=9;continue}
    for(let side=-1;side<2;side++,v+=3){
     if(!side&&!whole_)continue
     const thick=r*(1-cling_*fixed[K+3]),out=side?-.13*thick:.26*thick,far=side*thick,turn=.55*side,x=nx+turn*ex,y=ny+turn*ey,z=nz+turn*ez
     one=1/(sqrt(x*x+y*y+z*z)||1);N_[v]=x*one;N_[v+1]=y*one;N_[v+2]=z*one;F_[v]=tx;F_[v+1]=ty;F_[v+2]=tz
     P_[v]=X+far*ex+out*ax;P_[v+1]=Y+far*ey+out*ay;P_[v+2]=Z+far*ez+out*az
    }
   }
   ends[i].set(cx[n],cy[n],cz[n])
  }
  pos.needsUpdate=nor.needsUpdate=flow.needsUpdate=true;single.done();if(straw)straw.set()
 }
 // Where each lock ends, for whoever asks.
 return {set,get ends(){if(engine){engine.errand.end();ends.forEach((e,i)=>e.fromArray(engine.ends,3*i))}return ends},mesh:o,leg}
}
