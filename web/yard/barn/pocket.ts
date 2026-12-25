// What comes out of the pocket, for an eye half an arm away from it: a carrot with its
// growth rings and the stub of its leaves, and a small apple with a stalk. Both lie with
// their middle in the origin, the carrot along x with its thin end at minus.
import * as T from 'three'

const {PI,sin,cos,exp,sqrt,max}=Math
// Rings of points round a line. `at` gives the middle and the radius of the ring and `bump` what a point adds to it.
function turned(rings:number,sides:number,at:(v:number)=>[x:number,y:number,z:number,r:number],bump:(v:number,a:number)=>number,tone:(v:number)=>number){
 const p:number[]=[],n:number[]=[],c:number[]=[],idx:number[]=[],e=1e-3
 const point=(v:number,a:number,o:T.Vector3)=>{const [x,y,z,r]=at(v),q=r*(1+bump(v,a));return o.set(x,y+q*cos(a),z+q*sin(a))}
 const o=new T.Vector3(),s=new T.Vector3(),t=new T.Vector3(),d=new T.Vector3()
 for(let i=0;i<=rings;i++)for(let k=0;k<=sides;k++){
  const v=i/rings,a=2*PI*k/sides;point(v,a,o);p.push(o.x,o.y,o.z)
  const w=Math.min(1-e,max(0,v-e/2));point(w+e,a,s);point(w,a,t);s.sub(t);point(v,a+e,t);point(v,a-e,d);t.sub(d);s.cross(t).negate()
  if(s.lengthSq()<1e-18)s.set(v<.5?-1:1,0,0);else s.normalize();n.push(s.x,s.y,s.z);c.push(v,tone(v),1,0)
 }
 for(let i=0;i<rings;i++)for(let k=0;k<sides;k++){const a=i*(sides+1)+k,b=a+sides+1;idx.push(a,a+1,b,b,a+1,b+1)}
 return {p,n,c,idx}
}
type Piece=ReturnType<typeof turned>
function joined(all:Piece[]){
 const g=new T.BufferGeometry(),p:number[]=[],n:number[]=[],c:number[]=[],idx:number[]=[]
 for(const q of all){const from=p.length/3;p.push(...q.p);n.push(...q.n);c.push(...q.c);idx.push(...q.idx.map(i=>i+from))}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(idx);return g
}
const noisy=(x:number,k:number)=>.5*sin(x*41.3+k)+.3*sin(x*83.1+1.7*k)+.2*sin(x*151.7+2.9*k)
export function carrotShape(){
 const long=.116
 const body=turned(110,40,v=>{
  // The thin end has been broken off, the thick one goes in round the leaves.
  const x=(v-.5)*long,blunt=sqrt(max(0,1-(1-Math.min(1,v/.035))**2)),crown=sqrt(max(0,1-max(0,(v-.925)/.075)**2)),r=(.0062+.0096*(1-(1-v)**1.75))*(.12+.88*blunt)*(.42+.58*crown)
  return [x,.0016*sin(v*4.1+.6),.0011*sin(v*5.7),r*(1+.020*noisy(v,1))]
 },(v,a)=>.018*sin(2*a+v*5)+.012*sin(3*a+1.3-v*9)+.010*sin(a*5+v*31)*noisy(v,3),()=>0)
 // What is left of the leaves: a ring of short green stubs.
 const stubs=Array.from({length:9},(_,i)=>{
  const a=i*2.4,out=.0009+.0034*sqrt(i/9),h=.0045+.0035*((i*.618)%1),lean=.35*out/.0043
  return turned(6,8,v=>[long*.5-.0012+h*v,(out+lean*h*v)*cos(a),(out+lean*h*v)*sin(a),.00125*(1-.18*v)*(v>.98?.05:1)],()=>0,()=>1)
 })
 return joined([body,...stubs])
}
export function appleShape(){
 const R=.0265
 // From the flower to the stalk, five soft ribs that are strongest at the flower.
 const body=turned(60,56,v=>{
  const t=v*PI,x=-R*.93*cos(t)+.0068*exp(-((t/.36)**2))-.0100*exp(-(((t-PI)/.40)**2));return [x,0,0,R*sin(t)*(1+.075*sin(t)**2*(1+.35*cos(t)*-1))]
 },(v,a)=>(.030*(1-v)+.010)*cos(5*a+.4)*(.35+.65*(1-v))+.014*sin(a+1)+.010*sin(2*a),()=>0)
 const stalk=turned(14,9,v=>[R*.93-.0095+.0215*v,.0038*v*v,.0016*v*v,.00085+.00055*exp(-((v/.10)**2))+.0006*exp(-(((v-1)/.09)**2))*(v>.995?.05:1)],()=>0,()=>1)
 return joined([body,stalk])
}
