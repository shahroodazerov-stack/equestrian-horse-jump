// The stable: every choice about the pair, made in front of the pair itself.
// Colours and grooming apply at once. Equipment that is not in the tack room
// yet is tried on first and paid for from the prize money.
import {say,tr} from '../content/text'
import {options,dyes,breechDyes,turnouts,listOf,horseOf,riderOf,owns,priceOf,tag,plainName,longest,highest,type Horse,type Rider,type Yard} from '../content/wardrobe'
import {coat,coats} from '../content/coats'
import {horses} from '../content/horses'
import {builds} from '../content/circuit'
import {wardrobe,hang,change,lookOf} from './wardrobe'
import {nations} from './flags'
import {money} from './show'
import {ui,btn,announce,legend} from './ui'
import type {Disk} from './vault'
import type {Set as StableSet,Part} from './stable-set'

type Side='horses'|'riders'
type Field={id:string,of:Side,label:string,part:Part,kind:'list'|'dye'|'text'|'number'|'team'|'who',xc?:boolean,when?:(h:Horse,r:Rider)=>boolean}
const f=(of:Side,kind:Field['kind'],id:string,label:string,part:Part,o:Partial<Field>={}):Field=>({id,of,label,part,kind,...o})
const sections:[string,Field[]][]=[
 [tr`Horse`,[
  f('horses','text','name',tr`Name`,'pair'),f('horses','list','coat',tr`Coat`,'body'),f('horses','list','face',tr`Face`,'face'),
  f('horses','list','leg1',tr`Near fore`,'legs'),f('horses','list','leg3',tr`Off fore`,'legs'),f('horses','list','leg0',tr`Near hind`,'legs'),f('horses','list','leg2',tr`Off hind`,'legs'),
  f('horses','list','mane',tr`Mane`,'mane'),f('horses','list','tail',tr`Tail`,'tail'),f('horses','list','clip',tr`Clip`,'body'),f('horses','list','marks',tr`Quarter marks`,'tail')]],
 [tr`Equipment`,[
  f('horses','dye','pad',tr`Saddle pad`,'saddle'),f('horses','dye','binding',tr`Binding`,'saddle'),f('horses','dye','cord',tr`Cord`,'saddle'),f('horses','list','quilt',tr`Quilting`,'saddle'),
  f('horses','list','leather',tr`Leather`,'saddle'),f('horses','list','metal',tr`Fittings`,'bridle'),f('horses','list','noseband',tr`Noseband`,'bridle'),
  f('horses','list','browband',tr`Browband`,'face'),f('horses','dye','braid',tr`Braid`,'face',{when:h=>h.browband==='braid'}),
  f('horses','list','bonnet',tr`Fly bonnet`,'head'),f('horses','dye','cap',tr`Bonnet colour`,'head',{when:h=>h.bonnet!=='none'}),f('horses','dye','edge',tr`Bonnet edge`,'head',{when:h=>h.bonnet!=='none'}),
  f('horses','list','breast',tr`Breast`,'chest'),f('horses','list','boots',tr`Legs`,'boots'),f('horses','dye','guard',tr`Boot colour`,'boots',{when:h=>h.boots!=='none'})]],
 [tr`Rider`,[
  f('horses','who','rider',tr`Rides`,'rider'),f('riders','text','name',tr`Name`,'rider'),f('riders','team','team',tr`Nation`,'rider'),f('riders','number','number',tr`Number`,'saddle'),
  f('riders','list','helmet',tr`Helmet`,'helmet'),f('riders','dye','shell',tr`Helmet colour`,'helmet'),f('riders','dye','panel',tr`Helmet panel`,'helmet'),
  f('riders','list','hair',tr`Hair`,'helmet'),f('riders','list','skin',tr`Skin`,'helmet'),
  f('riders','dye','jacket',tr`Jacket`,'coat'),f('riders','dye','collar',tr`Collar`,'coat'),f('riders','list','piping',tr`Piping`,'coat'),f('riders','dye','pipe',tr`Piping colour`,'coat',{when:(_,r)=>r.piping!=='none'}),
  f('riders','list','buttons',tr`Buttons`,'coat'),f('riders','dye','breeches',tr`Breeches`,'breeches'),f('riders','list','legwear',tr`Boots`,'breeches'),f('riders','dye','boot',tr`Boot colour`,'breeches'),f('riders','dye','gloves',tr`Gloves`,'breeches'),
  f('riders','dye','vest',tr`Body protector`,'rider',{xc:true}),f('riders','dye','silk',tr`Cross-country shirt`,'rider',{xc:true})]]
]
const every=sections.flatMap(s=>s[1])
const css=(c:readonly number[],k=1)=>'rgb('+c.map(v=>Math.round(255*Math.pow(Math.min(1,v*k),1/2.2))).join(' ')+')'
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')
// A coat is shown as its body, its points and its mane, side by side.
const swatch=(id:string)=>{const c=coat(id);return `<i style="background:linear-gradient(90deg,${c.pied?css(c.coat,1.2)+' 0 32%,#e8e2d4 32% 62%':css(c.coat,1.2)+' 0 62%'},${css(c.dark,1.2)} 62% 81%,${hex(c.hair.streak)} 81%)"></i>`}
function toHsl(h:string):[number,number,number]{
 const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2
 const hue=!d?0:hi===r?((g-b)/d+6)%6:hi===g?(b-r)/d+2:(r-g)/d+4
 return [Math.round(hue*60),Math.round(100*(d?d/(1-Math.abs(2*l-1)):0)),Math.round(100*l)]
}
function fromHsl(h:number,s:number,l:number){
 s/=100;l/=100;const a=s*Math.min(l,1-l),k=(n:number)=>{const q=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(q-3,9-q,1)))).toString(16).padStart(2,'0')}
 return '#'+k(0)+k(8)+k(4)
}
// A shade close to one on the card goes by its name.
const parts=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
function near(c:string){
 const [r,g,b]=parts(c);let name=tr`Own mix`,best=40
 for(const [d,label] of dyes){const [x,y,z]=parts(d),gap=Math.hypot(r-x,g-y,b-z);if(gap<best){best=gap;name=label}}
 return name
}

