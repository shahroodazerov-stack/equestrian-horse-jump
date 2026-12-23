// Pedigrees, coverings, births and growing up, without a screen. With --print it
// writes the tables and ten foals as a story.
import assert from 'node:assert/strict'
import {dice,horseNames,pickOf} from '../../content/people'
import {coats} from '../../content/coats'
import {options} from '../../content/wardrobe'
import {ages,colts,empties,fillies,lessons,losses} from '../../content/yard/names'
import {books,elders,heredity,newcomer,six,stallions,type Stallion} from '../../content/yard/stallions'
import {coatOf,copies,exactCoat,read,write} from '../../web/yard/genes'
import {costOf,inbredOf,inbreeding,keyOf,nameOf,parentsOf,sayLine,shared,stallion,treeOf,type Register,type Tree} from '../../web/yard/pedigree'
import {birth,bookAt,chanceOf,clock,cover,covering,daysOf,indexOf,inSeason,lives,nightOf,outcome,papersOf,parentOf,portrait,riskOf,shown,sireIn,sireOf,waysOf,withBlood,type Born,type Parent} from '../../web/yard/foal'
import {ageAt,bodyAt,guessed,heightAt,heightOf,jumpOf,levelOf,matured,open,partOf,ripeAt,teach,within,worn} from '../../web/yard/growth'
import {lifeFor} from '../../web/yard/origin'
import {moment,seasonOf,sound,traitsOf,weekOf,type Life} from '../../web/yard/life'
import {ripe} from '../../web/career'

const print=process.argv.includes('--print'),say=(...s:string[])=>{if(print)console.log(s.join('\n'))},near=(a:number,b:number,by:number,why='')=>assert.ok(Math.abs(a-b)<=by,why+' '+a+' instead of '+b)
const mean=(v:number[])=>v.reduce((n,q)=>n+q,0)/v.length,wide=(v:number[])=>{const m=mean(v);return Math.sqrt(mean(v.map(q=>(q-m)**2)))},pct=(n:number,d=1)=>(n*100).toFixed(d)+' %'

// --- Wright's coefficient against the textbook ----------------------------------------
{
 const own:Register={},put=(k:string,s='',d='')=>{own[k]=[k,s,d]}
 for(const k of ['A','B','C','D','E','F','G','H'])put(k)
 put('ab1','A','B');put('ab2','A','B');put('ac','A','C');put('ad','A','D')
 put('cous1','ab1','C');put('cous2','ab2','D');put('dbl1','ab1','cd1');put('dbl2','ab2','cd2');put('cd1','C','D');put('cd2','C','D')
 put('sib1','ab1','ab2');put('sib2','ab1','ab2');put('second1','cous1','E');put('second2','cous2','F');put('grand','ab1','C')
 const cases:[string,string,string,number][]=[['Full brother and sister','ab1','ab2',.25],['Half brother and sister','ac','ad',.125],['Sire and daughter','A','ab1',.25],['Grandsire and granddaughter','A','grand',.125],['Uncle and niece','ab2','cous1',.125],
  ['First cousins','cous1','cous2',.0625],['Double first cousins','dbl1','dbl2',.125],['Second cousins','second1','second2',.015625],['Full siblings from full siblings','sib1','sib2',.375],['Strangers','A','B',0]]
 for(const [what,a,b,f] of cases)near(inbreeding(a,b,own),f,1e-12,what)
 // A horse that is inbred himself counts for more: half siblings by the son
 // of a brother and a sister, (1/2)^3 times one and a quarter.
 put('hs1','sib1','E');put('hs2','sib1','F');near(inbreeding('hs1','hs2',own),.125*1.25,1e-12,'Inbred ancestor')
 // An ancestor beyond the fifth generation is a stranger.
 let a='A',b='A';for(let i=0;i<4;i++){put('l'+i,a,'');put('r'+i,b,'');a='l'+i;b='r'+i}
 near(inbreeding(a,b,own),(1/2)**9,1e-12,'Five generations');put('l4',a,'');put('r4',b,'');near(inbreeding('l4','r4',own),0,1e-12,'Six generations')
 assert.deepEqual(shared('cous1','cous2',own).map(q=>[q.key,q.sire,q.dam]).sort(),[['A',[3],[3]],['B',[3],[3]]])
 say('## Inbreeding by the textbook','','| Mating | Wright | Computed | What the page says |','| --- | ---: | ---: | --- |',...cases.map(([w,x,y,f])=>'| '+w+' | '+pct(f,2)+' | '+pct(inbreeding(x,y,own),2)+' | '+costOf(inbreeding(x,y,own)).says+' |'),'')
 let was=costOf(0);for(let f=.01;f<.5;f+=.01){const c=costOf(f);assert.ok(c.strength>=was.strength&&c.courage>=was.courage&&c.fertile<=was.fertile&&c.fertile>0);was=c}
 assert.equal(costOf(.05).courage,0);assert.ok(costOf(.25).courage>=10)
}

