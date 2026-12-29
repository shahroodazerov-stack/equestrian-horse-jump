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
 white?:number                     // the level that turns white, 1 without it. The film alone stops at .9, and a white rail in the sun was grey
 calm:number                       // how much colour the shade loses
 cool:number                       // and how far it leans to the blue of the sky
 leaf:number                       // how far acid green gives way to the green of a mown lawn
 contrast:number                   // times the film
 colour:number                     // times the film
 open:number                       // how far the lens is open beside what the meter says
 sky:number                        // times the brightness of the sky in the picture. A grey one runs into white behind a ring that is exposed well
 balance:[number,number,number]    // what the camera calls white
 aim?:[number,number]               // where the meter puts the middle of the picture, and how far the lens shuts at most. Without it as under lamps, see web/broadcast.ts
 // How far the lens opens at most, 2.4 without it. At noon a man at a long lens keeps the setting of the ground beside him: when the trees behind
 // a rider filled the picture the meter opened by a stop, and the lawn turned yellow and the sky white.
 most?:number
 // How the leaves take the light: what the sun side gives back, what the shade keeps, what shines through, and the
 // share of plain white sky that lies on every leaf. Then the colour of the sap beside the scan of the plant.
 canopy?:[number,number,number,number]
 // How much light reaches the stems of a wood, see web/near-trees.ts. 1 without it.
 bole?:number
 // Beds and pots by day: leaves in the shade, light that comes through them, petals in the shade. 4, 3, 1.8 if nothing is set, 2.2, 1.7, 1.4 where the
 // place has a canopy of its own, 1.5, 1.4, 1.3 on a film fitted to photographs.
 bed?:[number,number,number]
 // How dark it is under roofs, 1 as counted, less for a day on which the sand lights them (web/light/nooks.ts).
 nook?:number
 // How deep the holes in a crown are, for the light of the sun and for that of the sky: one as the scan has them, more is darker between the boughs.
 gaps?:[number,number]
 // The same for cypresses that are cut to a hedge, on top of what a cypress has.
 cut?:[number,number]
 // How light the open blue of the sky comes out, 0 to 255 of its blue: `python3 tools/blues.py PHOTOS` measures it. Takes the place of `sky`.
 blue?:number
 sap?:[number,number,number]
 // The curve as it was fitted to photographs of this ring, instead of the row and what the day and the turf make of it: stops for the
 // shade, how steep the middle is, what turns black, what turns white.
 film?:[number,number,number,number]
 // How dark it is under the roofs, from photographs of the place: 0 as the light works out, 1 twice as many stops under the ring. A
 // camera that is set for sand in the sun leaves a stand darker than the eye finds it. Three numbers count for red, green and blue, and only
 // where there is a roof: the shaded side of a fence keeps its light. For a tent that stands in the shade of a town beside sand in the sun.
 under?:number|readonly [number,number,number]
 toe?:number                       // how many stops under the plain picture the darkest shade may lie. 1.7 without it, more is blacker
 stray?:number                     // light that the glass scatters over all of the picture, after the iris. Without it what every lens has, see web/broadcast.ts
}
const row=(fill:number,curve:number,black:number,calm:number,cool:number,leaf:number,contrast:number,colour:number,open:number,sky:number,balance:Mood['balance']):Mood=>({fill,punch:[curve,black],calm,cool,leaf,contrast,colour,open,sky,balance})
// Set against photographs of live shows (notes.md of the department, slice 6): white
// fences are white, the shade is dark, a grey sky runs into white. The camera is
// balanced for daylight, so the balance is one unless the hour is really warm.
const true_:Mood['balance']=[1,1,1]
export const moods={
 //          fill curve black calm cool leaf contrast colour open  sky  white
 // By day `inDaylight` below goes over each of these rows: sand in the sun lies at a lightness of 58 to 70 and
 // white rails twenty and more over it.
 midday: row(.56, .66, .048, .20, 0,   .30, 1.18,   1.0,   1.05, 1.12,true_),
 // Cloud with holes in it, and a closed sky without rain.
 broken: row(.46, .64, .046, .14, 0,   .28, 1.18,   1.0,   1.09, 1.0, true_),
 flat:   row(.30, .64, .046, .06, 0,   .22, 1.18,   1.0,   1.12, 1.0, true_),
 late:   row(.30, .62, .042, .10, .02, .16, 1.12,   1.0,   1.06, 1,   [1.01,1,.985]),
 country:row(.34, .50, .024, .15, .02, .15, 1.10,   1.0,   1.10, 1.1, true_),
 grey:   row(.24, .60, .030, .10, .01, .20, 1.10,   1.0,   1.26, 1.25,true_),
 // A grey day under a glass roof. The iron stands black against it.
 vault:  row(.18, .66, .050, .05, 0,   .15, 1.22,   1.0,   .95,  1.3, true_),
 // The sun is back on wet ground.
 after:  row(.36, .62, .032, .14, .02, .20, 1.12,   1.0,   1.10, 1,   true_),
 blue:   row(.24, .50, .020, .06, .01, 0,   1.10,   1.04,  1.08, 1,   true_),
 // The dark behind the ring opens the meter as far as it goes, and sand was as light as at noon.
 lamps:  row(.36, .50, .020, .06, 0,   .18, 1.14,   1.0,   .82,  1,   true_),
 // The iris makes the sand of a hall as light as that of noon, whatever its paint. Stopped down,
 // the ring is white under its lamps and the public sits in the dark.
 final:  row(.30, .50, .020, .06, 0,   0,   1.12,   1.02,  .80,  1,   true_),
 // A hall whose lamps and sand were measured from photographs through the plain film (web/arena/real/rig.ts). The middle stays as it
 // was measured. The film alone ends at nothing below and in light grey above, and gets what the photographs have there.
 // White is white: sand in photographs of Geneva has no tint at all. Bercy is warm, and says so in its own row.
 plain:  {...row(0,0,0,0,0,0,1,1,.78,1,true_),toe:3,white:.93,stray:.007},
 // The barn at home. Its light is in web/yard/barn/hour.ts.
 barn:   row(.20, .30, .010, 0,   0,   0,   1.05,    .92,  1,    1,   true_)
}
export type MoodName=keyof typeof moods
export function moodOf(c:Course):MoodName|undefined{
 const own=spotFor(c)?.row
 if(c.night||own)return own
 const scene=stops[c.circuit?.site??0].scene
 if(closed(skyKind(c)))return scene==='glass'&&c.mode!==1&&c.mode!==2?'vault':'grey'
 if(skyKind(c)==='sunbreak')return 'after'
 if(c.mode===2)return 'country'
 if(c.circuit?.hour==='evening')return 'late'
 if(scene==='hall'||scene==='glass')return
 return 'midday'
}
// Turf gives back a ninth of the light and sand a third. The curve that gives sand its depth
// lies on grass where that is in the shade already, so a lawn has less of it and a little more fill.
export const onTurf={open:1.08,curve:.7,black:.1,fill:1.15}
// Under clouds there is no shade on a lawn that needs help: with the row above a navy jacket was light blue in Dublin and the public one grey.
const underCloud={open:.94,curve:1,black:.6,fill:.35}
// The day has a floor and a body. The meter put the middle of every sunny picture at .43 of white, a stop and a
// quarter over middle grey, then the camera gave its shade three quarters of a stop more, and nothing was dark:
// the darkest tenth of a noon lay at .20 and the middle at .49 of the range, in the ring of every place. Now the meter
// lies a third of a stop lower, the fill has half of what it had, and the shade falls
// a stop deeper before the film catches it. What the sun meets stays bright, so it is the sun again: in photographs and
// films of real shows sand has a lightness of 62 to 80 and a lawn of 44 to 49, and right beside it the darkest tenth
// of the picture lies at 4 to 20. A meter that lay lower (.21) gave the shade, and sand and grass like before a storm.
// Thirteen pictures from the very spot of a photograph then showed the darkest twentieth at 32 of 255 where the photograph has
// 24, and the lightest tenth at 186 where it has 202: more contrast, less fill, white a little earlier.
export const inDaylight={aim:[.31,.77] as [number,number],fill:.4,toe:2.8,contrast:1.05,curve:1.5,black:1.2,white:.87}
// And under lamps in a hall. Out of doors half of a night is black sky, and that stays black. Photographs of rings in Geneva and Stuttgart have their darkest tenth at 13 to 17 of 255 and the brightest
// hundredth at 234 to 248: the stands are dark but one sees into them, and rails and sand are white. Ours stood at 4 and
// at 198, with the iris a third of a stop too far shut.
// No lens keeps a dark wall at nothing: a zoom lays one to three hundredths of the whole picture evenly over it. In photographs of
// Geneva, Bercy and Stuttgart the darkest fiftieth lies at 3, 13 and 12, and ours was 0 over a quarter of the hall.
export const underLamps={aim:[.55,.85] as [number,number],toe:1.9,white:.88,stray:.006}
// Out of doors at night, beside photographs of a floodlit evening in Aachen: their brightest hundredth stands at 239 and 247 and their
// darkest twentieth at 7 and 23. Ours stood at 180 and at 3, so white rails were grey. The meter stays as it is, for the sky is black.
export const underMasts={toe:2.1,white:.82,stray:.004}
// A roof of glass, a wood and a grey sky have the same day. After dark the lamps have rows of their own.
const byDay=(c:Course,name:MoodName)=>!c.night&&!c.circuit?.floodlights&&!['blue','lamps','final','barn'].includes(name)
// In 2,400 photographs of five shows the leaves of the trees have a lightness of 30 to 35 in the middle, 15 to 20 in the
// darkest tenth and 50 to 53 in the lightest, and four parts of red and two of blue to five of green. Ours were as dark as
// the shade in all of it, and a wood was one wall.
export const summer={canopy:[1.1,3.6,4.5,.004] as [number,number,number,number],gaps:[1.7,1.7] as [number,number],sap:[.9,1,1.08] as [number,number,number],blue:198}
const roofed=(c:Course)=>['hall','glass'].includes(stops[c.circuit?.site??0].scene)
const underSky=(c:Course)=>!!c.circuit&&(c.mode===0||c.mode===3)&&!c.land&&!c.home&&!roofed(c)
// The row of this ride, with what is different at its place.
export function moodFor(c:Course):Mood|undefined{
 const name=moodOf(c),own=spotFor(c)?.mood,mood:Mood|undefined=name&&{...structuredClone(moods[name]),...(name==='lamps'||name==='final')&&roofed(c)?{...underLamps,aim:[...underLamps.aim]}:name==='lamps'||name==='final'?{...underMasts}:name==='blue'?spotFor(c)?.floods?{...underMasts}:{toe:2.8}:name==='late'?{toe:2.1}:{},...own},{rain,wet}=conditionsOf(c)
 // The meter takes a green ring for dusk and opens by more than a stop, so that grass in the
 // sun lay as pale as straw. A man at a camera looks at the white rails and stops down a little.
 if(mood&&(c.mode===0||c.mode===3)&&c.circuit&&!c.circuit.sand&&!c.home&&!c.land&&!c.night){const t=skyKind(c)==='grey'?underCloud:onTurf;mood.open*=t.open;mood.punch=[mood.punch[0]*t.curve,mood.punch[1]*t.black];mood.fill+=t.fill}
 if(mood&&byDay(c,name!)){mood.aim=[...inDaylight.aim];mood.fill*=inDaylight.fill;mood.toe=Math.max(mood.toe??0,inDaylight.toe);mood.contrast*=inDaylight.contrast;mood.white=inDaylight.white;mood.punch=[Math.min(1,mood.punch[0]*inDaylight.curve),mood.punch[1]*inDaylight.black]}
 // Who has set how the leaves of a place take the light has done it with the holes as they are.
 if(mood&&byDay(c,name!)&&underSky(c)){if(mood.canopy&&!mood.film)mood.bed??=[2.2,1.7,1.4];mood.gaps??=mood.canopy?[1,1]:[...summer.gaps];mood.canopy??=[...summer.canopy];mood.sap??=[...summer.sap];if(c.circuit!.hour!=='evening')mood.blue??=summer.blue}
 if(mood?.film&&byDay(c,name!)&&!conditionsOf(c).rain){const [fill,curve,black,white]=mood.film;mood.fill=fill;mood.punch=[curve,black];mood.white=white}
 // The clouds of a dry grey day are lighter than those of rain.
 if(mood&&name==='grey'&&skyKind(c)==='grey'){mood.sky*=.68;mood.open*=.78;mood.punch[1]*=1.5} // and the lens is shut a little: it opened as if it rained, and all was pale
 // What the shade gets more is for the shade beside the sun. Under clouds all leaves have the whole sky, and twice as much of it made them lime.
 // The crowns of the trees took four times as much in Calgary and stood white against the cloud: on photographs of a wet day they are the dark in the picture.
 if(mood&&name==='grey'){const b=mood.bed??[4,3,1.8];mood.bed=[Math.min(b[0],1.2),Math.min(b[1],1.1),Math.min(b[2],1.15)];const t=mood.canopy;if(t)mood.canopy=[Math.min(t[0],1),Math.min(t[1],1.35),Math.min(t[2],1),t[3]]}
 // Wet ground is dark, and the camera leaves it dark: it would open and make dry
 // sand of it again. Rain takes the colour out of what lies behind it.
 if(mood&&(rain||wet)){
  mood.open*=1-.14*wet-.10*rain;mood.colour*=1-.16*rain
  mood.balance=mood.balance.map((v,i)=>v+(frontOf(c).wash[i]-v)*.8*rain) as Mood['balance']
 }
 return mood
}
// The prize-giving in Paris: the camera is set for the man in the spot, and the hall round
// him is as dark as it is.
const honour:Mood={...moods.lamps,fill:.40,open:.88,toe:2.2,punch:[.46,.016],contrast:1.12}
export const moodOfLook=(look:string):Mood=>structuredClone(look==='honour'?honour:moods.midday)
