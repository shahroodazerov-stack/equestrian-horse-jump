// How the hooves meet the ground and leave it. The two forefeet behind a fence (web/jump/landing.ts and flight.ts): first one, then the
// other, each carried backwards under him as fast as he goes forward when it touches, and over the edge of a bank they do not stumble.
// Every footfall of a canter (web/horse/touchdown.ts), and the last push off the ground (rollOver and picked in web/horse/gait-limb.ts).
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {overshoot,picked,rollOver} from '../../web/horse/gait-limb'
import {arrives,carriesOn} from '../../web/horse/touchdown'
import {onto,told} from '../../web/jump/landing'
import {carried,tooHard} from '../../web/plant'
// ---- By themselves --------------------------------------------------------------
// The core sets the foot down in a whole tick. A touch between two ticks belongs to the later one, and in slow motion the clock runs on evenly.
for(const [tick,left,ticks] of [[100,.4,1],[99,1.4,2],[100,1,1],[100,.9999,1],[100.5,.9,1.5],[100.25,1.15,1.75]])assert(Math.abs(told(tick,-left/120)+ticks/120)<1e-9,`${left} ticks before the touch at ${tick}: ${(120*told(tick,-left/120)).toFixed(2)}`)
// A slope lifts the foot that is carried on over it, a step does not, wherever its edge is.
{const hill=onto(x=>.12*x,.5,.2);assert(Math.abs(hill.rise-.024)<1e-6&&Math.abs(hill.under-.06)<1e-6)
 for(let edge=.3;edge<.9;edge+=.01){const {rise,under}=onto(x=>.68*Math.min(1,Math.max(0,(x-edge)/.12)),.5,.2);assert(Math.abs(rise)<.05,`the edge at ${edge.toFixed(2)} lifts the hoof by ${rise.toFixed(2)} m`);assert(under<=.68+1e-9)}}
// What the picture takes off the reach of a forefoot is given back on the way down and not in the last tick, and it never turns the foot round.
{let last=0;for(let high=.16;high>0;high-=.012){const now=overshoot(1.40,high);assert(high>.15||last-now<.011,`given back by ${(1000*(last-now)).toFixed(0)} mm in a tick`);last=now}
 for(let x=1.30;x<1.5;x+=.005)assert(x+.005-overshoot(x+.005,.2)>x-overshoot(x,.2),'the hoof goes back while the core goes forward')}
// The hoof is short of its print as it touches, by five centimetres in a canter. It has made up for it half a tenth of a second later, slower with every tick; no walk, no high hoof and none under the belly is moved.
for(const fore of [true,false])for(const speed of [5,6,8,12]){
 const x=fore?.9:-.5,rest=[0,1,2,3,4,5,6,7].map(n=>arrives(fore,x-n*speed/120,0,speed,n)),step=rest.slice(1).map((r,n)=>rest[n]-r)
 assert(rest[0]>.0078*Math.min(9,speed)&&rest[0]<.08&&rest[6]<.003&&rest[7]===0);assert(step.every((d,n)=>d>=0&&(!n||d<=step[n-1])),'it slides faster and faster')
 assert(Math.abs(arrives(fore,x,0,speed,-1)-rest[0])<1e-9,'the hoof jumps in the tick of the touch');assert(arrives(fore,x,.13,speed,-1)===0&&arrives(fore,fore?.6:-.9,.01,speed,-1)===0)
 assert(arrives(fore,fore?.6:-.9,0,speed,0)===0,'it leaps back as it touches under him')
}
// A foot whose turn it no longer is after a change of lead goes on for a moment the way that it was going, and is back where the core has it before it lands.
for(const about of [true,false]){let worst=0;for(let n=1;n<14;n++)worst=Math.max(worst,Math.abs(carriesOn(about,6,n+1)-2*carriesOn(about,6,n)+carriesOn(about,6,n-1)));assert(worst<.045&&carriesOn(about,6,0)===0&&carriesOn(about,6,9)===0&&carriesOn(about,6,3)*(about?-1:1)>.03)}
// The core stops a foot in the air from ten metres a second to nothing in one tick. In the picture it comes round over the next ten, never harder than a third of that, and is back on its way then.
{const turns:number[]=[],way:number[]=[];let x=0;for(let t=0;t<26;t++){const v=t<8?-.09:0,was=t<9?-.09:0;x+=v;turns.unshift(tooHard(v-was));if(t<8)turns[0]=0;if(turns.length>9)turns.pop();way.push(x+carried(turns))}
 for(let t=2;t<26;t++)assert(Math.abs(way[t]-2*way[t-1]+way[t-2])<.045,`it stops dead ${t-8} ticks after the core lets go`);assert(Math.abs(way[25]-x)<1e-9);assert(tooHard(.012)===0&&tooHard(-.08)<-.06)}
