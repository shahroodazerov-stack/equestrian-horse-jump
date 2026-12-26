// The assists. One full simulation for everybody, and seven switches on top of
// it. Guided, Novice, Club and Expert are four ways to set them all at once.
import {packAssists,presets,unpackAssists} from '../../content/ride-events'
import {helpAtHome,skillOf} from '../../content/exercises'
import type {Course} from '../../content/courses'
import type {Settings} from '../controls'
import {ownBody} from '../ride/core'
import type {Run} from '../run'
import type {Ease} from './lesson'
// marks: 0 off, 1 on the approach, 2 from the last fence on
export type Aids={line:boolean,eye:0|1|2,takeOff:boolean,balance:boolean,seat:boolean,turn?:boolean,marks:0|1|2}
export type Preset='guided'|'novice'|'club'|'expert'
// The three that the old number `help` counts. The page shows all four, in this order.
export const presetNames:Preset[]=['guided','club','expert']
export const sets:Preset[]=['guided','novice','club','expert']
export const presetAids:Record<Preset,Aids>={
 guided:{...presets.guided,line:true,marks:2},
 novice:{eye:1,takeOff:false,balance:true,seat:true,turn:true,line:false,marks:2},
 club:{...presets.club,line:false,marks:1},
 expert:{...presets.expert,turn:false,line:false,marks:0}
}
const names=['line','eye','takeOff','balance','seat','turn','marks'] as const
type Held=Pick<Settings,'help'|'cues'|'aids'>
// The turn is the newest switch. Settings from before it ride the turn as their preset does.
const whole=(a:unknown):a is Aids=>!!a&&typeof a==='object'&&names.every(k=>k in a||k==='turn')
// Settings from before the switches know one number and the marks.
const translated=({help,cues}:Held):Aids=>{const a=presetAids[presetNames[help]??'club'];return {...a,marks:cues?a.marks:0}}
const cued=(a:Aids)=>a.marks>0
// Older pages still turn `help` by itself. Then the last word counts, so the
// switches are only believed while they agree with it.
export const aidsOf=(cfg:Held):Aids=>whole(cfg.aids)&&helpFor(cfg,21,cfg.aids)===cfg.help&&(cued(cfg.aids)===cfg.cues||cfg.aids.marks===0&&cfg.help===2)?{...cfg.aids,turn:cfg.aids.turn??cfg.aids.seat}:translated(cfg)
export const presetOf=(a:Aids):Preset|undefined=>sets.find(p=>names.every(k=>(presetAids[p][k]??false)===(a[k]??false)))
// What the simulation is told. Before 22 one number says who asks for the jump
// and whether an early aid is kept for the spot. Who steers is not part of it.
export function helpFor(cfg:Held,version:number,a=aidsOf(cfg)){
 return version>=22?packAssists(a,version):a.takeOff?0:a.marks?1:2
}
// At home with the trainer he rides the aid himself that the exercise is about.
export function helpOn(course:Course,cfg:Held,version:number){
 const skill=skillOf(course),help=helpFor(cfg,version)
 return skill&&version>=22?packAssists(helpAtHome(skill,unpackAssists(help)),version):help
}
export function setAids(cfg:Held,a:Aids){
 cfg.aids={...a};cfg.help=helpFor(cfg,21,a);cfg.cues=cued(a)
}
// The same choice for a lesson, which has its own help and always its marks.
export const easeOf=(cfg:Held):Ease=>{const a=aidsOf(cfg);return a.line&&a.takeOff?'all':a.eye||a.takeOff||a.line?'some':'none'}
// The switches this riding answers to. A switch that does nothing teaches that
// switches do nothing, so the page leaves the others out until they work.
export const working=(version:number)=>version>=26?names:version>=22?names.filter(k=>k!=='turn'):(['line','takeOff','marks'] as const)

// Assists may change during a ride and a replay repeats them, because every
// step keeps its own. The ride as a whole counts with the most help it had.
const now=new WeakMap<Run,number>()
export const helpNow=(run:Run)=>now.get(run)??run.rec.help
// The key that asks for a canter. Whoever has the leg himself gives it with the leg:
// Forward alone is a walk then.
export const canterKey=(run:Run,pad:boolean):'jump'|'up'=>pad||run.version>=ownBody&&!unpackAssists(helpNow(run)).takeOff?'jump':'up'
// For one fence of a lesson the horse may do more by himself. The ride does not
// count with more help for it.
export const lendHelp=(run:Run,help:number)=>{now.set(run,help)}
export function most(a:number,b:number,version:number){
 if(version<22)return Math.min(a,b)
 const p=unpackAssists(a),q=unpackAssists(b)
 return packAssists({eye:Math.max(p.eye,q.eye) as 0|1|2,takeOff:p.takeOff||q.takeOff,balance:p.balance||q.balance,seat:p.seat||q.seat,turn:p.turn||q.turn},version)
}
// The line is the page's own help: it steers where the rider does not.
export function steer(run:Run,cfg:Held){
 if(run.judge||run.replaying)return
 const mine=aidsOf(cfg),line=skillOf(run.course)==='line'
 run.follow=mine.line&&!line
 // With the help for the turn a quiet hand takes half of his weaving away (web/ride/steady.ts).
 run.steadies=!!mine.turn&&!mine.line&&!line
 // Not finished, so it is off: at a gallop the horse goes where he was steered (web/ride/straight.ts).
 // Meant is run.straight=mine.turn?1:.7
 run.straight=0
 run.starts=mine.line&&!mine.takeOff&&!skillOf(run.course)
 run.gives=!!mine.takeOff&&!skillOf(run.course)
 if(run.follow||!run.s[0])run.rec.follow=run.follow
}
export function change(run:Run,cfg:Held){
 if(run.judge||run.replaying)return
 const help=helpOn(run.course,cfg,run.version)
 now.set(run,help);run.rec.help=run.s[0]?most(run.rec.help,help,run.version):help
 steer(run,cfg)
}
