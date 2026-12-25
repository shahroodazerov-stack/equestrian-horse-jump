// One wind for everything that moves: water now, grass and trees next. It has
// a direction, a strength and gusts that travel over the land as patches. The
// same patch darkens the lake, bows the meadow and turns the leaves.
import * as T from 'three'

// Where the wind goes (compass-free: x and z of the world) and how strong it
// is: 0 a mirror, .5 a fair day, 1 a stiff breeze. The way is the one that
// breeze() in flora.ts has always used.
const winds:Record<string,readonly [number,number,number]>={
 // turn away from the usual way in degrees, strength, how much the gusts differ
 alps:[0,.42,.75],jungle:[18,.30,.7],shore:[0,.80,.45],autumn:[0,.30,1],blossom:[-14,.36,.85],lavender:[24,.5,.7],heather:[-10,.62,.8],bluegrass:[8,.40,.85]
}
export const breath:{value:T.Vector4}={value:new T.Vector4(.532,.847,.45,.8)}
export function setWind(land?:string){
 const [turn,force,gusty]=winds[land??'']??[0,.45,.8],a=1.01+turn*Math.PI/180
 // On the strand the waves come in from the sea, and so does the wind.
 if(land==='shore')breath.value.set(.26,.966,force,gusty);else breath.value.set(Math.cos(a),Math.sin(a),force,gusty)
 return breath
}
// Trees that have stood in it all their lives lean the way it goes: how far the top, in parts of its height,
// where the shore lies (world z) and how many metres inland it can still be seen. Nothing leans without a shore.
export const grown:{value:T.Vector4}={value:new T.Vector4(0,0,1,0)}
export const grownBy=(strand?:number)=>{grown.value.set(strand===undefined?0:.24,strand===undefined?0:-strand,260,0)}
// Gusts run at this many metres a second and are about this many metres long.
const run=6.4,long=52
const hash=(i:number,j:number)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
const patch=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+hash(i+1,j+1))*u*v}
// How hard it blows at a place (world x and z) and time in seconds: 0 to about
// 1.6 times the strength. Gusts are longer across the wind than along it.
export function gustAt(x:number,z:number,t:number){
 const w=breath.value,a=x*w.x+z*w.y-run*t,b=z*w.x-x*w.y,g=.68*patch(a/long,b/(long*1.7))+.32*patch(a/17+5,b/26+t*.05)
 const k=Math.min(1,Math.max(0,(g-.28)/.44)),s=k*k*(3-2*k);return w.z*(1-w.w+w.w*1.6*s)
}
// The same for a shader: `gustAt(p,t)` with p in world x and z. Give the
// material the uniform `breath` from this file and its own clock in seconds.
export const windShader=`
 #ifndef WIND_
 #define WIND_
 uniform vec4 breath;
 float windHash(ivec2 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u;h=(h^(h>>13u))*1274126177u;return float(h^(h>>16u))*2.3283064365e-10;}
 float windPatch(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 k=ivec2(i);uvec4 h=uvec4(k.x+ivec4(0,1,0,1))*374761393u+uvec4(k.y+ivec4(0,0,1,1))*668265263u;h=(h^(h>>13u))*1274126177u;vec4 w=vec4(h^(h>>16u))*2.3283064365e-10;vec2 r=mix(w.xz,w.yw,f.x);return mix(r.x,r.y,f.y);}
 float gustAt(vec2 p,float t){float a=dot(p,breath.xy)-${run.toFixed(1)}*t,b=dot(p,vec2(-breath.y,breath.x)),g=.68*windPatch(vec2(a/${long.toFixed(1)},b/${(long*1.7).toFixed(1)}))+.32*windPatch(vec2(a/17.+5.,b/26.+t*.05));return breath.z*(1.-breath.w+breath.w*1.6*smoothstep(.28,.72,g));}
 // Waves that a gust drives through long grass: ranks some metres apart, never straight and never even, a little faster than the gust. 0 where it is calm.
 float ranksAt(vec2 p,float t){float g=smoothstep(.72,1.38,gustAt(p,t)/max(breath.z,.05));if(g<.01)return 0.;vec2 w=vec2(dot(p,breath.xy)-${(run*1.3).toFixed(2)}*t,dot(p,vec2(-breath.y,breath.x)));w.x+=3.4*windPatch(w.yy/vec2(17.,17.)+3.);
  return g*(.30+.70*smoothstep(.36,.66,.62*windPatch(w/vec2(5.2,15.))+.38*windPatch(w/vec2(2.1,6.4)+9.)))*(.70+.50*min(1.,breath.z/.6));}
 #endif
`
