// Shade under everything that stands on the ground. Light that comes from all
// sides at once still has to get under a horse, and it doesn't quite: that soft
// dark is what sets him down, on a grey day and in a hall as well as in the sun.
//
// The pair is about twenty capsules on the bones of horse and rider. For every
// point of the ground near him the shader adds up the part of the sky that each
// of them hides. What stands still (feet of fences, tubs, hedges, rails) is
// looked at once from above, and the open sky over each point worked out from
// that. Both take away light of the surroundings only, never sun: the sun has
// its shadow maps.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {paints} from '../arena/repaint'
import {onVenue} from '../venue/parts'
import {aim} from '../broadcast'
import {hair,offTheHair} from './coat'
import {footed,footIn,noFeet,soles,treadAt} from './footed'
import {inDaylight,type Mood} from './moods'
import {spotFor} from './places'

// One pair is ridden at a time, so all materials share these numbers.
export const most=22
export const shade={
 bodyA:{value:Array.from({length:most},()=>new T.Vector4(0,-9,0,0))},   // one end, and the radius
 bodyB:{value:Array.from({length:most},()=>new T.Vector4(0,-9,0,0))},   // the other end
 bodyAt:{value:new T.Vector4(0,-99,0,2)},                              // the middle, and how much more light comes from straight above
 overLamps:{value:0},                                                  // share of the straight light that hangs over him in many lamps, see palace.ts and `manyLamps`
 openSky:{value:null as T.Texture|null},
 openBox:{value:new T.Vector4(0,0,0,0)}                                // corner and size of the picture from above, in metres
}
const {PI,sqrt,atan,max,min,hypot}=Math
// The part of the light that one capsule hides from a point of level ground. A
// ribbon as wide as the capsule, turned to the point, in closed form: exact for
// a long limb. Its ends are half balls. JavaScript and shader say the same.
export function hides(p:readonly number[],a:readonly number[],b:readonly number[],r:number,zenith=0){
 const ax=a[0]-p[0],ay=a[1]-p[1],az=a[2]-p[2],bx=b[0]-p[0],by=b[1]-p[1],bz=b[2]-p[2]
 const l=max(hypot(bx-ax,by-ay,bz-az),1e-4),u=(bx-ax)/l,v=(by-ay)/l,w=(bz-az)/l
 const s0=ax*u+ay*v+az*w,s1=s0+l,px=ax-u*s0,py=ay-v*s0,pz=az-w*s0,d2=max(px*px+py*py+pz*pz,r*r),d=sqrt(d2)
 const k0=d2+s0*s0,k1=d2+s1*s1,i0=(s1/k1-s0/k0)/(2*d2)+(atan(s1/d)-atan(s0/d))/(2*d2*d),i1=.5*(1/k0-1/k1)
 const la=max(ax*ax+ay*ay+az*az,r*r),lb=max(bx*bx+by*by+bz*bz,r*r)
 const f=2*r*d/PI*max(0,py*i0+v*i1)+.5*r*r*(max(0,ay)/(la*sqrt(la))+max(0,by)/(lb*sqrt(lb)))
 const t=min(l,max(0,-s0)),mx=ax+u*t,my=ay+v*t,mz=az+w*t,c=max(0,my)/max(hypot(mx,my,mz),1e-4)
 return min(.97,f*(1+zenith*c)/(1+zenith*.6667))
}
export const shadeShader=`
 uniform vec4 bodyA[${most}],bodyB[${most}],bodyAt,openBox,soleAt[4];uniform vec3 soleLean[4];uniform float overLamps;uniform vec2 soleIn,soleSun;uniform sampler2D openSky;
 float underBody(vec3 p){
  vec2 far_=p.xz-bodyAt.xz;float near_=1.-smoothstep(3.6,5.2,length(far_));
  if(near_<=0.)return 1.;
  float open=1.;
  for(int i=0;i<${most};i++){
   float r=bodyA[i].w;if(r<=0.)break;
   vec3 a=bodyA[i].xyz-p,b=bodyB[i].xyz-p,u=b-a;float l=max(length(u),1e-4);u/=l;
   float s0=dot(a,u),s1=s0+l;vec3 q=a-u*s0;float d2=max(dot(q,q),r*r),d=sqrt(d2);
   float k0=d2+s0*s0,k1=d2+s1*s1,i0=(s1/k1-s0/k0)/(2.*d2)+(atan(s1/d)-atan(s0/d))/(2.*d2*d),i1=.5*(1./k0-1./k1);
   float la=max(dot(a,a),r*r),lb=max(dot(b,b),r*r);
   float f=.63662*r*d*max(0.,q.y*i0+u.y*i1)+.5*r*r*(max(0.,a.y)/(la*sqrt(la))+max(0.,b.y)/(lb*sqrt(lb)));
   vec3 m=a+u*clamp(-s0,0.,l);float c=max(0.,m.y)/max(length(m),1e-4);
   open*=1.-min(.97,f*(1.+bodyAt.w*c)/(1.+bodyAt.w*.6667));
  }
  return mix(1.,open,near_);
 }
 float underThings(vec3 p){
  if(openBox.z<=0.)return 1.;
  vec2 at=(p.xz-openBox.xy)/openBox.zw;
  vec2 rim=min(at,1.-at)*openBox.zw;float in_=smoothstep(.1,3.,min(rim.x,rim.y));if(in_<=0.)return 1.;
  return mix(1.,texture2D(openSky,at).r,in_*(1.-smoothstep(.05,.6,p.y)));
 }
 // The seam right at a hoof that stands: no light finds its way in there, not
 // even the sun. x: how much light from all sides is left, y: how much sun. What
 // lies under the hoof is seen only between the blades before it (footed.ts),
 // and those stand in the open.
 // Sand is another matter. It closes over the edge of the hoof, and what one sees there is the heap in front of it and no gap. Left bright
 // under the hoof and dark round it, as in grass, it drew a pale ring at the foot of every leg like a white shoe, and he stood on glass.
 vec3 besideSole(vec3 p){
  vec3 left=vec3(1.,1.,0.);
  for(int i=0;i<4;i++){
   vec4 o=soleAt[i];if(o.w<=0.)continue;
   float d=length(p.xz-o.xz)-.062;if(d>.16)continue;
   // How far the sole has lifted off here.
   float up_=max(0.,soleLean[i].z+dot(p.xz-o.xz,soleLean[i].xy)),near_=exp(-up_/.014);
   if(soleIn.y>0.){
    // The sand that closes over the hoof is drawn on the ground under it, where the shadow map sees the sole lie on the sand and lets the sun in: a
    // white crescent stood between the hoof and its own shadow. So on the side that the sun does not see it is dark from the hoof on.
    vec2 q=p.xz-o.xz;float along=dot(q,soleSun),under=1.-smoothstep(-.012,.012,d);
    left.y*=1.-.94*o.w*near_*length(soleSun)*max(under*smoothstep(-.10,.45,dot(normalize(cameraPosition.xz-p.xz),soleSun)),(1.-smoothstep(.050,.072,abs(q.x*soleSun.y-q.y*soleSun.x)))*smoothstep(.0,.04,along)*(1.-smoothstep(.09,.13,along)));
    d=max(d,0.);left.xy=min(left.xy,mix(vec2(1.),vec2(1.-mix(.62*exp(-up_/.09)*exp(-d/.06),.66*exp(-d/.050),near_),1.-.58*near_*exp(-d/.028)),o.w));continue;
   }
   // Where the sole has lifted off, the seam is gone and the ground under it lies in one soft dark.
   float in_=smoothstep(.004,-.014,d),open_=in_*exp(-up_/.004);d=max(d,0.);
   left.xy=min(left.xy,mix(vec2(1.-mix(.62*exp(-up_/.09)*exp(-d/.06),.88*exp(-d/.042),near_),1.-.80*near_*exp(-d/.024)),vec2(1.),max(open_,1.-o.w)));left.z=max(left.z,open_*o.w);
  }
  return left;
 }`

