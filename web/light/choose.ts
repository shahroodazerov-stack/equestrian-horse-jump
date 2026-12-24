// The weather that a player picks for a single ride. Fine is no record at all,
// so the ride, its best time and its gold are those of every ride before there
// was weather. The others make a record that fits the place: rain in Doha is a
// shower out of a broken sky, rain in Dublin comes from a closed one and lasts.
import {climateOf} from '../../content/climate'
import type {Course} from '../../content/courses'
import {tr} from '../../content/text'
import {everWet,footingOf,forecast,kept,type Conditions} from './conditions'

export const enum Sky{Fine,After,Rain,Changing}
export const skies=[tr`Fine`,tr`After rain`,tr`Rain`,tr`Changing`]
// What is chosen on the page. The seed is drawn when the page opens, so the
// same shower waits behind the briefing, in the ride and in the jump-off.
export const chosen={sky:Sky.Fine as Sky,seed:0}
export const draw=()=>{chosen.seed=Math.random()*2**32>>>0}

// The halls and the rides without a place have no weather to choose.
export const underSky=(c:Course)=>{const at=climateOf(c);return !!at&&!at.hall}
const {min,round,imul}=Math,hundredth=(x:number)=>round(100*min(1,x))/100
// Seconds of the ride: when a shower begins to come or to go at the earliest and
// at the latest, and how long that takes. The ground needs time to get wet, and
// Riding asks half a minute in how it is (web/ride/ground.ts), so what comes is
// quick, and heavier than rain that stays.
const turns={comes:[3,7,8,14],goes:[4,12,14,24]} as const
export function weatherFor(c:Course,sky:Sky,seed:number):Conditions|undefined{
 if(sky===Sky.Fine||!underSky(c))return
 const at=climateOf(c)!,often=min(1,at.rain/40)
 let n=seed>>>0
 const part=()=>{n=n+0x9e3779b9>>>0;let z=imul(n^n>>>16,0x21f0aaad);z=imul(z^z>>>15,0x735a2d97);return ((z^z>>>15)>>>0)%1000/1000}
 const strength=part(),comes=part()<.5,from=part(),lasts=part(),open=part()
 // Wind and mist of an ordinary day there. Where it often rains it rains harder.
 const {seed:own,hour,mist,wind}=forecast(c,seed),pour=hundredth(.30+.30*often+(.15+.15*often)*strength)
 const base={seed:own,hour,mist,wind},closed=hundredth(.80+.20*often),broken=hundredth(.35+.2*open)
 if(sky===Sky.After)return {...base,cloud:broken,rain:0,wet:hundredth(.50+.25*often+.20*strength)}
 if(sky===Sky.Rain)return {...base,cloud:closed,rain:pour,wet:hundredth(kept(pour))}
 const [a,b,short,long]=turns[comes?'comes':'goes'],begin=round(a+from*(b-a)),change={from:begin,to:begin+round(short+lasts*(long-short))}
 return comes?{...base,cloud:broken,rain:0,wet:0,change:{...change,rain:hundredth(pour+.3),cloud:closed}}:
  {...base,cloud:closed,rain:pour,wet:hundredth(kept(pour)),change:{...change,rain:0,cloud:broken}}
}
export const withWeather=(c:Course):Course=>{const conditions=weatherFor(c,chosen.sky,chosen.seed);return conditions?{...c,conditions}:c}

// What it means in the saddle, in the words of Riding.
export function toRider(c:Course){
 const w=c.conditions
 if(!w||!everWet(w))return tr`Good ground. It is all up to you.`
 if(w.change)return tr`Rain is coming or going. Feel the first two fences before you ride for time.`
 const f=footingOf(w,30,!!c.circuit?.sand)
 return f.deep>f.slick?tr`Deep ground swallows power. Build more before each fence and spare him in between.`:tr`Wet ground holds less. Collect before the turn and ride it wider.`
}
// How a page calls the weather of a course. Empty for a fine day.
export const nameOf=(c:Course)=>{const w=c.conditions;return !w||!everWet(w)?'':w.change?skies[Sky.Changing]:w.rain?skies[Sky.Rain]:skies[Sky.After]}
