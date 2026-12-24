// Mares and foals behind the board fences. They are the horse that is ridden,
// posed once by tools/assets/herd.ts. Every pose is a row in one table, and the
// card reads up to four rows for each point, so a neck comes up from the grass
// and a trot runs through its eight pictures without bones and with two calls.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,type Relief} from '../wild-relief'
import {noiseShader} from '../wild-ground'
import {riverOf} from '../../content/country'
import {wayOf} from './progress'

type Told={points:number,near:number,far:number,at:number,poses:Record<string,number>,foal:number,stride:number,steps:number,bound:number,leap:number,leapFoal:number}
let told:Told|undefined,near:T.BufferGeometry,far:T.BufferGeometry,table:T.DataTexture,going:Promise<void>|undefined
export const loadMares=()=>going??=(async()=>{
 const [m,blob]=await Promise.all([fetch('./wild/horses.json').then(r=>r.json() as Promise<Told>),fetch('./wild/horses.bin').then(r=>r.arrayBuffer())]),n=m.points,rest=new Int16Array(blob,0,4*n),p=new Float32Array(3*n),hair=new Float32Array(2*n),rows=Object.keys(m.poses).length
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)p[3*i+k]=rest[4*i+k]/8000;hair[2*i]=rest[4*i+3]>>8;hair[2*i+1]=(rest[4*i+3]&255)/255}
 const from=new Int16Array(blob,m.at,4*n*rows),to=new Float32Array(4*n*rows);for(let i=0;i<n*rows;i++){for(let k=0;k<3;k++)to[4*i+k]=from[4*i+k]/8000;to[4*i+3]=from[4*i+3]&65535}
 table=new T.DataTexture(to,n,rows,T.RGBAFormat,T.FloatType);table.needsUpdate=true
 const make=(at:number,count:number)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('hair',new T.BufferAttribute(hair,2));g.setIndex(new T.BufferAttribute(new Uint16Array(blob,8*n+2*at,count),1));return g}
 near=make(0,m.near);far=make(m.near,m.far);told=m
})().catch(e=>{going=undefined;throw e})

