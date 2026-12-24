// Mares and foals behind the board fences. They are the horse that is ridden,
// posed once by tools/assets/herd.ts. Every pose is a row in one table, and the
// card reads up to four rows for each point, so a neck comes up from the grass
// and a trot runs through its eight pictures without bones and with two calls.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,type Relief} from '../wild-relief'
import {noiseShader} from '../wild-ground'
import {riverOf} from '../../content/country'

type Told={points:number,near:number,far:number,at:number,poses:Record<string,number>,foal:number,stride:number,steps:number}
let told:Told|undefined,near:T.BufferGeometry,far:T.BufferGeometry,table:T.DataTexture,going:Promise<void>|undefined
export const loadMares=()=>going??=(async()=>{
 const [m,blob]=await Promise.all([fetch('./wild/horses.json').then(r=>r.json() as Promise<Told>),fetch('./wild/horses.bin').then(r=>r.arrayBuffer())]),n=m.points,rest=new Int16Array(blob,0,4*n),p=new Float32Array(3*n),hair=new Float32Array(2*n),rows=Object.keys(m.poses).length
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)p[3*i+k]=rest[4*i+k]/8000;hair[2*i]=rest[4*i+3]>>8;hair[2*i+1]=(rest[4*i+3]&255)/255}
 const from=new Int16Array(blob,m.at,4*n*rows),to=new Float32Array(4*n*rows);for(let i=0;i<n*rows;i++){for(let k=0;k<3;k++)to[4*i+k]=from[4*i+k]/8000;to[4*i+3]=from[4*i+3]&65535}
 table=new T.DataTexture(to,n,rows,T.RGBAFormat,T.FloatType);table.needsUpdate=true
 const make=(at:number,count:number)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('hair',new T.BufferAttribute(hair,2));g.setIndex(new T.BufferAttribute(new Uint16Array(blob,8*n+2*at,count),1));return g}
 near=make(0,m.near);far=make(m.near,m.far);told=m
})().catch(e=>{going=undefined;throw e})

