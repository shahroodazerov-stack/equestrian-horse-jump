// The horse you sold comes back: it goes to a rider it fits, keeps what it had from you, and is met
// again in your classes, where it rides like everybody. Run: npx tsx tests/career/again.test.ts
import {strict as ok} from 'node:assert'
import {after,before,learned,mark,monthSold} from '../../web/career/again/words'
import {bodyNow,dressOf} from '../../web/career/again/film'
import {handed,meets,olds,ridden,worthOf} from '../../web/career/again/rules'
import {calendar,places} from '../../content/season-plan'
import {classes,sheets} from '../../web/contest'
import {plain} from '../../web/career/hand/habit'
import * as K from '../../web/career'
import {apart} from '../../web/career/rival'
import {lineups,stamp} from '../../web/rivals'
import {checked,fresh} from '../../web/vault'

const found=(seed:number)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed}),y=c.state!;y.week=10;y.horses.push(K.newHorse(y.nextHorse++,2,1,{name:'Second',age:8,grade:130,scope:148}));return c}
let met=0,shows=0
for(let seed=1;seed<=8;seed++){
 const c=found(seed),y=c.state!,h=y.horses[0];h.hand={...plain(),leg:-.9,n:12};const body=K.recordFor(y,h),z=worthOf(h),many=y.world.riders.length
 ok.ok(K.sell(c,h.id));const g=y.gone.at(-1)!,q=y.world.riders.find(q=>q.id===g.away!.to)!
 ok.ok(!q.cast,'The three of the story buy in their own scenes');ok.deepEqual(q.h.find(o=>o[0]==='Paperboat'),['Paperboat',h.age,z]);ok.ok(q.h.length<=3);ok.equal(new Set(q.h.map(o=>o[0])).size,q.h.length)
 ok.equal(y.world.riders.length,many);ok.equal(g.hand!.leg,-.9);ok.equal(g.away!.record!.life,undefined,'Its diary stays at home');ok.match(learned(olds(y)[0]),/stopped listening/);ok.equal(monthSold(olds(y)[0]),'March')
 // What it was born with is still its own, and so is its coat.
 const now=bodyNow(olds(y)[0],q.h);for(const k of ['care','courage','temper','stride'] as const)ok.equal(now[k],body.traits[k]);ok.equal(dressOf(olds(y)[0]).horse.name,'Paperboat');ok.equal(dressOf(olds(y)[0]).horse.coat,g.away!.coat.coat)
 // Nobody rides otherwise because it is there, and nobody is at two shows.
 let first=0
 for(const s of calendar(1).filter(s=>s.week>10&&s.week<34)){
  y.week=s.week;const line=K.lineOf(c,s);shows++;if(!line.again)continue
  met++;ok.ok(!places[s.place].land&&!line.teams);ok.ok(s.week>=13,'It settles in first');ok.ok(line.riders.includes(q.id));first||=s.week
  const all=lineups(y.world,y.seed,1,s.week,K.ranks(c));ok.ok(Object.entries(apart(all,{show:s.id,line})).every(([id,l])=>id===s.id||!l.riders.includes(q.id)))
  const {again:_,...without}=line,k=classes(s).findIndex(k=>!k.final&&k.kind!=='ride');if(k<0)continue
  const a=sheets(y.world,s,1,classes(s)[k],k,line,y.seed).rows,b=sheets(y.world,s,1,classes(s)[k],k,without,y.seed).rows
  ok.equal(a.find(r=>r.id===q.id)?.h,'Paperboat','It goes in each of the classes');const rest=(l:typeof a)=>l.filter(r=>r.id!==q.id).sort((m,n)=>m.id-n.id);ok.deepEqual(rest(a),rest(b))
 }
 ok.ok(first,'One meets it again')
 // The save has it, and leaves out what cannot be read.
 const disk=JSON.parse(JSON.stringify({...fresh(),career:c}));ok.deepEqual(checked(structuredClone(disk)).career.state!.gone,JSON.parse(JSON.stringify(y.gone)))
 for(const bad of [{to:'x'},{coat:{coat:'<b>',face:'star',legs:[]}},{lot:[1]}]){const d=structuredClone(disk);Object.assign(d.career.state.gone.at(-1).away,bad);const s=checked(d).career.state!;ok.equal(s.gone.at(-1)!.away,undefined);ok.equal(olds(s).length,0)}
 const old=structuredClone(disk);delete old.career.state.gone.at(-1).away;ok.equal(checked(old).career.state!.gone.length,y.gone.length,'A career from before')
}
ok.ok(met/shows>.1&&met/shows<.75,`At ${met} of ${shows} shows`)

// What is said.
{
 const c=found(3),y=c.state!;K.sell(c,y.horses[0].id);const g=olds(y)[0],id=g.away.to,s=calendar(1).find(s=>s.week===20)!,k=classes(s).find(k=>k.stages===1&&k.kind!=='phases')??classes(s)[0]
 const rows=(his:number,mine:number)=>[{id,h:'Paperboat',r:[[his,50,0]]},{id:0,h:'Second',r:[[mine,51,0]]},{id:1e6,h:'x',r:[[1,50,0]]}] as never
 ok.match(before(y,rows(0,4),s,1),/rides Paperboat here, the horse you sold in March\.$/);ok.match(after(y,k,rows(0,4)),/won it with Paperboat/);ok.match(after(y,k,rows(4,0)),/^You were 2 places in front/)
 g.away.met={p:s.place,s:1,w:s.week,place:1,mine:2};g.away.lot=[0,1];ok.equal(before(y,rows(0,4),s,1),'','Once at a show');ok.match(before(y,rows(0,4),{place:s.place,week:s.week+1},1),/They lead 1 to 0\.$/)
 ok.ok(mark(y,id,'Paperboat'));ok.equal(mark(y,id,'Another'),'');ok.equal(ridden(y,0,'Paperboat'),undefined);ok.equal(before(y,[],s,1),'')
 // Once that rider has let it go it is only a horse that you had.
 const q=y.world.riders.find(q=>q.id===id)!;q.h=q.h.filter(h=>h[0]!=='Paperboat');ok.equal(olds(y).length,0);ok.equal(meets(y,s,{riders:[]},1,stamp(1,20),()=>1).again,undefined)
}
// Somebody of the story takes it by his own road, and only once. Somebody who does not ride keeps nothing here.
{const c=found(4),y=c.state!,h=y.horses[0];ok.ok(K.sell(c,h.id,null));ok.equal(y.gone.at(-1)!.away,undefined);ok.ok(handed(y.horses[0],K.recordFor(y,y.horses[0]),5,1).coat.legs.length===4)}
console.log(`The horse comes back: at ${met} of ${shows} shows.`)
