// The words for a horse that has left his line, web/interface/astray.ts, and for the first
// round that somebody steers himself. They stand where the trainer speaks in the lessons.
import {label,type Course} from '../../content/courses'
import {Happens,St,tells} from '../../content/ride-events'
import {tr} from '../../content/text'
import {entryName,hint,spoken} from '../app/format'
import {notify} from '../app/ride/hud'
import {app} from '../app/state'
import {leaning} from './beat-mark'
import {ownBody} from '../ride/core'
import type {Run} from '../run'
import {followLine,type RideEvent} from '../sim'
import type {Ride} from '../vault'
import {aidsOf,presetOf} from './aids'
import {Astray,type Asks} from './astray'
import {learned,led,own} from './lesson-book'
import {holds} from './lent-line'
import {IdleHand,stuckAt} from './idle-hand'
import {LostLine} from './lost-line'
import {OwnTurn} from './own-turn'
import {doubtOf} from '../ride/doubt'
import {SharedTurn} from '../ride/shared-turn'
import {isFirstNight} from './first-class'
import {BeforeWide,takeBack} from './before-wide'
import {DyingCanter} from './dying-canter'
import {InsideLine} from './inside-line'
import type {Line} from './strap'
const idle=new IdleHand()
const found=new LostLine
const turns=new OwnTurn;let inside=0
const shorter=new InsideLine;let won:{by:number,until:number}|undefined
// After a fence that stayed up: what the turn before it has won against the marked line.
export const ownTurn=():Line|undefined=>won&&app.run.s[0]<won.until&&!app.run.replaying?{tone:'ahead',text:tr`Inside the line`,value:'−'+won.by.toFixed(2)}:undefined
export const wide=new BeforeWide;let back=false,fallen=0,doubts=0,dies=false
const canter=new DyingCanter
// A Novice on his own legs who chooses the distance with his horse.
export const holdsBack=(run:Run)=>app.lessonAt<0&&leads(run)&&!run.follow&&run.course.mode!==2&&run.version>=ownBody&&presetOf(aidsOf(app.cfg))==='novice'
const told=(run:Run)=>run.follow&&(idle.led&&run.s[0]-idle.since<720||found.lent&&run.s[0]-found.since<720)
// The page names the key for the line, to follow it or to steer.
export const offered=()=>app.run.follow?told(app.run):!!asks?.turn&&!asks.back
let watch=new Astray(),asks:Asks|undefined,fresh=false,began=0
let slow=0,cantered=false
const beside=new WeakMap<Ride,number>()
// Seconds that a round went beside the line, as far as this page has seen it.
export const strayed=(ride:Ride)=>beside.get(ride)??0
// Turns he has ridden himself while the horse knew the line, or nothing where he wasn't asked.
const rode=new WeakMap<Ride,number>()
export const turnsOf=(ride:Ride)=>rode.get(ride)
// The marks on the page are the rider's wish to be told. Without them nobody is led either.
const leads=(run:Run)=>!run.replaying&&!run.judge&&app.lessonAt<0&&aidsOf(app.cfg).marks>0
// Whether the line lies on the sand for him, because he has lost it.
export const lineFound=()=>found.on&&!app.run.replaying&&leads(app.run)&&app.cfg.cues&&app.cfg.help<2
// Only a Novice, and whoever has the line lent to him anyway. Nobody takes the reins from a Club rider.
const mayLead=()=>{const mine=aidsOf(app.cfg);return mine.line||presetOf(mine)==='novice'}
export function sets(run:Run){
 found.begin();turns.begin();doubts=0;dies=false;canter.begin();wide.begin();shorter.begin();won=undefined;fallen=0;inside=0;back=false
 asks=undefined;began=slow=0;cantered=false;idle.begin()
 if(idle.led&&leads(run)&&!run.follow){run.follow=run.rec.follow=true;idle.since=run.s[0]}
 // While the line is lent to somebody new, the turns are asked of him.
 if(app.lessonAt<0)run.shares=run.follow&&leads(run)&&run.course.mode!==2&&(led(app.disk)||isFirstNight(run.course))?new SharedTurn(run.path):undefined
 fresh=!learned(app.disk.best,1)&&!app.disk.rides.some(r=>own(r)&&r.version>=ownBody&&r.steps.length>200);watch=new Astray(fresh)
}
export function sees(run:Run){
 const s=run.s,c=run.course
 if(run.judge||app.lessonAt>=0||!c.g.length)return
 const next=s[25]<0?0:s[24],hand=run.hand
 // Eight times a second is often enough.
 if(s[0]%15)return
 holds(run,15/120)
 if(run.shares)rode.set(run.rec,run.shares.own)
 shorter.look(s[1],s[2],run.j,run.path,c.mode!==2&&!run.follow&&!run.round&&s[19]<0&&s[25]>=0)
 asks=watch.look(s,hand,run.path,run.j,c.g[next],c.mode===2)
 if(found.look(asks,!!run.round,{tick:s[0],stops:s[28],follows:run.follow,novice:leads(run)&&(c.mode===2?aidsOf(app.cfg).takeOff:mayLead()),country:c.mode===2}))run.follow=true
 // Until his first canter the row at the strap asks for it, and one thing at a time is enough. After three
 // seconds of walk or trot he is told all the same that the turns are his.
 if(s[6]>=3)cantered=true;else if(s[4]>1.5)slow+=15
 if(!began&&(cantered||slow>360))began=s[0]
 if(leads(run)&&idle.look(s[0],!!asks?.turn,watch.steered,run.follow,.125,!run.round&&stuckAt(s,c.g[next])))run.follow=true
 // He doubts the fence. Of 17 scripted beginners who rode on as before 6 got over it, of 16 who gave a
 // leg in every stride from then on 13. The hands alone changed nothing.
 // Also in a trot: a horse without a leg falls out of the canter first, and then he stops.
 // It stands for a second at least, so that it can be read, and goes when he has jumped.
 const doubt=doubtOf(s)
 if(leads(run)&&run.version>=33&&cantered&&s[6]>=2&&doubt>(doubts?.15:.35))doubts=s[0]+120
 if(s[19]>=0||s[0]>doubts)doubts=0
 dies=leads(run)&&tells(run.version)&&canter.look(s)&&!doubts
 back=holdsBack(run)&&wide.look(c,s,app.disk.rides.length<=4)
 // On the ground, in a canter, on the sand, with the turn in his own hands.
 const legs=run.rec.steps.at(-1)?.input
 inside=c.mode!==2&&run.version>=ownBody&&!run.follow&&!run.round&&!turns.learned&&!aidsOf(app.cfg).turn&&leads(run)&&s[19]<0&&s[6]>=3&&run.path.length>1?turns.look(followLine(s,run.path,run.j),legs?.[8]??0,legs?.[9]??0,.125):0
 if(watch.off)beside.set(run.rec,watch.off)
}
export function past(e:RideEvent,run:Run){
 if(e.type===Happens.Refusal&&e.side&&e.index===run.s[24])watch.ranOut(e.side)
 else if(e.type===Happens.TakeOff||e.type===Happens.Landing){
  watch.jumped()
  // Said when he has landed, and not over a rail: there the turn has won nothing.
  if(e.type===Happens.TakeOff){shorter.off(15/120);fallen=run.s[27]}
  else{const by=shorter.landed();if(by&&run.s[27]===fallen)won={by,until:run.s[0]+300}}
  if(e.type===Happens.Landing&&found.landed(!!run.round)&&run.follow){run.follow=false;notify(tr`You have the reins`)}
 }
}
// Whether he doubts the fence that comes, for the word beside the beat.
export const goBack=()=>!!asks?.back
export const doubting=()=>!!doubts&&!leaning()
const way=(turn:-1|1,g:Course['g'][number])=>!g.k?turn<0?hint('left')+tr`Turn left, to the flags`:hint('right')+tr`Turn right, to the flags`:turn<0?hint('left')+tr`Turn left to fence ${label(g)}`:hint('right')+tr`Turn right to fence ${label(g)}`
const legOf=(turn:number)=>turn<0?hint('left')+hint('latL')+tr`Left turn. Left leg once in each stride.`:hint('right')+hint('latR')+tr`Right turn. Right leg once in each stride.`
export function steerCue(c:Course,g:Course['g'][number]):string{
 const run=app.run,s=run.s,take=run.follow?'':hint('line')
 if(asks?.back)return (asks.turn?hint(asks.turn<0?'left':'right'):'')+tr`Past fence ${label(g)}. Ride back and jump it.`
 if(inside)return legOf(inside)
 if(asks?.turn&&!run.follow)return way(asks.turn,g)+(take?'&emsp;'+take+tr`Follow the line`:'')
 // Three turns of his own, and nobody has to tell him any more.
 const shares=run.follow&&!run.round?run.shares:undefined,turn=shares&&shares.own<3?shares.asks(run.j,s[4]):0
 if(turn)return spoken(turn>0?tr`{right} Turn right.`:tr`{left} Turn left.`)
 if(shares?.just&&shares.own===1)return tr`That turn was yours.`
 if(told(run))return tr`The horse keeps to the line for you.`+'&emsp;'+hint('line')+tr`Steer yourself`
 // Held back like that he can't go forward. First the rein, which the row beside it says.
 if((dies||doubts)&&leaning())return ''
 if(dies)return hint('jump')+tr`${entryName(c,app.horse)} is losing the canter. Squeeze.`
 if(doubts)return hint('jump')+tr`${entryName(c,app.horse)} hesitates. Squeeze.`
 // The first time that the reins are his own.
 if(fresh&&!run.follow&&began&&s[0]-began<720&&watch.steered<.5&&c.mode!==1)return hint('left')+hint('right')+tr`You steer now.`
 if(back)return spoken(takeBack())
 return ''
}
