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
import type {Body,P3} from '../body'
import {along} from '../body'

const {hypot,max,round,ceil}=Math
// The light of a hall in a show. The sand is white and everything else lives from what is left.
export type Show={
 lamps:LampOf[]
 // The light on the sand as a mean, and half the width and length of the part that counts for it.
 ground:number,ring?:readonly [number,number]
 // One lamp for all of them throws the shadow of the pair and the fences. It reaches the ring and no further:
 // half its width, its far end and its near end.
 key:{from:P3,power:number,colour?:number,shadow?:number,ring?:readonly [half:number,north:number,south:number]}
 // What comes back from everywhere: from the dark roof, and from the sand.
 fill:{sky:number,ground:number,power:number}
 mirror?:number // strength of what polished things reflect
 exposure:number,fog?:{colour:number,density:number}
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
export type Burning={at:P3,aim?:P3,size?:number,colour:readonly [number,number,number],halo?:number,power?:number}
// The glass of each lamp and the light that its lens scatters round it. Seen from the side of its beam there is little.
export function lit(sc:T.Object3D,list:readonly Burning[]){
 if(!list.length)return
 const g=new T.InstancedBufferGeometry(),n=list.length;g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n
 const at=new Float32Array(4*n),way=new Float32Array(4*n),ink=new Float32Array(4*n)
 list.forEach((l,i)=>{const d=l.aim?[l.aim[0]-l.at[0],l.aim[1]-l.at[1],l.aim[2]-l.at[2]]:[0,0,0],k=hypot(...d as [number,number,number])||1;at.set([...l.at,l.size??.35],4*i);way.set([d[0]/k,d[1]/k,d[2]/k,l.halo??1.6],4*i);ink.set([...l.colour,l.power??1],4*i)})
 for(const [k,v] of [['at',at],['way',way],['ink',ink]] as const)g.setAttribute(k,new T.InstancedBufferAttribute(v,4))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 at;attribute vec4 way;attribute vec4 ink;varying vec2 on;varying vec4 ink_;varying float core_;
   void main(){
    vec4 c=viewMatrix*vec4(at.xyz,1.);vec3 to=normalize(cameraPosition-at.xyz);
    // Into the beam it dazzles. From behind one sees the case of the lamp and nothing of its light.
    float into=dot(way.xyz,way.xyz)>.5?dot(to,way.xyz):.6,seen=smoothstep(-.12,.35,into)*(.35+.65*smoothstep(.3,.95,into));
    // Far away a lamp is still a point of light and never less than a point of the picture.
    float r=max(at.w*(1.+way.w),-c.z*.0028);on=position.xy*r/at.w;core_=1.+way.w;ink_=vec4(ink.rgb,ink.a*seen);
    c.xy+=position.xy*r;c.z+=.25;gl_Position=seen>.004?projectionMatrix*c:vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec2 on;varying vec4 ink_;varying float core_;
   void main(){
    float d=length(on),glass=1.-smoothstep(.55,1.15,d),k=d/core_,halo=(1.-smoothstep(.55,1.,k))*(.80*exp(-k*k*14.)+.10*exp(-k*k*4.));
    float most=max(ink_.r,max(ink_.g,ink_.b));
    // The middle burns out to white, whatever colour the lamp has.
    gl_FragColor=vec4((mix(ink_.rgb,vec3(most),.45)*glass*3.2+ink_.rgb*halo*1.5)*ink_.a,1.);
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
// Points on a line, `step` metres apart, not at its ends.
export function spread(p:P3,q:P3,step:number):P3[]{const l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=max(1,ceil(l/step));return Array.from({length:n},(_,i)=>along(p,q,(i+.5)/n))}
