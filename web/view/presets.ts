// The three presets of the settings page. Every number that decides what a
// picture costs stands here once. low and rich are the two questions that the
// builders of a venue ask since the first version. A department that wants a
// finer step adds a column and reads it from presetOf.
import {autoStep} from './auto'
// How often the passes of the lens look at the picture.
export type Passes={
 samples:number, // for each pixel along an edge. With 2 the grass before the lens turns harder
 arcs:number,    // contact shade: directions
 steps:number,   // and how far apart along each
 blur:number,    // points in the blur of near and far
 beams:number    // along a beam of the sun
}
export type Preset={
 name:string,
 low:boolean,      // short coats, fewer blades, people and props
 rich:boolean,     // contact shade, air, beams, depth of field, mirrors
 scale:readonly [least:number,most:number], // pixels for each pixel of the window, between these by the density of the display
 nearShade:number, // side of the shadow map that follows the pair, 28 metres wide. 0 keeps what the venue asks for
 farShade:number,  // the most for the shadow map of the whole arena
 pictures:number,  // the longest side of a picture from a file, horse and rider left out. 0 takes all there is
 plants:number,    // beds and pots change to their light shape at this share of the usual distance
 leafShade:boolean,// plants throw the shadow of their light shape
 brief:number,     // the pair is drawn with a fifth of its triangles when a pixel covers more millimetres than this
 casters:number,   // parts of the pair smaller than this radius in metres throw no shadow of their own
 passes:Passes
}
const performance:Preset={name:'performance',low:true,rich:false,scale:[.67,.67],nearShade:0,farShade:1536,pictures:1024,plants:.55,leafShade:true,brief:0,casters:.24,passes:{samples:0,arcs:0,steps:0,blur:0,beams:0}}
const balanced:Preset={name:'balanced',low:false,rich:true,scale:[.96,.96],nearShade:2048,farShade:3072,pictures:2048,plants:.62,leafShade:true,brief:5,casters:0,passes:{samples:4,arcs:2,steps:5,blur:28,beams:16}}
const cinematic:Preset={name:'cinematic',low:false,rich:true,scale:[1.17,1.6],nearShade:0,farShade:4096,pictures:0,plants:1,leafShade:false,brief:14,casters:0,passes:{samples:4,arcs:3,steps:6,blur:44,beams:26}}
export const presets={performance,balanced,cinematic}
// Without a graphics card Balanced has never had the effects of the lens.
const plain:Preset={...balanced,rich:false}
// In the order of the setting: Auto, Performance, Balanced, Cinematic. Auto
// begins with what auto.ts expects of the card and then lowers the resolution,
// and without a card it draws the least.
export const presetOf=(quality:number,software:boolean):Preset=>{
 if(quality===0)return software?performance:[cinematic,balanced,performance][autoStep()]
 return quality===1?performance:quality===2?software?plain:balanced:cinematic
}
// For callers that only know the two questions.
export const presetFor=(low:boolean)=>low?performance:cinematic
export const sharpness=(p:Preset,ratio:number)=>Math.min(p.scale[1],Math.max(p.scale[0],ratio))