// `born` is what the horse that one came from was born with. It is shown and
// not offered: nobody paints a horse that he has bred.
export type Host={disk:()=>Disk,keep:()=>void,picked:(mount:number)=>void,born?:Pick<Horse,'name'|'coat'|'face'|'legs'>}
let host:Host,mount=0,limit=6,tab=0,open='',trial:{field:Field,value:string}|undefined,set:StableSet|undefined
let worn='',wearing=0
let came=-1
const born=()=>mount===came?host.born:undefined,look=()=>{const l=lookOf(mount),b=born();return b?{...l,horse:{...l.horse,...b}}:l}
const given=(q:Field)=>q.of==='horses'&&!!born()&&/^(name|coat|face|leg\d)$/.test(q.id)
const row=(q:Field)=>q.of==='horses'?mount:look().who
function valueOf(q:Field):string{
 const {horse,rider}=look(),o=(q.of==='horses'?horse:rider) as unknown as Record<string,unknown>
 return q.id.startsWith('leg')&&q.kind==='list'&&q.id.length===4?horse.legs[+q.id[3]]:String(o[q.id])
}
const patch=(q:Field,v:string):Partial<Horse>|Partial<Rider>=>{
 if(q.of==='horses'&&/^leg\d$/.test(q.id)){const legs=[...look().horse.legs] as Horse['legs'];legs[+q.id[3]]=v;return {legs}}
 return {[q.id]:q.kind==='number'||q.kind==='who'?Number(v):v}
}
// What is only tried on never reaches the saved file.
function put(q:Field,v:string){
 drop()
 if(!owns(host.disk().career?.owned,q.id,v)){trial={field:q,value:v};before=wardrobe();change(q.of,row(q),patch(q,v));return}
 change(q.of,row(q),patch(q,v));store()
}
let before:Yard|undefined
function drop(){if(trial){hang(before);trial=undefined;before=undefined}}
function store(){const d=host.disk(),y=wardrobe();if(y)d.yard=y;else delete d.yard;host.keep()}
function buy(){
 const c=host.disk().career
 if(!trial||!c)return
 const {field,value}=trial,price=priceOf(field.id,value)
 if(c.cash<price)return
 c.cash-=price;c.owned=[...c.owned??[],tag(field.id,value)]
 trial=undefined;before=undefined;store()
 announce(tr`${plain(field,value)} bought`)
}
const plain=(q:Field,v:string)=>q.kind==='dye'?say(near(v)):q.kind==='who'?riderOf(wardrobe(),+v).name:say(listOf(q.id)?.find(o=>o.id===v)?.label??v)

