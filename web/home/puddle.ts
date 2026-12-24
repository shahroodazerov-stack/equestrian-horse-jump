// Where every horse comes in the ground is lower, and the water stands there from
// October to June. It shows the sky.
import * as T from 'three'
import {rand} from '../mesh'
const {cos,sin,PI}=Math
export function puddle(root:T.Object3D,x:number,z:number,low:boolean){
 const n=low?22:46,rings=[0,.62,.84,1],q=rand(515),wob=Array.from({length:7},()=>[.05+.10*q(),1+Math.floor(5*q()),q()*6.3]),p:number[]=[],a:number[]=[],i:number[]=[]
 for(let r=0;r<rings.length;r++)for(let k=0;k<n;k++){const t=2*PI*k/n;let e=1;for(const [s,f,o] of wob)e+=s*sin(f*t+o);p.push(x+1.55*e*rings[r]*cos(t),.007,z+.74*e*rings[r]*sin(t));a.push(.30,.25,.19,r===3?0:r===2?.62:r===1?.90:.94)}
 for(let r=1;r<rings.length;r++)for(let k=0;k<n;k++){const u=(r-1)*n+k,v=(r-1)*n+(k+1)%n;i.push(u,v,u+n,v,v+n,u+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,j)=>j%3===1?1:0),3));g.setAttribute('color',new T.Float32BufferAttribute(a,4));g.setIndex(i)
 const m=new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:.045,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,envMapIntensity:.36}),o=new T.Mesh(g,m);o.name='Puddle at the gate';o.receiveShadow=true;o.renderOrder=1;o.userData.noShadow=true;root.add(o)
}
