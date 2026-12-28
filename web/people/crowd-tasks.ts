// What people at an arena have in their hands and what they do with it: a rake one leans on, hands behind the back or in the pockets, a radio at
// the mouth, a long lens, a television camera on its legs or on the shoulder. Each is a function of the seconds and of the one who does it. It
// says where both hands grip, how the thing lies in them and how the body stands to it, and the engine finds the arms (Hold in
// engine/anim/crowd.h). Whoever draws the thing asks for `tool` at the same moment and has it in the hands.
// Forward, up from the ground, to the right, in metres of a body of size one.
import {recorded,signals} from './crowd-restless'
const {sin,cos,PI,hypot}=Math
export type Does='leans'|'behind'|'pockets'|'pocket'|'hips'|'radio'|'snaps'|'low'|'tripod'|'shoulder'
export type P3=[number,number,number]
export type Grip={at:P3,with:number,along:P3,curl:number,elbow:P3,fingers:P3}
export type Foot={at:P3,with:number,yaw:number,pitch:number,knee:number}
// `along` is the handle from its lower end up, the lens from the body to the glass; `up` the upper side of what has one.
export type Tool={at:P3,along:P3,up:P3}
export type Doing={hands:[Grip,Grip],feet:[Foot,Foot],lean:number,sway:number,twist:number,over:number,forth:number,sinks:number,yaw:number,pitch:number,tip:number,own:number,ease:number,rides:boolean,tool?:Tool}
// How high hips and shoulders are, how wide the shoulders, and where the head sits.
export type Build={hip:number,shoulder:number,wide:number,head:P3,ankle:number,apart:number}
export const buildOf=(J:ArrayLike<number>,floor:number):Build=>({hip:-floor,shoulder:J[25]-floor,wide:Math.abs(J[26]),head:[J[15],J[16]-floor,0],ankle:J[73]-floor,apart:Math.abs(J[74])})
const part=(x:number)=>x-Math.floor(x),clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},swell=(t:number,end:number,rise:number,fall:number)=>t<=0||t>=end?0:ease(t/rise)*ease((end-t)/fall),mix=(a:number,b:number,k:number)=>a+(b-a)*k
const grip=():Grip=>({at:[0,0,0],with:0,along:[0,1,0],curl:0,elbow:[-.4,-1,0],fingers:[0,0,0]}),foot=():Foot=>({at:[0,0,0],with:0,yaw:0,pitch:0,knee:0})
export const doing=():Doing=>({hands:[grip(),grip()],feet:[foot(),foot()],lean:0,sway:0,twist:0,over:0,forth:0,sinks:0,yaw:0,pitch:0,tip:0,own:0,ease:1,rides:false})
const set=(p:P3,x:number,y:number,z:number)=>{p[0]=x;p[1]=y;p[2]=z}
const hold=(g:Grip,at:P3,along:P3,curl:number,elbow:P3,fingers?:P3,w=1)=>{set(g.at,...at);set(g.along,...along);set(g.elbow,...elbow);set(g.fingers,...(fingers??[0,0,0]));g.curl=curl;g.with=w}
const held=(x:number,most:number)=>x/Math.sqrt(1+x*x/(most*most))
const real=new Float32Array(signals)
// One after the other out of a list, each for a while of its own and never two of a kind at the same second in two people.
const turnOf=(t:number,phase:number,long:number)=>{const u=t/(long*(.8+.5*part(phase*3.7)))+phase*7.3,k=Math.floor(u),x=sin(k*12.9898+phase*78.233)*43758.5453;return {of:x-Math.floor(x),t:(u-k)*long*(.8+.5*part(phase*3.7))}}
// `aim` is where the horse is, to the right, for whoever follows it with a lens: legs stay, everything above the hips goes round. `own` in the
// answer says how much the head belongs to the task, `rides` that the hands lie on the hips and go where those go. One of whom the crowd shows the mirror image still has the camera in the right hand: he asks
// with `mirror`, and gets hands and feet as his mirrored body wants them. The tool is always as it lies in the world.
export function does(what:Does,t:number,phase:number,b:Build,o:Doing,aim=0,mirror=false){
 o.lean=o.sway=o.twist=o.over=o.forth=o.sinks=o.yaw=o.pitch=o.tip=o.own=0;o.ease=1;o.rides=what==='behind'||what==='pockets'||what==='pocket'||what==='hips';o.tool=undefined;for(const k of [0,1]){o.hands[k].with=o.feet[k].with=0}
 const [L,R]=o.hands,q=part(phase*5.13),a=part(phase*2.71),sh=b.shoulder,h=b.hip,E=b.head
 recorded(real,t,phase,false)
 if(what==='leans'){
  // The rake stands on its head, a little in front of him and to one side. One hand lies over the other near the top, and what he shifts
  // from one leg to the other goes through the handle too.
  const side=a<.5?1:-1,top:P3=[.27+.05*q+.25*real[1],mix(sh-.10,sh+.03,q),side*(.05+.05*q)+.25*real[2]],low:P3=[.40+.10*q,.03,side*(.24+.10*a)],u:P3=[top[0]-low[0],top[1]-low[1],top[2]-low[2]],l=hypot(...u);u[0]/=l;u[1]/=l;u[2]/=l
  const on=(d:number):P3=>[top[0]-u[0]*d,top[1]-u[1]*d,top[2]-u[2]*d],upper=side>0?R:L,lower=side>0?L:R,s=side>0?1:-1
  // Either both fists round it, or the upper hand lies flat on the end.
  if(q>.55){hold(upper,on(-.012),[.35,-.05,-s],.45,[-.35,-.8,s*.9],[.6,-.5,-s*.2]);hold(lower,on(.15),u,1,[-.35,-.8,-s*.9],[.3,.2,s*.4])}
  else{hold(upper,on(.05),u,1,[-.35,-.8,s*.9],[.3,.2,-s*.4]);hold(lower,on(.17),u,1,[-.35,-.8,-s*.9],[.3,.2,s*.4])}
  o.lean=-.05-.05*q;o.over=-side*.022;o.tool={at:low,along:u,up:[0,0,side]}
 }else if(what==='behind'){
  // One hand holds the other by the wrist, in the small of the back.
  const s=a<.5?1:-1,y=h+.045+.03*q
  hold(s>0?R:L,[-.165,y,s*.005],[-.15,1,0],.55,[-.75,-.35,s*.8],[0,-.35,-s*.6]);hold(s>0?L:R,[-.150,y+.03,s*.055],[-.1,1,0],.35,[-.75,-.35,-s*.8],[0,-.35,s*.6]);o.lean=.03
 }else if(what==='pockets'||what==='pocket'){
  for(const s of what==='pockets'?[-1,1]:[a<.5?-1:1])hold(s>0?R:L,[.035,h-.055,s*(.125+.010*q)],[1,.30,-s*.10],.12,[-.85,-.25,s*(.55+.3*q)],[-.05,-1.6,-s*.10])
  o.lean=.02
 }else if(what==='hips'){
  for(const s of [-1,1])hold(s>0?R:L,[.02,h+.075,s*.165],[-.75,.25,-s*.35],.35,[-.45,-.15,s],[.5,-.4,-s*.35])
 }else if(what==='radio'){
  // It hangs from the hand until there is something to say. Then it goes up beside the mouth, and the eyes leave the ring.
  const n=turnOf(t,phase,17),say=n.of<.55?swell(n.t-1,3.2+3*q,.55,.7):0,s=a<.75?1:-1,g=s>0?R:L
  const rest:P3=[.17,h+.20,s*.17],up:P3=[E[0]+.125,E[1]-.075,s*.055],k=say,at:P3=[mix(rest[0],up[0],k)+.09*sin(PI*k),mix(rest[1],up[1],k),mix(rest[2],up[2],k)+s*.05*sin(PI*k)]
  hold(g,at,[mix(.5,.12,k),1,mix(-.1*s,.25*s,k)],.9,[-.35,-1,s*mix(.35,.75,k)],[mix(.5,-.25,k),0,-s*.55])
  o.pitch=-.10*say;o.yaw=s*.12*say;o.own=.5*say;o.tool={at,along:[mix(.5,.12,k),1,mix(-.1*s,.25*s,k)],up:[1,0,0]}
  hold(s>0?L:R,[.035,h-.055,-s*.13],[1,.30,s*.10],.12,[-.85,-.25,-s*.7],[-.05,-1.6,s*.10])
 }else if(what==='snaps'||what==='low'){
  // The long lens: the left hand carries it from below, the right one has the camera, the elbows are in and the eye is behind it.
  const n=turnOf(t,phase,23),down=n.of<.45?swell(n.t-2,4.5+3*q,.55,.6):0,k=1-down,eye:P3=[E[0]+.105,E[1]+.022,.022],at:P3=[mix(.21,eye[0]+.055,k),mix(sh-.20,eye[1],k),mix(.04,eye[2],k)],d:P3=[mix(.90,1,k),mix(-.42,-.03,k),0],l=hypot(...d);d[0]/=l;d[1]/=l
  hold(R,[at[0]+.005,at[1]-.012,at[2]+.085],[.25,1,-.1],.75,[-.25,-1,mix(.55,.40,k)],[1.7,-.3,-.5]);hold(L,[at[0]+.155*d[0],at[1]+.155*d[1]-.040,at[2]-.005],[1,d[1],.15],.6,[-.10,-1,-.25],[0,-.2,1.2])
  // For the low picture he goes down on the right knee; the left foot stands flat in front and the elbow rests on that knee.
  if(what==='low'){
   o.sinks=h-.50;o.forth=-.04;for(const g of o.hands)g.at[1]-=o.sinks;at[1]-=o.sinks
   const f=o.feet[0],r=o.feet[1];set(f.at,.31,b.ankle,-b.apart*.72);f.with=1;f.knee=.05;f.yaw=-.12;set(r.at,-.44,b.ankle+.075,b.apart*.75);r.with=1;r.pitch=1.0;r.knee=.10;r.yaw=.1
  }
  o.own=1;o.ease=.35;o.lean=what==='low'?-.10:.045*k;o.tip=-.05*k;o.pitch=-.50*down;o.tool={at,along:d,up:[-d[1],d[0],0]}
 }else if(what==='tripod'){
  // One hand on the bar that turns the head of the tripod, the other at the focus, the eye at the finder.
  const at:P3=[E[0]+.27,E[1]-.010,.03],d:P3=[1,-.05,0]
  hold(R,[at[0]-.16*d[0]+.02,sh-.20,at[2]+.17],[.75,.55,.1],1,[-.35,-.9,.75],[.5,.1,-.4]);hold(L,[at[0]+.10*d[0],at[1]-.05,at[2]-.115],[.55,.8,.1],.6,[-.1,-1,-.6],[.4,.2,.9])
  o.lean=-.075;o.over=.012*sin(t*.4+phase);o.own=1;o.ease=.4;o.tool={at,along:d,up:[0,1,0]}
 }else if(what==='shoulder'){
  // Seven kilos on the right shoulder. The body stands against them, the right hand is in the strap of the lens, the left one on the ring.
  const at:P3=[.06,sh+.155,.150],d:P3=[1,-.02,0]
  hold(R,[at[0]+.24,at[1]-.045,at[2]+.075],[1,.25,0],.7,[-.1,-1,.65],[.2,.5,-.7]);hold(L,[at[0]+.33,at[1]-.050,at[2]-.055],[1,.1,.1],.6,[0,-1,-.45],[.1,.2,1])
  o.sway=-.055;o.over=.014;o.lean=.03;o.tip=-.10;o.own=1;o.ease=.4;o.tool={at,along:d,up:[0,1,0]}
 }
 if(o.own===1&&aim){
  // Round with the horse, and never quite as far as it goes: past what a waist gives he waits for it to come back.
  const legs=what==='tripod'&&o.tool,a=held(aim,legs?.75:1),c=cos(a),s=sin(a),px=legs?legs.at[0]:0,pz=legs?legs.at[2]:0,turn=(v:P3)=>{const x=v[0];v[0]=x*c-v[2]*s;v[2]=x*s+v[2]*c}
  const round=(v:P3)=>{v[0]-=px;v[2]-=pz;turn(v);v[0]+=px;v[2]+=pz}
  for(const g of o.hands){round(g.at);turn(g.along);turn(g.elbow);turn(g.fingers)}
  if(o.tool){round(o.tool.at);turn(o.tool.along);turn(o.tool.up)}
  // A camera on legs stays where it stands. He goes round it: the hips to one side, and the back after them.
  if(legs){o.over-=.17*s;o.sway-=.20*s}
  o.twist+=a;o.yaw+=a
 }
 if(mirror){
  for(const pair of [o.hands,o.feet]){const k=pair[0];pair[0]=pair[1] as never;pair[1]=k as never}
  for(const g of o.hands)for(const v of [g.at,g.along,g.elbow,g.fingers])v[2]*=-1
  for(const f of o.feet){f.at[2]*=-1;f.yaw*=-1}
  o.over*=-1;o.sway*=-1;o.twist*=-1;o.yaw*=-1;o.tip*=-1
 }
 return o
}
