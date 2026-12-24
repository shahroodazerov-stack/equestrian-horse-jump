// What the public wears: quiet colours that most people share, a few that some
// choose, and one that is noticed because it is rare. By country, by season and
// by the hour. Colours are those of cloth in daylight, not of a poster.
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'

type Shades=number[]
// Three tiers. The shares say how many of a hundred wear each.
export type Dress={most:Shades,some:Shades,rare:Shades,share:[number,number,number],white:number}
const navy=0x202b41,ink=0x1b1c20,coal=0x32373f,grey=0x5e6773,ash=0x858d98,denim=0x3d5273,olive=0x474a37,bark=0x4f3e2e,sand=0x9f9480,stone=0x7f7c74,
 linen=0xb5aa95,white=0xbdbbb3,cream=0xb3a78f,sky=0x8ba2ba,steel=0x4b6684,wine=0x532630,bottle=0x233d2f,moss=0x5a5c3e,rust=0x7d4129,red=0x94282a,mustard=0xa67c2e,teal=0x2b5f63,rose=0xa9797c,coral=0xb0604e,lilac=0x7f7690,mint=0x8aa596,royal=0x2c4d86
const dresses:Record<string,Dress>={
 north:{most:[navy,ink,coal,denim,navy,grey,olive],some:[white,sky,steel,sky,wine,bottle,stone,steel],rare:[red,mustard,teal,rose,rust],share:[.66,.29,.05],white:.10},
 isles:{most:[navy,olive,ink,bark,denim,moss,coal],some:[white,cream,sky,wine,bottle,stone,steel,sand],rare:[mustard,red,rust,rose,royal],share:[.64,.30,.06],white:.11},
 france:{most:[navy,ink,grey,denim,navy,coal],some:[white,linen,sky,sand,stone,steel,wine],rare:[red,coral,bottle,mustard],share:[.60,.355,.045],white:.18},
 south:{most:[navy,denim,grey,ink,stone,sand],some:[white,linen,sky,steel,cream,olive,rose],rare:[coral,red,teal,mustard,royal],share:[.53,.41,.06],white:.24},
 riviera:{most:[navy,denim,linen,stone,ink,steel],some:[white,sky,cream,sand,rose,grey],rare:[coral,teal,red,mint],share:[.50,.435,.065],white:.30},
 alps:{most:[navy,ink,coal,olive,denim,grey],some:[white,wine,bottle,stone,sky,bark],rare:[red,mustard,rust,teal],share:[.67,.275,.055],white:.09},
 gulf:{most:[ink,navy,coal,stone],some:[linen,sand,white,steel,wine],rare:[teal,rust,mustard],share:[.66,.31,.03],white:.12},
 prairie:{most:[denim,navy,ink,grey,denim,bark],some:[white,sand,steel,red,stone,sky,olive],rare:[red,rust,mustard,royal],share:[.60,.33,.07],white:.15},
 florida:{most:[navy,grey,denim,stone,steel],some:[white,sky,linen,sand,mint,rose],rare:[coral,teal,royal,red],share:[.50,.43,.07],white:.26},
 city:{most:[ink,navy,coal,denim,grey,olive],some:[white,stone,sky,wine,sand,steel],rare:[red,mustard,royal,rust],share:[.67,.28,.05],white:.12},
 latin:{most:[denim,navy,ink,grey,stone],some:[white,cream,sky,sand,wine,olive],rare:[red,coral,bottle,mustard,teal],share:[.54,.39,.07],white:.24},
 asia:{most:[ink,navy,grey,coal,stone],some:[white,ash,sky,linen,steel,sand],rare:[red,lilac,teal,mustard],share:[.60,.36,.04],white:.20}
}
// Where a show stands, how warm it is on the day it is ridden (0 a heat wave,
// 1 summer, 2 a coat over the arm, 3 winter or a hall in December), how well it
// sells, and who comes: g the robes of the Gulf, a Asia, b darker skin.
type Place={dress:keyof typeof dresses,cool:number,draw:number,who?:{g?:number,a?:number,b?:number},brim?:number}
const places:Record<string,Place>={
 athens:{dress:'south',cool:.1,draw:.90,brim:.5},cable:{dress:'north',cool:1.05,draw:1},alpine:{dress:'prairie',cool:1.2,draw:.98,brim:.6},iron:{dress:'isles',cool:1.6,draw:.97},
 villa:{dress:'south',cool:.75,draw:.95},glass:{dress:'france',cool:1.8,draw:.97},harbour:{dress:'riviera',cool:.15,draw:.94,brim:.3},crescent:{dress:'gulf',cool:1,draw:.82,who:{g:.46,a:.1,b:.1}},
 hall:{dress:'alps',cool:2.7,draw:1},royal:{dress:'isles',cool:1.15,draw:.93},
 hickstead:{dress:'isles',cool:1.2,draw:.93},versailles:{dress:'france',cool:.9,draw:.80},chantilly:{dress:'france',cool:.9,draw:.86,brim:.3},labaule:{dress:'france',cool:1.1,draw:.95},hamburg:{dress:'north',cool:1.6,draw:.96},
 stockholm:{dress:'north',cool:1.4,draw:.90},stgallen:{dress:'alps',cool:1.3,draw:.92},rotterdam:{dress:'north',cool:1.3,draw:.93},falsterbo:{dress:'north',cool:1.1,draw:.92},
 wellington:{dress:'florida',cool:.9,draw:.74},miami:{dress:'florida',cool:.15,draw:.80,brim:.2},newyork:{dress:'city',cool:1.9,draw:.84,who:{b:.16,a:.12}},mexico:{dress:'latin',cool:.7,draw:.92,brim:.6},rio:{dress:'latin',cool:.2,draw:.78,who:{b:.34}},
 shanghai:{dress:'asia',cool:1.3,draw:.88,who:{a:.86,b:.01}},tokyo:{dress:'asia',cool:2.5,draw:.86,who:{a:.92,b:.01}},sydney:{dress:'florida',cool:.9,draw:.82,brim:.5},alula:{dress:'gulf',cool:1.5,draw:.74,who:{g:.44,b:.12}},
 ramatuelle:{dress:'riviera',cool:.1,draw:.82,brim:.4},cascais:{dress:'south',cool:.7,draw:.84},vejer:{dress:'south',cool:.8,draw:.62,brim:.3},barcelona:{dress:'south',cool:.9,draw:.95}
}
// The countryside: rain jackets and tweed in Burghley in October, shirts under the pines of Lazio.
const fields:Record<string,Place>={
 attica:{dress:'south',cool:.35,draw:1,brim:.7},alps:{dress:'prairie',cool:1.5,draw:1,brim:.4},jungle:{dress:'latin',cool:.35,draw:1,who:{b:.34},brim:.5},shore:{dress:'isles',cool:1.7,draw:1},autumn:{dress:'isles',cool:1.95,draw:1},
 blossom:{dress:'asia',cool:1.35,draw:1,who:{a:.88,b:.01}},lavender:{dress:'south',cool:.5,draw:1,brim:.7},heather:{dress:'isles',cool:1.9,draw:1},bluegrass:{dress:'prairie',cool:1.1,draw:1,brim:.4,who:{b:.10,a:.05}}
}
export function placeOf(c?:Course):Place{
 if(c?.mode===2)return fields[c.land??'attica']??fields.attica
 const s=stops[c?.circuit?.site??0]
 return places[s.scene==='survey'?s.place??'':s.scene]??places.athens
}
// How cool it is where the public sits. An evening asks for a jacket.
export const coolness=(c?:Course)=>{const p=placeOf(c),hall=stops[c?.circuit?.site??0].scene==='hall';return Math.min(3,p.cool+(c?.circuit?.hour==='evening'||c?.night&&!hall?.75:0))}
export const dressOf=(c?:Course)=>dresses[placeOf(c).dress]

