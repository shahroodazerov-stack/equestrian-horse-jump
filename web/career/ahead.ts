// A new career rides the season before, so that the lists mean something on the first day, and
// for that it needs every course of the year. Laid all at once they hold the press on "Start"
// for a second. So they are laid while the player looks at the horse, a few in every picture.
import {calendar} from '../../content/season-plan'
import {classes,courseOf} from '../contest'
export function* laying():Generator<void,void,void>{
 for(const show of calendar(0))for(const c of classes(show))for(let stage=0;stage<c.stages;stage++){courseOf(show,0,c,stage);yield}
}
let work:Generator<void,void,void>|undefined,over=false,going=false
// As long as `on` says that he is still there.
export function layAhead(on:()=>boolean,ms=5){
 if(over||going)return
 work??=laying();going=true
 const piece=()=>{
  if(!on()){going=false;return}
  const until=performance.now()+ms
  while(performance.now()<until)if(work!.next().done){over=true;going=false;return}
  setTimeout(piece,16)
 }
 setTimeout(piece,120)
}
