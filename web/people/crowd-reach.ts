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
