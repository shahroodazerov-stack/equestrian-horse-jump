// The stud book and the field: what is printed is what could be known, what is
// promised comes about as often as it says, relatives are named before anything
// is paid, and none of the three ways to teach is right for all.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {asked,comes,does,qualities,rests,share,steps,warns} from '../../content/yard/studbook'
import {manners,went} from '../../content/yard/meadow'
import {stallions} from '../../content/yard/stallions'
import {existsSync} from 'node:fs'
import {birth,cover,parentOf,sireIn} from '../../web/yard/foal'
import {heightOf} from '../../web/yard/growth'
import {moment,type Life} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {folk,marks,suits} from '../../web/yard/meadow'
import {keyOf} from '../../web/yard/pedigree'
import {keep,lifeOf} from '../../web/yard/record'
import {buyYoung,coverMare,dueOf,lesson,lessonsFor,now,papers,pasture,shelfOf} from '../../web/yard/shelf'
import {expect,gives,kin,lacks,leaves,level,mares,proof} from '../../web/yard/studbook'

const print=process.argv.includes('--print'),mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
const found=(seed:number,look=seed%6)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look,horse:'Paperboat',hard:1,seed},90000);c.state!.week=14;c.state!.horses[0].sex=0;return c}
// --- What is printed ----------------------------------------------------------------------------
for(const k of asked){assert.ok(qualities[k]().length>2)}
assert.equal(new Set(asked.map(k=>qualities[k]())).size,asked.length)
assert.ok(does.length===5&&new Set(does.map(f=>f())).size===5&&rests.length===4&&share(.5)==='1 in 2'&&share(.99)==='always');for(const s of stallions)assert.ok(existsSync(`public/stable/stud-${s.key}.webp`),'No photograph of '+s.name)
for(const f of [comes.range(120,140),comes.range(130,130),comes.high(1),comes.high(7),comes.none(),warns.untested('A'),steps.scan('May')])assert.ok(!/undefined|NaN/.test(f))
// --- In which order they stand ----------------------------------------------------------------------
for(const seed of [3,8,14,21]){
 const c=found(seed),h=c.state!.horses[0],m=mares(c)[0];assert.equal(m.id,h.id);const list=leaves(c,h.id),less=lacks(m.life).lacks;assert.ok(list.length>=20&&less.length>0)
 const has=(l:(typeof list)[number])=>mean(less.map(k=>l.g.by[k]));assert.ok(mean(list.slice(0,5).map(has))>mean(list.slice(-5).map(has))+.4,'The first pages give her what she lacks')
 assert.ok(leaves(c,h.id,'fee').every((l,i,v)=>!i||v[i-1].s.fee<=l.s.fee));if(print)console.log(seed,'lacks',less.join(', '),'first',list.slice(0,3).map(l=>l.s.name).join(', '))
 for(const l of list){assert.ok([0,1,2,3].includes(proof(l.g.sure))&&asked.every(k=>level(l.g.by[k])<5));assert.deepEqual(gives(c,l.s,'index' in l.o?l.o.index:undefined),l.g)}
}
// --- Relatives are named before anything is paid ------------------------------------------------------
{const c=found(5),y=c.state!,h=y.horses[0],l=structuredClone(lifeOf(y,h,now(c)));l.sire='tarn';keep(y,h,l,now(c));const cash=c.cash,own=leaves(c,h.id).find(q=>q.s.key==='tarn')!;assert.ok(own.o.risk.f>=.25,'Father and daughter: '+own.o.risk.f);assert.equal(kin(c,h.id,own.s)[0].name,'Tarnwater');assert.equal(c.cash,cash);assert.ok(leaves(c,h.id).at(-1)!.s.key==='tarn'||leaves(c,h.id).slice(-4).some(q=>q.s.key==='tarn'),'and he stands at the end')
 assert.equal(coverMare(c,h.id,'kest'),'stud');assert.equal(coverMare(c,h.id,'gris'),'');assert.ok(dueOf(y,h.id));assert.equal(folk(c)[0].group,'due')}
