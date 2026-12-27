// The horse's eye. A wet globe behind the sculpted lids, with the iris and
// the horizontal pupil refracted through the cornea, and lashes on the lid.
import * as T from 'three'
import {V,rand} from './mesh'
import {single,unsent} from './hair'
import {fit as pattern} from './fit'
import type {Fit} from './anatomy'
import {most,type Gaze,type Spot} from './horse/gaze'
import {coat as coatOf} from '../content/coats'

// white and bend come from the body (horse/build.ts): how much white always shows, and where a point of the pattern lies on it.
type Eye=Fit&{gaze:number[],globe:number,white?:number,bend?:(p:number[])=>[number,number,number]}
function globe(fit:Eye,low:boolean){
 // Seen from the saddle of a small machine a ball of 500 triangles is as round as one of 2 000. The hair of the tail has them now.
 const g=low?new T.SphereGeometry(fit.globe,20,14):new T.SphereGeometry(fit.globe,40,28)
 const p=g.attributes.position,v=V()
 // The cornea stands forward of the globe.
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const c=v.z/fit.globe,rise=.0016*T.MathUtils.smoothstep(c,.62,1)
  v.multiplyScalar(1+rise/fit.globe);p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 return g
}
// How far the pupil opens. In full sun it is a slit, under a grey sky an oval that fills a
// third of the iris, by lamplight nearly round. Both eyes go together, and slowly in life:
// here it follows the light of the scene and not the shade of a single tree.
const suns=new WeakMap<T.Object3D,T.DirectionalLight[]>()
function opened(scene:T.Object3D){
 let all=suns.get(scene);if(!all||all.some(l=>!l.parent)){all=[];scene.traverse(o=>{if((o as T.DirectionalLight).isDirectionalLight)all!.push(o as T.DirectionalLight)});if(all.length)suns.set(scene,all)}
 let sun=0;for(const l of all)if(l.visible)sun=Math.max(sun,l.intensity)
 const bright=T.MathUtils.smoothstep(sun,1.6,4.6),grey=T.MathUtils.smoothstep(sun,.1,.7);return scene.userData.studio?.40:.88-.42*grey-.38*bright
}
// Under a roof the sky is not what he mirrors. There it is the open door: an upright field of
// daylight with the yard and whoever stands in it, small, sharp and bright on a dark globe. It is
// turned towards the lens as far as a door across the aisle would be, for there is always one.
type Door={room:{value:number},way:{value:T.Vector3},glow:{value:T.Color}}
const lamps=new WeakMap<T.Object3D,T.Light[]>(),here=V(),there=V()
function doorOf(scene:T.Object3D,camera:T.Camera,ball:T.Object3D,door:Door){
 door.room.value=scene.userData.studio?1:0;if(!door.room.value)return
 let all=lamps.get(scene);if(!all||all.some(l=>!l.parent)){all=[];scene.traverse(o=>{const l=o as T.DirectionalLight&T.SpotLight;if(l.isDirectionalLight||l.isSpotLight)all!.push(l)});lamps.set(scene,all)}
 let best:T.Light|undefined;for(const l of all)if(l.visible&&l.intensity>(best?.intensity??.05))best=l
 ball.getWorldPosition(here);const c=there.setFromMatrixPosition(camera.matrixWorld).sub(here),seen=Math.atan2(c.x,c.z)
 let turn=.55;if(best){best.getWorldPosition(there).sub(here);turn=Math.atan2(there.x,there.z)-seen;turn=Math.atan2(Math.sin(turn),Math.cos(turn));door.glow.value.copy(best.color).lerp(white_,.45)}else door.glow.value.setRGB(1,.94,.86)
 // At night there is no day in the door: `userData.dark` is what is left of it.
 door.glow.value.multiplyScalar(scene.userData.dark??1)
 turn=seen+T.MathUtils.clamp(turn,-1,1);door.way.value.set(Math.sin(turn),0,Math.cos(turn))
}
const white_=new T.Color(1,1,1)
function wet(fright:{value:number},wide:{value:number},door:Door){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.3,clearcoat:1,clearcoatRoughness:.025,ior:1.4,specularIntensity:.06})
 m.onBeforeCompile=shader=>{
  shader.uniforms.fright=fright;shader.uniforms.wide=wide;shader.uniforms.room=door.room;shader.uniforms.doorWay=door.way;shader.uniforms.doorGlow=door.glow
  shader.vertexShader='attribute float ahead;varying vec3 eyeAt,eyeView;varying vec2 eyeUp;varying float eyeAhead;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   eyeAt=position;eyeAhead=ahead;eyeView=transpose(mat3(modelMatrix))*(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz);
   // A horse turns its eyes in their sockets as the head goes up and down, so
   // that the pupil stays level with the ground. Four fifths of the way here.
   eyeUp=(transpose(mat3(modelMatrix))*vec3(0.,1.,0.)).xy;eyeUp=normalize(mix(vec2(0.,1.),eyeUp/max(.2,length(eyeUp)),.8));`)
  shader.fragmentShader=`varying vec3 eyeAt,eyeView;varying vec2 eyeUp;varying float eyeAhead;uniform float fright,wide,room;uniform vec3 doorWay,doorGlow;
   float eh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}
   `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 V0=normalize(eyeView);
   vec2 q=eyeAt.xy*1000.;                                  // millimetres on the front of the globe
   // In fear the eye rolls ahead and down, and behind the iris a crescent of white comes up.
   // A horse that only worries shows it at the back corner alone.
   vec2 ball=q;q-=fright*vec2(5.2*eyeAhead,-2.4);float behind=mix(smoothstep(5.,-6.,ball.x*eyeAhead),1.,smoothstep(.40,.80,fright));
   // Look through the cornea to the iris 3.4 mm behind it.
   vec3 bent=refract(-V0,normalize(eyeAt),1./1.34);
   vec2 iq=q+bent.xy/max(.25,-bent.z)*3.4*smoothstep(19.,10.,length(q));
   float limb=length(q/vec2(17.2,14.6)),iris=length(iq/vec2(15.8,13.2)),ang=atan(iq.y,iq.x);
   // A deep brown, hardly lighter than the pupil: from three metres the eye is dark, and what one sees in it is the sky.
   // As light as a chestnut, with a hard black bar, it was the eye of a goat (until slice 18), and with twice as much red as green in it an ember in a black horse (slice 20).
   // Threads run from the pupil outwards, gathered into folds.
   float fibre=en(vec2(ang*26.,iris*3.))*.5+en(vec2(ang*61.,iris*6.))*.3+en(vec2(ang*9.,iris*9.))*.35;
   // The white is brown near the iris. It shows, if at all, in the corners.
   vec3 sclera=mix(vec3(.020,.012,.009),mix(vec3(.030,.018,.013),vec3(.105,.070,.056),smoothstep(20.5,24.5,abs(q.x))),smoothstep(1.10,1.34,limb));
   if(fright>.01){float vein=smoothstep(.60,.86,en(vec2(ang*13.+3.*en(q*.35),limb*2.6)))*.5;sclera=mix(sclera,mix(vec3(.47,.415,.375),vec3(.34,.115,.085),vein)*mix(.55,1.,smoothstep(1.12,1.45,limb)),smoothstep(1.03,1.16,limb)*smoothstep(0.,.35,fright)*.86*behind);}
   // Radial folds: ridges that catch the light and grooves between them, fine near the pupil and
   // broader outwards, and a ring where the two layers of the iris meet.
   float fold_=1.-abs(2.*en(vec2(ang*17.+1.5*en(iq*.3),iris*1.6+7.))-1.),ring_=exp(-pow((iris-.62-.05*en(vec2(ang*7.,2.)))/.07,2.));
   vec3 tint=mix(vec3(.0300,.0158,.0100),vec3(.0125,.0072,.0052),smoothstep(.45,1.0,iris))*(.58+.55*fibre+.22*fold_*fold_*fold_+.16*ring_);
   // The cornea is a lens. It throws the light from above on the lower half of the iris.
   float well=smoothstep(9.,-10.,dot(iq,eyeUp));tint*=mix(.40,.80,well*smoothstep(1.02,.66,iris)+.20*well);
   // Indoors the light comes in low through the door and falls through the brown: from two steps away one sees
   // the iris and the level bar in it. Without this the eye was a black ball with a window on it.
   tint*=mix(vec3(1.),vec3(1.40,1.34,1.28),room);
   // Horizontal pupil, with the dark granules on its upper edge and small ones below.
   vec2 pq=vec2(iq.x*eyeUp.y-iq.y*eyeUp.x,dot(iq,eyeUp))-vec2(0.,.2);
   float bump_=2.3*pow(en(vec2(pq.x*.62+3.,4.)),1.4)*smoothstep(0.,1.,pq.y)*smoothstep(8.5,3.5,abs(pq.x))+.7*en(vec2(pq.x*.9,9.))*smoothstep(0.,-1.,pq.y)*smoothstep(8.,3.,abs(pq.x));
   // An oval with full ends, and its edge is never quite even.
   vec2 half_=mix(vec2(11.4,5.0),vec2(12.4,9.6),wide);float in_=pow(pow(abs(pq.x)/half_.x,2.5)+pow(abs(pq.y)/half_.y,2.),.45);
   float pupil=(in_-1.)*half_.y-bump_-.5*(en(iq*.9)-.5);
   vec3 deep=mix(vec3(.0011,.0012,.0020),vec3(.0026,.0031,.0050),smoothstep(3.,-5.,pq.y));
   // The granules are loose, dull and brown black, before the pupil.
   deep=mix(deep,vec3(.017,.0105,.0080)*(.5+en(iq*2.2)),smoothstep(-2.5,-.4,pupil+bump_*.6)*smoothstep(.4,1.4,pq.y));
   tint=mix(tint,deep,smoothstep(1.7,-1.5,pupil));
   // Where the cornea ends it is a little milky. In the shade that ring stood in the dark like the edge of a lens
   // of glass: it is thin and grey, and nearly gone at the back corner.
   vec3 tone=mix(sclera,tint,smoothstep(1.07,.96,limb));
   tone+=vec3(.0062,.0068,.0072)*exp(-pow((limb-.985)/.045,2.))*(.35+.65*smoothstep(-2.,10.,abs(q.y)))*(.55+.75*en(vec2(ang*5.,1.)));
   // Lids and lashes shade the top of the globe.
   q=ball;float lidShade=smoothstep(13.5,-.5,q.y+.14*q.x)*smoothstep(-15.,-9.5,q.y);
   diffuseColor.rgb=tone*(.14+.86*lidShade);
   // Tears stand along the lower lid as a rounded edge and gather in the inner corner.
   float below=q.y+16.2*sqrt(max(0.,1.-pow((q.x+1.)/28.,2.)));
   float tear=smoothstep(-.3,.3,below)*smoothstep(.95+.6*en(vec2(q.x*.21,2.)),.40,below)*(.45+.55*smoothstep(.25,.7,en(vec2(q.x*.24,5.))))*smoothstep(27.,19.,abs(q.x));
  `).replace('#include <aomap_fragment>',`
   reflectedLight.indirectDiffuse*=.42+.78*lidShade;
   #ifdef USE_CLEARCOAT
    vec3 glint_=vec3(0.);
    // What is mirrored in it is broken by the lashes at the top, and along the
    // lower lid stands a line of tears that catches the light.
    float comb=en(vec2(q.x*1.7+.25*q.y,q.y*.12))*.6+en(vec2(q.x*4.3+.6*q.y,q.y*.2))*.4;
    float lash=smoothstep(3.,9.5,q.y+4.*(comb-.5));
    // A bright door or window opposite must not whiten the whole globe.
    #if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
    {
     // The globe is a small round mirror, and what one knows an eye by is the bright sky in it with
     // the land standing sharp and dark against it. The map of the surroundings is too soft for an
     // edge, so only its colours are taken, from above and from below, and the line between
     // them is drawn here: trees, a stand, somebody who stands there.
     vec3 look_=normalize(vViewPosition),R_=inverseTransformDirection(reflect(-look_,normal),viewMatrix);
     float az_=atan(R_.z,R_.x)*3.,land_=.035+.085*en(vec2(az_*1.3,1.))+.030*en(vec2(az_*5.,5.))+.012*en(vec2(az_*19.,9.));
     vec2 man_=vec2(fract(az_*.8+.3)-.5,R_.y);land_=max(land_,.20*smoothstep(.052,.040,abs(man_.x))-.05*smoothstep(.012,.04,abs(man_.x)));
     float sky_=smoothstep(-.014,.014,R_.y-land_);
     vec3 high_=textureCubeUV(envMap,envMapRotation*normalize(vec3(R_.x,max(R_.y,.04)+.08,R_.z)),.05).rgb*envMapIntensity;
     vec3 low_=textureCubeUV(envMap,envMapRotation*normalize(vec3(R_.x,min(R_.y,-.10)-.12,R_.z)),.45).rgb*envMapIntensity*mix(.10,.34,smoothstep(land_,-.30,R_.y));
     float fresnel_=.034+.34*pow(1.-saturate(dot(normal,look_)),5.);
     clearcoatSpecularIndirect=mix(low_,high_,sky_)*mix(fresnel_*.8,fresnel_*1.9,sky_);
     if(room>.5){
      float a_=atan(doorWay.z*R_.x-doorWay.x*R_.z,dot(R_.xz,doorWay.xz)),e_=asin(clamp(R_.y,-1.,1.)),soft_=max(.012,fwidth(a_)),up_=max(.012,fwidth(e_));
      // The opening, the boards of the lower door in it, the line of the trees, and somebody who stands there.
      float open_=smoothstep(.30+soft_,.30-soft_,abs(a_))*smoothstep(-.26-up_,-.26+up_,e_)*smoothstep(.50+up_,.50-up_,e_);
      float line_=.05+.05*en(vec2(a_*9.,3.))+.02*en(vec2(a_*37.,5.)),who_=smoothstep(.052,.040,length((vec2(a_+.17,e_-.115))*vec2(1.,.85)))+smoothstep(.085,.070,abs(a_+.17)+.10*max(0.,e_-.02))*smoothstep(.075,.055,e_);
      float day_=mix(.34,1.,smoothstep(line_-.02,line_+.02,e_))*(1.-.90*min(1.,who_))*(1.-.75*smoothstep(-.15,-.17,e_));
      // Farther round stands a barred window, small and dim.
      float b_=a_-1.25*sign(doorWay.x*look_.z+.01),pane_=smoothstep(.15,.13,abs(b_))*smoothstep(.10,.12,e_)*smoothstep(.40,.38,e_)*(.35+.65*smoothstep(.08,.2,abs(fract(b_*14.)-.5)));
      glint_=doorGlow*(open_*day_+.30*pane_)*(fresnel_/.026);
     }
    }
    #endif
    clearcoatSpecularIndirect*=1.6/(1.+4.5*dot(clearcoatSpecularIndirect,vec3(.3,.6,.1)))*(.20+.80*lidShade)*mix(1.,.30+.6*comb,lash)*(.55+.45*smoothstep(-13.,4.,dot(q,eyeUp)));clearcoatSpecularDirect*=.45+.55*lidShade;
    // Whatever is opposite, a flat angle must not lay a grey veil over the eye.
    {float skim_=1.-saturate(dot(normal,normalize(vViewPosition)));clearcoatSpecularIndirect*=1.-.62*smoothstep(.25,.85,skim_);}
    #if defined(USE_ENVMAP)||NUM_HEMI_LIGHTS>0
    clearcoatSpecularIndirect+=tear*irradiance*vec3(.075,.080,.088)*(.35+1.3*smoothstep(.45,.8,en(vec2(q.x*.9,7.))))*(1.+2.*room);
    #endif
    clearcoatSpecularIndirect+=room*(.60*min(glint_,vec3(1.6))*(.12+.88*lidShade)*mix(1.,.35+.5*comb,lash)+.030*tear*doorGlow);
    clearcoatSpecularDirect+=tear*reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.004))*.05;
   #endif
   `)
 }
 m.customProgramCacheKey=()=>'horse-eye-13'
 return m
}
// Where the edge of the upper lid runs, in millimetres from the middle of the globe:
// back along the opening of the lids, up, and out. Read off the body.
const margin=(a:number)=>[a,16.4*Math.sqrt(Math.max(0,1-((a+2.5)/27.8)**2)),21.6+.2*a] as const
// Lashes stand in little sheaves, long over the front half, and slope down and
// out before the eye. Each is a three-sided stalk that thins to nothing. They are planted on the lid of the pattern and
// go with it to any other, wherever that one is drawn.
function lashes({bend}:Eye,side:number){
 const fit:Eye=pattern,pos:number[]=[],nor:number[]=[],col:number[]=[],index:number[]=[],r=rand(41)
 const centre=V(fit.eye[0],fit.eye[1],Math.abs(fit.eye[2])*side),out=V(fit.gaze[0],fit.gaze[1],-fit.gaze[2]*side).normalize()
 const back=V(fit.lid[0],fit.lid[1],0);back.addScaledVector(out,-back.dot(out)).normalize()
 const up=V().crossVectors(out,back).normalize();if(up.y<0)up.negate()
 const p=V(),d=V(),u=V(),v=V(),n=V()
 const stalk=(a:number,b:number,c:number,dir:number[],reach:number,bend:number,thick:number)=>{
  const first=pos.length/3,rows=4
  for(let i=0;i<=rows;i++){
   const t=i/rows,l=reach*t,y=dir[1]*l+bend*l*l/reach
   p.copy(centre).addScaledVector(back,(a+dir[0]*l)*.001).addScaledVector(up,(b+y)*.001).addScaledVector(out,(c+dir[2]*l)*.001)
   d.copy(back).multiplyScalar(dir[0]).addScaledVector(up,dir[1]+2*bend*t).addScaledVector(out,dir[2]).normalize()
   u.crossVectors(d,back).normalize();v.crossVectors(d,u)
   for(let k=0;k<3;k++){
    const h=k*2.0944;n.copy(u).multiplyScalar(Math.cos(h)).addScaledVector(v,Math.sin(h))
    const w=thick*(1-.85*t*t);p.addScaledVector(n,w*.001);pos.push(p.x,p.y,p.z);p.addScaledVector(n,-w*.001);nor.push(n.x,n.y,n.z);col.push(1,t,1,w/.6)
    if(i<rows){const q=first+3*i+k,e=first+3*i+(k+1)%3;index.push(q,e,q+3,e,e+3,q+3)}
   }
  }
 }
 // They stand in two or three rows, leave the lid outwards, clear of the wet ball, and hang down before its upper third.
 // Sent straight down, those in the middle went into the ball and were not there.
 for(let i=0;i<190;i++){
  const a=-26+48*(i+r())/190,[x,y,z]=margin(a),sheaf=Math.sin(a*2.1+1.3*Math.sin(a*.7)),mid=Math.max(0,1-((a+4)/27)**2)
  const lean=-.012*(a+4)+.20*sheaf+.16*(r()-.5),fall=-(.62+.26*(r()-.5)+.10*(1-mid)),len=(7+10*mid**.7)*(.55+.6*r()**.8)
  stalk(x,y+1.1+.6*(r()-.5),z-.3+.7*r(),[-lean,.62*fall,.80],1.1*len,-(.34+.26*r()),.095+.06*r())
 }
 // Sparse and short under the eye.
 for(let i=0;i<26;i++){
  const a=-20+38*(i+r())/26;stalk(a,-16.6*Math.sqrt(Math.max(0,1-((a+1)/28)**2)),22.4+.18*a,[.5*(r()-.5),-.35-.3*r(),.85],3+4*r(),.1*r(),.07)
 }
 if(bend)for(let i=0;i<pos.length;i+=3){const q=bend([pos[i],pos[i+1],pos[i+2]]);pos[i]=q[0];pos[i+1]=q[1];pos[i+2]=q[2]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(index)
 return g
}
const moved=V(),aside=V()
// lash: the colour of the lashes. They are dark on most horses and slate on a grey (lashOf): white ones stood before the dark ball like a comb.
export const lashOf=(id:string)=>coatOf(id).coat[1]>.3?0x4e4842:0x1e1713
export function eyes(head:T.Object3D,skeleton:T.Skeleton,fit:Eye,low:boolean,gaze?:Gaze,lash_=0x33281f){
 const fright={value:0},wide={value:.3},door:Door={room:{value:0},way:{value:V(0,0,1)},glow:{value:new T.Color(1,1,1)}},glass=wet(fright,wide,door),hair=single(lash_),shape=globe(fit,low)
 // How much of the white shows comes from what the horse feels (reactions.ts).
 const feel=()=>{fright.value=T.MathUtils.clamp((head.parent?.userData.way as {mood?:{white?:number}}|undefined)?.mood?.white??0,fit.white??0,1)}
 return [-1,1].map(side=>{
  const own=side<0?shape.clone():shape,ball=new T.Mesh(own,glass),name=side<0?'LLid':'RLid'
  ball.position.set(fit.eye[0],fit.eye[1],Math.abs(fit.eye[2])*side)
  // +X follows the opening between the lids, +Z looks outwards.
  const z=V(fit.gaze[0],fit.gaze[1],-fit.gaze[2]*side).normalize()
  const x=V(-fit.lid[0],-fit.lid[1],0).addScaledVector(z,fit.lid[0]*z.x+fit.lid[1]*z.y).normalize(),y=V().crossVectors(z,x)
  if(y.y<0){y.negate();x.negate()}
  // Both globes have +Z outwards and +Y up, so along +X one looks ahead and the other back. The iris must know.
  own.setAttribute('ahead',new T.Float32BufferAttribute(new Float32Array(own.attributes.position.count).fill(Math.sign(x.x)||1),1))
  const rest=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  ball.quaternion.copy(rest);ball.receiveShadow=true;head.add(ball)
  const at=V(),to=V(),turned=new T.Vector2(),before=new T.Vector2(),inverse=new T.Matrix4(),back=rest.clone().invert(),q=new T.Quaternion(),e=new T.Euler()
  // How far this eye turns to see a thing: across him and up, from where it lies at rest. The eye
  // on the far side goes along with the other and stops at the corner.
  const seek=({at:thing,lens,up}:Spot,camera:T.Camera,out:T.Vector2)=>{
   at.copy(thing)
   if(lens){to.setFromMatrixPosition(camera.matrixWorld);const n=to.distanceTo(ball.getWorldPosition(moved));if(n>.25&&n<5.5)at.copy(to)}
   at.applyMatrix4(inverse).sub(ball.position);const far=at.length();if(far<1e-4)return out.set(0,0)
   at.applyQuaternion(back).multiplyScalar(1/far);const z=Math.max(.24,at.z)
   return out.set(most.across*Math.tanh(1.15*Math.atan2(at.x,z)),most.up*Math.tanh(1.1*Math.atan2(at.y,z))+up)
  }
  ball.onBeforeRender=(_r,scene,camera)=>{
   // Who stands behind him sees no eye, it lies in its socket and looks forward to the side. For the whole ride those were two calls for nothing.
   moved.setFromMatrixPosition(ball.matrixWorld);aside.setFromMatrixPosition(camera.matrixWorld).sub(moved).normalize();if(aside.dot(moved.setFromMatrixColumn(ball.matrixWorld,2).normalize())<-.3){own.drawRange.count=-1;return}
   wide.value=opened(scene);doorOf(scene,camera,ball,door);if(!gaze?.on)return
   inverse.copy(ball.parent!.matrixWorld).invert();seek(gaze.was,camera,before);seek(gaze.now,camera,turned).lerp(before,1-gaze.gone)
   q.setFromEuler(e.set(-turned.y,turned.x,0));ball.quaternion.copy(rest).multiply(q);ball.updateMatrix();ball.matrixWorld.multiplyMatrices(ball.parent!.matrixWorld,ball.matrix)
  }
  ball.onAfterRender=()=>{own.drawRange.count=Infinity}
  if(!low){
   const lash=new T.Mesh(lashes(fit,side),hair);lash.matrixAutoUpdate=false;lash.castShadow=false;unsent(lash,[fit.eye[0],fit.eye[1],Math.abs(fit.eye[2])*side],.1)
   const lid=skeleton.getBoneByName(name)!
   head.parent!.add(lash)
   return {ball,rest,follow(){feel();lash.matrix.copy(lid.matrix);lash.matrixWorldNeedsUpdate=true}}
  }
  return {ball,rest,follow:feel}
 })
}
