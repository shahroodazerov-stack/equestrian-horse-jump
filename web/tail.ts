import {hindClearance} from './clearance'
import {hairMaterial,hairDepth} from './hair'
import {fit} from './fit'
import {coat} from '../content/coats'
import type {Horse} from '../content/wardrobe'
import * as T from 'three'
import {mesh,rand,clip,V} from './mesh'
import {gaits,type Gaits} from './horse/gait-trunk'
import {strands,nearness} from './horse/tail-strands'
import {builds,moved,plainBody,standard,type Build} from './horse/build'
import {careOf,straws,type Care} from './horse/care'
import {hangingRopes,horseOf,skinOf,STEP,lates,type Breeze,type Hanging} from './horse/tail-ropes'
import {hanks,hankOf,shapeOf} from './horse/tail-shape'
import {ropes,points} from './physics/tail'
import {worldModule} from './physics/module'
import {economy} from './lite'
import {wetNow} from './light/soak'

// The tail in three layers that share one set of curves: a dense heart of
// broad locks, finer locks over it, and near the camera single strands that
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
const LONG=1.358,DOCK=.185                       // metres; share of it that is bone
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
 const pos=new T.BufferAttribute(new Float32Array(3*count*(n+1)*3),3).setUsage(T.DynamicDrawUsage)
 const {hair:{tail:palette,tip,silver=false},pied}=coat(look?.coat??'darkbay')
 const [er,eg,eb]=coat(look?.coat??'darkbay').coat,skin=new T.Color(1.1*er,1.1*eg,1.1*eb),sun=new T.Color(tip),hair=new T.Color(),snow=new T.Color(0xb9b2a4)
 // A tail cut level hangs in one straight line above the fetlocks.
 const level=look?.tail==='banged',full=look?.tail==='full'?1.2:1
 const fine=4*n,heart=Math.floor((low?.55:.34)*count)
 // Hair that has been brushed falls into bundles. They part from halfway down.
 const clumps=Array.from({length:low?12:25},(_,c)=>{
  const phi=c*2.39996323+.4*random(),dist=c?.34+.86*Math.sqrt(c/(low?11:24)):0
  const x=dist*Math.cos(phi),z=dist*Math.sin(phi),hank=c?hankOf((Math.atan2(x,-z)/(2*Math.PI)+1)%1):0
  return {phi,x,z,hank,wave:random()*6.28,reach:.86+.175*random()**.7,group:c?1+c%6:0,tone:.70+.62*((c*.618+.2)%1)}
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
  let clump=clumps[0],best=9;for(const c of clumps){const d=(c.x-x)**2+(c.z-z)**2+(i?.05*random():0);if(d<best&&(i>0||c===clumps[0])){best=d;clump=c}}
  const width=full*(low?.052+.020*random():inner?.031+.014*random():.017+.014*random())
  const grown=clump.reach*(inner?.955+.05*random():.80+.23*random()**.6)
  const reach=i===0?level?.77:.985:level?Math.min(grown+.1,.775)+.010*Math.sin(83.367*i):Math.max(root+.42,grown+.35*(root-DOCK*.6))
  const tint=new T.Color(palette[i%6])
  // On a coloured horse white hair falls from the sides of the dock.
  if(pied&&Math.sin(phi+.6*dist)>(pied===2?.35:-.25))tint.copy(snow)
  const twist=1.1*(random()-.5),roll=.9*(random()-.5),stay=.15+.55*random(),wave=random()*6.28,curl=.6+.8*random(),bright=(inner?.66:.86)+.42*random()
  const strip=random()*3,wide=(low?.34:.24)*(.8+.4*random())
  for(let j=0;j<=n;j++)for(let side=0;side<3;side++){
   const a=3*(i*(n+1)+j)+side
   if(j&&side<2)indices.push(a-3,a,a+1,a+1,a-2,a-3)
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
   const open=ease(free/(low?.34:.46)),part=ease((h-.30)/.48)*(low?.86:.92)*(i?1:0)
   const {w,d}=shapeOf(h,full,low)
   const px=x+(clump.x+.12*(x-clump.x)-x)*part,pz=z+(clump.z+.12*(z-clump.z)-z)*part
   const crimp=.012*curl*open*Math.sin(9*h+wave)
   const turned_=Math.atan2(z*w,-x*d)+(twist+roll*f)*ease(free/.3)
   return {f,h,index,a:s-index,later,b:past-later,frame:Math.max(0,Math.min(fine,Math.round(s))),
    // Leaves the line of the dock and hangs from the place where it grows.
    fall:ease(free/.24)*(i?stay:0),
    // The first hairs come out of the skin.
    under:.013*(1-ease(h*11))*(i?.6:1),
    q:(i?-.021:0)*Math.cos(sit)*(1-open)-d*px*open+crimp*Math.cos(wave*3),w:.024*Math.sin(sit)*(1-open)+w*pz*open+crimp*Math.sin(wave*3),
    outer:Math.hypot(px,pz)*open,open,near:1-ease(free/.11),roped:roped(h),
    r:.5*width*(.24+.76*ease(free/.22))*(1-.30*ease((f-.45)/.4))*(level?1:low?1-.62*ease((f-.80)/.22):1-.62*ease((f-.62)/.40)),
    // Everything about this place that no moment changes, so that a picture costs additions and no sines.
    co:Math.cos(turned_),si:Math.sin(turned_),sway:ease((h-.3)/.7),nq:0,nw:0,waves:[clump.wave-3.6*h,wave-13*h,clump.wave*1.7-3.1*h,wave*2-12*h,wave-9*h,clump.wave-15*h].flatMap(p=>[Math.sin(p),Math.cos(p)])}
  })
  // Lit as one rounded body, and each bundle as a smaller one on it.
  for(const S of sections){const even=1/Math.max(.018,Math.hypot(S.q,S.w));S.nq=S.q*even;S.nw=S.w*even}
  return {long:hanks[clump.hank].long,group:clump.group,tuft:clumps.indexOf(clump),dist,sections,wave,clump:clump.wave,lag:i===0?0:.12+.70*dist*dist}
 })
 // Which two of the eight outer ropes a bundle lies between, how far out, and how near to each.
 // The first of them hangs to his left, the third above, and so round.
 const strung=clumps.map(({x,z,hank},c)=>{const turn=(Math.atan2(x,-z)/(2*Math.PI)+1)%1,a=turn*8,i=Math.floor(a)%8,out=Math.min(1.1,Math.hypot(x,z));return {one:1+i,two:1+(i+1)%8,f:a-Math.floor(a),out,hank,late:(level?.65:1)*hanks[hank].late*(.45+.55*Math.min(1,out))*(.88+.24*((c*.618)%1))}})
 const members=hanks.map((_,h)=>strung.flatMap((q,c)=>q.hank===h?[c]:[]))
 // The ropes hang from the end of the dock to the end of the hair.
 const lowest=level?.79:1,spare=economy(false);economy(spare)
 let hung:Hanging|undefined|false=spare?false:undefined,distance=0,nearest=Infinity
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('uv1',new T.Float32BufferAttribute(filament,3))
 const thin={value:0},tint=new T.Color(1,1,1),gloss=(silver?.8:1)*(1+.35*care.bloom)
 const o=mesh(parent,geo,hairMaterial({root:tint,tip:tint,own:true,cover:.33,gloss,thin:low?undefined:thin}));o.frustumCulled=false;o.name='Tail'
 const lens=V(),here=V()
 o.onBeforeRender=(_r,_s,camera)=>{const e=camera.projectionMatrix.elements;if(e[15])return;const far=lens.setFromMatrixPosition(camera.matrixWorld).distanceTo(here.setFromMatrixPosition(o.matrixWorld))/e[5];nearest=Math.min(nearest,far*2.3)
  // Where strands are drawn, the broad locks stop above the hocks.
  const all=economy(false);economy(all);thin.value=low||all?0:ease(nearness(far*3.2)*2.2)}
 o.customDepthMaterial=hairDepth(true)
 const nor=new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('normal',nor)
 // Which way the hair runs, for the glint across it.
 const flow=new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('flow',flow)
 const single=low?undefined:strands(o,{count,n,colors,gloss,level,heart,combed:care.bloom-.8*care.dust,full:full>1,locks,thin}),straw=single&&straws(o,care,single.data,2*(n+1),count,n)
 const P_=pos.array as Float32Array,N_=nor.array as Float32Array,F_=flow.array as Float32Array,beats=new Float64Array(12)
 const ends=locks.map(()=>V())
 const {leg:limb,constrain}=hindClearance(),hocks=[V(9,.5,0),V(9,.5,0)]
 const leg=(i:number,points:T.Vector3[])=>{limb(i,points);hocks[i].copy(points[1])}
 const curves=single?.data

 // A small family of curves keeps adjacent locks together. Recompute
 // them analytically so a seek never needs the previous frame.
 const bundles=[0,-.55,-.93,-.36,.28,.97,.62].map(lag=>({
  lag,guide:Array.from({length:n+1},()=>V()),line:Array.from({length:fine+1},()=>V())
 }))
 const guide=bundles[0].line,cx=new Float32Array(n+1),cy=cx.slice(),cz=cx.slice(),slid=cx.slice()
 const frames=guide.map(()=>({normal:V(),binormal:V(),fan:0,drift:0,burst:0}))
 const tangent=V(),axis=V(),edge=V(),m0=V(),m1=V()
 // One line for each bundle, and the last one for the middle of the tail.
 const tufts=clumps.map(()=>Array.from({length:fine+1},()=>V())),laid=new Float32Array(3*(fine+1)),hung_=new Float32Array(3*points*clumps.length),whole=new Float32Array(3*points*hanks.length),asked={at:V(),along:V(),up:V()};let strungNow=false
 // How far the bundles stand from the core and how much a hank has gathered, at each of the twelve points.
 const wideAt=Array.from({length:points},(_,j)=>{const h=DOCK+(lowest-DOCK)*j/(points-1);return full**.5*(.48+.62*ease((h-.28)/.32)-.40*ease((h-.60)/.40))}),gather=wideAt.map((_,j)=>(level?.30:.74)*ease((j/(points-1)-.34)/.5))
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
 type Moving={t:number,drive:number,speed:number,phase:number,touch:number,flight:number,gait:Gaits,swish:number,wet:number,turn:number,still:number,held:number,open:number}
 function onRopes(ropes_:Hanging,{t,drive,speed,phase,touch,flight,gait,swish,wet,turn,still,held,open}:Moving,x:number,y:number,z:number){
  const s=DOCK*fine,first=Math.floor(s),long=lowest-DOCK
  asked.at.lerpVectors(guide[first],guide[first+1],s-first);asked.along.subVectors(guide[first+1],guide[first-1]).normalize()
  asked.up.set(asked.along.y,-asked.along.x,0).normalize();x+=DX;y+=DY;asked.at.x+=x;asked.at.y+=y;asked.at.z+=z
  // How high the dock was a moment ago, for a tail that has no past: over the stride, or over the fence.
  const rate=.78*gait.walk+1.38*gait.trot+(1.5+.035*speed)*gait.canter
  const bob=(p:number)=>.033*gait.walk*Math.cos(2*p-WALKS)+.022*gait.trot*Math.cos(2*p-TROTS)+.07*gait.canter*Math.cos(p-CANTERS)
  const arc=(at:number)=>{const u=(at+flight)/Math.max(.1,flight);return u<=0||u>=1?0:1.22*flight*flight*4*u*(1-u)}
  const before=(ago:number)=>arc(touch-ago)-arc(touch)+(touch>0?bob(phase-2*Math.PI*rate*ago)-bob(phase):0)
  const lines=ropes_.to(t,{at:asked.at,along:asked.along,up:asked.up,speed,turn,long:long*LONG,swing:-.60*swish*Math.abs(swish)**.6,wet,before}),core=lines[0]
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
   const m=3*j,firm=Math.max(still,held),dx=firm*(guide[j].x+x-laid[m]),dy=firm*(guide[j].y+y-laid[m+1]),dz=still*(guide[j].z+z-laid[m+2])
   guide[j].set(laid[m]+dx-x,laid[m+1]+dy-y,laid[m+2]+dz-z)
  }
  // Every bundle hangs between its two ropes, where they were a moment ago, and the longer ago the
  // farther down: so the hanks come one after the other and the tail parts when it turns round.
  // Over a fence the air is thrown into it from below, and after the landing it comes down in pieces.
  const apart=(touch>-.3?.95*Math.exp(-(((touch-.16)/.17)**2)):0)*(1-.8*still)*(1-.8*wet)
  const slow=(1-.75*still)*(1-.65*wet),away=(level?.024:.046)*drive*gait.canter*(1-still)*(1-.8*wet)
  whole.fill(0)
  strung.forEach(({one,two,f,out,hank,late},c)=>{
   const H=hanks[hank]
   for(let j=0;j<points;j++){
    const u=j/last,ago=Math.min(lates-1.001,late*slow*u/STEP),k=Math.floor(ago),g=ago-k,a=lines[k],b=lines[k+1],m=3*j,A=3*(points*one+j),B=3*(points*two+j),to=3*(points*c+j)
    const w=out*wideAt[j]*(1+u*(apart*(.8+.6*Math.cos(H.beat*2))+.34*open*(1-wet))),n=1/members[hank].length
    // Once in a stride, as the hair falls back, the hanks also swing apart, each at its own moment.
    const by=out*away*u*u*Math.sin(phase-3.4*u+H.beat)
    for(let q=0;q<3;q++){
     const mid=a[m+q]+(b[m+q]-a[m+q])*g,ring=a[A+q]+(b[A+q]-a[A+q])*g,next=a[B+q]+(b[B+q]-a[B+q])*g,v=mid+w*(ring+(next-ring)*f-mid)+(q===2?by*H.side:q?.4*by:0)
     hung_[to+q]=v;whole[3*(points*hank+j)+q]+=n*v
    }
   }
  })
  strung.forEach(({hank},c)=>{
   const line=tufts[c]
   // Down there the wisps of a hank hold together.
   for(let j=0;j<points;j++){const k=gather[j];for(let q=0;q<3;q++){const to=3*(points*c+j)+q;hung_[to]+=(whole[3*(points*hank+j)+q]-hung_[to])*k}}
   for(let j=0;j<from;j++)line[j].copy(guide[j])
   curve(hung_,3*points*c,(j,x,y,z)=>{const w=roped(j/fine),m=3*j;line[j].copy(guide[j]);line[j].x+=w*(x-laid[m]);line[j].y+=w*(y-laid[m+1]);line[j].z+=w*(z-laid[m+2])})
  })
 }
 function set(t:number,speed:number,phase:number,k:number,bend:number,seek:number,receive:number,touch=Infinity,lead=1,backPitch=0,dock=V(),flight=0,prepare=0,gathering=false,mood:{clamp:number,flag:number,swish:number,lay?:number,open?:number,still?:number}=quietly,gait:Gaits=gaits(speed),turning=0){
  if(nearest<1e9){distance=nearest;nearest=Infinity}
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
  const aloft=air?.36*ease((air-.30)/.45)-.16*ease(air/.10)*(1-ease((air-.10)/.35)):0,down_=touch>0&&touch<1?(.36+.12*effort)*(1-ease((touch-.06)/.36)):0
  const borne=(f:number,delay:number)=>{
   const x=felt(f,delay),mine=x>0?.68*room*Math.tanh(x/room):x,loose_=ease((f-.10)/.30)
   return -(.45+.20*(1-carriage))-.62*ease(f/.27)-.16*ease((f-.20)/.5)+(aloft+down_)*(1-.7*loose_)+backPitch-.38*(1-loose_)*croup+(.01+.20*loose_)*bound*waveAt(1.95+5.97*f+.5*delay)+mine+(turn?turn*.5:0)
  }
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
    const wants=carries?desired+(borne(f,delay)-desired)*carries:desired
    const swing=.095*Math.sin(t*2.3-4*f)+.36*waveAt(4.66*f)*beat*f+
       f*(.22*Math.sin(t*2.9-2.4*f)+.66*swish-.95*bend)+.14*delay*(drive+lift)
       +landingLead*(.40*lift-.25*settle)*f
    pitch=clip(j===1?wants:pitch+clip(wants-pitch,-6/n,6/n),-1.56,1.29)
    yaw=clip(j===1?swing:yaw+clip(swing-yaw,-4/n,4/n),-.88,.88)
    // The tail swings even when pointing straight down. Rotate the
    // hanging component around the spine after applying the turn.
    // A delayed wave from the pelvis changes sign along the length.
    const side=f*clip((f-.32)/.43)*(1-.96*clip(k+lift*1.8))*(.29*beat*waveAt(5.55*f+.51*delay)+
      (.085+.15*drive)*Math.sin(2.84*t-2.8*f+which)+.38*swish-.48*bend)-.45*carries*turning*ease(f/.5)+hips(f,delay)+mood.swish*(.16+.80*f-.20*delay)
    const down=Math.sin(pitch),across=Math.cos(pitch)*Math.sin(yaw)
    path[j].set(-Math.cos(pitch)*Math.cos(yaw),down*Math.cos(side)+across*Math.sin(side),
      across*Math.cos(side)-down*Math.sin(side))
      .multiplyScalar(1.358/n).add(path[j-1])
   }
   smooth(path,line)
  }
  // Hair on hair: a real tail of a hundred thousand strands is stiller than nine ropes. A part of its line is the one
  // that was worked out, most after a landing, or the ends whip up over the croup.
  const held=carries*(.22+(touch>-.05&&touch<.9?.30*ease((touch+.05)/.15)*(1-ease((touch-.40)/.45)):0))
  const back=dock.x,rise=dock.y,wet=strings?ease((wetNow()-.12)/.48):0
  // One that is pressed on hangs there like a wet one, thin and dead.
  if(strings)onRopes(strings,{t,drive,speed,phase,touch,flight,gait,swish:mood.swish,wet:Math.max(wet,.85*mood.clamp),turn:turning,still:Math.max(.88*ease((mood.clamp-.15)/.7),.60*(mood.still??0)*grounded),held,open:mood.open??0},back,rise,dock.z)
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
  const wind=.35+.65*drive,at_=beats
  ;[4.2*t,10*t,3.7*t,9*t,7.1*t,11.3*t].forEach((p,i)=>{at_[2*i]=Math.cos(p);at_[2*i+1]=Math.sin(p)})
  let v=0
  for(let i=0;i<count;i++){
   const {sections,group,tuft,wave,clump,dist,lag}=locks[i],path=strings?tufts[tuft]:bundles[group].line
   const first=sections[0],row=8*(n+1)*i,air_=.004*wind*Math.sin(1.7*t+clump),side_=.006*wind*Math.sin(1.3*t+2.1*clump),slap=strings?0:.55+Math.sin(wave*6.4)
   // Where the lock leaves the dock, and the end of the dock, from where the hair hangs free.
   m0.lerpVectors(guide[first.index],guide[first.index+1],first.a)
   m1.lerpVectors(path[first.later],path[first.later+1],first.b)
   for(let j=0;j<=n;j++){
    const S=sections[j],{h,a,index,waves:W}=S,{normal:u,binormal:b,fan,drift,burst}=frames[S.frame]
    if(strings)axis.lerpVectors(path[index],path[index+1],a)
    else axis.lerpVectors(guide[index],guide[index+1],a).lerp(edge.lerpVectors(path[index],path[index+1],a),lag*S.open)
    if(S.fall)axis.lerp(edge.lerpVectors(path[S.later],path[S.later+1],S.b).sub(m1).add(m0),S.fall)
    // The bundles open in the wind and when the tail slaps down, each at its own
    // moment. Single locks at the edge flutter by themselves.
    const sway=S.sway,apart=1+.62*(mood.open??0)*S.open+sway*(.30*drive*drive+(low?5.2:2.6)*fan+(low?2.2:1.5)*burst),stir=sway*drive*S.outer*(strings?.5:1),hold=strings?(1-HELD*S.roped)*(1-.45*wet*S.open)*(1-.50*mood.clamp*S.open):1
    const q=S.q*apart*hold+stir*(.034*(W[0]*at_[0]+W[1]*at_[1])+.012*(W[2]*at_[2]+W[3]*at_[3]))+sway*air_-1.75*burst*sway*S.outer*slap
    const w=S.w*apart*hold+stir*(.026*(W[4]*at_[4]+W[5]*at_[5])+.010*(W[6]*at_[6]+W[7]*at_[7]))+drift*dist+sway*side_
    const x=back+DX+S.under+axis.x+q*u.x+w*b.x,y=rise+DY+axis.y+q*u.y+w*b.y,r=S.r
    // Keep the upper locks between the hocks as they trail behind
    // the saddle. Release the fan towards the tips and on landing.
    const trail=strings?0:clip((k-.03)*2.4)*clip(h*5.5)*clip((.79-h)*4.3)
    const across=axis.z+q*u.z+w*b.z
    cx[j]=x;cy[j]=y;cz[j]=dock.z+across+(trail?trail*(.03*Math.tanh(axis.z/.03)-axis.z-.14*(across-axis.z)):0)
    // Nothing goes into the quarters: the hair lies over them and slides. A hock
    // that comes up behind takes the hair on its own side with it.
    let over=y-rise>.84?x-back-behind(y-rise)-.030*S.near+.35*r:-1,push=over>-.02?over>.02?over:(over+.02)**2/.08:0
    push*=ease((y-rise-.84)/.10)
    for(let i=0;i<2;i++){
     const p=hocks[i],beside=ease(((i?1:-1)*cz[j]+.01)/.07);over=x-p.x+.15+r
     if(over>0&&beside>0)push=Math.max(push,.17*Math.tanh(over*over/(over+.05)/.17)*beside*Math.exp(-(((y-p.y)/.20)**2)))
    }
    slid[j]=j?push:0
   }
   // What has been pushed back hangs down from there.
   for(let j=1;j<=n;j++)slid[j]=Math.max(slid[j],slid[j-1]*(1-.9/n))
   for(let j=n-1;j>0;j--)slid[j]=Math.max(slid[j],slid[j+1]-1.1/n*sections[j].open)
   for(let j=0;j<=n;j++){cx[j]-=slid[j];if(sections[j].h>=.06)cz[j]=constrain(cx[j],cy[j],cz[j],sections[j].r)}
   for(let j=0;j<=n;j++){
    const S=sections[j],{normal:u,binormal:b}=frames[S.frame],r=S.r,l=Math.max(0,j-1),m=Math.min(n,j+1)
    tangent.set(cx[m]-cx[l],cy[m]-cy[l],cz[m]-cz[l]).normalize()
    // The broad side of a lock lies along the surface of the tail, give or take.
    const {co,si,nq:q,nw:w,waves:W}=S
    axis.set(co*u.x+si*b.x,co*u.y+si*b.y,co*u.z+si*b.z).addScaledVector(tangent,-axis.dot(tangent)).normalize()
    edge.crossVectors(tangent,axis)
    m0.set(q*u.x+w*b.x,q*u.y+w*b.y,q*u.z+w*b.z).addScaledVector(axis,.55)
    const at=row+4*j,to=row+4*(n+1+j)
    if(curves){
     curves[at]=cx[j];curves[at+1]=cy[j];curves[at+2]=cz[j];curves[at+3]=r
     m1.copy(m0).normalize();curves[to]=m1.x;curves[to+1]=m1.y;curves[to+2]=m1.z
     // What the air does to the strands that stand off, a wave that runs down the lock.
     curves[to+3]=(.25+.75*drive)*(W[8]*at_[8]+W[9]*at_[9])+.4*drive*(W[10]*at_[10]+W[11]*at_[11])
    }
    for(let side=-1;side<2;side++){
     const out=side?-.13*r:.26*r
     m1.copy(m0).addScaledVector(edge,.55*side).normalize()
     N_[v]=m1.x;N_[v+1]=m1.y;N_[v+2]=m1.z;F_[v]=tangent.x;F_[v+1]=tangent.y;F_[v+2]=tangent.z
     P_[v++]=cx[j]+side*r*edge.x+out*axis.x;P_[v++]=cy[j]+side*r*edge.y+out*axis.y;P_[v++]=cz[j]+side*r*edge.z+out*axis.z
    }
   }
   ends[i].set(cx[n],cy[n],cz[n])
  }
  pos.needsUpdate=nor.needsUpdate=flow.needsUpdate=true;single?.done();straw?.set()
 }
 return {set,ends,mesh:o,leg}
}
