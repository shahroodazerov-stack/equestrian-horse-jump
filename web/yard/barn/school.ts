// The school beside the field: sand, post and rail, and on its long side the
// lane with a pole, a cross, an upright and an oxer. The rules are in
// `../lane.ts`, the movement in `leap.ts`. Here is what one sees of both.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,clip,mix,material,mesh,rand} from '../../mesh'
import {subject} from '../../broadcast'
import {thrifty} from '../../lite'
import {withDetail} from '../../mesh'
import {loadGround,scan} from '../../ground-scan'
import {skins} from '../../country-fence'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'
import {ease,loose,shaping,grown,type Build,type Temper,type Wish} from '../loose'
import {canter,cross,jump,pole,turnIn,type Session,type Set,type Try} from '../lane'
import {beam,type Wood} from './meadow-fence'
import {meadow,type Plot,type Quality} from './meadow-set'
import {runway,takeOff,type Line,type Manner,type Runway} from './leap'
import {runner} from './run'
import {settle} from './settle'
import type {Hour} from './hour'
import type {Models} from './stage'

const {PI,sin,cos,min,max,abs,exp,hypot,atan2,atan}=Math
// Where the lane runs, in the metres of the field. The oxer is at zero, and the
// horse comes from +z with the sun in its face.
const lane={x:-13,z:-19,from:-27,to:8,r:8},half=PI*lane.r,round_=2*(lane.to-lane.from)+2*half
export const plot:Plot={x0:lane.x-1.7,x1:lane.x+2*lane.r+1.7,z0:lane.z-lane.to-lane.r-1.7,z1:lane.z-lane.from+lane.r+1.7,y:.05}
export const line:Line=p=>{
 const {x,z,from,to,r}=lane,q=((p-from)%round_+round_)%round_,long=to-from
 if(q<=long)return {x,z:z-from-q,heading:PI/2}
 if(q<=long+half){const a=(q-long)/r;return {x:x+r-r*cos(a),z:z-to-r*sin(a),heading:PI/2-a}}
 if(q<=2*long+half)return {x:x+2*r,z:z-to+(q-long-half),heading:-PI/2}
 const a=(q-2*long-half)/r;return {x:x+r+r*cos(a),z:z-from+r*sin(a),heading:-PI/2-a}
}
export type Phase='lane'|'slow'|'far'|'stop'|'walk'
export type SchoolSay='off'|'over'|'rail'|'touch'|'stop'|'landed'|'slowed'|'near'
export type SchoolWish={look:Horse,who:Temper,build?:Readonly<Build>,body?:Readonly<Frame>,hour:Hour,week:number,seed:number,trust:number,neat:number,
 say?:(k:SchoolSay,t?:Try)=>void,hears?:(k:'hoof'|'knock'|'fall'|'blow'|'rattle',loud:number,pan:number)=>void}
