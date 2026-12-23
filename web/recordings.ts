// Programme music and the hillside. The stand has its own bed in sound/bed.ts. No sound here contains game commands.
// Decoding never blocks the first ride. A late download can only fill the cache.
// Only an active scene is allowed to start a source.
import {release} from './sound/sounding'
type Song='before-the-bell'|'hillside'
type Bed={node:AudioBufferSourceNode,gain:GainNode,level:number}
export class Recordings {
 private data=new Map<Song,AudioBuffer>()
 private pending=new Set<Song>()
 private failed=new Set<Song>()
 private beds=new Map<Song,Bed>()
 private menuOffset=0
 private menuStart=0
 constructor(private a:AudioContext,private music:GainNode,private space:GainNode){}
 // For a mix that cannot wait for a late download, see tools/sound/round.mjs.
 preload(){return Promise.all([this.read('hillside')])}
 private read(key:Song){
  if(this.data.has(key)||this.pending.has(key)||this.failed.has(key))return
  this.pending.add(key)
  return fetch('./sound/'+key+'.mp3').then(response=>{
   if(!response.ok)throw new Error(key)
   return response.arrayBuffer()
  }).then(raw=>new OfflineAudioContext(2,1,32000).decodeAudioData(raw))
    .then(buffer=>{this.data.set(key,buffer)})
    .catch(()=>{this.failed.add(key)})
    .finally(()=>{this.pending.delete(key)})
 }
 private fade(key:Song){
  const bed=this.beds.get(key)
  if(!bed)return
  const now=this.a.currentTime,decay=key==='before-the-bell'?.042:.015
  if(key==='before-the-bell')this.menuOffset=(now-this.menuStart+this.menuOffset)%bed.node.buffer!.duration
  bed.gain.gain.setTargetAtTime(0,now,decay)
  release(this.a,[[bed.node,[bed.gain]]],decay*6)
  this.beds.delete(key)
 }
 clear(){
  for(const key of this.beds.keys())this.fade(key)
 }
 private sustain(key:Song,level:number,t:number){
  if(level<=0){this.fade(key);return}
  this.read(key)
  const buffer=this.data.get(key)
  if(!buffer)return
  const menu=key==='before-the-bell',now=this.a.currentTime
  let bed=this.beds.get(key)
  if(!bed){
   const node=this.a.createBufferSource(),gain=this.a.createGain()
   node.buffer=buffer;node.loop=true;gain.gain.value=0
   node.connect(gain).connect(menu?this.music:this.space)
   node.onended=()=>{node.disconnect();gain.disconnect()}
   if(menu)this.menuStart=now
   node.start(now,menu?this.menuOffset:t%buffer.duration)
   this.beds.set(key,bed={node,gain,level:0})
  }
  if(Math.abs(bed.level-level)>.0004){
   bed.gain.gain.setTargetAtTime(level,now,menu?.22:.16)
   bed.level=level
  }
 }
 menu(){
  this.fade('hillside')
  this.sustain('before-the-bell',.86,0)
  return !this.failed.has('before-the-bell')
 }
 ride(s:Float32Array,mode:number,night:boolean,proximity:number,open=1,ring=1){
  this.fade('before-the-bell')
  const t=s[0]/120
  this.sustain('hillside',night?0:mode===2?open*(.093-.038*proximity):mode===1?.027:.018*ring,t)
 }
}