// --- The stud book --------------------------------------------------------------------------
// Well-known horses of the sport and of its breeding. Nobody here may be taken
// for one of them.
const real=`Cornet Casall Chacco Kannan Baloubet Diamant Heartbreaker Contender Corrado Capitol Landgraf Quidam Stakkato Darco Nabab Voltaire Almé Calido Clinton Cardento Toulon Emerald Zirocco Mylord Untouchable Vigo Elvis Tobago Verdi Cumano Messenger Balou Quality Silvio Ugano Arko Chin Coriano Carthago Caletto Ramiro Gotthard Grannus Weltmeyer Donnerhall Rubinstein Jappeloup Milton Hickstead Totilas Valegro Gem Rahotep Explosion King Bond Dynamite Rochet Jeroen Big Ben Halla Meteor Deister Warwick Abdullah Touch Ratina Shutterfly Goldfever Flexible Authentic Sapphire Bertram Nino Tangelo Quickly Scendix Hermès Killer Tornesch Dominator Clooney Leone Bianca Romanov Lord Ladykiller Furioso Galoubet Narcos Laudanum Nimmerdor Lys Alme Argentinus Pilot Polydor Quick Star Papillon Concorde Indoctro Lux Mr Blue Burggraaf Northern Dancer Galileo Frankel Secretariat Sadler Verglas Adlerflug`.split(' ')
{
 const names=[...stallions.map(s=>s.name),...Object.values(elders).map(e=>e[0])],keys=[...stallions.map(s=>s.key),...Object.keys(elders)],used=new Set(horseNames)
 assert.equal(stallions.length,24);assert.equal(new Set(names).size,names.length);assert.equal(new Set(keys).size,keys.length);assert.equal(new Set(fillies).size,fillies.length)
 for(const n of [...names,...fillies]){assert.ok(!used.has(n),n+' is a horse of the world list');for(const w of n.split(' '))assert.ok(!real.includes(w)||w==='Blue',n+' sounds like a horse that exists')}
 const deep=(t?:Tree):number=>t?1+Math.min(deep(t.sire),deep(t.dam)):0
 for(const s of stallions){
  const g=read(s.genes+' '+s.shades)!;assert.ok(g,s.name);assert.ok(books[s.book]&&s.known&&s.fault&&s.fee>=600);assert.ok(elders[s.by],s.name);assert.ok([...s.can,...s.nature].every(v=>v>0&&v<=95)&&s.can.some(v=>v<80),s.name+' is good at everything')
  assert.equal(s.stride>66?1:s.stride<34?2:0,s.frame%3,s.name+': stride and shape');assert.ok(lives(s.genes+' '+s.shades));for(const k of Object.keys(s.gives))assert.ok(heredity.some(q=>q.key===k))
  assert.ok(inbredOf(s.key)<=.0625+1e-9,s.name+' '+inbredOf(s.key));if(books[s.book].kind==='warmblood')assert.ok(deep(treeOf(s.key))>=3,s.name+' has short papers')
  // A carrier says so in the book.
  assert.equal(/WFFS/.test(s.fault+s.known),copies(s.genes+' '+s.shades,'P','P')===1);assert.equal(/frame gene/.test(s.fault),copies(s.genes+' '+s.shades,'O','O')===1)
 }
 for(const e of Object.values(elders)){assert.ok(books[e[1]]);for(const k of e.slice(2))assert.ok(!k||elders[k],e[0]+' by '+k)}
 for(const s of stallions)for(const k of s.out)assert.ok(!k||elders[k],s.name)
 assert.ok(new Set(stallions.map(s=>exactCoat(s.genes+' '+s.shades,s.age))).size>=12,'Many colours in the book')
 assert.equal(sayLine('tarn','~Seerose:kest:hart'),'by Tarnwater out of Seerose, by Kestermond');assert.equal(sayLine('',''),'papers lost')
 for(const q of heredity.slice(0,11)){assert.ok(newcomer.known[q.key]&&newcomer.fault[q.key])}
}

