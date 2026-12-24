// The way between the show stables at night. Two rows of boxes under their
// eaves, lamps on wires across the way, asphalt that is still damp, and nothing
// above it. Every lamp shines on every board and stone here by arithmetic, so
// there can be as many as the way needs. The horse itself stands in the one
// real lamp that is nearest to it.
//
// The way runs along x. The near side of a horse that walks along it is at -z.
import * as T from 'three'
import {V,clip} from '../../mesh'
import {ease} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Loose} from '../loose'
import {lantern} from './hour'
import {settle} from './settle'
import type {Stage} from './stage'
import {indoors,scanned,thing} from './things'

const {PI,cos,sin,abs,round}=Math
// Metres: from lamp to lamp, how high they hang, from the middle to the boxes, from door to door.
export const lane={gap:4.6,first:.35,high:3.05,side:2.45,door:4.14,cone:.94,power:1.9}
const count=9,from=-6                                             // lamps, and the number of the first of them
export const lampAt=(k:number)=>V(lane.first+k*lane.gap,lane.high,(((k%2)+2)%2?-.16:.14))
const tint=[1,.84,.64]

const vertex=`
 varying vec3 at_,n_;varying vec2 uv_;varying vec4 trim_;
 #ifdef TRIM
  attribute vec4 color;
 #endif
 #include <common>
 #include <shadowmap_pars_vertex>
 void main(){
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  at_=(modelMatrix*vec4(position,1.)).xyz;n_=normalize(mat3(modelMatrix)*normal);uv_=uv;
  #ifdef TRIM
   trim_=color;
  #else
   trim_=vec4(.35,.45,1.,.2);
  #endif
 }`
