// Everything the player may change about a horse, its tack and a rider, and
// what it costs. Colours and grooming are free. Equipment is bought once and
// then fits every horse or rider in the yard.
import {coats} from './coats'

export type Item={id:string,label:string,price?:number}
const items=<const T extends readonly Item[]>(...list:T)=>list
export const options={
 coat:Object.entries(coats).map(([id,c])=>({id,label:c.label,group:c.group})) as (Item&{group:string})[],
 face:items({id:'none',label:'None'},{id:'star',label:'Star'},{id:'snip',label:'Snip'},{id:'both',label:'Star and snip'},{id:'stripe',label:'Stripe'},{id:'blaze',label:'Blaze'},{id:'bald',label:'White face'}),
 leg:items({id:'none',label:'None'},{id:'coronet',label:'Coronet'},{id:'pastern',label:'Pastern'},{id:'sock',label:'Sock'},{id:'stocking',label:'Stocking'}),
 mane:items({id:'plaited',label:'Plaited'},{id:'pulled',label:'Pulled'},{id:'long',label:'Long'},{id:'hogged',label:'Hogged'}),
 tail:items({id:'natural',label:'Natural'},{id:'banged',label:'Cut level'},{id:'full',label:'Full'}),
 clip:items({id:'none',label:'Summer coat'},{id:'hunter',label:'Hunter clip'},{id:'blanket',label:'Blanket clip'},{id:'trace',label:'Trace clip'}),
 marks:items({id:'none',label:'None'},{id:'chequers',label:'Chequers'},{id:'teeth',label:'Shark’s teeth'}),
 quilt:items({id:'diamond',label:'Diamond'},{id:'channel',label:'Channels'},{id:'plain',label:'Plain'}),
 bonnet:items({id:'none',label:'None'},{id:'plain',label:'Crochet'},{id:'silver',label:'Crystal edge',price:240}),
 leather:items({id:'havana',label:'Havana'},{id:'black',label:'Black'},{id:'london',label:'London tan',price:2800},{id:'oak',label:'Oak bark',price:2800}),
 noseband:items({id:'flash',label:'Flash'},{id:'cavesson',label:'Cavesson'},{id:'drop',label:'Drop',price:160},{id:'grackle',label:'Grackle',price:220}),
 browband:items({id:'plain',label:'Plain'},{id:'braid',label:'Coloured braid',price:90},{id:'crystal',label:'Crystal',price:260}),
 breast:items({id:'none',label:'None'},{id:'plate',label:'Breastplate'},{id:'martingale',label:'Running martingale',price:190}),
 boots:items({id:'none',label:'None'},{id:'open',label:'Open front'},{id:'closed',label:'Brushing boots',price:210},{id:'bandage',label:'Bandages',price:70}),
 metal:items({id:'steel',label:'Steel'},{id:'brass',label:'Brass',price:120}),
 piping:items({id:'none',label:'None'},{id:'piped',label:'Piped',price:180}),
 buttons:items({id:'gold',label:'Gold'},{id:'silver',label:'Silver'},{id:'dark',label:'Black'}),
 legwear:items({id:'plain',label:'Plain'},{id:'patent',label:'Patent',price:950},{id:'tops',label:'Brown tops',price:780}),
 helmet:items({id:'suede',label:'Suede'},{id:'gloss',label:'Gloss',price:420},{id:'velvet',label:'Velvet',price:260},{id:'crystal',label:'Crystal panel',price:690}),
 skin:items({id:'0',label:'1'},{id:'1',label:'2'},{id:'2',label:'3'},{id:'3',label:'4'},{id:'4',label:'5'},{id:'5',label:'6'},{id:'6',label:'7'}),
 hair:items({id:'black',label:'Black'},{id:'dark',label:'Dark brown'},{id:'brown',label:'Brown'},{id:'chestnut',label:'Chestnut'},{id:'auburn',label:'Auburn'},{id:'blonde',label:'Blonde'},{id:'ash',label:'Ash'},{id:'grey',label:'Grey'},{id:'white',label:'White'})
}
export type Kind=keyof typeof options
// Dyes that saddlers and tailors stock, with a name for each.
export const dyes:[string,string][]=[
 ['#f4f3ee','White'],['#e6dfcd','Ivory'],['#cbb893','Sand'],['#9c8a72','Taupe'],['#6d5843','Mocha'],['#3b2417','Chocolate'],['#151313','Black'],
 ['#3f434a','Charcoal'],['#8b9097','Silver grey'],['#101f3d','Navy'],['#1d3f86','Royal blue'],['#5f86b4','Sky blue'],['#1c4f5c','Petrol'],['#10382f','Bottle green'],
 ['#3d5a3c','Hunter green'],['#7d8d6d','Sage'],['#6e1019','Burgundy'],['#a01c22','Red'],['#4c1f3a','Plum'],['#b98a94','Rose'],['#b65c33','Rust'],['#c39a3d','Gold']
]
export const breechDyes=['#e2e0da','#d8cfb8','#c3b190','#9c8a72','#8b9097','#3f434a','#101f3d','#3b2417']

