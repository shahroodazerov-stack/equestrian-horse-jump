// The air and the legs of a passing horse: plants beside the track are
// pushed aside, then swing back. One list serves every plant shader.
import * as T from 'three'

const steps=6
export const wake={value:Array.from({length:steps},()=>new T.Vector4(0,0,0,0))}
const trail:{x:number,z:number,t:number,k:number}[]=[]
export function follow(s:Float32Array){
 const t=s[0],last=trail.at(-1)
 if(last&&(t<last.t||t-last.t>240))trail.length=0
 const k=Math.min(1,s[4]/9)
 if(!trail.length||t-trail.at(-1)!.t>=22){trail.push({x:s[1],z:-s[2],t,k});if(trail.length>steps-1)trail.shift()}
 wake.value[0].set(s[1],-s[2],k,0);for(let i=1;i<steps;i++){const p=trail[trail.length-i];if(p)wake.value[i].set(p.x,p.z,p.k*Math.exp(-(t-p.t)/120*1.5),(t-p.t)/120);else wake.value[i].set(0,0,0,0)}
}
// Metres a stem at this place leans, x and z.
export const wakeShader=`
 #ifndef WAKE_
 #define WAKE_
 uniform vec4 wake[${steps}];
 vec2 bow(vec2 at){vec2 o=vec2(0.);for(int i=0;i<${steps};i++){vec4 w=wake[i];if(w.z<.02)continue;vec2 d=at-w.xy;float l=length(d),f=smoothstep(3.6,.5,l)*w.z;o+=d/max(l,.2)*f*(.72*cos(w.w*8.5)+.14*sin(w.w*21.+at.x*5.));}return o*min(1.,1.4/max(1.,length(o)*1.4));}
 #endif
`
