// A bearing taken from one body and given to another. The angles are the same, but somebody with longer arms or narrower shoulders then has the hands
// somewhere else: ten centimetres apart when they clap, in the air above the knee, beside the mouth. So the arms are bent anew, once for each
// pose, until the hands are where they were on the first body: as far from the middle between the shoulders, and turned the same way.
import {dot,less,long,middle,plus,swung,times,turn3} from './crowd-body'
import {carrier} from './crowd-pack'
const at=(list:ArrayLike<number>,b:number,n:number,from=0)=>Array.from({length:n},(_,c)=>list[from+b*n+c])
// Where the joints of a body are in a pose, from the hips, and how each bone is turned.
export function posed(joints:ArrayLike<number>,turns:ArrayLike<number>,from=0){
 const Q:number[][]=[],A:number[][]=[]
 for(let b=0;b<26;b++){const u=carrier[b],q=at(turns,b,4,from);if(u<0){Q[b]=q;A[b]=[0,0,0]}else{Q[b]=times(Q[u],q);A[b]=plus(A[u],turn3(Q[u],less(at(joints,b,3),at(joints,u,3))),1)}}
 return {Q,A}
}
const mid=(a:number[],b:number[])=>a.map((v,c)=>(v+b[c])/2),back=(q:number[])=>[-q[0],-q[1],-q[2],q[3]]
export function fitArms(turns:Float32Array,from:ArrayLike<number>,to:ArrayLike<number>,first=0,out=turns){
 const a=posed(from,turns,first),b=posed(to,turns,first),M=mid(a.A[8],a.A[9]),N=mid(b.A[8],b.A[9]),size=long(N)/long(M)
 for(let k=0;k<2;k++){
  const up=8+k,low=10+k,hand=12+k,S=b.A[up],J=(n:number)=>at(to,n,3)
  // It is the ball of the hand that lies on something, so a longer hand begins further back.
  const line=turn3(a.Q[hand],less(at(from,14+k,3),at(from,hand,3))),ball=plus(plus(N,less(plus(a.A[hand],line,1),M),size),turn3(a.Q[hand],less(J(14+k),J(hand))),-1)
  const upper=long(less(J(low),J(up))),lower=long(less(J(hand),J(low))),pole=less(b.A[low],mid(S,b.A[hand]));if(dot(pole,pole)<1e-6)pole[1]=-1
  const wrist=ball.slice(),elbow=middle(S,wrist,upper,lower,pole),q=swung(b.Q[up],less(b.A[low],S),less(elbow,S)),p=times(q,at(turns,low,4,first)),r=swung(p,turn3(p,less(J(hand),J(low))),less(wrist,elbow))
  const put=(bone:number,carries:number[],q_:number[])=>times(back(carries),q_).forEach((v,c)=>{out[first+bone*4+c]=v})
  put(up,b.Q[carrier[up]],q);put(low,q,r);put(hand,r,a.Q[hand])
 }
 return out
}

// ---- somebody who waits on a chair ----
// All of the crew have learned to sit from one man on a low stool: both hands over the knees, the back a little forward. On a chair his hips are higher, so
// the hands hung in the air, and two side by side were one man twice. Here are more ways to wait. Every hand lies on the leg of the one who has it.
//   lean  how far the back goes forward from there
//   hands for the left and the right one: how far down the thigh from the hip, how far in from it, how high over it, how far it turns in, how far it rolls onto its edge
type Way={lean:number,hands:[number,number,number,number,number][]}
const ways:Way[]=[
 {lean:0,hands:[[.93,.004,.082,.10,0],[.90,-.004,.082,.05,0]]},
 // The elbows on the thighs, the hands together between the knees.
 {lean:.46,hands:[[1.14,.108,.045,.25,1.25],[1.10,.110,.030,.25,1.25]]},
 // One on the knee, one across the thigh.
 {lean:-.05,hands:[[.96,.002,.082,.05,0],[.60,.035,.088,.55,.15]]},
 // Back in the chair, one hand in the other.
 {lean:-.24,hands:[[.50,.075,.092,.95,.10],[.53,.085,.114,.80,.15]]}]
const aboutZ=(a:number)=>[0,0,Math.sin(a/2),Math.cos(a/2)],aboutX=(a:number)=>[Math.sin(a/2),0,0,Math.cos(a/2)],aboutY=(a:number)=>[0,Math.sin(a/2),0,Math.cos(a/2)]
export function sitting(turns:ArrayLike<number>,first:number,J:ArrayLike<number>,way:number,drop=0){
 const t=Float32Array.from({length:104},(_,i)=>turns[first+i]),J3=(n:number)=>at(J,n,3),w=ways[way%ways.length],put=(bone:number,q:number[])=>q.forEach((v,c)=>{t[bone*4+c]=v})
 // The thighs come down for the higher seat, the shins stay upright: the feet are in front of the legs of the chair and not in them.
 for(let e=0;e<2;e++){const thigh=20+e,calf=22+e,was=at(t,thigh,4),R=aboutZ(-Math.asin(Math.min(.9,drop/long(less(J3(calf),J3(thigh)))))),now=times(R,was);put(thigh,now);put(calf,times(times(back(now),was),at(t,calf,4)))}
 for(const b of [1,2,3])put(b,times(aboutZ(-w.lean/3),at(t,b,4)));for(const b of [4,5])put(b,times(aboutZ(w.lean*.40),at(t,b,4)))
 const p=posed(J,t)
 w.hands.forEach(([down,inward,over,yaw,roll],e)=>{
  const s=e?1:-1,up=8+e,low=10+e,hand=12+e,hip=p.A[20+e],knee=p.A[22+e],leg=less(knee,hip),S=p.A[up],slope=Math.atan2(leg[1],Math.hypot(leg[0],leg[2])),flat=[-Math.sin(slope),Math.cos(slope),0]
  const ball=plus(plus(plus(hip,leg,down),flat,over),[0,0,-s],inward),is=turn3(p.Q[hand],less(J3(14+e),J3(hand))),dips=Math.atan2(is[1],Math.hypot(is[0],is[2])),faces=Math.atan2(-is[2]*s,is[0])
  // First the hand lies along the thigh, on the knee a little steeper, then it turns in and rolls.
  let H=times(aboutY(-s*faces),p.Q[hand]);H=times(aboutZ(slope-dips-(down>.8&&!roll?.30:.04)),H);H=times(aboutX(s*roll),H);H=times(aboutY(s*yaw),H)
  const wrist=less(ball,turn3(H,less(J3(14+e),J3(hand)))),upper=long(less(J3(low),J3(up))),lower=long(less(J3(hand),J3(low))),pole=[-.35,-.8,s*(roll?.35:.55)],elbow=middle(S,wrist,upper,lower,pole)
  const q=swung(p.Q[up],less(p.A[low],S),less(elbow,S)),r0=times(q,at(t,low,4)),r=swung(r0,turn3(r0,less(J3(hand),J3(low))),less(wrist,elbow))
  put(up,times(back(p.Q[carrier[up]]),q));put(low,times(back(q),r));put(hand,times(back(r),H))
 })
 return t
}