export type Horse={
 name:string,coat:string,face:string,legs:[string,string,string,string],mane:string,tail:string,clip:string,marks:string
 leather:string,metal:string,noseband:string,browband:string,braid:string,breast:string
 pad:string,binding:string,cord:string,quilt:string,bonnet:string,cap:string,edge:string,boots:string,guard:string
 rider:number
}
export type Rider={
 name:string,team:string,number:number,skin:string,hair:string
 jacket:string,collar:string,piping:string,pipe:string,buttons:string,breeches:string,legwear:string,boot:string,gloves:string
 helmet:string,shell:string,panel:string,vest:string,silk:string
 // Which face a rival without a name has on this body, see web/faces/kin.ts. Never one of the player's.
 like?:number
}
export type Yard={horses:Partial<Horse>[],riders:Partial<Rider>[]}

const silks=['#101f3d','#6e1019','#10382f']
const horse=(i:number,name:string,coat:string,o:Partial<Horse>):Horse=>({
 name,coat,face:'none',legs:['none','none','none','none'],mane:'pulled',tail:'natural',clip:'none',marks:'none',
 leather:'havana',metal:'steel',noseband:'flash',browband:'plain',braid:silks[i%3],breast:'plate',
 pad:silks[i%3],binding:'#f4f3ee',cord:'#b89a5c',quilt:'diamond',bonnet:'plain',cap:silks[i%3],edge:'#b89a5c',boots:'open',guard:'#151313',rider:i%3,...o})
