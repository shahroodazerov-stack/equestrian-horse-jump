// The weather of one ride. web/weather.ts paints clouds and is something else.
//
// The record hangs on the course (`course.conditions`), so that whatever is
// handed the course can read it and a recording keeps it. It is fixed when the
// ride starts. What the weather does afterwards follows from the record and the
// time alone, so a seek in a replay shows the same rain. A course without a
// record is dry, still and clear, as every ride was before there was weather.
//
//   const w=conditionsOf(course),now=weather()     // once
//   weatherAt(w,tick/120,now)                      // every frame, no garbage
import {bearingOf,climateOf} from '../../content/climate'
import type {Course} from '../../content/courses'

export type Conditions={
 seed:number            // unsigned 32 bit, for everything random that hangs on the weather
 hour:number            // local clock, 0 to 24
 cloud:number           // 0 clear to 1 closed
 rain:number            // 0 none, .2 drizzle, .5 steady rain, 1 cloudburst
 wet:number             // 0 dry, about .4 damp and dark, from .5 puddles, 1 standing water, when the ride starts
 mist:number            // 0 clear air to 1 thick fog
 wind:[number,number]   // metres a second, and the heading it blows towards: radians clockwise from ahead, like course.yaw
 change?:{from:number,to:number,rain:number,cloud:number,mist?:number}   // seconds of the ride, and what it changes to
}
// The same weather at one moment of the ride.
export type Weather={
 rain:number,wet:number,cloud:number,mist:number
 wind:number            // metres a second, without the gusts
 heading:number         // as in the record
 gust:number            // metres a second at this instant, gusts included
}
type Ride=Course&{conditions?:Conditions}

export const dry:Conditions=Object.freeze({seed:0,hour:12,cloud:0,rain:0,wet:0,mist:0,wind:Object.freeze([0,0]) as unknown as [number,number]})
export const conditionsOf=(c:Ride):Conditions=>c.conditions??dry
// Whether water ever falls or lies during this ride. If not, nothing has to be made wet.
export const everWet=(w:Conditions)=>w.rain>0||w.wet>0||(w.change?.rain??0)>0
// Whether any drop falls during this ride.
export const everFalls=(w:Conditions)=>w.rain>0||(w.change?.rain??0)>0
export const weather=():Weather=>({rain:0,wet:0,cloud:0,mist:0,wind:0,heading:0,gust:0})