// The figures of the two sheets, in the order of tools/assets/people/crowd.py.
// S for summer, M for a day that may turn, W for winter, F formal, G the Gulf,
// K a child; then skin: a Asian, b dark; h a hat with a wide brim.
export const seatedKit=['S','S','S','Sh','Sa','S','Sb','SMa','SK','SK','SM','SM','M','M','SMF','SMF','Mb','M','M','M','MW','Wa','G','W','G','MW','WK','SMa']
export const standingKit=['S','S','SMF','SM','M','S','M','S','M','SMb','Sh','MWa','SM','M','G','G']
export const railKit=['M','M','M','M','SM','S','SM','M','MW','S','SM','MWa','M','SMb','SM','M','W','M','S','SK','M','SMF','G','G','M','S','S','SM','M','MW','M','SM']
const amount=(kit:string,t:number)=>{
 const s=Math.max(0,Math.min(1,1.62-.72*t)),w=Math.max(0,Math.min(1,(t-1.55)/1.1)),m=Math.max(0,Math.min(1,t*.62))*(1-.45*w)
 return Math.max(kit.includes('S')?s:0,kit.includes('M')?m:0,kit.includes('W')?w:0)
}
// How often each figure comes to this show. Sun hats stay at home at night.
// Who dresses for it when the rain is on the radar: shirts and tweed stay in the wardrobe, jackets and scarves come out.
export function guestList(kits:string[],c?:Course,chill=0){
 const p=placeOf(c),t=Math.min(3,coolness(c)+chill),mix={g:0,a:.05,b:.06,...p.who},n={a:0,b:0,g:0,o:0}
 const kind=(k:string)=>k.includes('G')?'g':k.includes('a')?'a':k.includes('b')?'b':'o',raw=kits.map(k=>k.includes('G')?1:amount(k,t)*(k.includes('K')?0:k.includes('F')?.55*(chill>.9?.6:1):chill>.9&&k.includes('S')?.34:k.includes('h')?(chill?.1:1)*(.35+1.6*(p.brim??0))*(c?.night?.12:c?.circuit?.hour==='evening'?.5:1):1))
 raw.forEach((v,i)=>n[kind(kits[i])]+=v)
 const rest=1-mix.g-mix.a-mix.b,to={g:mix.g,a:mix.a,b:mix.b,o:Math.max(0,rest)}
 return raw.map((v,i)=>{const k=kind(kits[i]);return n[k]?v/n[k]*to[k]:0})
}
export const childrenOf=(kits:string[],c?:Course,chill=0)=>{const t=Math.min(3,coolness(c)+chill);return kits.map((k,i)=>k.includes('K')&&amount(k,t)>.15?i:-1).filter(i=>i>=0)}
// Jackets, padded vests and jumpers in the order of the sheets. None of them is white:
// a pale one is wool or canvas.
export const warmth={seated:[10,12,13,16,17,18,19,20,21,23,25,26],standing:[4,6,8,9,11,13],rail:[0,1,2,3,8,11,12,14,15,16,17]}
export const pale=(c:number)=>c===white||c===cream||c===linen
export const wool=(q:number)=>[0x8d8474,0x74736e,ash,0x9a8c74,grey,olive][Math.floor(6*q)]
// One colour for one person. r and q are two numbers from 0 to 1.
export function colourFor(d:Dress,cool:number,r:number,q:number){
 const pick=(a:number[])=>a[Math.min(a.length-1,Math.floor(q*a.length))],pale=d.white*(cool<1?1.:cool>2?.45:.86-.2*(cool-1))
 if(r<pale)return q<.7?white:cream
 // Beside a photograph of a full stand there were too few who stand out.
 const x=(r-pale)/(1-pale)*1.03,[a,b]=d.share
 return x<a?pick(d.most):x<a+b?pick(d.some):pick(d.rare)
}
// The colour of a club, dulled as cloth that has been washed.
export function clubColour(c:Course|undefined,r:number){
 const s=stops[c?.circuit?.site??0]
 return r<.55?s.trim:r<.72?navy:r<.86?white:bottle
}
