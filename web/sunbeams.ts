// Sunlight falling through gaps in the canopy, seen in the damp air of a
// wood. Each beam is a strip along the sun's direction that turns to the lens.
// A shaft is only as bright as the haze it crosses: it has no edge, it thins
// out in the crown above and well before the ground, it shows towards the sun
// and hardly from the side, and it never comes nearer than the horse. A light
// picture leaves them out, because without the haze they look like tape.
import * as T from 'three'
import {rand} from './mesh'
import type {Relief} from './wild-relief'
import {roofOver} from './nature/haze'

export function sunbeams(root:T.Object3D,r:Relief,trees:readonly {x:number,z:number,h:number}[],sun:T.Vector3,key:T.Vector3,clock:T.IUniform,rooms:readonly {x:number,v:number}[],strength:number,low:boolean){
 if(strength<=0||low)return
 const R=r.c.route,q=rand(33391),cell=16,grid=new Map<string,number>(),at:number[]=[]
 for(const t of trees){const k=Math.floor(t.x/cell)+'/'+Math.floor(t.z/cell);grid.set(k,(grid.get(k)??0)+1)}
 const cover=(x:number,z:number)=>{let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)n+=grid.get((Math.floor(x/cell)+i)+'/'+(Math.floor(z/cell)+j))??0;return n}
 // A beam is seen between the ground and the lowest boughs. Where its sheet cut through a crown it ended in a line.
 const long=(x:number,v:number,l:number,most:number)=>Math.max(5,Math.min(l,most,(1.6+roofOver(r,x,v,9)*1.25)/Math.max(.12,sun.y)))
 for(let i=20,last=-99;i<R.length-20;i+=6){
  if(i-last<26+30*q())continue
  const side=q()<.5?-1:1,[a,b]=[R[i-4],R[i+4]],h=Math.hypot(b[0]-a[0],b[1]-a[1]),off=side*(4+13*q()),x=R[i][0]+(b[1]-a[1])/h*off,z=-(R[i][1]-(b[0]-a[0])/h*off)
  if(cover(x+sun.x*12,z+sun.z*12)<4)continue;last=i
  const n=5+Math.floor(5*q()),wide=sun.clone().cross(new T.Vector3(0,1,0)).normalize()
  for(let j=0;j<n;j++){const e=(j-(n-1)/2)*(1.1+1.2*q())+(q()-.5),X=x+wide.x*e+(q()-.5)*3,Z=z+wide.z*e+(q()-.5)*3;at.push(X,r.height(X,-Z)-.2,Z,1.1+2.6*q()*q(),q(),.45+.55*q(),long(X,-Z,(9+7*q())/Math.max(.3,sun.y),30),0)}
 }
 // In a closed wood they stand where the roof lets them through, narrow and near.
 for(const s of rooms)for(let j=0,n=2+Math.floor(4*q());j<n;j++){const x=s.x+3.4*(q()-.5),v=s.v+3.4*(q()-.5);at.push(x,r.height(x,v)-.2,-v,.35+1.1*q()*q(),q(),.7+.6*q(),long(x,v,(8+6*q())/Math.max(.3,sun.y),24),0)}
 if(!at.length)return
 const g=new T.InstancedBufferGeometry(),data=new T.InstancedInterleavedBuffer(new Float32Array(at),8);g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('foot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('kind',new T.InterleavedBufferAttribute(data,4,4));g.instanceCount=at.length/8
 const m=new T.ShaderMaterial({name:'Sunbeams',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{clock,sun:{value:sun},key:{value:key},strength:{value:strength}},
  vertexShader:`attribute vec4 foot,kind;uniform vec3 sun;varying vec2 p_;varying vec3 from;varying float own,lit;void main(){vec3 c=foot.xyz+sun*position.y*kind.z,e=cameraPosition-(foot.xyz+sun*kind.z*.35);vec3 side=normalize(cross(sun,e));
   vec3 w=c+side*position.x*foot.w;p_=vec2(position.x,position.y);own=kind.x;lit=kind.y;from=w-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_;varying vec3 from;varying float own,lit;uniform vec3 key,sun;uniform float clock,strength;
   float h1(float n){return fract(sin(n*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
   void main(){float d=length(from),x=p_.x,e=max(0.,exp(-4.2*x*x)-.015),leaf=.62+.38*n1(x*2.1+own*40.+clock*.10),along=smoothstep(.04,.42,p_.y)*smoothstep(1.,.52,p_.y);
    // Fine drops send light onwards, so the beam lives around the sun.
    float a=max(0.,dot(from/d,sun)),phase=.05+1.45*a*a*a*a,air=smoothstep(9.,26.,d)*smoothstep(130.,55.,d);
    gl_FragColor=vec4(key*.013*strength*lit*phase*air*e*leaf*along,1.);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Sunbeams';o.frustumCulled=false;o.renderOrder=7;root.add(o)
}

// Gaps in the roof. The crowns that throw the shade are flat pictures, and in a closed wood they lie one over the other
// until not a ray comes through. Along one ray of the sun all of them are open at the same place: whatever lies on it asks
// for the same point of one pattern, so a spot of light reaches the ground, blurred by the height it fell from. The crowns
// rock, and the spots with them. Without sun there is no shadow map, and no spot.
// Every spot is a picture of the sun, thrown by a hole far smaller than the spot: round, or an oval where the light comes in
// low, as wide as a hand or a stride, and never with an edge. They lie over each other in clusters, many of them faint and
// few bright, and only where two crowns part does a wide soft pool reach the ground. A map of shadows knows only yes and
// no, so a faint spot is a share of its points, sown evenly: the filter of the shadow gathers them to a grey.
// `size` is the width of a cluster in metres, `share` how much of the wood has any.
export function skylights(root:T.Object3D,sun:T.Vector3,clock:T.IUniform<number>,size:number,share:number){
 const l=Math.hypot(sun.x,sun.z)||1,ray={value:new T.Vector4(sun.x/Math.max(.12,sun.y),sun.z/Math.max(.12,sun.y),sun.x/l,sun.z/l)},kind={value:new T.Vector3(1/size,Math.max(.35,sun.y),share)}
 root.traverse(o=>{
  const m=(o as T.Mesh).customDepthMaterial as T.MeshDepthMaterial|undefined;if(!m||!/^Trees · (?!hazel|briar|azalea|banana|treefern|bush)/.test(o.name)||m.userData.open)return
  const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.userData.open=true
  m.onBeforeCompile=(s,r)=>{was.call(m,s,r);Object.assign(s.uniforms,{sunRay:ray,gapKind:kind,gapClock:clock})
   s.vertexShader='uniform vec4 sunRay;varying vec3 gap_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngap_=vec3(transformed.xz-sunRay.xy*transformed.y,position.y);')
   s.fragmentShader=`uniform vec4 sunRay;uniform vec3 gapKind;uniform float gapClock;varying vec3 gap_;
    float gapHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float gapNoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(gapHash(i),gapHash(i+vec2(1.,0.)),f.x),mix(gapHash(i+vec2(0.,1.)),gapHash(i+1.),f.x),f.y);}
    // How much of the sun comes through at a place of the pattern, 0 to 1. Metres on the ground, across and along the ray.
    float gapAt(vec2 u){vec2 a=sunRay.zw,m=vec2(dot(u,a)*gapKind.y,dot(u,vec2(-a.y,a.x)));float wide=gapNoise(m*gapKind.x*.55+3.)*.62+gapNoise(m*gapKind.x*1.6+11.)*.38,many=smoothstep(.70-.42*gapKind.z,.90-.34*gapKind.z,wide),lit=0.;
     // Where two crowns part.
     float pool=gapNoise(m*.23+29.)*.68+gapNoise(m*.71+5.)*.32;lit=.74*smoothstep(.69,.90,pool);
     if(many>.01){vec2 p=m/.46,i=floor(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y);float h=gapHash(c+9.);if(h>.86*many)continue;
      float e=gapHash(c+5.),r=(.10+.18*gapHash(c+31.))/.46;vec2 d=p-c-.5-.7*(vec2(gapHash(c),gapHash(c+17.))-.5)-.06*vec2(sin(gapClock*.9+e*40.),cos(gapClock*.7+e*23.));
      lit+=(.22+.78*e*e*e)*smoothstep(1.25,.45,length(d)/r);}}
     return min(1.,lit);}
    // Sixteen steps, spread so that every two by two points hold a light and a dark one.
    float gapSow(vec2 p){ivec2 c=ivec2(p)&3;int x=c.x^c.y;return (float(((x&1)<<3)|((c.y&1)<<2)|(x&2)|((c.y&2)>>1))+.5)/16.;}
`+s.fragmentShader.replace('#include <alphatest_fragment>','if(gap_.z>.24&&gapAt(gap_.xy)>gapSow(gl_FragCoord.xy))discard;\n#include <alphatest_fragment>')}
  m.customProgramCacheKey=()=>key+' with gaps';m.needsUpdate=true
 })
}
