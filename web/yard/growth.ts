// From the first day to the last field: how tall, how it is built, what it may
// do and how far work can bring it at each age.
import {clamp,skills,tempers,write,type Life,type Moment,type Six} from './life'
import {ages,lessons,measures,type Lesson,type Part} from '../../content/yard/names'
import {ownPrefix} from './pedigree'

export const weeks=(l:{born:Moment},at:Moment)=>Math.max(0,at-l.born)
// Exact age in years. The calendar age, by which classes go, is `ageOf`.
export const years=(l:{born:Moment},at:Moment)=>weeks(l,at)/52

// A curve through measured points that never turns back between them.
export function through(points:readonly (readonly [number,number])[],x:number):number{
 const n=points.length;if(x<=points[0][0])return points[0][1];if(x>=points[n-1][0])return points[n-1][1]
 const d=points.slice(1).map((p,i)=>(p[1]-points[i][1])/(p[0]-points[i][0])),m=points.map((_,i)=>i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]))
 const k=points.findIndex((p,i)=>i<n-1&&x<points[i+1][0]),[x0,y0]=points[k],[x1,y1]=points[k+1],h=x1-x0,t=(x-x0)/h
 return (1+2*t)*(1-t)**2*y0+t*(1-t)**2*h*m[k]+t*t*(3-2*t)*y1+t*t*(t-1)*h*m[k+1]
}
// Share of the grown measure at an age in weeks. The horse of the scene is
// grown, so these are the scales of its parts.
export const partOf=(part:Part,w:number)=>through(measures[part],w)
export type Frame=Record<Part,number>&{withers:number}
export function bodyAt(l:{born:Moment,size:number},at:Moment):Frame{
 const w=weeks(l,at),out={} as Frame
 for(const k of Object.keys(measures) as Part[])out[k]=partOf(k,w)
 out.withers=l.size*out.height
 return out
}
export const heightAt=(l:{born:Moment,size:number},at:Moment)=>Math.round(l.size*partOf('height',weeks(l,at)))
// What the yard would guess of a youngster: grown height from today's stick.
export const guessed=(tall:number,w:number)=>Math.round(tall/partOf('height',w))

// --- Heights of fences and qualities ----------------------------------------------
// The career counts in centimetres, the ride in points: 1.25 m is the decent
// national horse with 50, and each centimetre is 1.1 points.
export const levelOf=(cm:number)=>50+(cm-125)*1.1
const cmOf=(level:number)=>125+(level-50)/1.1
// The jump of a horse as one number: the mean of what `traitsOf` makes of
// power and scope.
export const jumpOf=(s:readonly number[])=>.575*s[0]+.175*s[2]+.25*s[4]
// Scope and grade as the career writes them, in steps of five centimetres.
export const heightOf=(s:readonly number[])=>clamp(Math.round(cmOf(jumpOf(s))/5)*5,100,165)

// What age allows. From five to eleven these are the steps of `ripe` in the
// career, and tests/yard-foals.ts holds the two together.
export const ripeAt=(age:number)=>age<3?0:[60,90,120,130,140,140,145,155,165][clamp(age-3,0,8)]
// Best years are ten to thirteen. From fourteen on wind and back go first,
// then strength. Technique and heart stay. Before five a youngster has a share
// of what it will have then, so that no birthday takes anything away.
const early=[.36,.42,.5,.62,.8]
export function within(l:Pick<Life,'cap'|'born'>,at:Moment):Six{
 const y=Math.floor(at/52)-Math.floor(l.born/52),full=jumpOf(l.cap),room=levelOf(ripeAt(Math.max(5,y))),less=Math.max(0,full-room),share=early[y]??1,young=clamp((y-1)/6,.12,1),old=(from:number,by:number)=>Math.max(0,y-from)*by
 const top=y>16?levelOf([150,140,130][Math.min(2,y-17)]):99,down=Math.max(0,full-top)
 return skills.map((k,i)=>{
  const c=l.cap[i],jump=k==='strength'||k==='supple'||k==='technique'
  const v=jump?Math.max(8,c-less)*share:c*(k==='courage'?Math.max(.55,young):k==='rideable'?Math.max(.4,Math.min(1,young+.12)):young)
  return Math.round(clamp(v-(k==='strength'?Math.max(down,old(15,1.5)):k==='supple'?Math.max(down,old(14,2)):k==='stamina'?old(14,3):k==='technique'?down:0),3,c))
 }) as Six
}

