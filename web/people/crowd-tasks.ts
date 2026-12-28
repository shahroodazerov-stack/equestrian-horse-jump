// What people at an arena have in their hands and what they do with it: a rake one leans on, hands behind the back or in the pockets, a radio at
// the mouth, a long lens, a television camera on its legs or on the shoulder. Each is a function of the seconds and of the one who does it. It
// says where both hands grip, how the thing lies in them and how the body stands to it, and the engine finds the arms (Hold in
// engine/anim/crowd.h). Whoever draws the thing asks for `tool` at the same moment and has it in the hands.
// Forward, up from the ground, to the right, in metres of a body of size one.
import {recorded,signals} from './crowd-restless'
import {data,takes,taskSignals,tasksRate} from './crowd-tasks-data'
const {sin,cos,PI,hypot}=Math
export type Does='leans'|'behind'|'pockets'|'pocket'|'hips'|'radio'|'snaps'|'low'|'tripod'|'shoulder'|'rakes'|'sweeps'|'lifts'|'carries'|'leads'
export type P3=[number,number,number]
export type Grip={at:P3,with:number,along:P3,curl:number,elbow:P3,fingers:P3}
export type Foot={at:P3,with:number,yaw:number,pitch:number,knee:number}
// `along` is the handle from its lower end up, the lens from the body to the glass; `up` the upper side of what has one.
export type Tool={at:P3,along:P3,up:P3}
export type Doing={hands:[Grip,Grip],feet:[Foot,Foot],lean:number,sway:number,twist:number,swing:number,over:number,forth:number,sinks:number,yaw:number,pitch:number,tip:number,own:number,ease:number,rides:boolean,tool?:Tool}
// How high hips and shoulders are, how wide the shoulders, and where the head sits.
export type Build={hip:number,shoulder:number,wide:number,head:P3,ankle:number,apart:number}
export const buildOf=(J:ArrayLike<number>,floor:number):Build=>({hip:-floor,shoulder:J[25]-floor,wide:Math.abs(J[26]),head:[J[15],J[16]-floor,0],ankle:J[73]-floor,apart:Math.abs(J[74])})
const part=(x:number)=>x-Math.floor(x),clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},swell=(t:number,end:number,rise:number,fall:number)=>t<=0||t>=end?0:ease(t/rise)*ease((end-t)/fall),mix=(a:number,b:number,k:number)=>a+(b-a)*k
const grip=():Grip=>({at:[0,0,0],with:0,along:[0,1,0],curl:0,elbow:[-.4,-1,0],fingers:[0,0,0]}),foot=():Foot=>({at:[0,0,0],with:0,yaw:0,pitch:0,knee:0})
export const doing=():Doing=>({hands:[grip(),grip()],feet:[foot(),foot()],lean:0,sway:0,twist:0,swing:0,over:0,forth:0,sinks:0,yaw:0,pitch:0,tip:0,own:0,ease:1,rides:false})
const set=(p:P3,x:number,y:number,z:number)=>{p[0]=x;p[1]=y;p[2]=z}
const hold=(g:Grip,at:P3,along:P3,curl:number,elbow:P3,fingers?:P3,w=1)=>{set(g.at,...at);set(g.along,...along);set(g.elbow,...elbow);set(g.fingers,...(fingers??[0,0,0]));g.curl=curl;g.with=w}
const held=(x:number,most:number)=>x/Math.sqrt(1+x*x/(most*most))
const real=new Float32Array(signals)
// One after the other out of a list, each for a while of its own and never two of a kind at the same second in two people.
const turnOf=(t:number,phase:number,long:number)=>{const u=t/(long*(.8+.5*part(phase*3.7)))+phase*7.3,k=Math.floor(u),x=sin(k*12.9898+phase*78.233)*43758.5453;return {of:x-Math.floor(x),t:(u-k)*long*(.8+.5*part(phase*3.7))}}
// How somebody goes down for what lies low, from ten recordings of people who pick a box up and put it on a shelf (CMU subject 115): six did it from
// the back and four from the knees. By how high the hands are, in legs: hips back, hips down, back bent, chin down. The recordings end at .45, where the
// box was; for a pole on the ground both ways go on as far as the arms need.
const stoops=[[[.95,0,0,0,0],[.45,-.18,-.20,1.45,-.95],[.05,-.19,-.55,1.62,-.90]],[[.95,0,0,0,0],[.40,-.07,-.50,.52,-.35],[.05,-.09,-.74,.98,-.45]]]
export function stoop(high:number,knees:boolean,to:number[]){
 const l=stoops[knees?1:0],[a,b]=high>l[1][0]?[l[0],l[1]]:[l[1],l[2]],k=clip((a[0]-high)/(a[0]-b[0]));for(let c=0;c<4;c++)to[c]=mix(a[c+1],b[c+1],k);return to
}
const low_=[0,0,0,0]
// Two at a fallen pole, seconds after they stand in front of it: down in one, up to the belt in the next, then out to the cup and in. `high` is where the
// cup is and `lies` where the pole is before, both from the ground. Whoever moves the pole asks here for how far ahead of the feet and how high it is.
export const lifted=4.3
export function poleAt(t:number,high:number,lies=.06,belt=.86):[number,number]{
 const up=ease((t-1.25)/1.05),out=ease((t-2.15)/.85),down=ease((t-3.1)/.45),over=max_(high+.05,lies),y=mix(mix(lies,belt,up),over,out)-(over-high)*down,near=.30-.06*sin(PI*clip((t-1.25)/1.9))
 return [near+.14*(1-.8*clip((high-1.1)/.45))*clip((high-.35)/.5)*out,y]
}
const max_=Math.max
// What was recorded of people at work, as it goes round (tools/assets/people/tasks.py). `now_` gets the signals of one moment.
let kept:Float32Array|undefined,leftUp=false
const uppers:Record<number,boolean>={}
const now_=new Float32Array(taskSignals)
export function take(what:string,t:number,phase:number){
 kept??=Float32Array.from(new Int16Array(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer),v=>v/8192)
 const mine=takes.filter(q=>q[0]===what).length;let k=Math.floor(part(phase*3.31)*mine),from=0,n=0;for(const [name,long] of takes){if(name===what&&k--===0){n=long;break}from+=long}
 // Between the pictures as a curve and not from corner to corner. No two begin at the same place, or work equally fast.
 const u=part(t*tasksRate*(.92+.16*part(phase*7.7))/n+phase*1.9)*n,i=Math.floor(u),f=u-i,row=(q:number)=>(from+(q+n)%n)*taskSignals,[a,b_,c,d]=[row(i-1),row(i),row(i+1),row(i+2)],w=[-.5*f+f*f-.5*f*f*f,1-2.5*f*f+1.5*f*f*f,.5*f+2*f*f-1.5*f*f*f,-.5*f*f+.5*f*f*f]
 // Which hand is the upper one is a habit, and does not change where both are level for a moment.
 if(!(from in uppers)){let q=0;for(let i=0;i<n;i++)q+=kept[(from+i)*taskSignals+10]-kept[(from+i)*taskSignals+13];uppers[from]=q>0}leftUp=uppers[from]
 for(let j=0;j<taskSignals;j++)now_[j]=w[0]*kept[a+j]+w[1]*kept[b_+j]+w[2]*kept[c+j]+w[3]*kept[d+j]
 return now_
}
// `aim` is where the horse is, to the right, for whoever follows it with a lens: legs stay, everything above the hips goes round. `own` in the
// answer says how much the head belongs to the task, `rides` that the hands lie on the hips and go where those go. One of whom the crowd shows the mirror image still has the camera in the right hand: he asks
// with `mirror`, and gets hands and feet as his mirrored body wants them. The tool is always as it lies in the world.
export function does(what:Does,t:number,phase:number,b:Build,o:Doing,aim=0,mirror=false,since=0,high=1.1,lies=.06){
 o.lean=o.sway=o.twist=o.swing=o.over=o.forth=o.sinks=o.yaw=o.pitch=o.tip=o.own=0;o.ease=1;o.rides=what==='behind'||what==='pockets'||what==='pocket'||what==='hips';o.tool=undefined;for(const k of [0,1]){o.hands[k].with=o.feet[k].with=0}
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
 }else if(what==='lifts'){
  const [x,y]=poleAt(since,high,lies,h-.03),go=ease(since/1.1),gone=ease((since-3.6)/.7),w=ease(since/.6)*(1-gone),yh=mix(h*.95,y,go)*(1-gone)+mix(y,h*.9,gone)*gone,[bk,dn,le,pi]=stoop(yh/h,a<.4,low_)
  // Both hands from above, a little wider than the hips.
  for(const s_ of [-1,1])hold(s_>0?R:L,[mix(x-.10,x,go)-.12*gone,yh+.01,s_*.19],[0,0,-s_],mix(.35,1,ease((since-.8)/.3))*(1-gone),[-.7,-.5,s_*.7],[.35,-.5,0],w)
  // The feet stay, and the heels leave the ground of whoever goes down in the knees.
  const tip=.55*clip((-dn-.30)/.4);for(const s_ of [-1,1]){const f=o.feet[s_>0?1:0];set(f.at,s_*(q-.5)*.12+.02*tip,b.ankle+.11*sin(tip),s_*b.apart*.95);f.with=ease(w*1.5);f.pitch=tip;f.yaw=s_*.12;f.knee=.35*clip(-dn*2)}
  o.forth=bk*h;o.sinks=-dn*h;o.lean=-.9*le-.10*ease((since-2.2)/.8)*(1-gone);o.pitch=pi*.35;o.own=clip(2*w);o.ease=1-w;o.tool={at:[x,y,0],along:[0,0,1],up:[0,1,0]}
 }else if(what==='carries'){
  // One at each end, the pole at arm's length beside the thigh. The other arm swings, and the body leans away from the load.
  const s_=a<.5?-1:1,at:P3=[.05,h-.075,s_*.235];hold(s_>0?R:L,at,[1,.02,0],1,[-.6,-.6,s_*.6],[0,-1,-s_*.15]);o.sway=-s_*.045;o.over=-s_*.010;o.rides=true;o.tool={at,along:[1,0,0],up:[0,1,0]}
 }else if(what==='leads'){
  // On the left of the horse: the right hand on the rope a hand's breadth under the chin, the rest of it in the left one before the belt.
  const at:P3=[.22+.03*q,sh-.16+.05*q+.012*sin(t*3.1+phase),.30];hold(R,at,[.10,1,.25],1,[-.45,-1,.45],[.7,.1,.2]);hold(L,[.19,h+.10,-.02],[-.2,.35,1],.9,[-.4,-.9,-.7],[.5,0,.5]);o.sway=-.012;o.tool={at,along:[.35,.75,.55],up:[0,1,0]}
 }else if(what==='rakes'||what==='sweeps'){
  // The back bends over the hips, whichever way they are turned.
  const v=take(what,t,phase),s=h-b.ankle,g=(k:number):P3=>[v[k]*s,b.ankle+v[k+1]*s,v[k+2]*s],pull=what==='rakes'?.86:.78,near=(p:P3):P3=>[v[0]*s+(p[0]-v[0]*s)*pull,p[1]+.04,v[2]*s+(p[2]-v[2]*s)*pull],l=near(g(9)),r=near(g(12)),top=leftUp?l:r,low=leftUp?r:l,u:P3=[top[0]-low[0],top[1]-low[1],top[2]-low[2]],n=hypot(...u)||1
  // The forearm often lies along the handle, so the fingers are told to come round it from outside. The handle goes through both fists down to the ground. Where it meets it, and not too flat, lies the head.
  {
   // As flat as the handle is long.
   const y=Math.max(u[1]/n,(low[1]-.03)/(what==='rakes'?1.36:1.18)),k=Math.sqrt(1-y*y)/(hypot(u[0],u[2])||1);u[0]*=k;u[2]*=k;u[1]=y
  }
  const on=(d:number):P3=>[low[0]+u[0]*d,low[1]+u[1]*d,low[2]+u[2]*d],down=(low[1]-.03)/u[1],upper=top===l?L:R,lower=top===l?R:L,out=top===l?-1:1,flat=hypot(u[0],u[2])||1,round_=(k:number):P3=>[-u[2]/flat*k,0,u[0]/flat*k]
  hold(upper,on(n),u,1,[-.45,-.8,out*.8],round_(out*1.3));hold(lower,on(0),u,1,[-.40,-.9,-out*.7],round_(-out*1.3))
  o.forth=v[0]*s;o.sinks=-v[1]*s;o.over=v[2]*s;o.lean=v[4]*sin(v[6])-.92*v[3]*cos(v[6]);o.sway=v[4]*cos(v[6])+.92*v[3]*sin(v[6]);o.twist=v[5]/.65;o.swing=v[6];o.pitch=v[7]+.62*v[3];o.yaw=v[8]-v[6];o.own=1;o.ease=0
  for(const k of [0,1]){const f=o.feet[k],e=15+5*k;set(f.at,...g(e));f.with=1;f.yaw=v[e+3];f.pitch=v[e+4];f.knee=.12}
  o.tool={at:on(-down),along:u,up:[0,1,0]}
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
 if(o.own===1&&aim&&what!=='rakes'&&what!=='sweeps'){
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
  o.over*=-1;o.sway*=-1;o.swing*=-1;o.twist*=-1;o.yaw*=-1;o.tip*=-1
 }
 return o
}
