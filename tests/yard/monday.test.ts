// Monday after a show: what lies on the ledge, what hangs, and which leg is cold.
import assert from 'node:assert/strict'
import {backFrom,honoured,loose,most,pin,rosettesOf,satinOf,warmLeg} from '../../web/yard/won'
import {moment,type Life} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {turnedOut} from '../../web/yard/turnout'
import {calendar} from '../../content/season-plan'
import {keep,lifeOf} from '../../web/yard/record'
import {checkedState,found,type Rec} from '../../web/career'

const horse={id:1,name:'Paperboat',look:2,sex:0,age:9,grade:130,scope:150,coat:'bay',face:'star',legs:['none','none','none','none']}
const life=lifeFor(horse as never,9,moment(1,20)) as Life,at=moment(1,21)
const rec=(w:number,p:string,n:number,e=0,k='speed',o=horse.name)=>({s:1,w,p,l:1,k,h:130,o,n,of:40,f:0,t:60,e,q:0}) as unknown as Rec
const log=(...list:Rec[])=>({state:{log:list}})

// The first three, and whoever has a prize behind them. Nobody for coming last.
for(const [n,of,e,k,yes] of [[1,1,0,'speed',1],[3,40,0,'speed',1],[4,40,0,'speed',0],[8,40,60,'speed',1],[0,40,0,'speed',0],[2,2,0,'speed',0],[9,60,900,'nations',0]] as const)assert.equal(honoured({n,of,e,k} as never),!!yes,`place ${n} of ${of}, ${e}`)
// The colour is that of the country.
assert.equal(satinOf('GER',1),'gold');assert.equal(satinOf('USA',1),'blue');assert.equal(satinOf('GBR',1),'red');assert.equal(satinOf('GER',9),'green')

// It comes home with one: that lies on the ledge until somebody hangs it.
const won=log(rec(12,'barcelona',2,50),rec(20,'aachen',1,900),rec(20,'aachen',5,90)),list=rosettesOf(won,horse)
assert.deepEqual(list.map(r=>[r.place,r.at]),[[1,moment(1,20)],[5,moment(1,20)],[2,moment(1,12)]]);assert.equal(list[0].satin,'gold')
assert.equal(loose(list,life,at,won,horse),2);assert.equal(loose(list,pin(life,at),at,won,horse),0)
// The horse next door has won nothing.
assert.equal(rosettesOf(won,{name:'Somebody Else'}).length,0)
// It goes away again and comes home with nothing. Then the ledge is empty, even
// if nobody has been here in between, and all that was won hangs.
const bad=log(...won.state.log,rec(24,'chantilly',0)),later=moment(1,25)
assert.equal(loose(rosettesOf(bad,horse),life,later,bad,horse),0);assert.equal(rosettesOf(bad,horse).length,3)
assert.equal(rosettesOf(log(...Array.from({length:20},(_,i)=>rec(i+1,'aachen',1))),horse).length,most)

// The leg: the slate first, then the vet, then the last evening at the show.
const cold={...structuredClone(life),body:{...life.body,legs:90}} as Life;delete cold.signs;delete cold.eve;delete cold.body.hurt
assert.equal(warmLeg(cold,at),undefined)
assert.equal(warmLeg({...cold,signs:[['heat',at,3]]},at),3)
assert.equal(warmLeg({...cold,body:{...cold.body,hurt:['strain',at+3,0]}},at),0)
assert.equal(warmLeg({...cold,eve:[at-1,1,1,2,0,1]},at),2);assert.equal(warmLeg({...cold,eve:[at-2,1,1,2,0,1]},at),undefined);assert.equal(warmLeg({...cold,eve:[at-1,1,2,2,0,1]},at),undefined)

// Tired from the show, and only in the week it came home and until it is cared for.
const show=calendar(1).find(q=>q.week===20)??calendar(1)[3],after=moment(1,show.week+1),past={past:{season:1,show:show.id,horses:[1]}} as never
assert.ok(backFrom(past,{id:1,fresh:46},cold,after)!.tired>.9);assert.ok(backFrom(past,{id:1,fresh:90},cold,after)!.tired<.1)
assert.equal(backFrom(past,{id:2,fresh:46},cold,after),undefined);assert.equal(backFrom(past,{id:1,fresh:46},cold,after+1),undefined);assert.equal(backFrom(past,{id:1,fresh:46},{...cold,did:[after,1]},after),undefined)

// Into the ring: your brush is seen, an ordinary week changes nothing, dust dulls.
const coat=(shine:number,dirt:number,field=1,did?:[number,number])=>turnedOut({body:{...cold.body,shine,dirt},field,...(did?{did}:{})},after)
assert.deepEqual(coat(50,10),[1,0]);assert.ok(coat(72,4)[0]>1.25);assert.ok(coat(46,38)[0]<.85&&coat(46,38)[1]>.15);assert.ok(coat(46,46,2)[1]>coat(46,46)[1]);assert.equal(coat(50,40,1,[after,1])[1],0)
// What hangs still hangs when the game is opened again.
const c=found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:9},60000),y=c.state!,h=y.horses[0],today=moment(c.season,y.week);keep(y,h,pin(lifeOf(y,h,today),today),today)
const again=checkedState(JSON.parse(JSON.stringify(y)));assert.equal((again.horses[0].record!.life as unknown as {pinned:number}).pinned,today);assert.equal(lifeOf(again,again.horses[0],today).seed,lifeOf(y,h,today).seed)
console.log('monday')