// --- Mares to begin with -----------------------------------------------------------------------
const from=(i:number,scope=145,look=i%6,coat='darkbay'):Life=>lifeFor({id:100+i,look,age:7,scope,grade:115,sex:0,coat,face:'none',legs:['none','none','none','none']},11,moment(1,10))
const dams=Array.from({length:60},(_,i)=>from(i,[135,140,145,150][i%4])),damOf=(i:number,at=moment(1,16))=>parentOf(dams[i%60],keyOf(100+i%60),at)
const own:Register=Object.fromEntries(dams.map((d,i)=>[keyOf(100+i),['Mare '+i,d.sire,d.dam] as [string,string,string]]))

// --- Covering ---------------------------------------------------------------------------------
{
 const s=sireOf(stallion('wilg')!),at=moment(1,18),young={...damOf(0),age:5},p=(age:number,week=18,way:'natural'|'chilled'|'frozen'='natural')=>chanceOf({...s,fertile:1},{...young,age},moment(1,week),way,own)
 near(p(5),.466,.05,'Young mares');near(p(14),.31,.05,'Mares over twelve');assert.ok(p(4)>p(10)&&p(10)>p(14)&&p(14)>p(18)&&p(18)>p(22));assert.ok(p(7,18)>p(7,29)&&p(7,18)>p(7,8));assert.ok(p(7,18,'chilled')<p(7)&&p(7,18,'frozen')<p(7)*.5)
 assert.ok(!inSeason(moment(1,45))&&inSeason(moment(1,covering[0])));assert.equal(p(7,45),0)
 // Three tries in a season give nine mares in ten a foal under good hands.
 near(1-(1-p(6))**3,.84,.05,'Foals in a season')
 const ends={empty:0,lost:0,foal:0},n=4000;for(let i=0;i<n;i++)ends[outcome(cover(s,at,i),{...young,age:6},own).news]++
 near(ends.foal/n,p(6),.025,'As told');near(ends.lost/(ends.lost+ends.foal),.21,.03,'Lost after the scan')
 // Days, sex and hour.
 const days:number[]=[],hour:number[]=[],stood:[number[],number[]]=[[],[]],drank:number[]=[];let colts=0
 for(let i=0;i<4000;i++){const week=covering[0]+3+i%16,c=cover(s,moment(1,week),i*7+1),b=birth(c,damOf(i),own),d=daysOf(c,damOf(i));days.push(d);colts+=Number(b.life.sex===2);hour.push(b.night.hour);stood[b.life.sex===2?1:0].push(b.night.stood);drank.push(b.night.drank);assert.ok(b.night.drank>b.night.stood);const w=weekOf(b.life.born);assert.ok(w>=3&&w<=32&&seasonOf(b.life.born)===2,'Born in spring or summer, not in week '+w)}
 near(mean(days),338.5,1.5,'Days');near(wide(days),8.9,1,'Spread of days');assert.ok(Math.min(...days)>=313&&Math.max(...days)<=370);near(colts/4000,.5,.03,'Colts')
 near(hour.filter(h=>h>=19||h<6).length/4000,.78,.05,'At night');near(mean([...stood[0],...stood[1]]),49,3,'Minutes to stand');near(mean(stood[1])-mean(stood[0]),13,3,'Colts take longer');near(mean(drank),94,6,'Minutes to drink')
 say('## Coverings and births','','| Measured in | Published | Here |','| --- | ---: | ---: |','| Foal from one covering, mare of five | 46.6 % | '+pct(p(5))+' |','| Foal from one covering, mare of fourteen | 30.6 % | '+pct(p(14))+' |','| Lost after the first scan | 21 % | '+pct(ends.lost/(ends.lost+ends.foal))+' |','| Days, mean and spread | 338.5 ± 8.9 | '+mean(days).toFixed(1)+' ± '+wide(days).toFixed(1)+' |','| Born between seven and six at night | 78 % | '+pct(hour.filter(h=>h>=19||h<6).length/4000)+' |','| Minutes until it stood | 49 | '+mean([...stood[0],...stood[1]]).toFixed(0)+' |','| Minutes until it drank | 94 | '+mean(drank).toFixed(0)+' |','')
}
assert.equal(clock(2,10),'ten past two');assert.equal(clock(23,58),'midnight');assert.equal(clock(11,45),'a quarter to twelve');assert.equal(clock(0,31),'half past twelve')

