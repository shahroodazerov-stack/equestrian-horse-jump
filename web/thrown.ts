import * as T from 'three'
import {clip,rand} from './mesh'
import {harrow} from './harrow'
import type {Impression} from './footing'
import type {Furrow} from './jump/stop'
import type {Splash} from './physics/water'
import {puddleAt,wetness} from './light/soak'
import {drawable} from './view/drawable'

// What the feet throw up. Each hoof strike and each push-off sends out a few
// dozen small pictures that fly on their own arcs: sheets that tear into
// drops, single drops, sand, clods, torn grass and a little mist. Their whole
// flight is worked out from the time of the strike, so a pause or a step
// back in a replay shows the same spray.
export type Ground='water'|'sand'|'turf'
let sheet:T.Texture|undefined,pending:Promise<void>|undefined
// A pole on its way down that meets the ground: see clods/thuds.ts. And a horse who goes down (horse/falls.ts), who is `wide`,
// half of him in metres, drives out `lots` times as much and takes it on with him at `on` metres a second.
export type Thud={tick:number,limb:number,x:number,v:number,dx:number,dv:number,long:number,low:number,speed:number,mass:number,wet?:boolean,wide?:number,lots?:number,on?:number}
export function loadThrown(){
 return pending??=(async()=>{
  try{
   const img=new Image();img.src='./footing/thrown.webp';await drawable(img)
   sheet=new T.Texture(img);sheet.anisotropy=2;sheet.needsUpdate=true
  }catch{/* The feet leave prints without spray. */}
 })()
}
const cell={sheet:0,drops:4,grains:8,mist:12,clod:13,torn:14,drop:15}
type Kind=keyof typeof cell
const linear=(r:number,g:number,b:number)=>new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace)

