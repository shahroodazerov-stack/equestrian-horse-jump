// How somebody sits who has no chair: on the slope of a bank, down on the grass or on a rug. The hips are a hand above the ground, the feet lie on it, and
// what the arms do follows from the legs: round the knees, over them, on the grass behind the back. Everybody has another two of these ways, and changes
// every other minute. The bearing of the back, the neck and the head comes from the way the same person sits on a seat.
import {about,cross,less,long,middle,onto,swung,times,turn3} from './crowd-body'
import {carrier} from './crowd-pack'
import {posed} from './crowd-reach'
const {min,floor}=Math
// The seat of a chair is this much higher than the ground. A guest on the grass is set down by it, and with them their picture, their hat and their scarf.
export const seatHigh=.42
const hips=.53-seatHigh
type V=number[]
// Metres and radians for the left and the right leg, z counted outwards. `keeps`: the foot stays square to the shin instead of flat on the ground.
type Leg={x:number,z:number,up:number,pole:V,keeps?:boolean,toes?:number}
// The ball of a hand: `on` the shin or the knee of its own side, on the grass so far behind the shoulder, or at a place from the hips. `nose`: how far the fingers point down, `yaw`: in, `roll`: onto the edge.
type Arm={on?:'shin'|'knee'|'grass',at:V,nose:number,yaw:number,roll:number,pole:V}
// `tilt`: how far the pelvis rolls back. `lean`: where the neck ends up over it, forwards or back, however straight they sit on a chair.
type Way={tilt:number,lean:number,legs:[Leg,Leg],arms:[Arm,Arm]}
const knee=(x:number,z:number):Leg=>({x,z,up:.075,pole:[.1,1,.20]}),out=(x:number,z:number,up=.055):Leg=>({x,z,up,pole:[.05,1,.35],keeps:true,toes:.42}),crossed=(x:number,z:number):Leg=>({x,z,up:.055,pole:[.42,.16,1],keeps:true,toes:.5}),
 behind=(x:number,z:number,yaw:number):Arm=>({on:'grass',at:[x,.022,z],nose:0,yaw,roll:0,pole:[-1,.1,.35]})
const ways:readonly Way[]=[
 // Arms round the knees, one hand in the other.
 {tilt:.30,lean:.27,legs:[knee(.50,.115),knee(.47,.125)],arms:[{on:'shin',at:[.080,.012,.035],nose:.1,yaw:1.35,roll:1.35,pole:[-.1,-.6,1]},{on:'shin',at:[.105,-.020,.030],nose:.1,yaw:1.35,roll:1.35,pole:[-.1,-.6,1]}]},
 // Forearms over the knees, the hands hang down between them.
 {tilt:.24,lean:.20,legs:[knee(.55,.17),knee(.50,.19)],arms:[{on:'knee',at:[.125,.030,.10],nose:.75,yaw:.55,roll:.35,pole:[-.2,-.3,1]},{on:'knee',at:[.100,.040,.09],nose:.6,yaw:.75,roll:.30,pole:[-.2,-.3,1]}]},
 // Back on both hands, the legs out in front, one foot over the other.
 {tilt:.40,lean:-.50,legs:[out(.80,.02),out(.82,.02,.135)],arms:[behind(-.10,.05,-2.5),behind(-.12,.07,-2.2)]},
 // Cross-legged, the hands together over the feet.
 {tilt:.10,lean:.14,legs:[crossed(.30,-.10),crossed(.215,-.115)],arms:[{at:[.25,.155,.020],nose:.35,yaw:.95,roll:.25,pole:[-.3,-.6,.8]},{at:[.275,.190,.015],nose:.35,yaw:1.15,roll:.20,pole:[-.3,-.6,.8]}]},
 // One knee up with an arm over it, the other leg out, a hand in the grass behind.
 {tilt:.30,lean:-.40,legs:[knee(.44,.10),out(.79,.13)],arms:[{on:'knee',at:[.105,.050,.035],nose:.5,yaw:.35,roll:.1,pole:[-.2,-.2,1]},behind(-.09,.06,-2.4)]}]
