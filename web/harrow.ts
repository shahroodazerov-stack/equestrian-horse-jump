import {like,stops} from '../content/circuit'
import {groundTraffic} from './sward'
import type {Course} from '../content/courses'
import {clip} from './mesh'
import {used} from './home/sand'

// Keep the raked surface intact until tracks overlap. Quantise the
// history once so baking and shading read exactly the same pressure.
export function sandTraffic(c:Course){
 const {wear,traffic,w,h}=groundTraffic(c)
 const pixels=new Uint8Array(w*h)
 for(let i=0;i<traffic.length;i++){
  const t=clip((traffic[i]-.055)*1.24),old=c.home?used(i%w/4-45,Math.floor(i/w)/4-60):0
  pixels[i]=Math.round(255*Math.max(t*(2-t),old))
  traffic[i]=pixels[i]/255
 }
 return {wear,pixels,w,h}
}

// Travel direction, working width (m), spacing between teeth (m), how damp it
// is kept, and the paint in sRGB: quartz with felt in it, from grey-beige to
// nearly white. web/nature/arena-sand.ts draws the relief that belongs to it.
const rings=[
 [4,2.7,.098,.35,205,193,178],[-15,2.45,.109,.51,196,188,175],
 [86,3.1,.123,.31,207,199,186],[21,2.8,.096,.49,198,190,178],
 [-26,2.65,.112,.30,212,200,180],[11,2.35,.084,.44,230,215,195],
 [75,2.5,.107,.37,214,207,194],[-6,3.12,.121,.23,217,206,187],
 [89,2.28,.087,.55,199,192,181],[32,2.83,.116,.47,212,204,190]
]
// The light of a place dyes its sand: a blue evening, white lamps in a hall, a low sun. What
// the paint takes back of it, red, green and blue in linear light, so that a lit patch
// in the finished picture has the colour of that ring: grey in Geneva, warm beige in Doha,
// broken shell in Miami. Measured beside the horse in the picture behind him, not guessed:
// a value a tenth larger makes the patch about five steps of 255 darker.
const undo:Record<string,number[]>={
 glass:[1.13,1.09,1.02],
 doha:[1,1,1],
 hall:[1.42,1.83,2.79],
 // The lamps over these rings are white.
 bercy:[1,1,1],palexpo:[1,1,1],
 london:[1,1,1],
 versailles:[0.97,1.00,1.15],
 wellington:[1.07,1.11,1.26],
 miami:[1.20,1.36,1.74],
 newyork:[1.10,1.12,1.34],
 mexico:[1.26,1.23,1.30],
 rio:[1.05,1.07,1.19],
 shanghai:[.985,1.02,1.09],
 tokyo:[.90,.92,.97],
 sydney:[0.861,0.814,1.2],
 vejer:[1.11,1.14,1.39],
 alula:[.90,.95,1.00]
}
// How much of the colour of the sand is the light of the place. Undefined where nothing is taken back.
export const dyed=(site:number)=>undo[stops[site].place??stops[site].hall??stops[site].scene] as number[]|undefined
// Where the earth of a country has a colour of its own, the ring has it too: the yellow
// marl of Andalusian bullrings, crushed brick, tezontle,
// honey-coloured sandstone. As it looks in the finished picture, in sRGB.
export const soil:Record<string,number[]>={
 monaco:[241,231,205],
 ramatuelle:[234,219,202],
 barcelona:[225,206,173],
 doha:[217,202,176],
 vejer:[227,186,120],
 tokyo:[209,200,182],
 london:[226,206,168],
 versailles:[215,209,203],
 rotterdam:[243,233,224],
 chantilly:[218,183,136],
 shanghai:[222,197,167],
 rio:[239,207,166],
 sydney:[203,168,150],
 miami:[250,230,210],
 mexico:[227,180,148],
 alula:[212,206,194]
}
// How the sand of a ring lies, as photographs of it show. `loose` 0 is the firm, combed felt of a hall with smooth places
// between the prints, 1 sand that is crumbled all over like a ploughed bed. `crumbs`: how many dark bits lie in it, 0 to 1.
// `damp`: how plainly watered ground shows. `comb`: how plainly the lines of the drag stand in it (web/nature/comb.ts).
// `stuck`: what is redder, greener and bluer on the sand that sticks to the fences than on `soil`, where that is not the colour one sees.
// `lump`: what a lump takes from the light of the sand it lies on, warmer where bark or clay is in it.
// `bands`: where the drag has left lines, how much lighter or darker one of its passes is than the next, seen from the stands.
// `clod`: how dark a lump that has been thrown up is under many lamps, 1 the wet sand of a hall, .3 dry shell sand out of doors.
// `turned`: how plainly the damp sand shows that horses have kicked up, dark lumps in patches on the dry sand. Its colour is `lump`.
// `strewn`: how much of the ring is strewn with lumps, 1 all of it. Less and they lie in wide patches where horses went, a few
// single ones elsewhere, and the rest is fine and smooth, as where a water cart and a roller go between two classes.
// `pits`: how dark it is at the foot of a crumb in daylight. Under a high white sky, on pale sand, hardly.
// `shade`: the colour that open shade gives back. The owner of a place sets its numbers beside the photograph.
// `wheels`: how plainly one sees where the tractor left across them and where horses have turned.
// `grit`: how plainly the grains and crumbs still show as dark and light specks from across the ring. A lens on a stand sees each lump with its
// shadow at sixty metres (Barcelona 0259, 0246), where the smaller pictures of a texture have become one even colour.
// `chips`: how thick cut felt lies on it, flat pale flakes as long as a finger joint, 0 none, 1 every other place taken.
// `trails`: how much more of them lies where people ride than where the harrow was last, so that from a stand one sees the lines of those before.
// `rides`: how plainly the single lines of the horses before him show from a stand, along the course that is ridden here (web/nature/rides.ts):
// the dark ones and the pale ones. `apron`: how white the sand has stayed round the foot of a fence, where no drag comes.
// `marks`: how plainly each single print and the clods round it show from a seat in the stand, beyond the sand around the lens (web/nature/rides.ts).
// `rolled`: 0 the grain is alike all over, 1 it lies smooth over wide places and churned in others, as a water cart, a roller and forty horses leave it.
// `upright`: the far crumbs stand up instead of lying flat as dashes. `near`: the small ones between the lumps are drawn twice as far, and the specks begin behind them.
// `low`: how many times plainer those specks are while the sun stands low, when each lump throws a shadow longer than itself.
// `given`: how much of the sun the side of a crumb may lose that looks away from it, .6 most of it; the bright sand round it gives the rest. 0 lets it go black.
// `glint`: how much brighter than flat sand the side of a crumb may get that looks into a low sun. 0 sets no limit.
export type Lie={low?:number,glint?:number,near?:boolean,given?:number,grit?:number,rolled?:number,trails?:number,rides?:readonly [number,number],marks?:number,apron?:number,upright?:boolean,bands?:number,chips?:number,loose?:number,crumbs?:number,damp?:number,comb?:number,wheels?:number,swept?:number,clod?:number,turned?:number,strewn?:number,pits?:number,lump?:readonly [number,number,number],stuck?:readonly [number,number,number],shade?:readonly [number,number,number]}
const lies:Record<string,Lie>={
 bercy:{loose:1,comb:.4,crumbs:1.05,damp:.6,clod:1,turned:.6,lump:[.52,.505,.47]},palexpo:{grit:1.2,loose:1,crumbs:1.1,damp:1,comb:0,swept:.08,clod:1,turned:1,lump:[.58,.565,.55]},doha:{marks:2.9,rides:[2.2,1.6],rolled:.7,trails:.5,upright:true,grit:1.2,strewn:.55,loose:1,crumbs:1.15,damp:1.7,comb:.07,swept:.16,pits:1.4,turned:1,clod:1,lump:[.25,.205,.148]},london:{loose:.95,crumbs:.95,damp:.4,comb:0,pits:.9,clod:1,turned:.8,lump:[.74,.645,.53]},stockholm:{marks:1.12,upright:true,loose:1,crumbs:1.05,damp:1.3,comb:0,swept:.06,pits:1.8,clod:1,turned:1,lump:[.52,.445,.375]},
 monaco:{grit:.9,loose:1,crumbs:.66,damp:.35,comb:.1,strewn:.78,pits:2.0,clod:.6,turned:.6,lump:[.53,.47,.34],shade:[1.05,1.01,.90]},ramatuelle:{grit:1.0,loose:1,crumbs:.80,comb:0,damp:.35,pits:1.7,clod:.7,strewn:.72,turned:.5,lump:[.66,.61,.53]},barcelona:{grit:2.1,loose:1,crumbs:1.5,damp:.35,comb:.34,strewn:1,pits:2.6,clod:1.15,turned:.6,lump:[.60,.52,.39]},vejer:{grit:1,loose:.9,crumbs:.35,comb:.3},cascais:{loose:.8,crumbs:.1},
 shanghai:{grit:.42,near:true,given:.6,upright:true,comb:.09,loose:.92,crumbs:.46,pits:.80,clod:.55,strewn:.88,turned:.26,lump:[.82,.74,.64],shade:[1.28,1.13,1.01]},tokyo:{grit:.40,glint:.9,near:true,given:.6,upright:true,chips:1.1,comb:.06,loose:.86,crumbs:.72,pits:1,clod:.55,strewn:.9,turned:.28,lump:[.58,.575,.57],stuck:[.70,.73,.81],shade:[1.11,1.12,1.09]},sydney:{grit:.34,low:2.6,trails:.45,near:true,given:.6,upright:true,bands:.03,comb:.05,loose:.9,crumbs:.34,pits:.66,clod:.46,strewn:.84,turned:.25,lump:[.72,.62,.56],stuck:[.92,1.0,.84],shade:[.91,.90,.97]},alula:{grit:.44,near:true,given:.55,upright:true,comb:0,loose:1,crumbs:.45,pits:.52,clod:.7,strewn:1,turned:.20,lump:[.74,.72,.70]},
 // Fine, rolled and watered between two horses; the ring of the Kralingse Bos is trodden and has bits of bark in it.
 versailles:{grit:.8,trails:.35,upright:true,rides:[1.5,7.0],apron:1.6,wheels:2.3,bands:.18,comb:.20,loose:.97,crumbs:.55,pits:1.15,damp:.32,clod:.4,turned:.24,lump:[.62,.58,.49],shade:[1.0,1.0,.95]},rotterdam:{grit:.55,rolled:.7,trails:.45,upright:true,rides:[2.0,1.7],marks:1.12,wheels:2.2,bands:.16,comb:.14,loose:.8,strewn:.72,crumbs:.75,damp:.40,clod:.95,turned:.20,lump:[.53,.45,.385]},
 newyork:{grit:.8,rolled:1,trails:1,bands:.12,loose:.6,crumbs:.16,pits:.9,damp:.95,comb:.17,wheels:1.2,turned:.5,lump:[.62,.60,.56],shade:[.93,1,1.09],clod:.20},wellington:{grit:.72,rolled:.8,trails:.7,bands:.09,loose:1,crumbs:.26,pits:1.5,damp:.40,comb:.66,wheels:1.8,clod:.2},miami:{grit:.85,rolled:.75,trails:1,bands:.13,loose:.55,crumbs:.16,damp:.05,comb:.34,wheels:3.2,pits:.5,turned:.5,lump:[.52,.47,.41],shade:[1.06,1.17,1.18],clod:.14},rio:{grit:1.0,rolled:.6,trails:.7,bands:.11,loose:.8,crumbs:.2,damp:.3,comb:.12,clod:.32}
}
const usual={low:0,glint:0,near:false,given:0,grit:0,rolled:0,trails:0,rides:undefined as readonly [number,number]|undefined,marks:0,apron:0,upright:false,bands:0,chips:0,loose:.8,crumbs:.3,damp:.3,comb:0,wheels:0,swept:0,clod:1,turned:0,strewn:1,pits:1,lump:[.27,.225,.175] as readonly [number,number,number],shade:[1.10,1.01,.83] as readonly [number,number,number]}
export const stuck=(place:string)=>lies[place]?.stuck
// The surveyed colour of a place keeps its lightness and most of its hue. Seen
// from the ring sand is far greyer than on a sunny photograph of it.
function quartz(c:number[],site:number){
 const mid=.3*c[0]+.59*c[1]+.11*c[2],own=soil[stops[site].place??stops[site].scene],calm=own??(stops[site].footing?c.map(v=>mid+(v-mid)*.62):c)
 const by=dyed(site)
 return by?calm.map((v,i)=>255*(((v/255)**2.2)/by[i])**(1/2.2)):calm
}
export function harrow(site:number,loose=false){
 const [degrees,width,spacing,damp,...own]=rings[like(site)],bed=quartz(stops[site].footing??own,site)
 // What flies up in the ring at home is as dark and damp as what lies there.
 const [red,green,blue]=loose?bed.map((v,i)=>v*[.61,.607,.60][i]):bed
 const theta=degrees*Math.PI/180,x=Math.cos(theta),z=Math.sin(theta)
 const frequency=2*Math.PI/spacing,phase=site*1.931
 // Only the broad passes are painted, each a little lighter or darker than the
 // next, with a soft bank of loose sand between them.
 // Barcelona is raked by hand and by a narrow float between two classes, Sydney rolled: hardly a band is left to see.
 const strong=site===31||site===26?.35:1,toneOf=(k:number)=>strong*Math.sin(k*2.399+phase),tones=Float64Array.from({length:512},(_,i)=>toneOf(i-256)),tone=(k:number)=>k>=-256&&k<256?tones[k+256]:toneOf(k)
 // Overlapping wheel paths wander together, disturbed locally by use.
 const wander=(across:number,along:number)=>.24*Math.sin(.135*along+phase)+.079*Math.sin(.38*along+.15*across)
 function tracks(u:number,v:number,patch:number,clump:number,grain:number,rail:number,drift=wander(x*u+z*v,z*u-x*v)){
  const across=x*u+z*v
  const pass=(across+drift+.13*patch+.09*clump+.05*grain)/width
  const here=Math.floor(pass),f=pass-here
  const t=clip((f-.84)/.16),blend=t*t*(3-2*t)
  const bank=Math.max(0,1-Math.abs(f-.92)*9)
  return (.080*(tone(here)*(1-blend)+tone(here+1)*blend)+.034*bank*bank*(1+.8*clump))*(1-.93*rail)
 }
 // The wandering of a whole row at once. A wave over the ring is a wave along the row
 // and one across the rows, so that no point asks for a sine of its own.
 function drift(u:Float64Array){
  const n=u.length,p=.135*z,q=.38*z+.15*x,waves=[p,p,q,q].map((f,i)=>Float64Array.from(u,v=>i&1?Math.cos(f*v):Math.sin(f*v))),[a,b,c,d]=waves,out=new Float64Array(n)
  return (v:number)=>{
   const s=.135*-x*v+phase,t=(.15*z-.38*x)*v,A=.24*Math.cos(s),B=.24*Math.sin(s),C=.079*Math.cos(t),D=.079*Math.sin(t)
   for(let k=0;k<n;k++)out[k]=a[k]*A+b[k]*B+c[k]*C+d[k]*D
   return out
  }
 }
 const own_=stops[site].place??stops[site].hall??stops[site].scene
 // The paint may show the water more plainly than there is (`soaked`). What flies and what it weighs is watered sand and never mud.
 const lie={...usual,...lies[own_]}
 return {x,z,width,spacing,frequency,phase,...lie,damp:Math.min(.85,lie.damp),soaked:lie.damp,red,green,blue,tracks,drift}
}
