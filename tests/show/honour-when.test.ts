// The prize-giving: only for who won a rosette, only when the class is over, never
// twice, and nothing is said that the list of results does not say.
import {strict as assert} from 'node:assert'
import * as K from '../../web/career'
import {classes,standings} from '../../web/contest'
import {coursesAt,stops,visit} from '../../content/circuit'
import {inWeek,places} from '../../content/season-plan'
import {field,placed,ranked,twoRounds,type Line} from '../../web/show'
import {placed as pinned} from '../../web/interface/rosette-won'
import {ended,fromCareer,fromOutcome,takes,type Honour} from '../../web/show/honour/when'

// The first three, and behind them whoever hangs a rosette on the door of the stable.
const rides=(place:number,of:number)=>place>=1&&(place<=3||pinned(place,of))
const sound=(h:Honour,where:string)=>{
 assert.ok(h.in.length>0&&h.in.length<(h.in[h.mine].place>3?5:4),where);assert.equal(h.in.filter(q=>q.you).length,1,`${where}: you are not in it once`);assert.ok(h.in[h.mine].you)
 assert.equal(new Set(h.in.map(q=>q.name)).size,h.in.length,`${where}: somebody twice`)
 assert.ok(h.in.every((q,i)=>q.place>=1&&q.place<=(q.you?6:3)&&q.name&&q.horse&&/^[A-Z]{3}$/.test(q.team)&&(!i||q.place>=h.in[i-1].place)),where)
 assert.ok(h.class&&h.city&&h.nation,where);assert.equal(h.lines.length,2)
 for(const l of h.lines){assert.ok(!/[{}]|undefined|NaN|Infinity|-\d/.test(l),`${where}: ${l}`);assert.ok(/[.]$/.test(l)&&l.length<120,`${where}: ${l}`)}
}
// --- Classes ridden for themselves
let behind=0,given=0,none=0,firsts=0,shown=0
for(const site of stops.keys())for(const c0 of coursesAt(site)){
 const c=visit(c0,site,0,stops[site].sand),two=twoRounds(c),off=two?visit(coursesAt(site)[1],site,0,stops[site].sand):undefined
 if(c.mode!==0&&c.mode!==3||c.land)continue
 for(const [faults,time,jump] of [[0,20,30],[0,c.limit*.8,40],[0,c.limit*.95,99],[4,c.limit*.9],[8,c.limit*.7],[40,200],[-1,50]] as [number,number,number?][]){
  const me:Line={name:'Robin Sample',team:'CAN',horse:'Paperboat',faults:Math.max(0,faults),time,you:true,...(faults<0?{out:true}:{}),...(two&&!faults?{off:{faults:jump===99?99:0,time:jump!}}:{})}
  const rows=[...field(c,0,1,off),me],place=me.out?0:placed(rows),h=fromOutcome({rows,place,waiting:false,class:c}),where=`${c.name}, ${place}`
  assert.equal(!!h,rides(place,rows.length),where);assert.equal(fromOutcome({rows,place,waiting:true,class:c}),undefined,`${where}: before the jump-off`)
  if(!h){none++;continue}
  sound(h,where);given++;assert.equal(h.mine+1,Math.min(4,place));assert.deepEqual(h.in.map(q=>q.name),ranked(rows).filter((q,i)=>i<3||q.you).map(q=>q.name));if(place>3)behind++
  if(place===1){
   firsts++;const n=ranked(rows)[1],a=me.off??me,b=n.off??n,s=(b.time-a.time).toFixed(2)
   if(!!me.off===!!n.off&&a.faults===b.faults&&a.faults<99)assert.ok(h.lines[0].includes(s+' seconds')&&h.lines[0].includes(n.name),`${where}: ${h.lines[0]} and not ${s}`)
  }else assert.ok(h.lines[0].includes(h.in[0].name))
  assert.ok(!/€|points/.test(h.lines.join()),'a class for itself pays nothing')
  if(process.env.SAY&&shown++<12)console.log(place,h.class,'·',h.lines.join(' '))
 }
}
assert.equal(fromOutcome(undefined),undefined)
// --- The career
const c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard:1,seed:9}),kinds=new Map<string,number>();let held=0,over=0,round=0,passed=0
c.state!.horses[0].age=9;c.state!.horses[0].grade=c.state!.horses[0].scope=165;c.state!.licence=3
assert.equal(fromCareer(c),undefined,'at home');assert.equal(fromCareer(undefined),undefined)
while(c.season<4){
 // A horse for 1.65 m costs more in insurance than this rider wins, and the shows are what is looked at here.
 const y=c.state!;y.horses[0].fresh=100;c.cash=Math.max(c.cash,50000)
 const open=inWeek(c.season,y.week).filter(s=>!places[s.place].land&&K.admission(c,s).open).sort((a,b)=>b.level-a.level)[0]
 if(open&&K.arrive(c,open.id,[y.horses[0].id])==='')for(const k of classes(open)){
  if(K.classOpen(c,open,k)||K.enter(c,y.horses[0].id)){K.skip(c);continue}
  assert.equal(fromCareer(c),undefined,`${k.name}: before the round`)
  for(;;){
   const t=K.ticket(c)!,course=K.rideOf(c,t),pace=[.62,.7,.8,.95][round%4],q=K.ridden(c,{status:round%11===10?2:1,score:[0,0,4,0,0,8][round++%6],time:course.limit*pace,tired:t.fatigue});if(!q)break
   const h=fromCareer(c);if(q.again){assert.equal(h,undefined,`${k.name}: a round is still to come`);continue}
   const place=k.kind==='nations'?q.team??0:q.place;over++;assert.equal(!!h,k.kind==='nations'?place>=1&&place<=3:rides(place,q.rows.length),`${k.name}: ${place}`)
   // The page of the result looks for the next class before anybody rides in, and may pass over some.
   const on=structuredClone(c);K.onward(on);if(on.state!.visit!.next>c.state!.visit!.next)passed++;assert.deepEqual(fromCareer(on),h,`${k.name}: the next class is known already`)
   if(h){
    sound(h,`${k.name}, ${place}`);held++;kinds.set(k.kind,(kinds.get(k.kind)??0)+1)
    if(q.prize)assert.ok(h.lines[1].includes('€'),h.lines[1]);else assert.ok(!h.lines[1].includes('€'))
    assert.equal(h.in[h.mine].place,place)
    if(k.kind!=='nations'){const b=standings(k,q.rows);assert.ok(h.in.every(p=>b.some(r=>K.nameOf(y,r.row.id)===p.name&&r.place===p.place)))}
    else assert.ok(h.side&&new Set(h.in.map(p=>p.team)).size===1)
    if(process.env.SAY)console.log(place,k.kind,h.class,'·',h.lines.join(' '),h.side??'')
   }
   break
  }
 }
 K.endWeek(c)
}
// --- Once
ended('a');assert.ok(!takes('b'),'another ride');assert.ok(!takes('a'),'it has been asked for');ended('a');assert.ok(takes('a'));assert.ok(!takes('a'),'a second time');assert.ok(!takes(''))
assert.ok(behind>40&&given>60&&none>60&&firsts>20&&held>12&&over>held&&passed>3,`${given} ${none} ${firsts} ${held} ${over}`)
console.log(`prize-giving ok: ${given} single classes with one, ${behind} of them behind the first three, and ${none} without, ${firsts} won; ${held} of ${over} in a career (${[...kinds].map(k=>k.join(' ')).join(', ')})`)