// At noon and under lamps nearly all light comes straight from them, and a tub, a wing or a
// planter stood on the sand as if cut out: their shadow lies on the far side, and the shade
// under them, which took only light of the surroundings, was a tenth of what is left. But no
// lamp shines into the seam where a thing stands. From this share of hidden sky on, up to
// that one, so much of the straight light is gone as well.
export const foot={from:.06,to:.72,dark:.52} as const

// A hall like that of Geneva has hundreds of lamps in its roof, over the whole ring. In photographs nobody there has a
// shadow to one side: under a horse lies a soft pool a sixth darker than the sand, and a fence stands in a soft dark seam.
// Three straight lights stand for those lamps here and two of them threw no shadow, so he floated.
// So it is under masts as well: each shines in under him from its own side only, and where their four shadows meet it is dark. Without it
// he stood in Tokyo and Shanghai as if he weighed nothing.
export const manyLamps=.8
// Round an open ring at night stand six or eight masts. Two of them throw a shadow here, the others light the sand under a wheelbarrow and between
// somebody's feet as if nothing stood there. On photographs of Wellington on a Saturday night (3f4b8f0bc5, 221f703031) the sand under a row of people
// is a fifth darker than a metre in front of them, without a direction.
export const mastLamps=.95

const worked=new WeakSet<T.Material>()
// Give a material one more line at the end of its light. Whatever else has been
// built into its shader stays.
export function lastLight(m:T.Material,name:string,declare:string,line:string,uniforms:Record<string,T.IUniform>){
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey,id=key.call(m)
 m.customProgramCacheKey=()=>id+name
 m.onBeforeCompile=(shader,r)=>{
  compile.call(m,shader,r);Object.assign(shader.uniforms,uniforms)
  const f=shader.fragmentShader,end=f.includes('vec3 totalDiffuse =')?'vec3 totalDiffuse =':'vec3 outgoingLight ='
  // A copy of a material brings the work of its original along.
  if(!f.includes(end)||f.includes(declare))return
  // Some materials begin with a #define, which has to stand on a line of its own.
  shader.fragmentShader=declare+'\n'+f.replace(end,line+'\n'+end)
 }
 m.needsUpdate=true
}
// Across the country nothing hangs low over the ground, no picture of it was ever made, and its shader has better use for the place.
// On a slow machine the ground reads the picture from above alone. He has his soft dark from web/venue/shade.ts there.
const thingsShader='uniform vec4 openBox;uniform float overLamps;uniform sampler2D openSky;\n'+shadeShader.slice(shadeShader.indexOf('float underThings'),shadeShader.indexOf('// The seam right at a hoof'))
export function groundedThings(m:T.Material){
 if(worked.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
 worked.add(m)
 lastLight(m,'-things',thingsShader,`{float t_=underThings(cameraPosition-vViewPosition*mat3(viewMatrix)),d_=(1.-overLamps*(1.-t_))*(1.-${foot.dark.toFixed(2)}*smoothstep(${foot.from.toFixed(2)},${foot.to.toFixed(2)},1.-t_));
  reflectedLight.indirectDiffuse*=t_;reflectedLight.directDiffuse*=d_;reflectedLight.directSpecular*=d_;}`,{openBox:shade.openBox,openSky:shade.openSky,overLamps:shade.overLamps})
}
const openShader=shadeShader.replace('uniform sampler2D openSky;','').replace('texture2D(openSky,at).r','1.')
export function grounded(m:T.Material,open=false){
 if(worked.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
 worked.add(m)
 lastLight(m,'-contact2'+(open?' open':''),open?openShader:shadeShader,`{vec3 p_=cameraPosition-vViewPosition*mat3(viewMatrix);vec3 h_=besideSole(p_);float t_=underThings(p_),b_=underBody(p_),o_=mix(b_,.78,h_.z)*t_*h_.x;h_.y*=1.-overLamps*(1.-b_*t_);h_.y*=1.-${foot.dark.toFixed(2)}*smoothstep(${foot.from.toFixed(2)},${foot.to.toFixed(2)},1.-t_);
  reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=o_;reflectedLight.directDiffuse*=h_.y;reflectedLight.directSpecular*=h_.y;}`,{...shade,...soles})
}

// ---- The capsules ----------------------------------------------------------
type End={bone:number,at:T.Vector3}
type Limb={mesh:T.SkinnedMesh,a:End,b:End,r:number}
// Which bones make one capsule.
const horse:[RegExp][]=[
 [/^(Spine|LRibs|RRibs|Chest)$/],[/^(Pelvis|Loin|LHHip|RHHip)$/],[/^(NeckRoot|Neck)$/],[/^(Nape|Poll|Jaw|[LR]Nostril)$/],
 ...['LH','RH'].flatMap(s=>[[RegExp(`^${s}(Upper|Stifle)$`)],[RegExp(`^${s}(Lower|Hock)$`)],[RegExp(`^${s}(Cannon|Fetlock)$`)],[RegExp(`^${s}(Foot|Pastern)$`)]] as [RegExp][]),
 ...['LF','RF'].flatMap(s=>[[RegExp(`^${s}(Upper|Elbow|Lower)$`)],[RegExp(`^${s}(Carpus|Cannon|Fetlock)$`)],[RegExp(`^${s}(Foot|Pastern)$`)]] as [RegExp][])]
const rider:[RegExp][]=[[/^(Lumbar|Thorax|Pelvis|Clav[LR])$/],[/^(ThighL|HipL|KneeL)$/],[/^(ThighR|HipR|KneeR)$/]]
// Lay a capsule through the skin that hangs on these bones: along its longest way,
// as thick as the skin lies away from that line.
export function limbs(mesh:T.SkinnedMesh,rows:readonly (readonly [RegExp])[]):Limb[]{
 const p=mesh.geometry.attributes.position,si=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight,names=mesh.skeleton.bones.map(b=>b.name)
 const row=names.map(n=>rows.findIndex(([r])=>r.test(n))),step=max(1,Math.floor(p.count/24000)),sets:{x:number,y:number,z:number,bone:number}[][]=rows.map(()=>[])
 for(let i=0;i<p.count;i+=step){
  let k=0;for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j
  const bone=si.getComponent(i,k),q=row[bone]
  if(q>=0)sets[q].push({x:p.getX(i),y:p.getY(i),z:p.getZ(i),bone})
 }
 return sets.flatMap(set=>{
  if(set.length<12)return []
  const c=[0,0,0];for(const v of set){c[0]+=v.x;c[1]+=v.y;c[2]+=v.z}for(let k=0;k<3;k++)c[k]/=set.length
  // The longest way through the points, found by turning a vector a few times.
  const m=[0,0,0,0,0,0];for(const v of set){const x=v.x-c[0],y=v.y-c[1],z=v.z-c[2];m[0]+=x*x;m[1]+=x*y;m[2]+=x*z;m[3]+=y*y;m[4]+=y*z;m[5]+=z*z}
  let u=[.61,.52,.6];for(let i=0;i<24;i++){u=[m[0]*u[0]+m[1]*u[1]+m[2]*u[2],m[1]*u[0]+m[3]*u[1]+m[4]*u[2],m[2]*u[0]+m[4]*u[1]+m[5]*u[2]];const l=hypot(...u)||1;u=u.map(v=>v/l)}
  const along=set.map(v=>(v.x-c[0])*u[0]+(v.y-c[1])*u[1]+(v.z-c[2])*u[2]),sorted=along.slice().sort((a,b)=>a-b),lo=sorted[Math.floor(.03*sorted.length)],hi=sorted[Math.floor(.97*sorted.length)]
  let r=0;set.forEach((v,i)=>{r+=hypot(v.x-c[0]-u[0]*along[i],v.y-c[1]-u[1]*along[i],v.z-c[2]-u[2]*along[i])});r/=set.length
  // The balls at the ends lie inside the skin.
  const inset=min(r,(hi-lo)*.45),end=(t:number):End=>{
   const votes=new Map<number,number>();set.forEach((v,i)=>{if(Math.abs(along[i]-t)<max(.06,r))votes.set(v.bone,(votes.get(v.bone)??0)+1)})
   return {bone:[...votes].sort((a,b)=>b[1]-a[1])[0]?.[0]??set[0].bone,at:new T.Vector3(c[0]+u[0]*t,c[1]+u[1]*t,c[2]+u[2]*t)}
  }
  return [{mesh,a:end(lo+inset),b:end(hi-inset),r}]
 })
}
const m4=new T.Matrix4(),v3=new T.Vector3()
// Three points of each sole, as far apart as they lie, in the order of the ride: hind and fore on the left, hind and fore on the right.
type Sole={mesh:T.SkinnedMesh,bone:number,at:T.Vector3[]}
export function solesOf(mesh:T.SkinnedMesh):(Sole|undefined)[]{
 const p=mesh.geometry.attributes.position,si=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight
 return ['LH','LF','RH','RF'].map(n=>{
  const bone=mesh.skeleton.bones.findIndex(b=>b.name===n+'Foot'),all:T.Vector3[]=[];if(bone<0)return
  for(let i=0;i<p.count;i++)for(let j=0;j<4;j++)if(si.getComponent(i,j)===bone&&sw.getComponent(i,j)>.6)all.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.bindMatrix))
  const low=all.reduce((a,v)=>min(a,v.y),9),flat=all.filter(v=>v.y<low+.008);if(flat.length<3)return
  const ends=(k:'x'|'z')=>[...flat].sort((a,b)=>a[k]-b[k]),[x,z]=[ends('x'),ends('z')],far=(a:T.Vector3,b:T.Vector3)=>flat.reduce((m,v)=>{const d=Math.abs((b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x));return d>m[1]?[v,d] as const:m},[a,0] as readonly [T.Vector3,number])[0]
  const long=x.at(-1)!.x-x[0].x>z.at(-1)!.z-z[0].z?x:z;return {mesh,bone,at:[long[0],long.at(-1)!,far(long[0],long.at(-1)!)]}
 })
}
const three=[new T.Vector3(),new T.Vector3(),new T.Vector3()],lean=new T.Vector3()
export function leaning(list:readonly (Sole|undefined)[]){
 list.forEach((q,i)=>{
  const to=soles.soleLean.value[i],o=soles.soleAt.value[i];to.set(0,0,0);if(!q||o.w<=0)return
  const s=q.mesh.skeleton;m4.multiplyMatrices(s.bones[q.bone].matrixWorld,s.boneInverses[q.bone]);const [a,b,c]=q.at.map((v,k)=>three[k].copy(v).applyMatrix4(m4)),low=min(a.y,b.y,c.y)
  const {x,z}=a,y=a.y;lean.crossVectors(b.sub(a),c.sub(a));if(Math.abs(lean.y)<1e-7)return
  // Never steeper than a hoof that is about to leave, and measured from its lowest edge: sand gives way a little.
  const gx=-lean.x/lean.y,gz=-lean.z/lean.y,k=min(1,2/max(hypot(gx,gz),1e-4));if(hypot(gx,gz)<.09)return
  to.set(gx*k,gz*k,max(0,y+gx*(o.x-x)+gz*(o.z-z)-low))
 })
}
const place=(l:Limb,e:End,to:T.Vector4,r:number)=>{
 const {mesh}=l,s=mesh.skeleton
 m4.multiplyMatrices(s.bones[e.bone].matrixWorld,s.boneInverses[e.bone]).multiply(mesh.bindMatrix)
 v3.copy(e.at).applyMatrix4(m4)
 to.set(v3.x,v3.y,v3.z,r)
}
export function follow(list:readonly Limb[],zenith:number){
 let x=0,y=0,z=0
 for(let i=0;i<most;i++){
  const l=list[i],a=shade.bodyA.value[i],b=shade.bodyB.value[i]
  if(!l){a.set(0,-9,0,0);continue}
  place(l,l.a,a,l.r);place(l,l.b,b,l.r)
  if(!i){x=(a.x+b.x)/2;y=(a.y+b.y)/2;z=(a.z+b.z)/2}
 }
 shade.bodyAt.value.set(x,y,z,zenith)
}

