// The loudspeakers of the ground. One line at a time, put together from what has been
// recorded, and played by the horns around the ring (web/audio.ts).
import {nations} from '../../../content/people'
import {release} from '../../sound/sounding'
import {number} from '../lines/en/words'
import {from,pieces,to} from '../voice/pieces'
import type {Shelf} from '../voice/shelf'
import type {Situation} from '../situation'
import {lines,type Call} from './lines'

export type Told={country?:string,rider?:string,horse?:string,cls?:string,city?:string,time?:string,faults?:number,efforts?:number,limit?:number}
export const landOf=(team:string)=>nations[team]?.country
// Who comes in now.
export const entry=(s:Situation):[Call,Told]=>[s.class.stage==='jumpoff'?'again':s.start.of>1&&s.start.pos===s.start.of?'last':'ride',{country:landOf(s.rider.nation??''),rider:s.rider.name,horse:s.horse.name}]
// What the ground is told after a round, by the endings of web/app/state.ts. After a fall
// everybody looks at the rider, and he says nothing.
export function result(r:{status:number,score:number,time:number},limit:number,stage:string,leads:boolean):[Call,Told]|undefined{
 if(r.status!==1)return r.status===6?['gone',{}]:r.status<6?['out',{}]:undefined
 const time=r.time.toFixed(2),faults=+r.score.toFixed(2),late=r.time>limit?Math.ceil(r.time-limit):0
 if(!faults)return [stage==='first'?'off':leads?'lead':'clear',{time}]
 return faults===late?[faults===1?'one':'over',{faults}]:['faults',{faults,time}]
}
type Desk={a?:AudioContext,horns?:GainNode,voice?:GainNode,under(seconds:number,db:number):void}
// The pieces of each form of a line for which everything is known.
export function forms(call:Call,told:Told):string[][]{
 return lines[call].flatMap(text=>{
  let ok=true
  const full=text.replace(/\{(\w+)\}/g,(_,k:keyof Told)=>{const v=told[k];if(v===undefined||v===''){ok=false;return ''}return from+v+to})
  return ok?[pieces(full,number)]:[]
 })
}
export class Announcer{
 private nodes:AudioBufferSourceNode[]=[];private gain?:GainNode;private until=0;private turn=0;private coming=false
 constructor(private shelf:Pick<Shelf,'find'|'read'>,private desk:Desk){}
 private found(call:Call,told:Told){for(const f of forms(call,told)){const all=this.shelf.find('ring',f);if(all)return all}}
 // From the moment at which he is asked to the last word.
 get speaking(){const a=this.desk.a;return this.coming||!!a&&a.currentTime<this.until}
 // How long he takes for it, and nothing if he cannot say it.
 long(call:Call,told:Told){const last=this.found(call,told)?.at(-1);return last&&last.at+last.clip.seconds}
 // Says it now. The files are there already, so that is within a few hundredths. `near` is
 // without the horns, as somebody who stands beside you.
 async say(call:Call,told:Told,near=false){
  const {a}=this.desk,horns=near?this.desk.voice:this.desk.horns,all=this.found(call,told);if(!a||!horns||!all||a.state!=='running')return
  const turn=++this.turn;this.coming=true;const buffers=await Promise.all(all.map(p=>this.shelf.read(p.clip)));if(turn!==this.turn)return
  this.coming=false;if(buffers.some(b=>!b))return
  this.quiet(.1);const now=Math.max(a.currentTime+.02,this.until+.1)
  const gain=this.gain=a.createGain();gain.connect(horns)
  this.nodes=all.map((p,i)=>{const n=a.createBufferSource();n.buffer=buffers[i]!;n.connect(gain);n.start(now+p.at);n.onended=()=>n.disconnect();return n})
  this.nodes.at(-1)!.onended=()=>gain.disconnect()
  const last=all.at(-1)!,seconds=last.at+last.clip.seconds;this.until=now+seconds;this.desk.under(now-a.currentTime+seconds,3)
 }
 quiet(seconds=.3){
  const a=this.desk.a;if(!a||!this.nodes.length||a.currentTime>=this.until)return
  this.gain!.gain.setTargetAtTime(0,a.currentTime,seconds/3);release(a,this.nodes.map((n,i)=>[n,i?[]:[this.gain!]]),seconds);this.nodes=[];this.until=0
 }
 stop(){this.turn++;this.coming=false;this.quiet()}
}
