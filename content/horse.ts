// One horse, as every part of the game sees it. Riding reads its Mount, the
// yard raises it, the career prices and enters it, the picture draws it and the
// sound knows its temper. All figures are whole numbers from 0 to 100. 50 is a
// decent national horse and 90 a championship horse.
//
// Who writes what: the yard writes nature, genes, trust, health and training.
// The career writes its results and money in its own record (web/career.ts).
// Everybody else only reads.
import {checkedLooks,type Horse as Wear} from './wardrobe'

// What it is born with. It limits what training can reach.
export type Traits={
 power:number    // force off the ground
 scope:number    // the biggest fence within its reach
 care:number     // how much it minds touching a rail
 courage:number  // goes to what it does not know
 temper:number   // how hot it is, not how nice
 stamina:number
 stride:number   // natural length of the canter
}
// What work teaches.
export type Training={strength:number,suppleness:number,rideability:number,technique:number}
// The one plain object that a ride reads. It is saved with the ride, so a
// replay is the same after the horse has changed. 50 everywhere is neutral.
export type Mount=Traits&Training&{trust:number}
export const traitNames=['power','scope','care','courage','temper','stamina','stride'] as const
export const trainingNames=['strength','suppleness','rideability','technique'] as const
export const mountNames=[...traitNames,...trainingNames,'trust'] as const
export const neutral:Readonly<Mount>=Object.freeze(Object.fromEntries(mountNames.map(k=>[k,50])) as Mount)

// Both copies of a gene, the way breeders write them. Extension and agouti
// make the base colour. The other loci lighten it, grey it or paint white.
export const loci={
 extension:['E','e'],agouti:['A','a'],cream:['N','Cr'],dun:['D','d'],silver:['N','Z'],champagne:['N','Ch'],
 grey:['N','G'],roan:['N','Rn'],tobiano:['N','TO'],sabino:['N','SB1'],splash:['N','SW1'],leopard:['N','LP']
} as const
export type Locus=keyof typeof loci
export type Genes=Record<Locus,[string,string]>
export type Health={
 condition:number   // 0 thin, 50 right, 100 fat
 soundness:number   // 100 is sound
 feet:number        // runs down between visits of the farrier
 hurts?:{what:string,where:string,since:number,until:number}[] // weeks since the first of the game
}
// A shelf that one part of the game owns inside the save. It carries its own
// version. The others leave it alone and nobody relies on it being there.
export type Slot={v:number}&Record<string,unknown>
export type HorseRecord={
 v:1,id:number,name:string,
 sex:number                     // 0 mare, 1 gelding, 2 stallion
 age:number                     // years, 0 is a foal
 sire?:number,dam?:number
 shape:number                   // 0 to 5, the body it is drawn with
 gait:number                    // 0 to 2, the stride of the simulation up to revision 21
 looks?:Partial<Wear>           // its own coat, markings, mane and tack, over those of its shape
 genes:Genes,traits:Traits,training:Training,trust:number,health:Health
 life?:Slot                     // the yard: diary, feed, memory and so on
}

