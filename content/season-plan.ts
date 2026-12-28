// The season, week by week. Fictional series at the real venues, with the
// shows near the time of year at which each place holds its own. Small shows
// run on both sides of the Atlantic, so that every yard has some within reach.
import {stops} from './circuit'
import {tr} from './text'
import {surveyed} from './grounds'
import {lands} from './country'

export type Place={id:string,city:string,name:string,flag:string,lat:number,lon:number,site?:number,land?:string,sand:boolean,indoor:boolean}
const first:[string,string,number,number][]=[
 ['athens','GRE',37.892,23.941],['aachen','GER',50.793,6.096],['calgary','CAN',50.891,-114.099],['dublin','IRL',53.326,-6.229],['rome','ITA',41.914,12.486],
 ['paris','FRA',48.839,2.379],['monaco','MON',43.735,7.42],['doha','QAT',25.318,51.434],['geneva','SUI',46.234,6.118],['london','GBR',51.487,-.158]]
export const codes:Record<string,string>={gb:'GBR',fr:'FRA',de:'GER',se:'SWE',ch:'SUI',nl:'NED',us:'USA',mx:'MEX',br:'BRA',cn:'CHN',jp:'JPN',au:'AUS',sa:'KSA',pt:'POR',es:'ESP',it:'ITA'}
const afield:Record<string,[number,number]>={alps:[48.2,-114.31],jungle:[-22.86,-43.4],shore:[52.94,.73],autumn:[52.64,-.45],blossom:[36.35,138.6],lavender:[41.75,12.77],heather:[56.77,-3.85],bluegrass:[38.05,-84.5]}
export const places:Record<string,Place>={}
// A show that has moved is where it is now.
first.forEach(([id,flag,lat,lon],k)=>{const to=stops.findIndex(s=>s.was===k),site=to<0?k:to,s=stops[site];places[id]={id,city:s.city,name:s.name,flag,lat,lon,site,sand:s.sand,indoor:s.scene==='hall'||s.scene==='glass'}})
stops.forEach((s,site)=>{if(!s.place||first[site])return;const at=surveyed(s.place),id=s.place==='ramatuelle'?'sttropez':s.place;places[id]={id,city:s.city,name:s.name,flag:codes[s.flag!]??'',lat:at.lat,lon:at.lon,site,sand:s.sand,indoor:false}})
lands.forEach(l=>{const [lat,lon]=afield[l.id];places[l.id]={id:l.id,city:l.city,name:l.name,flag:codes[l.flag]??'',lat,lon,land:l.id,sand:false,indoor:false}})
export const placeAt=(site:number)=>Object.values(places).find(p=>p.site===site||p.site!==undefined&&stops[p.site].was===site)!

