// What a horse does while nothing is asked of him: how he stands before the bell, what he looks at on the way
// round, and how he blows when it is over. Each of the six by his own character, one foot at a time, and without a step
// in any joint. Seen at every tick, since a jump of one tick is what the eye catches.
import assert from 'node:assert/strict'
import {coursesAt} from '../../content/circuit'
import {floorOf} from '../../content/small'
import {St,stateSize} from '../../content/ride-events'
import {afterwards} from '../../web/horse/afterwards'
import {follow,type Way} from '../../web/horse/life'
import {blank,type Mood} from '../../web/horse/reactions'
import {box} from '../../web/horse/restless'
import {sight,sightsOf} from '../../web/horse/sights'
import {styles} from '../../web/horse/style-table'

const paris=coursesAt(5)[0],c={...paris,circuit:{...(paris.circuit??{}),site:5}} as typeof paris,names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper']
const standing=()=>{const s=new Float32Array(stateSize);s[8]=1;s[11]=1;s[15]=15;s[19]=-1;s[24]=1;s[St.Tank]=1;s[1]=c.spawn[0];s[2]=c.spawn[1];return s}
const wayOf=(h:number)=>({mood:blank(),manner:styles[h],seed:h,ease:0,back:{}}) as unknown as Way
const lay=(way:Way,s:Float32Array,version=26):Readonly<Mood>=>{follow(way,{events:[],c,version} as never,s,s[0]/120,0);return way.mood}
const kinds=['neck','head','bend','face','tilt','bank','aside','roll','swing','chest','tuck','jaw'] as const

// ---- A minute and a half before the bell ---------------------------------------------
let looks=''
const feet=[0,0,0,0,0,0],scrapes=[0,0,0,0,0,0]
for(let h=0;h<6;h++){
 const s=standing(),way=wayOf(h);let before:number[]|undefined,last:number[]|undefined,was=[0,0,0,0],reach=[0,0,0,0]
 for(let t=1;t<120*90;t++){
  s[0]=t;const m=lay(way,s),up=m.picks.filter(x=>x>.02).length
  assert(up<2,`${names[h]} has ${up} feet in the air at once after ${(t/120).toFixed(2)} s`)
  // A foot that is carried forward has left the ground first, and none goes farther than a horse can scrape.
  m.reaches.forEach((x,i)=>{assert(x>=-1e-6&&x<.32,`${names[h]} reaches ${x.toFixed(2)} m`);if(x>.05&&reach[i]<=.05){assert(m.picks[i]>.05,`${names[h]} drags the foot forward over the ground`);scrapes[h]++}})
  m.picks.forEach((x,i)=>{if(x>.2&&was[i]<=.2)feet[h]++});was=m.picks.slice();reach=m.reaches.slice()
  const now=[...kinds.map(k=>m[k]),...m.picks,...m.reaches.map(x=>3*x)]
  if(before&&last)now.forEach((x,i)=>{const by=Math.abs(x-2*last![i]+before![i]);assert(by<.045,`${names[h]}: ${kinds[i]??'a foot'} makes a step of ${by.toFixed(3)} after ${(t/120).toFixed(2)} s`)})
  before=last;last=now
 }
}
assert(feet[4]===0,'a cob stands');assert(feet[5]>40&&feet[5]<110,`Vesper dances: ${feet[5]}`)
assert(feet[5]>feet[2]&&feet[2]>feet[1]&&feet[1]>feet[3],'by their character: '+feet);assert(scrapes[5]>4&&scrapes[2]>2&&!scrapes[0]&&!scrapes[3]&&!scrapes[4],'who scrapes: '+scrapes)

// Up to 25 a ride keeps its look, and whoever goes has all four feet for that.
{const s=standing(),way=wayOf(5);for(let t=1;t<120*40;t+=3){s[0]=t;assert.deepEqual(lay(way,s,25).picks,[0,0,0,0])}
 s[4]=1.5;s[6]=1;for(let t=1;t<120*40;t+=3){s[0]=t;assert(Math.max(...lay(way,s).picks)<1e-6,'he scrapes while he walks')}}

// The bell: a hot one has both ears on it within half a second, and the neck comes up.
{const s=standing(),way=wayOf(5),ride={events:[] as {type:number,tick:number}[],c,version:26},at=(t:number)=>{s[0]=t;follow(way,ride as never,s,t/120,0);return way.mood}
 assert(Math.min(...at(66).ears)>.7&&at(66).neck>at(1).neck+.05,'she does not hear the bell')}

