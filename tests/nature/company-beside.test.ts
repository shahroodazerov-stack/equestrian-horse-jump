// The lens that goes along beside him (Trackside, Grandstand: replays and the television of open country) and the plants of
// nature/company.ts. They lie in one batch, so wild.ts tells the runner of web/view/passing.ts where each one stands. He goes
// along each course at 520 m/min, the real cameraman films him, and in every sixtieth of a second each plant is asked whether
// it hides two of chest, head and rider. Without that word a heliconia stood before him for 1.7 seconds.
//   npx tsx tests/nature/company-beside.test.ts jungle   one land; BARE=1 without that word
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {roster} from '../../web/crowd'
import {companyOf} from '../../web/nature/company'
import {kinds} from '../../web/nature/company-shapes'
import {clearings} from '../../web/nature/park'
import {growRooms} from '../../web/nature/rooms'
import {solids,survey} from '../../web/view/passing'
import {cameraman,type Take} from '../../web/view/cameras'
import {seenAt} from '../../web/view/flank'
import {beside,woods} from '../../web/wild'
import {relief} from '../../web/wild-relief'
const {hypot,sin,cos,atan2,floor}=Math,only=process.argv[2]?.split(','),most=.5;console.warn=()=>{}
for(const c of trails){
 if(only&&!only.includes(c.land!))continue
 const r=relief(c)!,open=clearings(r);roster.length=0
 const grown=growRooms(r,[...open],[...open],false),plan=[...woods(r,open,[],false),...grown.plants];survey(c,solids(new T.Group(),c,[...plan,...(process.env.BARE?[]:beside(r,false))] as never,roster))
 const cells=new Map<string,{x:number,v:number,w:number,t:number,what:string}[]>(),key=(x:number,v:number)=>floor(x/4)+','+floor(v/4)
 for(const f of companyOf(r,false)){if(f.over)continue;const k=key(f.x,f.v),o={x:f.x,v:f.v,w:kinds[f.kind].wide*f.s*.7,t:f.tall,what:`${f.kind} at metre ${f.m.toFixed(0)}`},l=cells.get(k);if(l)l.push(o);else cells.set(k,[o])}
 for(const [name,cam] of [['Trackside',3],['Grandstand',7]] as const){
  const s=new Float32Array(200),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:0,speed:1,depth:1,side:0})),v=520/60
  let gone=0,i=1,yaw=atan2(c.route[1][0]-c.route[0][0],c.route[1][1]-c.route[0][1]),n=0,all=0,run=0,longest=0,where=''
  for(let k=0;i<c.route.length;k++,gone+=v/60){
   while(i<c.route.length){const d=hypot(c.route[i][0]-c.route[i-1][0],c.route[i][1]-c.route[i-1][1]);if(gone<d)break;gone-=d;i++}
   if(i>=c.route.length)break
   const a=c.route[i-1],b=c.route[i],d=hypot(b[0]-a[0],b[1]-a[1])||1,x=a[0]+(b[0]-a[0])*gone/d,w=a[1]+(b[1]-a[1])*gone/d,goal=atan2(b[0]-a[0],b[1]-a[1]);yaw+=atan2(sin(goal-yaw),cos(goal-yaw))*.1
   s[0]=k*2;s[1]=x;s[2]=w;s[3]=yaw;s[4]=v;s[33]=r.height(x,w);s[19]=s[20]=-1;s[21]=99
   const {pos}=crew.frame(c,{way:{}} as never,{s,dt:1/60,time:k/60,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:9,hindLens:false,turn:0,look:{head:0,eye:0}} as unknown as Take),dx=sin(yaw),dz=-cos(yaw);n++
   const hid=seenAt.map(([ahead,h])=>{const X=x+dx*ahead,V=w-dz*ahead,Y=s[33]+h;for(let u=.04;u<.93;u+=.06){const px=pos.x+(X-pos.x)*u,pv=-pos.z+(V+pos.z)*u,y=pos.y+(Y-pos.y)*u-r.height(px,pv);for(let e=-1;e<=1;e++)for(let g=-1;g<=1;g++)for(const o of cells.get(key(px+4*e,pv+4*g))??[])if(o.t>y&&hypot(o.x-px,o.v-pv)<o.w)return o.what}return ''}).filter(Boolean)
   if(hid.length>1){all++;if(++run>longest){longest=run;where=hid[0]}}else run=0}
  console.log(`${c.land}, ${name}: hidden by plants ${(100*all/n).toFixed(1)} % of the ride, the longest ${(longest/60).toFixed(2)} s${where?', '+where:''}`)
  assert.ok(process.env.BARE||longest/60<=most,`${c.name}, ${name}: hidden for ${(longest/60).toFixed(2)} s by ${where}`)}
}
