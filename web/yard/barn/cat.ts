// The cat. It belongs to nobody, sits where the sun falls in, and knows more
// about the yard than anybody. When a horse makes a fuss it has things to do
// elsewhere, and comes back when it likes.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {subject} from '../../broadcast'
import {thrifty} from '../../lite'
import {V,clip,mix} from '../../mesh'
import {chance,ease} from '../loose'
import type {Box} from './door'
import type {Stage} from './stage'

const {PI,sin,cos,atan2,hypot,min,max}=Math
type Joints=Record<string,T.Vector3>
type Model={geometry:T.BufferGeometry,rest:Joints,bones:[string,string][]}
let pending:Promise<Model>|undefined
export const loadCat=()=>pending??=new GLTFLoader().loadAsync('./stable/cat.glb').then(({scene})=>{
 let geometry:T.BufferGeometry|undefined;scene.traverse(o=>{if(o instanceof T.Mesh)geometry=o.geometry})
 const u=geometry!.userData.joints?geometry!.userData:(scene.getObjectByName('cat')?.userData??{}),rest=Object.fromEntries(Object.entries(u.joints as Record<string,number[]>).map(([k,v])=>[k,V(...v as [number,number,number])]))
 return {geometry:geometry!,rest,bones:u.bones as [string,string][]}
}).catch(e=>{pending=undefined;throw e})

// Where the joints are when it does something else than stand. Metres from the
// middle of the cat, nose along x. Of the legs only the left is written down.
const sitting:Record<string,number[]>={
 pelvis:[-.112,.074,0],loin:[-.090,.152,0],chest:[-.008,.254,0],neck:[.022,.330,0],head:[.046,.404,0],nose:[.138,.392,0],
 shoulder:[.034,.226,.034],elbow:[.012,.150,.038],wrist:[.044,.046,.030],paw:[.072,.016,.030],hip:[-.098,.082,.040],knee:[-.018,.106,.064],hock:[-.104,.036,.064],ball:[-.046,.018,.064],toe:[-.010,.014,.062],
 t0:[-.150,.052,.004],t1:[-.180,.028,.042],t2:[-.168,.018,.094],t3:[-.128,.015,.128],t4:[-.080,.014,.142],t5:[-.034,.014,.134],t6:[.004,.016,.112]
}
const bowing:Record<string,number[]>={
 pelvis:[-.165,.252,0],loin:[-.092,.216,0],chest:[.022,.146,0],neck:[.098,.120,0],head:[.166,.146,0],nose:[.258,.150,0],
 shoulder:[.066,.108,.036],elbow:[.126,.050,.040],wrist:[.224,.024,.036],paw:[.254,.014,.036],hip:[-.162,.226,.036],knee:[-.110,.158,.046],hock:[-.194,.080,.040],ball:[-.186,.019,.040],toe:[-.150,.014,.040],
 t0:[-.196,.282,0],t1:[-.214,.330,0],t2:[-.222,.382,0],t3:[-.236,.430,0],t4:[-.262,.468,0],t5:[-.300,.486,0],t6:[-.340,.478,0]
}
const spread=(p:Record<string,number[]>):Joints=>Object.fromEntries(Object.entries(p).flatMap(([k,[x,y,z]])=>/^t\d|pelvis|loin|chest|neck|head|nose/.test(k)?[[k,V(x,y,z)]]:[['L'+k,V(x,y,-z)],['R'+k,V(x,y,z)]]))
const sit=spread(sitting),bow=spread(bowing)
// The spot in the frame of the box, the way out behind your own wall, headings.
const spot=V(3.70,0,-1.12),away=V(2.72,0,-4.6),turned=-1.86,pace=.58,stride=.30