// Level 0 is a national show, 1 to 5 the stars of an international one.
export type Leg='gold'|'derby'|'nations'|'bars'|'ride'|'combined'|'bronzeFinal'|'silverFinal'|'nationsFinal'|'worldFinal'|'championship'
export type Show={id:string,week:number,place:string,level:number,legs:Leg[]}
export const opening=3,closing=49
const flags:Record<string,Leg>={G:'gold',D:'derby',T:'nations',B:'bars',X:'ride',C:'combined',b:'bronzeFinal',s:'silverFinal',t:'nationsFinal',W:'worldFinal',H:'championship'}
const plan=`
3 vejer 0|paris 0|mexico 0|wellington 2|alula 4
4 geneva 0|wellington 3
5 barcelona 0|miami 0|vejer 1|wellington 4 B
6 athens 0|wellington 0|vejer 2|alula 5 G
7 paris 0|cascais 1|mexico 1|vejer 3|wellington 4
8 barcelona 0|jungle 0 X|wellington 0|miami 3|doha 4
9 cascais 0|london 0|miami 1|vejer 2|doha 5 G
10 mexico 0|athens 1|wellington 2|vejer 3 B
11 vejer 0|geneva 0|miami 0|barcelona 1|wellington 4 T
12 wellington 0|rome 1|barcelona 2|paris 5 G
13 cascais 0|vejer 3|wellington 4
14 versailles 0|miami 0|cascais 2|mexico 3
15 hickstead 0|shore 0 X|barcelona 1|tokyo 4|miami 5 G
16 chantilly 0|wellington 0|rome 2|mexico 4 B
17 rotterdam 0|bluegrass 0 C|athens 1|versailles 3|mexico 5 G
18 dublin 0|blossom 0 X|sttropez 1|hamburg 3
19 hickstead 0|calgary 0|stgallen 2|hamburg 4 D
20 versailles 1|athens 2|labaule 5 T
21 falsterbo 0|newyork 0|barcelona 3|rome 5 G
22 chantilly 1|calgary 1|dublin 2|stgallen 4 T
23 cascais 0|rotterdam 2|sttropez 4 B
24 rotterdam 0|newyork 0|vejer 1|stockholm 5 G
25 hickstead 1|versailles 2|rotterdam 4 T
26 hamburg 0|calgary 0|cascais 3|monaco 4
27 stockholm 0|sttropez 1|versailles 3|aachen 5 G
28 dublin 1|newyork 1|chantilly 3|falsterbo 4 T D
29 stgallen 0|calgary 0|barcelona 2|monaco 5 B
30 alps 0 C|falsterbo 1|versailles 2|hickstead 4 T D
31 rotterdam 0|newyork 0|labaule 2|dublin 5 G
32 hamburg 1|athens 3|chantilly 4
33 aachen 0|calgary 1|stockholm 2|london 5 G
34 dublin 0|newyork 0|cascais 3|aachen 5 H
35 heather 0 X|labaule 1|rotterdam 3|calgary 4
36 hickstead 0|autumn 0 C|hamburg 2|calgary 5 G
37 calgary 0|versailles 1|athens 2|newyork 4 B
38 chantilly 1|rome 3|newyork 5 G
39 lavender 0 X|mexico 0|vejer 2|rio 4
40 cascais 1|athens 3|barcelona 5 t
41 vejer 0|miami 0|rome 2|sydney 4
42 cascais 0|wellington 1|barcelona 3|shanghai 4
43 vejer 1|geneva 3|tokyo 4 B
44 mexico 0|athens 1|paris 3 s
45 geneva 0|vejer 2|rio 4
46 miami 0|barcelona 1 b|doha 3|alula 4
47 vejer 0|wellington 0|cascais 2|doha 4 B
48 athens 0|vejer 1|mexico 1|london 4
49 barcelona 0|geneva 5 W`
const base:Show[]=plan.trim().split('\n').flatMap(row=>{
 const cut=row.indexOf(' '),week=+row.slice(0,cut)
 return row.slice(cut+1).split('|').map(part=>{const [place,level,...legs]=part.split(' ');return {id:week+place,week,place,level:+level,legs:legs.map(f=>flags[f])}})
})
// The championship moves every year. The rest of the season keeps its weeks.
export const hosts=['aachen','rotterdam','athens','stockholm','versailles','hickstead','calgary','falsterbo']
const years=new Map<number,Show[]>()
export function calendar(season:number):Show[]{
 let found=years.get(season)
 if(!found){
  const host=hosts[(season+hosts.length-1)%hosts.length]
  years.set(season,found=base.map(s=>s.legs.includes('championship')?{...s,place:host,id:s.week+host}:s))
 }
 return found
}
export const inWeek=(season:number,week:number)=>calendar(season).filter(s=>s.week===week)
export const showOf=(season:number,id:string)=>calendar(season).find(s=>s.id===id)
// Monday of week 1 falls on 29 December, so week 3 opens on 12 January.
const months=[tr`January`,tr`February`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`August`,tr`September`,tr`October`,tr`November`,tr`December`],short=[tr`Jan`,tr`Feb`,tr`Mar`,tr`Apr`,tr`May`,tr`Jun`,tr`Jul`,tr`Aug`,tr`Sep`,tr`Oct`,tr`Nov`,tr`Dec`],days=[31,28,31,30,31,30,31,31,30,31,30,31]
export function dateOf(week:number,day=0):{day:number,month:number}{
 let n=(week-2)*7+5+day,m=0
 while(n>days[m]){n-=days[m];m=(m+1)%12}
 return {day:n,month:m}
}
export function dates(week:number,from=3,to=6){
 const a=dateOf(week,from),b=dateOf(week,to)
 return from===to?tr`${a.day} ${months[a.month]}`:a.month===b.month?tr`${a.day}–${b.day} ${months[a.month]}`:tr`${a.day} ${short[a.month]} – ${b.day} ${short[b.month]}`
}
export const monthOf=(week:number)=>months[dateOf(week,3).month]
export const levels=['National','1*','2*','3*','4*','5*']
export const series={
 bronze:{name:'Bronze Tour',about:'Grands Prix of national and 1* shows',best:8,places:20,final:46,levels:[0,1]},
 silver:{name:'Silver Tour',about:'Grands Prix of 2* and 3* shows',best:8,places:20,final:44,levels:[2,3]},
 gold:{name:'Gold Tour',about:'Twelve 5* Grands Prix',best:7,places:16,final:49,levels:[5]}
} as const
export type Tour=keyof typeof series
// Kilometres along the great circle, with the detours of a real road.
export function distance(a:{lat:number,lon:number},b:{lat:number,lon:number}){
 const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2
 return Math.round(6371*2*Math.asin(Math.sqrt(h))*1.18/10)*10
}
