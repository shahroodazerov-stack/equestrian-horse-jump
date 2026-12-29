// Which of the people who were scanned (crowd-scans.ts) comes where. They take the places that a rider passes close by:
// the ring crew, the groom, the officials in the lane, and the guests of the first rows and at the rail. There are
// eight of them, so nobody has a double within sight: whoever is asked next is the one whose last place is farthest away.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import type {Guest} from './crowd-parties'
import {pairFrom} from './crowd-parties'
import type {ScanName,Wear} from './crowd-scans'
import {colourFor,coolness,dressOf,indoors,placeOf} from './crowd-wardrobe'

const {hypot,min,max,floor,sin,abs}=Math
const part=(x:number)=>x-floor(x)
// Shoes for sand and grass, and shoes for a floor.
const afoot:ScanName[]=['nathan','manuel','sophia'],smart:ScanName[]=['eric','carla','claudia'],guests:ScanName[]=['carla','nathan','sophia','eric','manuel','kana','claudia','shorts']
// Bare arms and shorts stay at home when it is cool.
const summer=new Set<ScanName>(['shorts','sophia','nathan','manuel'])
const khaki=0x8f8061,ink=0x1c1e23,stone=0x8b867a,navy=0x222c40,chalk=0xcfccc4,olive=0x565742,denim=undefined
// Hair as people have it in daylight, for whom it goes with the brows and the beard. Half of them keep their own.
const [black,dark,brown,chestnut,fair,blond,grey]=[0x1d1613,0x2c1f18,0x46301f,0x6a4526,0x7e5d39,0x82633f,0x7a7671]
const manes:Record<ScanName,number[]>={eric:[brown,grey],carla:[brown,dark,chestnut],claudia:[brown,chestnut,fair,dark],sophia:[black,dark,fair,brown],nathan:[black,chestnut,brown,grey,fair],manuel:[brown,chestnut,dark],kana:[black,dark,chestnut],shorts:[brown,dark,chestnut,blond,grey]}
const maneOf=(s:ScanName,q:number)=>q<.42?undefined:manes[s][floor((q-.42)/.58*manes[s].length)]
export const facesMost=120
type At={x:number,y:number,z:number}
export function recast(c:Course|undefined,list:Guest[],jobs:Guest[],has:(g:Guest)=>boolean,rain=false):Guest[]{
 if(!c?.circuit||c.home||c.mode!==0&&c.mode!==3)return list
 const site=c.circuit.site,stop=stops[site],f=floorOf(c),roof=indoors(c),sun=!roof&&!c.night&&!rain,cool=coolness(c)+(rain?1:0),dress=dressOf(c),given:{at:At,scan:ScanName}[]=[]
 // The one whose last place is farthest from here. Close to each other every one of them comes once.
 const ask=(p:At,pool:ScanName[],own:number)=>{let best:ScanName|undefined,far=-1;pool.forEach((s,i)=>{let d=99;for(const g of given)if(g.scan===s)d=min(d,hypot(g.at.x-p.x,g.at.z-p.z,2*(g.at.y-p.y)));const v=min(d,40)+3*part(own*7.31+i*.618);if(v>far){far=v;best=s}});return {scan:best!,far}}
 const take=(g:Guest,scan:ScanName,more:Partial<Guest>)=>{const was={scan:g.scan,job:g.job};Object.assign(g,{scan,alt:undefined,weave:0,cloth:0xcfccc3},more);if(!has(g)){Object.assign(g,was);return false}given.push({at:{x:g.x,y:g.y,z:g.z},scan});return true}
 // ---------------------------------------------------------------- those who work there
 const crew=stop.crew
 jobs.forEach((g,i)=>{
  const own=part(sin(g.phase*12.9+i*4.1+site)*43758.5453),q=part(own*17.3),wears:Wear[]=[]
  if(g.scan||g.gear)return
  // Photographers come in what they like and have to hang a pass round the neck. Whoever films has the director in the ear.
  if(g.job==='press'||g.job==='kneels'||g.does==='snaps'||g.does==='low'||g.does==='tripod'||g.does==='shoulder'){
   const films=g.does==='tripod'||g.does==='shoulder';wears.push(films?'headset':'badge');if(!roof&&own<.55)wears.push('cap')
   // Nobody goes down on one knee in the sand in the summer top and ballet shoes.
   const down=g.job==='kneels'||g.does==='low',s=ask(g,cool>1.6?['nathan','manuel']:down?['nathan','manuel','shorts']:['nathan','manuel','shorts','sophia'],own).scan;g.does??=g.job==='press'?'snaps':'low'
   take(g,s,{job:'hand',cloth:films?ink:[ink,navy,stone,olive,0x54606b][floor(q*5)],alt:s==='shorts'?[khaki,ink,navy][floor(q*3)]:[denim,ink,khaki,stone][floor(part(q*7)*4)],wears,mane:maneOf(s,part(own*23.3)),hat:[[ink,ink],[navy,navy],[stone,stone],[khaki,navy]][floor(part(own*31)*4)] as [number,number]})
   return
  }
  // Behind the camera on its pedestal: black, a headset, and nothing to do until the bell.
  if(g.role==='tv'&&g.job==='waits'){const s=ask(g,['nathan','manuel'],own).scan;take(g,s,{job:'hand',does:(['pocket','behind',undefined] as const)[floor(q*3)],cloth:ink,alt:[ink,khaki,denim][floor(part(q*7)*3)],wears:own<.5&&!roof?['headset','cap','badge']:['headset','badge'],mane:maneOf(s,part(own*23.3)),hat:[ink,ink]});return}
  // The steward at the gate is dressed for the show, everybody else for the work.
  if(g.does==='radio'){take(g,ask(g,smart,own).scan,{wears:sun?['glasses','badge']:['badge'],mane:maneOf('eric',part(own*23.3))});return}
  if(g.job==='hand'||g.job==='crew'){
   if(own<(crew?.caps??.62)&&!roof)wears.push('cap');/* Whoever stands in the sun all day without a peak over his eyes wears dark glasses. */if(sun&&q<(own<(crew?.caps??.62)?.55:.92))wears.push('glasses');if(part(own*5.7)<.45)wears.push('radio');if(part(own*3.1)<(crew?.passes??.2))wears.push('badge');if(part(own*9.7)<.12)wears.push('headset')
   // The young woman in the summer top has come to look on: nobody carries poles in that, whatever colour it is dyed.
   const {scan:s,far}=ask(g,afoot.filter(s=>s!=='sophia'),own)
   // Four men wait in one corner and there are only two of these: whoever else stands in the same picture is somebody else in the same shirt
   // (crowd-public.ts). The one in shorts had his hands in his pockets when he was photographed: dyed, he shows it at the collar and the hips.
   if(far<45&&(!g.has||g.has==='seat')){g.twin=true;g.cloth=crew?.top??g.cloth;g.legs=crew?.legs;return}
   if(g.job==='hand')g.does??=([undefined,'behind','pockets','pocket','hips','behind','pockets'] as const)[floor(part(own*47.3)*7)]
   take(g,s,{cloth:crew?.top??g.cloth,alt:crew?.legs??[denim,khaki,ink,denim,stone][floor(q*5)],wears,mane:maneOf(s,part(own*23.3)),hat:crew?.cap??[g.cloth,g.cloth]})
  }else if(g.job==='groom'&&g.has!=='case')take(g,ask(g,['manuel','nathan'],own).scan,{cloth:[navy,olive,0x7a2f34,0x39465a][floor(q*4)],wears:own<.4&&!roof?['cap']:[],hat:[navy,navy]})
  else if(g.job==='builder')take(g,roof?'eric':'manuel',{cloth:roof?0xcfccc3:chalk,alt:roof?undefined:khaki,wears:sun?['cap','glasses','radio']:['radio'],hat:[stone,stone]})
  else if(g.job==='lane'&&g.figure?.startsWith('standing'))take(g,ask(g,smart,own).scan,{wears:sun&&q<.5?['glasses','badge']:['badge'],hat:[navy,navy]})
 })
 // ---------------------------------------------------------------- those who look on
 // In the rain they have hoods, capes and umbrellas (crowd-rain.ts), and those are cut for the drawn ones.
 if(rain)return list
 // The closer a place is to where the horses go, the sooner somebody real sits in it.
 const way=Float64Array.from(c.route.flatMap(([x,v])=>[x,-v]))
 // Who sits high up or far to the side is out of reach before his way is measured.
 const near=(p:At)=>{const more=max(0,abs(p.x)-f.half)*.2+2.2*max(0,p.y-.6);if(more>=26)return 99;let d=1e4,at=-1;for(let i=0;i<way.length;i+=2){const x=way[i]-p.x,z=way[i+1]-p.z,q=x*x+z*z;if(q<d){d=q;at=i}}return (at<0?99:min(99,hypot(way[at]-p.x,way[at+1]-p.z)))+more}
 const open=list.map((g,i)=>({g,i,d:g.role==='waiter'||g.job||g.gear||g.under||g.size<.86||g.sheet==='rail'&&(g.who??0)>=pairFrom||g.walk?99:near(g)})).filter(o=>o.d<26).sort((a,b)=>a.d-b.d),gone=new Set<number>()
 for(const {g,i,d} of open){
  if(gone.size>=facesMost)break
  // Nobody goes to a beach in a waistcoat or a blazer.
  const own=part(sin(g.phase*37.7+g.x*3.1+g.z*1.7)*24634.6345),q=part(own*13.7),r=part(own*29.3),pool=cool>1.7?guests.filter(s=>!summer.has(s)||r<.3&&s!=='shorts'):cool>1.05?guests.filter(s=>s!=='shorts'):cool<.35&&g.role!=='loge'&&!(placeOf(c).smart??0)?guests.filter(s=>!smart.includes(s)):guests
  // Whoever stands on the sand itself trains one of those who ride. He has not come in torn shorts and sandals.
  const {scan,far}=ask(g,inside(f,g.x,g.z)>.2?pool.filter(s=>s!=='shorts'):pool,own);if(far<(g.sheet==='seated'?4.6:6.5))continue
  // Half of them keep what they came in. The others have been to another shop.
  const other=q<.58,legs=[navy,navy,ink,ink,khaki,khaki,stone,chalk,olive][floor(part(own*41.7)*9)]
  const wears:Wear[]=[];if(sun&&r<.42)wears.push('glasses');if(g.role==='loge'&&part(own*7.7)<.5)wears.push('badge')
  if(take(g,scan,{cloth:other?colourFor(dress,cool,part(own*3.3),part(own*5.9)):0xcfccc3,alt:other&&part(own*11.3)<.7?legs:undefined,wears,mane:maneOf(scan,part(own*53.9)),size:min(1.03,max(.95,g.size)),mirror:part(own*19.1)<.5&&scan!=='nathan'}))gone.add(i)
 }
 jobs.push(...list.filter((_,i)=>gone.has(i)))
 return list.filter((_,i)=>!gone.has(i))
}
