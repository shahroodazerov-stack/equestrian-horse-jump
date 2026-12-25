// What a horse feels shows in small things round the eye and the mouth. A worried one draws
// the skin over the eye up into a corner, with a ridge along it and fine lines above, a
// content one has it flat and round. Against a hard hand the chin is drawn up to a hard knob
// and the nostril is lifted. A horse that rests on three legs lets its lower lip hang.
// The numbers come from the mood (horse/reactions.ts, horse/life.ts) every time the coat is
// drawn, and nothing remembers the last picture.
import * as T from 'three'
import {clip} from '../mesh'
import type {Mood} from './reactions'
import {turned} from './creases'

const smooth=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
// x worry, y fights the hand, z how loose the lower lip hangs, w how far the skin of the
// eye is relaxed below what it is built with
export const slackFace=()=>new T.Vector4()
// How far the lower jaw is open, in radians. The lips stay shut while it moves a little.
const t={x:0,y:0},pairs=new WeakMap<T.Skeleton,[T.Bone,T.Bone]|null>()
export function gape(k:T.Skeleton){
 let q=pairs.get(k);if(q===undefined){const a=k.bones.find(b=>b.name==='Poll'),b=k.bones.find(b=>b.name==='Jaw');q=a&&b?[a,b]:null;pairs.set(k,q)}
 return q?Math.max(0,-turned(q[0],q[1],t).x*Math.PI/180):0
}
export function feel(o:T.Object3D|null,out:T.Vector4){
 let q=o;while(q&&!q.userData.way)q=q.parent
 const m=(q?.userData.way as {mood?:Readonly<Mood>}|undefined)?.mood;if(!m)return out.set(0,0,0,0)
 const flat=clip(-Math.min(m.ears[0],m.ears[1])),both=clip(-Math.max(m.ears[0],m.ears[1])),doze=smooth((m.lid-.12)/.26)*Math.max(m.rest[0],m.rest[1])
 const fight=clip(1.25*m.jaw*both+.6*m.jaw+.35*both*both-.3*m.puff)*(1-doze),yawn=m.jaw*m.lid
 const worry=smooth(1.15*m.white+.45*m.jaw+.35*flat+.25*m.clamp-.9*yawn)*(1-doze)
 return out.set(worry,smooth(fight-1.4*yawn),Math.max(doze,.35*clip(m.lid)*Math.max(m.rest[0],m.rest[1])),doze)
}
// Lips that work. A horse takes a thing from a flat hand with the upper lip alone, and that
// lip is as good as a finger: it goes long, to one side and round the thing. What the lips
// lie on presses them flat, and the feelers bend on it and spread.
//   now     x to which side, y how long, z how far round the thing, w how far the lower lip
//           comes, and below nought how far it is drawn up to the other while he chews
//   lies    two planes in the frame of the standing head, the first for what hangs on the
//           skull, the second for what goes with the lower jaw: a normal and how much it
//           counts, then a point and how far from it the thing reaches
export type Lips={now:T.Vector4,lies:[T.Vector4,T.Vector4,T.Vector4,T.Vector4]}
export const slackLips=():Lips=>({now:new T.Vector4(),lies:[new T.Vector4(0,1,0,0),new T.Vector4(0,0,0,.1),new T.Vector4(0,1,0,0),new T.Vector4(0,0,0,.1)]})
const resting=slackLips()
// The eye in millimetres: b back along the opening of the lids, u up from its middle.
const eye=`vec2 eyed(vec3 R){vec2 d=R.xy-vec2(1.2594,1.8473);return vec2(dot(d,vec2(-.911,.412)),dot(d,vec2(.412,.911)))*1000.;}`
// For the body before it is bent: where this point of the skin goes. jaw is how far it goes
// with the lower jaw.
export const facePars=`
 uniform vec4 faceNow,lipNow,lipOn[4];uniform float gapeNow;${eye}
 // Both lips at work. ahead_ runs from the corner of the mouth to its front, off_ away from the
 // line between the lips.
 vec3 lipWork(vec3 R,float jaw){
  vec2 q=R.xy-vec2(1.300,1.522);float ahead_=dot(q,vec2(.727,-.687)),off_=dot(q,vec2(.687,.727));
  float u=smoothstep(.052,.128,ahead_)*smoothstep(.088,.012,off_)*(1.-jaw),v=smoothstep(.055,.120,ahead_)*smoothstep(-.050,-.008,off_)*jaw;
  // The end of the lip goes farthest and the skin behind it follows.
  float tip=u*u;vec3 go=vec3(0.);
  go.xy+=vec2(.727,-.687)*(.0185*lipNow.y*tip*(1.-.35*smoothstep(.0,.045,abs(R.z)))+.006*abs(lipNow.x)*tip)+vec2(-.687,-.727)*(.0165*lipNow.z*tip*smoothstep(.115,.150,ahead_+.25*off_));
  go.z+=(.0270*lipNow.x-R.z*(.07*lipNow.y+.13*lipNow.z))*tip+.007*lipNow.x*u;
  go.xy+=vec2(.727,-.687)*.0125*max(0.,lipNow.w)*v+vec2(-.687,-.727)*(lipNow.w>0.?.0045:.0125)*lipNow.w*v;go.z+=(-.0070*lipNow.x-R.z*.12*max(0.,lipNow.w))*v;
  return go;}
 // What lies under them does not give way as much as they do.
 vec3 lipLies(vec3 p,vec3 root,float jaw){
  vec4 n=jaw>.5?lipOn[2]:lipOn[0],c=jaw>.5?lipOn[3]:lipOn[1];if(n.w<=0.)return vec3(0.);
  vec3 d=p-c.xyz;float e=dot(n.xyz,d);vec3 flat_=d-n.xyz*e;float push=.5*(sqrt(e*e+4e-6)-e)*n.w*smoothstep(1.,.72,length(flat_)/c.w);
  vec3 out_=p-root;out_-=n.xyz*dot(n.xyz,out_);
  return n.xyz*push+out_*min(1.,push*9.);}
 // The lower lip. It reaches up a finger's breadth to stay with the upper one.
 vec3 lipDrop(vec3 R,float jaw){
  float open_=gapeNow*length(R.xy-vec2(1.141,1.8475))*smoothstep(1.300,1.332,R.x)*jaw,under_=max(0.,1.522-.944*(R.x-1.300)-R.y)/.030;
  vec3 shut=vec3(.687,.727,0.)*open_*(1.-.85*smoothstep(.009,.030,open_))*exp(-under_*under_)*step(1.29,R.x);
  float u=smoothstep(1.342,1.390,R.x)*jaw;return shut+vec3(.002-.003*u,-.0105,0.)*faceNow.z*u*u;}
 vec3 faced(vec3 R,vec3 N,float jaw){
  if(R.x<1.15||R.y<1.38)return vec3(0.);
  vec3 go=vec3(0.);
  if(R.y>1.80&&abs(R.z)>.05){
   vec2 q=eyed(R),d=(q-vec2(-9.,27.))/vec2(15.,10.);float g=exp(-dot(d,d))*smoothstep(15.5,23.,q.y);
   go+=(vec3(.412,.911,0.)*.0088+N*.0026)*g*faceNow.x;
   d=(q-vec2(0.,25.))/vec2(20.,8.);go+=(vec3(-.412,-.911,0.)*.0016-N*.0007)*exp(-dot(d,d))*smoothstep(15.5,23.,q.y)*faceNow.w;
  }
  if(R.y<1.62){
   vec2 c=(R.xy-vec2(1.342,1.437))/vec2(.027,.024);go+=(vec3(-.0025,.0050,0.)+N*.0022)*exp(-dot(c,c))*smoothstep(.060,.030,abs(R.z))*jaw*faceNow.y;
   vec3 n=(R-vec3(1.4300,1.5170,sign(R.z)*.0560))/vec3(.030,.030,.030);go+=vec3(-.0028,.0044,0.)*exp(-dot(n,n))*faceNow.y;
   go+=lipDrop(R,jaw)+lipWork(R,jaw);if(lipOn[0].w>0.)go+=lipLies(R+go,vec3(1.375,1.470,0.),jaw);
  }
  return go;}
 // What lies behind the lips: how much of it goes with the lower one, or below nought with the
 // upper one. It stays a little farther in than the skin that hides it.
 vec3 lipInside(vec3 R,float hangs){
  float k=abs(hangs);if(k<.001)return vec3(0.);
  float jaw=step(0.,hangs);vec3 go=k*(lipWork(R,jaw)+(jaw>.5?lipDrop(R,1.):vec3(0.)));if(lipOn[0].w>0.)go+=k*lipLies(R+go,vec3(1.375,1.470,0.),jaw);
  float busy=min(1.,abs(lipNow.x)+abs(lipNow.y)+abs(lipNow.z));go.z-=R.z*.13*k*busy;return go+vec3(-.687,-.727,0.)*.0030*k*busy*(jaw>.5?1.:-1.);}
 float jawOf(float bone){return dot(skinWeight,1.-step(.5,abs(skinIndex-bone)));}
`
// For the coat: how high the skin stands here in metres. The ridge over the eye is a line
// with a corner in it, and the lines above it follow it.
export const faceLines=`
 uniform vec4 faceNow;${eye}
 float seg_(vec2 p,vec2 a,vec2 b){vec2 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
 float faceRise(vec3 R,float wave,float fine,float px){
  float up=0.;if(R.x<1.15||R.y<1.38)return 0.;
  if(R.y>1.80&&faceNow.x>.01&&abs(R.z)>.05){
   vec2 q=eyed(R)+vec2(0.,1.6*wave);vec2 top=vec2(-10.,31.);
   float side=min(seg_(q,vec2(-31.,13.),top),seg_(q,top,vec2(21.,23.))),over=step(0.,q.y-(q.x<top.x?mix(13.,31.,clamp((q.x+31.)/21.,0.,1.)):mix(31.,23.,clamp((q.x+10.)/31.,0.,1.))));
   float ends=smoothstep(-34.,-22.,q.x)*smoothstep(25.,8.,q.x),line=smoothstep(.0021,.0008,px);
   up+=faceNow.x*ends*(.0030*exp(-side*side/12.)-.0016*exp(-(side-6.)*(side-6.)/7.)*over
    +over*line*.00060*sin(side*1.45+2.*wave)*smoothstep(3.,7.,side)*smoothstep(22.,11.,side)
    -(1.-over)*line*.00035*sin(side*1.9)*smoothstep(1.,3.,side)*smoothstep(11.,6.,side));
  }
  if(R.y<1.62&&faceNow.y>.01){
   // The chin: a hard knob, dimpled like the skin of an orange.
   vec2 c=(R.xy-vec2(1.342,1.437))/vec2(.030,.024);float g=exp(-dot(c,c))*smoothstep(.060,.030,abs(R.z))*smoothstep(1.480,1.462,R.y);
   up+=faceNow.y*g*.0011*(cloud3(R*230.)+.5*cloud3(R*430.)-.75);
   // Behind and above the nostril the skin is pushed together.
   vec3 n=R-vec3(1.4236,1.5135,sign(R.z)*.0503);float r=length(n)*1000.,a=atan(n.y,-n.x);
   up+=faceNow.y*.00085*sin(r*.80+1.5*wave+.8*a)*smoothstep(20.,26.,r)*smoothstep(52.,34.,r)*smoothstep(-.3,.25,a)*smoothstep(2.2,1.5,a)*smoothstep(.0026,.0012,px);
  }
  return up;}
`
// Hairs and gums that go with the skin of the face. rest: the body has been bent into another.
export function withFace(m:T.Material,{face,gape,lips=resting}:{face:T.Vector4,gape:{value:number},lips?:Lips},jaw:number,rest:boolean,only=''){
 const old=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),name=key()
 m.onBeforeCompile=(shader,r)=>{
  old.call(m,shader,r);shader.uniforms.faceNow={value:face};shader.uniforms.gapeNow=gape;shader.uniforms.lipNow={value:lips.now};shader.uniforms.lipOn={value:lips.lies}
  const at=rest?'rest':'position'
  shader.vertexShader=(rest&&!/attribute vec3 rest/.test(shader.vertexShader)?'attribute vec3 rest;\n':'')+(only?`attribute float ${only};\n`:'')+facePars+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed+=${only?`lipInside(${at},${only})`:`faced(${at},vec3(0.),jawOf(${jaw}.))`};`)
 }
 m.customProgramCacheKey=()=>name+'-face3'+only+jaw+rest
 return m
}
