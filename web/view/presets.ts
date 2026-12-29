// The three presets of the settings page. Every number that decides what a
// picture costs stands in rows.ts once, and the finer steps of Auto in fit.ts. low and rich are the two questions that the
// builders of a venue ask since the first version. A department that wants a
// finer step adds a column and reads it from presetOf.
import {autoPreset} from './auto'
import {performance,balanced,cinematic,type Preset} from './rows'
export type {Passes,Preset} from './rows'
export const presets={performance,balanced,cinematic}
// Without a graphics card Balanced has never had the effects of the lens.
const plain:Preset={...balanced,rich:false}
// In the order of the setting: Auto, Performance, Balanced, Cinematic. Auto
// takes the best that this computer can do (auto.ts) and during a ride only lowers the resolution,
// and without a card it draws the least.
export const presetOf=(quality:number,software:boolean):Preset=>{
 if(quality===0)return software?performance:autoPreset()
 return quality===1?performance:quality===2?software?plain:balanced:cinematic
}
// For callers that only know the two questions.
export const presetFor=(low:boolean)=>low?performance:cinematic
export const sharpness=(p:Preset,ratio:number)=>Math.min(p.scale[1],Math.max(p.scale[0],ratio))