const {min,max,round,sin}=Math
const clip=(x:number,a=0,b=1)=>min(b,max(a,x)),ease=(t:number)=>t*t*(3-2*t)
// Seconds in which a cloudburst fills dry footing by two thirds, and in which
// wet footing dries by as much. Weaker rain takes longer in proportion.
export const soaking=40,drying=1500
// Rain keeps the ground this wet for as long as it lasts. Drizzle makes it dark, not flooded.
export const kept=(rain:number)=>Math.sqrt(clip(rain))
// e to the power of -x from sums and products only, which every machine
// rounds alike. Riding may feed wetness to the simulation.
function fall(x:number){
 if(x>40)return 0
 x/=1024;let y=1-x+x*x*.5
 for(let i=0;i<10;i++)y*=y
 return y
}
// Wetness after some seconds of steady rain. Below what the rain keeps it
// rises, above that it dries, and it never crosses.
function hold(wet:number,rain:number,seconds:number){
 const level=kept(rain)
 return wet<level?level+(wet-level)*fall(seconds*(rain/soaking+1/drying)):max(level,wet*fall(seconds/drying))
}
// The three days of a show under the glass roof of Paris: a grey Friday, Saturday evening
// under the lamps, and the Sunday of the Grand Prix, which begins at three in the afternoon
// and is still there when the lamps come on for the jump-off. `day` counts from Wednesday as
// in web/contest.ts, `stage` is the round: 0 for the first.
export const underGlass=(day:number,stage=0):Conditions|undefined=>day===2?{...dry,hour:12,cloud:.85}:day===3?{...dry,hour:20}:day===4?{...dry,hour:stage?18.5:15}:undefined
// The prize-giving begins at this hour, whatever hour the last ride had.
export const honourHour=20
// How far a change of the weather has got, 0 to 1.
export const turnedAt=(w:Conditions,seconds:number)=>{const k=w.change;return !k||seconds<=k.from?0:seconds>=k.to?1:ease((seconds-k.from)/(k.to-k.from))}
// While the rain changes, the ground feels it in this many steps of steady rain.
const steps=8
export function wetAt(w:Conditions,seconds:number){
 const k=w.change
 if(seconds<=0||!everWet(w))return w.wet
 if(!k)return hold(w.wet,w.rain,seconds)
 let wet=hold(w.wet,w.rain,min(seconds,k.from))
 const each=(k.to-k.from)/steps
 for(let i=0;i<steps&&seconds>k.from+i*each;i++)wet=hold(wet,w.rain+(k.rain-w.rain)*ease((i+.5)/steps),min(each,seconds-k.from-i*each))
 return seconds>k.to?hold(wet,k.rain,seconds-k.to):wet
}
// The weather after its change, as a record of its own.
export function endOf(w:Conditions):Conditions|undefined{
 const k=w.change
 if(!k)return
 const {change,...rest}=w
 return {...rest,rain:k.rain,cloud:k.cloud,mist:k.mist??w.mist,wet:wetAt(w,k.to)}
}
export function weatherAt(w:Conditions,seconds:number,out:Weather=weather()):Weather{
 const t=max(0,seconds),s=turnedAt(w,t),k=w.change,p=w.seed%6283*.001
 out.rain=k?w.rain+(k.rain-w.rain)*s:w.rain
 out.cloud=k?w.cloud+(k.cloud-w.cloud)*s:w.cloud
 out.mist=k?.mist!==undefined?w.mist+(k.mist-w.mist)*s:w.mist
 out.wet=wetAt(w,t)
 out.wind=w.wind[0];out.heading=w.wind[1]
 // Gusts come and go within a few seconds, the largest at about half as much again.
 out.gust=w.wind[0]*(1+.28*sin(t*.43+p)+.17*sin(t*1.13+1.7*p)+.10*sin(t*2.9+2.3*p))
 return out
}
// How much the ground steams: the sun comes back on it after rain.
export function steamAt(w:Conditions,seconds:number,now:Weather){
 const k=w.change
 return k&&k.rain<w.rain&&k.cloud<.75?turnedAt(w,seconds)*max(0,1-now.rain*3)*min(1,now.wet*1.4)*Math.exp(-max(0,seconds-k.to)/90):0
}
// How many metres the wind has carried the air since the start: the sum of all gusts so far.
export function blown(w:Conditions,seconds:number){
 const p=w.seed%6283*.001,t=max(0,seconds),{cos}=Math
 return w.wind[0]*(t-.28/.43*cos(t*.43+p)-.17/1.13*cos(t*1.13+1.7*p)-.10/2.9*cos(t*2.9+2.3*p))
}

// For Riding: what the water has done to the ground, 0 as when dry to 1. It is a
// function of the record and the time, and it comes out alike on every machine.
export type Footing={
 deep:number            // how far a hoof sinks in and is held
 slick:number           // how easily it slides
 splash:number          // how much water it throws up
}
// How much of each a flooded ring of that surface has.
const grounds={sand:{deep:.30,slick:.15,splash:.8},turf:{deep:.65,slick:.75,splash:.6}}
const between=(a:number,b:number,x:number)=>ease(clip((x-a)/(b-a)))
export function footingOf(w:Conditions,seconds:number,sand:boolean,out:Footing={deep:0,slick:0,splash:0}):Footing{
 const wet=wetAt(w,seconds),g=grounds[sand?'sand':'turf']
 out.deep=g.deep*between(.45,1,wet)      // damp sand is firm, only standing water makes it deep
 out.slick=g.slick*between(.10,.70,wet)  // grass is greasy as soon as the blades are wet
 out.splash=g.splash*between(.50,1,wet)
 return out
}