// --- WFFS and frame ------------------------------------------------------------------------------
{
 const with_=(l:Life,locus:number,v:string):Life=>{const g=read(l.genes)!;return {...l,genes:write({...g,pairs:g.pairs.map((p,i)=>i===locus?v:p)})}}
 const s=sireOf(stallion('troll')!),risky=parentOf(with_(dams[1],9,'nP'),keyOf(101),moment(1,16)),clean=parentOf(with_(dams[1],9,'nn'),keyOf(101),moment(1,16)),f=sireOf(stallion('rook')!),framed=parentOf(with_(with_(dams[2],9,'nn'),8,'On'),keyOf(102),moment(1,16))
 assert.equal(riskOf(s,risky,own).wffs,.25);assert.equal(riskOf(s,clean,own).wffs,0);assert.equal(riskOf(f,framed,own).frame,.25)
 let wffs=0,frame=0,carried=0,born=0;const n=6000
 for(let i=0;i<n;i++){
  const o=outcome(cover(s,moment(1,18),i),risky,own),c=outcome(cover(s,moment(1,18),i),clean,own),q=outcome(cover(f,moment(1,18),i),framed,own)
  // Whoever has tested and stayed away from the risk is never surprised by it.
  assert.ok(c.why!=='wffs'&&c.why!=='frame')
  if(o.why==='wffs')wffs++;if(q.why==='frame')frame++
  if(o.news==='foal'){born++;const b=birth(cover(s,moment(1,18),i),risky,own);assert.ok(lives(b.life.genes),'No foal is born to die');carried+=Number(copies(b.life.genes,'P','P')===1)}
 }
 near(wffs/(wffs+born),.25,.025,'Two carriers lose a quarter');near(carried/born,2/3,.03,'Two of three living foals carry it');assert.ok(frame>0)
 for(const t of [...Object.values(losses),...empties])assert.ok(t.includes('{dam}')&&!/blood|dead|died|dying/.test(t))
 say('## Fragile foal syndrome','','Two carriers, '+n+' coverings: '+pct(wffs/(wffs+born))+' of the pregnancies that would have gone to term end early (25 % expected), and '+pct(carried/born)+' of the living foals carry it (66.7 % expected). With one tested clear parent: none.','')
}

// --- What foals become -------------------------------------------------------------------------
const breed=(s:Stallion|string,i:number,seed:number,at=moment(1,16)):Born=>birth(cover(sireOf(typeof s==='string'?stallion(s)!:s),at,seed),damOf(i),own)
{
 const all:Born[]=[];for(let i=0;i<6000;i++)all.push(breed(stallions[i%24],i,i*13+5))
 const face=new Set<string>(options.face.map(o=>o.id)),leg=new Set<string>(options.leg.map(o=>o.id))
 let best=0,both=0,big=0
 for(const {life:l} of all){
  assert.ok(sound(l),'A foal that the save refuses: '+JSON.stringify(l));assert.ok(face.has(l.face)&&l.legs.every(q=>leg.has(q)));assert.equal(l.frame%3,l.stride>66?1:l.stride<34?2:0);assert.ok(coatOf(l.genes,0) in coats&&coatOf(l.genes,9) in coats)
  const t=traitsOf({...l,skill:l.cap,trust:100},moment(9,1));best=Math.max(best,Math.min(t.power,t.scope,t.care,t.courage,100-t.temper,t.stamina));assert.ok(!l.cap.every(v=>v>=90))
  both+=Number(l.nature[1]>=75&&l.nature[2]>=75);big+=Number(heightOf(l.cap)>=160)
 }
 assert.ok(best<88,'A horse that has everything: '+best);assert.ok(both/6000<.02&&both>0,'Bold and careful at once: '+both/6000)
 assert.equal(JSON.stringify(breed('wilg',3,99)),JSON.stringify(breed('wilg',3,99)),'The same foal every time')
 // Regression: extreme parents have less extreme foals, on the side of the parents.
 const jump=(k:string,n=400)=>mean(Array.from({length:n},(_,i)=>jumpOf(breed(k,i,i*3+1).life.cap)))
 const tarn=jump('tarn'),ledger=jump('ledger'),gris=jump('gris'),wilg=jump('wilg'),is=(k:string)=>jumpOf(stallion(k)!.can)
 assert.ok(tarn>ledger+3&&tarn<is('tarn')-5,'Foals of the best jumper: '+tarn);assert.ok(is('gris')>is('wilg')&&gris<wilg,'He kept what he had')
 const care=(k:string)=>mean(Array.from({length:400},(_,i)=>breed(k,i,i).life.nature[2]));assert.ok(care('troll')>care('wester')+10)
 const rows=[...stallions].map(s=>{const f=Array.from({length:200},(_,i)=>breed(s,i,i*17+3).life);return '| '+s.name+' | '+(heightOf(s.can)/100).toFixed(2)+' | '+(mean(f.map(l=>heightOf(l.cap)))/100).toFixed(2)+' ± '+(wide(f.map(l=>heightOf(l.cap)))/100).toFixed(2)+' | '+[1,2,0].map(k=>mean(f.map(l=>l.nature[k])).toFixed(0)).join(' | ')+' | '+mean(f.map(l=>l.size)).toFixed(0)+' |'})
 say('## Two hundred foals of each stallion','','Out of sixty mares for 1.35 m to 1.50 m. Bold, careful and calm as means, 50 is ordinary.','','| Stallion | He could | His foals can, m | Bold | Careful | Calm | cm |','| --- | ---: | ---: | ---: | ---: | ---: | ---: |',...rows,'',
  'Of 6,000 foals by all 24: '+pct(big/6000)+' for 1.60 m or more, '+pct(both/6000,2)+' both bold and careful at 75 or more. The most complete one has '+best+' of its weakest trait when fully trained.','')
}

