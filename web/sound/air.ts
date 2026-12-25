// What the open air holds at a place: water, wind, insects and rain that never end, and
// the birds that really live there. Plain numbers, worked out from the course, the ride
// and the weather alone, so that a seek hears the same bird again. nature.ts plays it.
import {free,leafy,type Close} from './rooms'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {atHome} from '../../content/home'
import {riverOf,landOf} from '../../content/country'
import {cascadeOf} from '../nature/cascade'
import type {Weather} from '../light/conditions'
import type {Around} from './world'
import type {Noise} from './sights'
import {mix} from './takes'
import {placeOf,smooth} from './place'
export type Bed='stream'|'falls'|'surf'|'leaves'|'cicadas'|'insects'|'summer'|'rain'|'drum'|Around|Noise
export type Bird='meadowlark'|'thrush'|'curlew'|'gull'|'skylark'|'oystercatcher'|'blackbird'|'robin'|'warbler'|'cuckoo'|'tinamou'|'piha'|'toucan'|'hoopoe'|'finch'|'cardinal'|'quail'|'dove'|'sparrow'|'swallow'|'pigeon'|'rook'
export type Layer={bed:Bed,db:number,pan:number}
// `every` is the time between two of them, and `near` and `far` how loud one is, at the
// edge of the course and out at the end of what one can hear.
type Voices={birds:readonly Bird[],every:number,near:number,far:number}
type Land={water:'stream'|'surf',leaves:number,air?:[Bed,number],birds:readonly Bird[],every:number}
export const lands:Record<string,Land>={
 alps:{water:'stream',leaves:.5,birds:['meadowlark','meadowlark','thrush'],every:6.2},
 jungle:{water:'stream',leaves:.55,air:['insects',-36],birds:['tinamou','piha','toucan','piha','toucan'],every:3.7},
 shore:{water:'surf',leaves:.35,birds:['gull','gull','oystercatcher','skylark'],every:5.2},
 autumn:{water:'stream',leaves:1,birds:['robin','blackbird','robin','rook'],every:6.8},
 blossom:{water:'stream',leaves:.45,birds:['warbler','warbler','cuckoo'],every:6.5},
 lavender:{water:'stream',leaves:.45,air:['cicadas',-37],birds:['hoopoe','finch','hoopoe'],every:7.5},
 heather:{water:'stream',leaves:.75,birds:['curlew','skylark','curlew'],every:6.8},
 bluegrass:{water:'stream',leaves:.7,birds:['cardinal','quail','dove','cardinal'],every:5.5}
}
// Round a ring one hears what flies over the town in the month of the show.
const town:readonly Bird[]=['sparrow','sparrow','swallow','pigeon']
export const rings:Record<string,readonly Bird[]>={
 athens:['sparrow','sparrow','swallow'],aachen:['blackbird','finch','swallow','pigeon'],calgary:['meadowlark','sparrow','rook'],dublin:['gull','rook','sparrow','pigeon'],
 rome:['blackbird','sparrow','swallow','hoopoe'],monaco:['gull','gull','sparrow','swallow'],doha:['sparrow','dove'],london:['pigeon','sparrow','blackbird','gull'],
 hickstead:['skylark','rook','swallow','pigeon'],versailles:['pigeon','blackbird','finch','swallow'],chantilly:['rook','pigeon','finch','swallow'],labaule:['gull','blackbird','finch','sparrow'],
 hamburg:['blackbird','finch','robin','pigeon'],stockholm:['blackbird','finch','gull','swallow'],stgallen:['blackbird','finch','swallow','cuckoo'],rotterdam:['blackbird','pigeon','finch','oystercatcher'],
 falsterbo:['skylark','gull','swallow','oystercatcher'],wellington:['cardinal','dove','cardinal'],miami:['gull','dove','gull'],newyork:['gull','sparrow','cardinal'],mexico:['sparrow','dove','swallow'],
 shanghai:['sparrow','swallow'],tokyo:['warbler','sparrow','rook'],sydney:['sparrow','swallow'],alula:['hoopoe','sparrow','swallow'],ramatuelle:['sparrow','swallow','hoopoe'],
 cascais:['gull','sparrow','swallow'],vejer:['sparrow','swallow','hoopoe'],barcelona:['sparrow','swallow','pigeon']
}
// The yard lies between old oaks and a wood, and swallows nest in the barn.
export const yard:readonly Bird[]=['sparrow','swallow','blackbird','sparrow','pigeon','finch','robin']
// Where cicadas are heard in the trees behind the stands, and how loud.
const singing:Record<string,number>={athens:-52,ramatuelle:-49,alula:-60}
// How much of the water one hears where the horse stands, and on which side it is.
export type Shore={water:number,waterPan:number,falls:number,fallsPan:number}
export function hear(c:Course,s:ArrayLike<number>):Shore{
 const {f,r,l}=riverOf(c)!,x=s[1],v=s[2],side=(dx:number,dv:number)=>{const d=Math.hypot(dx,dv);return d<1?0:(dx*Math.cos(s[3])-dv*Math.sin(s[3]))/d*.75}
 let water:number,waterPan:number
 if(l.strand){const d=Math.max(0,l.strand-6-v);water=1/(1+(d/34)**1.6);waterPan=side(0,1)*smooth(4,40,d)}
 else{const [a,b]=f.local(x,v),d=Math.max(0,Math.abs(b-r.centre(a))-r.wide(a)),p=f.at(a,r.centre(a));water=1/(1+(d/17)**1.8);waterPan=side(p[0]-x,p[1]-v)*smooth(2,20,d)}
 let falls=0,fallsPan=0;const drop=cascadeOf(c)
 // It stands beside the crossing: a murmur behind the trees first, and a roar at the water.
 if(drop){const p=drop.at(0,3),d=Math.hypot(p[0]-x,p[1]-v);falls=1/(1+(d/52)**1.6);fallsPan=side(p[0]-x,p[1]-v)}
 return {water,waterPan,falls,fallsPan}
}
const share=(v:number)=>20*Math.log10(Math.max(1e-4,v))
// At a gallop the wind in the ears covers the small sounds, and rain covers them all.
export const covered=(s:ArrayLike<number>,w:Weather)=>-5*Math.min(1,s[4]/14)-12*w.rain
export function bedsOf(c:Course,s:ArrayLike<number>,w:Weather,near:Close=free):Layer[]{
 const land=landOf(c)?.id,out:Layer[]=[],add=(bed:Bed,db:number,pan=0)=>{if(db>-75)out.push({bed,db,pan})},small=covered(s,w)
 // The wind of the day, and a little of his own.
 const wind=.8*Math.min(8,w.gust)+3*Math.min(1,s[4]/14)
 if(land){
  // A wood and a bank keep out the wind and the water, and a wood has leaves of its own.
  const l=lands[land],h=hear(c,s),less=-4*near.wood-8*near.lane
  if(l.water==='surf')add('surf',-23.5+less+share(h.water),h.waterPan);else{const all=h.water+near.water;add('stream',-25+less+share(all)+.7*small,(h.water*h.waterPan+near.water*.6*near.bank)/Math.max(1e-4,all))}
  if(h.falls)add('falls',-21+share(h.falls),h.fallsPan)
  add('leaves',-37+share(l.leaves)+wind+leafy(near));if(l.air&&!c.night)add(l.air[0],l.air[1]+small+4*near.wood)
  if(w.rain>.02)add('rain',-51+15*w.rain**.7)
  return out
 }
 const own=atHome(c),p=placeOf(c),place=own?'':stops[c.circuit?.site??0].place??''
 if(p.hall)return out
 // Behind a big stand less of the country comes in.
 const wild=c.mode===2||own
 if(!c.night)add('summer',(wild?-42:-52-6*p.mass)+small)
 if(!c.night&&singing[place])add('cicadas',(wild?6:0)+singing[place]-6*p.mass+small)
 if(wild)add('leaves',-43+wind)
 // Rain on the ground, and on the umbrellas and canvas of everybody who sits round it.
 if(w.rain>.02){add('rain',-53+15*w.rain**.7);if(!wild)add('drum',-58+15*w.rain**.7+4*p.mass)}
 return out
}
export type Call={at:number,sound:Bird,take:number,db:number,pan:number,
 // 0 far away in the trees, 1 at the edge of the course.
 near:number}
