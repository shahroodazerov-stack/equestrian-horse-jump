// One horse from its first day to today, for the page of its years. The body,
// the coat, the mane and the time of the year at any moment, and what its diary
// says on the way. All of it is a plain function of the age in weeks, so that the
// picture can follow a finger in both directions.
import {sentence} from '../../content/yard/diary'
import {atHome} from '../../content/yard/hole'
import {classed,placed} from '../../content/yard/rosettes'
import type {Coat} from '../../content/coats'
import {clamp,weekOf,type Entry,type Life,type Moment} from './life'
import {paintOf} from './genes'
import {bodyAt,homebred,partOf,through} from './growth'
import {tallOf} from './hole'
import type {Build} from './loose'
import type {Kept} from './won'

const {min,max,round,floor,exp,cos,PI}=Math
const soft=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)},mix=(a:number,b:number,t:number)=>a+(b-a)*t

// --- The line ------------------------------------------------------------------
// The first year is the longest on it, because most happens there. `u` runs from
// 0, the first day, to 1, today.
const bent=1.75
export const weekAt=(u:number,all:number)=>all*clamp(u,0,1)**bent
export const spotOf=(w:number,all:number)=>all>0?clamp(w/all,0,1)**(1/bent):0
// Where a birthday is. More than fifteen would be a comb.
export function birthdays(all:number):{year:number,u:number}[]{
 const n=floor(all/52+1e-6),out:{year:number,u:number}[]=[]
 for(let y=1;y<=n;y++){const u=spotOf(52*y,all);if(u<.985&&u-(out.at(-1)?.u??0)>.03)out.push({year:y,u})}
 return out
}

// --- What its diary says ----------------------------------------------------------
export type Mark={w:number,u:number,line:string}
// The days one wants to go back to. All others stay in the diary.
const days:((e:Entry)=>string)[]=[
 e=>e[1]==='stood'?'stood':'',e=>e[1]==='named'?'named':'',e=>e[1]==='learned'&&e[2]==='halter'?'halter':'',e=>e[1]==='bought'?'bought':'',e=>e[1]==='backed'?'backed':'',
 e=>e[1]==='first'?'first':'',e=>e[1]==='foaled'?'foaled'+e[0]:'',e=>e[1]==='retired'?'retired':'',e=>e[1]==='lay'?'lay':'',e=>e[1]==='slept'?'slept':''
]
export function marksOf(l:Life,at:Moment,name:string,rosettes:readonly Kept[]=[]):Mark[]{
 const all=max(1e-6,at-l.born),seen=new Set<string>(),out:Mark[]=[],add=(w:number,line:string)=>{if(line&&w>=0&&w<=all+1e-6)out.push({w,u:spotOf(w,all),line})}
 for(const e of l.diary){const key=days.map(f=>f(e)).find(Boolean);if(!key||seen.has(key))continue;seen.add(key);add(e[0]-l.born,sentence(e,name))}
 // The highest one at home has one place, and it moves on when it goes up.
 const tall=tallOf(l);if(tall)add(tall[1]-l.born,atHome(tall[0])+'.')
 const r=rosettes.find(r=>r.horse===name);if(r)add(r.season*52+r.week-l.born,`${classed(r.town,r.kind,r.tall)}: ${placed(r.place)}.`)
 out.sort((a,b)=>a.w-b.w)
 // Two in one week stand side by side and not on top of each other.
 const apart=min(.05,.9/max(1,out.length));for(let i=1;i<out.length;i++)out[i].u=max(out[i].u,out[i-1].u+apart)
 for(let i=out.length-1,most=1;i>=0;i--){out[i].u=min(out[i].u,most);most=out[i].u-apart}
 return out.map(m=>({...m,u:max(0,m.u)}))
}
// The mark one stands at, if there is one.
export const markAt=(list:readonly Mark[],u:number,by=.016)=>list.reduce<Mark|undefined>((a,m)=>Math.abs(m.u-u)<=by&&(!a||Math.abs(m.u-u)<Math.abs(a.u-u))?m:a,undefined)
// A horse without a youth here has no such page.
export const hasYears=(l:Life|undefined,at:Moment)=>!!l&&homebred(l)&&at-l.born>=1

