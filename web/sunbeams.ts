// Sunlight falling through gaps in the canopy, seen in the damp air of a
// wood. Each beam is a strip along the sun's direction that turns to the lens.
import * as T from 'three'
import {rand} from './mesh'
import type {Relief} from './wild-relief'

export function sunbeams(root:T.Object3D,r:Relief,trees:readonly {x:number,z:number,h:number}[],sun:T.Vector3,key:T.Vector3,clock:T.IUniform,strength:number,low:boolean){
 if(strength<=0)return
 const R=r.c.route,q=rand(33391),cell=16,grid=new Map<string,number>(),at:number[]=[]
 for(const t of trees){const k=Math.floor(t.x/cell)+'/'+Math.floor(t.z/cell);grid.set(k,(grid.get(k)??0)+1)}
 const cover=(x:number,z:number)=>{let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)n+=grid.get((Math.floor(x/cell)+i)+'/'+(Math.floor(z/cell)+j))??0;return n}
 for(let i=20,last=-99;i<R.length-20;i+=6){
  if(i-last<26+30*q())continue
  const side=q()<.5?-1:1,[a,b]=[R[i-4],R[i+4]],h=Math.hypot(b[0]-a[0],b[1]-a[1]),off=side*(4+13*q()),x=R[i][0]+(b[1]-a[1])/h*off,z=-(R[i][1]-(b[0]-a[0])/h*off)
  if(cover(x+sun.x*12,z+sun.z*12)<4)continue;last=i
  const n=low?3:5+Math.floor(5*q()),wide=sun.clone().cross(new T.Vector3(0,1,0)).normalize()
  for(let j=0;j<n;j++){const e=(j-(n-1)/2)*(1.1+1.2*q())+(q()-.5),X=x+wide.x*e+(q()-.5)*3,Z=z+wide.z*e+(q()-.5)*3;at.push(X,r.height(X,-Z)-.2,Z,.35+1.25*q()*q(),q(),.45+.55*q(),Math.min(30,(9+7*q())/Math.max(.3,sun.y)),0)}
 }
 if(!at.length)return
 const g=new T.InstancedBufferGeometry(),data=new T.InstancedInterleavedBuffer(new Float32Array(at),8);g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('foot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('kind',new T.InterleavedBufferAttribute(data,4,4));g.instanceCount=at.length/8
 const m=new T.ShaderMaterial({name:'Sunbeams',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{clock,sun:{value:sun},key:{value:key},strength:{value:strength}},
  vertexShader:`attribute vec4 foot,kind;uniform vec3 sun;varying vec2 p_;varying float own,lit;void main(){vec3 c=foot.xyz+sun*position.y*kind.z,e=cameraPosition-(foot.xyz+sun*kind.z*.35);vec3 side=normalize(cross(sun,e));
   vec3 w=c+side*position.x*foot.w;p_=vec2(position.x,position.y);own=kind.x;float d=length(e);lit=kind.y*smoothstep(3.,12.,d)*smoothstep(130.,60.,d)*(.30+1.5*pow(max(0.,dot(normalize(w-cameraPosition),sun)),2.5));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_;varying float own,lit;uniform vec3 key;uniform float clock,strength;
   float h1(float n){return fract(sin(n*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
   void main(){float e=1.-p_.x*p_.x,leaf=.45+.55*n1(p_.x*2.6+own*40.+clock*.10)+.35*(n1(p_.x*8.+own*90.-clock*.16)-.5),along=smoothstep(0.,.10,p_.y)*smoothstep(1.,.45,p_.y);
    gl_FragColor=vec4(key*.020*strength*lit*e*e*leaf*along,1.);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Sunbeams';o.frustumCulled=false;o.renderOrder=7;root.add(o)
}