// Whole numbers in a fixed order, so that every machine draws alike. A later
// kind of weather must draw at the end.
function draws(seed:number,place:string){
 for(let i=0;i<place.length;i++)seed=Math.imul(seed^place.charCodeAt(i),0x01000193)
 return (below:number)=>{
  seed=seed+0x9e3779b9|0;let z=seed
  z=Math.imul(z^z>>>16,0x21f0aaad);z=Math.imul(z^z>>>15,0x735a2d97)
  return ((z^z>>>15)>>>0)%below
 }
}
const hundredth=(n:number)=>round(n)/100,percent=(n:number)=>hundredth(clip(n,0,100))
// The weather of a visit, from the climate of the place. Without a place it is dry.
export function forecast(c:Course,seed:number):Conditions{
 const at=climateOf(c);seed>>>=0
 if(!at)return dry
 const evening=c.circuit?.hour==='evening',hour=c.circuit?.floodlights?21:at.hours[evening?1:0]
 const n=draws(seed,c.land??c.circuit!.site+''),wetDay=n(100)<at.rain,when=n(100),strength=n(100),turns=n(100)<at.turn
 const begin=8+n(48),lasts=18+n(24),sky=at.cloud+n(36)+n(36)-35,foggy=n(100)<at.mist,thick=25+n(55),blow=60+n(41)+n(41),veer=n(101)-50
 // Heavy rain is rarer than drizzle.
 const pour=15+strength*strength*.0075,falls=wetDay&&when<45,fell=wetDay&&when>=45&&when<70,comes=wetDay&&when>=70
 const cloud=falls?max(sky,75):wetDay?max(sky,45):sky,rain=falls?percent(pour):0
 const mist=foggy?percent(thick):0
 // Shares of the time allowed, because a course lasts one minute and a cross-country ten.
 const from=round(c.limit*begin/100),to=from+max(12,round(min(120,c.limit*lasts/100)))
 // On a wet day a turn brings the sun back, or the shower that was on its way.
 // On a dry one the clouds close or part.
 const next=comes?{rain:percent(pour),cloud:percent(max(cloud,85))}:!turns?undefined:falls?{rain:0,cloud:percent(cloud-50)}:{rain:0,cloud:percent(cloud+(cloud>50?-35:35))}
 const towards=(at.wind[1]+veer+180-bearingOf(c))*Math.PI/180,heading=hundredth(100*(towards-2*Math.PI*round(towards/(2*Math.PI))))
 return {seed,hour,cloud:percent(cloud),rain,wet:falls?percent(100*kept(rain)):fell?percent(35+strength*.4):0,mist,
  wind:at.hall?[0,0]:[round(at.wind[0]*blow/10*(foggy?.4:1))/10,heading||0],
  ...(next&&!at.hall?{change:{from,to,...next,...(mist?{mist:percent(100*mist*.4)}:{})}}:{})}
}

// The record of a save, made safe. Absent stays absent; a broken one throws, as
// everything else does that web/vault.ts checks.
export function checkedConditions(x:unknown):Conditions|undefined{
 if(x===undefined)return
 const v=x as Conditions,k=v?.change
 const good=(n:unknown,a:number,b:number)=>typeof n==='number'&&n>=a&&n<=b,part=(n:unknown)=>good(n,0,1)
 if(!v||typeof v!=='object'||!Number.isInteger(v.seed)||!good(v.seed,0,0xffffffff)||!good(v.hour,0,24)||![v.cloud,v.rain,v.wet,v.mist].every(part)||
  !Array.isArray(v.wind)||v.wind.length!==2||!good(v.wind[0],0,60)||!good(v.wind[1],-7,7)||
  k!==undefined&&(!k||!good(k.from,0,36000)||!good(k.to,k.from,36000)||!part(k.rain)||!part(k.cloud)||k.mist!==undefined&&!part(k.mist)))throw Error('Invalid conditions')
 const h=(n:number)=>round(n*100)/100
 return {seed:v.seed,hour:h(v.hour),cloud:h(v.cloud),rain:h(v.rain),wet:h(v.wet),mist:h(v.mist),wind:[h(v.wind[0]),h(v.wind[1])],
  ...(k?{change:{from:h(k.from),to:h(k.to),rain:h(k.rain),cloud:h(k.cloud),...(k.mist===undefined?{}:{mist:h(k.mist)})}}:{})}
}
