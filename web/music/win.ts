// A win across the country has no ring to ride into. After `wait` seconds the horns of the
// prize-giving come for it all the same, for as long as `valid` holds.
import {app} from '../app/state'
import {prize} from './pieces'

export function winMusic(wait:number,valid:()=>boolean){
 const songs=app.audio.songs,{parts,last}=prize(8.4);void songs?.load('prize')
 setTimeout(()=>{
  if(!valid())return
  void songs?.play('prize',parts,last,valid)
  const watch=setInterval(()=>{if(songs?.playing&&songs.playing!=='prize')clearInterval(watch);else if(!valid()){clearInterval(watch);songs?.end(.9,true)}},200)
  setTimeout(()=>clearInterval(watch),16e3)
 },wait*1000)
}