export function voicesOf(c:Course):Voices|undefined{
 if(c.night)return
 const land=landOf(c)?.id;if(land)return {birds:lands[land].birds,every:lands[land].every,near:-29,far:-42}
 if(atHome(c))return {birds:yard,every:6.4,near:-32,far:-44}
 if(placeOf(c).hall)return
 const birds=rings[stops[c.circuit?.site??0].place??'']??town
 return c.mode===2?{birds,every:7,near:-33,far:-44}:{birds,every:11,near:-40,far:-50}
}
// Bird number k of a ride, by the second at which it calls. In rain they sit in the leaves.
export function callOf(c:Course,v:Voices,k:number,rain:number):Call|undefined{
 const h=mix(k*7919+c.g.length*131+1289),near=((h>>>4)%64)/63,a=(h>>>10)%256/255
 if(rain>.12&&(rain>.45||h%3))return
 // No bird twice in a row, where there is another one.
 const pick=(q:number)=>v.birds[mix(q*6151+c.g.length)%v.birds.length],bird=pick(k)===pick(k-1)&&h%4?v.birds[(v.birds.indexOf(pick(k))+1)%v.birds.length]:pick(k)
 return {at:(k+.1+.75*a)*v.every,sound:bird,take:(h>>>18)%24,db:v.far+(v.near-v.far)*near*near,pan:(((h>>>23)%128)/63.5-1)*.85,near}
}
