// Ground of another colour, laid over the land like a cloth: ash and charcoal where a wood has burnt, and on the moor the
// ling, the bracken, the pale bent and the bare peat in patches that one makes out from the next hill. The cloth follows
// the map of heights, frays at its edges where the ground's own grain is, and lies under everything that grows.
import * as T from 'three'
import {noiseShader,wildSheets} from '../wild-ground'
import type {Relief} from '../wild-relief'
import {wayOf} from './progress'

type C=readonly [number,number,number]
// `share`: how much of each of the three (0 to 1) lies at a place; the rest is the ground as it is. `wide`: the steps of the net.
export type Cloth={name:string,from:number,to:number,near:number,far:number,sides:readonly number[],dm:number,wide:number,dye:readonly [C,C,C],// Colours close by, where one sees the plants themselves and between them only twigs, and how much is left of the cloth there.
 close?:readonly [C,C,C],bare?:number,share:(m:number,off:number,x:number,v:number,y:number)=>readonly [number,number,number],grain?:number,reach?:number}
export function drape(root:T.Object3D,r:Relief,o:Cloth,low:boolean){
 const way=wayOf(r),p:[number,number,number]=[0,0,0],n=Math.ceil((o.to-o.from)/o.dm),k=Math.ceil((o.far-o.near)/o.wide),pos:number[]=[],nor:number[]=[],own:number[]=[],idx:number[]=[],N=new T.Vector3(),grid=(e:number)=>Math.round(e/2.5)*2.5;void grid
 for(const side of o.sides){const first=pos.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const m=o.from+(o.to-o.from)*i/n,off=side*(o.near+(o.far-o.near)*(j/k)**1.25);way.point(m,off,p);const [x,v]=p,y=r.height(x,v),e=1.2;pos.push(x,y+.035,-v);N.set(r.height(x-e,v)-r.height(x+e,v),2*e,r.height(x,v+e)-r.height(x,v-e)).normalize();nor.push(N.x,N.y,N.z);const s=o.share(m,off,x,v,y),end=Math.min(1,i/2,(n-i)/2)*Math.min(1,(k-j)/3);own.push(s[0]*end,s[1]*end,s[2]*end)}
  for(let i=1;i<=n;i++)for(let j=1;j<=k;j++){const a=first+i*(k+1)+j,b=a-k-1;if([a,b,a-1,b-1].every(e=>own[3*e]+own[3*e+1]+own[3*e+2]<.02))continue;if(side>0)idx.push(b-1,b,a-1,a-1,b,a);else idx.push(b-1,a-1,b,a-1,a,b)}}
 if(!idx.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('share',new T.Float32BufferAttribute(own,3));g.setIndex(idx);g.computeBoundingSphere()
 const [sheet]=wildSheets()??[null],v=(c:C)=>`vec3(${c.map(e=>e.toFixed(4)).join(',')})`,m=new T.MeshLambertMaterial({name:'Cloth '+o.name,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 m.onBeforeCompile=s=>{s.uniforms.sheet={value:sheet};s.vertexShader='attribute vec3 share;varying vec3 share_,at3_;\n'+s.vertexShader.replace('#include <project_vertex>','share_=share;at3_=position;\n#include <project_vertex>\nmvPosition.xyz*=.9945;gl_Position=projectionMatrix*mvPosition;')
  s.fragmentShader=`varying vec3 share_,at3_;uniform highp sampler2DArray sheet;${noiseShader}\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec2 q=at3_.xz;float d=length(vViewPosition),fine=smoothstep(60.,14.,d);vec3 a=texture(sheet,vec3(q*.31,5.)).rgb,b=texture(sheet,vec3(q.yx*.83+.4,5.)).rgb;float l=dot(a,vec3(.3,.6,.1))/.17,l2=dot(b,vec3(.3,.6,.1))/.17,wide=noise(q*.37+3.),mid=noise(q*1.3+9.),small_=mix(.5,noise(q*4.7)*.45+noise(q*13.)*.55,fine),grain=clamp(.55+.45*l*mix(1.,l2,.5),.3,1.9);
    vec3 n=vec3(noise(q*.61+17.),noise(q*.53+41.),noise(q*.71+5.))*.40+.22*vec3(mid,noise(q*1.7+31.),noise(q*1.5+23.))+.38*small_+.10*(l-1.)*fine;
    vec3 w=smoothstep(vec3(.40),vec3(.70),share_*1.02+(n-.5)*${(o.grain??.95).toFixed(2)})*step(vec3(.02),share_);w.y*=1.-w.z*.9;w.x*=1.-max(w.y,w.z)*.9;float all_=max(max(w.x,w.y),w.z);if(all_<.02)discard;
    float off_=smoothstep(12.,46.,d);vec3 A=mix(${v((o.close??o.dye)[0])},${v(o.dye[0])},off_),B=mix(${v((o.close??o.dye)[1])},${v(o.dye[1])},off_),D=mix(${v((o.close??o.dye)[2])},${v(o.dye[2])},off_);float tuft_=noise(q*2.3+wide*3.)*.6+noise(q*.83+13.)*.4;vec3 c=(mix(A,vec3(.105,.098,.040),.55*smoothstep(.46,.70,tuft_))*w.x*mix(.62,1.35,mid)+B*w.y*mix(.60,1.40,tuft_)+D*w.z*mix(.65,1.30,wide))/max(.001,w.x+w.y+w.z);all_*=mix(${(o.bare??1).toFixed(2)},1.,off_);
    diffuseColor=vec4(c*grain,all_*.86);}`)}
 m.customProgramCacheKey=()=>'cloth '+o.name+(low?' low':'');const e=new T.Mesh(g,m);e.name='Cloth '+o.name;e.receiveShadow=true;e.renderOrder=1;e.userData.noShadow=e.userData.horizon=true;e.userData.far=o.reach??(low?220:420);root.add(e)
}
