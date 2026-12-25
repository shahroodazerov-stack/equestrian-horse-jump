// The lens beside him in the country, over all eight courses: how long he is hidden at most, by a landmark, a stall, a
// bank, a trunk, a bough, a cask or somebody who looks on. He goes along the line at 520 m/min, and the real cameraman
// films him. `before` is the lens that always stood six metres to his right. The lens behind him is asked as well.
//   npx tsx tests/light/passing.test.ts autumn   one land, with the places
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {roster} from '../../web/crowd'
import {landmarks} from '../../web/nature/landmarks'
import {markLanes} from '../../web/nature/lanes'
import {clearings,park} from '../../web/nature/park'
import {growRooms} from '../../web/nature/rooms'
import {buildRooms} from '../../web/nature/rooms-build'
import {between,solids,survey} from '../../web/view/passing'
import {cameraman,type Take} from '../../web/view/cameras'
import {seenAt} from '../../web/view/flank'
import {woods} from '../../web/wild'
import {relief} from '../../web/wild-relief'
const {hypot,sin,cos,atan2}=Math,only=process.argv[2]
// How long he may be hidden, in seconds. A trunk that passes is a third of a second. The longest is a cherry tree whose
// blossom hangs down to his own helmet over the way (1532, -764), and no lens finds a way round that.
const most={Trackside:.55,Grandstand:.62,Follow:1.05} as Record<string,number>,steps:Record<string,number>={}
const lenses=[['Trackside',3,1,1.25],['Grandstand',7,1.55,3.65],['Follow',0,0,0]] as const,longest:Record<string,number>={}
for(const c of trails){
 if(only&&c.land!==only)continue
 const r=relief(c)!,root=new T.Group(),trees:Parameters<typeof woods>[2] extends readonly (infer G)[]?G[]:never=[],open=clearings(r)
 roster.length=0;landmarks(root,r,false);markLanes(root,r,false);park(root,r,[],[],trees as never,false);const grown=growRooms(r,[...open],[...open],false);buildRooms(root,r,{value:0},false)
 const plan=[...woods(r,open,trees,false),...grown.plants],all=solids(root,c,plan as never,roster),t=performance.now(),way=survey(c,all),took=performance.now()-t,line:string[]=[]
 assert(way.x.length*5*4<120e3,'only lists of numbers are kept')
 for(const [name,cam,on,high] of lenses){
  const s=new Float32Array(200),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:0,speed:1,depth:1,side:0})),v=520/60
  let gone=0,i=1,yaw=atan2(c.route[1][0]-c.route[0][0],c.route[1][1]-c.route[0][1]),jerk=0,narrow=99,wide=0;const worst=[0,0],run=[0,0],hid=[0,0],where=['',''],places:string[]=[];let n=0
  const was:T.Vector3[]=[]
  for(let k=0;i<c.route.length;k++,gone+=v/60){
   while(i<c.route.length){const d=hypot(c.route[i][0]-c.route[i-1][0],c.route[i][1]-c.route[i-1][1]);if(gone<d)break;gone-=d;i++}
   if(i>=c.route.length)break
   const a=c.route[i-1],b=c.route[i],d=hypot(b[0]-a[0],b[1]-a[1])||1,x=a[0]+(b[0]-a[0])*gone/d,w=a[1]+(b[1]-a[1])*gone/d,goal=atan2(b[0]-a[0],b[1]-a[1]);yaw+=atan2(sin(goal-yaw),cos(goal-yaw))*.1
   s[0]=k*2;s[1]=x;s[2]=w;s[3]=yaw;s[4]=v;s[33]=r.height(x,w);s[19]=s[20]=-1;s[21]=99
   const {pos,fov}=crew.frame(c,{way:{}} as never,{s,dt:1/60,time:k/60,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:9,hindLens:false,turn:0,look:{head:0,eye:0}} as unknown as Take)
   const dx=sin(yaw),dz=-cos(yaw),stood=[x+dx*on-dz*6.4,s[33]+high,-w+dz*on+dx*6.4];stood[1]=Math.max(stood[1],r.height(stood[0],-stood[2])+1.1)
   n++;narrow=Math.min(narrow,hypot(pos.x-x,pos.z+w));wide=Math.max(wide,fov)
   // Two of chest, head and rider.
   ;[stood,[pos.x,pos.y,pos.z]].forEach((from,q)=>{
    if(!cam&&!q)return
    const now=seenAt.filter(([a,h])=>between(all,c,from,[x+dx*a,s[33]+h,-w+dz*a])>=0).length>1;if(now){hid[q]++;run[q]++;if(run[q]>worst[q]){worst[q]=run[q];where[q]=`${x.toFixed(0)}, ${(-w).toFixed(0)}`}}else{if(q&&run[q]>12)places.push(`${(run[q]/60).toFixed(2)} s at ${x.toFixed(0)}, ${(-w).toFixed(0)}`);run[q]=0}})
   was.push(new T.Vector3(pos.x-x,pos.y-s[33],pos.z+w).applyAxisAngle(new T.Vector3(0,1,0),yaw));if(was.length>13)was.shift()
   if(was.length>12)jerk=Math.max(jerk,was[12].clone().sub(was[6]).sub(was[6].clone().sub(was[0])).length()*100)
  }
  longest[name]=Math.max(longest[name]??0,worst[1]/60)
  line.push(`${name}${cam?` before ${(100*hid[0]/n).toFixed(1)}%, ${(worst[0]/60).toFixed(2)} s at ${where[0]};`:''} now ${(100*hid[1]/n).toFixed(1)}%, ${(worst[1]/60).toFixed(2)} s at ${where[1]||'no place'}, ${narrow.toFixed(1)} m near, lens ${wide.toFixed(0)}°, ${jerk.toFixed(0)} m/s²`)
  if(only)line.push('  '+places.join(', '))
  assert(worst[1]/60<=most[name],`${c.name}, ${name}: he is hidden for ${(worst[1]/60).toFixed(2)} s at ${where[1]}`)
  // It goes as softly as the lens behind him, who feels the same ground.
  steps[name]=jerk;if(name==='Follow')for(const o of ['Trackside','Grandstand'])assert(steps[o]<1.35*jerk+16,`${c.name}, ${o}: it jumps, ${steps[o].toFixed(0)} m/s²`)
  if(cam){assert(hid[1]<=hid[0],`${c.name}, ${name}: more hidden than before`);assert(narrow>2.9&&wide<72,`${c.name}, ${name}: the lens is too near`)}
 }
 console.log(`${c.name}, survey ${took.toFixed(0)} ms\n  `+line.join('\n  '))
}
console.log('passing: ok, hidden at most '+Object.entries(longest).map(([k,v])=>`${k} ${v.toFixed(2)} s`).join(', '))
