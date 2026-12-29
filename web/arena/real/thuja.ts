// A thuja by itself, clipped once a year (Falsterbo, photographs 0115, 0116, 0161, 0195): a barrel with a round head that is nowhere quite the
// same from two sides, and many of them have grown into the one beside them, with a black cleft between the two. Its skin is a picture that is
// laid from fifteen thousand scanned sprays (tools/assets/thuja.py), on a mesh with the lumps and hollows of the bush; out of it stand real
// sprays as long as a finger or a hand, which break the outline, shift against each other as one rides by, and move in the wind.
import * as T from 'three'
import {picture} from '../../view/textures'
import {lot} from '../lived'
import {air,breeze} from '../planters-leaves'
import {stirred} from '../../flora'
import type {P3} from '../body'

const {sin,cos,PI,max,min,hypot,round}=Math,tile=1.2
// Light comes through the ends of the sprays: against the sun such a bush has a rim of yellow, and its shaded side is never black.
const through=(s:Parameters<T.MeshStandardMaterial['onBeforeCompile']>[0],much:string,gloss=.22)=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   void RE_Thuja(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial material,inout ReflectedLight r){
    RE_Direct_Physical(l,p,n,v,cn,material,r);float d=dot(n,l.direction);
    r.directDiffuse+=(max(0.,.25-d)*${much}+.10*max(0.,1.-abs(d)))*l.color*BRDF_Lambert(material.diffuseColor*vec3(1.22,1.12,.60));
   }
   #undef RE_Direct
   #define RE_Direct RE_Thuja`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularF90=${gloss.toFixed(2)};material.specularColor*=.6;`)}