// --- The body -----------------------------------------------------------------------
// From the measured curves to the parts of the scene. It is high behind as a
// two-year-old, and it grows wide last of all.
export function figureAt(w:number):Build{
 const b=bodyAt({born:0,size:100},w),deep=b.depth
 return {trunk:[b.trunk,deep,deep*mix(.86,1,soft(30,230,w))*mix(1.02,1,soft(0,20,w))],neck:b.neck,head:b.head,ear:.70+.30*min(1,w/34),leg:b.leg,bone:b.joint*mix(.90,1,soft(0,40,w))}
}
export const tallAt=(l:{size:number},w:number)=>round(l.size*partOf('height',w))
// How far the croup stands above the withers, in the pitch of the trunk: most of all
// when the hind legs have a spurt, at one year and again at two.
export const behindAt=(w:number)=>.030*exp(-(((w-60)/26)**2))+.040*exp(-(((w-112)/34)**2))
// Metres of mane and tail against those of a grown horse. A brush that stands up,
// then it falls to both sides, then to one.
const manes:[number,number][]=[[0,.0],[16,.05],[34,.17],[52,.30],[78,.48],[104,.66],[156,.90],[208,1]],tails:[number,number][]=[[0,.44],[13,.50],[26,.56],[52,.66],[104,.86],[156,.97],[208,1]]
export const maneAt=(w:number)=>through(manes,w),brushAt=(w:number)=>mix(.55,1,soft(0,20,w))*(1-soft(30,58,w)),tailAt=(w:number)=>through(tails,w)
// How unsure it stands: legs apart, and a sway that is gone in two weeks.
export const newAt=(w:number)=>exp(-w/1.1)
export const wetAt=(w:number)=>1-soft(.02,.35,w)

// --- The time of the year ----------------------------------------------------------------
// 0 in July, 1 in January. Coats follow it a little later than grass.
export const coldAt=(week:number)=>.5+.5*cos(2*PI*(week-2.5)/52)
export type Season={cold:number,green:number,gold:number,snow:number}
export function seasonAt(at:Moment):Season{
 const n=((weekOf(at)%52)+52)%52,cold=coldAt(n)
 return {cold,green:soft(12,21,n)*(1-soft(26,42,n)*.75),gold:soft(36,42,n)*(1-soft(46,50,n)),snow:max(1-soft(3.5,8,n),soft(49,51.5,n))}
}
// Length of the coat against that of summer. The first coat of a foal is a fleece,
// and nobody grows a winter coat like a weanling or a yearling.
export const furAt=(w:number,at:Moment)=>{const winter=soft(.42,.95,coldAt(weekOf(at)+1.5)),young=1-soft(90,240,w);return 1+mix(.8,2.1,young)*winter+1.1*(1-soft(8,20,w))}

// --- The coat ---------------------------------------------------------------------------------
type Paint=Omit<Coat,'label'|'group'>
const tones=['coat','pale','dark'] as const,hex=(a:number,b:number,t:number)=>[16,8,0].reduce((n,s)=>n|round(mix(a>>s&255,b>>s&255,t))<<s,0)
export function between(a:Paint,b:Paint,t:number):Paint{
 if(t<=0)return a;if(t>=1)return b
 const n=(k:'roan'|'fleck'|'line')=>mix(a[k]??0,b[k]??0,t),three=(p:readonly number[],q:readonly number[])=>p.map((v,i)=>mix(v,q[i],t)) as [number,number,number]
 return {...Object.fromEntries(tones.map(k=>[k,three(a[k],b[k])])),points:mix(a.points,b.points,t),mealy:mix(a.mealy,b.mealy,t),gloss:mix(a.gloss,b.gloss,t),sheen:mix(a.sheen,b.sheen,t),top:mix(a.top??1,b.top??1,t),
  dapple:three(a.dapple??[b.dapple?.[0]??0,0,0],b.dapple??[a.dapple?.[0]??0,0,0]),roan:n('roan'),fleck:n('fleck'),line:n('line'),pied:b.pied,
  hair:{mane:hex(a.hair.mane,b.hair.mane,t),streak:hex(a.hair.streak,b.hair.streak,t),tip:hex(a.hair.tip,b.hair.tip,t),tail:a.hair.tail.map((c,i)=>hex(c,b.hair.tail[i],t))}} as Paint
}
// The recipe of the coat at any age, without a step: the genes say what it is at a
// few ages, closer together in the first year, and between them it is a mixture.
const ages=[.02,.45,.62,.80,1,1.25,1.5,1.75,2,2.3,2.6,3,3.5,4,...Array.from({length:32},(_,i)=>5+i)]
export function painter(genes:string,all:number):(w:number)=>Paint{
 const rows=new Map<number,Paint>(),row=(i:number)=>{let p=rows.get(i);if(!p){p=paintOf(genes,ages[i]);rows.set(i,p)}return p}
 void all
 return w=>{const y=w/52;let i=0;while(i<ages.length-2&&y>=ages[i+1])i++;return between(row(i),row(i+1),clamp((y-ages[i])/(ages[i+1]-ages[i]),0,1))}
}
// The first coat goes between the tenth and the twentieth week, in patches: the head
// and the legs first, the back last. 0 is all fleece, 1 is all new.
export const moultAt=(w:number)=>soft(8,21,w)
