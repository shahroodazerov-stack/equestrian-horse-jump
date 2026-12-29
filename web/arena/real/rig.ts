// What hangs in the roof of a hall during a show, and the light that comes from it.
//
//   truss(b,steel,[-30,17,0],[30,17,0],.6)                      a box truss, any way through the air
//   lit(s.sc,[{at,aim,size:.5,colour:[1,.04,.02],halo:3.2}])    lamps that one sees burning, all of them in two draws
//   return {show:{lamps,ground:3.2,key:{from:[-6,24,4],power:1.1},...}}   what they do to the place: web/venue/light.ts
//
// A lamp that is seen and a lamp that gives light are two lists on purpose. Sixty floods over a ring give an even
// white that nobody can tell from thirty, and a follow spot at the far end is only a point that dazzles.
import * as T from 'three'
import type {LampOf} from '../../engine/render/lamps'
import {paint} from '../surfaces'
import type {Body,P3} from '../body'
import {along} from '../body'

const {sin,cos,hypot,max,round,ceil}=Math
// The light of a hall in a show. The sand is white and everything else lives from what is left.
export type Show={
 lamps:LampOf[]
 // The part of the place where the lamps are told apart. Without it the ring and the first rows.
 room?:readonly [P3,P3]
 // The light on the sand as a mean, and half the width and length of the part that counts for it.
 ground:number,ring?:readonly [number,number]
 // One lamp for all of them throws the shadow of the pair and the fences. It reaches the ring and no further:
 // half its width, its far end and its near end.
 key:{from:P3,power:number,colour?:number,shadow?:number,soft?:number,ring?:readonly [half:number,north:number,south:number]}
 // What comes back from everywhere: from the dark roof, and from the sand.
 fill:{sky:number,ground:number,power:number}
 mirror?:number // strength of what polished things reflect
 exposure:number,fog?:{colour:number,density:number}
 // How far the lens opens at most when dark stands fill the picture, 2.4 without it: in photographs the sand keeps its tone and the stands stay dark.
 most?:number
 // How light black is in the picture, 0 to 1: the lens and the haze scatter some of the white sand over everything.
 black?:number
}
// A box truss: four tubes with a zigzag between them. `bay` metres from knot to knot.
export function truss(b:Body,m:T.Material,p:P3,q:P3,w:number,o:{bay?:number,h?:number,tube?:number,low?:boolean,three?:boolean}={}){
 const h=o.h??w,t=o.tube??.05,l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),d:P3=[(q[0]-p[0])/l,(q[1]-p[1])/l,(q[2]-p[2])/l],flat=hypot(d[0],d[2])||1,side:P3=[-d[2]/flat,0,d[0]/flat],up:P3=[-d[1]*d[0]/flat,flat,-d[1]*d[2]/flat]
 const k=(c:P3,i:number,j:number):P3=>[c[0]+side[0]*i*w/2+up[0]*j*h/2,c[1]+side[1]*i*w/2+up[1]*j*h/2,c[2]+side[2]*i*w/2+up[2]*j*h/2]
 // From far below a truss on three tubes looks like one on four and costs a quarter less.
 const legs:[number,number][]=o.three?[[-1,1],[1,1],[0,-1]]:[[-1,1],[1,1],[1,-1],[-1,-1]]
 for(const [i,j] of legs)b.bar(m,k(p,i,j),k(q,i,j),t,t,false)
 if(o.low)return
 const n=max(1,round(l/(o.bay??max(w,h))))
 for(const [s,[i,j]] of legs.entries()){const [u,v]=legs[(s+1)%legs.length];for(let a=0;a<n;a++){const c=along(p,q,a/n),e=along(p,q,(a+1)/n),odd=(a+s)%2;b.bar(m,odd?k(c,i,j):k(c,u,v),odd?k(e,u,v):k(e,i,j),t*.6,t*.6,false)}}
}
// `bars` for a flood of the house: it is a box with a row of bright tubes, and round only from very far.
export type Burning={at:P3,aim?:P3,size?:number,colour:readonly [number,number,number],halo?:number,power?:number,bars?:true,disc?:true,
 // How many times wider the halo becomes for whoever stands in the middle of the beam: a bank of floods burns a hole into
 // the picture there, and the one beside it, turned another way, is a row of bulbs.
 glare?:number,sliver?:boolean}
