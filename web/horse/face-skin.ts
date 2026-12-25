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
import {bodyOf,type Build} from './build'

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
// What stands in the face of this horse when it feels nothing: the corner over a worried eye, a lip that hangs.
export const restingFace=(b:Readonly<Build>)=>[.62*b.worry,.22*Math.max(0,-b.lip)*b.worry,.85*b.slack,.45*Math.max(0,b.lid)] as const
export function feel(o:T.Object3D|null,out:T.Vector4){
 let q=o;while(q&&!q.userData.way)q=q.parent
 const own=bodyOf((o as T.SkinnedMesh).skeleton),m=(q?.userData.way as {mood?:Readonly<Mood>}|undefined)?.mood,rest=own.worry||own.slack||own.lid?restingFace(own):undefined
 if(!m)return rest?out.fromArray(rest):out.set(0,0,0,0)
 const flat=clip(-Math.min(m.ears[0],m.ears[1])),both=clip(-Math.max(m.ears[0],m.ears[1])),doze=smooth((m.lid-.12)/.26)*Math.max(m.rest[0],m.rest[1])
 const fight=clip(1.25*m.jaw*both+.6*m.jaw+.35*both*both-.3*m.puff)*(1-doze),yawn=m.jaw*m.lid
 const worry=smooth(1.15*m.white+.45*m.jaw+.35*flat+.25*m.clamp-.9*yawn)*(1-doze)
 out.set(worry,smooth(fight-1.4*yawn),Math.max(doze,.35*clip(m.lid)*Math.max(m.rest[0],m.rest[1])),doze)
 // Asleep nobody worries, and with the bit held hard no lip hangs.
 return rest?out.set(Math.max(out.x,rest[0]*(1-.8*doze)),Math.max(out.y,rest[1]*(1-doze)),Math.max(out.z,rest[2]*(1-out.y)),Math.max(out.w,rest[3]*(1-out.x))):out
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
 uniform vec4 faceNow,liveNow,lipNow,lipOn[4];uniform float gapeNow;${eye}
 float hill_(vec3 d){return exp(-dot(d,d));}
 // An open mouth, 0 to 1. Along the line of the lips and down from it, in metres.
 float agape(){return smoothstep(.012,.036,gapeNow*.455);}
 vec2 lipAt(vec3 R){vec2 q=R.xy-vec2(1.300,1.522);return vec2(dot(q,vec2(.727,-.687)),-dot(q,vec2(.687,.727)));}
 // With the jaw the lower lip comes away from the upper one and hangs before the teeth, a round soft cushion, and the upper
 // one is drawn up from its own. lipLift is what the rim of the gums behind it does, below nought the rim of the lower lip.
 // Its front piece, below -2.5, goes deep behind a lip that hangs from shut teeth too: the neck shone through under the gum.
 vec3 lipLift(vec3 R,float up){
  float o_=agape(),hung_=step(up,-.001)*smoothstep(.15,.75,faceNow.z);if(max(o_,hung_)<=0.)return vec3(0.);float s_=lipAt(R).x,back_=.0075*smoothstep(.116,.147,s_);
  return (up>0.?o_*up*vec3(vec2(.687,.727)*.0085*smoothstep(.074,.132,s_)-vec2(.727,-.687)*back_,0.):vec3(o_*vec2(.687,.727)*.0036*min(1.,-up),max(o_,.2*hung_)*R.z*.066*(up<-2.5?1.9:-up)))
   -step(up,-2.5)*(vec3(.687,.727,0.)*(.0068*max(smoothstep(.012,.020,gapeNow*.455),hung_)+.0045*smoothstep(.85,1.,faceNow.z)*(1.-o_)+.0100*o_)+vec3(.727,-.687,0.)*.0020*o_);}
 vec3 lipOpen(vec3 R,float jaw){
  float o_=agape();if(o_<=0.)return vec3(0.);vec2 q=lipAt(R);
  vec3 in_=vec3(clamp(q.x,.040,.096),.0150-.0050*smoothstep(.010,.045,abs(R.z)),clamp(R.z,-.024,.024)),d_=vec3(q,R.z)-in_;float l_=length(d_);
  d_*=max(0.,.0200-l_)/max(l_,.001)*jaw*smoothstep(-.0010,.0080,q.y)*smoothstep(.045,.085,q.x);
  // The edge where the skin ends is tucked in under the rim that mouth.ts lays round it.
  float tuck_=step(.5,jaw)*(1.-smoothstep(.0010,.0065,q.y))*smoothstep(.006,.022,q.x);d_+=tuck_*vec3(-.0045*smoothstep(.104,.120,q.x),.0010,-.075*R.z);
  return o_*vec3(d_.x*vec2(.727,-.687)-d_.y*vec2(.687,.727),d_.z)+(1.-jaw)*smoothstep(-.045,-.002,q.y)*lipLift(R,1.);}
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
  vec3 shut=vec3(.687,.727,0.)*open_*(1.-smoothstep(.009,.030,open_))*exp(-under_*under_)*step(1.29,R.x);
  float u=smoothstep(1.342,1.390,R.x)*jaw;
  // Open it falls away from the teeth and its edge rolls back.
  vec2 q_=lipAt(R);shut-=agape()*jaw*exp(-max(0.,q_.y)*22.)*(vec3(.600,.790,0.)*.0085*smoothstep(.066,.115,q_.x)+vec3(.727,-.687,0.)*.0095*smoothstep(.098,.126,q_.x));return shut+vec3(.002-.003*u,-.0105,0.)*faceNow.z*u*u;}
 vec3 faced(vec3 R,vec3 N,float jaw){
  if(R.x<1.15||R.y<1.38)return vec3(0.);
  vec3 go=vec3(0.);float side=R.z<0.?-1.:1.;vec3 A=vec3(R.xy,abs(R.z));
  // He bites on the bit (face-life.ts): the big muscle of the cheek rises and draws the skin down with it, and the
  // hollow over the eye fills.
  if(liveNow.w>.001&&A.z>.03&&R.x<1.29)go+=liveNow.w*((N*.0030+vec3(.0010,-.0026,0.))*hill_((R-vec3(1.200,1.715,R.z))/vec3(.050,.080,1.))+N*.0034*hill_((R-vec3(1.206,1.908,R.z))/vec3(.021,.018,1.)));
  if(R.y>1.80&&abs(R.z)>.05){
   vec2 q=eyed(R),d=(q-vec2(-9.,27.))/vec2(15.,10.);float g=exp(-dot(d,d))*smoothstep(15.5,23.,q.y);
   go+=(vec3(.412,.911,0.)*.0088+N*.0026)*g*faceNow.x;
   d=(q-vec2(0.,25.))/vec2(20.,8.);go+=(vec3(-.412,-.911,0.)*.0016-N*.0007)*exp(-dot(d,d))*smoothstep(15.5,23.,q.y)*faceNow.w;
  }
  if(R.y<1.62){
   vec2 c=(R.xy-vec2(1.342,1.437))/vec2(.027,.024);go+=(vec3(-.0025,.0050,0.)+N*.0022)*exp(-dot(c,c))*smoothstep(.060,.030,abs(R.z))*jaw*faceNow.y;
   // The nostril opens as a comma does that turns into a drop: the thin wing behind goes back and out, the top is drawn
   // up, the cushion in front gives way.
   if(R.x>1.36&&A.z>.018){
    // At rest the wing lies forward over the hole and leaves a comma, its upper end turned in; from the first strides on it is as built.
    float open_=liveNow.x-.25-.36*(1.-smoothstep(.22,.62,liveNow.x)),wing_=hill_((A-vec3(1.3985,1.5070,.0560))/vec3(.0155,.0240,.0220));
    go+=open_*(wing_*vec3(-.0108,.0020,.0085*side)+hill_((A-vec3(1.4080,1.5350,.0540))/vec3(.020,.013,.020))*vec3(-.0028,.0082,.0030*side)
     +hill_((A-vec3(1.4120,1.4865,.0450))/vec3(.018,.010,.020))*vec3(.0004,-.0045,.0016*side)+hill_((A-vec3(1.4320,1.5170,.0540))/vec3(.013,.018,.016))*vec3(.0018,.0016,-.0022*side));
    go+=liveNow.y*wing_*vec3(.0010,.0006,.0042*side);
   }
   // The upper lip twitches, up or to one side.
   go+=(1.-jaw)*hill_((R-vec3(1.430,1.474,0.))/vec3(.040,.026,.050))*(max(0.,liveNow.z)*vec3(.0012,.0052,0.)+min(0.,liveNow.z)*vec3(0.,-.0012,.0044));
   // Against a hard hand the corner of the mouth is pulled back.
   go+=faceNow.y*hill_((A-vec3(1.306,1.502,.046))/vec3(.020,.016,.024))*vec3(-.0042,.0026,0.);
   vec3 n=(R-vec3(1.4300,1.5170,sign(R.z)*.0560))/vec3(.030,.030,.030);go+=vec3(-.0028,.0044,0.)*exp(-dot(n,n))*faceNow.y;
   go+=lipDrop(R,jaw)+lipOpen(R,jaw)+lipWork(R,jaw);if(lipOn[0].w>0.)go+=lipLies(R+go,vec3(1.375,1.470,0.),jaw);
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
 float lidFold_=0.;
 float faceRise(vec3 R,float wave,float fine,float px){
  float up=0.;if(R.x<1.15||R.y<1.38)return 0.;
  // Round the eye the skin is loose and lies in folds that are always there: a deep one close over the lid, a softer one a
  // finger higher that runs out towards the temple, the start of a third under the brow, a bag under the lower lid, and
  // short wrinkles from the corner of the eye towards the nose. Between two folds it swells. Narrower than two pixels
  // they would be a shimmer, so from farther away they are broader and flatter.
  if(R.y>1.77&&abs(R.z)>.045&&px<.0036){
   vec2 l_=eyed(R)+vec2(0.,1.3*wave);float r_=length(l_/vec2(29.,17.)),near_=smoothstep(.0036,.0011,px),w_=max(.050,px*62.),over_l=smoothstep(-.20,.30,l_.y/17.),under_l=smoothstep(.10,-.40,l_.y/17.);
   vec4 at_=(vec4(r_)-vec4(1.33+.0016*l_.x,1.74+.0060*l_.x,2.20-.0030*l_.x,1.60))/(w_*vec4(1.,1.3,1.6,1.4)),in_=exp(-at_*at_)*vec4(1.,.85,.55,.50);
   in_*=vec4(over_l*smoothstep(-36.,-20.,l_.x)*smoothstep(36.,20.,l_.x),over_l*smoothstep(-34.,-12.,l_.x)*smoothstep(44.,20.,l_.x),over_l*smoothstep(-34.,-16.,l_.x)*smoothstep(14.,-4.,l_.x),under_l*smoothstep(-28.,-10.,l_.x)*smoothstep(30.,10.,l_.x));
   float swell_=exp(-pow(at_.x-2.6,2.)*.4)*over_l*.5+exp(-pow(at_.y-2.6,2.)*.4)*over_l*.4;
   vec2 c_=l_-vec2(-34.,-7.);float fan_=smoothstep(3.,-4.,c_.x)*smoothstep(-20.,-9.,c_.x)*smoothstep(13.,5.,abs(c_.y+.25*c_.x)),ray_=pow(.5+.5*cos((c_.y+.35*c_.x)*(1.15+.02*c_.x)+5.*wave+.06*c_.x*c_.x),3.)*fan_*smoothstep(.0016,.0007,px)*(.35+.65*smoothstep(-.3,.3,wave));
   lidFold_=near_*min(1.,dot(in_,vec4(1.))+.35*ray_);up+=near_*(.0007*swell_-.0012*dot(in_,vec4(1.))-.0005*ray_);
  }
  // The vein that comes round the edge of the jaw, climbs before the cheek to the corner of the eye and sends a branch to the
  // nostril. The skin there is as thin as silk.
  if(R.y<1.84&&R.y>1.56&&abs(R.z)>.022&&px<.0036){
   vec2 v_=R.xy+.0022*wave*vec2(1.,-.6);float d_=min(min(seg_(v_,vec2(1.212,1.610),vec2(1.262,1.700)),seg_(v_,vec2(1.262,1.700),vec2(1.296,1.812))),min(seg_(v_,vec2(1.262,1.700),vec2(1.332,1.662)),seg_(v_,vec2(1.332,1.662),vec2(1.384,1.592))));
   up+=.00095*exp(-d_*d_/.0000062)*smoothstep(.0036,.0016,px)*smoothstep(.022,.034,abs(R.z));
  }
  if(R.y>1.80&&faceNow.x>.01&&abs(R.z)>.05){
   vec2 q=eyed(R)+vec2(0.,1.6*wave);vec2 top=vec2(-10.,31.);
   float side=min(seg_(q,vec2(-31.,13.),top),seg_(q,top,vec2(21.,23.))),over=step(0.,q.y-(q.x<top.x?mix(13.,31.,clamp((q.x+31.)/21.,0.,1.)):mix(31.,23.,clamp((q.x+10.)/31.,0.,1.))));
   float ends=smoothstep(-34.,-22.,q.x)*smoothstep(25.,8.,q.x),line=smoothstep(.0021,.0008,px);
   up+=faceNow.x*ends*(.0030*exp(-side*side/12.)-.0016*exp(-(side-6.)*(side-6.)/7.)*over
    +over*line*.00060*sin(side*1.45+2.*wave)*smoothstep(3.,7.,side)*smoothstep(22.,11.,side)
    -(1.-over)*line*.00035*sin(side*1.9)*smoothstep(1.,3.,side)*smoothstep(11.,6.,side));
  }
  // Behind the nostril a crease runs from the foot of the wing down to the edge of the upper lip, with the soft pad before it.
  if(R.y<1.525&&R.y>1.455&&R.x>1.35&&px<.0036){
   vec2 v_=R.xy+.0012*wave*vec2(1.,.4);float d_=min(seg_(v_,vec2(1.3930,1.5080),vec2(1.3815,1.4880)),seg_(v_,vec2(1.3815,1.4880),vec2(1.3835,1.4690)))*1000.,front_=smoothstep(-2.,5.,(R.x-1.3825)*1000.),far_=smoothstep(.0036,.0014,px)*smoothstep(.026,.038,abs(R.z))*smoothstep(1.458,1.472,R.y);
   up+=far_*(-.0008*exp(-d_*d_/9.)+.0006*front_*exp(-(d_-6.)*(d_-6.)/14.));
  }
  if(R.y<1.62&&faceNow.y>.01){
   // The corner of the mouth is drawn into three or four short upright folds.
   vec2 m_=(R.xy-vec2(1.300,1.503))*1000.;float back_=-dot(m_,vec2(.80,-.60)),along_=dot(m_,vec2(.60,.80));
   up+=faceNow.y*.00095*sin(back_*1.05+.0040*along_*along_+wave)*smoothstep(1.,5.,back_)*smoothstep(24.,12.,back_)*smoothstep(17.,6.,abs(along_-2.))*smoothstep(.0024,.0011,px);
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
export function withFace(m:T.Material,{face,gape,live,lips=resting}:{face:T.Vector4,gape:{value:number},live:T.Vector4,lips?:Lips},jaw:number,rest:boolean,only=''){
 const old=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),name=key()
 m.onBeforeCompile=(shader,r)=>{
  old.call(m,shader,r);shader.uniforms.faceNow={value:face};shader.uniforms.gapeNow=gape;shader.uniforms.liveNow={value:live};shader.uniforms.lipNow={value:lips.now};shader.uniforms.lipOn={value:lips.lies}
  const at=rest?'rest':'position'
  shader.vertexShader=(rest&&!/attribute vec3 rest/.test(shader.vertexShader)?'attribute vec3 rest;\n':'')+(only?`attribute float ${only};\n`:'')+facePars+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed+=${only?`lipInside(${at},${only})`:`faced(${at},vec3(0.),jawOf(${jaw}.))`};`)
  if(only)shader.vertexShader='attribute float lifts;\n'+shader.vertexShader.replace('#include <project_vertex>','{vec3 far_=lipLift('+at+',lifts);transformed+=far_;}\n vColor.rgb*=mix(.42,1.,agape());\n#include <project_vertex>')
 }
 m.customProgramCacheKey=()=>name+'-face5'+only+jaw+rest
 return m
}
