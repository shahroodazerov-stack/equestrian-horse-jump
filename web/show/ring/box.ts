// The start box of a ride across the country. Somebody with a watch stands beside it and
// counts you out. Nobody has to wait for that: whoever sets off earlier has set off.
import type {Call} from './lines'
import type {Told} from './announcer'
type Caller={say(call:Call,told:Told,near?:boolean):Promise<void>,quiet(seconds?:number):void}
// The tick at which he says go, for whoever shows him (web/nature/box-people.ts), or -1 while nobody counts.
export const count={go:-1}
const rate=120,calls:readonly Call[]=['five','four','three','two','ones','go']
export class Starter{
 private on=false;private from=-1;private said=0;private sign?:HTMLElement
 constructor(private voice:Caller,private aloud:()=>boolean){}
 begin(){this.stop();this.on=true;this.from=-1;this.said=0;count.go=-1}
 // Once a frame. `waiting` while he stands in the box, `free` as soon as nobody else speaks.
 step(tick:number,waiting:boolean,free:boolean,host:Element|null){
  if(!this.on)return
  if(!waiting){this.stop();return}
  if(this.from<0){if(free){this.from=tick+rate*.5;count.go=this.from+5*rate}return}
  const n=Math.floor((tick-this.from)/rate);if(n<this.said)return
  if(n>=calls.length){this.stop(false);return}
  this.said=n+1;if(this.aloud())void this.voice.say(calls[n],{},true)
  if(!this.sign){this.sign=document.createElement('div');this.sign.className='box-count';this.sign.setAttribute('role','status')}
  if(host&&this.sign.parentElement!==host)host.append(this.sign)
  this.sign.textContent=n<5?String(5-n):''
 }
 stop(quiet=true){if(this.on&&quiet&&this.said)this.voice.quiet(.2);this.on=false;this.sign?.remove();this.sign=undefined}
}
