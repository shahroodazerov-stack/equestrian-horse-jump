// A past for every horse of an older save: valid, always the same, and in
// agreement with what the career says about its height and its age. With
// --print it shows the six horses of the game and what a market looks like.
import assert from 'node:assert/strict'
import {coats,type CoatId} from '../../content/coats'
import {stock} from '../../content/wardrobe'
import {dice} from '../../content/people'
import {six,stallions} from '../../content/yard/stallions'
import {coatOf,copies,exactCoat,read,sheetOf} from '../../web/yard/genes'
import {inbreeding,inBook,nameOf,parentsOf,sayLine,stallion,treeOf} from '../../web/yard/pedigree'
import {bookAt} from '../../web/yard/foal'
import {heightOf,jumpOf,levelOf} from '../../web/yard/growth'
import {lifeFor,sixth,type Before} from '../../web/yard/origin'
import {ageOf,moment,shyOf,sound,tempers,traitsOf,type Life} from '../../web/yard/life'
import * as K from '../../web/career'
import {checked,fresh} from '../../web/vault'

const print=process.argv.includes('--print'),ids=Object.keys(coats) as CoatId[],faces=['none','star','snip','both','stripe','blaze','bald'],legs=['none','coronet','pastern','sock','stocking'],now=moment(1,3)
const dressed=(h:K.Horse,coat=stock.horses[h.look]):Before=>({...h,coat:coat.coat,face:coat.face,legs:coat.legs})
function fits(h:Before,l:Life,at=now,seed=0){
 const {list,own}=bookAt(seed,Math.max(1,Math.floor(l.born/52)))
 const who=JSON.stringify(h)
 assert.ok(sound(l),'The save refuses '+who+' '+JSON.stringify(l))
 assert.equal(heightOf(l.cap),h.scope,'Ceiling and scope of '+who+' '+l.cap);assert.equal(heightOf(l.skill),Math.max(100,Math.min(h.grade,h.scope)),'Training and grade of '+who+' '+l.skill)
 assert.ok(l.skill.every((v,i)=>v<=l.cap[i]));assert.equal(ageOf(l,at),h.age);assert.equal(l.frame,h.look);assert.equal(l.stride>66?1:l.stride<34?2:0,h.look%3,'The ride keeps its stride')
 assert.equal(l.face,h.face);assert.deepEqual(l.legs,[...h.legs]);assert.equal(l.sex,h.sex)
 assert.equal(coatOf(l.genes,h.age),h.coat,'The coat of '+who+' '+l.genes);assert.ok(l.genes.length<=80&&read(l.genes)!.blood)
 assert.ok(inBook(l.sire,own)&&inBook(l.dam,own)&&(!l.sire===!l.dam));assert.ok(new Set([...l.likes]).size===3&&new Set(l.fears).size===3&&!l.likes.some(k=>l.fears.includes(k)))
 // The sire can be the father: he has a letter of every pair to give, and he
 // was grown up when the mare was covered.
 const s=list.find(q=>q.key===l.sire);if(s){s.genes.split(' ').forEach((p,i)=>assert.ok(p.includes(read(l.genes)!.pairs[i][0]),s.name+' cannot be the sire of '+l.genes));assert.ok(Math.floor(l.born/52)-s.born>=3,s.name+' was too young')}
 assert.ok(inbreeding(l.sire,l.dam,own)<=.1,'Close relatives: '+sayLine(l.sire,l.dam,own))
 const t=traitsOf({...l,skill:l.cap,trust:90},at);assert.ok(!Object.entries(t).every(([k,v])=>k==='temper'||v>=90))
}

