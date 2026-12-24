// How the vision engineer balances a place: one row for each kind of light.
// The grade in web/broadcast.ts reads the row from the scene.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {closed,frontOf,skyKind} from './skies'
import {spotFor} from './places'
import {conditionsOf} from './conditions'

export type Mood={
 fill:number                       // stops of light the camera gives the shade
 punch:[number,number]             // curve through the middle, and the level that turns black
 calm:number                       // how much colour the shade loses
 cool:number                       // and how far it leans to the blue of the sky
 leaf:number                       // how far acid green gives way to the green of a mown lawn
 contrast:number                   // times the film
 colour:number                     // times the film
 open:number                       // how far the lens is open beside what the meter says
 sky:number                        // how much of the sky a graduated filter lets through, so that it stays blue
 balance:[number,number,number]    // what the camera calls white
}
const row=(fill:number,curve:number,black:number,calm:number,cool:number,leaf:number,contrast:number,colour:number,open:number,sky:number,balance:Mood['balance']):Mood=>({fill,punch:[curve,black],calm,cool,leaf,contrast,colour,open,sky,balance})
export const moods={
 //          fill curve black calm cool leaf contrast colour open  sky  white
 midday: row(.66, .75, .040, .26, .08, .25, 1.12,   1.10,  1.17, .76, [1.045,1,.945]),
 late:   row(.25, .60, .030, .10, .04, .10, 1,      1.02,  1.05, 1,   [1.045,1,.945]),
 country:row(.62, .45, .015, .15, .05, .15, 1.06,   1.05,  1.12, .86, [1.045,1,.945]),
 grey:   row(.32, .60, .028, .10, .03, .20, 1.10,   1.10,  1.12, 1,   [1.02,1,.98]),
 // The sun is back, low, on ground that shines.
 after:  row(.48, .66, .026, .10, .10, .12, 1.12,   1.08,  1.10, 1,   [1.02,1,.97]),
 blue:   row(.34, .50, .016, .06, .03, 0,   1.06,   1.10,  1.08, 1,   [1,1,1]),
 final:  row(.30, .50, .016, .06, .02, 0,   1.10,   1.08,  1.02, 1,   [1,1,1])
}
export type MoodName=keyof typeof moods
export function moodOf(c:Course):MoodName|undefined{
 const own=spotFor(c)?.row
 if(c.night||own)return own
 if(closed(skyKind(c)))return 'grey'
 if(skyKind(c)==='sunbreak')return 'after'
 if(c.mode===2)return 'country'
 if(c.circuit?.hour==='evening')return 'late'
 const scene=stops[c.circuit?.site??0].scene
 if(scene==='hall'||scene==='glass')return
 return 'midday'
}
// The row of this ride, with what is different at its place.
export function moodFor(c:Course):Mood|undefined{
 const name=moodOf(c),own=spotFor(c)?.mood,mood:Mood|undefined=name&&{...structuredClone(moods[name]),...own},{rain,wet}=conditionsOf(c)
 // Wet ground is dark, and the camera leaves it dark: it would open and make dry
 // sand of it again. Rain takes the colour out of what lies behind it.
 if(mood&&(rain||wet)){
  mood.open*=1-.14*wet-.10*rain;mood.colour*=1-.16*rain
  mood.balance=mood.balance.map((v,i)=>v+(frontOf(c).wash[i]-v)*.8*rain) as Mood['balance']
 }
 return mood
}
