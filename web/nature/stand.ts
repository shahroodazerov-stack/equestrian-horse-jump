// How a wood grows. One rule for every land and a few numbers for each: trees
// draw together in groups with room between them, storms have opened gaps that
// fill with young growth, a few old ones have outlived the rest and stand wide
// with their young around them, and the edge runs out in tongues of shrubs,
// saplings and long grass. wild.ts asks here; tests/nature/stand.test.ts counts.
import * as T from 'three'
import {noise,smooth} from '../wild-relief'

export type Habit={
 old:number     // share of trees that have outlived their neighbours
 young:number   // share that came up late, half as high as the others or less
 gather:number  // 0 as even as a plantation, 1 every tree in a group
 gaps:number    // share of the wood that a storm or an axe has opened
 bay:number     // how many metres the edge moves in and out along the ride
 hem:number     // how thick the shrubs stand at the edge, 0 to 1
 dead:number    // of a hundred trees so many are dead, broken or lying down
 hedges:number  // hedgerows in the open land
 brush:readonly string[]   // what stands in the hem and in the hedges
 spread:number  // how much the size of trees of one age differs
 thicket?:number // how much of the open land birds have sown with shrubs, about: 1 is a thicket every hundred metres
}
export const habits:Record<string,Habit>={
 // A deer park: old oaks with room around them, groves that have been left alone, hawthorn at their foot.
 autumn:   {old:.13,young:.27,gather:.82,gaps:.24,bay:17,hem:.62,dead:3.2,hedges:5,brush:['briar0','hazel0','briar0','hazel1','hazel0'],spread:.20,thicket:.8},
 // Planted once, thinned since: the cherries keep their distance, cedars come up between them.
 blossom:  {old:.10,young:.24,gather:.70,gaps:.20,bay:12,hem:.42,dead:1.6,hedges:3,brush:['hazel1','azalea0','hazel0','azalea1','hazel1'],spread:.20,thicket:.7},
 // Fire and snow: spruces of three ages, many dead ones still standing.
 alps:     {old:.12,young:.34,gather:.74,gaps:.20,bay:18,hem:.34,dead:6.5,hedges:0,brush:['hazel1','hazel0','hazel1','briar0+'],spread:.24,thicket:.9},
 // Salt wind shears the wood from the sea inwards.
 shore:    {old:.08,young:.30,gather:.88,gaps:.26,bay:16,hem:.70,dead:4,hedges:0,brush:['bush1','bush2'],spread:.22},
 lavender: {old:.08,young:.22,gather:.72,gaps:.18,bay:8,hem:.46,dead:1.4,hedges:3,brush:['bush1','bush2'],spread:.20},
 jungle:   {old:.08,young:.26,gather:.42,gaps:.10,bay:4,hem:.30,dead:2.4,hedges:0,brush:['banana1','treefern0','banana0'],spread:.20},
 // Horse farms: woods along the creeks, fence lines that birds have sown.
 bluegrass:{old:.18,young:.26,gather:.90,gaps:.26,bay:18,hem:.50,dead:2.4,hedges:7,brush:['hazel0','hazel1','briar0+','hazel1','hazel0'],spread:.25,thicket:.8},
 heather:  {old:.18,young:.34,gather:.90,gaps:.30,bay:18,hem:.34,dead:8,hedges:0,brush:['hazel1','briar0','bush1','hazel1'],spread:.26,thicket:.8}
}
export const habitOf=(land:string|undefined):Habit=>habits[land??'']??habits.autumn

// Groups of trees and the lanes between them: how likely a tree is here, against
// the mean of the wood. `wide` is the distance between two tries of the planter.
export function company(h:Habit,x:number,v:number,wide:number,seed:number){
 const f=.42/wide,g=noise(x*f+seed*1.7+3,v*f+11)*.62+noise(x*f*2.4+7,v*f*2.4+seed)*.38
 return 1-h.gather+h.gather*(.05+1.95*smooth(.42,.62,g))
}
// Where the roof is open, 0 to 1: a hole as wide as two or three crowns.
export const opened=(h:Habit,x:number,v:number,seed:number)=>smooth(1-h.gaps-.20,1-h.gaps-.04,.5+1.55*(noise(x*.031+seed+41,v*.031+19)*.72+noise(x*.09+13,v*.09)*.28-.5))
// How far the edge stands back from its line, 0 to 1. It runs out in tongues.
export const bays=(x:number,v:number,seed:number)=>smooth(.30,.72,noise(x*.024+seed*.9,v*.024+57)*.60+noise(x*.066+31,v*.066+seed)*.28+noise(x*.19,v*.19+5)*.12)