// It comes off the ground gently, and never through it.
{let last=0;for(let high=0;high<.3;high+=.01){const now=high-picked(.2,high);assert(now>=0&&now>=last);last=now}assert(.025-picked(.2,.025)<.018);assert(picked(.7,.1)===0,'it is lowered in front, where he puts it down')}
// Out of a jump the hind hoof keeps its sole to the sky; in the canter it is laid flat at once, as it was.
assert(rollOver(false,-1.7,.2,0,7,0,true)>.4&&rollOver(false,-1.7,.2,0,7,0,false)<.01)
// ---- On the horse ---------------------------------------------------------------
const kink=(rows:number[][],k:number)=>1000*Math.hypot(rows[k][0]-2*rows[k-1][0]+rows[k-2][0],rows[k][1]-2*rows[k-1][1]+rows[k-2][1])
{
 const run=ridden({rider:'near',seed:1,site:5,tall:150,most:4400}),body=await skeleton(run),lands=run.rec.events.filter(e=>e.type===Happens.Landing&&e.tick<4380);let worst=0,where=''
 for(const e of lands)for(const i of [1,3]){
  const rows:number[][]=[];for(let k=-10;k<=6;k++){const L=body.at(e.tick+k).legs[i][3];rows.push([L.x,L.y])}
  for(let k=2;k<rows.length;k++)if(kink(rows,k)>worst){worst=kink(rows,k);where=`${i} at ${e.tick}${k<10?'':'+'}${k-10}`}
 }
 console.log(`${lands.length} landings: a fetlock changes its way by ${worst.toFixed(0)} mm from tick to tick at most (${where})`);assert(lands.length>5);assert(worst<42,'the hoof stops in the air, or slides on')
 // And in the canter, where the core brings the leg out farther than it is long, and at the take-off: the fast foreleg that leaves the ground, the hocks that have just pushed.
 let canter=0,off=0,at='';for(let t=1330;t<1460;t+=1){const s=(run.seek(t),run.s);if(s[19]>=0)continue;for(const i of [0,1,2,3]){const rows=[t-2,t-1,t].map(q=>{const L=body.at(q).legs[i][3];return [L.x,L.y]});if(kink(rows,2)>canter){canter=kink(rows,2);at=`${i} at ${t}`}}}
 console.log(`in the canter by ${canter.toFixed(0)} mm (${at})`)
 for(const e of run.rec.events.filter(e=>e.type===Happens.TakeOff&&e.tick<4380))for(const i of [0,1,2,3]){
  const rows:number[][]=[];for(let k=-14;k<=22;k++){const L=body.at(e.tick+k).legs[i][3];rows.push([L.x,L.y])}
  for(let k=2;k<rows.length;k++)if(kink(rows,k)>off){off=kink(rows,k);at=`${i} at ${e.tick}${k<14?'':'+'}${k-14}`}
 }
 console.log(`at the take-off by ${off.toFixed(0)} mm (${at})`);assert(canter<40&&off<64,'a hoof is stopped dead, or whipped away')
}
// Flying changes, as a beginner needs them in every other turn: both hocks turned round within three ticks, by up to 80 mm in one of them.
{
 const run=ridden({rider:'beginner',seed:2,site:0,tall:100,most:8400,version:34}),body=await skeleton(run,5),at:number[]=[];let lead=0,worst=0
 for(let t=200;t<8380;t++){run.seek(t);if(run.s[6]===3&&run.s[19]<0&&lead&&run.s[8]!==lead)at.push(t);lead=run.s[8]}
 for(const t of at)for(const i of [0,2]){const rows=[];for(let k=-3;k<=9;k++){const L=body.at(t+k).legs[i][3];rows.push([L.x,L.y])}for(let k=2;k<rows.length;k++)worst=Math.max(worst,kink(rows,k))}
 console.log(`${at.length} changes of lead: a hind fetlock changes its way by ${worst.toFixed(0)} mm at most`);assert(at.length>5&&worst<62,'the hind legs are whipped round in a change of lead')
}
// One reaches for the ground while the other is still folded: a sixth of a second before the touch no horse holds them side by side like two posts.
for(let horse=0;horse<6;horse++){
 const run=ridden({rider:'good',seed:2,site:5,tall:150,most:5000,version:34}),body=await skeleton(run,horse),e=run.rec.events.filter(e=>e.type===Happens.Landing).at(-1)!,rows:number[]=[]
 for(let k=-60;k<=-10;k++){const j=body.at(e.tick+k),first=run.s[8]>0?1:3;if(k>=-22)rows.push(j.legs[4-first][5].y-j.legs[first][5].y)}
 const apart=Math.max(...rows),end=rows.at(-1)!;console.log(`horse ${horse}: the second hoof ${(100*apart).toFixed(0)} cm above the first one, ${(100*end).toFixed(0)} cm a moment before the touch`)
 assert(apart>.17&&end>.12,'he comes down on two posts')
}
