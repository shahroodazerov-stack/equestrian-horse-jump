// The feet of the great trees in the rooms. A root runs out of the flare of the trunk, first high and narrow like the
// keel of a boat, then round and low; it bends, forks, gets thinner and dives into the soil. It wears the bark of its tree.
import * as T from 'three'
import {noise,type Relief} from '../wild-relief'
import {rand} from '../mesh'
import {rooms} from './rooms'
import {skirts} from './skirts'
import {drawable} from '../view/drawable'

const plain=(name:string)=>name.replace(/[!+]/g,''),dir='./trees/near/'
// Half the thickness of a trunk at the ground, in the metres of its own model (tools/assets, read from public/trees/near).
const girth:Record<string,number>={beech0:.71,beech1:.63,oak0:.87,oak1:.72,oak2:.7,oak3:.7,maple0:.55,maple1:.55,maple3:.79,giant2:.93,giant3:.61,giant4:.24,giant7:.31,pine1:.38,pine2:.36,pine3:.41,pine4:.38,stone2:.47,stone3:.44,olive2:.74,olive3:.43,spruce0:.40,spruce1:.31,spruce2:.36,spruce4:.33,spruce6:.36,cherry0:.48,cherry1:.40}
export const footOf=(name:string,h:number,wide:number)=>(girth[plain(name)]??.35)*h/(skirts[name.replace('!','')]?.[0]??16)*wide
type Skin={sheet:T.DataArrayTexture,of:Map<string,readonly [layer:number,r:number,g:number,b:number]>}
const skins=new Map<string,Skin>(),going=new Map<string,Promise<void>>()
// Asked for with the land, long before anybody rides.
export function loadBark(land:string){
 const names=[...new Set((rooms[land]??[]).filter(o=>o.roots).flatMap(o=>[...o.roof??[],...o.front??[]].map(s=>s[0].replace('!',''))))];if(!names.length)return
 if(!going.has(land))going.set(land,(async()=>{
  const told=await (await fetch(dir+'near.json')).json() as Record<string,{barks:[string,number,number,number][]}>,kinds=[...new Set(names.map(n=>told[n]?.barks[0][0]).filter(Boolean))],n=512,data=new Uint8Array(n*n*4*kinds.length),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true})!
  for(const [i,k] of kinds.entries()){const e=new Image();e.src=dir+k+'.webp';await drawable(e);x.drawImage(e,0,0,n,n);data.set(x.getImageData(0,0,n,n).data,i*n*n*4)}
  const t=new T.DataArrayTexture(data,n,n,kinds.length);t.format=T.RGBAFormat;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
  skins.set(land,{sheet:t,of:new Map(names.filter(k=>told[k]).map(k=>{const [b,r,g,u]=told[k].barks[0];return [k,[kinds.indexOf(b),r,g,u]] as const}))})
 })().catch(()=>{going.delete(land)}));return going.get(land)
}
export type Foot={x:number,v:number,h:number,name:string,wide:number}
export function roots(root:T.Object3D,r:Relief,feet:readonly Foot[],no:number,clear:(x:number,v:number)=>number,low:boolean){
 const skin=skins.get(r.c.land!),pos:number[]=[],nor:number[]=[],bark:number[]=[],tint:number[]=[],index:number[]=[],q=rand(6200+no*41),sides=low?5:8
 // One root from a list of places: height and breadth of its section are not the same where it leaves the trunk.
 const sweep=(p:readonly (readonly [x:number,y:number,z:number,wide:number,tall:number])[],layer:number,c:readonly number[],seed:number)=>{
  const start=pos.length/3;let run=0
  for(let i=0;i<p.length;i++){
   const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],[x,y,z,w,t]=p[i],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2])||1,h=Math.hypot(d[0],d[2])||1,sx=-d[2]/h,sz=d[0]/h,ux=-d[0]*d[1]/(l*h),uy=h/l,uz=-d[2]*d[1]/(l*h);if(i)run+=Math.hypot(x-p[i-1][0],y-p[i-1][1],z-p[i-1][2])
   for(let j=0;j<=sides;j++){const e=j/sides*6.28319,o=Math.cos(e),n=Math.sin(e),k=1+.30*(noise(seed+run*3.1+o*1.3,n*1.6+seed)-.5);pos.push(x+(sx*o*w+ux*n*t)*k,y+uy*n*t*k,z+(sz*o*w+uz*n*t)*k);const X=sx*o/w+ux*n/t,Y=uy*n/t,Z=sz*o/w+uz*n/t,m=Math.hypot(X,Y,Z)||1;nor.push(X/m,Y/m,Z/m);bark.push(j/sides*Math.max(1,Math.round((w+t)*3.1/.85)),run/.95+seed,layer);
    // Dark where it goes into the soil and in the angle under it.
    const g=.52+.48*Math.min(1,Math.max(0,.5+.9*n));tint.push(c[0]*g,c[1]*g,c[2]*g)}
   if(i)for(let j=0;j<sides;j++){const e=start+i*(sides+1)+j,f=e-sides-1;index.push(f,f+1,e,f+1,e+1,e)}}
 }
 // In sand most of them lie deep, and only their thick beginnings show.
 for(const f of feet){
  const [layer,...c]=skin?.of.get(f.name.replace('!',''))??[0,.9,.85,.8],R=footOf(f.name,f.h,f.wide),plank=/^giant[23]/.test(f.name),sand=r.c.land==='shore'?.5:1,many=low?5:sand<1?4+Math.floor(1.8*q()):6+Math.floor(2.8*q()),turn=q()*6.283
  const go=(x0:number,v0:number,a0:number,r0:number,long:number,from:boolean,seed:number)=>{
   let x=x0,v=v0,a=a0;const steps=low?5:from?9:6,out:[number,number,number,number,number][]=[]
   if(from){if(clear(f.x+1.24*R*Math.cos(a),f.v+1.24*R*Math.sin(a))<4.55+r0)return;const g=r.height(f.x,f.v),at=(d:number,h:number,w:number,t:number)=>{const X=f.x+d*Math.cos(a),V=f.v+d*Math.sin(a);out.push([X,g+h,-V,w,t]);x=X;v=V};at(.50*R,(plank?2.5:1.25)*R,r0*.55,r0*.8);at(.84*R,(plank?1.55:.66)*R,r0*.78,r0*(plank?2.1:1.25));at(1.24*R,(plank?.80:.30)*R,r0*.86,r0*(plank?1.8:1.1))}
   for(let s=1;s<=steps;s++){const u=s/steps,d=long/steps;a+=(q()-.5)*(.30+.55*u);x+=d*Math.cos(a);v+=d*Math.sin(a);if(clear(x,v)<4.70+r0*1.1)break;const w=Math.max(.012,r0*(from?.86:1)*(1-u)**.72),sink=u>.8?(u-.8)*5*(w+.07):0;out.push([x,r.height(x,v)+w*(.34-.30*u)+(from?R*.13*Math.max(0,1-u*3.2):0)-sink+.05*(q()-.5)*(1-u),-v,w,w*(from&&u<.3?1.12:.92)])
    // Now and then it parts in two.
    if(!low&&from&&s===Math.ceil(steps*.42)&&q()<.62)go(x,v,a+(q()<.5?-1:1)*(.45+.4*q()),w*.74,long*(.40+.25*q()),false,seed+3.7)}
   if(out.length>2){const [e]=out.slice(-1);if(out.length<steps)e[1]-=e[4]+.05;sweep(out,layer,c,seed)}
  }
  for(let i=0;i<many;i++)go(f.x,f.v,turn+(i+.55*(q()-.5))/many*6.283,R*(.19+.13*q()),R*(3.6+4.6*q())*sand,true,q()*20)
 }
 if(!pos.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('bark',new T.Float32BufferAttribute(bark,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(index);g.computeBoundingSphere()
 const e=new T.Mesh(g,rind(skin?.sheet??null,r.c.land!));e.name='Roots '+no;e.receiveShadow=true;e.userData.far=low?70:120;root.add(e)
}
const made=new Map<string,T.Material>()
function rind(sheet:T.Texture|null,land:string){
 const old=made.get(land);if(old&&old.userData.sheet===sheet)return old
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,name:'Bark of the roots'});m.userData.sheet=sheet;made.set(land,m)
 m.onBeforeCompile=s=>{s.uniforms.rind={value:sheet}
  s.vertexShader='attribute vec3 bark;varying vec3 bark_,at3;varying float up_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbark_=bark;at3=position;up_=normal.y;')
  s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray rind;varying vec3 bark_,at3;varying float up_;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 b_=texture(rind,vec3(bark_.xy,floor(bark_.z+.5))).rgb;diffuseColor.rgb=b_;
   {float a_=sin(at3.x*3.1+1.7*sin(at3.z*2.3+at3.y))+sin(at3.z*3.7-at3.y*1.9+1.3*sin(at3.x*2.9)),c_=sin(at3.x*11.+at3.y*7.)*sin(at3.z*13.-at3.y*5.);
    // Moss on the back of it, where rain stays longest.
    float m_=smoothstep(.10,.85,up_*.62+.18*a_+.14*c_+.12)*${/^(shore|lavender)$/.test(land)?'.12':land==='jungle'?'.85':'.62'};diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.020,.034,.008),vec3(.062,.088,.018),clamp(.5+.28*a_+.24*c_,0.,1.))*2.2,m_);}`)
   .replace('#include <normal_fragment_maps>',`if(length(vViewPosition)<34.){
    #define H_(o) sqrt(dot(texture(rind,vec3(bark_.xy+o,floor(bark_.z+.5))).rgb,vec3(.3,.6,.1)))
    vec2 e=vec2(max(1./512.,length(fwidth(bark_.xy))*.35),0.),slope=vec2(H_(e.xy)-H_(-e.xy),H_(e.yx)-H_(-e.yx))/(2.*e.x);vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);normal=normalize(abs(det)*normal-sign(det)*(dot(slope,dFdx(bark_.xy))*r1+dot(slope,dFdy(bark_.xy))*r2)*.045);}`)}
 { const was=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>','// What light there is has come through leaves.\nreflectedLight.indirectDiffuse*=vec3(1.16,1.02,.70)*2.1;')}}
 m.customProgramCacheKey=()=>'bark of roots '+(/^(shore|lavender)$/.test(land)?0:land==='jungle'?1:2);return m
}
