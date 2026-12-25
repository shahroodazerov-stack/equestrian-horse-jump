// The ring of standing stones on the moor: slabs of grey gneiss as tall as two riders, set up on edge five thousand
// years ago, each split from the hill in a shape of its own. The way leads in between two of them and out between two
// others. The place is laid out in metres along the course and to its side, like everything beside the way.
import * as T from 'three'
import {noise,smooth,type Relief} from '../wild-relief'
import {noiseShader,wildSheets} from '../wild-ground'
import {wake} from '../wake'
import {breath} from './wind'
import {rand} from '../mesh'
import {wayOf} from './progress'
import {clearOf} from './rooms'

export type Ring={m:number,off:number,r:number}
// Where a ring stands: metre of its middle, how far the middle lies beside the way, its radius.
export const rings:Partial<Record<string,Ring>>={heather:{m:137,off:1.1,r:15.4}}
export type Slab={x:number,v:number,y:number,turn:number,h:number,wide:number,thick:number,lean:readonly [number,number],seed:number,down?:boolean}
const plans=new WeakMap<Relief,Slab[]>()
// Height, width, thickness and place of each: angle round the ring from straight ahead (degrees), and a little in or out.
const ring:readonly (readonly [angle:number,out:number,h:number,wide:number,thick:number,down?:1])[]=[
 [25,.2,4.35,1.30,.50],[50,-.5,3.15,1.55,.44],[77,.4,3.75,1.05,.56],[104,-.3,2.70,1.70,.40],[131,.6,3.35,.95,.50],[156,0,4.05,1.45,.46],
 [-24,.1,3.70,1.62,.48],[-49,.6,4.55,1.12,.52],[-73,-.4,2.95,1.38,.42],[-98,.5,3.55,.90,.58],[-122,.9,2.95,1.35,.46,1],[-134,0,3.10,1.48,.44],[-156,.2,4.75,1.18,.54]]
