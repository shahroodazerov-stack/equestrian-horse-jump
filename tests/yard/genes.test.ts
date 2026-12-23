// The colours of horses against the published rules: ten thousand foals for
// each mating, and the statistics that say whether a difference is chance.
// With --print it writes the table.
import assert from 'node:assert/strict'
import {coats,type CoatId} from '../../content/coats'
import {options} from '../../content/wardrobe'
import {dice} from '../../content/people'
import {common,counted,kinds,loci,moreCoats,papers,shades} from '../../content/yard/coat-genes'
import {anyGenes,baseOf,carries,coatOf,colourOf,copies,crossed,exactCoat,gamete,genesFor,known,lightness,markingsOf,oddsOf,paintOf,read,sheetOf,write,type Colour} from '../../web/yard/genes'

const print=process.argv.includes('--print'),foals=10000,ids=Object.keys(coats) as CoatId[],shade=' 5050505050'
// How likely a difference like this is by chance alone: the upper tail of the
// chi-square distribution.
function logGamma(a:number){let s=0;for(;a<20;a++)s-=Math.log(a);return s+(a-.5)*Math.log(a)-a+.5*Math.log(2*Math.PI)+1/(12*a)}
function tail(x:number,k:number):number{
 const a=k/2,z=x/2;if(z<=0)return 1
 let sum=1/a,term=sum;for(let n=1;n<500;n++){term*=z/(a+n);sum+=term}
 return Math.max(0,1-sum*Math.exp(-z+a*Math.log(z)-logGamma(a)))
}
assert.ok(Math.abs(tail(3.841,1)-.05)<.0005&&Math.abs(tail(9.488,4)-.05)<.0005&&Math.abs(tail(6.635,1)-.01)<.0005,'The statistics themselves')
function measured(seen:Record<string,number>,odds:Record<string,number>){
 let x=0,k=-1,n=0;for(const v of Object.values(seen))n+=v
 for(const c of Object.keys(seen))assert.ok(odds[c]>0,'A foal that cannot be: '+c)
 for(const [c,p] of Object.entries(odds))if(p>0){k++;x+=((seen[c]??0)-n*p)**2/(n*p)}
 return k?tail(x,k):1
}