// The horses and riders as they come. Same order as mounts and pairs.
export const stock:{horses:Horse[],riders:Rider[]}={
 horses:[
  horse(0,'Thalia','darkbay',{face:'star',legs:['sock','none','none','none'],mane:'plaited'}),
  horse(1,'Orion','black',{mane:'plaited',leather:'black',bonnet:'plain'}),
  horse(2,'Sienna','chestnut',{face:'stripe',legs:['sock','none','none','none']}),
  horse(3,'Selene','dapple',{mane:'plaited',leather:'black',bonnet:'plain'}),
  horse(4,'Mistral','buckskin',{}),
  horse(5,'Vesper','seal',{face:'snip',legs:['sock','pastern','sock','pastern'],leather:'black',bonnet:'plain'})
 ],
 riders:[
  {name:'Elena Vardis',team:'GRE',number:124,skin:'2',hair:'brown',jacket:'#101f3d',collar:'#14335f',piping:'none',pipe:'#b89a5c',buttons:'gold',breeches:'#e2e0da',legwear:'plain',boot:'#151313',gloves:'#151313',helmet:'suede',shell:'#10182b',panel:'#070b16',vest:'#0f1a30',silk:'#101f3d'},
  {name:'Marcus Bell',team:'GBR',number:209,skin:'5',hair:'black',jacket:'#6e1019',collar:'#0f1830',piping:'none',pipe:'#b89a5c',buttons:'gold',breeches:'#e2e0da',legwear:'plain',boot:'#151313',gloves:'#151313',helmet:'suede',shell:'#101013',panel:'#08080a',vest:'#1a1a1d',silk:'#6e1019'},
  {name:'Marta Rovelli',team:'ITA',number:316,skin:'1',hair:'chestnut',jacket:'#10382f',collar:'#081d1b',piping:'none',pipe:'#b89a5c',buttons:'gold',breeches:'#e2e0da',legwear:'plain',boot:'#151313',gloves:'#151313',helmet:'suede',shell:'#101013',panel:'#08080a',vest:'#12201f',silk:'#10382f'}
 ]
}
// Turned out together by the yard. Every one of them uses free equipment.
export const turnouts:{label:string,horse:Partial<Horse>,rider:Partial<Rider>}[]=[
 {label:'Navy and white',horse:{pad:'#101f3d',binding:'#f4f3ee',cord:'#8b9097',cap:'#101f3d',edge:'#f4f3ee',guard:'#151313'},rider:{jacket:'#101f3d',collar:'#101f3d',shell:'#10182b',panel:'#070b16',silk:'#101f3d',vest:'#0f1a30'}},
 {label:'White and gold',horse:{pad:'#f4f3ee',binding:'#c39a3d',cord:'#c39a3d',cap:'#f4f3ee',edge:'#c39a3d',guard:'#151313'},rider:{jacket:'#151313',collar:'#151313',buttons:'gold',shell:'#151313',panel:'#08080a',silk:'#f4f3ee',vest:'#151313'}},
 {label:'Bottle green',horse:{pad:'#10382f',binding:'#cbb893',cord:'#cbb893',cap:'#10382f',edge:'#cbb893',guard:'#3b2417'},rider:{jacket:'#10382f',collar:'#081d1b',buttons:'gold',shell:'#101013',panel:'#08080a',silk:'#10382f',vest:'#12201f'}},
 {label:'Burgundy and sand',horse:{pad:'#6e1019',binding:'#cbb893',cord:'#cbb893',cap:'#6e1019',edge:'#cbb893',guard:'#3b2417'},rider:{jacket:'#151a2e',collar:'#6e1019',buttons:'gold',shell:'#101013',panel:'#08080a',silk:'#6e1019',vest:'#1a1a1d'}},
 {label:'Charcoal and rose',horse:{pad:'#3f434a',binding:'#b98a94',cord:'#8b9097',cap:'#3f434a',edge:'#b98a94',guard:'#151313'},rider:{jacket:'#2b2e35',collar:'#151313',buttons:'silver',shell:'#1d1f23',panel:'#101013',silk:'#3f434a',vest:'#1a1a1d'}},
 {label:'Sky blue',horse:{pad:'#5f86b4',binding:'#101f3d',cord:'#f4f3ee',cap:'#101f3d',edge:'#5f86b4',guard:'#151313'},rider:{jacket:'#101f3d',collar:'#5f86b4',buttons:'silver',shell:'#10182b',panel:'#070b16',silk:'#5f86b4',vest:'#0f1a30'}},
 {label:'Mocha',horse:{pad:'#6d5843',binding:'#e6dfcd',cord:'#cbb893',cap:'#6d5843',edge:'#e6dfcd',guard:'#3b2417'},rider:{jacket:'#33251c',collar:'#1f1611',buttons:'gold',shell:'#1c1512',panel:'#100c0a',silk:'#6d5843',vest:'#33251c'}},
 {label:'All black',horse:{pad:'#151313',binding:'#151313',cord:'#3f434a',cap:'#151313',edge:'#3f434a',guard:'#151313'},rider:{jacket:'#151313',collar:'#151313',buttons:'dark',shell:'#101013',panel:'#08080a',silk:'#151313',vest:'#151313'}}
]