// --- The book in later seasons ------------------------------------------------------------------------
{
 // No young stallion shares his name with a horse that one meets elsewhere.
 const names=Object.values(colts).flat(),taken=new Set([...horseNames,...stallions.map(s=>s.name),...Object.values(elders).map(e=>e[0]),...fillies]);assert.equal(new Set(names).size,names.length);for(const n of names)assert.ok(!taken.has(n),n)
 for(const seed of [4,5,6]){
  const {list,own}=bookAt(seed,30),young=list.filter(s=>s.key[0]==='y'),houses=new Map<string,number>();for(const s of young)houses.set(s.book,(houses.get(s.book)??0)+1)
  assert.ok(list.length>=20&&houses.size===6&&Math.max(...houses.values())<young.length*.4,'Every book has its turn: '+[...houses]);assert.equal(new Set(young.flatMap(s=>[s.known,s.fault])).size,young.length*2,'No sentence twice')
  for(const s of young){assert.ok(inbredOf(s.key,own)<=.0626,s.name+' is inbred');assert.ok(![...s.can,...s.nature].every(v=>v>=85));assert.ok(nameOf(s.by,own)&&s.fee>=600)}
 }
}

// --- Bred at home --------------------------------------------------------------------------------------
// Sires and dams of the yard itself, over many generations and near relatives
// among them. Every foal has to fit into the save, with names in its papers.
{
 const r=dice('home'),pick=<T>(a:readonly T[])=>a[Math.floor(r()*a.length)],reg:Register={},yard:{l:Life,k:string}[]=[]
 for(let i=0;i<10;i++){const l=from(300+i,145,i%6,pick(['black','palomino','dapple','cremello','piebald','dun','blueroan']));yard.push({l:{...l,sex:i%2?2:0},k:keyOf(i)});reg[keyOf(i)]=['Horse '+i,l.sire,l.dam]}
 for(let i=0;i<400;i++){
  const m=pick(yard.filter(q=>q.l.sex===0)),s=pick(yard.filter(q=>q.l.sex===2)),at=moment(4+Math.floor(i/20),8+i%22),dam=parentOf(m.l,m.k,at),c=JSON.parse(JSON.stringify(cover(parentOf(s.l,s.k,at),at,i*31+7))) as ReturnType<typeof cover>
  const b=birth(c,dam,reg),k=keyOf(100+i),saved=JSON.parse(JSON.stringify(b.life));if(!lives(b.life.genes))continue
  assert.ok(sound(saved),'The save refuses '+JSON.stringify(saved));assert.deepEqual(saved,b.life);reg[k]=['Foal '+i,b.life.sire,b.life.dam]
  assert.ok(nameOf(b.life.sire,reg)&&nameOf(b.life.dam,reg));for(const q of portrait(b,reg,[shown(s.l),shown(m.l)]))assert.ok(!/undefined|NaN|\{|\}/.test(q),q)
  if(yard.length<40)yard.push({l:b.life,k});else yard[10+Math.floor(r()*30)]={l:b.life,k}
 }
}

