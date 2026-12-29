// Is the word true? Rounds with one mistake are ridden in the real simulation.
// The cause has to name that mistake, and the same round without it has to
// keep the rail that fell.
import assert from 'node:assert/strict'
import {coursesAt,visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {causes,calls,Happens,type Jump} from '../../content/ride-events'
import {falls,instead,judge,kindly,phrase,round,shares,whys,words} from '../../web/interface/verdict'
import type {RideEvent} from '../../web/sim'
import {ride,type Style} from './rider'
// Every cause has a phrase and the thing to do instead.
for(const c of causes){assert.ok(whys[c],c);if(c!=='none')assert.ok(phrase(c)&&instead(c).endsWith('.'),c)}
// This riding ends at the rail of an ordinary field, so three rings that are not wider.
const all=[15,9,31].flatMap(site=>[0,3].map(t=>visit(coursesAt(site)[t],site,site%3,false)))
const well=all.map(c=>ride(c,c.circuit!.mount%3))
let jumps=0,rails=0,saved=0
const told:Record<string,Record<string,number>>={}
const mistakes:Record<string,{style:Style,why:string[]}>={
 early:{style:{early:.8},why:['early','stride','turn','landing']},
 'a stride early':{style:{early:1.5},why:['stride','turn','landing']},
 late:{style:{early:-.005},why:['late','unasked','slow','turn','landing']},
 hurried:{style:{aids:c=>{c[2]=1}},why:['fast','line','angle','slow','turn']},
 tired:{style:{fatigue:.9},why:['tired']},
 'held back':{style:{aids:c=>{c[3]=1;c[2]=-1}},why:['slow','spread']}
}
for(const [name,{style,why}] of Object.entries(mistakes)){
 told[name]={}
 all.forEach((c,i)=>{
  const r=ride(c,c.circuit!.mount%3,style)
  for(const j of round(r,c)){
   jumps++
   if(j.why!=='none'&&(j.fault||j.word==='lucky'))told[name][j.why]=(told[name][j.why]??0)+1
   if(j.word==='rail'){
    rails++
    assert.notEqual(j.why,'none',`${name}: no cause at ${j.fence} in ${c.name}`)
    const same=round(well[i],c).find(q=>q.index===j.index)
    if(same?.word==='right')saved++
    assert.ok(j.touched!>=falls-.0005,'The rail fell from a touch that deep')
   }
   if(j.word==='lucky')assert.ok(j.touched!>0&&j.touched!<falls+.0005)
   if(j.lift){
    // The shares add up to the risk that the simulation wrote down.
    const sum=shares(r,c,j.lift).list.reduce((n,q)=>n+q.part,0),danger=j.lift.approach![4]
    if(danger<.7799)assert.ok(sum-danger<.02&&danger-sum<.021,`${name} ${j.fence}: ${sum} is not ${danger}`)
    assert.equal(j.pace,j.lift.approach![0]);assert.equal(j.balance,j.lift.approach![1])
   }
  }
 })
 const list=Object.entries(told[name]),total=list.reduce((n,[,q])=>n+q,0),right=list.filter(([k])=>why.includes(k)).reduce((n,[,q])=>n+q,0)
 // Too late alone brings him only too close here, which is looked at below: no rail and no luck in it.
 assert.ok(total>0||name==='late',name+' has no consequences')
 assert.ok(!total||right/total>.9,`${name}: ${JSON.stringify(told[name])}`)
}
assert.ok(saved/rails>.9,`Only ${saved} of ${rails} rails stay up when the mistake is left out`)
// Ridden well, the pages have next to nothing to say.
const quiet=well.flatMap((r,i)=>round(r,all[i]))
assert.ok(quiet.filter(j=>j.fault).length===0&&quiet.filter(j=>j.good).length>.6*quiet.length)
// A late aid is the one way to come too close before revision 22.
const late=all.flatMap(c=>round(ride(c,c.circuit!.mount%3,{early:-.005}),c)).filter(j=>j.word==='deep')
assert.ok(late.length&&late.every(j=>j.why==='late'||j.why==='turn'||j.why==='landing'))

// Revision 22 says it itself: the report goes before anything worked out.
const c=schooling,lift:RideEvent={tick:900,type:Happens.TakeOff,index:2,value:1.4,limb:-1,plane:-1,u:0,v:0,approach:[6.6,.9,1.4,.1,0,1,3.4]}
const report=(more:Partial<Jump>):Jump=>({index:2,call:'right',off:0,cause:'none',forward:6.2,up:2.9,takeOff:1.9,landing:2,peak:1.2,top:0,fore:.12,hind:.09,impulsion:.8,balance:.9,landed:.8,aid:.1,strides:5,saved:false,...more})
const with22=(jump:Partial<Jump>,...more:Partial<RideEvent>[])=>judge({steps:[],fatigue:0,version:22,events:[lift,...more.map(q=>({tick:960,index:2,value:4,limb:2,plane:1,u:0,v:0,type:0,...q})),{tick:1040,type:Happens.Jumped,index:2,value:.8,limb:-1,plane:-1,u:0,v:0,jump:report(jump)}]},c,lift)
assert.deepEqual((({word,why,good,fore,hind})=>({word,why,good,fore,hind}))(with22({})),{word:'right',why:'none',good:true,fore:.12,hind:.09})
const deep=with22({call:'deep',off:-.48,cause:'fast',forward:6.6},{type:Happens.Rattle,value:.05},{type:Happens.Rail,tick:995})
assert.equal(deep.word,'rail');assert.equal(phrase(deep.why),'Too fast');assert.equal(deep.off,-.48);assert.equal(deep.pace,6.6);assert.equal(deep.faults,4);assert.equal(deep.call,'deep')
assert.equal(with22({call:'long',off:.6,cause:'distance'}).word,'long');assert.equal(with22({call:'long',off:.6,cause:'distance'}).why,'long')
assert.equal(with22({saved:true,call:'deep',off:-.3,cause:'aid',aid:.7}).word,'lucky');assert.equal(with22({cause:'aid',aid:.7}).why,'stride')
assert.equal(with22({cause:'aid',aid:-.1}).why,'late');assert.equal(with22({cause:'aid',aid:null}).why,'unasked')
const stop=(side:number,cause:number)=>judge({steps:[],fatigue:0,version:22,events:[]},c,{tick:900,type:Happens.Refusal,index:2,value:4,limb:-1,plane:-1,u:0,v:0,side,cause})
assert.equal(stop(1,causes.indexOf('line')).word,'out');assert.equal(stop(0,causes.indexOf('trust')).word,'stop');assert.equal(stop(0,causes.indexOf('trust')).why,'trust')
for(const call of calls)assert.ok(words[call])
console.log(`${jumps} jumps with mistakes, ${rails} rails, ${saved} of them stay up when only the mistake is left out`,JSON.stringify(told))
{// Where the horse chooses the distance nobody is blamed for it, and what is said can be done with the leg.
 const j=(why:string,fault=false,word='deep')=>({index:1,fence:'1',tick:9,word:fault?'rail':word,why,faults:fault?4:0,good:why==='none',...(fault?{fault:{}}:{})}) as unknown as Parameters<typeof kindly>[0],blame=/Too|Off|Bad|No |Heavy|Crooked/
 for(const why of Object.keys(whys))for(const leg of [true,false]){
  const up=kindly(j(why),leg);assert.ok(up.one&&!blame.test(up.one)&&(why==='behind'||!up.next),why+': '+up.one)
  const down=kindly(j(why,true),leg);assert.equal(down.one,words.rail);if(leg&&why!=='none')assert.ok(down.next?.endsWith('.'),why)
  if(['deep','long','wide','inside','distance'].includes(why)){assert.doesNotMatch(down.why??'',/close|far/);if(leg)assert.match(down.next!,/^Squeeze/)}
 }
 assert.deepEqual(kindly(j('behind'),true),{one:'Left behind',next:'Lean forward as he takes off.'})
 // A long take-off that leaves the rider behind says so, unless the rail fell: then it was the distance.
 const lift={tick:900,type:Happens.TakeOff,index:2,value:2,limb:-1,plane:-1,u:0,v:0},far=(fold:number,rail=false)=>judge({steps:[],fatigue:0,version:33,events:[lift,...(rail?[{...lift,tick:940,type:Happens.Rail,value:4}]:[]),{...lift,tick:1000,type:Happens.Jumped,jump:{call:'long',cause:'distance',off:.8,fold,mouth:0}}] as never},c,lift as never).why
 assert.equal(far(-.9),'behind');assert.equal(far(0),'long');assert.equal(far(-.9,true),'long')
 assert.equal(kindly(j('leg'),true).one,'Keep squeezing until take-off');assert.equal(kindly(j('leg'),false).one,'Clear')
}