export type Paddock={x:number,v:number,along:number}
const fence=17.5
// Four places in sight of the track where a fence runs between it and them.
export function paddocks(r:Relief,keep:{x:number,v:number,r:number}[]):Paddock[]{
 const {c}=r,{f,r:river,l}=riverOf(c)!,R=c.route,q=rand(51377),out:Paddock[]=[]
 for(let h=0;h<4;h++){
  let best:Paddock|undefined,score=1e9
  for(let i=0;i<220;i++){
   const k=4+Math.floor((R.length-9)*(h+.08+.84*q())/4),side=q()<.5?-1:1,dx=R[k+2][0]-R[k-2][0],dv=R[k+2][1]-R[k-2][1],n=Math.hypot(dx,dv),d=fence+7+9*q(),x=R[k][0]+dv/n*d*side,v=R[k][1]-dx/n*d*side
   if(r.near(x,v)<fence+6.5||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+9))continue
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+15)continue
   let boards=0;for(let j=-9;j<=9;j+=3)boards+=Number(noise((k+j)*.0042+side*9+l.seed,1.7)>.5)
   // One way along the fence stays clear of the track for a trot.
   const a=Math.atan2(dv,dx),free=(b:number)=>{let m=99;for(const u of [8,16,24])m=Math.min(m,r.near(x+u*Math.cos(b),v+u*Math.sin(b)));return m},on=free(a),back=free(a+Math.PI),slope=Math.hypot(r.height(x+7,v)-r.height(x-7,v),r.height(x,v+7)-r.height(x,v-7))/14
   const w=slope*6+(7-boards)*.12+Math.max(0,fence+4-Math.max(on,back))*.15+.3*q();if(w<score){score=w;best={x,v,along:on>=back?a:a+Math.PI}}
  }
  if(best){out.push(best);keep.push({x:best.x,v:best.v,r:11});if(h===1)for(const u of [9,18])keep.push({x:best.x+u*Math.cos(best.along),v:best.v+u*Math.sin(best.along),r:5})}
 }
 return out
}
// Bay, chestnut, grey and dark brown: coat, then mane and tail, then the legs.
const coats=[[[.150,.056,.022],[.010,.008,.007],[.012,.010,.009]],[[.215,.078,.028],[.225,.092,.036],[.175,.062,.024]],[[.40,.39,.37],[.33,.32,.31],[.15,.147,.145]],[[.040,.022,.014],[.010,.008,.007],[.014,.010,.009]],[[.118,.040,.018],[.011,.009,.008],[.011,.009,.008]]] as const
type Role='graze'|'watch'|'lie'|'trot'
type One={x:number,z:number,turn:number,foal:boolean,role:Role,coat:number,seed:number,size:number,shy:number,lift:number,side:number,herd:number}
// Who stands where: metres along the fence and away from it, and which way it faces.
const cast:readonly (readonly [along:number,off:number,turn:number,role:Role,foal:0|1,coat:number])[][]=[
 [[0,0,.5,'watch',0,0],[1.5,-1.7,.9,'watch',1,0],[6.8,3.5,2.7,'graze',0,2]],
 [[0,0,.12,'trot',0,1],[-1.3,-1.5,.12,'trot',1,1]],
 [[0,0,-2.5,'graze',0,4],[2.9,-1.2,-1.3,'lie',1,4],[-6.2,2.5,.4,'graze',0,3],[-1.8,6.8,2.2,'watch',0,1]],
 [[0,0,2.9,'graze',0,0],[-2.6,-1.7,2.0,'lie',1,0],[5.2,4.2,-.4,'watch',0,2]]
]
const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)},wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
// The two trot for this long, at this speed, and take a moment to start and stop.
const spree={near:38,time:6.2,pace:3.5,start:.9,stop:1.5}
const way=(t:number)=>{const {start:a,stop:b,time,pace}=spree;if(t<=0)return 0;const u=Math.min(t,time);let s=u<a?u*u/(2*a):u-a/2;if(u>time-b)s-=(u-time+b)**2/(2*b);return s*pace}
export function mares(root:T.Object3D,r:Relief,places:readonly Paddock[],clock:T.IUniform,low:boolean){
 if(!told||!places.length)return
 const m=told,row=m.poses,q=rand(61),all:One[]=[],Y=new T.Vector3(0,1,0),n_=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),M=new T.Matrix4()
 places.forEach((p,herd)=>{for(const [i,[a,o,turn,role,foal,coat]] of cast[herd%cast.length].entries()){
  if(low&&(i>1||herd>2))continue
  // Away from the track, whichever side of the way that is.
  const cs=Math.cos(p.along),sn=Math.sin(p.along),out=r.near(p.x-sn*4,p.v+cs*4)>r.near(p.x+sn*4,p.v-cs*4)?1:-1,x=p.x+a*cs-out*o*sn,v=p.v+a*sn+out*o*cs
  if(r.near(x,v)<fence+2.2)continue
  all.push({x,z:-v,turn:p.along+turn*out,foal:!!foal,role,coat,seed:q(),size:foal?.96+.08*q():.95+.07*q(),shy:role==='watch'?46+8*q():role==='lie'?24:role==='graze'?13:60,lift:0,side:0,herd})
 }})
 if(!all.length)return
 const uniforms={clock,rows:{value:table}},posing=`attribute vec2 hair;attribute vec4 row_,part_;uniform highp sampler2D rows;uniform float clock;
  vec3 facing(float w){vec2 e=vec2(floor(w/256.),mod(w,256.))/254.*2.-1.;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n;}
  vec3 posed(out vec3 n){vec3 p=vec3(0.);n=vec3(0.);for(int k=0;k<4;k++){float w=part_[k];if(w<.001)continue;vec4 t=texelFetch(rows,ivec2(gl_VertexID,int(row_[k]+.5)),0);p+=w*t.xyz;n+=w*facing(t.w);}n=normalize(n);return p;}\n`
 const at=`{float s_=fract(instanceMatrix[3].x*.731+instanceMatrix[3].z*.413)*40.;if(hair.x>6.5)transformed.z+=hair.y*hair.y*.19*sin(clock*3.4+s_)*smoothstep(-.1,.6,sin(clock*.55+s_));}`
 const mat=new T.MeshStandardMaterial({roughness:.58});mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);s.vertexShader=posing+'attribute vec4 coat_;varying vec3 body_,fell_;varying vec4 kind_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal;vec3 posed_=posed(objectNormal);').replace('#include <begin_vertex>',`vec3 transformed=posed_;body_=position;fell_=objectNormal;kind_=vec4(coat_.xyz,hair.x);${at}`)
  s.fragmentShader=`varying vec3 body_,fell_;varying vec4 kind_;${noiseShader}
   const vec3 coats[15]=vec3[15](${coats.flat().map(c=>`vec3(${c.map(v=>v.toFixed(3)).join()})`).join()});\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec3 at=body_;int k=int(kind_.x+.5)*3;float seed=kind_.y,young=kind_.z;vec3 fur=coats[k],mane=coats[k+1],legs=coats[k+2];
    // A foal is born in a paler coat, with light legs and a soft brush of a mane.
    fur=mix(fur,fur*1.25+vec3(.030,.018,.010),young);legs=mix(legs,fur*1.15+vec3(.05,.035,.022),young*.8);mane=mix(mane,fur*.62,young*.6);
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
 const rider=new T.Vector3(1e9,0,0),began=places.map(()=>Infinity),row4=new T.Vector4(),part4=new T.Vector4();let tick=0,was=-1
 const parts=(list:[string,number][])=>{row4.set(0,0,0,0);part4.set(0,0,0,0);list.filter(l=>l[1]>.001).slice(0,4).forEach(([n,w],k)=>{row4.setComponent(k,row[n]);part4.setComponent(k,w)})}
 return {
  meet(s:Float32Array){
   if(s[0]<tick){for(const o of all)o.lift=o.side=0;began.fill(Infinity);was=-1}
   tick=s[0];rider.set(s[1],0,-s[2]);const gone=(tick-was)/120,cut=was<0||gone>1,dt=gone<0?0:Math.min(.1,gone);was=tick
   places.forEach((p,i)=>{if(began[i]===Infinity&&all.some(o=>o.herd===i&&o.role==='trot')&&Math.hypot(p.x-s[1],p.v-s[2])<spree.near)began[i]=cut?tick-300:tick})
   // Whoever joins in the middle of a ride finds them as they would be by now.
   for(const o of all){
    const dx=rider.x-o.x,dz=rider.z-o.z,d=Math.hypot(dx,dz),cs=Math.cos(o.turn),sn=Math.sin(o.turn),want=d<o.shy?1:0
    // The head comes up quickly and goes down again when nothing follows.
    if(cut)o.lift=want;else o.lift+=Math.max(-dt*.45,Math.min(dt*(1.1+.5*o.seed),want-o.lift))
    if(want){const a=Math.atan2(dx*sn+dz*cs,dx*cs-dz*sn),to=Math.max(-1,Math.min(1,a/.97));o.side+=(to-o.side)*(cut?1:Math.min(1,dt*3.2))}
   }
  },
  roam(eye:T.Vector3){
   const count=mesh.map(()=>0),t=clock.value as number
   for(const o of all){
    if(Math.hypot(o.x-eye.x,o.z-eye.z)>(low?170:520))continue
    const kin=o.foal?'foal-':'mare-',up=ease(o.lift),sway=ease(.5+1.1*Math.sin(t*(.10+.06*o.seed)+o.seed*40));let {x,z,turn}=o
    if(o.role==='lie')parts([['foal-lying',1-up],['foal-lying-up',up]])
    else{
     const since=o.role==='trot'&&began[o.herd]<Infinity?(tick-began[o.herd])/120-(o.foal?.18:0):-1,s=way(since)*(o.foal?1.04:1),going=since>0&&since<spree.time?ease(since/spree.start)*ease((spree.time-since)/spree.stop):0
     if(since>0){const a=places[o.herd].along;turn=o.turn+wrap(a-o.turn)*ease(since/.8);x+=s*Math.cos(a);z-=s*Math.sin(a)}
     const west=Math.max(0,-o.side),east=Math.max(0,o.side)
     if(going>0){const f=s/(m.stride*(o.foal?m.foal:1))*m.steps,i=Math.floor(f)%m.steps,u=f-Math.floor(f);parts([[kin+'trot'+i,going*(1-u)],[kin+'trot'+(i+1)%m.steps,going*u],[kin+'up',1-going]])}
     else if(o.foal&&o.role==='watch'||o.role==='trot'){const l=o.role==='trot'?1:.72+.28*up;parts([[kin+'half',1-l],[kin+'up',l*(1-west-east)],[kin+'west',l*west],[kin+'east',l*east]])}
     else if(up<.5)parts([[kin+'left',(1-2*up)*(1-sway)],[kin+'right',(1-2*up)*sway],[kin+'half',2*up]])
     else{const l=2*up-1;parts([[kin+'half',1-l],[kin+'up',l*(1-west-east)],[kin+'west',l*west],[kin+'east',l*east]])}
    }
    const v=-z,y=r.height(x,v),k=o.size,dx=(r.height(x+.9,v)-r.height(x-.9,v))/1.8,dz=(r.height(x,v-.9)-r.height(x,v+.9))/1.8
    Q.setFromAxisAngle(Y,turn).premultiply(Q2.setFromUnitVectors(Y,n_.set(-dx*.85,1,-dz*.85).normalize()));M.compose(P.set(x,y-.015,z),Q,S.set(k,k,k))
    const j=!low&&Math.hypot(x-eye.x,z-eye.z)>42?1:0,g=mesh[j].geometry,i=count[j]++;mesh[j].setMatrixAt(i,M)
    ;(g.attributes.row_ as T.InstancedBufferAttribute).setXYZW(i,row4.x,row4.y,row4.z,row4.w);(g.attributes.part_ as T.InstancedBufferAttribute).setXYZW(i,part4.x,part4.y,part4.z,part4.w);(g.attributes.coat_ as T.InstancedBufferAttribute).setXYZW(i,o.coat,o.seed,Number(o.foal),0)
   }
   mesh.forEach((o,j)=>{o.count=count[j];o.visible=count[j]>0;o.instanceMatrix.needsUpdate=true;for(const n of ['row_','part_','coat_'])o.geometry.attributes[n].needsUpdate=true})
  }}
}
