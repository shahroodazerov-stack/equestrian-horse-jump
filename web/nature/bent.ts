// The brush of a fence gives way to the legs that go through it and springs back. The physics writes down every leg and
// the belly (web/physics/brush.ts: when, where, how deep, how fast), and this is only what the twigs make of it. All is a
// function of the tick, so a replay that goes back in time bends them again in the same way.
import * as T from 'three'
import {groundAt,type Course} from '../../content/courses'
import type {Through} from '../physics/brush'

const slots=8,lasting=4.2
// where: x and z of the page, seconds since the deepest moment, how far the twigs are bent (over 10: by the belly).
// goes: the direction, metres a second, and the height of the firm edge of the green in the world.
const where={value:Array.from({length:slots},()=>new T.Vector4(0,0,-99,0))},goes={value:Array.from({length:slots},()=>new T.Vector4(0,0,1,0))}
export const bentUniforms={bentAt:where,bentBy:goes}
// Tips reach `tall` metres over the firm edge. A leg bends what stands higher than its lowest point.
const tall=.20
export function bendBrush(c:Course,through:readonly Through[]|undefined,tick:number){
 let n=0
 if(through)for(let i=through.length-1;i>=0&&n<slots;i--){
  const t=through[i],age=(tick-t.at)/120;if(age>lasting)break
  if(t.from>tick+4)continue
  const pace=Math.hypot(t.vx,t.vv);if(pace<.3)continue
  const g=c.g[t.fence],deep=Math.min(1.25,(t.low+tall)/tall)
  where.value[n].set(t.x,-t.v,age,.25+.75*Math.max(0,deep)+(t.limb===4?10:0));goes.value[n++].set(t.vx/pace,-t.vv/pace,pace,groundAt(c,...g.p)+g.h)
 }
 for(let i=n;i<slots;i++){if(where.value[i].w===0)break;where.value[i].set(0,0,-99,0)}
}
// at: the place of the stem, tip: the height of the point over the ground of the world. Metres to push it, in the world.
export const bentShader=`
 uniform vec4 bentAt[${slots}],bentBy[${slots}];
 vec3 bent(vec3 p){
  vec3 o=vec3(0.);float shake=0.;
  for(int i=0;i<${slots};i++){
   vec4 a=bentAt[i],b=bentBy[i];if(a.w==0.)break;
   float up=clamp((p.y-b.w+.10)/.28,0.,1.3);if(up<=0.)continue;
   bool belly=a.w>9.;float much=belly?a.w-10.:a.w;vec2 d=p.xz-a.xy;float on=dot(d,b.xy),off=dot(d,vec2(-b.y,b.x)),wide=belly?.38:.155;
   if(abs(off)>1.2||abs(on)>2.)continue;
   // The leg comes to every twig at its own moment.
   float t=a.z-on/b.z,lean=smoothstep(-.045,.0,t)*(t<0.?1.:.80*exp(-t*2.9)*cos(t*14.)+.20*exp(-t*.6)),near=exp(-off*off/(wide*wide));
   float k=much*near*lean*pow(up,1.35);
   o.xz+=b.xy*k*.275+vec2(-b.y,b.x)*sign(off+1e-4)*much*exp(-abs(off)/.22)*lean*up*.045;o.y-=abs(k)*(.085+.12*up*abs(k));
   // The whole bundle shivers after it.
   shake+=much*step(0.,t)*exp(-abs(off)/.55-t*2.4)*sin(t*34.+p.x*7.+p.z*5.)*up;
  }
  return o+vec3(shake*.012,0.,shake*.009);
 }
`