export type Age='old'|'grown'|'young'
// Its age gives a tree its height, against a full-grown one, and its width against the usual one.
export function aged(h:Habit,q:()=>number,edge:number,gap:number,stand:number):{age:Age,high:number,wide:number}{
 const k=q(),young=h.young*(1+1.6*gap)*(1.35-.6*edge)
 if(k<h.old*(1.15-.35*gap))return {age:'old',high:1.02+.22*q(),wide:1.24+.22*q()}
 if(k>1-young)return {age:'young',high:.24+.42*q()**1.2,wide:.86+.30*q()}
 // Trees of one stand came up together. Crowded ones are tall and narrow, those at the edge low and wide.
 return {age:'grown',high:(.64+.48*stand+h.spread*(q()+q()-1))*(.84+.16*edge),wide:1.12-.26*edge+.20*(q()-.5)}
}
// How high the trees of a place are among all the places of the wood, 0 to 1.
export const generation=(x:number,v:number,seed:number)=>smooth(.28,.72,noise(x*.014+seed*2.3,v*.014+77)*.75+noise(x*.05+5,v*.05+23)*.25)

// No two trees of a kind are the same green or the same gold. The dye goes over the
// picture of the tree: pale and dull, still green, gone brown, and now and then the pure colour of the scan.
type Ink=readonly [number,number,number]
const inks:Record<string,readonly [RegExp,readonly Ink[]][]>={
 autumn:[
  [/^(oak0|oak1|oak3|maple0)$/,[[.52,1.16,1.15],[.60,1.02,1.2],[.70,.92,1.4],[.60,.64,1.2],[.76,.84,1.6],[.50,1.08,1.1],[.88,.92,1.6]]],
  [/^beech/,[[.56,1.05,1.3],[.66,.72,1.1],[.78,.80,1.6],[.92,.90,1.3],[1,1,1]]],
  [/^birch/,[[.52,.98,1.1],[.70,.90,1.5],[.92,.86,1.6],[.58,.64,1.3],[.64,1.0,1.25]]],
  [/^maple1!/,[[.72,1.0,1.1],[.85,.95,1.1],[1,1,1]]],
  [/^oak1\+/,[[.92,1.04,1.4],[1.16,1.02,1.5],[.66,1.08,1.6],[.80,.84,1.5],[1.02,.92,1.7]]],
  [/^pine/,[[1,1,1],[1.12,1.02,.95],[.86,.92,1.0]]]],
 blossom:[
  [/^cherry/,[[1,1,1],[1.0,.95,.96],[.98,.90,.92],[.92,.90,.84],[1.0,.98,.95]]],
  // A cedar in April is not black: its needles are still rust-brown from the winter.
  [/^spruce[56]/,[[1,1,1],[.78,.96,1.0],[1.30,1.16,1.0],[.88,1.06,1.05],[1.40,1.08,.84],[.70,.84,.92]]],
  [/^spruce4/,[[1,1,1],[1.16,1.04,.86],[.84,.95,1.0],[1.28,1.0,.72]]],
  [/^pine/,[[1.1,1.05,1.1],[1.4,1.25,1.1]]]],
 alps:[
  // From the blue of the wax to the yellow of a wet summer, and one that the budworm has had.
  [/^spruce[0-3]$/,[[1,1,1],[.80,.96,1.24],[1.34,1.18,.84],[.74,.88,1.0],[1.55,1.18,.90],[.94,1.10,1.26],[1.16,1.08,.94]]],
  [/^spruce4$/,[[1,1,1],[1.22,1.05,.84],[.80,.95,1.0],[1.38,1.02,.62]]],
  [/^birch/,[[1,1,1],[1.12,1.02,1.1],[.86,.94,1.05]]]],
 // The green of leaves in July holds more light and more grey than the scans, which were lit from the side that is seen.
 bluegrass:[
  [/^oak/,[[1.12,1.24,1.22],[.94,1.10,1.20],[1.26,1.30,1.16],[.88,1.02,1.12],[1.14,1.16,1.24]]],
  // A sycamore in July is a deep, slightly grey green, never olive.
  // No blue above 1.05: in the shade a leaf has only the light of the sky, and with more blue than green in its dye the whole crown was blue.
  [/^maple[23]/,[[.92,1.10,.96],[.80,1.0,.90],[1.06,1.14,.98],[.86,1.06,1.04]]],
  [/^maple[01]/,[[1.02,1.14,1.12],[1.18,1.22,1.10],[.90,1.06,1.10],[1.08,1.12,1.18]]],
  [/./,[[1.14,1.14,1.22],[.98,1.06,1.20],[1.28,1.20,1.16],[1.06,1.04,1.24]]]],
 heather:[
  [/^pine/,[[1,1,1],[1.14,1.02,.94],[.84,.92,1.05]]],
  // Birches on the moor in September: most of them still a tired green, one in five gone to a dull gold.
  // With the blue at 1.4 to 1.9 every fourth of them stood there in the green of a bottle.
  [/^birch/,[[.54,.92,.92],[.66,.94,1.0],[.48,.76,.82],[.82,.92,1.10],[.60,.82,.98]]]],
 lavender:[[/./,[[1,1,1],[1.12,1.03,1.05],[.88,.94,1.0]]]],
 jungle:[[/./,[[1,1,1],[.86,.94,1.1],[1.18,1.05,.95],[.94,.86,1.05]]]],
 shore:[[/./,[[1,1,1],[1.14,1.04,1.0],[.86,.93,1.0]]]]
}
// Shrubs, by land and kind. Hazel, dogwood, spicebush and alder are one grown bush in another green: at Burghley in
// October hazel has gone yellow and dogwood wine red, in Karuizawa in April the leaves have just opened.
const shrubs:Record<string,readonly [RegExp,readonly Ink[]][]>={
 autumn:[[/^hazel0/,[[1.9,1.20,.85],[1.25,.98,.9],[.86,.86,.9],[2.3,1.22,.7],[1.5,.80,.70],[1.0,.94,.8]]],[/^hazel1/,[[1.5,.44,.80],[1.9,.66,.80],[1.1,.84,.9],[1.35,.36,.72],[2.0,.92,.70]]],[/^briar/,[[1,1,1],[.78,.92,.95],[1.2,.98,.9],[.9,.8,.9]]],
  [/./,[[1.05,.82,.9],[.80,.92,1.0],[1.35,.86,.7],[.72,.78,.95],[1.1,1.0,1.0]]]],
 bluegrass:[[/^hazel/,[[.86,.92,1.05],[1.05,1.02,1.3],[.72,.84,1.0],[1.22,1.10,1.2],[.92,1.02,1.5]]]],
 alps:[[/^hazel0/,[[.82,.96,1.0],[1.0,1.06,1.05],[.70,.86,1.0]]],[/^hazel1/,[[1.0,1.0,1.1],[1.34,1.22,2.0],[.80,.95,1.0],[1.5,1.32,2.3],[1.1,1.1,.95]]]],
 blossom:[[/^hazel/,[[1.55,1.46,1.0],[1.25,1.32,.9],[1.75,1.34,.9],[1.4,1.5,1.2]]]],
 heather:[[/^hazel/,[[.90,.90,1.0],[1.35,.95,.80],[.76,.84,.95],[1.6,.80,.70],[1.05,.95,.90]]],[/^briar/,[[.8,.9,.9],[1,1,1],[1.15,.95,.9]]]]
}
const hash=(x:number,z:number)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)}
export function dyeOf(land:string,p:{x:number,z:number,name?:string,kind:string},out=new T.Color()){
 const set=(p.kind==='scrub'?shrubs:inks)[land]?.find(([k])=>k.test(p.name??''))?.[1];if(!set)return out.setRGB(1,1,1)
 // Two neighbours of the list, mixed. So there are as many shades as there are trees.
 const k=hash(p.x,p.z)*(set.length-1),i=Math.min(set.length-2,Math.floor(k)),f=k-i,a=set[i],b=set[i+1],w=.90+.20*hash(p.z,p.x)
 return out.setRGB((a[0]+(b[0]-a[0])*f)*w,(a[1]+(b[1]-a[1])*f)*w,(a[2]+(b[2]-a[2])*f)*w)
}
