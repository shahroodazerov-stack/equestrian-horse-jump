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
import {onVenue} from '../venue/parts'
import {footed,footIn,noFeet,soles,treadAt} from './footed'

// One pair is ridden at a time, so all materials share these numbers.
export const most=22
export const shade={
 bodyA:{value:Array.from({length:most},()=>new T.Vector4(0,-9,0,0))},   // one end, and the radius
 bodyB:{value:Array.from({length:most},()=>new T.Vector4(0,-9,0,0))},   // the other end
 bodyAt:{value:new T.Vector4(0,-99,0,2)},                              // the middle, and how much more light comes from straight above
 overLamps:{value:0},                                                  // share of the straight light that hangs over him in many lamps, see palace.ts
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
 uniform vec4 bodyA[${most}],bodyB[${most}],bodyAt,openBox,soleAt[4];uniform float overLamps;uniform sampler2D openSky;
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
  if(any(lessThan(at,vec2(0.)))||any(greaterThan(at,vec2(1.))))return 1.;
  return mix(1.,texture2D(openSky,at).r,1.-smoothstep(.05,.6,p.y));
 }
 // The seam right at a hoof that stands: no light finds its way in there, not
 // even the sun. x: how much light from all sides is left, y: how much sun. What
 // lies under the hoof is seen only between the blades before it (footed.ts),
 // and those stand in the open.
 vec3 besideSole(vec3 p){
  vec3 left=vec3(1.,1.,0.);
  for(int i=0;i<4;i++){
   vec4 o=soleAt[i];if(o.w<=0.)continue;
   float d=length(p.xz-o.xz)-.062;if(d>.16)continue;
   float in_=smoothstep(.004,-.014,d);d=max(d,0.);
   left.xy=min(left.xy,mix(vec2(1.-.88*exp(-d/.042),1.-.80*exp(-d/.024)),vec2(1.),max(in_,1.-o.w)));left.z=max(left.z,in_*o.w);
  }
  return left;
 }`

// At noon and under lamps nearly all light comes straight from them, and a tub, a wing or a
// planter stood on the sand as if cut out: their shadow lies on the far side, and the shade
// under them, which took only light of the surroundings, was a tenth of what is left. But no
// lamp shines into the seam where a thing stands. From this share of hidden sky on, up to
// that one, so much of the straight light is gone as well.
export const foot={from:.06,to:.72,dark:.52} as const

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
export function grounded(m:T.Material){
 if(worked.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
 worked.add(m)
 lastLight(m,'-contact',shadeShader,`{vec3 p_=cameraPosition-vViewPosition*mat3(viewMatrix);vec3 h_=besideSole(p_);float t_=underThings(p_),b_=underBody(p_),o_=mix(b_,.78,h_.z)*t_*h_.x;h_.y*=1.-overLamps*(1.-b_);h_.y*=1.-${foot.dark.toFixed(2)}*smoothstep(${foot.from.toFixed(2)},${foot.to.toFixed(2)},1.-t_);
  reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=o_;reflectedLight.directDiffuse*=h_.y;reflectedLight.directSpecular*=h_.y;}`,{...shade,soleAt:soles.soleAt})
}

// ---- Under his own hands ------------------------------------------------------
// From the saddle his fists and forearms are the nearest things of all, a finger's breadth over the coat, and they
// seemed to float there because nothing darkened under them. Four capsules, two for the fists and two for the forearms,
// take away the light of the coat, the plaits and the short hair below them. Only in that picture: elsewhere the first
// radius is nought and nothing is worked out.
export const hands={thick:[.038,.044],from:.03,to:.10,sun:.5} as const // half the thickness of a fist and of a sleeve, the metres between them and the coat from which the shade fades and at which it is gone, and how much of it the straight light loses as well
export const grips={handA:{value:Array.from({length:4},()=>new T.Vector4(0,-9,0,0))},handB:{value:Array.from({length:4},()=>new T.Vector4(0,-9,0,0))}}
// So much of the light is left at a point of the coat with this normal. JavaScript and shader say the same.
export function underHand(p:readonly number[],n:readonly number[],a:readonly number[],b:readonly number[],r:number){
 const u=[0,1,2].map(i=>b[i]-a[i]),w=[0,1,2].map(i=>a[i]-p[i]),t=min(1,max(0,-(w[0]*u[0]+w[1]*u[1]+w[2]*u[2])/max(u[0]*u[0]+u[1]*u[1]+u[2]*u[2],1e-6))),q=w.map((v,i)=>v+u[i]*t),d=max(hypot(q[0],q[1],q[2]),1e-4)
 const face=max(0,.3+.7*(q[0]*n[0]+q[1]*n[1]+q[2]*n[2])/d),k=min(1,max(0,(d-r-hands.from)/(hands.to-hands.from)))
 return 1-min(.82,(r/max(d,r))**1.6*face)*(1-k*k*(3-2*k))
}
const handShader=`
 uniform vec4 handA[4],handB[4];
 float underHands(vec3 p,vec3 n){
  float open=1.;
  for(int i=0;i<4;i++){
   float r=handA[i].w;if(r<=0.)break;
   vec3 u=handB[i].xyz-handA[i].xyz,w=handA[i].xyz-p;
   vec3 q=w+u*clamp(-dot(w,u)/max(dot(u,u),1e-6),0.,1.);float d=max(length(q),1e-4);
   if(d>r+${hands.to.toFixed(3)})continue;
   open*=1.-min(.82,pow(r/max(d,r),1.6)*max(0.,.3+.7*dot(q,n)/d))*(1.-smoothstep(${hands.from.toFixed(3)},${hands.to.toFixed(3)},d-r));
  }
  return open;
 }`
const under=new WeakSet<T.Material>()
export function handled(m:T.Material){
 if(under.has(m)||!(m instanceof T.MeshStandardMaterial))return
 under.add(m)
 lastLight(m,'-hands',handShader,`if(handA[0].w>0.){float o_=underHands(cameraPosition-vViewPosition*mat3(viewMatrix),normalize(normal*mat3(viewMatrix)));
  reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=o_*o_;reflectedLight.directDiffuse*=mix(1.,o_,${hands.sun.toFixed(2)});reflectedLight.directSpecular*=o_;}`,grips)
}

// ---- The capsules ----------------------------------------------------------
type End={bone:number,at:T.Vector3}
type Limb={mesh:T.SkinnedMesh,a:End,b:End,r:number}
// Which bones make one capsule.
const horse:[RegExp][]=[
 [/^(Spine|LRibs|RRibs|Chest)$/],[/^(Pelvis|Loin|LHHip|RHHip)$/],[/^(NeckRoot|Neck)$/],[/^(Nape|Poll|Jaw|[LR]Nostril)$/],
 ...['LH','RH'].flatMap(s=>[[RegExp(`^${s}(Upper|Stifle)$`)],[RegExp(`^${s}(Lower|Hock)$`)],[RegExp(`^${s}(Cannon|Fetlock)$`)],[RegExp(`^${s}(Foot|Pastern)$`)]] as [RegExp][]),
 ...['LF','RF'].flatMap(s=>[[RegExp(`^${s}(Upper|Elbow|Lower)$`)],[RegExp(`^${s}(Carpus|Cannon|Fetlock)$`)],[RegExp(`^${s}(Foot|Pastern)$`)]] as [RegExp][])]
export const fists:[RegExp][]=[[/^HandL$/],[/^HandR$/],[/^(Fore|Twist)L$/],[/^(Fore|Twist)R$/]]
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

// The hand of the suit is stretched flat until the shader closes it, so its thickness is given and not measured.
export const armsOf=(suit:T.SkinnedMesh)=>limbs(suit,fists).map((l,i)=>({...l,r:hands.thick[i<2?0:1]}))
// The fists, only while the picture is his own. Without them the first radius is nought.
export function grasp(list:readonly Limb[],seen:boolean){
 for(let i=0;i<4;i++){const l=seen?list[i]:undefined,a=grips.handA.value[i],b=grips.handB.value[i];if(l){place(l,l.a,a,l.r);place(l,l.b,b,l.r)}else a.set(0,-9,0,0)}
}

// ---- What stands still ------------------------------------------------------
// From above, once: how high the highest thing stands over each point of the
// ring, and how low the lowest. Then the open sky over the ground.
const tall=3.2
export function fromAbove(r:T.WebGLRenderer,sc:T.Scene,box:{x:number,z:number,w:number,l:number},hidden:T.Object3D[],zenith:number){
 const size=1024,rows=Math.round(size*box.l/box.w)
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
const floors=/^(Competition surface|Pressed sand|Standing blades|Distant blades)$/
let busy=false
onVenue('contact',({scene,course,low})=>{
 shade.openBox.value.set(0,0,0,0);shade.openSky.value=null;shade.bodyAt.value.y=-99
 for(const a of [...shade.bodyA.value,...grips.handA.value])a.set(0,-9,0,0)
 noFeet()
 if(low)return
 footIn(course)
 const indoor=scene.userData.exposure===1.75,glass=course.mode!==1&&course.mode!==2&&!course.land&&stops[course.circuit?.site??0].scene==='glass',zenith=glass?4:indoor?3:2,box=course.mode===2?undefined:course.mode===1?{x:-20,z:-72,w:40,l:84}:{x:-48,z:-64,w:96,l:128}
 let pair:T.Object3D|undefined,list:Limb[]=[],arms:Limb[]=[],picture:T.WebGLRenderTarget|undefined,stale=!!box
 // The picture of the soft dark that lay under him until now, see web/venue/shade.ts.
 scene.userData.contact=true
 const before=scene.onBeforeRender
 scene.onBeforeRender=(...all)=>{
  before.apply(scene,all);const [r,,eye]=all
  // The distant shadow aims at empty sky, with half of the place put away.
  if(busy||(eye as T.PerspectiveCamera).far<=1)return
  if(!pair?.parent){
   pair=pairIn(scene);if(!pair)return
   const body=pair.getObjectByName('Thalia') as T.SkinnedMesh,suit=pair.getObjectByName('Rider suit') as T.SkinnedMesh|undefined
   // The horse, the short hair at its outline and its shoes. The rider never gets that low.
   pair.traverse(o=>{if(o instanceof T.Mesh&&(o===body||o.geometry.userData.part==='fur'||lowest(o)))for(const m of [o.material].flat())footed(m)})
   list=[...limbs(body,horse),...suit?limbs(suit,rider):[]];arms=suit?armsOf(suit):[]
   if(arms.length)pair.traverse(o=>{if(o instanceof T.Mesh&&(o===body||o.geometry.userData.part==='fur'||/^(Button plaits|thread|wisps|Mane)$/.test(o.name)))for(const m of [o.material].flat())handled(m)})
   scene.traverse(o=>{if(o instanceof T.Mesh&&(floors.test(o.name)||course.mode===2&&o.userData.groundGrid))for(const m of [o.material].flat())grounded(m)})
  }
  if(stale&&box){
   stale=false;busy=true
   try{picture?.dispose();picture=fromAbove(r,scene,box,[pair],zenith);shade.openSky.value=picture.texture;shade.openBox.value.set(box.x,box.z,box.w,box.l)}
   finally{busy=false}
  }
  follow(list,zenith);grasp(arms,!!pair.userData.eyes)
 }
 return {update:s=>treadAt(course,s),change(){stale=!!box},dispose(){scene.onBeforeRender=before;picture?.dispose();if(shade.openSky.value===picture?.texture){shade.openSky.value=null;shade.openBox.value.set(0,0,0,0)}}}
})
