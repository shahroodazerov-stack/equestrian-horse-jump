// Lets the two at the microphone speak over the last fences of somebody else's round.
// Whoever shows that round (web/career/watch/play.ts) calls three things:
//   begin(…)   when the picture opens, with what the sheet says
//   step(tick) with every picture: the tick of that ride, and after its end the ticks since
//   end()      when the picture is taken away
import {app} from '../app/state'
import {el} from '../ui'
import {Captions} from './captions'
import type {Said} from './commentary'
import {seedOf} from './booth'
import {en} from './lines/en'
import type {Stock} from './replay/stock'
import {wordsOver,type Rival} from './rival'
import {aloud,announcer,heard,shelf} from './voice/shared'
import {Speaker} from './voice/speaker'
const speaker=new Speaker(shelf,app.audio,()=>announcer.speaking)
let captions:Captions|undefined,words:readonly Said[]=[]
// `film` is the whole round. `from` is the tick of the first picture and `to` that of the finish, or
// of the last picture of him.
export type Shown=Omit<Rival,'jumps'>&{film:Stock,id:string}
export function begin(q:Shown){
 end();if(!app.cfg.commentary)return
 const {film,id,...r}=q,jumps=film.efforts.filter(e=>e.lift>q.from&&e.lift<q.to).map(e=>({tick:e.lift,down:!!e.jump?.down}))
 if(aloud())void shelf.warm()
 words=wordsOver(aloud()?{...en,spoken:shelf.spoken}:en,{...r,jumps},seedOf(id))
 captions??=new Captions(en.voices);const hud=el('hud');if(hud)captions.attach(hud)
 // A roar for a new leader, and all of it for the one who has held on.
 won=q.ends.faults<q.against.faults||q.ends.faults===q.against.faults&&q.ends.time<q.against.time;home=q.front||!!q.wins
}
let won=false,home=false
export function step(tick:number){if(!words.length)return;captions?.step(words,tick,heard);speaker.step(words,tick)}
// The stand has clapped for the finish already. It goes on where the class is decided.
export const decided=()=>{if(won||home)app.audio.farewell({clean:true,faults:0,lead:true})}
export function end(){words=[];captions?.clear();speaker.clear()}
