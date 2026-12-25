// The footing: the same value on every machine, whole without weather, and
// without a step that a hoof could fall over.
import assert from 'node:assert/strict'
import {bed,drying,going,goingMap,goingShader,site,soaked,table,feel,type Bed,type Site} from '../content/going'
import {inWater,risen,riverOf,trailOf,trails} from '../content/country'
import {terrain,xc} from '../content/courses'
import {tracks,visit} from '../content/circuit'

const turf=visit(tracks[0],1,0,false),sand=visit(tracks[0],7,0,true),all=[...trails,xc,turf,sand]
let points=0,steepest=0
for(const c of all){
 const b=bed(c),R=c.route,at=(i:number,o:number)=>{const [x,v]=R[i],[p,q]=R[Math.min(R.length-1,i+1)],n=Math.hypot(p-x,q-v)||1;return [x-(q-v)/n*o,v+(p-x)/n*o] as const}
 for(let i=0;i<R.length-1;i+=9)for(const o of [0,1.7,-4,13,-40]){
  const [x,v]=at(i,o),dry=going(c,x,v,0,0);points++
  assert.equal(dry.grip,1);assert.equal(dry.depth,0)
  let last=dry
  for(const wet of [.1,.25,.4,.6,.8,1]){
   const g=going(c,x,v,wet,0),worn=going(c,x,v,wet,60)
   for(const q of [g,worn])assert.ok(q.grip>=drying.floor&&q.grip<=1&&q.depth>=0&&q.depth<=1)
   // Rain never helps ground that nobody has ridden on. Horses never help it either.
   assert.ok(g.grip<=last.grip+1e-12&&g.depth>=last.depth-1e-12,`${c.id}: better in more rain`)
   assert.ok(worn.grip<=g.grip+1e-12&&worn.depth>=g.depth-1e-12,`${c.id}: better after sixty horses`);last=g
  }
  // Ten centimetres farther on it is nearly the same ground.
  const g=going(c,x,v,.7,40),near=going(c,x+.08,v+.06,.7,40),d=Math.max(Math.abs(g.grip-near.grip),Math.abs(g.depth-near.depth));steepest=Math.max(steepest,d);assert.ok(d<.05,`${c.id}: a step of ${d.toFixed(3)} at ${x.toFixed(1)}, ${v.toFixed(1)}`)
 }
 // The short search near the route finds what the whole search finds.
 for(let i=0;i<R.length;i+=61){const [x,v]=at(i,(i%7)-3);assert.deepEqual(going(c,x,v,.6,25),feel(b,site(b,x,v),.6,25))}
}
// The river is drawn deeper than the riding was told, and both agree where he gets wet.
for(const c of trails){const r=riverOf(c)?.r;for(let s=-300;r&&s<=300;s+=7)assert.ok(Math.abs(r.level(s)-r.told(s)-risen)<1e-9)}
// Water is where the ride has water, but for the wash at its rim.
for(const c of trails){let same=0,n=0;for(let i=0;i<c.route.length;i+=3){n++;if(inWater(c,...c.route[i])===(going(c,...c.route[i],.5,0).surface==='water'))same++}assert.ok(same/n>.99,`${c.id}: water in ${same} of ${n}`)}
// Ground dries from the top down.
assert.ok(soaked(1,.3)>2.5*soaked(0,.3));for(const h of [0,.5,1]){assert.equal(soaked(h,0),0);assert.equal(soaked(h,1),1)}
{const c=trailOf('autumn')!,{f,r}=riverOf(c)!;let by=0,up=0,n=0;for(let s=-60;s<60;s+=10){by+=going(c,...f.at(s,r.centre(s)+r.wide(s)+2),.4,0).grip;up+=going(c,...f.at(s,r.centre(s)+r.wide(s)+45),.4,0).grip;n++}assert.ok(by/n<up/n-.04,'the bank stays wet longest')}
// Each kind of ground has its own temper.
const flat=(k:keyof typeof table):[Bed,Site]=>[{base:k,path:k,bare:0,hilly:false,route:[],gates:[],water:[],pools:[],strand:1e6},{path:0,water:0,hold:.5,tread:1}]
const on=(k:keyof typeof table,wet:number,passes:number)=>feel(...flat(k),wet,passes)
assert.ok(on('turf',.35,0).grip<.93,'wet turf loses its hold early')
assert.ok(on('sand',.45,40).depth<on('sand',0,40).depth&&on('sand',.45,40).grip>on('sand',0,40).grip,'damp sand stands firmer than dry sand')
assert.ok(on('sand',1,40).depth>.5,'soaked sand turns heavy');assert.ok(on('fibre',1,0).grip>.9&&on('fibre',1,40).depth<.2,'fibre hardly changes')
assert.equal(on('strand',.4,0).grip,1);assert.equal(on('track',1,60).surface,'mud');assert.ok(on('track',1,300).grip<.45)
// Horses wear the take-off, the landing and the turns before the straights.
{const c=trailOf('autumn')!,g=c.g[4],p=(a:number)=>going(c,g.p[0]+a*g.d[0],g.p[1]+a*g.d[1],0,40).grip;assert.ok(p(-2.2)<p(-24)&&p(2.6)<p(24))}
// The picture reads the same map and the same table.
{const c=trailOf('autumn')!,[x,v]=c.route[300],m=goingMap(c,x,-v,2,2,2),s=site(bed(c),x,v);[s.path,s.water,s.hold,s.tread].forEach((q,i)=>assert.ok(Math.abs(m[i]-255*q)<=.51));assert.ok(goingShader(c).includes(table.turf.grip[2].toFixed(3)))}