const fur=`
 varying vec3 rest_;
 float ch_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float cn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch_(i),ch_(i+vec3(1,0,0)),f.x),mix(ch_(i+vec3(0,1,0)),ch_(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch_(i+vec3(0,0,1)),ch_(i+vec3(1,0,1)),f.x),mix(ch_(i+vec3(0,1,1)),ch_(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
function coat(){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.72,sheen:.7,sheenRoughness:.45,sheenColor:new T.Color(.20,.155,.105)})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 rest_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rest_=position;')
  s.fragmentShader=fur+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    // A mackerel tabby with a white front and four white feet.
    vec3 p=rest_;float a=cn_(p*34.)-.5,b=cn_(p*vec3(150.,90.,150.)),c=cn_(p*vec3(420.,260.,420.));
    float trunk=step(-.205,p.x)*step(p.x,.13)*smoothstep(.150,.175,p.y),head=smoothstep(.140,.160,p.x)*smoothstep(.27,.29,p.y),tail=smoothstep(-.200,-.215,p.x);
    float flank=smoothstep(-.15,.45,sin(p.x*165.+5.2*a+p.y*26.)),ring=smoothstep(-.1,.4,sin(p.y*260.+3.*a)),tip=smoothstep(-.1,.5,sin(p.x*135.+p.y*60.+1.2*a)),crown=smoothstep(.1,.6,sin(abs(p.z)*430.+1.5+2.*a))*smoothstep(.335,.352,p.y)+smoothstep(.2,.7,sin(p.y*330.+abs(p.z)*160.))*smoothstep(.026,.034,abs(p.z));
    float dark=mix(mix(ring*.75,flank,trunk),tip,tail);dark=mix(dark,crown,head);dark=max(dark,trunk*smoothstep(.016,.006,abs(p.z))*smoothstep(.27,.285,p.y));dark=max(dark,smoothstep(-.455,-.465,p.x));
    vec3 tone=mix(vec3(.190,.138,.090)*(.66+.68*b),vec3(.050,.037,.027)*(.7+.6*b),dark*(.62+.30*cn_(p*21.+5.)))*(.78+.44*c);tone=mix(tone,tone*vec3(1.25,1.1,.95)+.012,smoothstep(.19,.16,p.y)*trunk);
    float white=max(smoothstep(.216,.226,p.x+.25*a*.02)*smoothstep(.319,.312,p.y),smoothstep(.095,.118,p.x)*smoothstep(.262,.244,p.y+.02*a)*smoothstep(.13,.16,p.y));white=max(white,smoothstep(.052,.040,p.y+.014*a)*step(-.25,p.x));
    white=max(white,head*smoothstep(.318,.306,p.y)*smoothstep(.17,.19,p.x));
    tone=mix(tone,vec3(.66,.62,.555)*(.78+.32*c),clamp(white,0.,1.));
    tone=mix(tone,vec3(.38,.150,.115),smoothstep(.2455,.2475,p.x)*smoothstep(.0085,.0060,abs(p.y-.3135))*smoothstep(.008,.006,abs(p.z)));
    diffuseColor.rgb=tone;
   }`).replace('#include <clearcoat_normal_fragment_begin>',`
   {vec3 k_=vec3(cn_(rest_*vec3(180.,110.,180.)),cn_(rest_*vec3(180.,110.,180.)+7.),cn_(rest_*vec3(180.,110.,180.)+19.))-.5;normal=normalize(normal+k_*.75);}
   #include <clearcoat_normal_fragment_begin>`)
 }
 m.customProgramCacheKey=()=>'yard-cat';m.name='cat';return m
}
function iris(){
 const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d')!;x.fillStyle='#150f08';x.fillRect(0,0,256,128)
 const g=x.createRadialGradient(128,64,4,128,64,40);g.addColorStop(0,'#d9c25a');g.addColorStop(.55,'#a99a34');g.addColorStop(.86,'#6d7a2c');g.addColorStop(1,'#150f08');x.fillStyle=g;x.beginPath();x.arc(128,64,40,0,7);x.fill()
 x.fillStyle='#050403';x.beginPath();x.ellipse(128,64,9,31,0,0,7);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
// Sun on the floor, in the bars of the window it came through, and the shade
// that a cat makes.
function patch(){
 const u={sun:{value:new T.Color(0,0,0)}},m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:'varying vec2 at;void main(){at=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 at;uniform vec3 sun;void main(){vec2 q=vec2(at.x+.42*at.y,at.y);float s=smoothstep(.045,-.045,abs(fract(q.x/.34)-.5)*.34-.105)*step(abs(q.x),.85),y=smoothstep(.62,.38,abs(q.y));gl_FragColor=vec4(sun,s*y);}`})
 const g=new T.PlaneGeometry(2.6,1.4).rotateX(-PI/2),mesh=new T.Mesh(g,m);mesh.name='sunspot';return {mesh,u,dispose(){g.dispose();m.dispose()}}
}
function shade(){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},vertexShader:'varying vec2 at;void main(){at=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 at;uniform float k;void main(){float d=length(at);gl_FragColor=vec4(.012,.009,.007,k*.90*pow(max(0.,1.-d),.95));}'}),g=new T.PlaneGeometry(.66,.42).rotateX(-PI/2),mesh=new T.Mesh(g,m);mesh.name='shade';mesh.renderOrder=2;return {mesh,m,dispose(){g.dispose();m.dispose()}}
}
export type Cat=ReturnType<typeof cat>
export function cat(set:Stage,model:Model){
 const root=new T.Group(),body=new T.Group(),material=coat(),texture=iris(),glass=new T.MeshPhysicalMaterial({map:texture,roughness:.06,clearcoat:1,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.10}),ball=new T.SphereGeometry(.0094,20,14),under=shade(),sun=patch()
 const {geometry,rest,bones:pairs}=model,bones=pairs.map(([a,b])=>{const o=new T.Bone();o.name=a+b;o.matrixAutoUpdate=false;body.add(o);return o}),skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),mesh=new T.SkinnedMesh(geometry,material)
 root.name='cat';mesh.bind(skeleton,new T.Matrix4());mesh.frustumCulled=false;mesh.receiveShadow=true;body.add(mesh)
 const skull=new T.Group();skull.matrixAutoUpdate=false;body.add(skull)
 const eyes=[-1,1].map(s=>{const e=new T.Mesh(ball,glass);e.position.set(.2232,.3348,s*.0212);e.rotation.y=-s*.42;skull.add(e);return e})
 root.add(body,under.mesh,sun.mesh);under.mesh.position.y=.007;sun.mesh.position.set(spot.x-.05,.005,spot.z+.06);sun.mesh.rotation.y=.35;thrifty(root);subject(root)
 const now:Joints=Object.fromEntries(Object.keys(rest).map(k=>[k,V()])),q=new T.Quaternion(),one=V(1,1,1),a=V(),b=V(),dir=V(),eye=V(),there=V()
 type Mode='sit'|'rise'|'bow'|'settle'|'go'|'gone'|'come'
 const s={mode:'sit' as Mode,t:0,clock:3,sit:1,bow:0,walk:0,step:0,far:0,heading:turned,after:'bow' as 'bow'|'go',next:9,look:0,until:2,yaw:0,pitch:0,n:0,blink:0}
 const to=(mode:Mode)=>{s.mode=mode;s.t=0}
 const line=away.clone().sub(spot),long=line.length(),out=atan2(-line.z,line.x)
 const turnTo=(h:number,rate:number)=>{const d=atan2(sin(h-s.heading),cos(h-s.heading));s.heading+=clip(d,-rate,rate);return Math.abs(d)<.12}
 function act(dt:number){
  s.t+=dt
  if(s.mode==='sit'){s.sit=min(1,s.sit+dt/.8);s.bow=0;turnTo(turned,dt*1.6);if(s.t>s.next){s.after='bow';to('rise');s.next=16+22*chance(++s.n,4.4)}}
  else if(s.mode==='rise'){s.sit=max(0,s.sit-dt/.65);if(s.after==='go')turnTo(out,dt*2.6);if(s.sit===0)to(s.after)}
  else if(s.mode==='bow'){s.bow=ease(s.t/.9)*(1-ease((s.t-2.6)/.8));if(s.t>3.5)to('settle')}
  else if(s.mode==='settle'){s.sit=min(1,s.sit+dt/.9);if(s.sit===1)to('sit')}
  else if(s.mode==='go'){if(turnTo(out,dt*2.6))s.walk=min(1,s.walk+dt/.5);s.far+=dt*pace*s.walk;s.step+=dt*pace*s.walk/stride;if(s.far>=long){s.next=38+40*chance(++s.n,7.7);to('gone')}}
  else if(s.mode==='gone'){if(s.t>s.next){s.heading=out+PI;to('come')}}
  else{s.walk=clip((s.far)/.25);s.far=max(0,s.far-dt*pace*max(.25,s.walk));s.step+=dt*pace*max(.25,s.walk)/stride;if(s.far===0){s.walk=0;s.next=14+20*chance(++s.n,3.3);to('settle')}}
 }
 // Legs that walk: a paw on the ground stays where it is, and the joints above
 // it follow.
 const knee=(from:T.Vector3,to:T.Vector3,l1:number,l2:number,bend:number,o:T.Vector3)=>{const dx=to.x-from.x,dy=to.y-from.y,d=min(hypot(dx,dy),l1+l2-1e-4),h=(l1*l1-l2*l2+d*d)/(2*d),r=Math.sqrt(max(0,l1*l1-h*h));o.set(from.x+dx/d*h-dy/d*r*bend,from.y+dy/d*h+dx/d*r*bend,(from.z+to.z)/2)}
 function legs(w:number){
  ([['L',0,0],['R',.5,0],['L',.25,1],['R',.75,1]] as const).forEach(([n,phase,fore])=>{
   const u=((s.step+phase)%1+1)%1,down=.62,on=u<down,k=on?u/down:(u-down)/(1-down),x=stride*down*(on?.5-k:ease(k)-.5)*w,y=on?0:.034*sin(PI*k)*w
   if(fore){const p=now[n+'paw'],r=now[n+'wrist'],e=now[n+'elbow'],h=now[n+'shoulder'];p.x+=x;p.y+=y;r.x+=x-.012*(on?0:sin(PI*k))*w;r.y+=y*1.25;knee(h,r,.074,.099,1,e)}
   else{for(const j of ['ball','toe','hock']){now[n+j].x+=x*(j==='hock'?.94:1);now[n+j].y+=y*(j==='hock'?1.15:1)}knee(now[n+'hip'],now[n+'hock'],.085,.110,-1,now[n+'knee'])}
  })
 }
 function pose(dt:number,you:T.Vector3,horse:T.Vector3|undefined,quick:boolean){
  const S=ease(s.sit),B=ease(s.bow),t=s.clock+=dt
  for(const k in now)now[k].copy(rest[k]).lerp(bow[k],B).lerp(sit[k],S)
  if(s.walk>0){
   legs(s.walk);for(const k of ['pelvis','loin','chest','neck','head','nose'])now[k].y+=.005*sin(s.step*4*PI+(k==='chest'?.8:0))*s.walk
   // Tail up: all is well.
   for(let i=1;i<=6;i++)now['t'+i].lerp(a.set(-.216-.012*i+.010*max(0,i-4)**2*-1.6,.262+.047*i-(i>5?.012:0),.006*i*sin(t*1.7)),s.walk)
  }else if(S>.5){
   // Only the end of the tail has an opinion.
   const f=max(0,sin(t*.43+1))**6;for(let i=3;i<=6;i++){now['t'+i].z+=.004*(i-2)*sin(t*2.6-i*.7)*(.3+f*2.2);now['t'+i].y+=.006*(i-3)*f*(1+sin(t*3.1-i))}
   for(const k of ['chest','neck','Lshoulder','Rshoulder'])now[k].y+=.0016*sin(t*1.9)
  }
  // Whom it looks at. It has all the time in the world.
  if((s.until-=dt)<0||quick&&s.look!==1&&s.until>.6){const r=quick?0:chance(++s.n,2.2);s.look=r<.40?1:r<.74&&horse?2:r<.88?3:4;s.until=quick?2.4:2.2+4.5*chance(s.n,5.1)}
  eye.copy(now.head).applyMatrix4(body.matrix);there.copy(s.look===1?you:s.look===2&&horse?horse:s.look===3?a.set(6.2,.25,1.6):a.set(4.3,.05,.6))
  dir.subVectors(there,eye).applyQuaternion(q.setFromAxisAngle(a.set(0,1,0),-s.heading))
  const free=(1-s.walk*.8)*(1-B),goal=clip(atan2(-dir.z,dir.x),-1.25,1.25)*free,up=clip(atan2(dir.y,hypot(dir.x,dir.z)),-.5,.55)*free,k=1-Math.exp(-dt*5.5);s.yaw+=(goal-s.yaw)*k;s.pitch+=(up-s.pitch)*k
  now.nose.sub(now.head).applyAxisAngle(a.set(0,0,1),s.pitch+.06*sin(t*.5)*free).applyAxisAngle(a.set(0,1,0),s.yaw).add(now.head)
  // Shut slowly and opened again: that is how a cat says it.
  const c=t%7.3,slow=s.look===1&&s.until>1&&c<2?ease(c/.45)*(1-ease((c-1.05)/.6)):0,wink=c>5&&c<5.2?1:0;s.blink=max(slow,wink);for(const e of eyes)e.scale.y=1-.9*s.blink
  body.position.copy(spot).addScaledVector(line,s.far/long);body.rotation.y=s.heading;body.updateMatrix();under.mesh.position.set(body.position.x,.007,body.position.z);under.mesh.rotation.y=s.heading;under.mesh.scale.set(mix(1,.72,S),1,1)
  pairs.forEach(([i,j],n)=>{a.subVectors(rest[j],rest[i]).normalize();b.subVectors(now[j],now[i]).normalize();q.setFromUnitVectors(a,b);bones[n].matrix.compose(a.copy(now[i]).sub(b.copy(rest[i]).applyQuaternion(q)),q,one);bones[n].matrixWorldNeedsUpdate=true;if(i==='head'){skull.matrix.copy(bones[n].matrix);skull.matrixWorldNeedsUpdate=true}})
 }
 let wait=0,box:Box|undefined
 pose(0,V(-.6,1.6,2.9),undefined,false);root.visible=false
 return {
  root,state:s,
  face(b:Box){box=b;b.root.add(root)},
  // The sun comes and goes with the hour and the weather.
  light(c:readonly number[],strength:number){sun.u.sun.value.setRGB(c[0]*strength,c[1]*strength,c[2]*strength);sun.mesh.visible=strength>.02;glass.emissiveIntensity=strength>.05?.03:.20},
  // A horse made a fuss.
  flee(){if(s.mode==='sit'||s.mode==='settle'||s.mode==='bow'){s.after='go';s.bow=0;to('rise')}},
  shown(){root.visible=true},
  step(dt:number,you:T.Vector3,horse:T.Vector3|undefined,quick:boolean){
   if(!box||!root.visible)return
   act(dt);body.visible=under.mesh.visible=s.mode!=='gone';wait+=dt
   if(!body.visible||wait<1/45)return
   pose(min(wait,.1),box.root.worldToLocal(you.clone()),horse&&box.root.worldToLocal(horse.clone()),quick);wait=0
  },
  dispose(){root.removeFromParent();skeleton.dispose();material.dispose();glass.dispose();texture.dispose();ball.dispose();under.dispose();sun.dispose();geometry.dispose()}
 }
}
