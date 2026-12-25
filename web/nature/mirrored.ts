// What people have built over a water, upside down in it. The map that the reflection reads (web/wild-water.ts) knows
// trees and land, a red barn on a bridge it does not: under it lay nothing but sky. One thing a land is enough, the one
// that spans the lake or stands in it, and a few boxes that the mirrored ray is cut with. The ripples do the rest.
import * as T from 'three'
import type {Relief} from '../wild-relief'
import {riverOf} from '../../content/country'
import {stood} from './park'
type C=readonly [number,number,number]
// Middle along the thing and across it, half its length and depth, from this to that height over the water, its colour;
// `kind` 1 is a lattice that the sky shows through, `arch` the half width of an opening under it and how high that is.
type Block={a:number,b?:number,ha:number,hb:number,y0:number,y1:number,ink:C,kind?:1,arch?:readonly [number,number]}
const red:C=[.33,.052,.030],stone:C=[.33,.29,.22],shingle:C=[.155,.150,.140],verm:C=[.46,.060,.022],lacquer:C=[.035,.030,.028],schist:C=[.185,.175,.155]
export const most=7
const things:Record<string,(wide:number)=>readonly Block[]>={
 'Covered bridge':wide=>{const l=wide+2.75;return [
  {a:0,ha:l,hb:2.74,y0:1.30,y1:4.40,ink:red},{a:0,ha:l,hb:2.66,y0:4.40,y1:6.05,ink:[.17,.12,.08],kind:1},{a:0,ha:l+.55,hb:1.7,y0:6.0,y1:8.0,ink:shingle},
  ...[-1,1].map((e):Block=>({a:e*(l-1.1),ha:1.3,hb:2.95,y0:-.4,y1:1.7,ink:stone}))]},
 'Torii in the water':()=>[...[-1,1].map((e):Block=>({a:e*3.45,ha:.40,hb:.40,y0:-.3,y1:7.2,ink:verm})),...[-1,1].map((e):Block=>({a:e*3.6,ha:.20,hb:1.75,y0:-.3,y1:3.3,ink:verm})),
  {a:0,ha:4.6,hb:.14,y0:5.12,y1:5.58,ink:verm},{a:0,ha:5.3,hb:.26,y0:7.1,y1:7.85,ink:verm},{a:0,ha:5.7,hb:.42,y0:7.85,y1:8.35,ink:lacquer}],
 'Drovers’ bridge':wide=>{const a=Math.min(6.6,wide*.80),rise=a*.74;return [{a:0,ha:a+1.6,hb:1.3,y0:-.4,y1:rise+1.05,ink:schist,arch:[a,rise+.2]},...[-1,1].map((e):Block=>({a:e*(a+1.6+(wide+4.5-a-1.6)/2),ha:(wide+4.5-a-1.6)/2,hb:1.3,y0:-.4,y1:rise*.72+.5,ink:schist}))]}
}
export type Mirrored={defines:Record<string,number>,uniforms:Record<string,T.IUniform>}
export function mirrored(r:Relief):Mirrored{
 const s=stood.get(r)?.find(o=>things[o.mark.name]),v4=()=>new T.Vector4();if(!s)return {defines:{},uniforms:{}}
 const {f,r:river}=riverOf(r.c)!,size=(s.mark as {size?:number}).size??1,wide=river.wide(f.local(s.x,s.v)[0])/size,list=things[s.mark.name](wide).slice(0,most)
 const box=list.map(o=>v4().set(o.a,o.b??0,o.ha,o.hb).multiplyScalar(size)),tall=list.map(o=>v4().set(o.y0*size,o.y1*size,(o.arch?.[0]??0)*size,(o.arch?.[1]??1)*size)),ink=list.map(o=>v4().set(...o.ink as [number,number,number],o.kind??0))
 return {defines:{BUILT:list.length},uniforms:{builtAt:{value:v4().set(s.x,-s.v,Math.cos(s.face),Math.sin(s.face))},builtBox:{value:box},builtTall:{value:tall},builtInk:{value:ink}}}
}
export const mirroredShader=`
 #ifdef BUILT
 uniform vec4 builtAt,builtBox[BUILT],builtTall[BUILT],builtInk[BUILT];
 // Colour and cover of it where the ray from a point of the water meets it, and how far that is.
 vec4 builtIn(vec2 q,vec3 r,vec3 sun,vec3 key,float fill,out float far){
  far=1e5;vec2 d=q-builtAt.xy;float cs=builtAt.z,sn=builtAt.w;if(dot(d,d)>32400.)return vec4(0.);
  vec3 o=vec3(d.x*cs-d.y*sn,0.,d.x*sn+d.y*cs),v=vec3(r.x*cs-r.z*sn,r.y,r.x*sn+r.z*cs),i_=1./(v+vec3(step(abs(v.x),1e-5),step(abs(v.y),1e-5),step(abs(v.z),1e-5))*1e-5);vec4 c=vec4(0.);
  for(int i=0;i<BUILT;i++){vec4 b=builtBox[i],t=builtTall[i];vec3 lo=vec3(b.x-b.z,t.x,b.y-b.w),hi=vec3(b.x+b.z,t.y,b.y+b.w),x=(lo-o)*i_,y=(hi-o)*i_,n=min(x,y),m=max(x,y);float in_=max(n.x,max(n.y,n.z)),out_=min(m.x,min(m.y,m.z));
   if(in_>=out_||out_<=0.||in_>far)continue;in_=max(in_,0.);vec3 p=o+v*in_,w=in_==n.x?vec3(-sign(v.x),0.,0.):in_==n.y?vec3(0.,-sign(v.y),0.):vec3(0.,0.,-sign(v.z));
   if(t.z>0.&&length(vec2(p.x/t.z,p.y/t.w))<1.)continue;
   // The lattice lets the light through between its laths.
   if(builtInk[i].w>.5&&min(abs(fract((p.x+p.y)*.62)-.5),abs(fract((p.x-p.y)*.62)-.5))>.17)continue;
   vec3 N=vec3(w.x*cs+w.z*sn,w.y,-w.x*sn+w.z*cs);float board=.86+.22*fract(sin(floor(p.x*3.1)*12.9898+floor(p.y*2.3)*4.1)*43758.5);
   far=in_;c=vec4(builtInk[i].rgb*board*.3183*(key*max(0.,dot(N,sun))*.92+fill*.72),1.);}
  return c;
 }
 #endif
`