const fragment=`
 varying vec3 at_,n_;varying vec2 uv_;varying vec4 trim_;
 uniform vec3 lamps[LAMPS],tint_,air_,dye_;uniform float power_,own_,cone_;uniform vec4 under_;uniform vec3 feet_[4];uniform sampler2D scan_,scanN_;
 #include <common>
 #include <packing>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 float h2_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float v2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2_(i),h2_(i+vec2(1,0)),f.x),mix(h2_(i+vec2(0,1)),h2_(i+vec2(1,1)),f.x),f.y);}
 float f2_(vec2 p){return .5*v2_(p)+.28*v2_(p*2.1+3.7)+.22*v2_(p*4.3+9.1);}
 void main(){
  vec3 n=normalize(n_),v=normalize(cameraPosition-at_),dye=dye_;float rough=.8,gloss=.04,shade=1.,see=length(cameraPosition-at_);
  if(!gl_FrontFacing)n=-n;
  #ifdef WOOD
   vec2 q=uv_;vec3 s=texture2D(scan_,q).rgb,m=texture2D(scanN_,q).rgb;dye=mix(vec3(dot(s,vec3(.3,.6,.1))),s,.62)*(.52+.34*trim_.g)*dye_;
   dye=mix(dye,vec3(.30,.20,.11)*dye_,smoothstep(.010,.0,trim_.r*.1)*.4*trim_.a);dye=mix(dye,vec3(.075,.066,.056),smoothstep(.42,.0,at_.y+.3*(v2_(at_.xz*3.+at_.y)-.5))*.75);
   vec3 t=normalize(cross(n,vec3(.01,1.,.02))),b=cross(n,t);n=normalize(n+(t*(m.x*2.-1.)+b*(m.y*2.-1.))*.55);rough=.62+.3*m.b;shade=mix(.35,1.,trim_.b);
  #endif
  #ifdef PAINT
   // Lacquer with a lid, scratched where it is put down and loaded.
   float w=f2_(uv_*vec2(13.,7.)),line=smoothstep(.006,.002,abs(uv_.y-.80));dye=dye_*(.8+.4*w)*(1.-.8*line);rough=.32+.25*w;gloss=.045;
  #endif
  #ifdef ROAD
   // Asphalt: grain, repairs in another black, and water that has stayed in the low places.
   vec2 q=at_.xz;float far=smoothstep(3.,11.,see),g1=v2_(q*230.),g2=v2_(q*96.+7.),g3=f2_(q*7.),low=f2_(q*vec2(.42,.80)+vec2(3.1,1.7)),wet=smoothstep(.46,.60,low+.05*(g3-.5)),edge=smoothstep(1.55,2.3,abs(q.y)+.35*(f2_(q*1.3)-.5));
   float stone=mix(smoothstep(.45,.95,.6*g1+.4*g2),.32,far);dye=mix(vec3(.040,.040,.042),vec3(.115,.110,.104),stone)*(.70+.6*g3);
   dye=mix(dye,vec3(.13,.105,.075)*(.6+.8*g3),edge*.55);
   // Straw that somebody carried out.
   float a=floor(v2_(q*2.3)*6.)*.9;vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*q;float st=step(.955,h2_(floor(r*vec2(9.,130.))))*smoothstep(.30,.75,f2_(q*1.1+4.)*.75+edge*.5)*(1.-.5*far);dye=mix(dye,vec3(.34,.25,.115),st*.75);
   dye*=mix(1.,.42,wet);rough=mix(mix(.46,.34,smoothstep(.36,.56,low)),.13,wet*wet*(1.-.6*st));gloss=mix(.035,.028,wet);
   vec2 e=vec2(.010,0.);vec2 bump=vec2(v2_((q+e)*96.+7.)-g2,v2_((q+e.yx)*96.+7.)-g2)*(1.-far);n=normalize(vec3(-bump.x*.55*(1.-wet)-.010*sin(q.x*31.+g3*9.)*wet,1.,-bump.y*.55*(1.-wet)-.008*sin(q.y*27.+g3*7.)*wet));
  #endif
  float mask=getShadowMask();vec3 sum=vec3(0.),spec=vec3(0.);
  for(int i=0;i<LAMPS;i++){
   vec3 d=lamps[i]-at_;float r2=dot(d,d);vec3 l=d/sqrt(r2);float e=power_*smoothstep(cone_,1.,l.y)/r2;
   // What the shade lets out to the side is the light that hits the eaves and the wire.
   e+=power_*.034*smoothstep(-.10,.30,l.y)/r2;float nl=dot(n,l);
   if(own_==float(i))e*=mask;
   if(nl>0.){
    sum+=e*nl;vec3 h=normalize(l+v);float nh=dot(n,h),a2=pow(rough,4.),k=nh*nh*(a2-1.)+1.,D=a2/(PI*k*k),F=gloss+(1.-gloss)*pow(1.-max(dot(v,h),0.),5.),nv=max(dot(n,v),.02),kk=rough*rough*.5,G=1./((nl*(1.-kk)+kk)*(nv*(1.-kk)+kk)*4.);
    float g_=e*nl*D*F*G;spec+=vec3(g_/(1.+g_*6.5));
   }
   #ifdef ROAD
    // The lamp itself stands in the water, drawn out towards you.
    vec3 r=reflect(-v,n);float hit=dot(normalize(r*vec3(1.,.45,1.)),normalize(l*vec3(1.,.45,1.)));spec+=vec3(power_*.030*wet*(gloss+(1.-gloss)*pow(1.-max(dot(n,v),0.),5.))*smoothstep(.9975,.99995,hit));
   #endif
  }
  #ifdef ROAD
   vec2 q_=mat2(under_.z,under_.w,-under_.w,under_.z)*(at_.xz-under_.xy);float foot=0.,belly=exp(-dot(q_*vec2(.80,1.75),q_*vec2(.80,1.75)));
   for(int i=0;i<4;i++){vec2 d=(at_.xz-feet_[i].xy)*10.;foot=max(foot,exp(-dot(d,d))*feet_[i].z);}
   shade*=(1.-.42*belly)*(1.-.66*foot);spec*=1.-.8*foot;
  #endif
  vec3 c=(dye/PI*(sum*tint_+air_)+spec*tint_)*shade;
  // Damp air between the lamp and the lens.
  float mist=1.-exp(-see*.020);c=mix(c,tint_*.0085*(.6+.4*v2_(at_.xz*.4)),mist);
  gl_FragColor=vec4(c,1.);
 }`