// What comes by itself, in a field with friends. Muscle and nerve grow with the
// body until the sixth year, and obedience hardly at all. The rest is work.
const free=[.8,.6,.75,.3,.55,.75]
export function matured(l:Life,at:Moment):Life{
 if(!homebred(l))return l
 const has=within(l,Math.min(at,(Math.floor(l.born/52)+5)*52)),skill=l.skill.map((v,i)=>Math.max(v,Math.round(has[i]*free[i]))) as Six
 return skill.every((v,i)=>v===l.skill[i])?l:{...l,skill}
}

// --- Seasons of life ------------------------------------------------------------
export type Age=(typeof ages)[number]
export function ageAt(l:{born:Moment},at:Moment):Age{
 const w=weeks(l,at),y=Math.floor(at/52)-Math.floor(l.born/52)
 return ages.find(a=>a.until==='weeks'?w<a.to:y<=a.to)??ages.at(-1)!
}
// What can be done with this horse now that has not been learned yet. Only a
// horse whose dam stood in the yard, or that came here before it was four, was
// brought up here. All others came with their schooling done.
export const homebred=(l:Pick<Life,'dam'|'diary'|'born'>)=>l.dam.startsWith(ownPrefix)||l.diary.some(e=>e[1]==='bought'&&Math.floor(e[0]/52)-Math.floor(l.born/52)<4)
const said=(l:Pick<Life,'diary'>,what:string,id?:string)=>l.diary.some(e=>e[1]===what&&(id===undefined||e[2]===id))
const before=(id:string):string[]=>[id,...(lessons.find(q=>q.id===id)?.after??[]).flatMap(before)],toBack=new Set(before('back'))
// The first rider is a line of its own in the diary, and nobody gets that far
// without a headcollar.
export const learned=(l:Pick<Life,'diary'|'dam'|'born'>,id:string)=>!homebred(l)||said(l,'learned',id)||toBack.has(id)&&said(l,'backed')
export function open(l:Pick<Life,'born'|'diary'|'sex'|'dam'>,at:Moment):Lesson[]{
 const w=weeks(l,at)
 return lessons.filter(q=>w>=q.from&&w<=(q.to??1e9)&&!learned(l,q.id)&&(!q.after||q.after.every(a=>learned(l,a)))&&(!q.sex||q.sex.includes(l.sex)))
}
// One lesson. `kind` runs from 0, forced on it, to 1, given all the time it
// needs. Returns the life afterwards. Character moves by a few points and at
// most twenty in a lifetime, and what is forced comes back the wrong way.
export function teach(raw:Life,id:string,kind:number,at:Moment):{life:Life,went:'well'|'so'|'badly'}{
 const l=matured(raw,at),q=lessons.find(a=>a.id===id);if(!q||!open(l,at).includes(q))return {life:l,went:'so'}
 const k=clamp(kind,0,1),quick=(l.nature[4]-50)/200,good=k*(1+quick),went=good>.62?'well':good>.35?'so':'badly',s=went==='well'?1:went==='so'?.35:-.8
 const most=within(l,at),drift=l.drift.map((d,i)=>{const by=(q.drift[tempers[i]]??0)*s;return clamp(Math.round((d+by*(1-Math.abs(d)/26))*10)/10,-20,20)}) as Life['drift']
 const trust=clamp(Math.round((l.trust+q.trust*s)*10)/10),skill=l.skill.map((v,i)=>{const by=q.skill?.[skills[i]]??0;return by&&s>0?Math.max(v,Math.min(most[i],Math.round(v+by*s))):v}) as Six
 return {life:write({...l,drift,trust,skill,diary:[...l.diary]},at,...(went==='badly'?['balked',id]:id==='back'?['backed']:['learned',id]) as [string,...string[]]),went}
}
// White hairs round the eyes, a hollow back: 0 until fifteen, 1 at thirty.
export const worn=(l:{born:Moment},at:Moment)=>clamp((years(l,at)-15)/15,0,1)