export function thrown(low:boolean,site=0,place:(x:number,v:number)=>{ground:Ground,y:number},loose=false,light:readonly number[]=[.7,.65,.56]){
 const capacity=low?2000:9000
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
 g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3))
 g.setIndex([0,1,2,1,3,2])
 // home: place and tick of departure. push: speed and drag.
 // trait: first and last size, life, picture. tone: colour and strength.
 const data=['home','push','trait','tone'].map(name=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,a);return a
 })
 // How far a drop may fall below its start. Only what drips off the horse has any.
 const falls=new T.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage);g.setAttribute('fall',falls)
 const now={value:0}
 g.instanceCount=0
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,depthWrite:false})
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{now,thrownMap:{value:sheet??null}})
  shader.vertexShader=`attribute vec4 home,push,trait,tone;attribute float fall;uniform float now;varying vec2 cut;varying vec4 dye_;varying vec4 age_,side_;varying vec2 roll_;\n`+shader.vertexShader.replace('#include <begin_vertex>',`
   float t=(now-home.w)/120.,kind=floor(trait.w),luck=fract(trait.w),a=t/trait.z;
   vec3 transformed=vec3(0.,-900.,0.);
   cut=vec2(0.);dye_=vec4(0.);age_=vec4(0.);side_=vec4(0.);roll_=vec2(1.,0.);
   if(t>0.&&a<1.){
    float k=push.w,e=(1.-exp(-k*t))/k,weight=kind==12.?.35:9.81;
    vec3 c=home.xyz+push.xyz*e;c.y-=weight*(t-e)/k;
    vec3 v=push.xyz*exp(-k*t);v.y-=weight*e;
    vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
    // The camera of the reflection looks straight up. Its drops turn to the eye below the water.
    if(viewMatrix[1][2]<-.999){vec3 n=normalize(cameraPosition-c);R=normalize(vec3(n.z,0.,-n.x));U=cross(n,R);}
    float s=mix(trait.x,trait.y,1.-(1.-a)*(1.-a));
    // Sheets and flying drops point along their flight. The rest tumble.
    vec2 way=vec2(dot(v,R),dot(v,U));float pace=length(way);way/=max(pace,1e-4);
    bool aims=kind<12.||kind==15.;
    float angle=aims?atan(-way.x,way.y)+(kind>3.5&&kind<11.5?(luck-.5)*.9:0.):6.283*luck+(kind>11.5&&kind<14.5&&kind!=12.?(luck-.5)*34.*t:(luck-.5)*1.6*t);
    vec2 at=position.xy*vec2(s*(luck>.5?1.:-1.),kind<12.?s*(1.+.17*pace):kind==15.?s+pace*.0021:s);
    if(kind<4.)at.y+=s*.55;
    // Dust spreads along the ground, each wisp in a shape of its own.
    if(kind==12.){at*=vec2(1.25+.5*fract(luck*7.3),.62+.3*fract(luck*13.7));angle*=.12;}
    float C=cos(angle),S=sin(angle);
    vec2 o=vec2(at.x*C-at.y*S,at.x*S+at.y*C);
    if(c.y>home.y-fall-s*.8)transformed=c+R*o.x+U*o.y;
    cut=(vec2(mod(kind,4.),3.-floor(kind/4.))+position.xy*.496+.5)*.25;
    dye_=tone;age_=vec4(a,kind,luck,t);roll_=vec2(C,S)*vec2(1.,luck>.5?1.:-1.);
    // Where in the cloud it flies: on which side, and how much of the cloud is still around it.
    vec3 gone=c-home.xyz;side_=vec4(mat3(viewMatrix)*normalize(push.xyz*vec3(1.,.55,1.)+vec3(0.,1e-3,0.)),exp(-dot(gone,gone)*7.));
   }`)
  shader.fragmentShader='uniform sampler2D thrownMap;varying vec2 cut;varying vec4 dye_,age_,side_;varying vec2 roll_;float bead_,wet_,film_;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    float kind=floor(age_.y+.5),a=age_.x;
    // Grains stay grains from farther away: they are looked up a little sharper than the size asks for.
    vec3 pic=texture2D(thrownMap,cut,kind>7.5&&kind<11.5?-1.3:0.).rgb;wet_=kind<8.||kind==15.?1.:0.;
    // The level of the cut rises with age.
    float level=kind<4.?mix(.10,.70,pow(a,.8)):kind<8.?mix(.16,.62,a):kind<12.?mix(.27,.80,a):.12;
    float soft=max(kind<4.?.16:.10,fwidth(pic.r));
    float body=smoothstep(level-soft*.5,level+soft,pic.r);
    // From far away the grains are smaller than a point of the picture. Then they count by how thick they lie.
    if(wet_<.5)body=mix(body,(kind<11.5?smoothstep(.10+.45*a,.62+.55*a,pic.r):clamp(pic.r*1.25-.04,0.,1.))*(1.-.8*a),smoothstep(2.4,7.,fwidth(cut.x)*1024.));
    // A wisp is torn by the same grains that fly in it, more and more as it thins. Never a round disc.
    if(kind==12.){vec2 q=fract((cut-vec2(0.,.0))*4.)*.92+.04;float torn=texture2D(thrownMap,(vec2(floor(fract(age_.z*5.)*4.),1.)+q)*.25).r*.62+texture2D(thrownMap,(vec2(floor(fract(age_.z*11.)*4.),1.)+fract(q*.71+age_.z))*.25).r*.38;
     body=pic.r*smoothstep(.02,.62+.3*a,pic.r*1.15-.18+.95*torn-.55*a)*smoothstep(0.,.10,a)*(1.-a)*(1.-a);}
    if(kind>12.5)body*=1.-smoothstep(.86,1.,a);
    // A lump near the lens is crumb on crumb, with roots and pits in it and a torn rim.
    float crumb_=1.;
    if(kind==13.){float near_=smoothstep(.10,.02,fwidth(cut.x)*4.);if(near_>0.){vec2 q=cut*4.*7.+age_.z*31.,i=floor(q),f=q-i;f=f*f*(3.-2.*f);
     vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+vec2(1.),vec2(127.1,311.7))))*43758.55);
     float n=mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);crumb_=mix(1.,.42+1.15*n,near_);body*=mix(1.,smoothstep(.02,.20,pic.r-.55*n*(1.-pic.r)),near_);}}
    diffuseColor=vec4(dye_.rgb*crumb_,dye_.a*body);
    // Thin films let the water behind show through. Beads are bright.
    // A sheet is glass with bright ribs: between them it is as dark as what it mirrors.
    film_=kind<4.?smoothstep(level+.06,level+.46,pic.r):kind<8.?smoothstep(level-.02,level+.36,pic.r):1.;
    if(wet_>.5){diffuseColor.a*=kind<4.?mix(.16,.92,film_):kind<8.?mix(.20,1.,film_):mix(.34,1.,smoothstep(level,level+.42,pic.r));diffuseColor.rgb*=mix(vec3(.34,.38,.40),vec3(1.),film_);}
    if(diffuseColor.a<.012)discard;
    bead_=pic.r;`)
   .replace('#include <color_fragment>','')
   .replace('#include <normal_fragment_maps>',`
    vec2 tilt=(pic.gb*2.-1.)*vec2(sign(roll_.y+1e-5)*0.+1.,1.);tilt=vec2(tilt.x*roll_.x-tilt.y*roll_.y,tilt.x*roll_.y+tilt.y*roll_.x);
    normal=normalize(vec3(tilt*mix(.7,1.1,wet_),.75));`)
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    // Drops scatter light in every direction and most of it onwards, so a
    // splash against the sun shines. Sand and soil are lit as small solids.
    void RE_Thrown(const in IncidentLight light,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 K,const in PhysicalMaterial m,inout ReflectedLight sum){
     float d=dot(N,light.direction),on=max(0.,dot(-V,light.direction));
     // A lump has a dark side. Grains in a cloud hand the light on from one to the next: it is nearly as bright as the ground it came from,
     // from every side. Lit as lumps they had half of that, and under lamps they were smoke.
     float fine_=step(7.5,age_.y)*step(age_.y,12.5),solid=mix(.16,.52,fine_)+mix(.56,.40,fine_)*clamp(d*.7+.3,0.,1.),drop=.07+.76*smoothstep(-.45,.85,d)+1.9*on*on*on*on;
     // The side of the cloud that looks away from the sun lies in its own shade.
     drop*=mix(1.,mix(.26,1.08,smoothstep(-.75,.55,dot(side_.xyz,light.direction))),.35+.65*side_.w);
     // A low lamp gives the ground only its slanting share, and the cloud over it no more: with the whole of four masts it was whiter than the sand.
     if(fine_>.5)solid*=min(1.,.10+1.12*max(0.,dot(light.direction,vec3(viewMatrix[1][0],viewMatrix[1][1],viewMatrix[1][2]))));
     sum.directDiffuse+=light.color*m.diffuseColor*.31831*mix(solid,drop,wet_);
     float glint=pow(max(0.,dot(N,normalize(light.direction+V))),70.);
     sum.directSpecular+=light.color*wet_*glint*mix(.55,.30,film_)*bead_;
    }`)
   .replace('#include <lights_fragment_begin>',`
    #undef RE_Direct
    #define RE_Direct RE_Thrown
    #include <lights_fragment_begin>
    #undef RE_Direct
    #define RE_Direct RE_Direct_Physical`)
   .replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=wet_*(1.-film_)*.6;reflectedLight.indirectDiffuse*=mix(1.,mix(.80,.42,side_.w)*mix(.30,1.18,smoothstep(-.50,.62,normal.y)),wet_);')
 }
 mat.customProgramCacheKey=()=>'thrown3'
 const mesh=new T.Mesh(g,mat)
 mesh.name='Thrown footing';mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.renderOrder=4;mesh.visible=false
 // The pictures already hold world coordinates.
 mesh.matrixAutoUpdate=false

 let slot=0,used=0,until=-Infinity,since=Infinity,first=0,count=0
 const [home,push,trait,tone]=data
 function put(kind:Kind,r:()=>number,x:number,y:number,z:number,tick:number,vx:number,vy:number,vz:number,drag:number,s0:number,s1:number,life:number,col:T.Color,shade:number,alpha:number,fall=0){
  const i=slot;slot=(slot+1)%capacity;used=Math.min(capacity,used+1)
  if(!count)first=i;count++
  home.setXYZW(i,x,y,z,tick);push.setXYZW(i,vx,vy,vz,drag)
  // Nothing outlives its fall.
  if(kind!=='mist'&&!fall)life=Math.min(life,vy/4.905+.05)
  falls.setX(i,fall)
  const many=kind==='sheet'||kind==='drops'||kind==='grains'
  trait.setXYZW(i,s0,s1,life,cell[kind]+(many?Math.floor(r()*4):0)+.002+.996*r())
  tone.setXYZW(i,col.r*shade,col.g*shade,col.b*shade,alpha)
  since=Math.min(since,tick);until=Math.max(until,tick+life*120)
 }
 const foam=linear(200,210,213),pond=linear(158,160,146),murk=linear(170,162,148),loam=linear(70,54,37),leaf=linear(92,116,48)
 const {red,green,blue,damp}=harrow(site,loose),// Sand in the air is as dyed as the floor and shades itself.
  grain=linear(red,green,blue).multiply(new T.Color(...light as [number,number,number])).multiplyScalar(.98),clump=grain.clone().multiplyScalar(.74-.16*damp)
 const share=low?.45:1
 type Contact={m:Impression,struck?:boolean,left?:boolean}
 const contacts:Contact[]=[]
 // Belly, tail and boots drip for a few strides. The drops leave a horse
 // that has gone on, so they start where it will be by then.
 function drip(m:Impression,y:number,e:number,f:number,b:number,r:()=>number,times:(n:number,act:(a:number)=>void)=>void){
  const X=m.x,Z=-m.v
  times(30*e,()=>{
   const wait=.12+1.5*r()**1.6,go=m.speed*wait+(r()-.5)*1.5,out=(r()-.5)*.5,x=X+f*go+b*out,z=Z-b*go+f*out,here=place(x,-z),high=r()<.6?.85+.2*r():.25+.6*r(),slow=.80+.15*r()
   if(Math.abs(here.y-y)<1)put('drop',r,x,here.y+high,z,m.tick+wait*120,f*m.speed*slow,.15*r(),-b*m.speed*slow,.35,.0026+.0036*r()**2,.0024,Math.sqrt(high/4.905)+.05,foam,1.,.9,high)
  })
 }
 // Water that the physics saw leave the river: so many litres from this place, with this
 // speed ahead and up. A hoof that comes down throws a crown, one that cuts through draws
 // a sheet after it. All comes from the record, so any order of pictures shows the same.
 let told=false,poured=0,before:Splash|undefined
 function crown(q:Splash){
  const {y}=place(q.x,q.v),r=rand(Math.imul(q.tick*13+q.limb*7+Math.round(q.litres*50),2654435761)),l=q.litres<4.2?q.litres:4.2+.4*(Math.min(16,q.litres)-4.2),pace=Math.hypot(q.vx,q.vv),f=pace>.05?q.vx/pace:0,b=pace>.05?q.vv/pace:1
  const hit=l>.9,X=q.x,Z=-q.v,U=q.up,ahead=Math.min(pace,7.5)
  // on and out are metres a second along the push of the leg and across it.
  const fly=(kind:Kind,on:number,out:number,up:number,drag:number,s0:number,s1:number,life:number,col:T.Color,shade:number,alpha:number,from=.05)=>{
   const w=Math.hypot(on,out)||1,a0=on/w*from,o0=out/w*from
   put(kind,r,X+f*a0+b*o0,y+.005,Z-b*a0+f*o0,q.tick-1+1.4*r(),f*on+b*out,Math.max(.25,up),-b*on+f*out,drag,s0,s1,life,col,shade,alpha)
  }
  const times=(n:number,act:(a:number)=>void)=>{const c=Math.floor(n*share+r());for(let i=0;i<c;i++)act(6.283*(i+r())/c)}
  if(hit){
   const w=.55+.45*Math.sqrt(q.litres/3.8),side=.9+.42*U
   // The wall of the crown, thin and torn at its rim, leaning the way the leg pushed.
   times(13*w*Math.sqrt(l),a=>{const g=.55+.6*r();fly('sheet',Math.cos(a)*side*g+ahead*(.25+.35*r()),Math.sin(a)*side*g,U*(.34+.42*r()),1.5,.07+.03*l,.20+.055*l+.10*r(),.34+.26*r(),foam,.92+.25*r(),.70,.10)})
   times(32*l,a=>{const g=.25+1.15*r();fly('drops',Math.cos(a)*side*g+ahead*(.15+.65*r()),Math.sin(a)*side*g,U*(.22+.72*r()**1.3),1.45,.045,.13+.22*r()**2,.95,foam,.72+.45*r(),.55+.40*r(),.09)})
   times(120*l,a=>{const g=.2+1.7*r()**1.2;fly('drop',Math.cos(a)*side*g+ahead*(.1+.9*r()),Math.sin(a)*side*g,U*(.18+.95*r()**1.4),.7,.0026+.0092*r()**2.4,.0024,1.5,foam,1.,.95,.09)})
   times(2.4*l,a=>{const g=.3+.7*r();fly('mist',Math.cos(a)*side*g+ahead*.3,Math.sin(a)*side*g,U*(.18+.25*r()),2.4,.12,.42+.28*r(),.6+.4*r(),foam,1.,.13,.08)})
   return
  }
  // The bow wave of a leg that goes through: a low fan to both sides and ahead.
  times(3.4*l,()=>{const o=r()<.5?-1:1;fly('sheet',ahead*(.30+.4*r()),o*(.35+1.1*r()),U*(.35+.45*r()),1.5,.05,.13+.10*r(),.24+.18*r(),foam,.88+.25*r(),.58,.06)})
  times(17*l,()=>{const o=r()<.5?-1:1;fly('drops',ahead*(.25+.6*r()),o*(.2+1.5*r()),U*(.30+.75*r()**1.3),1.5,.032,.07+.11*r()**2,.7,foam,.68+.45*r(),.42+.34*r(),.06)})
  times(26*l,()=>{const o=r()<.5?-1:1;fly('drop',ahead*(.2+.85*r()),o*(.2+1.9*r()),U*(.35+1.05*r()**1.4),.7,.0022+.0056*r()**3,.002,1.2,foam,1.,.9,.06)})
 }
 function pour(all:readonly Splash[],tick:number){
  // The list was cut short by a jump back in time, or it is the list of another ride.
  if(poured>all.length||poured&&all[poured-1]!==before)poured=0
  if(!poured){let k=all.length;while(k&&all[k-1].tick>tick-170)k--;poured=k}
  while(poured<all.length&&all[poured].tick<=tick)crown(all[poured++])
  before=poured?all[poured-1]:undefined
  show(tick)
 }
 function burst(m:Impression,kick:boolean){
  const {ground,y}=place(m.x,m.v),hind=m.limb%2===0
  const tick=kick?m.off!:m.tick+120*(m.late??0),dir=kick?m.releaseDir??m.dir:m.dir
  const r=rand(Math.imul(m.tick*13+m.limb+(kick?5903:1),2654435761)),f=Math.sin(dir),b=Math.cos(dir)
  const pace=clip((m.speed-.8)/6.4),X=m.x,Z=-m.v
  // What the physics saw this hoof tear loose. Then lumps and sods fly as real ones (web/clods/), and grains and
  // dust are as many as the litres of this print ask for: more out of a deep hole, next to none off firm ground.
  const lost=kick&&ground!=='water'?(mesh.userData.lost as ((m:Impression)=>number|undefined)|undefined)?.(m):undefined
  const plenty=lost===undefined?1:ground==='sand'?Math.min(2.2,Math.max(.85,Math.sqrt(lost/.018))):Math.min(1.9,Math.max(.25,Math.sqrt(lost/.024)))
  // ahead and out are metres a second along and across the direction of travel.
  const fly=(kind:Kind,ahead:number,out:number,up:number,drag:number,s0:number,s1:number,life:number,col:T.Color,shade:number,alpha:number,from=.05,lift=.01,wait=1.6)=>{
   if(lost!==undefined&&(kind==='clod'||kind==='torn'))return
   const l=Math.hypot(ahead,out)||1,a0=ahead/l*from,o0=out/l*from
   put(kind,r,X+f*a0+b*o0,y+lift,Z-b*a0+f*o0,tick+wait*r(),f*ahead+b*out,up,-b*ahead+f*out,drag,s0,s1,life,col,shade,alpha)
  }
  const times=(n:number,act:(a:number)=>void)=>{const c=Math.floor(n*share*plenty+r());for(let i=0;i<c;i++)act(6.283*(i+r())/c)}
  const wet=ground==='water'?0:wetness(tick)
  // Wet ground gives off no dust. It comes away in dark clods that hold together,
  // and out of a puddle the foot drives a flat fan of dirty water.
  const mire=(e:number,dark:number,lump:T.Color,crumb:T.Color)=>{
   const pool=puddleAt(X,Z,wet,ground==='sand'?'sand':'turf'),back=kick?-1:.35,W=clip(wet*1.6)
   times((kick?26:14)*e*(1-.5*pool),()=>fly('clod',back*(.3+3.*r())*e+(kick?0:(r()-.5)*2.2*e),(r()-.5)*1.6*e,(.7+2.3*r())*e,.45,.005+.019*r()**2.4,.006,1.,lump,dark*(.8+.5*r()),1.,.05,.02))
   times((kick?16:12)*e*(1-.6*W),()=>fly('grains',back*(.35+1.9*r())*e+(kick?0:(r()-.5)*1.6*e),(r()-.5)*1.2*e,(.5+1.5*r())*e,2.,.025,.07+.06*r(),.5,crumb,dark*(.8+.4*r()),.95,.05,.01))
   times((14+70*pool)*W*e,a=>{const q=(.4+2.5*r()**1.3)*e;fly('drop',kick?-(.2+3.*r())*e:Math.cos(a)*q+.4*e,kick?(r()-.5)*2.2*e:Math.sin(a)*q,(.7+2.9*r()**1.4)*e,.7,.0022+.0048*r()**3,.002,1.1,foam,.85,.85,.06)})
   // At speed the sole flings a little water up behind it. Some of it is as high as the lens when that comes by.
   if(kick&&hind)times(7*W*clip((m.speed-4.5)/4),()=>fly('drop',-(.3+2.2*r()),(r()-.5)*2.,3.4+2.8*r()**1.4,.5,.0024+.0036*r()**2,.002,1.4,foam,.85,.85,.06))
   if(pool<=0)return
   const p=pool*e
   times((kick?7:15)*p,a=>{const q=(.9+1.3*r())*e;fly('sheet',kick?-(.7+1.5*r())*e:Math.cos(a)*q+.4*e,kick?(r()-.5)*1.3*e:Math.sin(a)*q,(.75+1.*r())*e,1.3,.05,.15+.07*r(),.30+.16*r(),murk,.8+.3*r(),.62,.07,0.)})
   times((kick?34:62)*p,a=>{const q=(.5+2.5*r())*e;fly('drops',kick?-(.4+2.7*r())*e:Math.cos(a)*q+.5*e,kick?(r()-.5)*2.*e:Math.sin(a)*q,(.6+2.2*r()**1.4)*e,1.6,.03,.08+.11*r()**2,.7,murk,.6+.5*r(),.5+.3*r(),.07)})
  }
  if(ground==='water'){
   // The physics tells how much each leg threw and where: see `pour`. Then a step only drips.
   if(told){if(!kick)drip(m,y,.30+.80*pace,f,b,r,times);return}
   const e=(kick?.62*pace*(hind?1:.7):.30+.80*pace)*(m.landing&&!kick?1.55:1)
   if(kick){
    // The foot pulls a rope of water up and back as it leaves.
    times(9*e,()=>fly('sheet',-(.5+1.4*r())*e,(r()-.5)*1.1*e,(1.5+1.7*r())*e,1.1,.06,.20,.36+.2*r(),foam,.8+.3*r(),.62))
    times(48*e,()=>fly('drops',-(.4+2.6*r())*e,(r()-.5)*1.9*e,(1.2+3.1*r())*e,1.5,.035,.085+.13*r()**2,.75,foam,.55+.5*r(),.44+.34*r()))
    times(70*e,()=>fly('drop',-(.2+3.6*r())*e,(r()-.5)*2.6*e,(1.+4.*r()**1.3)*e,.7,.0022+.0052*r()**3,.002,1.3,foam,1.,.9))
    return
   }
   times(15*e,a=>{const q=(.75+.75*r())*e;fly('sheet',Math.cos(a)*q+.45*e,Math.sin(a)*q,(1.35+1.5*r())*e,1.2,.055,.19+.06*r(),.36+.2*r(),foam,.85+.3*r(),.66,.075,0.)})
   times(86*e,a=>{const q=(.35+2.1*r())*e;fly('drops',Math.cos(a)*q+.5*e,Math.sin(a)*q,(.9+3.3*r()**1.4)*e,1.6,.035,.085+.14*r()**2,.8,foam,.55+.5*r(),.42+.34*r(),.08)})
   times(230*e,a=>{const q=(.3+3.3*r()**1.3)*e;fly('drop',Math.cos(a)*q+.5*e,Math.sin(a)*q,(.8+4.3*r()**1.5)*e,.7,.0022+.0056*r()**3,.002,1.4,foam,1.,.9,.08)})
   times(7*e,a=>{const q=(.3+.7*r())*e;fly('mist',Math.cos(a)*q,Math.sin(a)*q,(.5+.9*r())*e,2.2,.09,.36+.2*r(),.55+.3*r(),pond,1.1,.34,.08,.05)})
   drip(m,y,e,f,b,r,times)
  }else if(ground==='sand'){
   // Half a ton that comes down on one forefoot drives out a crown of sand, and the hind feet that
   // lift it over a fence dig in and throw a spadeful behind them. More of it, and faster.
   const h=(kick?m.push:m.hard)??0,e=(kick?1.32*pace*(hind?1:.55):m.landing?1.42:.12+.66*pace)*(1+.34*h),n=1+1.9*h
   if(e<.05)return
   if(wet>.12){mire(e,.62-.30*clip(wet*1.8),clump,grain);return}
   if(kick){
    // A few crumbs that held together fly higher and farther than the grains, up to a man's hip. They fall like stones.
    times((hind?3.2+9*h:.8)*e*clip((m.speed-4.2)/3),()=>fly('clod',-(.5+2.2*r()),(r()-.5)*1.7,2.7+2.1*r()**1.5,.2,.006+.010*r()**2,.005,1.2,clump,.8+.4*r(),1.,.05,.02))
    // The toe leaves last and flings a tongue of sand after itself. It opens as it flies, and what stands behind it shows through:
    // laid on thick it was a cloud of cotton wool over a metre high, and a ring is watered so that there is none.
    const tongue=(r()-.5)*.5
    times(44*e*n,()=>{const g=r()**1.3;fly('grains',-(.35+3.4*g)*e,(tongue+(r()-.5)*(.6+.7*r()))*(.35+g)*e,(.30+1.6*g+.9*r()**2)*e,1.1,.014+.012*r(),.045+.10*r()**2+.02*h,.6+.4*g,grain,.50+.50*r(),.34+.34*r(),.03+.08*r(),.01,9)})
    // Around it the single crumbs, flung wide. In a photograph they are what one sees first: a hundred dots, each on
    // its own arc, as high as his hocks at the canter and over the lowest rail when he takes off.
    times(135*e*n,()=>{const g=r()**.8;fly('grains',-(.6+4.2*g)*e,(tongue*.6+(r()-.5)*1.5)*(.5+.8*g)*e,(.6+2.4*r()**1.5)*e,.55,.006+.011*r()**2,.011+.018*r()**2,1.2,r()<.4?clump:grain,.55+.50*r(),.85+.15*r(),.04+.08*r(),.02,10)})
    times(44*e*n,()=>fly('clod',-(.3+2.9*r())*e,(r()-.5)*1.3*e,(.7+2.2*r())*e,.6,.003+.013*r()**2.4,.004,.9,clump,.8+.5*r(),1.,.05,.02))
    times((6+9*h)*(1-damp)*e,()=>fly('mist',-(.2+1.5*r())*e,(r()-.5)*.9*e,(.20+.55*r())*e,2.6,.06,.20+.22*r()**2+.22*h*r(),.6+.8*h*r()+.3*r(),grain,.86,.045+.03*r(),.05,.05))
    return
   }
   times(46*e*n,a=>{const q=(.5+1.7*r())*e;fly('grains',Math.cos(a)*q+.45*e,Math.sin(a)*q,(.28+1.5*r()**1.6)*e,1.7,.013+.009*r(),.042+.08*r()**2+.02*h,.6,grain,.52+.50*r(),.32+.32*r(),.06+.05*r(),.01,4)})
   times(84*e*n,a=>{const q=(.6+2.6*r())*e;fly('grains',Math.cos(a)*q+.5*e,Math.sin(a)*q,(.6+2.2*r()**1.4)*e,.6,.006+.010*r()**2,.011+.017*r()**2,1.,r()<.4?clump:grain,.55+.50*r(),.85+.15*r(),.07+.05*r(),.02,5)})
   times(26*e*n,a=>{const q=(.3+2.*r())*e;fly('clod',Math.cos(a)*q+.3*e,Math.sin(a)*q,(.5+1.7*r())*e,.6,.0025+.009*r()**2,.0035,.8,clump,.8+.5*r(),1.,.07)})
   times((6+11*h)*(1-damp)*e,a=>{const q=(.25+.9*r()+.4*h)*e;fly('mist',Math.cos(a)*q,Math.sin(a)*q,(.12+.42*r())*e,2.6,.06,.18+.20*r()**2+.24*h*r(),.5+.8*h*r()+.3*r(),grain,.86,.042+.025*r(),.07,.05)})
  }else{
   const e=kick?1.25*clip((m.speed-2.8)/4.2)*(hind?1+.7*(m.push??0):.42):(m.landing?1.15+.6*(m.hard??0):.06+.36*pace+.4*(m.hard??0))
   if(e<.05)return
   if(wet>.42)mire(e*.7,.5,loam,loam)
   // Studs lift crumbs of soil with the grass still on them.
   const back=kick?-1:.25,fast=kick?clip((m.speed-8)/3.5)*(hind?1:.4):0
   // At a gallop whole divots go up behind him, and one or the other comes as high as the
   // lens that rides there. At a canter in the ring they stay below his hocks.
   times(2.4*fast,()=>{const up=3.4+3.2*r()**1.6,ahead=-(.6+3.*r()),out=(r()-.5)*2.2,big=.020+.034*r()**1.5;fly('clod',ahead,out,up,.25,big,big,1.5,loam,.75+.4*r(),1.,.05,.02);fly('torn',ahead,out,up+.05,.25,big*1.5,big*1.4,1.5,leaf,.75+.4*r(),1.,.05,.02)})
   times((kick?15:7)*e,()=>fly('clod',back*(.5+3.1*r())*e+(kick?0:(r()-.5)*2*e),(r()-.5)*1.5*e,(.8+2.3*r())*e,.35,.004+.018*r()**2,.005,1.1,loam,.7+.6*r(),1.,.05,.02))
   times((kick?16:10)*e,()=>fly('torn',back*(.3+2.5*r())*e+(kick?0:(r()-.5)*2*e),(r()-.5)*1.5*e,(.7+1.9*r())*e,1.4,.010+.022*r(),.018,.9,leaf,.7+.6*r(),1.,.05,.02))
   times((kick?16:9)*e,()=>fly('grains',back*(.3+1.9*r())*e+(kick?0:(r()-.5)*1.4*e),(r()-.5)*1.2*e,(.5+1.7*r())*e,1.9,.02,.07+.07*r(),.5,loam,.8+.5*r(),.85,.05,.01))
  }
 }
 // A hoof that slides pushes a wave of sand in front of it and throws it out to both sides, as long as it slides.
 function plough(q:Furrow){
  const {ground,y}=place(q.x,q.v),r=rand(Math.imul(q.tick*17+q.limb*5,2654435761)),f=Math.sin(q.dir),b=Math.cos(q.dir),wet=ground==='sand'&&wetness(q.tick)>.12
  if(ground==='water')return
  const n=Math.floor((ground==='sand'?1500:420)*share*q.seconds*clip(q.speed/3.5))
  for(let i=0;i<n;i++){
   // Most of it flies where he is still fast.
   const t=q.seconds*((i+r())/n)**1.35,on=q.speed*t-.5*q.rate*t*t,way=Math.max(0,q.speed-q.rate*t),e=.45+.75*clip(way/3.5),kind:Kind=r()<.62?'grains':r()<.75||wet||ground==='turf'?'clod':'mist'
   const ahead=way*(.55+.55*r())+.5*e,out=(r()-.5)*(1.6+1.6*e),up=kind==='mist'?(.35+.6*r())*e:(.7+2.3*r()**1.4)*e,lump=.004+.013*r()**2,aside=(r()-.5)*.14,at=on+.07
   const [s0,s1,life,colour,shade,alpha]=kind==='grains'?[.05,.14+.15*r(),.75,ground==='turf'?loam:wet?clump:grain,.62+.44*r(),.95]:kind==='clod'?[lump,lump,1.1,ground==='turf'?loam:clump,.8+.45*r(),1.]:[.12,.45+.35*r(),.8+.7*r(),grain,1.04,.28]
   put(kind,r,q.x+f*at+b*aside,y+.02,-(q.v+b*at-f*aside),q.tick+120*t,f*ahead+b*out,up,f*out-b*ahead,kind==='mist'?2.8:kind==='clod'?.6:1.9,s0,s1,life,colour,shade,alpha)
  }
 }
 // A pole that comes down. Along the whole of what touches, most where it hit first, sand spurts out to both sides, low and
 // short, and dust stands over it for a moment. Turf gives a few torn blades. May be told more than once.
 const landed=new Set<number>()
 function thud(q:Thud){
  const key=q.tick*256+q.limb;if(landed.has(key))return;landed.add(key)
  const {ground,y}=place(q.x,q.v);if(ground==='water'&&!q.wet)return
  const r=rand(Math.imul(q.tick*19+q.limb*5+3,2654435761)),e=Math.min(1.25,Math.sqrt(.5*q.mass*q.speed*q.speed/60)),sand=ground==='sand',wet=wetness(q.tick)>.12,l=q.long,wide=q.wide??.05,lots=q.lots??1
  const fly=(n:number,kind:Kind,out:number,up:number,bend:number,drag:number,s0:()=>number,s1:number,life:number,col:T.Color,shade:number,alpha:number)=>{
   for(let i=Math.floor(n*lots*share+r());i>0;i--){
    let s=(r()-.5)*l;if(r()<Math.abs(q.low)*.6)s=Math.sign(q.low)*l*(.5-.3*r()*r())
    const side=r()<.5?-1:1,o=side*out*(.25+.9*r())*e,a=q.wide?q.on!*(.2+r())+(r()-.5)*1.2*e:(r()-.5)*.9*e,x=q.x+q.dx*s+q.dv*side*wide,v=q.v+q.dv*s-q.dx*side*wide,size=s0()
    put(kind,r,x,y+.012,-v,q.tick+2*r(),q.dx*a+q.dv*o,up*(.3+.7*r()**bend)*e+.12,-(q.dv*a-q.dx*o),drag,size,s1||size,life,col,shade*(.75+.5*r()),alpha)
   }
  }
  const m=.35+.65*Math.min(1,l/2.4)
  // Half a ton that slides on after it has come down: it goes ahead of him and out from under him, up to where his saddle was.
  if(q.wide){
   if(sand){
    fly(230*e,'grains',3.2,2.8,1.8,1.3,()=>.03+.03*r(),.12+.12*e,.8,wet?clump:grain,.80,.7);fly(190*e,'grains',3.8,3.8,1.7,.55,()=>.012+.018*r()**2,.03,1.1,wet?clump:grain,.85,.95)
    fly(50*e,'clod',3.2,3.4,1.7,.5,()=>.004+.012*r()**2,0,1.1,clump,1.,1.);if(!wet)fly(26*(1-damp)*e,'mist',1.8,.8,1.,2.4,()=>.12,.42+.3*e,1.3,grain,.98,.10)
   }else{
    // Whole tufts come out, with the crumbs that hang on them.
    fly(38*e,'torn',3.,3.4,1.6,1.1,()=>.016+.030*r(),.03,1.2,leaf,.95,1.);fly(44*e,'clod',3.2,3.8,1.7,.35,()=>.006+.022*r()**2,0,1.2,loam,.95,1.)
    fly(60*e,'grains',2.4,2.6,1.7,1.6,()=>.025,.11,.8,loam,.85,.8)
   }
   show(now.value);return
  }
  if(q.wet){
   // It falls flat across a tray: a curtain to both sides, broken at once, and drops that go higher.
   fly(34*e*m,'sheet',1.2,1.7,1.3,1.2,()=>.05+.03*r(),.17,.42,murk,.95,.62)
   fly(110*e*m,'drops',1.9,2.4,1.5,1.4,()=>.03,.10,.7,murk,.9,.6);fly(130*e*m,'drop',2.2,3.,1.7,.6,()=>.0024+.0044*r()**3,.002,1.1,foam,.95,.9)
  }else if(sand){
   fly(170*e*m,'grains',1.5,1.5,1.7,1.5,()=>.035+.03*r(),.10+.07*e,.5,wet?clump:grain,.80,.75)
   fly(120*e*m,'grains',2.1,2.2,1.5,.6,()=>.018+.022*r()**2,.05,.65,wet?clump:grain,.85,.95)
   fly(34*e*m,'clod',1.6,1.6,1.6,.6,()=>.003+.008*r()**2,0,.8,clump,1.,1.)
   if(!wet)fly(20*(1-damp)*e*m,'mist',.7,.42,1.,2.6,()=>.07,.24+.16*e,.8,grain,.98,.085)
  }else{
   fly(22*e*m,'torn',1.3,1.5,1.5,1.4,()=>.008+.014*r(),.014,.9,leaf,1.,1.);fly(12*e*m,'clod',1.4,1.5,1.5,.4,()=>.003+.006*r()**2,0,.9,loam,.9,1.)
  }
  // The picture of this tick is still to come.
  show(now.value)
 }
 mesh.userData.thud=thud
 function upload(){
  if(!count)return
  for(const a of [...data,falls]){
   a.clearUpdateRanges()
   if(count<capacity&&first+count<=capacity)a.addUpdateRange(first*a.itemSize,count*a.itemSize)
   a.needsUpdate=true
  }
  count=0
 }
 function show(tick:number){
  upload()
  now.value=tick;g.instanceCount=used
  mesh.visible=!!sheet&&used>0&&tick>since&&tick<until
 }
 mesh.userData.pour=pour
 return {
  mesh,
  strike(m:Impression){if(contacts.length>=32)contacts.shift();contacts.push({m})},
  // A rail of water or a brushed edge, without a foot of its own.
  splash(x:number,v:number,dir:number,tick:number,limb:number,speed:number){contacts.push({m:{x,v,dir,tick,limb,speed:speed*.55},left:true})},
  draw(tick:number){
   told=!!mesh.userData.records?.()
   for(const c of contacts){
    if(!c.struck&&tick>=c.m.tick+120*(c.m.late??0)){c.struck=true;if(tick-c.m.tick<150){burst(c.m,false);c.m.furrows?.forEach(plough)}}
    if(!c.left&&c.m.off!==undefined&&tick>=c.m.off){c.left=true;if(tick-c.m.off<150)burst(c.m,true)}
   }
   while(contacts.length&&contacts[0].struck&&(contacts[0].left||tick-contacts[0].m.tick>240))contacts.shift()
   show(tick)
  },
  clear(){contacts.length=0;landed.clear();poured=0;before=undefined;slot=used=count=0;since=Infinity;until=-Infinity;g.instanceCount=0;mesh.visible=false}
 }
}