export const waysToSit=ways.length
const aboutX=(a:number)=>about([1,0,0],a),aboutY=(a:number)=>about([0,1,0],a),aboutZ=(a:number)=>about([0,0,1],a),back=(q:V)=>[-q[0],-q[1],-q[2],q[3]],near=(v:V,k:number)=>v.map(x=>x*k)
// `fall`: how many metres the ground goes down on one metre before the feet. Without `hands` the arms stay with what they are doing: clapping, or a telephone.
export function grounded(turns:ArrayLike<number>,first:number,J:ArrayLike<number>,way:number,fall:number,hands:boolean){
 const t=Float32Array.from({length:104},(_,i)=>turns[first+i]),J3=(n:number)=>[J[n*3],J[n*3+1],J[n*3+2]],w=ways[way%ways.length],get=(b:number)=>[t[b*4],t[b*4+1],t[b*4+2],t[b*4+3]],put=(b:number,q:V)=>q.forEach((v,c)=>{t[b*4+c]=v}),ground=(x:number)=>-hips-fall*x
 // The pelvis rolls back, the back comes forward over it, and the head stays where it looks.
 const was=posed(J,turns,first),lies=(p:{A:V[]})=>Math.atan2(p.A[4][0],p.A[4][1]),tilt=hands?w.tilt:min(.22,w.tilt),lean=hands?w.lean:lies(was)
 put(0,times(aboutZ(tilt),get(0)));let p=posed(J,t),bent=0
 for(let i=0;i<6;i++){const d=(lean-lies(p))*.55;bent+=3*d;for(const b of [1,2,3])put(b,times(aboutZ(-d),get(b)));p=posed(J,t)}
 for(const b of [4,5])put(b,times(aboutZ((bent-tilt)/2),get(b)))
 p=posed(J,t);const knees:V[]=[],feet:V[]=[]
 for(let e=0;e<2;e++){
  const s=e?-1:1,thigh=20+e,calf=22+e,foot=24+e,l=w.legs[e],H=p.A[thigh],K0=less(p.A[calf],H),F0=less(p.A[foot],p.A[calf]),long1=long(less(J3(calf),J3(thigh))),long2=long(less(J3(foot),J3(calf))),k=(long1+long2)/.84
  const at=[l.x*k,ground(l.x*k)+l.up,l.z*k*s],K=middle(H,at,long1,long2,[l.pole[0],l.pole[1],l.pole[2]*s]),dir=less(K,H),shin=less(at,K)
  // A knee is a hinge: the thigh turns until its axis lies across both bones. A leg cut in two that is only swung wrings the trousers.
  const q=times(onto(near(K0,1/long(K0)),near(cross(K0,F0),1/long(cross(K0,F0))),near(dir,1/long(dir)),near(cross(dir,shin),1/long(cross(dir,shin)))),p.Q[thigh]),r0=times(q,get(calf)),r=swung(r0,turn3(r0,less(J3(foot),J3(calf))),shin)
  const flat=times(aboutZ(-fall),was.Q[foot]),f=l.keeps?times(about(near(cross(dir,shin),-1/long(cross(dir,shin))),-(l.toes??0)),times(r,get(foot))):flat
  put(thigh,times(back(p.Q[carrier[thigh]]),q));put(calf,times(back(q),r));put(foot,times(back(r),f));knees[e]=K;feet[e]=at
 }
 if(!hands)return t
 p=posed(J,t)
 for(let e=0;e<2;e++){
  const s=e?-1:1,up=8+e,low=10+e,hand=12+e,a=w.arms[e],S=p.A[up],K=knees[e],F=feet[e]
  const ball=a.on==='shin'?[K[0]+(F[0]-K[0])*.30+a.at[0],K[1]+(F[1]-K[1])*.30+a.at[1],a.at[2]*s]:a.on==='knee'?[K[0]+a.at[0],K[1]+a.at[1],K[2]-a.at[2]*s]:a.on==='grass'?[S[0]+a.at[0],ground(S[0]+a.at[0])+a.at[1],S[2]+a.at[2]*s]:[a.at[0],ground(a.at[0])+a.at[1],a.at[2]*s]
  // The hand as it was, laid straight ahead and level, then turned.
  const is=turn3(p.Q[hand],less(J3(14+e),J3(hand))),faces=Math.atan2(-is[2]*s,is[0]);let h=times(aboutY(-s*faces),p.Q[hand]);h=times(aboutZ(-Math.atan2(is[1],Math.hypot(is[0],is[2]))),h);h=times(aboutX(s*a.roll),h);h=times(aboutZ(-a.nose),h);h=times(aboutY(s*a.yaw),h)
  const wrist=less(ball,turn3(h,less(J3(14+e),J3(hand)))),upper=long(less(J3(low),J3(up))),lower=long(less(J3(hand),J3(low))),elbow=middle(S,wrist,upper,lower,[a.pole[0],a.pole[1],a.pole[2]*s])
  const q=swung(p.Q[up],less(p.A[low],S),less(elbow,S)),r0=times(q,get(low)),r=swung(r0,turn3(r0,less(J3(hand),J3(low))),less(wrist,elbow))
  put(up,times(back(p.Q[carrier[up]]),q));put(low,times(back(q),r));put(hand,times(back(r),h))
 }
 return t
}
// Each has two ways, and turns from one to the other about every minute and a half.
export const wayAt=(phase:number,now:number)=>{const x=phase*7.31%1,first=x<.30?0:x<.52?1:x<.72?2:x<.86?3:4,then=(first+1+floor(phase*3.17%1*(ways.length-1)))%ways.length,u=now/(70+50*(phase*2.7%1))+phase*5,n=floor(u),k=min(1,(u-n)*40),e=k*k*(3-2*k);return {is:n%2?then:first,was:n%2?first:then,e}}
