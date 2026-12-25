// A horse goes the way it is ridden: what one round leaves, who teaches it what, and that
// it goes along with the horse when it is sold.
import {deepStrictEqual as same,ok} from 'node:assert/strict'
import * as K from '../../web/career'
import {desk} from '../../web/career/desk'
import {before,checkedHand,eases,habits,handOf,learn,mend,plain,pricedBy,seen,suits,traits,turns,type Hand,type Turn,worked} from '../../web/career/hand/habit'
import {taught,ways} from '../../tools/career/hands'
import {blank} from '../../web/career/facts'
import {handPart} from '../../web/career/hand/page'

// --- One round after the other ----------------------------------------------------------
{
 let h:Hand|undefined;for(let i=0;i<10;i++)h=learn(h,{pace:1,hand:-1},9)
 ok.ok(h!.pace>seen*1.8&&h!.pace<.85,'Ten rounds make a habit and not the whole of it: '+h!.pace);ok.equal(h!.leg,0,'What a round can’t tell stays as it is');ok.equal(h!.n,10)
 const young=learn(undefined,{leg:1},6),old=learn(undefined,{leg:1},15);ok.ok(young.leg>old.leg,'A young horse learns quicker')
 same(learn(h,{},9),h,'A round with every help on says nothing');same(learn(plain(),{leg:NaN},9),plain())
 let back=h!;for(let i=0;i<10;i++)back=learn(back,{pace:0,hand:0},9);ok.ok(Math.abs(back.hand)<Math.abs(h!.hand)/2,'And it goes again')
 const good=mend({...plain(),hand:-.6,pace:.2},'hand')!;ok.equal(good.hand,-.3);ok.equal(mend({...plain(),pace:.2},'pace')!.pace,0,'It never runs over the middle');ok.equal(mend({...plain(),pace:-.8},'pace')!.pace,-.5)
 {const q:{hand?:Hand}={};worked(q,'leg');ok.equal(q.hand,undefined);ok.equal(handOf(q).leg,0);q.hand={...plain(),leg:-.5};worked(q,'leg',.2);ok.equal(handOf(q).leg,-.3)}
 // It is said once when it is there, and once when a bad one has gone.
 const log:Turn[]=[],told=(k:string)=>log.filter(q=>q.what===k).at(-1);let x:Hand|undefined;for(const z of [...Array(12).fill(-1),...Array(12).fill(.6)]){x=learn(x,{hand:z},9);log.push(...turns(x,told))}
 same(log,[{what:'hand',end:0,did:'came'},{what:'hand',end:0,did:'went'}])
 for(const k of habits)ok.ok(Object.values(eases).includes(k),k+' has a ride at home')
}
// --- What a ride teaches ------------------------------------------------------------------
// The same rider over the same course, once in each way.
{
 const of=(k:string)=>[0,1].map(i=>taught(ways[k],i).felt),mean=(l:ReturnType<typeof of>,k:typeof habits[number])=>(l[0][k]!+l[1][k]!)/2
 const own=of('own'),quick=of('own quick'),slow=of('own slow'),beat=of('own off the beat'),heavy=of('club heavy'),inside=of('own inside rein')
 ok.ok(mean(quick,'pace')>mean(own,'pace')+.4&&mean(own,'pace')>mean(slow,'pace')+.2,'Quick and slow')
 ok.ok(mean(beat,'leg')<-.3&&mean(own,'leg')>.4,'A leg beside the beat');ok.ok(mean(heavy,'hand')<-.6&&mean(own,'hand')>0,'A heavy hand');ok.ok(mean(inside,'turn')<mean(own,'turn')-.5,'The inside rein alone')
 const led=taught(ways.beginner,0).felt;same([led.leg,led.hand,led.turn],[undefined,undefined,undefined],'What a help rides is not the rider’s');ok.ok(led.pace!==undefined)
}
// --- In the career ---------------------------------------------------------------------------
{
 const c=K.found({name:'Ida Berg',team:'GER',rider:0,look:0,horse:'Thalia',hard:1,seed:7},200000);c.cash=200000;const y=c.state!,d=desk(c,y.memory??=blank())
 const list=y.market.filter(h=>h.hand);ok.ok(list.length>2,'Horses that somebody has ridden');ok.ok(y.market.every(h=>h.age>5||!h.hand),'A five-year-old has nothing yet')
 ok.ok(list.some(h=>traits(h.hand).length));same(before(3,1,2),before(3,1,2));ok.ok(checkedHand(before(3,1,2)))
 const i=y.market.findIndex(h=>h.hand&&h.paid<c.cash),was=structuredClone(y.market[i].hand!);if(y.horses.length<K.boxes(y)){ok.ok(d.buy(i).done);const own=y.horses.at(-1)!;same(own.hand,{...was,came:habits.map(k=>was[k])},'It comes along, and what it was stays written')}
 K.checkedState(structuredClone(c.state!))
 const h=y.horses[0],plainly=K.valueOf(h);h.hand={...plain(),leg:.8,hand:.8,turn:.8,n:20};ok.ok(K.valueOf(h)>plainly*1.05&&K.valueOf(h)<plainly*1.1,'A well-ridden horse is worth more');ok.ok(handPart(h).includes('8 %'))
 h.hand={...plain(),leg:-.8,hand:-.8,turn:-.8,n:20};ok.ok(K.valueOf(h)<plainly*.95);ok.ok(suits(h.hand)<0&&pricedBy(undefined)===1);ok.ok(handPart(h).includes('At home'))
}