// --- Growing up --------------------------------------------------------------------------------------
{
 for(let a=5;a<26;a++)assert.equal(ripeAt(a),ripe(a),'As old as in the career: '+a)
 for(const [w,v] of [[26,.82],[52,.89],[104,.95],[156,.99],[208,1]])near(partOf('height',w),v,1e-9);near(partOf('height',0),.63,.01)
 let was=0;for(let w=0;w<300;w++){const h=partOf('height',w);assert.ok(h>=was);was=h;near((partOf('leg',w)+partOf('depth',w))/2,h,.02,'Half leg and half chest in week '+w)}
 const b=breed('wilg',4,7).life,day=(y:number)=>b.born+y*52;assert.ok(partOf('leg',0)>partOf('trunk',0)*1.6,'All leg');near(heightAt(b,day(5)),b.size,0);near(guessed(heightAt(b,day(1)),52),b.size,1);assert.ok(Math.abs(bodyAt(b,day(0)).withers-b.size*.63)<1)
 let tops=0;for(let y=0;y<24;y++){const c=within(b,moment(seasonOf(b.born)+y,20));assert.ok(c.every((v,i)=>v>=0&&v<=b.cap[i]));if(y>=5&&y<=11)assert.ok(heightOf(c)<=Math.max(ripe(y),100)+5);if(y===11){tops=jumpOf(c);near(tops,jumpOf(b.cap),1)}}
 assert.ok(jumpOf(within(b,moment(seasonOf(b.born)+18,20)))<tops-5&&worn(b,day(12))===0&&worn(b,day(25))>.5)
 assert.deepEqual([...new Set(Array.from({length:22*4},(_,i)=>ageAt(b,b.born+i*13).id))],ages.map(a=>a.id).filter(a=>a!=='weanling'||true))
 // No birthday before the best years takes anything away, and lessons never do.
 {let low=[0,0,0,0,0,0],grown=b;for(let y=0;y<=10;y++){const at=moment(seasonOf(b.born)+y,30),c=within(b,at);assert.ok(c.every((v,i)=>v>=low[i]),'Ceilings at '+y+': '+low+' '+c);low=c;const next=matured(grown,at);assert.ok(next.skill.every((v,i)=>v>=grown.skill[i]&&v<=Math.max(c[i],grown.skill[i])),'Growing at '+y);grown=next}{const old=from(1);assert.equal(matured(old,moment(3,20)),old)};assert.ok(jumpOf(grown.skill)<levelOf(110),'Growing alone makes no jumper')}
 // A youngster that is given time grows calmer and trusts. Forced, it does not.
 const raise=(kind:number,weeks=260)=>{let l=b;for(let w=0;w<weeks;w++){l=matured(l,l.born+w);for(const q of open(l,l.born+w).slice(0,1)){const was=l.skill;l=teach(l,q.id,kind,l.born+w).life;assert.ok(l.skill.every((v,i)=>v>=was[i]))}}return l},kind=raise(1),rough=raise(0)
 assert.ok(kind.trust>b.trust+25&&rough.trust<b.trust,'Trust '+[b.trust,kind.trust,rough.trust]);assert.ok(kind.drift[0]>4&&rough.drift[0]<0&&kind.drift.every(d=>Math.abs(d)<=20));assert.ok(sound(kind)&&sound(rough))
 // A foal that nobody touched for three years is ridden all the same, a little later.
 {let l=b,backed=0;for(let w=156;w<260;w+=2)for(const q of open(l,l.born+w).slice(0,1)){l=teach(l,q.id,.8,l.born+w).life;if(q.id==='back')backed=w}assert.ok(backed>160&&backed<208,'Backed in week '+backed)}
 assert.equal(open(from(1),moment(3,20)).length,0,'A bought horse knows all this')
 assert.ok(open(kind,b.born+300).length===0,'Everything learned');assert.ok(!open(b,b.born).some(q=>q.id==='back'));for(const q of lessons)for(const a of q.after??[])assert.ok(lessons.some(z=>z.id===a))
 say('## From foal to horse','','| Age | Height, cm | Leg | Chest | Trunk | Weight | May jump | With lessons only | Stage |','| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',...[[0,'birth'],[13,'3 months'],[26,'6 months'],[52,'1 year'],[104,'2 years'],[156,'3 years'],[208,'4 years'],[260,'5 years'],[572,'11 years'],[936,'18 years']].map(([w,n])=>{const at=b.born+Number(w),f=bodyAt(b,at),y=seasonOf(at)-seasonOf(b.born);return '| '+n+' | '+heightAt(b,at)+' | '+f.leg.toFixed(2)+' | '+f.depth.toFixed(2)+' | '+f.trunk.toFixed(2)+' | '+f.weight.toFixed(2)+' | '+(y<5?'not yet':(Math.min(heightOf(within(b,at)),heightOf(b.cap))/100).toFixed(2)+' m')+' | '+(y<3?'':(Math.round(125+(jumpOf(raise(1,Number(w)+1).skill)-50)/1.1)/100).toFixed(2)+' m')+' | '+ageAt(b,at).name+' |'}),'')
}