// `sliver` for a flood of a hall that hangs flat and looks down: whoever sits in the stands sees its glass from the side, as a
// thin bright slip with the lit reflector over it, never as a square.
// `disc` for a white bell that hangs straight down: from the stands one sees its mouth as a flat ellipse.
// The glass of each lamp and the light that its lens scatters round it. Seen from the side of its beam there is little.
export function lit(sc:T.Object3D,list:readonly Burning[]){
 if(!list.length)return
 const g=new T.InstancedBufferGeometry(),n=list.length;g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n
 const at=new Float32Array(4*n),way=new Float32Array(4*n),ink=new Float32Array(4*n),turn=new Float32Array(n),glare=new Float32Array(n)
 list.forEach((l,i)=>{const d=l.aim?[l.aim[0]-l.at[0],l.aim[1]-l.at[1],l.aim[2]-l.at[2]]:[0,0,0],k=hypot(...d as [number,number,number])||1;at.set([...l.at,l.size??.35],4*i);way.set([d[0]/k,d[1]/k,d[2]/k,l.halo??1.6],4*i);ink.set([...l.colour,l.power??1],4*i);glare[i]=l.glare??0;turn[i]=l.sliver?4+(i*.618%1):l.disc?3:l.bars?1+(i*.618%1):-1-(i*.618%1)})
 for(const [k,v] of [['at',at],['way',way],['ink',ink]] as const)g.setAttribute(k,new T.InstancedBufferAttribute(v,4))
 g.setAttribute('turn',new T.InstancedBufferAttribute(turn,1));g.setAttribute('glare',new T.InstancedBufferAttribute(glare,1))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 at;attribute vec4 way;attribute vec4 ink;attribute float turn,glare;varying vec2 on;varying vec4 ink_;varying float core_,own_,turn_,point_,flat_,straight_;
   void main(){
    vec4 c=viewMatrix*vec4(at.xyz,1.);vec3 to=normalize(cameraPosition-at.xyz);
    // Into the beam it dazzles. From behind one sees the case of the lamp and nothing of its light.
    float into=dot(way.xyz,way.xyz)>.5?dot(to,way.xyz):.6,seen=smoothstep(-.12,.35,into)*(.35+.65*smoothstep(.3,.95,into));
    flat_=1.;if(turn>2.5){flat_=clamp(into*1.25,.30,1.);seen=smoothstep(-.03,.09,into);}if(turn>3.5)flat_=clamp(into*.75,.13,.8);
    // Far away a lamp is still a point of light and never less than a point of the picture.
    straight_=glare>0.?smoothstep(.88,.996,into):0.;float wide=(1.+way.w)*(1.+glare*straight_),r=max(at.w*wide,-c.z*.0028);on=position.xy*r/at.w;core_=wide;own_=1.+way.w;turn_=turn;point_=clamp(-c.z*.0028/at.w,0.,1.);ink_=vec4(ink.rgb,ink.a*seen);
    c.xy+=position.xy*r;c.z+=.25;gl_Position=seen>.004?projectionMatrix*c:vec4(2.,2.,2.,1.);
    // The glare lies in the lens: the edge of the roof that carries the lamp does not cut it off.
    if(straight_>0.){vec4 q=projectionMatrix*vec4(c.xy,min(-.3,c.z+r*straight_),1.);gl_Position.z=q.z/q.w*gl_Position.w;}}`,
  fragmentShader:`varying vec2 on;varying vec4 ink_;varying float core_,own_,turn_,point_,flat_,straight_;
   void main(){
    // The front of a flood lies on the slant, as it was hung: five tubes behind glass. A moving head has a square of lenses.
    float a=turn_<0.?turn_*.9:turn_*5.3,flood=step(0.,turn_);vec2 p=vec2(cos(a)*on.x-sin(a)*on.y,sin(a)*on.x+cos(a)*on.y)*mix(vec2(1.25),vec2(.92,1.7),flood);p.x+=.45*p.y*flood;
    vec2 e=smoothstep(vec2(1.08),vec2(.86),abs(p));float d=length(on),glass=mix(e.x*e.y*mix(1.,.30+.95*smoothstep(-.2,.5,cos(p.x*15.7)),flood),1.-smoothstep(.45,1.1,d),smoothstep(.35,.9,point_)),k=d/core_,o_=d/own_,halo=(1.-smoothstep(.55,1.,o_))*(.80*exp(-o_*o_*14.)+.10*exp(-o_*o_*4.));
    if(turn_>2.5){float o=length(vec2(on.x,on.y/flat_));glass=mix(1.-smoothstep(.80,1.02,o),1.-smoothstep(.45,1.1,d),smoothstep(.45,.95,point_));halo*=.45;}
    if(turn_>3.5){float s=(turn_-4.5)*.75;vec2 q=vec2(cos(s)*on.x-sin(s)*on.y,sin(s)*on.x+cos(s)*on.y);float side=abs(q.x+q.y*.5);
     glass=mix(smoothstep(1.02,.80,side)*smoothstep(1.15,.55,abs(q.y)/flat_)*(.55+.75*smoothstep(-.6,.6,cos(q.x*13.))),(1.-smoothstep(.5,1.15,length(vec2(q.x+q.y*.5,q.y*2.3))))*.9,smoothstep(.55,1.,point_));
     // The reflector stands up behind the glass and takes some of its light.
     glass+=.045*smoothstep(1.05,.9,side)*smoothstep(.0,.1,q.y-flat_*.6)*smoothstep(1.9*flat_+.25,flat_,q.y)*(1.-point_);
     float w_=length(vec2(q.x,q.y*2.1))/own_;halo=(1.-smoothstep(.4,1.,w_))*.62*exp(-w_*w_*20.);}
    // Into a bank of floods the lens itself scatters: a small core that burns out, and round it a skirt that grows
    // weaker with the square of the distance and turns blue.
    vec3 veil=vec3(0.);if(straight_>0.){float e=(1.-k)*(1.-smoothstep(.3,1.,k))*straight_;veil=(vec3(2.4)*exp(-k*k*62.)+vec3(.085,.100,.170)/(1.+k*k*36.))*e;}
    float most=max(ink_.r,max(ink_.g,ink_.b));
    // The middle burns out. White does so to white, red to the yellow that a camera makes of it.
    vec3 hot=mix(vec3(most),vec3(1.,.50,.12)*most,smoothstep(.3,.8,(most-min(ink_.g,ink_.b))/most));
    gl_FragColor=vec4((mix(ink_.rgb,hot,.6*smoothstep(.14,.4,ink_.a))*glass*4.+ink_.rgb*(halo*1.3+veil))*ink_.a,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const mesh=new T.Mesh(g,m);mesh.name='Burning lamps';mesh.frustumCulled=false;mesh.renderOrder=5;sc.add(mesh)
 return mesh
}
// The case of a flood or a moving head under its truss: a box in a yoke, turned to where it shines.
export function head(b:Body,m:T.Material,at:P3,aim:P3,s=.32){
 const l=hypot(aim[0]-at[0],aim[1]-at[1],aim[2]-at[2])||1,d:P3=[(aim[0]-at[0])/l,(aim[1]-at[1])/l,(aim[2]-at[2])/l],back:P3=[at[0]-d[0]*s*1.5,at[1]-d[1]*s*1.5,at[2]-d[2]*s*1.5]
 b.bar(m,back,[at[0]-d[0]*.03,at[1]-d[1]*.03,at[2]-d[2]*.03],s*1.5,s*1.5);b.bar(m,[at[0],at[1]-.05,at[2]],[at[0],at[1]+s*2.4,at[2]],.06,.06,false)
}
// Loudspeakers in a hanging row: `n` cabinets under each other, each tipped a little further towards those who sit below.
// `yaw` is where they look, `end` how far the last one looks down.
export function array(b:Body,x:number,y:number,z:number,yaw:number,n:number,o:{wide?:number,high?:number,deep?:number,end?:number,low?:boolean}={}){
 const m=paint('steel',0x101114),g=paint('fibre',0x1d2126),w=(o.wide??1.15)/2,h=o.high??.36,d=o.deep??.62,k=o.low?Math.ceil(n/2):n,H=h*n/k,s=[cos(yaw),-sin(yaw)] as const,f=[sin(yaw),cos(yaw)] as const
 let u=0,v=0
 b.bar(m,[x-s[0]*w*.8,y+.10,z-s[1]*w*.8],[x+s[0]*w*.8,y+.10,z+s[1]*w*.8],.08,.10,false);for(const e of [-1,1])b.bar(m,[x+s[0]*w*.5*e,y+.1,z+s[1]*w*.5*e],[x+s[0]*w*.3*e,y+1.3,z+s[1]*w*.3*e],.03,.03,false)
 for(let i=0;i<k;i++){
  // Almost straight at the top; the last three or four make the bow.
  const a=(o.end??.62)*((i+.5)/k)**2.2,p=(e:number,q:number,t:number):P3=>{const F=u+q*cos(a)-t*sin(a),V=v-t*cos(a)-q*sin(a);return [x+s[0]*w*e+f[0]*F,y+V,z+s[1]*w*e+f[1]*F]}
  const t1=H*.985;b.quad(g,p(-1,d*.5,t1),p(1,d*.5,t1),p(1,d*.5,0),p(-1,d*.5,0));b.leaf(m,p(-1,-d*.5,0),p(1,-d*.5,0),p(1,-d*.42,t1),p(-1,-d*.42,t1))
  for(const e of [-1,1])b.leaf(m,p(e,-d*.5,0),p(e,d*.5,0),p(e,d*.5,t1),p(e,-d*.42,t1));b.leaf(m,p(-1,-d*.42,t1),p(1,-d*.42,t1),p(1,d*.5,t1),p(-1,d*.5,t1));b.leaf(m,p(-1,-d*.5,0),p(1,-d*.5,0),p(1,d*.5,0),p(-1,d*.5,0))
  u-=H*sin(a);v-=H*cos(a)
 }
}
// Points on a line, `step` metres apart, not at its ends.
export function spread(p:P3,q:P3,step:number):P3[]{const l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=max(1,ceil(l/step));return Array.from({length:n},(_,i)=>along(p,q,(i+.5)/n))}