export type Showlane=ReturnType<typeof showlane>
export function showlane(set:Stage,o:{other?:Horse,few?:boolean}){
 const root=new T.Group(),made:{dispose():void}[]=[];root.name='Show lane';root.visible=false;set.world.add(root)
 const lamps=Array.from({length:count},(_,i)=>lampAt(from+i)),shared={lamps:{value:lamps},tint_:{value:V(...tint as [number,number,number])},air_:{value:V(.020,.023,.036)},power_:{value:60},own_:{value:-1},cone_:{value:cos(lane.cone)},under_:{value:new T.Vector4(99,99,1,0)},feet_:{value:[0,1,2,3].map(()=>V(99,99,0))}}
 const stuff=(kind:'WOOD'|'ROAD'|'PAINT',dye:[number,number,number],trim=false)=>{
  const m=new T.ShaderMaterial({lights:true,uniforms:{...T.UniformsUtils.merge([T.UniformsLib.lights]),...shared,dye_:{value:V(...dye)},scan_:{value:scanned('boards')},scanN_:{value:scanned('boards-n')}},vertexShader:vertex,fragmentShader:fragment,defines:{LAMPS:count,[kind]:'',...(trim?{TRIM:''}:{})}})
  m.name='lane-'+kind;made.push(m);return m
 }
 const wood=stuff('WOOD',[.92,.86,.80],true),iron=stuff('PAINT',[.020,.020,.021]),plank=stuff('WOOD',[.70,.64,.58]),road=stuff('ROAD',[1,1,1]),navy=stuff('PAINT',[.011,.017,.032]),green=stuff('PAINT',[.008,.034,.022]),pale=stuff('PAINT',[.17,.165,.155])
 const put=(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,turn=0,to:T.Object3D=root)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.y=turn;q.receiveShadow=true;to.add(q);return q},own=<G extends T.BufferGeometry>(g:G)=>{made.push(g);return g}
 // --- The ground ---
 put(own(new T.PlaneGeometry(46,9,1,1).rotateX(-PI/2)),road,-6,0,0)
 // --- Two rows of boxes. Near the horse they are the doors of the yard, farther back boards with a dark upper half. ---
 const front=thing('front'),door=thing('door'),rows=o.few?[-1,1]:[-3,1],first=-7
 const parts=[...front.children,...door.children] as T.Mesh[]
 const low=own(new T.BoxGeometry(lane.door,1.22,.05)),post=own(new T.BoxGeometry(.13,2.5,.10)),beam=own(new T.BoxGeometry(lane.door,.16,.07)),bar=own(new T.CylinderGeometry(.011,.011,1.2,5)),night=new T.MeshBasicMaterial({color:new T.Color(.0016,.0014,.0013)}),dark=own(new T.PlaneGeometry(lane.door*13,2.5));made.push(night)
 for(const m of [low,beam]){const u=m.attributes.uv,p=m.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.48,p.getY(i)*.48)}
 for(const side of [-1,1]){
  const z=side*lane.side,turn=side<0?0:PI
  for(let k=first;k<=3;k++){
   const x=(k+(side<0?.18:.62))*lane.door
   if(k>=rows[0]&&k<=rows[1]){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=turn;root.add(g);for(const p of parts){const q=new T.Mesh(p.geometry,/wood/.test(p.name)?wood:iron);q.receiveShadow=true;g.add(q)}}
   else{put(low,plank,x,.61,z);put(beam,plank,x,2.42,z);for(const d of [-.5,-.16,.16])put(post,plank,x+d*lane.door,1.25,z-side*.03);if(!o.few&&k>=-5)for(let n=0;n<24;n++)if(abs(n-11.5)>4)put(bar,iron,x+(n-11.5)*.165,1.82,z)}
  }
  // The dark inside, and the eaves that keep the rain off whoever stands at a door.
  put(dark,night,-6,1.25,z+side*2.2,turn)
  const roof=put(own(boarded(lane.door*13,1.42)),plank,-6,2.66,z-side*.44);roof.rotation.x=side*.20
  put(own(new T.BoxGeometry(lane.door*13,.13,.03)),pale,-6,2.50,z-side*1.13)
 }
 // At the end of the way stands the next row, across it.
 put(own(new T.BoxGeometry(.05,1.25,10)),plank,-30,.62,0);put(own(new T.BoxGeometry(.05,.3,10)),plank,-30,2.4,0);for(let z=-4;z<=4;z+=1.33)put(post,plank,-29.95,1.25,z,PI/2)
 // --- What stands in front of the doors at a show ---
 const trunk=own(new T.BoxGeometry(1.02,.60,.54)),rim=own(new T.BoxGeometry(1.05,.035,.57)),bench=thing('bench'),bucket=thing('bucket')
 for(const [x,side,m] of [[-5.6,-1,navy],[-1.55,1,green],[2.55,-1,navy],[-10,1,navy],[6.7,1,green]] as const){put(trunk,m,x,.31,side*(lane.side-.36));put(rim,m,x,.625,side*(lane.side-.36))}
 for(const [x,z] of [[-3.4,-(lane.side-.25)],[3.75,-(lane.side-.25)],[-.45,lane.side-.27]] as const)for(const p of bucket.children as T.Mesh[])put(p.geometry,iron,x,0,z,x)
 void bench
 // --- Lamps on their wires, and the damp air that they light ---
 const hung=lamps.map(p=>{const q=lantern();q.root.position.copy(p);q.root.children[1].visible=false;q.root.traverse(m=>{m.castShadow=false});root.add(q.root);q.burn(.8)
  const a=V(p.x,2.74,-lane.side+1.0),b=V(p.x,2.74,lane.side-1.0),c=p.clone().add(V(0,.16,0)),wire=new T.CatmullRomCurve3([a.setY(3.42),c.clone().lerp(a,.5).add(V(0,-.05,0)),c,c.clone().lerp(b.setY(3.42),.5).add(V(0,-.05,0)),b]);put(own(new T.TubeGeometry(wire,24,.006,5)),iron,0,0,0)
  return q})
 const haze=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint_:shared.tint_},
  vertexShader:'varying vec3 n_,v_;varying float h_;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n_=normalize(normalMatrix*normal);v_=-p.xyz;h_=uv.y;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 n_,v_;varying float h_;uniform vec3 tint_;void main(){float f=abs(dot(normalize(n_),normalize(v_)));gl_FragColor=vec4(tint_*.050*pow(f,3.6)*pow(h_,2.8)*smoothstep(.3,1.6,length(v_)),1.);}'});made.push(haze)
 const cone=own(new T.ConeGeometry(2.35,2.6,40,12,true).translate(0,-1.3,0)),veils=lamps.map(p=>{const m=new T.Mesh(cone,haze);m.position.copy(p).setY(p.y+.02);m.renderOrder=4;root.add(m);return m})
 // --- Somebody is awake ---
 const seat={x:(-3+.62)*lane.door,z:lane.side},plane={value:new T.Vector4(0,0,1,seat.z)},beside={value:new T.Vector4(1,0,0,seat.x)};let other:Loose|undefined
 const calm=settle(6,9)
 if(o.other&&!o.few){other=set.beside(o.other,{seed:41,lively:.4});indoors(other.root,plane,beside)}
 return {
  root,shared,hung,
  show(on:boolean){root.visible=on;if(other)other.root.visible=on},
  // The number of the lamp nearest to a place on the way, and how much of its light is left there.
  near(x:number){const k=round((x-lane.first)/lane.gap),d=abs(x-lampAt(k).x)/(lane.gap/2);return {k,at:lampAt(k),left:1-ease((d-.72)/.28)}},
  shines(k:number,power:number){shared.own_.value=k-from;shared.power_.value=power},
  // It watches you go by.
  step(t:number,dt:number,you:T.Vector3){if(other)other.pose(t+3,calm(dt,{place:V(seat.x+.02,0,seat.z+.98),heading:PI/2,look:you,heed:.62,level:.12,reach:V(seat.x+.06+.03*sin(t*.6),1.55+.02*sin(t*.8),seat.z-.86),near:.86,hark:[you,you],still:1,chew:t%5<2?.4:0}))},
  // Four feet and a belly on wet ground.
  ground(h:Loose,m:T.Matrix4){const e=m.elements;shared.under_.value.set(e[12],e[14],e[0],-e[2]);h.feet.forEach((f,i)=>{const p=V().setFromMatrixPosition(f.matrix).applyMatrix4(m);shared.feet_.value[i].set(p.x,p.z,Math.exp(-Math.max(0,p.y)*22))})},
  dispose(){if(other)set.remove(other);set.world.remove(root);for(const q of hung)q.dispose();for(const m of made)m.dispose();void veils;void clip}
 }
}
// Boards side by side along x, as one sees them from below.
function boarded(long:number,wide:number){
 const g=new T.BoxGeometry(long,.035,wide),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getZ(i)*.48,p.getX(i)*.48);return g
}
