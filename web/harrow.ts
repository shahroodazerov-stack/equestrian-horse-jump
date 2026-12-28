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
 monaco:[1.18,1.27,1.54],
 glass:[1.13,1.09,1.02],
 doha:[0.69,0.83,1.31],
 hall:[1.42,1.83,2.79],
 london:[0.84,0.87,1.06],
 versailles:[0.97,1.00,1.15],
 wellington:[1.07,1.11,1.26],
 miami:[1.20,1.36,1.74],
 newyork:[1.10,1.12,1.34],
 mexico:[1.26,1.23,1.30],
 rio:[1.05,1.07,1.19],
 shanghai:[.92,.87,.80],
 tokyo:[0.87,0.87,0.86],
 sydney:[1.00,0.93,0.95],
 ramatuelle:[1.21,1.28,1.59],
 vejer:[1.11,1.14,1.39],
 alula:[.96,.98,1.02]
}
// How much of the colour of the sand is the light of the place. Undefined where nothing is taken back.
export const dyed=(site:number)=>undo[stops[site].place??stops[site].scene] as number[]|undefined
// Where the earth of a country has a colour of its own, the ring has it too: the yellow
// marl of Andalusian bullrings, crushed brick, tezontle,
// honey-coloured sandstone. As it looks in the finished picture, in sRGB.
export const soil:Record<string,number[]>={
 vejer:[227,186,120],
 tokyo:[217,208,193],
 london:[223,180,151],
 versailles:[221,188,140],
 chantilly:[218,183,136],
 shanghai:[222,197,167],
 rio:[239,207,166],
 sydney:[214,180,152],
 miami:[250,230,210],
 mexico:[227,180,148],
 alula:[214,203,182]
}
// How rough the sand lies between two harrowings, as photographs of the ring show it from the rail: 1 is the
// firm, fine felt of a hall. In the desert it is dry and coarse, and forty hoofs stay open in it.
const rough:Record<string,number>={alula:2.3,sydney:1.6,tokyo:1.45,shanghai:1.3}
// How plainly the lines of the drag stand in it, see web/nature/comb.ts. Where it is drawn, the ground is one calm tone from
// board to board, as in the photographs, and no longer light and dark by the metre.
const comb:Record<string,number>={shanghai:1,tokyo:.9,sydney:.85,alula:.45}
// The colour that the open shade of a ring gives back. Under a thin white sky it is no warmer than the sun.
const shade:Record<string,readonly number[]>={shanghai:[1.02,1,.97],tokyo:[1.04,1,.94]}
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
 const toneOf=(k:number)=>Math.sin(k*2.399+phase),tones=Float64Array.from({length:512},(_,i)=>toneOf(i-256)),tone=(k:number)=>k>=-256&&k<256?tones[k+256]:toneOf(k)
 // In photographs of the rings themselves one hardly makes the passes out: felt and sand are drawn again after every few horses.
 const broad=stops[site].real?.4:1
 // Overlapping wheel paths wander together, disturbed locally by use.
 const wander=(across:number,along:number)=>.24*Math.sin(.135*along+phase)+.079*Math.sin(.38*along+.15*across)
 function tracks(u:number,v:number,patch:number,clump:number,grain:number,rail:number,drift=wander(x*u+z*v,z*u-x*v)){
  const across=x*u+z*v
  const pass=(across+drift+.13*patch+.09*clump+.05*grain)/width
  const here=Math.floor(pass),f=pass-here
  const t=clip((f-.84)/.16),blend=t*t*(3-2*t)
  const bank=Math.max(0,1-Math.abs(f-.92)*9)
  return broad*(.080*(tone(here)*(1-blend)+tone(here+1)*blend)+.034*bank*bank*(1+.8*clump))*(1-.93*rail)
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
 return {x,z,width,spacing,frequency,phase,damp,red,green,blue,broad,rough:rough[stops[site].place??'']??1,comb:comb[stops[site].place??'']??0,shade:shade[stops[site].place??'']??[1.10,1.01,.83],tracks,drift}
}