// --- Ten generations -------------------------------------------------------------------------------------
type Mare={life:Life,key:string}
const weights:[string,number][]=[['strength',.26],['supple',.08],['technique',.17],['courage',.12],['rideable',.08],['stamina',.08],['careful',.17],['bold',.10]],capOf:Record<string,number>={strength:0,stamina:1,supple:2,rideable:3,technique:4,courage:5}
const seedOf=(a:number,b:number,c:number)=>a*1e6+b*1e3+c
const worthOf=(l:Pick<Life,'cap'|'nature'>)=>jumpOf(l.cap)*.45+l.cap[5]*.12+l.cap[3]*.08+l.cap[1]*.08+l.nature[2]*.17+l.nature[1]*.10
function decade(way:'careful'|'greedy'|'random',run:number){
 // Every yard lives in a career of its own, so no young stallion decides the table.
 const career=3+run,reg:Register={},r=dice('breeder',way,run),rows:{jump:number,best:number,whole:number,care:number,heart:number,f:number,sires:number,coats:number,top:number}[]=[]
 let herd:Mare[]=[0,1,2,3].map(i=>{const l=from(run*7+i*11,[140,145,145,150][i],(run+i)%6,['darkbay','chestnut','black','bright'][i]),key='m'+i;reg[key]=['Mare',l.sire,l.dam];return {life:l,key}})
 for(let g=1;g<=10;g++){
  const season=1+(g-1)*4,book=bookAt(career,season),papers=papersOf(career,season,reg),at=moment(season,16),warm=book.list.filter(s=>books[s.book].kind==='warmblood'&&waysOf(s,season).includes('natural')&&season-s.born>=4),foals:(Born&{key:string})[]=[],used=new Set<string>(),worths=new Map(way==='careful'?warm.map(s=>[s.key,indexOf(sireIn(career,s),season-s.born).value]):[])
  herd.forEach((m,i)=>{
   const dam=parentOf(m.life,m.key,at)
   for(let k=0;k<3;k++){
    // The careful one reads what the book shows, looks for what the mare lacks
    // and leaves near relatives alone. The greedy one looks at the fee.
    let s=pickOf(r,warm)
    if(way==='greedy')s=[...warm].sort((a,b)=>b.fee-a.fee)[0]
    if(way==='careful'){
     const own=(q:typeof s)=>{const v=worths.get(q.key)!;let n=0;for(const [k,w] of weights)n+=w*(v[k]-100)*(m.life.cap[capOf[k]]??50)**-1*50;return n},mark=(q:typeof s)=>own(q)-Math.max(0,inbreeding(q.key,m.key,papers)-.04)*300-(used.has(q.key)?2:0)-(copies(q.genes+' '+q.shades,'P','P')&&copies(m.life.genes,'P','P')?90:0)
     s=warm.map(q=>[q,mark(q)] as const).sort((a,b)=>b[1]-a[1])[0][0]
    }
    used.add(s.key)
    let b=birth(cover(sireIn(career,s),at,seedOf(run+1,g,i*8+k)),dam,papers);if(!lives(b.life.genes))continue
    const key='g'+g+'n'+i+k;reg[key]=['Foal',b.life.sire,b.life.dam];foals.push({...b,key})
   }
  })
  // Half of the foals are fillies in life. Here each may be kept, so that ten
  // generations fit into one test.
  const kept=way==='random'?[...foals].sort(()=>r()-.5):[...foals].sort((a,b)=>worthOf(b.life)-worthOf(a.life))
  rows.push({jump:mean(foals.map(b=>heightOf(b.life.cap))),best:Math.max(...foals.map(b=>heightOf(b.life.cap))),whole:mean(foals.map(b=>worthOf(b.life))),care:mean(foals.map(b=>b.life.nature[2])),heart:mean(foals.map(b=>b.life.cap[5])),f:mean(foals.map(b=>b.f)),sires:used.size,coats:new Set(foals.map(b=>exactCoat(b.life.genes,8))).size,top:Math.max(...foals.map(b=>{const t=traitsOf({...b.life,skill:b.life.cap,trust:90},moment(season+9,1));return Math.min(t.power,t.scope,t.care,t.courage,t.stamina)}))})
  herd=kept.slice(0,4).map(b=>({life:b.life,key:b.key}))
 }
 return rows
}
{
 const runs=16,ways=['careful','greedy','random'] as const,all=Object.fromEntries(ways.map(w=>[w,Array.from({length:runs},(_,i)=>decade(w,i))])) as Record<(typeof ways)[number],ReturnType<typeof decade>[]>,at=(w:(typeof ways)[number],g:number,k:keyof ReturnType<typeof decade>[number])=>mean(all[w].map(q=>q[g][k]))
 say('## Ten generations, twelve foals each','','Means of '+runs+' yards that start with four mares for 1.40 m to 1.50 m. A generation is four seasons, and each season one young stallion comes into the book.','','| Breeder | Generation | Foals can, m | Best foal, m | All round | Careful | Courage | Inbreeding | Sires | Coats |','| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
 for(const w of ways)for(const g of [0,2,4,6,9])say('| '+[w,g+1,(at(w,g,'jump')/100).toFixed(2),(at(w,g,'best')/100).toFixed(2),at(w,g,'whole').toFixed(1),at(w,g,'care').toFixed(0),at(w,g,'heart').toFixed(0),pct(at(w,g,'f')),at(w,g,'sires').toFixed(1),at(w,g,'coats').toFixed(1)].join(' | ')+' |')
 say('')
 // The yards differ a good deal, so the lead is judged by its own spread: four
 // standard errors, which chance gives once in some ten thousand tests.
 const lead=(w:'greedy'|'random')=>{const d=all.careful.map((q,i)=>q[9].whole-all[w][i][9].whole),m=mean(d);return [m,Math.sqrt(mean(d.map(v=>(v-m)**2))/(runs-1))]},[overGreedy,greedyError]=lead('greedy'),[overRandom,randomError]=lead('random')
 say('After ten generations the careful breeder leads the greedy one by '+overGreedy.toFixed(1)+' ± '+greedyError.toFixed(1)+' points all round and the random one by '+overRandom.toFixed(1)+' ± '+randomError.toFixed(1)+' (standard error).','')
 assert.ok(at('careful',9,'whole')>at('careful',0,'whole')+4,'Careful breeding is seen');assert.ok(at('careful',4,'whole')-at('careful',0,'whole')<12,'and takes time')
 assert.ok(overGreedy>4*greedyError&&overRandom>4*randomError,'Careful beats greedy and random '+[overGreedy,greedyError,overRandom,randomError]);assert.ok(at('greedy',9,'f')>at('careful',9,'f')*2);assert.ok(at('careful',9,'f')<.07)
 assert.ok(Math.max(...ways.flatMap(w=>all[w].flatMap(q=>q.map(v=>v.top))))<92,'Nobody breeds perfect horses')
}

// --- Ten foals ------------------------------------------------------------------------------------------------
{
 // The three mares of the game, and three that somebody else brought.
 const guests:[string,string,string,[string,string,string,string]][]=[['Lapwing','liver','blaze',['stocking','sock','stocking','none']],['Saffron','skewbald','star',['stocking','stocking','stocking','stocking']],['Nightjar','black','none',['none','none','coronet','none']]]
 const mares:[string,Life][]=[...[0,2,3].map(i=>[six[i].name,lifeFor({id:0,look:i,age:9,scope:155,grade:140,sex:0,coat:['darkbay','','chestnut','dapple'][i],face:['star','','stripe','none'][i],legs:['sock','none','none','none']},21,moment(1,10))] as [string,Life]),
  ...guests.map(([n,coat,face,legs],i)=>[n,lifeFor({id:40+i,look:[1,4,5][i],age:8,scope:145+5*i,grade:130,sex:0,coat,face,legs},21,moment(1,10))] as [string,Life])],reg:Register=Object.fromEntries(mares.map(([n,l],i)=>[keyOf(i),[n,l.sire,l.dam]]))
 const pairs:[number,string,number][]=[[0,'brume',4],[3,'silen',12],[2,'troll',3],[0,'mist',8],[4,'tarn',15],[1,'havn',6],[2,'wester',21],[5,'kobold',9],[4,'ouro',2],[5,'lisf',18]],told=new Set<string>()
 say('## Ten foals','')
 for(const [m,s,seed] of pairs){
  const [,l]=mares[m],dam=parentOf(l,keyOf(m),moment(2,14)),st=stallion(s)!;let b=birth(cover(sireOf(st),moment(2,10+seed%14),seed*7919),dam,reg)
  const lines=portrait(b,reg,[[...st.can,...st.nature,st.stride,st.size-100],shown(l)]);assert.ok(lines.length>=4&&lines.length<=5)
  for(const q of lines){assert.ok(!/undefined|NaN|\{|\}/.test(q),q);assert.ok(!/[–—]/.test(q));told.add(q)}
  say(...lines.map((q,i)=>i?q+'  ':'**'+q+'**  '),'')
 }
 assert.ok(told.size>=45,'No two foals are told alike')
 const words:Record<string,number>={};for(let i=0;i<400;i++){const b=breed(stallions[i%24],i,i*31+2),q=portrait(b,own)[2];words[q]=(words[q]??0)+1}
 assert.ok(Object.keys(words).length>100,'Too few things to say: '+Object.keys(words).length)
}
console.log(stallions.length+' stallions, '+Object.keys(elders).length+' ancestors, coverings, births, growth and three breeders checked')