// ---- What stands still ------------------------------------------------------
// The crew of a ring is bent by a shader of its own, which the picture from above cannot read: nobody was in it, and beside a tub that stood
// in its soft dark people stood on nothing. For that one picture each of those who stay is a pair of legs, a trunk and a head of plain boxes.
const parts=[[-.11,.44,.02,.13,.88,.24],[.11,.44,-.03,.13,.88,.24],[0,1.16,0,.44,.62,.25],[0,1.62,0,.17,.26,.20]] as const
export function standIns(sc:T.Scene){
 const who:[number,number,number][]=[];sc.traverse(o=>{
  const posts=o.userData.posts as (()=>[string,number,number,number,boolean,number][])|undefined;if(typeof posts==='function')for(const [,,x,z,walks,y] of posts())if(!walks&&Math.abs(y)<.4)who.push([x,y,z])
  for(const q of (o.userData.standing??[]) as {x:number,y:number,z:number}[])if(Math.abs(q.y)<.4)who.push([q.x,q.y,q.z])
 })
 if(!who.length)return
 const e=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),who.length*parts.length),m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 who.forEach(([x,y,z],i)=>{const a=i*2.4,c=Math.cos(a),s=Math.sin(a);turn.setFromAxisAngle(up,a);parts.forEach(([u,v,w,b,h,d],k)=>e.setMatrixAt(i*parts.length+k,m.compose(at.set(x+c*u+s*w,y+v,z-s*u+c*w),turn,size.set(b,h,d))))})
 e.name='Where the crew stands';e.frustumCulled=false;sc.add(e);return ()=>{sc.remove(e);e.geometry.dispose();(e.material as T.Material).dispose();e.dispose()}
}
// From above, once: how high the highest thing stands over each point of the
// ring, and how low the lowest. Then the open sky over the ground.
const tall=3.2
export function fromAbove(r:T.WebGLRenderer,sc:T.Scene,box:{x:number,z:number,w:number,l:number},hidden:T.Object3D[],zenith:number,size=1024){
 const rows=Math.round(size*box.l/box.w)
 const heights=new T.WebGLRenderTarget(size,rows,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false})
 const eye=new T.OrthographicCamera(-box.w/2,box.w/2,box.l/2,-box.l/2,.01,6.01)
 eye.position.set(box.x+box.w/2,6,box.z+box.l/2);eye.up.set(0,0,-1);eye.lookAt(eye.position.x,0,eye.position.z);eye.updateMatrixWorld()
 // Red keeps the highest, green the lowest. The ground itself faces up at zero.
 const pen=new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  vertexShader:`varying float up_;
   #include <common>
   #include <batching_pars_vertex>
   void main(){
    #include <batching_vertex>
    #include <begin_vertex>
    #include <project_vertex>
    vec4 w_=vec4(transformed,1.);
    #ifdef USE_BATCHING
    w_=batchingMatrix*w_;
    #endif
    #ifdef USE_INSTANCING
    w_=instanceMatrix*w_;
    #endif
    up_=(modelMatrix*w_).y;
   }`,
  fragmentShader:`varying float up_;void main(){if(gl_FrontFacing&&up_<.05)discard;gl_FragColor=vec4(min(up_,${tall}),${(tall+1).toFixed(1)}-clamp(up_,0.,${tall}),0.,1.);}`})
 const seen:[T.Object3D,boolean][]=[],hide=(o:T.Object3D)=>{if(o.visible){seen.push([o,true]);o.visible=false}}
 for(const o of hidden)hide(o)
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Line||o instanceof T.Points))return
  if(!(o instanceof T.Mesh)){hide(o);return}
  const m=[o.material].flat()[0] as T.Material,own=(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry&&!(o instanceof T.InstancedMesh)
  if(o.userData.groundGrid||o.userData.noShadow&&!o.userData.cell||own||m instanceof T.ShaderMaterial||m.transparent&&!m.alphaTest||m.depthWrite===false||o instanceof T.SkinnedMesh)hide(o)
 })
 const was={over:sc.overrideMaterial,back:sc.background,fog:sc.fog,env:sc.environment},target=r.getRenderTarget(),clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha(),shadows=r.shadowMap.enabled,automatic=r.shadowMap.autoUpdate
 const answer=new T.WebGLRenderTarget(size,rows,{type:T.UnsignedByteType,format:T.RedFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false})
 answer.texture.name='Open sky from above'
 const tri=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),new T.ShaderMaterial({depthTest:false,depthWrite:false,
  uniforms:{heights:{value:heights.texture},metres:{value:new T.Vector2(1/box.w,-1/box.l)},zenith:{value:zenith}},
  vertexShader:'varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
  // Rows of the answer run from the near corner on, those of the camera the other way.
  fragmentShader:`varying vec2 at;uniform sampler2D heights;uniform vec2 metres;uniform float zenith;
   float part(float s){return s*s*(.5+zenith*s/3.)/(.5+zenith/3.);}
   void main(){
    vec2 from=vec2(at.x,1.-at.y);float shut=0.,turn=6.2832/14.*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int i=0;i<14;i++){
     float a=float(i)*6.2832/14.+turn,edge=0.;vec2 way=vec2(cos(a),sin(a))*metres;
     for(int j=0;j<9;j++){
      float t=(float(j)+.35)/9.,d=.05+2.95*t*t;
      vec2 h=texture2D(heights,from+way*d).rg;if(h.r<=.02)continue;
      float low=max(0.,${(tall+1).toFixed(1)}-h.g);if(low>=h.r-.01)low=max(0.,h.r-.12);
      float top=part(h.r/length(vec2(h.r,d))),foot=low<=.03?0.:part(low/length(vec2(low,d)));
      // Rails and leaves are not a wall.
      float solid=low>.2?.6:1.;
      shut+=max(0.,top-max(foot,edge))*solid;edge=max(edge,foot<=edge+.001||solid>.9?top:edge);
     }
    }
    gl_FragColor=vec4(vec3(1.-min(.92,shut/14.)),1.);
   }`}))
 tri.frustumCulled=false
 const stage=new T.Scene();stage.add(tri)
 try{
  sc.overrideMaterial=pen;sc.background=null;sc.fog=null;r.shadowMap.autoUpdate=false
  r.setClearColor(0,0);r.setRenderTarget(heights);r.clear();r.render(sc,eye)
  r.setRenderTarget(answer);r.render(stage,new T.Camera())
 }finally{
  sc.overrideMaterial=was.over;sc.background=was.back;sc.fog=was.fog
  for(const [o] of seen)o.visible=true
  r.shadowMap.enabled=shadows;r.shadowMap.autoUpdate=automatic;r.setClearColor(clear,alpha);r.setRenderTarget(target)
  heights.dispose();pen.dispose();tri.geometry.dispose();(tri.material as T.Material).dispose()
 }
 return answer
}