// For the port to C++: course, x, v, wet, passes, then what must come out, to
// the last digit. A change here means that Riding has to change with it.
// When only a course has moved and content/going.ts has not, renew it: --write.
type Line=readonly [string,number,number,number,number,string,number,number]
const exact:readonly Line[]=[
 ['autumn',146.94,1990.13,0.5,0,'turf',0.8045650970865166,0.1607566281438077],
 ['autumn',146.94,1990.13,0.5,40,'turf',0.7735521085215278,0.21178193592349281],
 ['autumn',617.78,1601.88,0.35,12,'turf',0.8506198393928228,0.1236712520527252],
 ['autumn',276.76,1647.79,1,80,'water',0.8211973294021246,0.33700667649468846],
 ['autumn',194,1517,0.6,0,'turf',0.6365217391304349,0.3869565217391304],
 ['alps',19.64,792.49,0.8,40,'mud',0.535796038138568,0.5849815554178732],
 ['jungle',856.93,1679.03,0.95,60,'mud',0.44080091580854497,0.7705896429150442],
 ['jungle',104.1,1461.26,0.2,5,'track',0.9568443171775868,0.03072703564522817],
 ['shore',1505.96,1853.61,0.5,30,'strand',0.9628715508546947,0.11624038189398886],
 ['shore',1707.03,1857.13,0,40,'strand',0.9946294618234723,0.019691973313934834],
 ['shore',2104.8,1639.79,0.7,40,'sand',0.9313410493151631,0.1902891145196283],
 ['shore',2130.62,1855.07,0,55,'strand',0.992457182559553,0.027656997281639246],
 ['blossom',868.68,757.02,0.3,0,'track',0.8242728969865738,0.14372292539353826],
 ['lavender',556.57,-42.1,1,120,'mud',0.36579724879091946,0.9191400950459081],
 ['heather',753.9,660.26,0.55,33,'turf',0.7843573114219076,0.19343129607210152],
 ['bluegrass',1146.46,1698.1,0.75,9,'turf',0.6640235369566465,0.3460609293489316],
 ['xc',-6.5,22,0.5,50,'turf',0.8534545567393078,0.1029650245483313],
 ['xc',900,400,0.4,0,'turf',0.8785410775109924,0.07980823614369931],
 ['turf',-33,-33,0.5,40,'turf',0.7433882988227328,0.25364282858801335],
 ['turf',0,12,0.9,10,'turf',0.6225371123678458,0.4149257752643084],
 ['sand',-33,-33,0,60,'fibre',0.9903936270805251,0.02401593229868709],
 ['sand',-33,-1,1,60,'fibre',0.887020327914739,0.14595934417052217]
]
const named=(id:string)=>id==='turf'?turf:id==='sand'?sand:id==='xc'?xc:trailOf(id)!
if(process.argv.includes('--write'))for(const [id,x,v,wet,passes] of [['autumn',146.94,1990.13,0.5,0],['autumn',146.94,1990.13,0.5,40],['autumn',617.78,1601.88,0.35,12],['autumn',276.76,1647.79,1,80],['autumn',194,1517,0.6,0],['alps',19.64,792.49,0.8,40],['jungle',856.93,1679.03,0.95,60],['jungle',104.1,1461.26,0.2,5],['shore',1505.96,1853.61,0.5,30],['shore',1707.03,1857.13,0,40],['shore',2104.8,1639.79,0.7,40],['shore',2130.62,1855.07,0,55],['blossom',868.68,757.02,0.3,0],['lavender',556.57,-42.1,1,120],['heather',753.9,660.26,0.55,33],['bluegrass',1146.46,1698.1,0.75,9],['xc',-6.5,22,0.5,50],['xc',900,400,0.4,0],['turf',-33,-33,.5,40],['turf',0,12,.9,10],['sand',-33,-33,0,60],['sand',-33,-1,1,60]] as const){const g=going(named(id),x,v,wet,passes);console.log(` ['${id}',${x},${v},${wet},${passes},'${g.surface}',${g.grip},${g.depth}],`)}
for(const [id,x,v,wet,passes,surface,grip,depth] of exact)assert.deepEqual(going(named(id),x,v,wet,passes),{surface,grip,depth},`${id} at ${x}, ${v}`)
void terrain
console.log(`going: ${points} points on ${all.length} courses, steepest step ${steepest.toFixed(3)} in 10 cm, ${exact.length} exact values`)