// The tallest of all stands by itself inside the ring, and three more lead up to it from the south.
const alone:readonly (readonly [m:number,off:number,h:number,wide:number,thick:number,down?:1])[]=[[4.2,-6.7,5.35,1.55,.50],[-22.5,-6.6,2.55,1.15,.42],[-23.2,6.9,2.95,.95,.48],[21.5,8.6,2.35,1.30,.40],[8.4,9.6,2.6,1.2,.42,1]]
export function slabs(r:Relief):readonly Slab[]{
 const made=plans.get(r);if(made)return made
 const o=rings[r.c.land??''],out:Slab[]=[];plans.set(r,out);if(!o)return out
 const way=wayOf(r),clear=clearOf(r),p:[number,number,number]=[0,0,0],q=rand(1903);way.point(o.m,o.off,p);const [cx,cv,t]=p
 const put=(x:number,v:number,turn:number,h:number,wide:number,thick:number,down?:number)=>{
  // A stone never leans towards him, and its whole width stays out of his way.
  const half=down?h*.55:wide*.5;for(let i=0;i<30&&clear(x,v)<4.75+half*(down?.9:.8);i++){const a=Math.atan2(v-cv,x-cx),l=Math.hypot(x-cx,v-cv);void l;x+=.12*Math.cos(a);v+=.12*Math.sin(a)}
  const y=Math.min(...[-1,0,1].map(e=>r.height(x+e*half*Math.cos(turn),v+e*half*Math.sin(turn)))),away=clear(x+.8*Math.sin(turn),v-.8*Math.cos(turn))>clear(x-.8*Math.sin(turn),v+.8*Math.cos(turn))?1:-1
  out.push({x,v,y,turn,h,wide,thick,lean:[(q()-.5)*.11,away*(.015+.10*q()*q())],seed:out.length*7.31+3.7,down:!!down})}
 for(const [deg,e,h,wide,thick,down] of ring){const a=t-deg*Math.PI/180,l=o.r+e;put(cx+l*Math.cos(a),cv+l*Math.sin(a),a+Math.PI/2+(q()-.5)*.35,h,wide,thick,down)}
 for(const [m,off,h,wide,thick,down] of alone){way.point(o.m+m,off,p);put(p[0],p[1],p[2]+(down?.6:Math.PI/2)+(q()-.5)*.5,h,wide,thick,down)}
 return out
}
// Whoever plants or grazes here keeps out of it.
export const ringKeep=(r:Relief)=>{const o=rings[r.c.land??''];if(!o)return [];const p:[number,number,number]=[0,0,0],way=wayOf(r);return [[0,o.r+7],[-24,9],[23,9]].map(([m,w])=>{way.point(o.m+m,o.off,p);return {x:p[0],v:p[1],r:w}})}
// The highest point of a slab, for the ravens. As in `carve`.
const topOf=(s:Slab)=>{const q=rand(Math.round(s.seed*100)),slope=(q()-.5)*.46,cut=q()<.55?.10+.22*q():0,at=(q()-.5)*.5,hand=q()<.5?-1:1;return (u:number)=>1-Math.abs(slope)*(.5+Math.sign(slope)*u)-cut*smooth(at-.16,at+.16,u*2*hand)+.05*(noise(u*5+s.seed,2.2)-.5)}
export function perchesOn(r:Relief,many:number){
 const l=slabs(r).filter(s=>!s.down).sort((a,b)=>b.h-a.h).slice(0,many);return l.map((s,i)=>{const top=topOf(s);let u=0;for(let k=-.36;k<=.36;k+=.04)if(top(k)>top(u))u=k;const X=u*s.wide+s.lean[0]*s.h,Z=s.lean[1]*s.h;void i;return {x:s.x+X*Math.cos(s.turn)+Z*Math.sin(s.turn),v:s.v+X*Math.sin(s.turn)-Z*Math.cos(s.turn),y:s.y+s.h*top(u)+.05}})
}
// One slab: rings of corners from the ground up, a sharp back along the top. Its two broad faces are the planes along
// which the gneiss splits, so they are flat with flakes missing; the narrow sides show the layers.
function carve(s:Slab,low:boolean,out:{p:number[],own:number[],axis:number[],idx:number[]}){
 const small=s.h<1.6||s.wide<.45||s.thick<.33,n=low?(small?8:14):small?18:34,m=low?(small?5:12):small?12:38,top=topOf(s),q=rand(Math.round(s.seed*100)+5),o=s.seed,base=out.p.length/3,taper=.05+.28*q(),belly=.10+.22*q(),bow=(q()-.5)*.16,cs=Math.cos(s.turn),sn=Math.sin(s.turn),deep=.55
 const total=m+4,flat=s.down
 for(let j=0;j<total;j++){
  const u=Math.min(1,j/(m-1)),cap=Math.max(0,j-(m-1))/4,H=u*(s.h+deep)-deep,e=Math.max(0,H/s.h)
  const wl=(1+belly*Math.sin(Math.PI*Math.min(1,e*.8+.12))-taper*e)*(1+.34*(noise(e*3.1+o,1.7)-.5)+.12*(noise(e*11+o,4.1)-.5)),wr=(1+belly*Math.sin(Math.PI*Math.min(1,e*.7+.22))-taper*e*.7)*(1+.38*(noise(e*2.7+o,8.3)-.5)+.12*(noise(e*10+o,6.6)-.5)),tz=(1.08-.34*e)*(1+.30*(noise(e*2.4+o,3.3)-.5))
  for(let i=0;i<n;i++){
   const a=i/n*2*Math.PI,c=Math.cos(a),d=Math.sin(a),k=1-cap*cap,X0=Math.sign(c)*Math.abs(c)**.62*(1-.10*cap),Z0=Math.sign(d)*Math.abs(d)**.80
   let X=s.wide/2*(X0>0?wr:wl)*X0,Z=s.thick/2*tz*Z0*Math.sqrt(Math.max(0,k))+bow*s.thick*(e-.4)*2
   const share=X/s.wide,Y=H<0?H:e*s.h*top(share)+cap*s.thick*.16
   // Flakes have come off the broad faces, and frost has opened the layers at the sides.
   const f=Z0>0?1:-1,face=smooth(.35,.75,Math.abs(Z0)),flake=smooth(.50,.545,noise(X*1.15+o+f*3,Y*.62+o))*.085+smooth(.60,.63,noise(X*2.6+o*1.3,Y*1.35+f*5))*.045,layer=(1-face)*.05*(noise(Z*21+o,Y*.7)-.5)*2
   Z-=f*face*flake*(.5+s.thick)*(1-cap);X+=Math.sign(X0||1)*(layer+.11*(noise(Y*2.3+o,Z*3+(X0>0?1:9))-.5)*(1-face*.6));Z+=.05*(noise(X*3.1+o,Y*2.2+f)-.5)
   out.own.push(X,Y,Z,o)
   // Lean, then the turn. One that has fallen lies on its broad face and has sunk in.
   let x=X+s.lean[0]*Y,y=Y,z=Z+s.lean[1]*Y;if(flat){x=X;y=Z+s.thick*.22+.03*Y;z=Y-s.h*.5}
   out.p.push(s.x+x*cs+z*sn,s.y+y,-(s.v+x*sn-z*cs));out.axis.push(cs,-sn)
   if(j){const b=base+j*n+i,c1=base+j*n+(i+1)%n;out.idx.push(b-n,b,c1-n,c1-n,b,c1)}
  }
 }
}
export const standing=(root:T.Object3D,r:Relief,low:boolean)=>rocks(root,slabs(r),low,'Standing stones')
// Slabs of any size as one body: `down` lie on their broad face with `y` at the underside.
export function rocks(root:T.Object3D,list:readonly Slab[],low:boolean,name:string){
 if(!list.length)return
 const o={p:[] as number[],own:[] as number[],axis:[] as number[],idx:[] as number[]};for(const s of list)carve(s,low,o)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('own',new T.Float32BufferAttribute(o.own,4));g.setAttribute('axis',new T.Float32BufferAttribute(o.axis,2));g.setIndex(o.idx);g.computeVertexNormals()
 {const a=g.getAttribute('normal'),P=g.getAttribute('position'),s=list[0];let sum=0;for(let i=0;i<34;i++)sum+=a.getX(i+340)*(P.getX(i+340)-s.x)+a.getZ(i+340)*(P.getZ(i+340)+s.v);if(sum<0){for(let i=0;i<o.idx.length;i+=3){const t=o.idx[i];o.idx[i]=o.idx[i+1];o.idx[i+1]=t}g.setIndex(o.idx);g.computeVertexNormals()}}
 g.computeBoundingSphere();const e=new T.Mesh(g,gneiss());e.name=name;e.castShadow=e.receiveShadow=true;e.userData.far=low?320:620;root.add(e)
}
// Grey gneiss: dark and pale layers that were folded while the rock was soft, a scan for its broken skin, and all that has
// settled on it since: crusts of lichen in rounds, grey-green beards on the weather side, moss at the foot and in the clefts.
let made:T.Material|undefined
export function gneiss(){
 if(made)return made
 const [sheet,slopes]=wildSheets()??[null,null],m=new T.MeshStandardMaterial({roughness:.9,name:'Gneiss'});made=m
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{sheet:{value:sheet},slopes:{value:slopes}})
  s.vertexShader='#ifndef USE_BATCHING\nattribute vec4 own;attribute vec2 axis;\n#endif\nvarying vec4 own_;varying vec2 axis_;varying vec3 up3;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_BATCHING
   // A boulder of a batch (erratics.ts): its place in the stone comes from its own matrix.
   {vec3 big_=vec3(length(batchingMatrix[0].xyz),length(batchingMatrix[1].xyz),length(batchingMatrix[2].xyz));own_=vec4(position*big_,3.+90.*fract(batchingMatrix[3].x*.137+batchingMatrix[3].z*.071));axis_=normalize(batchingMatrix[0].xz);up3=normalize(mat3(batchingMatrix)*(normal/(big_*big_)));}
   #else
   own_=own;axis_=axis;up3=normal;
   #endif`)
  s.fragmentShader=`varying vec4 own_;varying vec2 axis_;varying vec3 up3;uniform highp sampler2DArray sheet,slopes;${noiseShader}
   vec3 lean_;float open_;
   vec4 tri_(sampler2DArray s,vec3 p,vec3 w,float l,vec3 dx,vec3 dy){return textureGrad(s,vec3(p.zy,l),dx.zy,dy.zy)*w.x+textureGrad(s,vec3(p.xz,l),dx.xz,dy.xz)*w.y+textureGrad(s,vec3(p.xy,l),dx.xy,dy.xy)*w.z;}
   // Rounds of lichen: how deep inside one a point lies, 0 to 1, and a number of its own.
   vec2 rounds(vec2 q,float share){q+=.55*(vec2(noise(q*.9+5.),noise(q*.9+27.))-.5);vec2 i=floor(q),b=vec2(0.);for(int k=0;k<4;k++){vec2 c=i+vec2(k&1,k>>1)-step(fract(q),vec2(.5))*1.;float a=h2(c),e=h2(c+17.);if(a>share)continue;vec2 o=c+.5+.80*(vec2(e,h2(c+41.))-.5)-q;float z=h2(c+71.),r=.10+.42*z*z,d=1.-length(o*vec2(1.,.8+.5*a))/r;d+=.75*(noise(q*5.+c*3.)-.5)+.40*(noise(q*17.)-.5);if(d>b.x)b=vec2(d,e);}return b;}
`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 N=normalize(up3),nl=vec3(N.x*axis_.x+N.z*axis_.y,N.y,N.x*axis_.y-N.z*axis_.x),w=pow(abs(nl),vec3(4.));w/=w.x+w.y+w.z;float seed=own_.w;vec3 p=own_.xyz+vec3(seed*3.1,seed*1.7,seed*.9),dx=dFdx(own_.xyz),dy=dFdy(own_.xyz);float near_=smoothstep(26.,5.,length(vViewPosition));
    float a=1./2.7,b=1./.95;vec4 big=tri_(sheet,p*a,w,10.,dx*a,dy*a),fine=tri_(sheet,p.zyx*b+.37,w.zyx,10.,dx.zyx*b,dy.zyx*b);vec3 n1=tri_(slopes,p*a,w,10.,dx*a,dy*a).xyz,n2=tri_(slopes,p.zyx*b+.37,w.zyx,10.,dx.zyx*b,dy.zyx*b).xyz;float l=dot(big.rgb,vec3(.3,.6,.1))/.40,l2=dot(fine.rgb,vec3(.3,.6,.1))/.40;
    vec2 f=w.x>w.z?p.zy:p.xy;
    // The layers stand on edge as the stone does, and wander.
    float fold=1.5*noise(f*vec2(.55,.34)+seed)+.42*noise(f*vec2(1.9,1.1)+3.),lay=(f.x*.95+f.y*.34)*2.1+fold*4.6+nl.z*.6+.35*noise(f*4.3),b1=noise(vec2(lay,seed+f.y*.23)),b2=noise(vec2(lay*3.1+f.y*.9,seed+9.+f.y*.41)),b3=noise(vec2(lay*8.3+f.y*2.,f.y*1.9+seed));
    float pale=clamp(.50+1.15*(b1-.5)+.62*(b2-.5)+.34*(b3-.5),0.,1.);vec3 c=mix(vec3(.082,.084,.088),vec3(.345,.338,.318),smoothstep(.10,.92,pale));c=mix(c,vec3(.40,.335,.285),.32*smoothstep(.62,.80,noise(vec2(lay*.8+31.,f.y*.4))));
    c=mix(c,vec3(.56,.55,.52),.75*smoothstep(.915,.96,1.-abs(2.*noise(vec2(lay*.42+60.,seed+f.y*.15))-1.))*smoothstep(.35,.6,b2));
    float salt=noise(f*74.)-.5;c*=(.52+.52*l*mix(1.,l2,.6))*(1.+.34*salt*near_);
    // Rain has bleached the upper edges, and it runs down in dark threads.
    float run=noise(vec2(f.x*3.1+.8*noise(f*1.3+seed),f.y*.40+seed))*.55+noise(vec2(f.x*9.7+1.3*noise(f*2.2),f.y*.9))*.45;c*=1.-.34*smoothstep(.56,.82,run)*smoothstep(.1,1.2,own_.y);
    float weather=.55*nl.z+.30*nl.y+.9*(noise(f*.75+seed*2.)-.5)+.5*(noise(f*3.1+7.)-.5);
    // Grey-green leaves of lichen in a felt, thick on the side from which the rain comes.
    float felt=smoothstep(.10,.52,weather+.30*(l2-.8)),tuft=noise(f*26.)*.6+noise(f*61.)*.4;c=mix(c,mix(vec3(.155,.178,.128),vec3(.37,.40,.315),tuft),felt*.66);
    float set_=noise(f*.9+seed*1.7)*.65+noise(f*2.7+seed)*.35;vec2 g_=mat2(.84,.54,-.54,.84)*f;vec2 r1=rounds(f*2.0+seed,.62),r2=rounds(g_*6.3+seed+9.,.46),r3=rounds(g_*5.2+seed+31.,.55);r1.x*=smoothstep(.40,.58,set_);r2.x*=smoothstep(.36,.52,noise(f*1.6+seed+40.));
    float crust=smoothstep(.02,.12,r1.x),rim=smoothstep(.02,.10,r1.x)*smoothstep(.34,.12,r1.x);vec3 white=mix(vec3(.43,.44,.41),vec3(.55,.56,.52),r1.y)*(.72+.45*tuft);c=mix(c,mix(white,vec3(.30,.33,.27),rim*.5),crust*.62);
    c=mix(c,vec3(.050,.050,.048),smoothstep(.0,.10,r2.x)*step(r2.y,.36)*.72);c=mix(c,vec3(.36,.395,.28)*(.7+.5*tuft),smoothstep(.0,.10,r2.x)*step(.58,r2.y)*.72);
    float gold=smoothstep(.0,.30,r3.x)*smoothstep(.62,.74,noise(f*1.15+seed*2.3+71.))*smoothstep(1.2,2.6,own_.y);c=mix(c,vec3(.36,.205,.055)*(.55+.7*tuft),gold*.60);
    float foot=own_.y+.55*(noise(f*2.1+seed)-.5)+.22*(noise(f*8.)-.5),moss=max(smoothstep(.62,.05,foot),smoothstep(.45,.80,nl.y+.5*(noise(f*3.7)-.5))*.8)*smoothstep(.25,.6,noise(f*5.3+2.)+.25);
    c=mix(c,vec3(.040,.060,.012)*(.5+1.5*tuft),moss*.92);c*=mix(.50,1.,smoothstep(-.05,.50,own_.y+.12*(noise(f*6.)-.5)));
    diffuseColor.rgb=c;vec3 t1=n1*2.-1.,t2=n2*2.-1.;vec3 k=(vec3(0.,t1.y,t1.x)*w.x+vec3(t1.x,0.,-t1.y)*w.y+vec3(t1.x,t1.y,0.)*w.z)*.95+(vec3(t2.x,t2.y,0.)*w.x+vec3(t2.y,0.,t2.x)*w.y+vec3(0.,t2.y,t2.x)*w.z)*.75*smoothstep(40.,8.,length(vViewPosition));k*=1.-.55*max(moss,crust*.6);
    lean_=vec3(k.x*axis_.x+k.z*axis_.y,k.y,k.x*axis_.y-k.z*axis_.x);open_=n1.z*mix(1.,n2.z,.7)*mix(.42,1.,smoothstep(-.1,.9,own_.y));}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*.5;reflectedLight.directDiffuse*=mix(1.,open_,.30);')}
 m.customProgramCacheKey=()=>'gneiss';return m
}
// Mist that lies in the ring to the height of a horse's knees and higher, in sheets that drift. He tears a lane into it.
export function lowMist(root:T.Object3D,r:Relief,fog:T.Color,sun:T.Vector3,key:T.Vector3,clock:T.IUniform,low:boolean){
 const o=rings[r.c.land??''];if(!o)return
 const way=wayOf(r),p:[number,number,number]=[0,0,0],q=rand(77123),n=low?30:112,at:number[]=[]
 for(let i=0;i<n;i++){const a=q()*6.283,l=(o.r+9)*Math.sqrt(q());way.point(o.m+l*Math.cos(a)*1.25,o.off+l*Math.sin(a),p);const w=4.5+6*q(),h=.85+1.75*q()*q();at.push(p[0],r.height(p[0],p[1])-.12,-p[1],w,h,q(),(.23+.33*q())*(1-.45*l/(o.r+9)),0)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,1,3,2]);const data=new T.InstancedInterleavedBuffer(new Float32Array(at),8);g.setAttribute('spot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('kind',new T.InterleavedBufferAttribute(data,4,4));g.instanceCount=n
 way.point(o.m,o.off,p);g.boundingSphere=new T.Sphere(new T.Vector3(p[0],r.height(p[0],p[1]),-p[1]),o.r+18)
 const m=new T.ShaderMaterial({name:'Mist in the ring',transparent:true,depthWrite:false,uniforms:{clock,breath,wake,sun:{value:sun},key:{value:key},air:{value:fog}},
  vertexShader:`attribute vec4 spot,kind;uniform vec4 wake[6];varying vec2 p_,m_;varying float own,dens,glow;varying vec3 at3;uniform vec3 sun;uniform float clock;uniform vec4 breath;
  void main(){float turn=mod(clock*.22+kind.y*26.,26.)/26.;vec3 at=spot.xyz;at.xz+=breath.xy*(turn-.5)*9.;float life=1.-abs(2.*turn-1.);
   vec3 e=cameraPosition-at;float d=length(e.xz);vec3 side=normalize(vec3(e.z,0.,-e.x)),w=at+side*position.x*spot.w+vec3(0.,position.y*kind.x,0.);at3=w;
   p_=vec2(position.x+.5,position.y);m_=vec2(position.x*spot.w,position.y*kind.x);own=kind.y;dens=kind.z*smoothstep(0.,.4,life)*smoothstep(2.2,9.,d)*smoothstep(260.,120.,d);
   glow=pow(max(0.,dot(normalize(w-cameraPosition),sun)),4.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_,m_;varying float own,dens,glow;varying vec3 at3;uniform float clock;uniform vec3 key,air;uniform vec4 wake[6];${noiseShader}
   void main(){
    // Where he has just been the sheet is torn open, and its edges curl back.
    float torn=0.;vec2 push=vec2(0.);for(int i=0;i<6;i++){vec4 w=wake[i];if(w.z<.002)continue;vec2 d=at3.xz-w.xy;float l=length(d),k=smoothstep(3.4,.7,l)*exp(-w.w*.8)*min(1.,w.z*exp(1.5*w.w));torn=max(torn,k);push+=d/max(l,.3)*k;}
    vec2 q=m_*vec2(.24,.50)+own*47.+vec2(clock*.03,-clock*.045)-push*.35;q+=.6*(vec2(noise(q*1.7+3.),noise(q*1.7+19.))-.5);
    float n=noise(q)*.52+noise(q*2.3+9.)*.30+noise(q*5.1)*.18,x=abs(p_.x*2.-1.),need=.12+.66*pow(p_.y,.9)+.46*x*x,a=smoothstep(need-.14,need+.46,n)*smoothstep(0.,.55,m_.y)*(1.-smoothstep(.60,1.,x))*(1.-smoothstep(.66,1.,p_.y))*dens*(1.-.94*torn);
    if(a<.004)discard;gl_FragColor=vec4(air*1.04+key*glow*.12,a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const e=new T.Mesh(g,m);e.name='Mist in the ring';e.renderOrder=6;e.userData.horizon=true;e.userData.far=240;root.add(e)
}