function editor(q:Field){
 const v=valueOf(q),owned=host.disk().career?.owned
 if(q.kind==='text')return `<div class="edit"><input id="fit-text" type="text" maxlength="${longest}" value="${v.replace(/"/g,'&quot;')}" autocomplete="off" spellcheck="false" aria-label="${q.label}"></div>`
 if(q.kind==='number')return `<div class="edit"><input id="fit-text" type="number" inputmode="numeric" min="1" max="${highest}" value="${v}" aria-label="${tr`Number`}"></div>`
 if(q.kind==='team')return `<div class="edit teams">${nations.map(n=>`<button data-act="fit-set-${n}" aria-pressed="${n===v}">${n}</button>`).join('')}</div>`
 if(q.kind==='who')return `<div class="edit list">${[0,1,2].map(i=>`<button data-act="fit-set-${i}" aria-pressed="${String(i)===v}">${riderOf(wardrobe(),i).name}</button>`).join('')}</div>`
 if(q.kind==='dye'){
  const [h,s,l]=toHsl(v),set_=q.id==='breeches'?dyes.filter(d=>breechDyes.includes(d[0])).concat(breechDyes.filter(c=>!dyes.some(d=>d[0]===c)).map(c=>[c,tr`Cream`] as [string,string])):dyes
  return `<div class="edit"><div class="dyes">${set_.map(([c,n])=>`<button data-act="fit-set-${c.slice(1)}" style="background:${c}" title="${say(n)}" aria-label="${say(n)}" aria-pressed="${c===v}"></button>`).join('')}</div>
  <div class="mix">${([[tr`Hue`,h,360],[tr`Saturation`,s,100],[tr`Lightness`,l,100]] as const).map(([n,at,max],i)=>`<label>${n}<input type="range" data-mix="${i}" min="0" max="${max}" value="${at}"></label>`).join('')}</div></div>`
 }
 if(q.id==='coat')return `<div class="edit">${[...new Set(Object.values(coats).map(c=>c.group))].map(g=>`<span class="tag">${say(g)}</span><div class="list coats">${options.coat.filter(o=>o.group===g).map(o=>`<button data-act="fit-set-${o.id}" aria-pressed="${o.id===v}">${swatch(o.id)}${say(o.label)}</button>`).join('')}</div>`).join('')}</div>`
 if(q.id==='skin')return `<div class="edit"><div class="dyes tones">${tones.map((c,i)=>`<button data-act="fit-set-${i}" style="background:${c}" aria-label="${tr`Skin ${i+1}`}" aria-pressed="${String(i)===v}"></button>`).join('')}</div></div>`
 return `<div class="edit list">${listOf(q.id)!.map(o=>`<button data-act="fit-set-${o.id}" aria-pressed="${o.id===v}">${say(o.label)}${owns(owned,q.id,o.id)?'':`<small>${money(o.price!)}</small>`}</button>`).join('')}</div>`
}
const tones=['#dcbba9','#cfab97','#c19b83','#ab8469','#94705a','#785a48','#5b4334']
function shown(q:Field){
 const v=valueOf(q)
 if(q.kind==='dye')return `<b>${near(v)}</b><i style="background:${v}"></i>`
 if(q.id==='skin')return `<b></b><i style="background:${tones[+v]}"></i>`
 return `<b>${plain(q,v)}</b>${q.id==='coat'?swatch(v):''}`
}
function body(){
 const {horse,rider}=look()
 if(tab===3)return `<div class="outfits">${turnouts.map((t,i)=>`<button data-act="fit-all-${i}" aria-pressed="${wears(i)}"><span>${[t.horse.pad,t.horse.binding,t.rider.jacket,t.rider.collar].map(c=>`<i style="background:${c}"></i>`).join('')}</span>${say(t.label)}</button>`).join('')}</div>`
 return sections[tab][1].filter(q=>!given(q)&&(!q.when||q.when(horse,rider))).map(q=>`<div class="fit-row${open===q.id+q.of?' on':''}"><button data-act="fit-open-${q.id}-${q.of}" aria-expanded="${open===q.id+q.of}"><span>${say(q.label)}</span>${shown(q)}</button>${open===q.id+q.of?editor(q):''}</div>`).join('')
}
const wears=(i:number)=>{const {horse,rider}=look(),t=turnouts[i];return Object.entries(t.horse).every(([k,v])=>horse[k as keyof Horse]===v)&&Object.entries(t.rider).every(([k,v])=>rider[k as keyof Rider]===v)}
function foot(){
 if(!trial)return ''
 const price=priceOf(trial.field.id,trial.value)
 return `<button class="primary" data-act="fit-buy" ${(host.disk().career?.cash??0)<price?'disabled':''}>${tr`Buy for ${money(price)}`}</button>${btn('fit-return',tr`Put back`,'secondary')}`
}
// Takes over what stands in the text field. A field that is taken off the page with a new
// word in it reports the word only then, when another horse may be chosen already.
let typed=()=>{}
function render(){
 typed();typed=()=>{}
 const on=(document.activeElement as HTMLElement|null)?.dataset,focus=on?.act?`[data-act="${on.act}"]`:on?.mix?`[data-mix="${on.mix}"]`:'',at=ui.querySelector('.fitting .body')?.scrollTop??0,{horse}=look()
 ui.innerHTML=`<div class="cover panel over fitting"><section class="sheet"><header><h2>${horse.name}</h2><div class="kicker">${say(coat(horse.coat).label)}</div><span class="purse">${tr`Prize money`} <b>${money(host.disk().career?.cash??0)}</b></span></header>
 <div class="mounts" role="group" aria-label="${tr`Horse`}">${Array.from({length:limit},(_,i)=>`<button data-act="${limit===6?'mount':'horse'}${i}" aria-pressed="${i===mount}">${i===came&&host.born?host.born.name:horseOf(wardrobe(),i).name}</button>`).join('')}</div>${born()?'':`<p class="nature">${say(horses[mount].says)}</p>`}
 <p id="build">${say(builds[mount])}</p>
 <div class="tabs" role="group" aria-label="${tr`Part`}">${[...sections.map(s=>s[0]),tr`Turnouts`].map((n,i)=>btn('fit-tab-'+i,n,'tab'+(i===tab?' active':''))).join('')}</div>
 <div class="body click">${body()}</div><footer class="bar"><div class="actions">${foot()}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></footer></section></div>`
 const box=ui.querySelector('.fitting .body')!;box.scrollTop=at
 if(focus)ui.querySelector<HTMLElement>(focus)?.focus({preventScroll:true})
 const words=ui.querySelector<HTMLInputElement>('#fit-text'),q=current()
 if(words&&q){
  const take=()=>{
   const v=q.kind==='number'?String(Math.round(Math.min(highest,Math.max(1,Number(words.value)||0)))):plainName(words.value)
   if(v&&v!==valueOf(q)){put(q,v);dress()}
  }
  typed=()=>{words.onchange=null;take()}
  // The page stays as it is and only the word is written anew: the press of a button that
  // ended the typing would find another button in its place and be lost.
  words.onchange=()=>{
   take();words.value=valueOf(q)
   ui.querySelector('.fitting h2')!.textContent=look().horse.name
   const own=ui.querySelector('.mounts [aria-pressed=true]'),row=ui.querySelector('.fit-row.on>button b');if(own)own.textContent=look().horse.name;if(row)row.textContent=plain(q,valueOf(q))
  }
  // Enter takes the word and goes back to its row. The page must not hear it
  // as well, or it would leave the stable.
  words.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();words.blur();ui.querySelector<HTMLElement>('.fit-row.on>button')?.focus({preventScroll:true})}}
 }
 const mixers=[...ui.querySelectorAll<HTMLInputElement>('[data-mix]')]
 for(const m of mixers){
  const read=()=>fromHsl(+mixers[0].value,+mixers[1].value,+mixers[2].value)
  m.oninput=()=>{if(!q)return;change(q.of,row(q),patch(q,read()));dress(110)}
  m.onchange=()=>{if(!q)return;put(q,read());dress();render()}
 }
}
const current=()=>every.find(q=>q.id+q.of===open)
// The pair is built again at most every so often while a slider moves.
function dress(wait=0){
 clearTimeout(wearing)
 const now=()=>{
  const l=look(),xc=!!current()?.xc,key=JSON.stringify([l,xc])
  if(!set||key===worn)return
  worn=key;set.wear(l,xc?2:0,host.disk().career?.state?.horses.find(h=>h.look===l.mount)?.record)
 }
 if(wait)wearing=window.setTimeout(now,wait);else now()
}
export function dressing(h:Host,at:number,count:number){
 host=h;mount=came=Math.min(at,count-1);limit=count;open='';trial=undefined;worn=''
 render()
}
// The set arrives once the photograph is there and the shaders are ready.
export function furnish(next:StableSet|undefined){set=next;worn='';if(set){dress();set.look(current()?.part??'pair',true)}}
export function pressed(a:string){
 typed();typed=()=>{}
 const horse_=a.match(/^(?:mount|horse)(\d)$/),turn=a==='padnext'?1:a==='padprev'?3:0
 const [,verb,...rest]=horse_?['','horse',horse_[1]]:turn?['','tab',String((tab+turn)%4)]:a.split('-'),arg=rest.join('-')
 if(verb==='horse'){drop();mount=+arg;host.picked(mount)}
 else if(verb==='tab'){drop();tab=+arg;open='';set?.look('pair')}
 else if(verb==='open'){
  drop();const key=rest.join('');open=open===key?'':key
  set?.look(current()?.part??'pair')
 }
 else if(verb==='all'){
  drop();const t=turnouts[+arg];change('horses',mount,t.horse);change('riders',look().who,t.rider);store()
 }
 else if(verb==='buy')buy()
 else if(verb==='return')drop()
 else if(verb==='set'){
  const q=current()
  if(q)put(q,q.kind==='dye'?'#'+arg:arg)
 }
 dress();render()
 if(verb==='open'&&open){
  const now=ui.querySelector<HTMLElement>('.fit-row.on')
  now?.scrollIntoView({block:'nearest'})
  const words=ui.querySelector<HTMLInputElement>('#fit-text');if(words){words.focus();words.select()}
 }
}
// Gives back the horse that was standing there.
export function leave(){
 typed();typed=()=>{}
 const shown=set?mount:undefined
 if(trial){drop();dress()}
 clearTimeout(wearing);set=undefined
 return shown
}
