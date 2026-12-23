// How the vision engineer balances a place: one row for each kind of light.
// The grade in web/broadcast.ts reads the row from the scene.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'

export type Mood={
 fill:number                       // stops of light the camera gives the shade
 punch:[number,number]             // curve through the middle, and the level that turns black
 calm:number                       // how much colour the shade loses
 cool:number                       // and how far it leans to the blue of the sky
 leaf:number                       // how far acid green gives way to the green of a mown lawn
 contrast:number                   // times the film
 colour:number                     // times the film
 open:number                       // how far the lens is open beside what the meter says
 balance:[number,number,number]    // what the camera calls white
}
const row=(fill:number,curve:number,black:number,calm:number,cool:number,leaf:number,contrast:number,colour:number,open:number,balance:Mood['balance']):Mood=>({fill,punch:[curve,black],calm,cool,leaf,contrast,colour,open,balance})
export const moods={
 //          fill curve black calm cool leaf contrast colour open  white
 midday: row(.80, .70, .030, .30, .08, .28, 1.05,   1.04,  1.2,  [1.045,1,.945]),
 late:   row(.45, .45, .020, .20, .05, .40, 1,      .97,   1,    [1.045,1,.945])
}
export type MoodName=keyof typeof moods
export function moodOf(c:Course):MoodName|undefined{
 if(c.mode===2||c.night||c.circuit?.hour==='evening')return
 const scene=stops[c.circuit?.site??0].scene
 if(scene==='hall'||scene==='glass')return
 return 'midday'
}