// ---- In the start box ----
// A man counts from five. Nearer the word every one of them is more awake, both ears go to it, nobody has two feet in the air
// or makes a jump, and nobody goes farther than the groom can hold him. In the ring the number means nothing.
{const go=120*30,country={...c,mode:2} as typeof c,seen=(h:number,mode:typeof c,from:number,to:number)=>{const s=standing(),way=wayOf(h),all:Mood[]=[];for(let t=from;t<to;t++){s[0]=t;follow(way,{events:[],c:mode,version:26} as never,s,t/120,0);all.push(structuredClone(way.mood))}return all}
 for(let h=0;h<6;h++){
  box.go=go;const from=go-659,all=seen(h,country,from,go+400),at=(sec:number)=>all[Math.round(go-from+120*sec)]
  const ring=seen(h,c,go-200,go-80);box.go=-1;const calm=seen(h,country,from,go+400);assert.deepEqual(seen(h,c,go-200,go-80),ring,'a count in the ring')
  let steps=0,was=[0,0,0,0]
  all.forEach((m,i)=>{
   const up=m.picks.filter(x=>x>.02).length;assert(up<2,`${names[h]} has ${up} feet in the air in the box`);m.picks.forEach((x,k)=>{if(x>.12&&was[k]<=.12&&i>100&&i<659)steps++});was=m.picks.slice()
   assert(Math.abs(m.aside)<.075&&Math.abs(m.bend)+Math.abs(m.face)<.75&&Math.max(...m.reaches)<.32,`${names[h]} leaves his place`)
   if(i>1)kinds.forEach(k=>{const by=Math.abs(m[k]-2*all[i-1][k]+all[i-2][k]);assert(by<.045,`${names[h]}: ${k} makes a step of ${by.toFixed(3)} in the box`)})
  })
  const lift=(sec:number)=>at(sec).neck-calm[Math.round(go-from+120*sec)].neck
  assert(lift(-.1)>lift(-4)+.02&&lift(-.1)>.04,`${names[h]} does not grow: ${lift(-4).toFixed(3)} to ${lift(-.1).toFixed(3)}`)
  assert(Math.min(...at(-.1).ears)>.8,`${names[h]} has his ears elsewhere: ${at(-.1).ears}`);assert(steps>=1&&steps<=3,`${names[h]} takes ${steps} steps`)
  for(const k of kinds)assert(Math.abs(at(2.9)[k]-calm[Math.round(go-from+348)][k])<1e-6,`${names[h]} is still in the box: ${k}`)
 }
 box.go=-1}

// ---- What he looks at -------------------------------------------------------------
{const all=sightsOf(c);assert(all.some(q=>q.kind==='gate')&&all.some(q=>q.kind==='people')&&all.filter(q=>q.kind==='fence').length>=20)
 assert(all.every(q=>q.kind==='fence'||Math.abs(q.x)<floorOf(c).half+2),'people stand outside of the hall')
 assert.equal(sightsOf({...c,mode:1}).length,0,'in the dressage court nobody gives him anything to look at');assert.equal(sightsOf({...c,mode:2}).length,0)
 const s=standing(),times=[0,0,0,0,0,0]
 // Round and round the ring in the middle of the track, another fence before him every ten seconds.
 const {half,north,south}=floorOf(c),A=half-7,B=(north+south)/2-12,mid=(north-south)/2
 const round=(t:number)=>{const a=t*.12;s[1]=A*Math.sin(a);s[2]=mid-B*Math.cos(a);s[3]=Math.atan2(A*Math.cos(a),B*Math.sin(a));s[24]=1+Math.floor(t/10)%18}
 for(let h=0;h<6;h++){
  for(let t=0,on=false,last=0;t<60;t+=1/30){
   round(t);const q=sight(c,s,t,h,styles[h].look);assert(q.on>=0&&q.on<=1&&(q.on<.1||Math.abs(q.to)<2.3),`${q.on} ${q.to}`)
   if(q.on>.6){
    // Something stands in that direction, and it is not the fence they are riding to.
    const near=Math.min(...all.filter(k=>k.of!==s[24]).map(k=>{const x=k.x-s[1],v=k.v-s[2],d=Math.hypot(x,v),turn=Math.atan2((v*Math.sin(s[3])-x*Math.cos(s[3]))/d,(x*Math.sin(s[3])+v*Math.cos(s[3]))/d);return d<k.far?Math.abs(turn-q.to):9}))
    assert(near<.3,`he looks ${near.toFixed(2)} rad past everything that is there`)
    if(on&&t%10>.04)assert(Math.abs(q.to-last)<.16,`his eye jumps by ${Math.abs(q.to-last).toFixed(2)} rad`)
   }
   on=q.on>.6;last=q.to
  }
  // Twelve horses who look as often as this one, so that it is his habit and not luck.
  for(let q=0;q<12;q++)for(let t=0;t<900;t+=1.1){round(t);if(sight(c,s,t,h+20*q,styles[h].look).on>.6)times[h]++}
 }
 looks=times.map(x=>(100*x/12/819).toFixed(1)+'%').join(', ');assert(times[5]>times[2]&&times[2]>times[3]&&times[3]>times[4]&&times[5]>2*times[4],'who looks about him: '+looks)}

// ---- It is over -------------------------------------------------------------------
{const s=standing(),end=[{type:9,tick:1}],at=(sec:number,v:number)=>{const m=blank();s[0]=1+120*sec;s[4]=v;s[7]=.3;afterwards(m,end as never,s,1,0,0,.8);return m}
 const out=at(6.4,1.4);assert(out.neck<-.18&&out.puff>.4&&out.nostril>.5,`he does not blow: neck ${out.neck.toFixed(2)}, breath ${out.puff.toFixed(2)}`)
 assert(at(6.4,6).puff<.05,'nobody blows the bit about at the canter');assert(at(2,1.4).neck>-.02,'first he is glad')}
console.log(`Ninety seconds before the bell: feet picked up ${names.map((n,i)=>n+' '+feet[i]).join(', ')}, scraped ${scrapes.join(', ')}. On the way round they look at something ${looks} of the time`)
