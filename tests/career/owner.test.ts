// A horse that is not yours, through the pages of the game itself: the lorry
// takes it when the week is over, no money moves, and the books say so.
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {stamp} from '../../web/rivals'
import {blank} from '../../web/career/facts'
import {all,left,rounds,seasonOf} from '../../web/career/memory'
import {settle} from '../../web/career/story'
import {pages} from '../../web/career/notebook'
import {talker} from '../../web/career/talk'

const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),y=c.state!,m=blank();m.ids={halvard:1,luana:2,valentin:3}
m.horses[1]={name:'Paperboat',sex:1,look:0,born:-7,from:'home'}
let drawn=0;const talk=talker({life:()=>c,memory:()=>m,store(){},redraw(){drawn++}})
// She comes with a letter, and the horse stands in the box when you have said August.
c.season=2;y.week=9;m.facts.push({k:'vow',at:stamp(1,9),id:1,to:'philippa',what:'clear',until:stamp(1,34),h:9,place:'dublin'},{k:'kept',at:stamp(1,28),vow:1});m.horses[9]={name:'Waveney',sex:0,look:1,born:-6,from:'philippa',owner:'philippa'};m.next=2;m.facts.unshift({k:'said',at:stamp(1,3),scene:'dream',who:'hanneke',answer:0,take:0})
const html=talk.at(['morning','plan','letter','market']);ok.ok(/data-who="philippa"/.test(html)&&/data-act="c-say1"/.test(html),html);talk.answer(0)
const q=y.horses[1];ok.ok(q&&y.horses.length===2&&m.horses[q.id].owner==='philippa'&&drawn===1);const v=all(m,'vow').at(-1)!;ok.deepEqual([v.what,v.h,seasonOf(v.until)],['dublin',q.id,2])
// August goes by. The letter says Thursday, and on Thursday the box is empty.
for(const w of [12,16])m.facts.push({k:'round',at:stamp(2,w),place:'rome',level:1,cls:'clock',tall:120,stage:0,h:q.id,fresh:90,end:1,faults:4,time:60,limit:70})
y.week=36;m.facts.push(...settle(m,stamp(2,36)));const cash=c.cash,sums=y.sums.horses??0
ok.ok(/Thursday/.test(talk.at(['morning','plan','letter','market'])));talk.answer(1);ok.equal(y.horses.length,2,'Not while the page is open');ok.equal(y.deals?.length,1)
talk.settleDeals();ok.equal(y.horses.length,1);ok.equal(y.deals,undefined);ok.equal(c.cash,cash);ok.equal(y.sums.horses??0,sums,'The books show no sale')
const t=left(m,q.id)!;ok.deepEqual([t.what,t.to,t.price],['sold','philippa',0]);ok.ok(rounds(m,{h:q.id}).length===2&&/gone|sleep|last|other|starts|headcollar|Times|times/i.test(JSON.stringify(pages(m,q.id).at(-1))),JSON.stringify(pages(m,q.id).at(-1)))
// What nobody decides happens when it is said: ten weeks are over, and the leg is sound.
c.season=3;y.week=20;m.facts.push({k:'body',at:stamp(3,9),h:1,what:'hurt',weeks:10});ok.ok(!all(m,'body').some(b=>b.what==='sound'))
ok.ok(/data-who="tomek"/.test(talk.at(['morning','plan','letter','market'])));ok.deepEqual(all(m,'body').at(-1),{k:'body',at:stamp(3,20),h:1,what:'sound'});const n=m.facts.length;talk.at(['morning','plan','letter','market']);ok.equal(m.facts.length,n,'And only once')
console.log('Owner: a horse came with a date, and left without a sale')
