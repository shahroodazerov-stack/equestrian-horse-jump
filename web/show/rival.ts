// The two at the microphone over the round of somebody else, who rides after you and can
// still change your place. The round is known to its end before it is shown, so all of the
// words are laid out at the beginning, each at its tick, and nobody talks over the last fence.
import {dice} from '../../content/people'
import {fill,holds,type Said,type Tongue,type Voice} from './commentary'
import type {Facts} from './facts'
import {pronounOf} from './pronouns'
import {bare,pieces} from './voice/pieces'
export type Score={faults:number,time:number}
export type Rival={
 name:string,horse:string,sex?:Facts['sex'],
 // Ticks of the ride: the first picture, every jump with whether a rail fell there, the end.
 from:number,to:number,jumps:readonly {tick:number,down?:boolean}[],
 // What he brings along from the rounds before and has at the end. Then the one who has to
 // be beaten: you, or whoever is in front of him.
 before:number,ends:Score,against:Score&{name:string},
 // You are in front.
 front:boolean,
 // He is left at `to`, before the finish, because a rail has decided it. `wins` is who has it then,
 // when it is not you.
 early?:boolean,wins?:string}
const rate=120
const better=(a:Score,b:Score)=>a.faults-b.faults||a.time-b.time
export function wordsOver(tongue:Tongue,r:Rival,seed:number):Said[]{
 const {against:a,ends}=r,won=better(ends,a)<0,gap=Math.abs(ends.time-a.time),level=ends.faults===a.faults,said:Said[]=[],used=new Set<string>()
 const pick=dice('rival',r.name,r.horse,seed),words={...tongue.rider[pronounOf(r.name)],...tongue.horse(r.sex)}
 const all:Facts={rider:r.name,last:r.name.split(' ').slice(1).join(' ')||r.name,horse:r.horse,time:ends.time,leader:a.name,leadT:a.time,leadClear:!a.faults,front:r.front,close:level?gap<.5:undefined,quicker:level?ends.time<a.time:undefined,clean:!ends.faults&&!r.before,fate:won?r.front?'takes':'passes':r.front||r.wins?'holds':'behind',across:!r.early}
 // Says one line that fits at this tick and is over by `latest`. Where it ended comes back.
 const say=(f:Partial<Facts>,at:number,latest:number,voice?:Voice):number|undefined=>{
  const facts={...all,...f},fits:{id:string,weight:number,parts:{voice:Voice,text:string,pieces?:string[],long:number}[]}[]=[]
  for(const l of tongue.lines){
   if(l.group!=='rival'||voice&&l.voice!==voice||used.has(l.id)||!holds(l.when,facts))continue
   const parts=l.text.split(' | ').map((t,i)=>{
    const who:Voice=i%2?l.voice==='caller'?'expert':'caller':l.voice,s=fill(tongue.before?.(t,words)??t,facts,words,tongue,!!tongue.spoken);if(!s)return
    const cut=tongue.spoken&&pieces(s,tongue.number),text=bare(s),long=cut?tongue.spoken!(who,cut):text.split(' ').length/tongue.pace+.3
    return long===undefined?undefined:{voice:who,text:tongue.opens?.(text)??text,...(cut?{pieces:cut}:{}),long}
   })
   if(parts.every(p=>p)&&at+parts.reduce((n,p)=>n+p!.long+.25,0)*rate<=latest)fits.push({id:l.id,weight:l.weight,parts:parts as never})
  }
  if(!fits.length)return
  const top=Math.max(...fits.map(q=>q.weight)),list=fits.filter(q=>q.weight>=top-1),one=list[Math.floor(pick()*list.length)];used.add(one.id)
  let t=at;for(const [i,p] of one.parts.entries()){said.push({id:one.id+(i?'/'+(i+1):''),voice:p.voice,text:p.text,at:Math.round(t),until:Math.round(t+p.long*rate),group:'rival',on:f.scene==='end'?'after':'open',gate:0,...(p.pieces?{pieces:p.pieces}:{})});t+=(p.long+.25)*rate}
  return t
 }
 const last=r.jumps.at(-1)?.tick??r.to,near=r.early?Infinity:(r.jumps.at(-2)?.tick??r.from)+.7*rate;let free=r.from+.4*rate,faults=r.before
 // Rails first: whatever else there is to say has to fit between them. The one that decides it is
 // spoken over the change to the other face.
 const rails=r.jumps.filter(j=>j.down).map(j=>{faults+=4;return {at:j.tick+.45*rate,gone:faults>a.faults}}),next=(t:number)=>Math.min(...rails.map(q=>q.at).filter(q=>q>=t),Infinity)
 free=say({scene:'in'},free,Math.min(next(free),near,last-.4*rate))??free
 let told=false
 for(const q of rails){if(q.at<free||told)continue;const t=say({scene:'rail',chance:q.gone?'gone':'open'},q.at,r.to+(r.early?1.6:.3)*rate);if(t){free=t;told=q.gone}}
 // Whoever is out of it is not raced against the clock any more.
 if(!told&&(level||!ends.faults&&a.faults)){const t=Math.max(free,near);if(t<last-1.2*rate)free=say({scene:'near'},t,Math.min(next(t),last-.3*rate))??free}
 const end:Partial<Facts>={scene:'end',...(r.wins&&!won?{leader:r.wins}:{})}
 free=say(end,Math.max(free,r.to+.35*rate),Infinity,'caller')??Math.max(free,r.to)
 say(end,free+.3*rate,Infinity,'expert')
 return said.sort((x,y)=>x.at-y.at)
}
