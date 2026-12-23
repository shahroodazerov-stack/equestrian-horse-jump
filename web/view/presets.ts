// The three presets of the settings page. Every number that decides what a
// picture costs stands here once. low and rich are the two questions that the
// builders of a venue ask since the first version. A department that wants a
// finer step adds a column and reads it from presetOf.
export type Preset={
 name:string,
 low:boolean,      // short coats, fewer blades, people and props
 rich:boolean,     // contact shade, air, beams, depth of field, mirrors
 scale:readonly [least:number,most:number], // pixels for each pixel of the window, between these by the density of the display
 nearShade:number, // side of the shadow map that follows the pair, 28 metres wide. 0 keeps what the venue asks for
 farShade:number,  // the most for the shadow map of the whole arena
 plants:number,    // beds and pots change to their light shape at this share of the usual distance
 leafShade:boolean,// plants throw the shadow of their light shape
 brief:number,     // the pair is drawn with a fifth of its triangles when a pixel covers more millimetres than this
 casters:number    // parts of the pair smaller than this radius in metres throw no shadow of their own
}
const performance:Preset={name:'performance',low:true,rich:false,scale:[.67,.67],nearShade:0,farShade:1536,plants:.55,leafShade:true,brief:0,casters:.24}
const balanced:Preset={name:'balanced',low:false,rich:true,scale:[.96,.96],nearShade:2048,farShade:3072,plants:.62,leafShade:true,brief:5,casters:0}
const cinematic:Preset={name:'cinematic',low:false,rich:true,scale:[1.17,1.6],nearShade:0,farShade:4096,plants:1,leafShade:false,brief:14,casters:0}
export const presets={performance,balanced,cinematic}
// Without a graphics card Balanced has never had the effects of the lens.
const plain:Preset={...balanced,rich:false}
// In the order of the setting: Auto, Performance, Balanced, Cinematic. Auto
// gives a graphics card the full picture and then lowers the resolution, and
// without a card it draws the least.
export const presetOf=(quality:number,software:boolean):Preset=>quality===1||quality===0&&software?performance:quality===2?software?plain:balanced:cinematic
// For callers that only know the two questions.
export const presetFor=(low:boolean)=>low?performance:cinematic
export const sharpness=(p:Preset,ratio:number)=>Math.min(p.scale[1],Math.max(p.scale[0],ratio))
