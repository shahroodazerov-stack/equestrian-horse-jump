// Sunlight falling through gaps in the canopy, seen in the damp air of a
// wood. Each beam is a strip along the sun's direction that turns to the lens.
// A shaft is only as bright as the haze it crosses: it has no edge, it thins
// out in the crown above and well before the ground, it shows towards the sun
// and hardly from the side, and it never comes nearer than the horse. A light
// picture leaves them out, because without the haze they look like tape.
import * as T from 'three'
import {rand} from './mesh'
import type {Relief} from './wild-relief'

export function sunbeams(root:T.Object3D,r:Relief,trees:readonly {x:number,z:number,h:number}[],sun:T.Vector3,key:T.Vector3,clock:T.IUniform,rooms:readonly {x:number,v:number}[],strength:number,low:boolean){
 if(strength<=0||low)return
 const R=r.c.route,q=rand(33391),cell=16,grid=new Map<string,number>(),at:number[]=[]
 for(const t of trees){const k=Math.floor(t.x/cell)+'/'+Math.floor(t.z/cell);grid.set(k,(grid.get(k)??0)+1)}
 const cover=(x:number,z:number)=>{let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)n+=grid.get((Math.floor(x/cell)+i)+'/'+(Math.floor(z/cell)+j))??0;return n}
 for(let i=20,last=-99;i<R.length-20;i+=6){
  if(i-last<26+30*q())continue
  const side=q()<.5?-1:1,[a,b]=[R[i-4],R[i+4]],h=Math.hypot(b[0]-a[0],b[1]-a[1]),off=side*(4+13*q()),x=R[i][0]+(b[1]-a[1])/h*off,z=-(R[i][1]-(b[0]-a[0])/h*off)
  if(cover(x+sun.x*12,z+sun.z*12)<4)continue;last=i
  const n=5+Math.floor(5*q()),wide=sun.clone().cross(new T.Vector3(0,1,0)).normalize()
  for(let j=0;j<n;j++){const e=(j-(n-1)/2)*(1.1+1.2*q())+(q()-.5),X=x+wide.x*e+(q()-.5)*3,Z=z+wide.z*e+(q()-.5)*3;at.push(X,r.height(X,-Z)-.2,Z,1.1+2.6*q()*q(),q(),.45+.55*q(),Math.min(30,(9+7*q())/Math.max(.3,sun.y)),0)}
 }
 // In a closed wood they stand where the roof lets them through, narrow and near.
 for(const s of rooms)for(let j=0,n=2+Math.floor(4*q());j<n;j++){const x=s.x+3.4*(q()-.5),v=s.v+3.4*(q()-.5);at.push(x,r.height(x,v)-.2,-v,.35+1.1*q()*q(),q(),.7+.6*q(),Math.min(24,(8+6*q())/Math.max(.3,sun.y)),0)}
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
