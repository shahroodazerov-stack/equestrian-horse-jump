// A win across the country has no ring to ride into. After `wait` seconds the horns of the
// prize-giving come for it all the same, for as long as `valid` holds. The salute at the end of
// a championship has them too, and the hymn for gold.
import {app} from '../app/state'
import {hymn,prize} from './pieces'

export function winMusic(wait:number,valid:()=>boolean,name:'prize'|'hymn'='prize'){
 const songs=app.audio.songs,{parts,last}=name==='prize'?prize(8.4):{parts:hymn,last:hymn[0].long-3.5};void songs?.load(name)
 setTimeout(()=>{
  if(!valid())return
  void songs?.play(name,parts,last,valid)
  // The music of the page may still play for a moment before this one begins.
  let on=false;const watch=setInterval(()=>{if(songs?.playing===name)on=true;else if(on)clearInterval(watch);if(!valid()){clearInterval(watch);songs?.end(.9,true)}},200)
  setTimeout(()=>clearInterval(watch),20e3)
 },wait*1000)
}