// Which list each field chooses from. Anything else is a colour, a name or a number.
const lists:Record<string,Kind>={coat:'coat',face:'face',mane:'mane',tail:'tail',clip:'clip',marks:'marks',leather:'leather',metal:'metal',noseband:'noseband',browband:'browband',breast:'breast',quilt:'quilt',bonnet:'bonnet',boots:'boots',
 piping:'piping',buttons:'buttons',legwear:'legwear',helmet:'helmet',skin:'skin',hair:'hair'}
export const listOf=(field:string):readonly Item[]|undefined=>field.startsWith('leg')&&field!=='legwear'?options.leg:lists[field]&&options[lists[field]]
export const longest=22
// Numbers above this belong to the rest of a championship field.
export const highest=399
// Names go into markup, canvases and saved files.
export const plainName=(s:unknown)=>typeof s==='string'?s.normalize('NFC').replace(/[^\p{L}\p{N} .'’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,longest).trim():''
const colour=/^#[0-9a-f]{6}$/
const known=(kind:Kind,v:unknown)=>options[kind].some(o=>o.id===v)
function tidy<T extends Horse|Rider>(from:unknown,base:T,teams?:readonly string[]):Partial<T>{
 const out:Record<string,unknown>={}
 if(!from||typeof from!=='object')return out as Partial<T>
 for(const [k,was] of Object.entries(base)){
  const v=(from as Record<string,unknown>)[k]
  if(v===undefined||v===was)continue
  if(k==='name'){const s=plainName(v);if(s&&s!==was)out.name=s}
  else if(k==='legs'){if(Array.isArray(v)&&v.length===4&&v.every(a=>known('leg',a))&&v.some((a,i)=>a!==(was as string[])[i]))out.legs=[...v]}
  else if(k==='number'){if(Number.isInteger(v)&&(v as number)>0&&(v as number)<=highest)out.number=v}
  else if(k==='rider'){if(Number.isInteger(v)&&(v as number)>=0&&(v as number)<3)out.rider=v}
  else if(k==='team'){if(typeof v==='string'&&(!teams||teams.includes(v))&&/^[A-Z]{3}$/.test(v))out.team=v}
  else if(lists[k]){if(known(lists[k],v))out[k]=v}
  else if(typeof v==='string'&&colour.test(v))out[k]=v
 }
 return out as Partial<T>
}
// The looks of one horse of its own, over those of the shape it is drawn with.
export const checkedLooks=(v:unknown,shape:number):Partial<Horse>=>tidy(v,stock.horses[shape]??stock.horses[0])
// Keeps only what differs from the stock and is valid, so a damaged or older
// file falls back to the horse as it came.
export function checkedYard(v:unknown,teams?:readonly string[]):Yard|undefined{
 if(!v||typeof v!=='object')return
 const {horses,riders}=v as {horses?:unknown,riders?:unknown}
 const row=(a:unknown,i:number)=>Array.isArray(a)?a[i]:undefined
 const yard:Yard={horses:stock.horses.map((h,i)=>tidy(row(horses,i),h)),riders:stock.riders.map((r,i)=>tidy(row(riders,i),r,teams))}
 return [...yard.horses,...yard.riders].some(o=>Object.keys(o).length)?yard:undefined
}
export const horseOf=(yard:Yard|undefined,mount:number):Horse=>({...stock.horses[mount]??stock.horses[0],...yard?.horses[mount]})
export const riderOf=(yard:Yard|undefined,which:number):Rider=>({...stock.riders[which]??stock.riders[0],...yard?.riders[which]})

// Purchases are kept as field:item.
export const tag=(field:string,id:string)=>field+':'+id
export const priceOf=(field:string,id:string)=>listOf(field)?.find(o=>o.id===id)?.price??0
export const owns=(owned:readonly string[]|undefined,field:string,id:string)=>!priceOf(field,id)||!!owned?.includes(tag(field,id))
export const checkedOwned=(v:unknown):string[]|undefined=>{
 if(!Array.isArray(v))return
 const all=new Set(v.filter((s):s is string=>{
  if(typeof s!=='string')return false
  const [field,id]=s.split(':')
  return priceOf(field,id)>0
 }))
 return all.size?[...all]:undefined
}