const names=Object.keys(loci) as Locus[]
const whole=(n:number,a=0,b=100)=>Math.round(Math.min(b,Math.max(a,n)))
// A small generator of its own, so that a record can always be made again from
// the same numbers. Never use Math.random for a horse.
export function seeded(...from:number[]){
 let h=2166136261
 for(const n of from){h=Math.imul(h^(n|0),16777619);h^=h>>>13}
 return ()=>{h=h+0x6d2b79f5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
// Around the middle more often than at the ends.
const spread=(r:()=>number,middle:number,by:number)=>whole(middle+(r()+r()+r()-1.5)/1.5*by)
const plain:Genes={extension:['E','E'],agouti:['A','a'],cream:['N','N'],dun:['d','d'],silver:['N','N'],champagne:['N','N'],grey:['N','N'],roan:['N','N'],tobiano:['N','N'],sabino:['N','N'],splash:['N','N'],leopard:['N','N']}
// The genes behind the six coats the game was drawn with.
const drawn:Partial<Genes>[]=[{},{agouti:['a','a']},{extension:['e','e']},{extension:['E','e'],grey:['N','G']},{cream:['N','Cr'],extension:['E','e']},{agouti:['A','A']}]
// The six horses everybody knows. Their characters follow their old descriptions.
const known:Partial<Mount>[]=[{care:62,temper:44,rideability:66},{power:66,stride:68,courage:60,temper:52},{care:58,temper:60,stride:42,suppleness:60},{care:64,temper:56},{power:62,courage:66,temper:48},{scope:62,stride:60,temper:62}]
export type Origin={id:number,name:string,look:number,sex:number,age:number,scope?:number,grade?:number}
// A record for a horse that has none: one of the first six, one bought before
// there were records, or one whose record was damaged. The same horse of the
// same career always comes out the same.
export function recordOf(o:Origin,seed=0):HorseRecord{
 const look=whole(o.look,0,5),r=seeded(seed,o.id,look),t={...neutral} as Mount
 for(const k of mountNames)t[k]=spread(r,known[look][k]??50,16)
 // Career figures are centimetres: 110 is a novice, 165 the top of the sport.
 if(o.scope)t.scope=whole((o.scope-100)*1.45),t.power=whole((t.power+t.scope)/2)
 if(o.grade){const taught=whole((o.grade-95)*1.4);for(const k of trainingNames)t[k]=whole((t[k]+2*taught)/3)}
 const pick=<K extends string>(keys:readonly K[])=>Object.fromEntries(keys.map(k=>[k,t[k as keyof Mount]])) as Record<K,number>
 return {v:1,id:o.id,name:o.name,sex:whole(o.sex,0,2),age:whole(o.age,0,40),shape:look,gait:look%3,genes:{...structuredClone(plain),...structuredClone(drawn[look])},
  traits:pick(traitNames),training:pick(trainingNames),trust:50,health:{condition:50,soundness:100,feet:100}}
}
// What a ride reads from it.
export const mountOf=(h:HorseRecord):Mount=>({...h.traits,...h.training,trust:h.trust})

// From a save. What does not fit is left out and the caller makes it again with
// recordOf: a broken horse never costs the player the save.
const ok=(n:unknown,a=0,b=100):n is number=>Number.isFinite(n)&&n as number>=a&&n as number<=b
export function checkedMount(v:unknown):Mount|undefined{
 const m=v as Mount
 return m&&typeof m==='object'&&mountNames.every(k=>ok(m[k]))?Object.fromEntries(mountNames.map(k=>[k,m[k]])) as Mount:undefined
}
export function checkedSlot(v:unknown):Slot|undefined{
 const s=v as Slot
 return s&&typeof s==='object'&&!Array.isArray(s)&&Number.isInteger(s.v)&&s.v>0?s:undefined
}
export function checkedRecord(v:unknown):HorseRecord|undefined{
 const h=v as HorseRecord
 try{
  if(h?.v!==1||!Number.isInteger(h.id)||typeof h.name!=='string'||h.name.length>40||/[<>&\0]/.test(h.name))return
  if(!ok(h.sex,0,2)||!ok(h.age,0,40)||!ok(h.shape,0,5)||!ok(h.gait,0,2)||!checkedMount(mountOf(h)))return
  if(!names.every(k=>h.genes[k]?.length===2&&h.genes[k].every(a=>(loci[k] as readonly string[]).includes(a))))return
  if(!ok(h.health.condition)||!ok(h.health.soundness)||!ok(h.health.feet)||h.health.hurts&&!Array.isArray(h.health.hurts))return
  const {life,looks,...rest}=h,shelf=checkedSlot(life),own=looks&&checkedLooks(looks,h.shape)
  return {...rest,...(own&&Object.keys(own).length?{looks:own}:{}),...(shelf?{life:shelf}:{})}
 }catch{return}
}
