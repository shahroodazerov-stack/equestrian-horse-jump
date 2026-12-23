import * as T from 'three'

// Rings that open from each foot in the water. The pond's own surface bends
// with them, and froth gathers where the foot went in. Seconds of race time.
const lasting=2.3
const touch={value:Array.from({length:16},()=>new T.Vector4(0,0,-99,0))}
export const wakeUniform=touch
export function wakes(){
 type Touch={x:number,z:number,tick:number,force:number}
 let hits:Touch[]=[]
 function clear(){hits=[];for(const h of touch.value)h.set(0,0,-99,0)}
 clear()
 function add(x:number,z:number,_dir:number,tick:number,speed=5){
  hits.push({x,z,tick,force:Math.min(1.25,.4+.13*speed)})
  if(hits.length>16)hits.shift()
 }
 function update(now:number){
  hits=hits.filter(h=>now-h.tick<lasting*120)
  touch.value.forEach((t,i)=>{const h=hits[i];if(h&&now>=h.tick)t.set(h.x,h.z,h.tick/120,h.force);else t.set(0,0,-99,0)})
  return hits.length
 }
 return {add,update,clear}
}
export const wakeShader=`
 uniform vec4 touch[16];
 // Slope in xy, froth in z.
 vec3 wakeAt(vec2 p,float now){
  vec3 sum=vec3(0.);
  for(int i=0;i<16;i++){
   vec4 h=touch[i];float t=now-h.z;
   if(t<=0.||t>${lasting.toFixed(1)})continue;
   vec2 d=p-h.xy;float r=length(d)+.002,fade=1.-t/${lasting.toFixed(1)};
   if(r>1.9*t+.7)continue;
   // A short train of waves behind the leading ring.
   float o=r-.09-1.05*t,behind=o<0.?exp(-7.*o*o):exp(-60.*o*o);
   sum.xy+=d/r*(sin(27.*o)*behind*fade*sqrt(fade)*h.w*.58/(1.+.9*r));
   sum.z+=h.w*fade*fade*fade*exp(-r*r/(.012+.10*t))*smoothstep(0.,.05,t);
  }
  return sum;
 }`