let looks:{skin:T.MeshStandardMaterial,spray:T.MeshStandardMaterial}|undefined
function look(){
 if(looks)return looks
 const skin=new T.MeshStandardMaterial({name:'Thuja',color:0x5d6a12,roughness:.82,vertexColors:true}),spray=new T.MeshStandardMaterial({name:'Sprays of the thuja',color:0x5d6a12,roughness:.74,vertexColors:true,side:T.DoubleSide,alphaTest:.4})
 for(const m of [skin,spray])m.userData.kept=true
 /* seen along its face the picture of the skin must not shine like paper: what shines there are the sprays */skin.onBeforeCompile=s=>through(s,'.34',.05);skin.customProgramCacheKey=()=>'thuja'
 spray.onBeforeCompile=s=>{through(s,'.80');Object.assign(s.uniforms,{air,...stirred})
  s.vertexShader='attribute float loose;uniform vec4 air,passing;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float w=air.x*2.1+dot(position.xz,vec2(.9,1.3)),a=loose*(.010+.022*air.y);transformed+=vec3(cos(air.z),0.,sin(air.z))*a*(.5+.5*sin(w))+vec3(sin(w*2.7+position.y*5.),.5*sin(w*3.3),cos(w*2.3))*a*.30;
    vec2 r_=position.xz-passing.xy;transformed+=vec3(passing.z,0.,passing.w)*loose*exp(-dot(r_,r_)/6.5)*(.010+.005*sin(w*7.));}`)
  // From afar the needles of a spray grow together, and none of them may get lost on the way.
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 c=texture2D(map,vMapUv,-.8);vec2 e_=fwidth(vMapUv)*vec2(textureSize(map,0));diffuseColor.rgb*=c.rgb;diffuseColor.a*=c.a*(1.+.24*max(0.,log2(max(e_.x,e_.y))));\n#endif')
 };spray.customProgramCacheKey=()=>'thuja-spray'
 if(typeof Image!=='undefined')void Promise.all([picture('arena/thuja',{srgb:true,anisotropy:8}),picture('arena/thuja-n',{anisotropy:4}),picture('arena/thuja-frond',{srgb:true,anisotropy:4})]).then(([a,b,c])=>{for(const t of [a,b])t.wrapS=t.wrapT=T.RepeatWrapping;skin.map=a;skin.normalMap=b;skin.normalScale.setScalar(.85);skin.color.setRGB(.90,1.05,.62);spray.map=c;spray.color.setScalar(1.16);skin.needsUpdate=spray.needsUpdate=true}).catch(e=>console.warn('thuja: '+e))
 return looks={skin,spray}
}
// Single sprays, thousands of them in one mesh: where its foot is, which way it grows, which way its width lies, how long and how wide it is,
// the normal, how much light its foot and its end get, and what is left of red, green and blue.
export class Sprays{
 private p:number[]=[];private n:number[]=[];private u:number[]=[];private c:number[]=[];private s:number[]=[]
 add(x:number,y:number,z:number,d:P3,across:P3,L:number,W:number,n:P3,dice:number,foot:number,end:number,tint:P3,loose=1){
  const dl=hypot(...d)||1,al=hypot(...across)||1,[dx,dy,dz]=[d[0]*L/dl,d[1]*L/dl,d[2]*L/dl],[ax,ay,az]=[across[0]*W/al,across[1]*W/al,across[2]*W/al],f=(dice*4|0)*.25,mirror=dice*40%1<.5
  for(const [l,o] of [[0,-1],[0,1],[1,1],[0,-1],[1,1],[1,-1]] as const){const v=l?end:foot,e=mirror?-o:o;this.p.push(x+dx*l+ax*o,y+dy*l+ay*o,z+dz*l+az*o);this.n.push(...n);this.u.push(f+(e>0?.248:.002),l);this.c.push(v*tint[0],v*tint[1],v*tint[2]);this.s.push(l*loose)}
 }
 build(root:T.Object3D,name:string){
  const g=new T.BufferGeometry(),at=(k:string,v:number[],n:number)=>g.setAttribute(k,new T.Float32BufferAttribute(v,n));at('position',this.p,3);at('normal',this.n,3);at('uv',this.u,2);at('color',this.c,3);at('loose',this.s,1)
  const m=new T.Mesh(g,look().spray);m.name=name;m.receiveShadow=true;m.onBeforeRender=()=>breeze();root.add(m);return m
 }
}
// `w`: how wide, `h`: how high, `lean`: how far the wind has pushed its top, `foot`: how high the lowest boughs hang over the grass.
export type Thuja={x:number,z:number,w:number,h:number,seed:number,lean?:number,foot?:number,y?:number,
 // Another kind: how much of the red, green and blue of the picture is left.
 tint?:readonly [number,number,number],
 // A cypress: its shoots stand close to it and point to the sky, so that it is drawn in strokes from the foot to the tip.
 upright?:boolean}
export function thujas(root:T.Object3D,list:readonly Thuja[],low:boolean){
 const P:number[]=[],N:number[]=[],U:number[]=[],C:number[]=[],I:number[]=[],loose=new Sprays()
 for(const q of list){
  const R=q.w/2,h=q.h,r=(i:number,j=0)=>lot([q.seed,i,j+1821]),turn=6.3*r(1),y=(q.y??0)+(q.foot??0),lx=(q.lean??0)*cos(turn),lz=(q.lean??0)*sin(turn),warm=.92+.16*r(2),dry=r(3),[kr,kg,kb]=q.tint??[1,1,1]
  const round_=(b:number)=>R*(b<.36?.80+.20*sin(PI*b/.72):max(0,1-((b-.36)/.64)**2.3)**.55)
  // Lumps a hand deep where a bough was cut back less, folds where two of them meet, and all over it the unrest of single tufts.
  const fold=(t:number,b:number)=>1+.070*sin(t*2+turn+b*3)+.062*sin(t*5+turn*3-b*11)+.030*sin(b*19+t*3+turn)+.020*sin(t*9-b*(q.upright?4:23)+turn)+.016*sin(t*17+b*41+turn)*sin(b*53-t*8)+(q.upright?.10*sin(t*7+turn+b*1.5)*(.4+b):0)
  const on=(a:number,b:number):P3=>{const t=a*2*PI,m=round_(b)*fold(t,b);return [q.x+lx*b*b*h+m*cos(t),y+b*(h-(q.foot??0)),q.z+lz*b*b*h+m*sin(t)]}
  const nor=(a:number,b:number):P3=>{if(b>.985)return [0,1,0];const e=on(a+.012,b),f=on(a-.012,b),u=on(a,min(1,b+.025)),d=on(a,max(0,b-.025)),X=[e[0]-f[0],e[1]-f[1],e[2]-f[2]],Y=[u[0]-d[0],u[1]-d[1],u[2]-d[2]],n=[Y[1]*X[2]-Y[2]*X[1],Y[2]*X[0]-Y[0]*X[2],Y[0]*X[1]-Y[1]*X[0]],l=hypot(...n)||1;return [n[0]/l,n[1]/l,n[2]/l]}
  // How much of the sky gets there: little at the foot and in a fold. Some bushes have a brown side, from the salt or from a dog.
  const sees=(a:number,b:number)=>{const t=a*2*PI,k=max(.55,min(1.35,1+2.6*(fold(t,b)-1)));return min(1.15,(.36+.64*min(1,b*2.6))*k)},brown=(a:number,b:number)=>dry<.55?0:.30*max(0,cos(a*2*PI-turn*2)-.35)*max(0,1-Math.abs(b-.35)*2)
  const put=(a:number,b:number,l:number)=>{const w=brown(a,b);C.push(l*warm*(1+.35*w)*kr,l*(1-.18*w)*kg,l*(1-.1*w)*kb)}
  // Round its waist the picture goes twice or three times about it; over its head it lies like a cloth, so that nothing is drawn together there.
  const nu=low?12:40,nv=low?7:20,times=max(1,round(2*PI*R/tile)),edge=.80,sides=low?5:15,off=r(4)*tile
  let base=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=sides;j++){const a=i/nu,b=edge*j/sides;P.push(...on(a,b));N.push(...nor(a,b));U.push(a*times+off,(b*h+off)/tile);put(a,b,sees(a,b));if(i&&j){const e=base+i*(sides+1)+j,m=e-sides-1;I.push(m-1,m,e-1,e-1,m,e)}}
  base=P.length/3;const caps=nv-sides;for(let i=0;i<=nu;i++)for(let j=0;j<=caps;j++){const a=i/nu,b=1-(1-edge)*(1-j/caps)**1.6,p=on(a,b);P.push(...p);N.push(...nor(a,b));U.push((p[0]-q.x+off)/tile,(p[2]-q.z+off)/tile);put(a,b,sees(a,b));if(i&&j){const e=base+i*(caps+1)+j,m=e-caps-1;I.push(m-1,m,e-1,e-1,m,e)}}
  // The sprays: each a hand of scales that comes up out of the skin and leans away from it.
  const A=2*PI*R*h*.84,n=round(A*(low?14:210))
  for(let i=0;i<n;i++){
   const a=(i*.754877+.3)%1,b=.03+.955*((i*.569840+.6)%1),p=on(a,b),m=nor(a,b),e=(j:number)=>lot([q.seed*7+i,j,1822]),clump=max(0,sin(p[0]*27+turn)*sin(p[1]*25+p[0]*6)*sin(p[2]*27-turn)+.42*sin(p[1]*41+p[2]*33)*sin(p[0]*37)),L=(low?.34:q.upright?.15:.090)*(.70+1.0*e(1)**1.7)*(1+.25*clump),W=L*(q.upright?.17:.29),out=(.22+.75*e(2))*(q.upright?.30:1),way=(e(3)-.5)*(q.upright?.35:1.1),tx=-sin(a*2*PI),tz=cos(a*2*PI)
   const dx=m[0]*out+tx*way*.6,dy=1-.35*max(0,m[1])+.2*(e(4)-.5),dz=m[2]*out+tz*way*.6
   // Which way its flat side looks: mostly outwards, some edgewise.
   const s=(e(5)-.5)*2.2,k=cos(s),g=sin(s);const ax=tx*k+m[0]*g,ay=m[1]*g*.5,az=tz*k+m[2]*g;
   const sink=-.30*L-.012,see=sees(a,b)*(.66+.40*e(8)+.95*clump)*(e(9)<.04?.52:1)*warm,w=brown(a,b)+(e(9)<.02?.12:0)
   loose.add(p[0]+m[0]*(sink*.7+.035*clump),p[1]+sink*.6,p[2]+m[2]*(sink*.7+.035*clump),[dx,dy,dz],[ax,ay,az],L,W,[m[0]*.8+dx*.15,m[1]*.7+.32,m[2]*.8+dz*.15],e(6),.20*see,(.50+.42*e(10)**2)*see,[1.00*(1+.45*w)*kr,1.30*(1-.20*w)*kg,.30*(1-.1*w)*kb*kb])
  }
 }
 const at=(g:T.BufferGeometry,name:string,v:number[],n:number)=>g.setAttribute(name,new T.Float32BufferAttribute(v,n)),{skin}=look()
 const g=new T.BufferGeometry();at(g,'position',P,3);at(g,'normal',N,3);at(g,'uv',U,2);at(g,'color',C,3);g.setIndex(I);const m=new T.Mesh(g,skin);m.name='Thujas';m.castShadow=m.receiveShadow=true
 root.add(m);loose.build(root,'Sprays of the thujas')
}
