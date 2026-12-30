// Plays the game's own music: one piece or none. A piece is loaded when it is wanted
// and forgotten afterwards, for two minutes of music are 50 MB once they are decoded.
// Whatever stops it, it fades, and the next one waits until it is gone.
import {Sounding,awake} from '../sound/sounding'
import {canPlayOpus} from '../sound/pack'
import {circle,closes,closing,hands,lands,level,type Name,type Part} from './pieces'
// The strings begin before the beat. A cut therefore lies this much before it, and
// what was and what comes overlap for `join`.
const early=.1,join=.07
type Playing={name:Name,nodes:Sounding,out:GainNode,at:number,from:number,ends:number,last:number}
export class Programme{
 private data=new Map<Name,AudioBuffer>()
 private coming=new Map<Name,Promise<boolean>>()
 private failed=new Set<Name>()
 private gate:GainNode
 private on?:Playing
 // The piece that was asked for and is still on its way.
 private wanted=0
 private asked?:Name
 private silent=0
 // What is fading out.
 private going?:GainNode
 private place=0
 constructor(private a:AudioContext,bus:AudioNode,private base='./sound/music/',private opus?:ReadonlySet<Name>){this.gate=a.createGain();this.gate.connect(bus)}
 // Whatever else belongs to the music goes through the same hand, which makes room for a voice.
 get desk():AudioNode{return this.gate}
 get playing(){const p=this.on;return p&&this.a.currentTime<p.ends?p.name:undefined}
 // When the piece that sounds began, by the clock of the desk.
 get began(){return this.playing?this.on!.at:undefined}
 // One arrives, and the last chord has not come yet: nobody speaks into that.
 get arriving(){const p=this.on;return this.asked==='arrival'&&!this.failed.has('arrival')&&(p?.name!=='arrival'||this.a.currentTime<p.at-p.from+lands+1.2)}
 load(name:Name){
  if(this.data.has(name))return Promise.resolve(true)
  if(this.failed.has(name))return Promise.resolve(false)
  let c=this.coming.get(name)
  if(!c){
   const decode=(ext:string)=>fetch(this.base+name+ext).then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(raw=>this.a.decodeAudioData(raw))
   const first=this.opus?.has(name)&&canPlayOpus()?decode('.webm').catch(()=>decode('.mp3')):decode('.mp3')
   c=first.then(b=>{this.data.set(name,b);return true},()=>{this.failed.add(name);return false}).finally(()=>this.coming.delete(name))
   this.coming.set(name,c)
  }
  return c
 }
 // Asked at every picture of a menu. False when there is no such file, and then the
 // desk plays its computed chords.
 menu(){
  if(this.failed.has('menu'))return false
  if(this.playing==='menu'||!awake(this.a))return true
  // The music of an arrival goes over into this one: it still rings when the menu begins.
  if(this.asked==='arrival'&&!this.failed.has('arrival')){
   const p=this.on,on=p?.name==='arrival'&&this.playing
   if(on?this.a.currentTime<p!.at+hands-p!.from:this.coming.has('arrival'))return true
   if(on&&this.data.has('menu')){this.asked=undefined;this.data.delete('arrival');this.lay('menu',[{at:0,from:circle.margin-.15,long:Infinity}],Infinity,2.2);return true}
  }
  if(this.playing)this.end(1.2)
  if(!this.data.has('menu')){void this.load('menu');return true}
  const from=circle.starts.find(t=>t>this.place-.5)??0,again=this.place>0
  // A little before the bar, for the bow is on the string before the note.
  this.lay('menu',[{at:0,from:circle.margin+from-.15,long:Infinity}],Infinity,again?1.2:.05)
  return true
 }
 // One piece from its beginning. `last` is the second from which it may ring on when
 // somebody stops it. `valid` is asked when the recording has arrived.
 async play(name:Name,parts:Part[],last=Infinity,valid=()=>true){
  const id=++this.wanted;this.asked=name
  if(!await this.load(name)||id!==this.wanted||!valid()||!awake(this.a)){if(id===this.wanted)this.asked=undefined;return}
  this.end(.3);this.asked=name
  // Pictures wait for nobody. If the menu is still on its way out, it goes faster.
  const now=this.a.currentTime
  if(this.silent>now+.3){this.going?.gain.setTargetAtTime(0,now,.05);this.silent=now+.25}
  this.lay(name,parts,last,0)
 }
 private lay(name:Name,parts:Part[],last:number,rise:number,when?:number){
  const a=this.a,buffer=this.data.get(name)!,out=a.createGain(),nodes=new Sounding(a),at=when??Math.ceil(Math.max(a.currentTime+.03,this.silent)*a.sampleRate)/a.sampleRate,loop=name==='menu'
  out.gain.value=rise?0:level[name];if(rise)out.gain.setTargetAtTime(level[name],at,rise/3)
  out.connect(this.gate)
  parts.forEach((p,i)=>{
   const src=a.createBufferSource(),g=a.createGain(),final=i===parts.length-1,from=Math.max(0,Math.round((p.from-(i?early:0))*100)/100),t=at+Math.max(0,p.at-(i?early:0)),v=p.gain??1
   src.buffer=buffer;src.connect(g).connect(out)
   if(loop){src.loop=true;src.loopStart=circle.margin;src.loopEnd=circle.margin+circle.long}
   if(i||p.from&&!loop){g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+join)}else g.gain.value=v
   if(!final){const end=at+p.at+p.long-early;g.gain.setValueAtTime(v,end);g.gain.linearRampToValueAtTime(0,end+join);src.start(t,from);src.stop(end+join)}
   else src.start(t,from)
   // The last one takes the way out with it.
   nodes.keep(src,g,...(final?[out]:[]))
  })
  const z=parts[parts.length-1]
  this.on={name,nodes,out,at,from:z.from,ends:loop?Infinity:at+z.at+z.long,last:at+last}
 }
 // The lap is over. It goes to its closing bar when the next bar begins, and rings.
 close(){
  const p=this.on;if(this.asked==='lap'&&!p){this.end();return}
  if(p?.name!=='lap')return
  this.wanted++;const at=p.at+closes(this.a.currentTime-p.at),g=p.out.gain
  g.setValueAtTime(level.lap,at-early);g.linearRampToValueAtTime(0,at-early+join);p.nodes.end(at-early+join-this.a.currentTime)
  this.lay('lap',[closing(early)],0,0,at-early)
 }
 // Silent in so many seconds. With `ring` a piece that has all but reached its last
 // chord plays it and rings.
 end(seconds=1.2,ring=false){
  this.wanted++;this.asked=undefined
  const p=this.on,now=this.a.currentTime;if(!p||ring&&now>p.last-1.6)return
  this.on=undefined
  if(p.name==='menu')this.place=Math.max(0,now-p.at+p.from-circle.margin)%circle.long
  if(p.name!=='sting')this.data.delete(p.name)
  if(now>=p.ends)return
  p.out.gain.cancelScheduledValues(now);p.out.gain.setTargetAtTime(0,now,seconds/5);p.nodes.end(seconds);this.silent=now+seconds;this.going=p.out
 }
 // The desk is cleared: another page, a jump in a replay. The sting belongs to the
 // change itself and is over in a moment.
 clear(){if((this.asked??this.on?.name)!=='sting')this.end(this.on?.name==='menu'?1:.45)}
 // Somebody rides. What belongs to the menu goes.
 ride(){if(this.on?.name==='menu')this.end(1)}
 // A voice speaks for so many seconds, and the music makes room for it.
 under(seconds:number){const g=this.gate.gain,now=this.a.currentTime;g.cancelScheduledValues(now);g.setTargetAtTime(.4,now,.09);g.setTargetAtTime(1,now+seconds,.45)}
}