// --- What may come out does come out ---------------------------------------------------------------------
{let inside=0,n=0;const wide:Record<number,number[]>={}
 for(const seed of [2,6,11,17,25]){const c=found(seed),h=c.state!.horses[0],l=lifeOf(c.state!,h,now(c));for(const leaf of leaves(c,h.id).filter((_,i)=>i%4===0)){const e=expect(c,h.id,leaf);assert.ok(e.low<=e.high&&e.beyond>=0&&e.beyond<=1);(wide[proof(leaf.g.sure)]??=[]).push(e.high-e.low)
  for(let i=0;i<40;i++){const v=heightOf(birth(cover(sireIn(c.state!.seed,leaf.s.stallion!),moment(1,14),seed*1000+i*7919),parentOf(l,keyOf(h.id)),papers(c.state!,1)).life.cap);n++;if(v>=e.low&&v<=e.high)inside++}}}
 if(print)console.log('Of',n,'foals',Math.round(100*inside/n),'per cent ended where the page said seven in ten would. Width in cm by proof',JSON.stringify(Object.fromEntries(Object.entries(wide).map(([k,v])=>[k,mean(v).toFixed(1)]))))
 assert.ok(inside/n>.62&&inside/n<.8,'Seven in ten: '+inside/n)}
// --- Three ways to teach, here for something that goes on the skin. Which way is right
// has depended on the lesson as well since slice 6, tests/yard/waiting.test.ts looks at all of them ------------------------------------------------------------------------------------
{const count:Record<string,number>={},results={first:[0,0,0],last:[0,0,0]};const lives=Array.from({length:240},(_,i)=>lifeFor({id:i,look:i%6,age:3,scope:140,grade:100,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']},9+i,moment(2,10)))
 for(const l of lives){const s=suits(l),order=(Object.keys(manners) as (keyof typeof manners)[]).sort((a,b)=>s[b]-s[a]);count[order[0]]=(count[order[0]]??0)+1;assert.ok(s[order[0]]>=.9)}
 if(print)console.log('The right way, of 240:',count);assert.ok(Object.values(count).length===3&&Object.values(count).every(n=>n>25),JSON.stringify(count))
 const c=found(4);let n=0;while(pasture(c).length&&n++<6)assert.equal(buyYoung(c,0),'');const at=now(c),young=shelfOf(c.state!).young;assert.ok(young.length>=3)
 for(const q of young){const k=lessonsFor(q,at)[0];if(!k)continue;const s=suits(q.life),best=(Object.values(s).sort((a,b)=>b-a))[0],r=lesson(c,q.id,k.id,best);assert.ok('went' in r&&r.went==='well',JSON.stringify(r));assert.equal(lessonsFor(q,at).length,0,'One thing a week')}
 void results;for(const v of Object.values(went))assert.ok(v('Thalia').includes('Thalia'))
 for(const q of young){const m=marks(q.life as Life,at);assert.ok(m.every((k,i)=>!i||k.cm>=m[i-1].cm)&&m[0].cm>70)}
}
console.log('The stud book promises what comes, names relatives first, and every foal learns in its own way')
// A class of these pages that a general style also knows pulled the slip out of
// shape twice. What is shared on purpose stands in the list,
// among it the words of Interface's stage: the shade, the row and the prompts.
{
 const {readFileSync:text,readdirSync}=await import('node:fs'),shared=new Set('cover paper leather foil primary secondary link plain crumb here soft card stage panel bar actions legend'.split(' '))
 const general=new Set<string>();for(const dir of ['web/','web/interface/'])for(const f of readdirSync(dir).filter(f=>f.endsWith('.css')))for(const m of text(dir+f,'utf8').replace(/:(?:is|not|has|where)\([^)]*\)/g,'').matchAll(/(?:^|[},\n])\s*\.([a-z_-]+)(?=\s*[{,])/g))general.add(m[1])
 shared.add('ground')               // the photograph that lies under a page of the stage
 for(const f of ['stud','field','wait','hand','letter','evening','week','rosettes','lane','night']){
  const page=text(`web/yard/pages/${f}.ts`,'utf8'),own=[...page.matchAll(/class="([a-z_ -]+)/g)].flatMap(m=>m[1].split(' ')).concat([...page.matchAll(/classList\.add\('([a-z_-]+)'/g)].map(m=>m[1])).filter(n=>n&&!shared.has(n))
  assert.deepEqual([...new Set(own)].filter(n=>general.has(n)),[],`${f}: classes that a general style catches`)
 }
}
