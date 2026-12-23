// What the instructor calls out in the riding lesson. One sentence at a time,
// each about the next thing to do. Names in braces are aids on the player's
// own keys or controller. The lesson itself is in web/interface/lesson.ts.
import {tr} from '../content/text'
import type {Course} from '../content/courses'
import {lessons} from '../content/lessons'
import type {Lesson} from './interface/lesson'
import {beckon} from './interface/first'
export const lessonTitle=(n:number)=>tr`Lesson ${(n+1)} of ${lessons.length}`
// The one that is being ridden. web/interface/lesson-page.ts puts it here.
export const saddle:{lesson?:Lesson}={}
export const coach=(_step:number,_course:Course,_state:Float32Array)=>beckon()||(saddle.lesson?.say()??'')