// --- The tables -------------------------------------------------------------------
for(const l of loci){for(const p of l.paper)assert.ok(papers[p]);assert.ok(l.paper.length||l.ours,l.name+' names its source or says that it has none');assert.ok(l.says)}
for(const s of shades)assert.ok(s.paper.length||s.ours)
for(const p of Object.values(papers))assert.match(p[1],/^https:\/\//)
for(const k of kinds){assert.ok(counted[k]>60);for(const v of Object.values(common[k]))assert.ok(v>=0&&v<1)}
for(const [id,c] of Object.entries(moreCoats)){
 assert.ok(!(id in coats)&&c.like in coats)
 for(const tone of [c.coat,c.pale,c.dark])assert.ok(tone.every(v=>v>.003&&v<.75),c.label+' is not a colour of hair')
}

// --- The line in the save ------------------------------------------------------------
const sample='Ee Aa Cn du Gn nT nZ nf nn nP 5043615247 58605549526150476153575467'
assert.equal(write(read(sample)!),sample);assert.ok(sample.length<=80)
for(const bad of ['','x',sample+' 12',sample.replace('Ee','EX'),sample.replace('5043615247','504361524'),sample.replace(/\d{26}/,'12'),'Ee Aa',5 as never,undefined as never])assert.equal(read(bad),undefined)
assert.deepEqual(sheetOf(sample).slice(0,6).map(q=>q.result),['E/e','A/a','N/Cr','nd1/nd2','N/G3','N/TO'])

// --- Every coat, and a believable genotype for each ------------------------------------
const r=dice('genes',1),reached=new Set<string>()
for(let i=0;i<40000;i++)reached.add(coatOf(anyGenes(r,kinds[i%5]),i%23))
assert.deepEqual(ids.filter(c=>!reached.has(c)),[],'Every coat turns up in the population')
for(const id of ids)for(let i=0;i<60;i++){
 const age=4+i%17,kind=kinds[i%5],g=genesFor(id,dice('for',id,i),{age,kind})
 assert.equal(exactCoat(g,age),id,id+' at '+age);assert.equal(g,genesFor(id,dice('for',id,i),{age,kind}),'The same every time')
 assert.ok(copies(g,'P','P')<2&&copies(g,'O','O')<2,'A living horse');assert.ok(g.length<=54)
}
// The rules a breeder knows by heart.
for(let i=0;i<4000;i++){
 const g=anyGenes(r,kinds[i%5]),c=exactCoat(g,9),red=!copies(g,'E','E')
 if(['chestnut','liver','flaxen','palomino','redroan','painted','reddun','cremello'].includes(c))assert.ok(red||c==='cremello'&&copies(g,'C','C')===2)
 if(['bright','darkbay','dappledbay','seal','buckskin'].includes(c))assert.ok(!red&&copies(g,'A','A'))
 if(['steel','dapple','white','fleabitten'].includes(c))assert.ok(lightness(g,9)!==undefined)
}

// --- Greys --------------------------------------------------------------------------------
{
 const one='EE Aa nn dd Gn nn nn nn nn nn'+shade,two=one.replace('Gn','GG'),slow=one.replace('Gn','Sn'),none=one.replace('Gn','nn'),first=(g:string,c:string)=>{for(let a=0;a<30;a+=.25)if(exactCoat(g,a)===c)return a;return 99}
 for(const g of [one,two,slow])assert.equal(exactCoat(g,0),grownOf(none),'A grey is born in its own colour, and dark')
 assert.ok(first(one,'white')>=9&&first(one,'white')<=11,'White at about ten: '+first(one,'white'))
 assert.ok(first(two,'white')<first(one,'white')-1.5,'Two copies are faster');assert.equal(first(slow,'white'),99);assert.ok(first(slow,'steel')>=5&&first(slow,'dapple')>=13&&first(slow,'dapple')<=17)
 let at=-1;for(let a=0;a<25;a+=.5){const v=lightness(one,a)!;assert.ok(v>at);at=v}
 // Flecks come with one copy.
 const flecked=(g:string)=>{let n=0;for(let i=0;i<4000;i++){const q=dice('fleck',i),s=[50,50,50,50+Math.round(16*(q()+q()+q()+q()-2)*1.73),50].map(v=>String(Math.min(99,Math.max(0,v))).padStart(2,'0')).join('');n+=Number(exactCoat(g.replace(/\d+$/,s),13)==='fleabitten')}return n/4000}
 assert.ok(flecked(one)>.3&&flecked(two)<.05,'Flecks: '+flecked(one)+' and '+flecked(two))
}
function grownOf(g:string){return exactCoat(g,5)}
assert.equal(coatOf('EE Aa nn dd nn nn nn nn nn nn'+shade,.1),'bright');assert.equal(exactCoat('EE Aa nn dd nn nn nn nn nn nn'+shade,.1),'foalbay');assert.equal(exactCoat('EE aa nn dd nn nn nn nn nn nn'+shade,.1),'foalblack')
for(let i=0;i<3000;i++){const g=anyGenes(r,kinds[i%5]),age=(i%50)/2,p=paintOf(g,age);assert.ok(known(exactCoat(g,age)) in coats);for(const t of [p.coat,p.pale,p.dark])assert.ok(t.length===3&&t.every(v=>v>.003&&v<.75));assert.ok(Object.values(p.hair).flat().every(v=>typeof v!=='number'||v>=0&&v<=0xffffff));assert.ok(!('like' in p))}

// --- White ----------------------------------------------------------------------------------
{
 const face=new Set<string>(options.face.map(o=>o.id)),leg=new Set<string>(options.leg.map(o=>o.id)),white=(g:string)=>{let n=0;for(let i=0;i<4000;i++){const m=markingsOf(g,dice('white',i));assert.ok(face.has(m.face)&&m.legs.every(q=>leg.has(q)));n+=m.legs.filter(q=>q!=='none').length/4}return n/4000}
 const bay=white('EE Aa nn dd nn nn nn nn nn nn'+shade),red=white('ee Aa nn dd nn nn nn nn nn nn'+shade),w20=white('EE Aa nn dd nn WW nn nn nn nn'+shade);assert.ok(red>bay+.1&&w20>bay+.2,'White legs: '+[bay,red,w20])
 const back=[0,0,0,0];for(let i=0;i<4000;i++)markingsOf('EE Aa nn dd nn nW nn nn nn nn'+shade,dice('hind',i)).legs.forEach((q,k)=>{if(q!=='none')back[k]++});assert.ok(back[0]>back[1]*1.2&&back[0]>back[2]&&back[0]<back[2]*1.25,'More behind, and a little more on the near side: '+back)
 // Spanish horses as counted in the stud book: near hind, near fore, off hind,
 // off fore, in per cent of 38,825 horses.
 const spanish=[0,0,0,0],dash=dice('spanish');for(let i=0;i<12000;i++)markingsOf(anyGenes(dash,'iberian'),dash).legs.forEach((q,k)=>{if(q!=='none')spanish[k]+=100/12000});[17.9,5.3,14.5,4.6].forEach((v,k)=>assert.ok(Math.abs(spanish[k]-v)<2.5,'White legs of Spanish horses '+spanish))
 // Papers with much white draw blood with much white.
 const mean=(f:string,l:string)=>{let n=0;for(let i=0;i<200;i++)n+=read(genesFor('darkbay',dice('w',i),{face:f,legs:[l,l,l,l]}))!.shades[4];return n/200};assert.ok(mean('blaze','stocking')>mean('none','none')+25)
}

// --- Ten thousand foals of each mating -------------------------------------------------------
// The odds are those of the textbook, written out by hand, and not taken from
// the code that they are to check.
const q=1/4,h=1/2,e=1/8,x=1/16
const matings:[string,string,string,Record<string,number>][]=[
 ['Chestnut on chestnut','ee Aa nn dd nn nn nn nn nn nn','ee AA nn dd nn nn nn nn nn nn',{chestnut:1}],
 ['Black on black, both carry red','Ee aa nn dd nn nn nn nn nn nn','Ee aa nn dd nn nn nn nn nn nn',{black:.75,chestnut:q}],
 ['Bay on bay, both carry all','Ee Aa nn dd nn nn nn nn nn nn','Ee Aa nn dd nn nn nn nn nn nn',{bay:9*x,black:3*x,chestnut:q}],
 ['Bay without red on chestnut','EE AA nn dd nn nn nn nn nn nn','ee aa nn dd nn nn nn nn nn nn',{bay:1}],
 ['Palomino on palomino','ee AA Cn dd nn nn nn nn nn nn','ee AA Cn dd nn nn nn nn nn nn',{chestnut:q,palomino:h,cream:q}],
 ['Buckskin on chestnut','Ee AA Cn dd nn nn nn nn nn nn','ee AA nn dd nn nn nn nn nn nn',{bay:q,buckskin:q,chestnut:q,palomino:q}],
 ['Cream on bay','ee AA CC dd nn nn nn nn nn nn','EE AA nn dd nn nn nn nn nn nn',{buckskin:1}],
 ['Grey with one copy on bay','EE AA nn dd Gn nn nn nn nn nn','EE AA nn dd nn nn nn nn nn nn',{grey:h,bay:h}],
 ['Grey with one copy on the same','Ee AA nn dd Gn nn nn nn nn nn','ee AA nn dd Gn nn nn nn nn nn',{grey:.75,bay:e,chestnut:e}],
 ['Grey with two copies on black','EE Aa nn dd GG nn nn nn nn nn','Ee aa nn dd nn nn nn nn nn nn',{grey:1}],
 ['Dun with one copy on black','EE aa nn Dd nn nn nn nn nn nn','Ee aa nn dd nn nn nn nn nn nn',{dun:h,black:h}],
 ['Roan on roan, chestnuts','ee AA nn dd nn nR nn nn nn nn','ee AA nn dd nn nR nn nn nn nn',{roan:.75,chestnut:q}],
 ['Tobiano with one copy on black','EE aa nn dd nn nT nn nn nn nn','EE aa nn dd nn nn nn nn nn nn',{coloured:h,black:h}],
 ['Tobiano with two copies on bay','EE AA nn dd nn TT nn nn nn nn','Ee AA nn dd nn nW nn nn nn nn',{coloured:1}],
 ['Silver chestnut on black','ee aa nn dd nn nn nZ nn nn nn','EE aa nn dd nn nn nn nn nn nn',{silver:h,black:h}]
]
const table:string[]=['| Mating | Expected | Bred | Chance alone |','| --- | --- | --- | ---: |'],pct=(o:Record<string,number>,n=1)=>Object.entries(o).filter(v=>v[1]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v*100/n).toFixed(1)+' %').join(', ')
for(const [name,a,b,odds] of matings){
 const s=dice('mating',name),seen:Record<string,number>={}
 for(let i=0;i<foals;i++){const c=colourOf(crossed(a+shade,b+shade,s));seen[c]=(seen[c]??0)+1}
 const p=measured(seen,odds),told=oddsOf(a+shade,b+shade);assert.ok(p>.001,name+': '+JSON.stringify(seen))
 for(const c of new Set([...Object.keys(told),...Object.keys(odds)]))assert.ok(Math.abs((told[c as Colour]??0)-(odds[c]??0))<1e-9,name+' as told to the player: '+c)
 table.push('| '+name+' | '+pct(odds)+' | '+pct(seen,foals)+' | '+(Object.keys(odds).length>1?(p*100).toFixed(0)+' %':'no other colour')+' |')
}
// What the page promises for any two horses is what happens.
for(let i=0;i<6;i++){const a=anyGenes(r,kinds[i%5]),b=anyGenes(r,kinds[(i+1)%5]),odds=oddsOf(a,b),seen:Record<string,number>={};assert.ok(Math.abs(Object.values(odds).reduce((n,v)=>n+v,0)-1)<1e-9);for(let k=0;k<foals/2;k++){const c=colourOf(crossed(a,b,r));seen[c]=(seen[c]??0)+1}assert.ok(measured(seen,odds as Record<string,number>)>.001,a+' x '+b)}
// Two carriers of WFFS: a quarter clear, half carriers, a quarter lost.
{
 const c=[0,0,0];for(let i=0;i<foals;i++)c[copies(crossed('Ee Aa nn dd nn nn nn nn nn nP'+shade,'Ee Aa nn dd nn nn nn nn nn nP'+shade,r),'P','P')]++
 const p=measured({clear:c[0],carrier:c[1],two:c[2]},{clear:q,carrier:h,two:q});assert.ok(p>.001);table.push('| Two carriers of WFFS | carrier 50.0 %, clear 25.0 %, two copies 25.0 % | carrier '+c[1]/100+' %, clear '+c[0]/100+' %, two copies '+c[2]/100+' % | '+(p*100).toFixed(0)+' % |')
}
// Extension and KIT lie on one chromosome and mostly travel together.
{
 let n=0;for(let i=0;i<foals;i++){const g=gamete('Ee AA nn dd nn Tn nn nn nn nn'+shade,r);n+=Number(g[0]==='E'===(g[5]==='T'))}
 assert.ok(n/foals>.77&&n/foals<.83,'Together '+n/foals)
}
// As many carriers as the laboratories find.
{
 let n=0;for(let i=0;i<foals;i++)n+=Number(carries(anyGenes(r),'wffs'));assert.ok(Math.abs(n/foals-.126)<.02,'Carriers of WFFS '+n/foals)
 const share:Record<string,number>={};for(let i=0;i<foals;i++){const c=exactCoat(anyGenes(r),9);share[c]=(share[c]??0)+1}
 if(print)table.push('','Warmbloods at nine years, drawn from the published frequencies: '+pct(share,foals)+'.')
 assert.ok(baseOf('Ee aa nn dd nn nn nn nn nn nn'+shade)==='black')
}
if(print)console.log(table.join('\n'))
console.log(ids.length+' coats and '+Object.keys(moreCoats).length+' new ones, '+(matings.length+1)+' matings of '+foals+' foals checked')