// --- Any horse that an old save may hold ---------------------------------------------------------
{
 const r=dice('old saves'),pick=<T>(a:readonly T[])=>a[Math.floor(r()*a.length)],named:Record<string,number>={}
 for(let i=0;i<2500;i++){
  const age=4+Math.floor(r()*17),scope=100+5*Math.floor(r()*14),h:Before={id:2+i,look:i%6,age,scope,grade:Math.min(scope,100+5*Math.floor(r()*14)),sex:Math.floor(r()*3),coat:ids[i%23],face:pick(faces),legs:[pick(legs),pick(legs),pick(legs),pick(legs)]}
  const seed=i%40,l=lifeFor(h,seed,now);fits(h,l,now,seed)
  if(i%10===0){assert.deepEqual(lifeFor(h,seed,now),l,'The same every time');assert.equal(lifeFor({...h,age:h.age+1},seed,now+52).born,l.born,'And in a year')}
  named[nameOf(l.sire)||'lost']=(named[nameOf(l.sire)||'lost']??0)+1
 }
 assert.ok(Object.keys(named).length>25,'Many sires');assert.ok(Math.max(...Object.values(named).filter(n=>n!==named.lost))<2500*.12)
 // Two horses of one yard are not alike.
 const twins=[2,3,4,5,6,7].map(id=>lifeFor({id,look:0,age:8,scope:145,grade:130,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']},5,now));assert.equal(new Set(twins.map(l=>l.nature.join())).size,6);assert.equal(new Set(twins.map(l=>l.dam)).size,6)
}

// --- Late in a long career -----------------------------------------------------------------------
// Then the horses on the market come from stallions that did not exist when it
// began, and nobody is by a horse that died thirty years ago.
{
 const r=dice('late'),pick=<T>(a:readonly T[])=>a[Math.floor(r()*a.length)];let young=0,n=0
 for(const season of [8,16,30])for(let i=0;i<120;i++){
  const age=5+Math.floor(r()*6),scope=125+5*Math.floor(r()*8),h:Before={id:-1-i,look:i%6,age,scope,grade:Math.min(scope,110+5*Math.floor(r()*9)),sex:0,coat:pick(['bright','darkbay','chestnut','black','dapple','seal','palomino','piebald']),face:pick(faces),legs:[pick(legs),'none',pick(legs),'none']},at=moment(season,20),l=lifeFor(h,1,at)
  fits(h,l,at,1);if(season===30&&l.sire){n++;if(l.sire[0]==='y')young++}
 }
 assert.ok(young>n*.6,'Young sires in season thirty: '+young+' of '+n)
}

// --- Whole careers, as they are in the save -------------------------------------------------------
const market:string[]=[]
for(let seed=1;seed<=24;seed++){
 const c=K.found({name:'Ada Holm',team:'SWE',rider:0,look:seed%6,horse:seed%2?stock.horses[seed%6].name:'Pennywhistle',hard:1,seed:seed*977}),before=JSON.stringify(c)
 // Nothing of the save is changed by asking.
 const saved=checked({...fresh(),career:JSON.parse(before)}).career!,all=[...saved.state!.horses,...saved.state!.market]
 for(const h of all){const b=dressed(h),l=lifeFor(b,saved.state!.seed,moment(saved.season,saved.state!.week));fits(b,l,moment(saved.season,saved.state!.week),saved.state!.seed)
  if(seed<3&&h.id<0&&print)market.push('| '+[h.name,h.age,K.metres(h.grade),K.metres(h.scope),sayLine(l.sire,l.dam),tempers.map((_,i)=>l.nature[i]).join(' / '),l.cap.join(' '),read(l.genes)!.pairs.slice(0,6).join(' ')].join(' | ')+' |')}
 assert.equal(JSON.stringify(c),before)
 // The first horse is one of the six, whatever its owner calls it.
 const first=lifeFor(dressed(saved.state!.horses[0]),saved.state!.seed,moment(1,3));assert.deepEqual(first.nature,six[seed%6].nature);assert.equal(first.sire,six[seed%6].by)
}

// --- The six ---------------------------------------------------------------------------------------
const sheet:string[]=[]
assert.equal(six.length,6)
stock.horses.forEach((q,look)=>{
 assert.equal(six[look].name,q.name)
 const h=dressed(K.newHorse(0,look,1,{age:9})),l=lifeFor(h,3,now),t=traitsOf(l,now);fits(h,l,now,3)
 assert.equal(sixth(h),six[look]);assert.equal(nameOf(l.sire),stallion(six[look].by)!.name);assert.equal(nameOf(l.dam),six[look].dam);assert.equal(l.stride,six[look].stride)
 for(const k of [...l.likes,...l.fears])assert.ok(shyOf(l,now).some(z=>z[0]===k))
 // Another coat from the wardrobe does not change who it is.
 const dyed=lifeFor({...h,coat:'palomino'},3,now);assert.deepEqual(dyed.nature,l.nature);assert.equal(coatOf(dyed.genes,9),'palomino')
 const tree=treeOf(l.dam,{},3);assert.ok(tree.sire&&tree.dam)
 sheet.push('**'+q.name+'**, '+sayLine(l.sire,l.dam)+'. '+six[look].says+'  ','Ride at nine years: '+Object.entries(t).map(([k,v])=>k+' '+v).join(', ')+'. Laboratory: '+sheetOf(l.genes).slice(0,6).map(z=>z.result).join(', ')+'.','')
})
{
 const l=(i:number)=>traitsOf(lifeFor(dressed(K.newHorse(0,i,1,{age:9})),3,now),now)
 assert.ok(l(2).temper>l(0).temper+25&&l(3).temper<l(0).temper,'Sienna is hot, Selene is not');assert.ok(l(2).care>l(1).care+15,'Sienna minds a pole and Orion does not');assert.ok(l(5).courage>l(2).courage)
}
// Ceiling and height are one thing said twice.
for(let cm=100;cm<=165;cm+=5){const v=levelOf(cm);assert.equal(heightOf([v,0,v,0,v,0]),cm);assert.ok(Math.abs(jumpOf([v,0,v,0,v,0])-v)<1e-9)}
assert.ok(stallions.every(s=>parentsOf(s.key)[0]))
assert.ok(exactCoat(lifeFor(dressed(K.newHorse(0,3,1,{age:9})),3,now).genes,14)!=='dapple'&&copies(lifeFor(dressed(K.newHorse(0,3,1,{age:9})),3,now).genes,'G','n')<2,'Selene gets lighter with the years')
if(print)console.log(['## The six','',...sheet,'## A market','','Character: calm / bold / careful / friendly / quick. Ceilings: strength, stamina, suppleness, rideability, technique, courage.','','| Horse | Age | Ready for | Can reach | Papers | Character | Ceilings | Genes |','| --- | ---: | --- | --- | --- | --- | --- | --- |',...market].join('\n'))
console.log('2500 horses of older saves, 24 careers and the six checked')
