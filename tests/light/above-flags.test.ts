// The lens beside him in the country: how often the flag of a fence covers his head, his chest or
// his rider. He goes along the line of every course at 520 m/min. `before` is the lens that always
// stayed where it was.
//   npx tsx tests/light/above-flags.test.ts
import assert from 'node:assert/strict'
import * as T from 'three'
import {xc,type Course} from '../../content/courses'
import {trails} from '../../content/country'
import {heightOn} from '../../web/wild-relief'
import {flagsOf,overFlags} from '../../web/view/above-flags'
import {cameraman,type Take} from '../../web/view/cameras'
import {bodyAt,seenAt} from '../../web/view/flank'
const {hypot,abs,sin,cos}=Math
// The flags as they hang: the edge at the post, the free edge, the height of the ground under them.
const cloths=(c:Course)=>c.g.flatMap(g=>[-1,1].map(s=>{const at=(o:number)=>[g.p[0]+g.d[1]*s*(g.w/2+o),-(g.p[1]-g.d[0]*s*(g.w/2+o))],[x,z]=at(.14),[p,q]=at(.5);return {x,z,p,q,y:heightOn(c,x,-z)+(g.k?1.68:2.25)}}))
function covers(f:ReturnType<typeof cloths>[number],from:T.Vector3,to:number[]){
 // Where the line of sight goes through the plane in which the flag hangs.
 const ex=f.p-f.x,ez=f.q-f.z,dx=to[0]-from.x,dz=to[2]-from.z,det=dx*ez-dz*ex;if(abs(det)<1e-6)return false
 const t=((f.x-from.x)*ez-(f.z-from.z)*ex)/det,u=((f.x-from.x)*dz-(f.z-from.z)*dx)/det;if(t<=.02||t>=.95)return false
 const y=from.y+(to[1]-from.y)*t-f.y;return u>-.1&&u<1&&abs(y)<.125||u>-.1&&u<.1&&y<.12
}
// Metres before him, up and to his right, as in cameras.ts.
const lenses=[['Trackside',3,1,1.25,6.4],['Grandstand',7,1.55,3.65,6.4],['Portrait',5,3.82,1.56,-3.9]] as const
for(const [name,cam,ahead,high,right] of lenses){
 let n=0,hid=0,old=0,top=0,jerk=0,most=0,was_=0
 for(const c of [xc,...trails]){
  const list=cloths(c),s=new Float32Array(64),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:0,speed:1,depth:1,side:0})),lift=overFlags(),v=520/60
  assert.equal(flagsOf(c).length>=list.length,true)
  let way=0,i=1,yaw=Math.atan2(c.route[1][0]-c.route[0][0],c.route[1][1]-c.route[0][1]),was=0,rate=0
  for(let k=0;i<c.route.length;k++,way+=v/30){
   while(i<c.route.length){const d=hypot(c.route[i][0]-c.route[i-1][0],c.route[i][1]-c.route[i-1][1]);if(way<d)break;way-=d;i++}
   if(i>=c.route.length)break
   const a=c.route[i-1],b=c.route[i],d=hypot(b[0]-a[0],b[1]-a[1])||1,x=a[0]+(b[0]-a[0])*way/d,w=a[1]+(b[1]-a[1])*way/d,goal=Math.atan2(b[0]-a[0],b[1]-a[1]);yaw+=Math.atan2(sin(goal-yaw),cos(goal-yaw))*.2
   s[0]=k*4;s[1]=x;s[2]=w;s[3]=yaw;s[4]=v;s[33]=heightOn(c,x,w);s[19]=s[20]=-1
   const {pos}=crew.frame(c,{} as never,{s,dt:1/30,time:k/30,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:9,hindLens:false,turn:0,look:{head:0,eye:0}} as unknown as Take)
   const dx=sin(yaw),dz=-cos(yaw),stood=new T.Vector3(x+dx*ahead-dz*right,s[33]+high,-w+dz*ahead+dx*right),up=lift(c,s,stood,k===0)
   const near=list.filter(f=>hypot(f.x-x,f.z+w)<9),spots=(l:typeof seenAt|typeof bodyAt)=>l.map(([on,h])=>[x+dx*on,s[33]+h,-w+dz*on]),face=spots(seenAt),all=[...face,...spots(bodyAt)]
   const is=(at:T.Vector3)=>near.some(f=>[face[1],face[2]].some(p=>covers(f,at,p))),share=(at:T.Vector3)=>all.filter(p=>near.some(f=>covers(f,at,p))).length/all.length
   n++;if(is(pos))hid++;if(is(stood))old++;most=Math.max(most,share(pos));was_=Math.max(was_,share(stood))
   top=Math.max(top,up);if(k>2)jerk=Math.max(jerk,abs((up-was)*30-rate)*30);rate=(up-was)*30;was=up
  }
 }
 console.log(`${name}: a flag covers his head or his rider in ${hid} of ${n} pictures, before in ${old}, at most ${(100*most).toFixed(0)}% of the pair, before ${(100*was_).toFixed(0)}%. The lens goes up ${top.toFixed(1)} m, with ${jerk.toFixed(0)} m/s² at most`)
 assert.ok(hid<=3&&hid<=old,`${name}: a flag before his head`);assert.ok(top<=2&&jerk<25,`${name}: the lens jumps`)
}
