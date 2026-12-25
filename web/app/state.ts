import {tr} from '../../content/text'
import {hours} from '../../content/circuit'
import {Course,P,intro} from '../../content/courses'
import {ArenaAudio} from '../audio'
import {type Award} from '../awards'
import {film} from '../clip'
import {Session} from '../competition'
import {Settings,defaults} from '../controls'
import {type Cut} from '../director'
import {Ghost} from '../field'
import {type Photo} from '../photo'
import {PoseBuffer} from '../pose'
import {firstView} from '../present'
import {Run} from '../run'
import {gameView} from '../scene'
import {type Line} from '../show'
import type {Duel} from '../interface/duel'
import {type Set as StableSet} from '../stable-set'
import {carried} from '../stride'
import {el} from '../ui'
import {Disk,Ride,fresh} from '../vault'
export const motion=new PoseBuffer()
export const canvas=el('arena') as HTMLCanvasElement
export const assists=[tr`Guided`,tr`Club`,tr`Expert`]
const qualities=[tr`Auto`,tr`Performance`,tr`Balanced`,tr`Cinematic`]
export const endings=[tr`Riding`,tr`Complete`,tr`Disobedience limit`,tr`Wrong fence or direction`,tr`Time limit`,tr`Unsafe contact`,tr`Retired`,tr`Withdrawn`,tr`Fall of the rider`]
// Where this round leaves the class. A clear first round of a Grand Prix
// waits for the jump-off. Single rides keep the best place of each class and
// pay nothing: money is earned in the career.
// `first` is the round before a jump-off, so that the jump-off can be ridden once more.
export type Outcome={rows:Line[],place:number,waiting:boolean,class:Course,first?:{course:Course,line:Line,off:Course}}
// Everything that more than one part of the flow reads or changes.
export type State={
 duel:Duel|undefined
 clock:Course|undefined // the short course against the clock, web/interface/clock.ts
 region:number
 withGhost:boolean
 ghost:Ghost|undefined
 ghostPose:Float32Array|undefined
 view:Awaited<ReturnType<typeof gameView>>
 idle:Float32Array
 screen:string
 disk:Disk
 storeOK:boolean
 course:Course
 horse:number
 disc:number
 rehearsal:boolean
 // The lap of honour while the player rides it. The keys are the reins then, on the page of
 // the prize-giving, and app.run stays the round that was scored.
 lap:Run|undefined
 round:Session|undefined
 run:Run
 cam:number
 hud:boolean
 briefFrom:string
 settingFrom:string
 replayFrom:string
 lastResult:Ride
 backPage:string
 lastReady:number
 wide:boolean
 planned:P[]|undefined
 cfg:Settings
 audio:ArenaAudio
 settingTab:number
 rideStart:number
 archiveIndex:number
 menuDirty:boolean
 guideFrom:string
 noticeUntil:number
 seekSpeed:number
 play:boolean
 prevClock:number
 carry:number
 lastView:number
 padTime:number
 startWait:boolean
 modeHint:string
 tickTime:number
 // The cursor follows keys and controller. A mouse needs none.
 byHand:boolean
 presentation:ReturnType<typeof firstView>|undefined
 opening:boolean
 // He starts once more and knows the way in.
 again:boolean
 openUntil:number
 primed:{course:Course,horse:number}|undefined
 tiredFrom:number
 calibrating:number
 lessonAt:number
 site:number
 mount:number
 track:number
 sand:boolean
 hour:ReturnType<typeof hours>[number]
 stableFrom:string
 barn:StableSet|undefined
 // One of the landscapes, while the single rides show no stadium.
 wild:number
 walkPos:number
 // Reframe only the trackside replay when controls change height. Keep
 // layout measurement out of animation and scoring.
 bottomInset:number
 visorStudy:boolean
 shown:string
 target:number|undefined
 // Good jumps in a row. After three the player has the timing, and the word
 // gives way to the mark on the ground until the next mistake.
 streak:number
 asked:number
 aidOn:(c: Course, s: Float32Array<ArrayBufferLike>, actions: number) => number
 lesson:Ride[]|undefined
 directed:Cut[]|undefined
 pausedSteps:number[]
 // Back in the saddle at a canter: three counts to find the reins again.
 grace:number
 bowStart:number
 earned:Award[]
 outcome:Outcome|undefined
 grandPrix:{course:Course,line:Line}|undefined
 ceremony:Float32Array
 ceremonyStart:number
 // The best and worst jumps run in slow motion behind the result.
 reel:{run:Run,ticks:number[],i:number,at:number}|undefined
 photo:Photo|undefined
 filming:ReturnType<typeof film>|undefined
 pending:Disk|undefined
 offlineText:string
 // Avoid submitting a second software GL frame while the first is busy.
 // Leave the main thread free for the clock, audio and rider controls.
 pendingDraw:ReturnType<typeof firstView>|undefined
 lastDisplay:number
}
export const app:State={
 region:0,
 withGhost:false,
 ghost:undefined,
 ghostPose:undefined,
 view:undefined!,
 idle:undefined!,
 screen:'boot',
 disk:fresh(),
 storeOK:true,
 course:intro,
 horse:0,
 disc:0,
 rehearsal:false,
 lap:undefined,
 round:undefined,
 run:undefined!,
 cam:0,
 hud:true,
 briefFrom:'home',
 settingFrom:'home',
 replayFrom:'',
 lastResult:undefined!,
 backPage:'home',
 lastReady:0,
 wide:false,
 planned:undefined,
 cfg:{...defaults},
 audio:new ArenaAudio(),
 settingTab:0,
 rideStart:0,
 archiveIndex:0,
 menuDirty:true,
 guideFrom:'brief',
 noticeUntil:0,
 seekSpeed:1,
 play:true,
 prevClock:0,
 carry:0,
 lastView:0,
 padTime:0,
 startWait:false,
 modeHint:'',
 tickTime:0,
 byHand:false,
 presentation:undefined,
 opening:false,again:false,
 openUntil:0,
 primed:undefined,
 tiredFrom:0,
 calibrating:0,
 lessonAt:-1,
 site:0,
 mount:0,
 track:0,
 sand:false,
 hour:'day',
 stableFrom:'home',
 barn:undefined,
 wild:-1,
 walkPos:0,
 bottomInset:0,
 visorStudy:false,
 shown:'',
 target:undefined,
 streak:0,
 asked:-1,
 aidOn:carried(),
 lesson:undefined,
 directed:undefined,
 pausedSteps:[],
 grace:0,
 bowStart:0,
 earned:[],
 outcome:undefined,
 grandPrix:undefined,duel:undefined,clock:undefined,
 ceremony:undefined!,
 ceremonyStart:0,
 reel:undefined,
 photo:undefined,
 filming:undefined,
 pending:undefined,
 offlineText:'',
 pendingDraw:undefined,
 lastDisplay:0
}