// The horse and rider of the player. At home the horses in the meadow are made from the same
// model and carry its name, but they belong to the land.
export const pairIn=(scene:T.Scene)=>scene.children.find(o=>o.name!=='Home'&&!o.name.startsWith('Placed ')&&o.getObjectByName('Thalia'))

// Steel under a hoof, and whatever is strapped to a pastern.
const lowest=(o:T.Mesh)=>/^tack-(steel|guard)/.test((o.material as T.Material).customProgramCacheKey?.()??'')
const floors=/^(Competition surface|Run-off|Pressed sand|Standing blades|Distant blades)$/
let busy=false
onVenue('contact',({scene,course,low,sun})=>{
 shade.openBox.value.set(0,0,0,0);shade.openSky.value=null;shade.bodyAt.value.y=-99
 for(const a of shade.bodyA.value)a.set(0,-9,0,0)
 noFeet()
 const roof=course.mode!==1&&course.mode!==2&&!course.land&&stops[course.circuit?.site??0].scene==='hall'
 const open_=!roof&&!!course.night&&!!course.circuit&&!course.home&&!course.land&&course.mode!==1&&course.mode!==2&&stops[course.circuit.site]?.scene!=='glass'
 const masts=!roof&&!!spotFor(course)?.floods,over=roof?manyLamps:masts?mastLamps:open_?manyLamps:0
 const row=spotFor(course)?.row,offHim=(o:T.Object3D)=>{if(o instanceof T.Mesh)for(const m of [o.material].flat())offTheHair(m)}
 hair.lamps.value=row==='final'?.12:row==='blue'||course.night&&row==='lamps'?1:row==='lamps'||row==='barn'?0:hair.sun
 hair.below.value=['hall','glass'].includes(stops[course.circuit?.site??0].scene)&&(row==='final'||row==='lamps')?hair.lit:.32
 // The strength of it is set for the lens of the day, which is shut by a stop. Under lamps the lens is open and he needs less
 // than half: with all of it a bay in Geneva was a pink horse. The prize-giving in Paris changes the hour in one scene.
 // In Geneva the lamps are twice as strong as elsewhere at night, and an eighth of it is enough: a brown horse there is brown.
 // Grass gives back a third of what sand does, so the lens is further open on a lawn, and there he needs less.
 const lawn=course.circuit&&!course.circuit.sand&&!course.home?.46:1
 const lens=()=>{hair.lens.value=(inDaylight.aim[0]/((scene.userData.mood as Mood|undefined)?.aim??aim)[0])**1.21*lawn};lens()
 // On a slow machine he has the soft dark of web/venue/shade.ts under him, and what stands still has its own from here.
 if(!low)footIn(course)
 const indoor=scene.userData.exposure===1.75,glass=course.mode!==1&&course.mode!==2&&!course.land&&stops[course.circuit?.site??0].scene==='glass',zenith=glass?4:indoor?3:2,box=course.mode===2?undefined:course.mode===1?{x:-20,z:-72,w:40,l:84}:{x:-48,z:-64,w:96,l:128}
 let pair:T.Object3D|undefined,list:Limb[]=[],under:(Sole|undefined)[]=[],picture:T.WebGLRenderTarget|undefined,stale=!!box
 paints(scene,'shade',()=>{stale=!!box})
 // The picture of the soft dark that lay under him until now, see web/venue/shade.ts.
 if(!low)scene.userData.contact=true
 const before=scene.onBeforeRender
 scene.onBeforeRender=(...all)=>{
  before.apply(scene,all);lens();if(over)shade.overLamps.value=over;const [r,,eye]=all
  // The distant shadow aims at empty sky, with half of the place put away.
  if(busy||(eye as T.PerspectiveCamera).far<=1)return
  if(!pair?.parent){
   pair=pairIn(scene);if(!pair)return
   if(low){
    pair.traverse(offHim)
    if(box)scene.traverse(o=>{if(o instanceof T.Mesh&&floors.test(o.name))for(const m of [o.material].flat())groundedThings(m)})
   }else{
   const body=pair.getObjectByName('Thalia') as T.SkinnedMesh,suit=pair.getObjectByName('Rider suit') as T.SkinnedMesh|undefined
   // The horse, the short hair at its outline and its shoes. The rider never gets that low.
   pair.traverse(o=>{if(o instanceof T.Mesh&&(o===body||o.geometry.userData.part==='fur'||lowest(o)))for(const m of [o.material].flat())footed(m)})
   // What comes back from the outside of his hair, by day and under lamps.
   pair.traverse(offHim)
   under=solesOf(body);list=[...limbs(body,horse),...suit?limbs(suit,rider):[]]
   scene.traverse(o=>{if(o instanceof T.Mesh&&(floors.test(o.name)||course.mode===2&&o.userData.groundGrid))for(const m of [o.material].flat())grounded(m,course.mode===2)})
   }
  }
  if(stale&&box){
   stale=false;busy=true;const away=standIns(scene)
   try{picture?.dispose();picture=fromAbove(r,scene,box,scene.children.filter(o=>o===pair||!!o.getObjectByName('Thalia')),zenith,low?768:1024);shade.openSky.value=picture.texture;shade.openBox.value.set(box.x,box.z,box.w,box.l)}
   finally{busy=false;away?.()}
  }
  if(!low){
   follow(list,zenith);leaning(under)
   const p=sun.position,t=sun.target.position,x=t.x-p.x,z=t.z-p.z,l=Math.hypot(x,z),much=roof||course.night||l<.2*Math.abs(p.y-t.y)?0:1/l;soles.soleSun.value.set(x*much,z*much)
  }
 }
 return {update:s=>{if(!low)treadAt(course,s)},change(){stale=!!box},dispose(){scene.onBeforeRender=before;if(over)shade.overLamps.value=0;picture?.dispose();if(shade.openSky.value===picture?.texture){shade.openSky.value=null;shade.openBox.value.set(0,0,0,0)}}}
})
