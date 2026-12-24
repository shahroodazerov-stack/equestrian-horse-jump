// The loudspeakers of the ground. One line at a time, put together from what has been
// recorded, and played by the horns around the ring (web/audio.ts).
import {nations} from '../../../content/people'
import {release} from '../../sound/sounding'
import {number} from '../lines/en/words'
import {from,pieces,to} from '../voice/pieces'
import type {Shelf} from '../voice/shelf'
import {lines,type Call} from './lines'

export type Told={country?:string,rider?:string,horse?:string,cls?:string,city?:string,time?:string,faults?:number,efforts?:number,limit?:number}
export const landOf=(team:string)=>nations[team]?.country
type Desk={a?:AudioContext,horns?:GainNode,under(seconds:number,db:number):void}
// The pieces of each form of a line for which everything is known.
export function forms(call:Call,told:Told):string[][]{
 return lines[call].flatMap(text=>{
  let ok=true
  const full=text.replace(/\{(\w+)\}/g,(_,k:keyof Told)=>{const v=told[k];if(v===undefined||v===''){ok=false;return ''}return from+v+to})
  return ok?[pieces(full,number)]:[]
 })
}
export class Announcer{
 private nodes:AudioBufferSourceNode[]=[];private gain?:GainNode;private until=0;private turn=0
 constructor(private shelf:Pick<Shelf,'find'|'read'>,private desk:Desk){}
 private found(call:Call,told:Told){for(const f of forms(call,told)){const all=this.shelf.find('ring',f);if(all)return all}}
 // How long he takes for it, and nothing if he cannot say it.
 long(call:Call,told:Told){const last=this.found(call,told)?.at(-1);return last&&last.at+last.clip.seconds}
 // Says it now. The files are there already, so that is within a few hundredths.
 async say(call:Call,told:Told){
  const {a,horns}=this.desk,all=this.found(call,told);if(!a||!horns||!all||a.state!=='running')return
  const turn=++this.turn,buffers=await Promise.all(all.map(p=>this.shelf.read(p.clip)));if(turn!==this.turn||buffers.some(b=>!b))return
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
 stop(){this.turn++;this.quiet()}
}