export type Paddock={x:number,v:number,along:number,lane?:Lane}
const fence=17.5,close=10.6
// The band that gallops beside the rider: metres along the course where it grazes, on which side, how far
// from the ride, and how long it runs. One for each course.
export type Lane={from:number,side:number,off:number,long:number}
const lanes=new WeakMap<Relief,Lane|null>()
export function laneOf(r:Relief,keep:readonly {x:number,v:number,r:number}[]):Lane|undefined{
 const known=lanes.get(r);if(known!==undefined)return known??undefined
 const way=wayOf(r),{f,r:river}=riverOf(r.c)!,whole=way.metres[way.metres.length-1],p:[number,number,number]=[0,0,0],jumps=r.c.g.filter(g=>g.k).map(g=>{let k=0,b=1e9;r.c.route.forEach((o,i)=>{const e=(o[0]-g.p[0])**2+(o[1]-g.p[1])**2;if(e<b){b=e;k=i}});return way.metres[k]})
 let best:Lane|undefined,score=1e9
 for(const long of [118,104,92,74,60]){for(const off of [13.6])for(const side of [-1,1])for(let from=90;from<whole-long-60;from+=4){
  let w=0,ok=true
  for(let m=-14;ok&&m<=long+16;m+=3){
   way.point(from+m,off*side,p);const [x,v]=p
   if(r.near(x,v)<off-1.6||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+2.5)){ok=false;break}
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+11){ok=false;break}
   // Best on a bank that rises from the ride: over the boards he sees them from the ears to the hooves.
   way.point(from+m,0,p);const up=r.height(x,v)-r.height(p[0],p[1])
   // And ahead of him, not at the edge of what he sees: where the ride bends away from them they come before his eyes.
   way.point(from+m-32,0,p);const a=Math.atan2(v-p[1],x-p[0])-p[2],aside=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));w+=.35*Math.max(0,aside-.30)+.2*Math.max(0,.14-aside)
   w+=.10*Math.hypot(r.height(x+3,v)-r.height(x-3,v),r.height(x,v+3)-r.height(x,v-3))/6+.09*Math.max(0,1.1-up)+.03*Math.max(0,up-3.4)
  }
  if(!ok)continue
  // Not where he has to look at a fence, and neither at once nor at the very end.
  w+=jumps.reduce((n,j)=>n+(j>from-58&&j<from+long+48?1.6:0),0)+1.5*Math.max(0,.10-from/whole)+.8*Math.max(0,from/whole-.62)
  if(w<score){score=w;best={from,side,off,long}}
 }if(best)break}
 lanes.set(r,best??null);return best
}
// What has to stay open for them: the lane itself, and the view from the ride. The boards run between.
export function laneKeep(r:Relief,lane:Lane){const way=wayOf(r),p:[number,number,number]=[0,0,0],out:{x:number,v:number,r:number}[]=[];for(let m=-18;m<=lane.long+22;m+=5){way.point(lane.from+m,(lane.off+1.5)*lane.side,p);out.push({x:p[0],v:p[1],r:5.5})}for(let m=-34;m<=lane.long;m+=5){way.point(lane.from+m,7.5*lane.side,p);out.push({x:p[0],v:p[1],r:2.4})}return out}
export const inLane=(lane:Lane|undefined,side:number,m:number)=>!!lane&&side===lane.side&&m>lane.from-34&&m<lane.from+lane.long+30
// Along the run the fence swings in towards the ride, and out again behind it. Metres from the middle of the ride.
export const boards=(lane:Lane|undefined,side:number,m:number)=>lane&&side===lane.side?fence-(fence-close)*ease((m-lane.from+66)/42)*ease((lane.from+lane.long+62-m)/42):fence
// Where they stand: the band that will run first, then three quiet groups where a fence runs between them and the ride.
export function paddocks(r:Relief,keep:{x:number,v:number,r:number}[]):Paddock[]{
 const {c}=r,{f,r:river,l}=riverOf(c)!,R=c.route,q=rand(51377),out:Paddock[]=[],lane=laneOf(r,keep),way=wayOf(r),p:[number,number,number]=[0,0,0]
 if(lane){way.point(lane.from,lane.off*lane.side,p);out.push({x:p[0],v:p[1],along:p[2],lane});if(!keep.some(o=>o.r===5.5))keep.push(...laneKeep(r,lane))}
 for(let h=0;h<(lane?3:4);h++){
  let best:Paddock|undefined,score=1e9
  for(let i=0;i<220;i++){
   const k=4+Math.floor((R.length-9)*(h+.08+.84*q())/(lane?3:4)),side=q()<.5?-1:1,dx=R[k+2][0]-R[k-2][0],dv=R[k+2][1]-R[k-2][1],n=Math.hypot(dx,dv),d=fence+7+9*q(),x=R[k][0]+dv/n*d*side,v=R[k][1]-dx/n*d*side
   if(r.near(x,v)<fence+6.5||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+9)||lane&&Math.abs(way.metres[k]-lane.from-40)<170)continue
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+15)continue
   let boards=0;for(let j=-9;j<=9;j+=3)boards+=Number(noise((k+j)*.0042+side*9+l.seed,1.7)>.5)
   const a=Math.atan2(dv,dx),slope=Math.hypot(r.height(x+7,v)-r.height(x-7,v),r.height(x,v+7)-r.height(x,v-7))/14
   const w=slope*6+(7-boards)*.12+.3*q();if(w<score){score=w;best={x,v,along:a}}
  }
  if(best){out.push(best);keep.push({x:best.x,v:best.v,r:11})}
 }
 return out
}
// Bay, chestnut, grey and dark brown: coat, then mane and tail, then the legs.
const coats=[[[.150,.056,.022],[.010,.008,.007],[.012,.010,.009]],[[.215,.078,.028],[.225,.092,.036],[.175,.062,.024]],[[.40,.39,.37],[.33,.32,.31],[.15,.147,.145]],[[.040,.022,.014],[.010,.008,.007],[.014,.010,.009]],[[.118,.040,.018],[.011,.009,.008],[.011,.009,.008]]] as const
type Role='graze'|'watch'|'lie'
type One={x:number,z:number,turn:number,foal:boolean,role:Role,coat:number,seed:number,size:number,shy:number,herd:number,go?:{m:number,off:number,from:number,away:number,late:number,last:number}}
// Who stands where: metres along the fence and away from it, and which way it faces.
type Stand=readonly [along:number,off:number,turn:number,role:Role,foal:0|1,coat:number]
const cast:readonly (readonly Stand[])[]=[
 [[0,0,.5,'watch',0,0],[1.5,-1.7,.9,'watch',1,0]],
 [[0,0,-2.5,'graze',0,4],[2.9,-1.2,-1.3,'lie',1,4]],
 [[0,0,2.9,'graze',0,0],[5.2,4.2,-.4,'watch',0,2]]
]
// The band: how it grazes, and then its place in the gallop. A foal runs at the flank of its dam, on the side
// of the fence, its nose at her stifle. A chestnut leads, the grey without a foal comes last and wide.
const band:readonly (readonly [...Stand,m:number,off:number,late:number,last:number])[]=[
 [3.5,1.2,2.6,'graze',0,1,6.4,1.5,0,1.35],[5.2,-.7,.7,'watch',1,1,5.6,.05,.6,1.9],
 [-1.5,3.4,-.7,'graze',0,0,2.0,3.7,1.2,.75],[-3.1,1.9,-2.3,'graze',1,0,1.1,2.35,1.6,1.2],
 [-7.4,.6,1.2,'watch',0,3,-2.4,.9,1.9,1.6],[-6.0,-.9,2.2,'graze',1,4,-3.4,-.55,2.4,2.2],
 [-11.5,3.0,-1.9,'graze',0,2,-5.6,3.2,3.1,1.0]
]
const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
// He is this many metres before them when they go. They need this much of his way to come to his pace and this
// much to pull up. In between they run as fast as he rides, and that is what makes it a race.
const race={lead:27,start:17,stop:27}
// How far one has run when he has come u metres since the start, and what share of his pace that is.
const ran=(u:number,long:number):[number,number]=>{
 const {start:a,stop:b}=race,hold=long-(a+b)/2;if(u<=0)return [0,0];if(u<a)return [u*u/(2*a),u/a];if(u<a+hold)return [a/2+u-a,1]
 const w=u-a-hold;return w<b?[a/2+hold+w-w*w/(2*b),1-w/b]:[long,0]
}
export function mares(root:T.Object3D,r:Relief,places:readonly Paddock[],clock:T.IUniform,low:boolean){
 if(!told||!places.length)return
 const m=told,row=m.poses,q=rand(61),all:One[]=[],Y=new T.Vector3(0,1,0),n_=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),M=new T.Matrix4(),way=wayOf(r),spot:[number,number,number]=[0,0,0]
 places.forEach((p,herd)=>{for(const [i,[a,o,turn,role,foal,coat]] of (p.lane?[]:cast[(herd-Number(!!places[0].lane))%cast.length]).entries()){
  if(low&&herd>2)continue
  // Away from the track, whichever side of the way that is.
  const cs=Math.cos(p.along),sn=Math.sin(p.along),out=r.near(p.x-sn*4,p.v+cs*4)>r.near(p.x+sn*4,p.v-cs*4)?1:-1,x=p.x+a*cs-out*o*sn,v=p.v+a*sn+out*o*cs
  if(r.near(x,v)<fence+2.2)continue
  all.push({x,z:-v,turn:p.along+turn*out,foal:!!foal,role,coat,seed:q(),size:foal?.96+.08*q():.95+.07*q(),shy:role==='watch'?46+8*q():role==='lie'?24:15,herd})
 }
 // On Performance the first two mares and their foals run.
 const {lane}=p;if(lane)for(const [a,o,turn,role,foal,coat,m,off,late,last] of band.slice(0,low?4:7)){
  way.point(lane.from+a,(lane.off+o)*lane.side,spot)
  all.push({x:spot[0],z:-spot[1],turn:spot[2]+turn,foal:!!foal,role,coat,seed:q(),size:foal?.96+.08*q():.95+.07*q(),shy:62+12*q(),herd,go:{m,off,from:a,away:o,late,last}})
 }})
 if(!all.length)return
 const uniforms={clock,rows:{value:table}},posing=`attribute vec2 hair;attribute vec4 row_,part_,coat_;uniform highp sampler2D rows;uniform float clock;
  vec3 facing(float w){vec2 e=vec2(floor(w/256.),mod(w,256.))/254.*2.-1.;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n;}
  vec3 posed(out vec3 n){vec3 p=vec3(0.);n=vec3(0.);for(int k=0;k<4;k++){float w=part_[k];if(w<.001)continue;vec4 t=texelFetch(rows,ivec2(gl_VertexID,int(row_[k]+.5)),0);p+=w*t.xyz;n+=w*facing(t.w);}n=normalize(n);return p;}\n`
 const at=`{float s_=coat_.y*40.;if(hair.x>6.5)transformed.z+=(1.-coat_.w)*hair.y*hair.y*.19*sin(clock*3.4+s_)*smoothstep(-.1,.6,sin(clock*.55+s_));}`
 const mat=new T.MeshStandardMaterial({roughness:.58});mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);s.vertexShader=posing+'varying vec3 body_,fell_;varying vec4 kind_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal;vec3 posed_=posed(objectNormal);').replace('#include <begin_vertex>',`vec3 transformed=posed_;body_=position;fell_=objectNormal;kind_=vec4(coat_.xyz,hair.x);${at}`)
  s.fragmentShader=`varying vec3 body_,fell_;varying vec4 kind_;${noiseShader}
   const vec3 coats[15]=vec3[15](${coats.flat().map(c=>`vec3(${c.map(v=>v.toFixed(3)).join()})`).join()});\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec3 at=body_;int k=int(kind_.x+.5)*3;float seed=kind_.y,young=kind_.z;vec3 fur=coats[k],mane=coats[k+1],legs=coats[k+2];
    // A foal is born in a coat that is duller and greyer than its dam's, woolly, with mouse-coloured legs and a brush of a tail.
    fur=mix(fur,mix(vec3(dot(fur,vec3(.35,.5,.15))),fur,.50)*1.12+vec3(.020,.017,.013),young);legs=mix(legs,fur*.92+vec3(.028,.025,.021),young*.85);mane=mix(mane,fur*.55+vec3(.004),young*.7);
    fur*=1.-young*.22*noise(vec2(at.x*26.+at.z*30.,at.y*17.)+seed*7.);
    float grey=step(5.5,float(k))*step(float(k),6.5);fur*=mix(1.,.70+.52*smoothstep(.30,.62,noise(at.xy*8.5+seed*9.)*.6+noise(at.zy*8.5+3.)*.4),grey);
    // Darker along the back, paler at the belly, the flank and the elbow.
    fur*=mix(.80,1.16,smoothstep(1.62,1.05,at.y));fur=mix(fur,fur*1.18+.006,smoothstep(1.02,.86,at.y)*step(.66,at.y));
    fur=mix(fur,legs,smoothstep(.74+.08*noise(at.xy*9.),.46,at.y));
    // Head: a dark muzzle, eyes, and a star or a blaze on most.
    vec2 d=at.xy-vec2(1.17,2.03);float down=dot(d,vec2(.42,-.907)),front=dot(d,vec2(.907,.42)),face=step(1.10,at.x);
    fur=mix(fur,mix(vec3(.035,.028,.026),fur,.25),smoothstep(.46,.60,down)*face);
    float wide=fract(seed*5.3)<.35?0.:.014+.030*fract(seed*17.1),blaze=face*step(-.075,front)*smoothstep(wide+.008,wide,abs(at.z)+.010*noise(at.xy*30.))*smoothstep(.10,.13,down)*smoothstep(.62,fract(seed*3.7)<.5?.24:.56,down);
    fur=mix(fur,vec3(.52,.50,.47),blaze);
    float eye=length(vec3(at.xy-vec2(1.259,1.847),(abs(at.z)-.109)*.7));fur=mix(fur,vec3(.006),smoothstep(.034,.022,eye));
    // White socks, each its own height, and dark hooves.
    float limb=fract(sin(dot(vec2(step(0.,at.x),step(0.,at.z)),vec2(12.9,78.2))+seed*91.)*4375.),sock=step(limb,.42)*step(grey,.5);fur=mix(fur,vec3(.50,.48,.45),sock*smoothstep(.02,-.02,at.y-(.17+.20*limb/.42)-.02*noise(at.xz*40.)));
    fur=mix(fur,mix(vec3(.030,.026,.023),vec3(.19,.15,.11),sock),smoothstep(.078,.066,at.y));
    float strand=noise(vec2(at.x*70.+at.z*90.,at.y*20.));if(kind_.w>6.5)fur=mane*(.62+.70*strand);
    diffuseColor.rgb=fur*(.90+.20*noise(vec2(at.x*50.+at.z*80.,at.y*22.)));}`)
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.8;')
   .replace('#include <aomap_fragment>','{float open_=.42+.58*smoothstep(-.75,.45,fell_.y);reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*.7;}')}
 mat.customProgramCacheKey=()=>'mares'
 const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});shade.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader=posing+s.vertexShader.replace('#include <begin_vertex>',`vec3 lay_;vec3 transformed=posed(lay_);${at}`)};shade.customProgramCacheKey=()=>'mares-shade'
 const mesh=(low?[far]:[near,far]).map((from,k)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',from.attributes.position);g.setAttribute('hair',from.attributes.hair);g.setIndex(from.index)
  for(const n of ['row_','part_','coat_']){const a=new T.InstancedBufferAttribute(new Float32Array(4*all.length),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a)}
  const o=new T.InstancedMesh(g,mat,all.length);o.name='Mares and foals';o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false;o.customDepthMaterial=shade;o.count=0;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);void k;return o})
 const torn=low||!places[0].lane?undefined:turf(root,all.filter(o=>o.go).length)
 const rider=new T.Vector3(1e9,0,0),row4=new T.Vector4(),part4=new T.Vector4()
 // Where along the course he passes each of them.
 const abreast=places.map(p=>p.lane?p.lane.from:way.nearest(p.x,p.v))
 const parts=(list:[string,number][])=>{row4.set(0,0,0,0);part4.set(0,0,0,0);let sum=0;const some=list.filter(l=>l[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);for(const l of some)sum+=l[1];some.forEach(([n,w],k)=>{row4.setComponent(k,row[n]);part4.setComponent(k,w/sum)})}
 const stride=(kin:string,name:string,steps:number,f:number,w:number):[string,number][]=>{const g=((f%1)+1)%1*steps,i=Math.floor(g),u=g-i;return [[kin+name+i%steps,w*(1-u)],[kin+name+(i+1)%steps,w*u]]}
 return {
  // Everything below follows from where he is and how fast he goes. Nothing is remembered but how far he has come.
  meet(s:Float32Array){way.follow(s);rider.set(s[1],0,-s[2])},
  roam(eye:T.Vector3){
   const count=mesh.map(()=>0),t=clock.value as number;torn?.begin()
   for(const o of all){
    let {x,z,turn}=o,lift=0,pace=0,gone=0
    const kin=o.foal?'foal-':'mare-',sway=ease(.5+1.1*Math.sin(t*(.10+.06*o.seed)+o.seed*40)),past=way.at-abreast[o.herd]
    if(o.go&&places[o.herd].lane){
     const lane=places[o.herd].lane!,g=o.go,u=way.at-(lane.from-race.lead)-g.late,[run,share]=ran(u,lane.long+g.last*2-2),w=ease(u/34)
     gone=run;pace=share*way.speed
     // One gains a metre, another loses one. No two keep the same distance all the way.
     way.point(lane.from+g.from+(g.m-g.from)*w+run+1.1*w*Math.sin(run*.043+o.seed*40),(lane.off+g.away+(g.off-g.away)*w+.35*w*Math.sin(run*.031+o.seed*17))*lane.side,spot)
     x=spot[0];z=-spot[1]
     const ahead=Math.atan2(Math.sin(spot[2]-o.turn),Math.cos(spot[2]-o.turn));turn=o.turn+ahead*ease(run/4.5+u*.03)
     // They pull up, swing round to the fence and look after him.
     const end=u-lane.long-(race.start+race.stop)/2-g.last*2+2,back=ease((end+3)/15);if(back>0)turn+=back*lane.side*(1.15+.9*o.seed)
    }
    if(Math.hypot(x-eye.x,z-eye.z)>(low?170:520))continue
    const rx=rider.x-x,rz=rider.z-z,d=Math.hypot(rx,rz),cs=Math.cos(turn),sn=Math.sin(turn)
    // The head comes up as he comes near, and stays up for longer when he has gone by.
    lift=past>0?ease((o.shy*(o.go?2.3:1.35)-d)/(o.go?26:12)):ease((o.shy-d)/9)
    const a=Math.atan2(rx*sn+rz*cs,rx*cs-rz*sn),side=Math.max(-1,Math.min(1,a/.97))*ease((Math.PI-Math.abs(a))/.7)*lift,up=lift
    if(o.role==='lie')parts([['foal-lying',1-up],['foal-lying-up',up]])
    else{
     const west=Math.max(0,-side),east=Math.max(0,side),head=(w:number):[string,number][]=>[[kin+'up',w*(1-west-east)],[kin+'west',w*west],[kin+'east',w*east]]
     if(pace>.25){
      // From a trot into a gallop at five to seven metres a second, and back again before they stand.
      const k=o.size*(o.foal?m.foal:1),fast=ease((pace-4.2)/2.2),trot=ease((pace-.25)/1.3)*(1-fast)
      parts([...stride(kin,'run',m.bound,gone/((o.foal?m.leapFoal:m.leap)*k)+o.seed,fast),...stride(kin,'trot',m.steps,gone/(m.stride*k)+o.seed,trot),...(fast+trot<.999?head(1-fast-trot):[])])
     }else if(up<.5)parts([[kin+'left',(1-2*up)*(1-sway)],[kin+'right',(1-2*up)*sway],[kin+'half',2*up]])
     else parts([[kin+'half',2-2*up],...head(2*up-1)])
    }
    if(o.go&&torn&&pace>2.5)torn.strike(o.seed,x,z,turn,gone,pace,o.foal?.45:1,(x,z)=>r.height(x,-z))
    const v=-z,y=r.height(x,v),k=o.size,dx=(r.height(x+.9,v)-r.height(x-.9,v))/1.8,dz=(r.height(x,v-.9)-r.height(x,v+.9))/1.8
    Q.setFromAxisAngle(Y,turn).premultiply(Q2.setFromUnitVectors(Y,n_.set(-dx*.85,1,-dz*.85).normalize()));M.compose(P.set(x,y-.015,z),Q,S.set(k,k,k))
    const j=!low&&Math.hypot(x-eye.x,z-eye.z)>42?1:0,g=mesh[j].geometry,i=count[j]++;mesh[j].setMatrixAt(i,M)
    ;(g.attributes.row_ as T.InstancedBufferAttribute).setXYZW(i,row4.x,row4.y,row4.z,row4.w);(g.attributes.part_ as T.InstancedBufferAttribute).setXYZW(i,part4.x,part4.y,part4.z,part4.w);(g.attributes.coat_ as T.InstancedBufferAttribute).setXYZW(i,o.coat,o.seed,Number(o.foal),Math.min(1,pace/4))
   }
   torn?.end()
   mesh.forEach((o,j)=>{o.count=count[j];o.visible=count[j]>0;o.instanceMatrix.needsUpdate=true;for(const n of ['row_','part_','coat_'])o.geometry.attributes[n].needsUpdate=true})
  }}
}
// What their hooves throw: bits of sod that fly back and up, and thin dust that hangs behind them. Where a bit is
// follows from how far the horse has run since that hoof came down, so it is the same in every replay.
function turf(root:T.Object3D,runners:number){
 const beats=4,bits=7,step=1.7,made=(o:T.InstancedMesh,name:string)=>{o.name=name;o.frustumCulled=false;o.count=0;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);return o}
 const clods=made(new T.InstancedMesh(new T.TetrahedronGeometry(1,0),new T.MeshLambertMaterial(),runners*beats*bits),'Torn turf')
 const haze=new T.MeshLambertMaterial({color:0x8c8064,transparent:true,depthWrite:false});haze.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 puff_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
   .replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*(modelMatrix*instanceMatrix)*vec4(0.,0.,0.,1.);float wide_=length(instanceMatrix[0].xyz);puff_=vec3(position.xy*2.,length(instanceMatrix[1].xyz)/wide_);mvPosition.xyz+=vec3(position.xy*vec2(1.5,.85)*wide_,0.);gl_Position=projectionMatrix*mvPosition;')
  s.fragmentShader='varying vec3 puff_;\n'+noiseShader+s.fragmentShader.replace('#include <map_fragment>','{float d=length(puff_.xy),n=noise(puff_.xy*2.3+puff_.z*37.)*.6+noise(puff_.xy*5.1+puff_.z*91.)*.4;diffuseColor.a=smoothstep(1.,.15,d+.55*(n-.5))*max(0.,2.-puff_.z)*.24;if(diffuseColor.a<.004)discard;}')}
 haze.customProgramCacheKey=()=>'mares-dust'
 const dust=made(new T.InstancedMesh(new T.PlaneGeometry(1,1),haze,runners*beats),'Dust behind the mares');dust.renderOrder=7
 const M=new T.Matrix4(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),tone=new T.Color(),luck=(a:number)=>{const v=Math.sin(a)*43758.5453;return v-Math.floor(v)}
 let n=0,m=0
 return {
  begin(){n=m=0},
  strike(seed:number,x:number,z:number,turn:number,gone:number,pace:number,size:number,ground:(x:number,z:number)=>number){
   const cs=Math.cos(turn),sn=Math.sin(turn)
   for(let j=0,k=Math.floor(gone/step);j<beats&&k>0;j++,k--){
    const past=gone-k*step,t=past/pace,own=seed*91+k*7.31,hx=x-cs*(past+.3),hz=z+sn*(past+.3)
    for(let i=0;i<bits;i++){const a=own+i*3.17,up=(1.5+2.3*luck(a))*Math.min(1,pace/6),back=.4+2.0*luck(a+1),side=(luck(a+2)-.5)*1.7,h=.04+up*t-4.905*t*t;if(h<0)continue
     const px=hx-cs*back*t+sn*side*t,pz=hz+sn*back*t+cs*side*t,s=size*(.012+.030*luck(a+3)**2);Q.setFromEuler(E.set(a+t*11*luck(a),a*2,t*9));M.compose(P.set(px,ground(px,pz)+h,pz),Q,S.set(s*1.5,s*.8,s));clods.setMatrixAt(n,M)
     clods.setColorAt(n++,luck(a+4)<.4?tone.setRGB(.060,.085,.024):tone.setRGB(.082,.056,.034))}
    // It grows and thins out for a second. The third number tells its age: 1 is fresh, 2 is gone.
    const age=Math.min(1,t/1.05);if(age<1&&size>.5){const w=.55+1.5*Math.sqrt(age);M.makeScale(w,w*(1+age),w).setPosition(hx,ground(hx,hz)+.16+.34*age,hz);dust.setMatrixAt(m++,M)}
   }},
  end(){clods.count=n;dust.count=m;clods.visible=n>0;dust.visible=m>0;clods.instanceMatrix.needsUpdate=dust.instanceMatrix.needsUpdate=true;if(clods.instanceColor)clods.instanceColor.needsUpdate=true}
 }
}