export type School=Awaited<ReturnType<typeof school>>
const metre=(cm:number)=>cm/100
export async function school(r:T.WebGLRenderer,models:Models,quality:Quality,wish:SchoolWish,s:Session,first:Set){
 const {low}=quality;await loadGround()
 const place=await meadow(r,quality,wish.hour,wish.week,wish.seed,plot),{world,camera,outside:o}=place,flat=plot.y,ground=()=>flat,q=rand(77),build=wish.build??grown,k=shaping(build).k
 const root=new T.Group();root.name='School';world.add(root)
 // --- Sand: ridden along the track and in the lane, groomed in the middle.
 {
  const nx=24,nz=68,w=plot.x1-plot.x0+.5,l=plot.z1-plot.z0+.5,g=new T.PlaneGeometry(w,l,nx,nz).rotateX(-PI/2),at=g.attributes.position,colour=new Float32Array(at.count*3)
  for(let i=0;i<at.count;i++){const x=at.getX(i),z=at.getZ(i),edge=min(w/2-abs(x),l/2-abs(z)),track=exp(-((edge-1.7)**2)/1.1),c=(.70-.13*track+.05*q())*(o.wet>.3?.62:1);colour.set([c*1.02,c*.98,c*.92],3*i)}
  g.setAttribute('color',new T.BufferAttribute(colour,3));const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,at.getX(i)/2.6,at.getZ(i)/2.6)
  const m=new T.MeshStandardMaterial({name:'Sand of the school',map:scan('sand')??null,normalMap:scan('sand-ridden')??null,vertexColors:true,roughness:.96,color:scan('sand')?0xffffff:0xb8a27c});m.normalScale.set(1.15,1.15);if(m.map)m.map.repeat.set(1,1)
  const sand=new T.Mesh(g,m);sand.name='Sand';sand.position.set((plot.x0+plot.x1)/2,flat,(plot.z0+plot.z1)/2);sand.receiveShadow=true;root.add(sand)
 }
 // --- Timber: the fence of the school, and the rail that makes the lane.
 const skin=skins(),wood=():Wood=>({p:[],n:[],u:[],c:[],i:[]}),built=(b:Wood,m:T.Material,name:string)=>{const g=new T.BufferGeometry();for(const [n,a,c] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]] as const)g.setAttribute(n,new T.Float32BufferAttribute(a,c));g.setIndex(b.i);const o=new T.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;root.add(o);return o}
 const zOf=(p:number)=>lane.z-p,inner=lane.x+1.75
 {
  const b=wood(),run=(ax:number,az:number,bx:number,bz:number,rails:readonly number[],tall:number,gap=2.6)=>{const n=max(1,Math.round(hypot(bx-ax,bz-az)/gap));for(let i=0;i<=n;i++){const x=mix(ax,bx,i/n),z=mix(az,bz,i/n);beam(b,V(x,flat-.2,z),V(x+(q()-.5)*.02,flat+tall,z+(q()-.5)*.02),.105,.105,.80+.12*q(),q);if(i<n)for(const h of rails)beam(b,V(x,flat+h,z),V(mix(ax,bx,(i+1)/n),flat+h+(q()-.5)*.012,mix(az,bz,(i+1)/n)),.042,.125,.84+.14*q(),q,low?1:3)}}
  const {x0,x1,z0,z1}=plot;run(x0+.1,z0,x0+.1,z1,[.55,.98,1.40],1.48);run(x1,z1,x1,z0,[.62,1.15],1.24);run(x0,z0,x1,z0,[.62,1.15],1.24);run(x1,z1,x0,z1,[.62,1.15],1.24)
  // The inside of the lane is open where the fences stand, so that one sees them.
  run(inner,zOf(-25),inner,zOf(-18.6),[1.05],1.12);run(inner,zOf(2.9),inner,zOf(7.6),[1.05],1.12)
  built(b,skin.timber,'Rails of the school')
 }
 for(const n of ['bark','stone','birch','ends','earth'] as const)skin[n].dispose()
 // --- Poles, uprights with holes, cups.
 const white=material(0xf4f1e8,.55),blue=material(0x1f4f8f,.5),iron=material(0x2b2f33,.5,.6),length=3.3
 // Every pole is two meshes, its white bands and its blue ones.
 const bandsOf=(odd:number)=>{const w=length/9,parts:T.BufferGeometry[]=[];for(let i=odd;i<9;i+=2)parts.push(new T.CylinderGeometry(.05,.05,w,low?10:18,1,i>0&&i<8).rotateZ(PI/2).translate((i-4)*w,0,0));const g=mergeGeometries(parts);for(const q of parts)q.dispose();return g}
 const bands=[bandsOf(0),bandsOf(1)]
 const poleOf=()=>{const g=new T.Group();mesh(g,bands[0],white);mesh(g,bands[1],blue);root.add(g);return g}
 const stand=(x:number,p:number)=>{const tall=1.85,g=new T.Group();mesh(g,new T.BoxGeometry(.085,tall,.085),white,0,tall/2,0);mesh(g,new T.BoxGeometry(.012,tall*.82,.030),iron,x>lane.x?-.043:.043,tall*.52,0);mesh(g,new T.BoxGeometry(.62,.07,.09),white,0,.035,0);mesh(g,new T.BoxGeometry(.09,.07,.70),white,0,.035,0);g.position.set(x,flat,zOf(p));root.add(g);return g}
 const cup=(g:T.Object3D,dx:number)=>mesh(g,new T.BoxGeometry(.13,.028,.11),iron,dx,-.066,0),reach=length/2+.075
 // The number board: the height of the oxer, read from where you stand.
 const face=document.createElement('canvas');face.width=256;face.height=160;const paper=new T.CanvasTexture(face);paper.colorSpace=T.SRGBColorSpace;paper.anisotropy=4
 const board=new T.Group();{const plate=mesh(board,new T.BoxGeometry(.60,.375,.022),white,0,.52,0),front=new T.Mesh(new T.PlaneGeometry(.585,.36),new T.MeshStandardMaterial({map:paper,roughness:.6}));front.position.set(0,.52,.0125);front.receiveShadow=true;board.add(front);void plate;for(const x of [-.2,.2])mesh(board,new T.BoxGeometry(.03,.52,.03),iron,x,.24,-.02)}
 board.rotation.y=PI/2-.45;root.add(board)
 const written=(cm:number)=>{const c=face.getContext('2d')!;c.fillStyle='#fff';c.fillRect(0,0,256,160);c.fillStyle='#c8102e';c.fillRect(236,0,20,160);c.fillStyle='#111315';c.font="800 118px Archivo, 'Arial Narrow', sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText((cm/100).toFixed(2),118,86,216);paper.needsUpdate=true}
 // --- What stands in the lane. Each rail that can fall knows where it lies.
 type Rail={g:T.Group,at:T.Vector3,hit:number,kind:''|'rattle'|'fall'|'through',seed:number}
 const rail=(p:number,h:number):Rail=>({g:poleOf(),at:V(lane.x,flat+h-.05,zOf(p)),hit:-1,kind:'',seed:q()})
 const ox={low:[poleOf(),poleOf()],front:rail(0,1),back:rail(1,1),stands:[stand(lane.x-reach,0),stand(lane.x+reach,0),stand(lane.x-reach,1),stand(lane.x+reach,1)],cups:[] as T.Mesh[]}
 const up={poles:[poleOf(),poleOf(),poleOf()],stands:[stand(lane.x-reach,-7),stand(lane.x+reach,-7)]},x={poles:[poleOf(),poleOf()],stands:[stand(lane.x-reach,-14),stand(lane.x+reach,-14)]},onGround=poleOf()
 for(const g of [...ox.stands,...up.stands,...x.stands]){const c=cup(g,g.position.x>lane.x?-.10:.10);ox.cups.push(c)}
 let set={...first},shown={...first},small=.8
 // Somebody puts the oxer up. The poles are in their new cups within a moment.
 function build_(now=false){const u=now?1:.16;for(const n of ['high','wide','far'] as const)shown[n]=abs(shown[n]-set[n])<.6?set[n]:mix(shown[n],set[n],u)
  const h=metre(shown.high),w=metre(shown.wide),f=metre(shown.far);small=clip(h-.30,.60,1.05)
  ox.front.at.set(lane.x,flat+h-.05-.05,zOf(0));ox.back.at.set(lane.x,flat+h-.05,zOf(w));ox.low[0].position.set(lane.x,flat+h*.52,zOf(0));ox.low[1].position.set(lane.x,flat+.05,zOf(-.02))
  // Low stands: nothing taller than it has to be hides the horse from you.
  const tall=(g:T.Object3D,y:number)=>{const [a,b]=g.children;a.scale.y=b.scale.y=y/1.85;a.position.y=y/2;b.position.y=y*.52}
  ox.stands.forEach((g,i)=>{tall(g,h+.10);g.position.z=zOf(i>1?w:0);const c=ox.cups[i];c.position.y=(i>1?h:h-.05)-.05-.066});const R2=-f,R1=-f-metre(cross),R0=R1-metre(pole)
  up.poles[0].position.set(lane.x,flat+small-.05,zOf(R2));up.poles[1].position.set(lane.x,flat+small*.52,zOf(R2));up.poles[2].position.set(lane.x,flat+.05,zOf(R2-.12));for(const [i,g] of up.stands.entries()){tall(g,small+.12);g.position.z=zOf(R2);ox.cups[4+i].position.y=small-.116}
  x.poles.forEach((g,i)=>{g.position.set(lane.x,flat+.36,zOf(R1)+(i?.055:-.055));g.rotation.z=(i?1:-1)*.19});for(const [i,g] of x.stands.entries()){tall(g,.86);g.position.z=zOf(R1);ox.cups[6+i].position.y=.62}
  onGround.position.set(lane.x,flat+.05,zOf(R0));board.position.set(inner+.42,flat,zOf(w+1.05))}
 // How a rail lies that was touched so many seconds ago. One that rattles turns
 // in its cup and stays. One that falls leaves at one end first.
 function lie(q:Rail,t:number){
  const {g,at,kind,seed}=q;g.position.copy(at);g.rotation.set(0,0,0);if(!kind||t<0)return
  if(kind==='rattle'){const d=exp(-t*2.6);g.rotation.x=.9*sin(t*13)*d;g.position.y+=.017*abs(sin(t*15.5))*d;g.position.z-=.012*sin(t*13)*d;g.rotation.z=.007*sin(t*21)*d;return}
  const hard=kind==='through'?1:.5,vz=mix(1.0,2.4,hard)*(.85+.3*seed),v0=mix(.35,1.1,hard),lead=(seed<.5?-1:1)*(.55+.5*hard),h=at.y-flat-.05,g_=9.81,land=(v0+Math.sqrt(v0*v0+2*g_*h))/g_,b=.34,after=t-land,hop=2*b*g_*land*.5/g_
  let y=h+v0*t-.5*g_*t*t;if(after>0)y=after<hop?b*g_*land*.5*after-.5*g_*after*after:0
  const far=after<0?vz*t:vz*land+vz*.45*(1-exp(-after*2.4))/2.4*2;g.position.y=flat+.05+max(0,y);g.position.z-=far
  g.rotation.x=-far/.09;g.rotation.y=lead*.42*(1-exp(-t*1.5));g.rotation.z=lead*.20*sin(PI*clip(t/(land*1.08)))
 }
 // --- Ground that flies, and what a hoof leaves behind.
 const few=low?70:220,grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xa58d66,roughness:1}),few),dust=Array.from({length:few},()=>({t:9,p:V(),v:V(),s:.01})),dummy=new T.Object3D();grains.frustumCulled=false;grains.name='Flying sand';grains.castShadow=false;root.add(grains);let nth=0
 const printed=120,prints=new T.InstancedMesh(new T.CircleGeometry(.075,12).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x4d3f2b,transparent:true,opacity:.42,depthWrite:false,roughness:1}),printed);prints.frustumCulled=false;prints.receiveShadow=true;prints.name='Prints';prints.renderOrder=1;root.add(prints);let mark=0
 for(let i=0;i<printed;i++){dummy.scale.setScalar(0);dummy.updateMatrix();prints.setMatrixAt(i,dummy.matrix)}
 function kicked(at:T.Vector3,heading:number,n:number,hard:number,back:number){for(let i=0;i<n;i++){const d=dust[nth++%few],a=heading+PI+(q()-.5)*1.5,f=(.4+1.6*q())*hard*back;d.t=0;d.p.copy(at).add(V((q()-.5)*.12,.02,(q()-.5)*.12));d.v.set(cos(a)*f+(q()-.5)*.5,(.8+2.0*q())*hard,-sin(a)*f+(q()-.5)*.5);d.s=.004+.011*q()*q()}}
 function fly(dt:number){dust.forEach((d,i)=>{d.t+=dt;if(d.t<1.2){d.v.y-=9.81*dt;d.p.addScaledVector(d.v,dt)}const on=d.t<1.2&&d.p.y>flat-.01;dummy.position.copy(d.p);dummy.rotation.set(d.t*9,i,0);dummy.scale.setScalar(on?d.s:0);dummy.updateMatrix();grains.setMatrixAt(i,dummy.matrix)});grains.instanceMatrix.needsUpdate=true}
 // --- The horse
 const horse=withDetail(low,()=>loose(low&&models.light?models.light:models.full,{look:wish.look,who:wish.who,low,build:wish.build,body:wish.body}));if(o.wet>.3)horse.film.water.set(.4*o.wet,0)
 thrifty(horse.root);subject(horse.root);world.add(horse.root)
 const calm=settle(3.4,9),st={phase:'lane' as Phase,p:0,t:0,clock:3.1,hold:0,open:true,try_:undefined as Try|undefined,done:false,slow:false,since:0,cut:true,ended:false,pace:s.going.v,started:false};let rw:Runway,next=0,off=0,steps:number[][]=[],hits:{p:number,rail:Rail,kind:Rail['kind']}[]=[],walk:ReturnType<typeof runner>|undefined,pose:ReturnType<typeof horse.pose>|undefined
 const R=()=>{const f=metre(set.far);return {far:-f,cross:-f-metre(cross),pole:-f-metre(cross)-metre(pole)}},touch=(at:number,h:number)=>at-takeOff(h)*mix(1,k,.6)+.16*k
 const manner=(t?:Try):Manner=>({neat:clip(wish.neat*(t?mix(.75,1.12,t.spring):.95)),flat:t?clip((t.pace-5.9)/.9+.5*t.fret-.25):0,deep:clip(-off/.30),long:clip(off/.30)})
 function fresh(){for(const r of [ox.front,ox.back]){r.hit=-1;r.kind=''}hits=[]}
 function round(){
  // Out of the corner. The oxer can still be changed until the horse is straight.
  fresh();turnIn(s,set);const from=R().pole-15;rw=runway(from,s.going.v,k);rw.low.push({at:R().pole,high:.1,wide:0});Object.assign(st,{phase:'lane',p:from,t:0,open:true,done:false,slow:false,try_:undefined,cut:true,ended:false,since:0});next=0;steps=rw.feet.map(()=>[])
 }
 // Where the next stride goes, always a little before a foot needs to know.
 function plan(){
  const v=s.going.v,room=1.35*k+.9;if(rw.state.halt!==undefined)return
  const f=R(),marks=[touch(f.cross,.42),touch(f.far,small),touch(0,metre(set.high))-(next===2?off:0)]
  if(next<3){
   const J=marks[next];if(rw.state.next<J-.02){if(rw.state.next-st.p<room)rw.until(J,v)}
   else if(st.p>rw.state.next-1.1*k){
    rw.state.v=v;if(next===0)rw.leap({at:f.cross,high:.42,wide:0},f.cross-J+.16*k,manner(),.14,.12,marks[1])
    // How it will stand off is known when it lands from the upright.
    else if(next===1){off=clip(metre(set.far)-(s.h.stride+.24*(v-s.h.pace)),-.42,.42);rw.leap({at:f.far,high:small,wide:0},f.far-J+.16*k,manner(),.12,.09,touch(0,metre(set.high))-off)}
    else decide(J)
    next++
   }
  }else if(rw.state.next-st.p<room)rw.stride(rw.state.next,rw.length(v))
 }
 function decide(J:number){
  const t=st.try_=jump(s,set);st.done=true;st.open=false
  if(t.went==='stopped'){rw.stop(-1.62*k);wish.say?.('stop',t);return}
  const l=rw.leap({at:0,high:metre(set.high),wide:metre(set.wide),rise:.05},-J+.16*k,manner(t),t.went==='through'?-.17:metre(t.front),metre(t.hind));wish.say?.('off',t)
  const kindOf=(cm:number):Rail['kind']=>t.went==='through'?'through':t.went==='rail'&&cm<-2.4?'fall':cm<-.4&&t.went!=='clear'?'rattle':'',a=l.touch[1][0]?.[0]??l.leaves,b=l.touch[0].at(-1)?.[0]??l.lands
  if(kindOf(t.front))hits.push({p:a,rail:ox.front,kind:kindOf(t.front)});if(t.went==='through')hits.push({p:a+.55,rail:ox.back,kind:'through'});else if(kindOf(t.hind))hits.push({p:b,rail:ox.back,kind:kindOf(t.hind)})
 }
 const pan=(at:T.Vector3)=>clip(at.clone().sub(camera.position).normalize().dot(V(1,0,0).applyQuaternion(camera.quaternion)),-1,1)
 // A foot comes down: a thud, a print and a little sand.
 function heard(before:number){rw.feet.forEach((f,i)=>{for(const a of f)if(a.on>before&&a.on<=st.p&&!steps[i].includes(a.on)){if(!st.slow)steps[i].push(a.on);const w=line(a.f),z=(i<2?-1:1)*.145*k,at=V(w.x+z*sin(w.heading),flat,w.z+z*cos(w.heading)),l=rw.leaps.find(l=>abs(a.f-l.first)<.9),big=l?l.fence.high:.35;kicked(at,w.heading,low?3:l?11:5,mix(.55,1.15,big),l?-.5:1)
   if(!st.slow){dummy.position.set(at.x,flat+.006,at.z);dummy.rotation.set(0,w.heading,0);dummy.scale.set(1.12,1,.95);dummy.updateMatrix();prints.setMatrixAt(mark++%printed,dummy.matrix);prints.instanceMatrix.needsUpdate=true}
   const d=at.distanceTo(camera.position);wish.hears?.('hoof',clip((l&&i%2?1.1:.55)/(1+(d/9)**2))*(st.slow?.7:1),pan(at))}
  // The push of the hind feet throws the most.
  for(const a of f)if(i%2===0&&(a.flex??0)>.6&&a.off>before&&a.off<=st.p){const w=line(a.f);kicked(V(w.x+(i?.12:-.12),flat,w.z),w.heading,low?5:16,1.0,1.4)}})}
 // --- Where you stand: inside, a few steps beyond the oxer, low. In the slow picture you kneel.
 const lens={from:V(),to:V(),fov:30,focus:8},eye=V(),aim=V()
 function look(dt:number,w:number,h:number,calm_:boolean){
  const a=w/h,wide=max(1,min(2.1,1.45/a)),here=line(st.p),mid=metre(shown.wide)/2,height=metre(shown.high);let fov:number
  if(st.phase==='walk'){eye.set(lane.x+6.1,flat+1.56,zOf(2.0));const p=pose?V().setFromMatrixPosition(horse.root.matrix):V(),d=max(1.2,p.distanceTo(eye));aim.set(p.x,flat+1.30*k,p.z);if(walk)aim.addScaledVector(V(cos(walk.state.heading),0,-sin(walk.state.heading)),.55*k);fov=clip(2*atan(1.35*wide/d)*180/PI,16,50)}
  else if(st.slow){eye.set(lane.x+4.7+.8*(wide-1),flat+.62,zOf(mid+1.35));const c=line(clip(st.p,-2.2,3.4));aim.set(lane.x,flat+mix(1.0,1.26,clip(height-.6)),mix(zOf(mid),c.z,.55));fov=clip(2*atan((1.34+.30*height)*wide/4.9)*180/PI,20,66)}
  else if(st.phase==='far'){eye.set(lane.x+4.2,flat+1.5,zOf(-2));aim.set(here.x,flat+1.05*k,here.z).addScaledVector(V(cos(here.heading),0,-sin(here.heading)),.6);fov=clip(2*atan(2.0*wide/aim.distanceTo(eye))*180/PI,12,46)}
  else{
   eye.set(lane.x+5.9+1.2*(wide-1),flat+1.02,zOf(mid+2.0));const z=clip(st.p,-60,mid+3.6),c=line(z),near=ease((st.p+9)/7);aim.set(mix(c.x,lane.x,near),flat+mix(1.12*k,mix(1.05,1.30,clip(height-.7)),near),mix(c.z-.4,mix(c.z,zOf(mid),.42),near));const d=aim.distanceTo(eye);fov=clip(2*atan(mix(1.75,1.55+.42*height,near)*wide/d)*180/PI,8,62)
  }
  if(st.cut||calm_&&st.phase!=='lane'){lens.from.copy(eye);lens.to.copy(aim);lens.fov=fov}else{const e=1-exp(-dt*9),f=1-exp(-dt*7);lens.from.lerp(eye,e);lens.to.lerp(aim,e);lens.fov=mix(lens.fov,fov,f)}
  const c=camera;c.position.copy(lens.from);if(!calm_)c.position.add(V(.004*sin(st.clock*.9),.004*sin(st.clock*1.3+1),0));c.fov=lens.fov;c.aspect=a;c.clearViewOffset();c.lookAt(lens.to);
  // Upright, the result covers the lower part. The horse goes into the upper one.
  if(st.phase==='walk'&&a<.95)c.setViewOffset(w,h,0,h*.30,w,h);c.updateProjectionMatrix();c.updateMatrixWorld()
  lens.focus=st.phase==='walk'?lens.from.distanceTo(aim):lens.from.distanceTo(V(here.x,1.2,here.z))
 }
 // What it thinks about it: ears, neck, tail.
 function mind(dt:number,p:number):Wish{
  const {off:e,fret}=s.going,l=rw.wish(p,line,ground),asleep=clip(-e-.35),strong=clip(fret*1.1),n=s.tries.length,ahead=V(lane.x,flat+.9,zOf(p<R().cross?R().far:0)),busy=st.done?0:1
  const you=camera.position.clone(),good=clip(1-abs(e)*.9)*(1-strong)
  const w:Wish=calm(dt,{level:mix(.30,.9,strong)-.75*asleep,look:ahead,heed:.42*good*busy,pin:.85*ease((strong-.35)/.6),hark:[you,you],harken:[.05+.75*Number(st.hold>0)*(1-strong)+.35*asleep,.35*asleep],flare:.35+.06*n,blow:clip(.3+.1*n),wag:[.24*strong*sin(st.clock*11)+.05*sin(st.clock*2.3),.22+.25*l.air+.3*strong,1]})
  if(!st.done&&p>-6)w.heed=0
  const b=l.bend;b[0]+=.20*strong*(1-(l.leap?.4:0))-.16*asleep;b[3]=(b[3]??0)-.05*strong
  // Through the rails: it lands on its head, nearly, and picks itself up.
  if(st.try_?.went==='through'&&l.leap&&p>l.leap.leaves){const d=ease((p-l.leap.lands+.3)/.8)*ease((l.leap.ends+1.2-p)/1.2);l.sway[1]-=.13*d;l.sway[4]-=.16*d;b[0]+=.35*d}
  return {...w,...l}
 }
 const step=(dt:number)=>{
  st.clock+=dt;st.t+=dt
  if(st.phase==='walk')return
  const slow=st.slow?mix(.24,.46,abs(clip((st.p-.4)/2.4,-1,1))):1,before=st.p
  if(!st.slow){if(!st.done)canter(s,set,dt,st.phase==='lane'?st.hold:.35*Number(s.going.v<s.h.pace-.2));else if(!st.try_||st.try_.went!=='stopped')s.going.v+=(s.h.own+.4-s.going.v)*dt*.8;plan()}
  st.pace=s.going.v;let v=rw.speed(st.p,s.going.v);const halt=rw.state.halt
  if(halt!==undefined)v=min(v,Math.sqrt(max(0,2*7.6*(halt-st.p)))+.02)
  if(halt===undefined||st.p<halt)st.p+=v*dt*slow
  rw.state.p=st.p;heard(before);fly(dt*slow)
  for(const h of hits){if(h.rail.hit<0&&st.p>=h.p){h.rail.hit=0;h.rail.kind=h.kind;if(!st.slow||h.kind){wish.hears?.(h.kind==='rattle'?'rattle':'knock',st.slow?.5:1,pan(h.rail.at));if(!st.slow)wish.say?.(h.kind==='rattle'?'touch':'rail',st.try_)}}else if(h.rail.hit>=0)h.rail.hit+=dt*slow}
  const l=rw.leaps[rw.leaps.length-1]
  if(st.phase==='lane'&&st.done){
   if(st.try_!.went==='stopped'){if(st.p>-1.75&&st.t>0&&halt!==undefined&&halt-st.p<.03){st.since+=dt;if(st.since>1.15)far()}}
   else if(st.p>l.ends+1.6){st.slow=true;st.phase='slow';st.p=l.J-.15;st.cut=true;for(const r of [ox.front,ox.back]){r.hit=-1;r.kind=''}wish.say?.('landed',st.try_)}
  }
  if(st.phase==='slow'&&st.p>l.first+.9)far()
  if(st.phase==='far'&&(st.t>3.6||st.p>78))round()
 }
 // It canters round on the other side, and somebody is busy with the poles.
 function far(){st.slow=false;fresh();rw=runway(34,s.going.v,k);next=3;steps=rw.feet.map(()=>[]);Object.assign(st,{phase:'far',p:34,t:0,cut:true,open:true,done:false});wish.say?.('slowed',st.try_)}
 // Enough. It walks over to you with a long neck, or stands where it is and waits.
 function over(){
  st.phase='walk';st.t=0;st.cut=true;st.slow=false;st.open=false;fresh();const e=V(lane.x+6.1,0,zOf(2.0)),from=V(lane.x+9.4,0,zOf(-6.6)),d=e.clone().sub(from);walk=runner({x:from.x,z:from.z,heading:atan2(-d.z,d.x)+.10,k,ground,landed:(_,at)=>{wish.hears?.('hoof',.16/(1+at.distanceTo(camera.position)/4),0)}})
 }
 function amble(dt:number){
  const w=walk!,r=w.state,e=V(lane.x+6.1,0,zOf(2.0)),d=hypot(e.x-r.x,e.z-r.z),comes=wish.trust>.42,stop=comes?1.95+.25*(1-wish.trust):5.4,err=atan2(sin(atan2(-(e.z-r.z),e.x-r.x)-r.heading),cos(atan2(-(e.z-r.z),e.x-r.x)-r.heading)),go=d>stop?min(1.25,.2+(d-stop)*1.1):0
  w.step(dt,go*Math.sqrt(k),clip(err*1.5,-.6,.6));const there=ease((stop+.5-d)/.6);if(there>.9&&!st.ended){st.ended=true;wish.say?.('near');if(comes)wish.hears?.('blow',.5,0)}
  const face=V(e.x,flat+1.35,e.z);return calm(dt,{level:mix(-.80,comes?-.42:.1,there),look:comes?face:V(e.x-9,1.4,e.z-14),heed:there*(comes?.45:.6),flare:.4,blow:.8*exp(-st.t*.15),harken:[.4,.4],hark:[face,face],lip:comes?.25*there:0})
 }
 build_(true);written(set.high);round()
 function show(dt:number){
  build_();lie(ox.front,ox.front.hit);lie(ox.back,ox.back.hit)
  if(st.phase==='walk'){const w=amble(max(dt,1e-3));pose=horse.pose(st.clock,{...w,...walk!.wish(st.clock,wish.who.seed)})}
  else pose=horse.pose(st.clock,mind(max(dt,1e-3)*(st.slow?.3:1),st.p))
 }
 return {
  world,camera,horse,lens,state:st,session:s,get set(){return set},get way(){return rw},
  // Holding sends it. In the slow picture and on the far side it means: go on.
  send(on:boolean){st.hold=on?1:0},
  skip(){if(st.phase==='slow'){far();return true}if(st.phase==='far'){round();return true}if(st.phase==='lane'&&st.done&&st.try_?.went==='stopped'){far();return true}return false},
  // Changes are taken while the horse is not in the lane yet.
  get open(){return st.phase==='slow'||st.phase==='far'||st.phase==='lane'&&!st.done&&st.p<R().pole-9.5},
  change(to:Set){if(!this.open)return false;const moved=to.far!==set.far;set={...to};written(set.high);if(st.phase==='lane'&&moved)round();wish.hears?.('knock',.22,.2);return true},
  over,
  tick(dt:number,w:number,h:number,calm_:boolean){const d=min(dt,.25);for(let left=d;left>1e-5;left-=1/60)step(min(left,1/60));show(d);look(d,w,h,calm_);place.step(st.clock,V(lens.to.x,0,lens.to.z).lerp(V(line(st.p).x,0,line(st.p).z),st.phase==='walk'?0:.5),s.going.v)},
  // The picture tool goes to a place of the round and stands still there.
  still(p:number,w:number,h:number,slow:boolean){st.slow=slow;st.p=p;st.cut=true;for(const q of hits){const l=rw.leaps[rw.leaps.length-1];q.rail.kind=q.kind;q.rail.hit=p>q.p?(p-q.p)/l.air:-1}show(1/30);look(1,w,h,true);place.step(st.clock,V(lens.to.x,0,lens.to.z),5)},
  draw(){place.draw({focus:lens.focus,exposure:st.phase==='walk'?1.25:1.06,aperture:low?0:.012,pair:horse.root,...(st.cut?{cut:true}:{})});st.cut=false},
  ready:()=>place.ready(),
  dispose(){world.remove(horse.root);horse.dispose();paper.dispose();root.traverse(m=>{if(m instanceof T.InstancedMesh)m.dispose();if(m instanceof T.Mesh)m.geometry.dispose()});place.dispose()}
 }
}
