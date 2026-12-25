// The clock of the graphics card: asks now and then, never waits, and does nothing where it gets no answer.
import assert from 'node:assert/strict'
import {CardClock} from '../../web/view/card'
// A card that answers `late` pictures afterwards, and complains if two questions are open at once.
function card(late=2,has=true){
 const o={now:0,work:0,running:undefined as {from:number,to?:number,at:number}|undefined,made:0,gone:0,disjoint:false,deaf:false}
 const gl={createQuery:()=>{o.made++;return {} as Record<string,number>},deleteQuery:()=>{o.gone++},
  beginQuery:(_:number,q:Record<string,number>)=>{assert.ok(!o.running,'two questions at once');q.from=o.work;o.running=q as never},
  endQuery:()=>{assert.ok(o.running);const q=o.running as unknown as Record<string,number>;q.to=o.work;q.at=o.now;o.running=undefined},
  getQueryParameter:(q:Record<string,number>,k:number)=>k===0x8867?!o.deaf&&o.now-q.at>=late:(q.to-q.from)*1e6,getParameter:()=>o.disjoint,isContextLost:()=>false,
  getExtension:()=>has?{TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}:null}
 return {o,clock:new CardClock(gl as never,5)}
}
{
 const {o,clock}=card();for(let i=0;i<60;i++){o.now++;assert.equal(clock.of(()=>{o.work+=12;return i}),i)}
 assert.equal(clock.ms,12);assert.ok(o.made<=16,'it asks in every picture');assert.ok(o.made-o.gone<=2,'questions pile up')
 clock.forget();assert.equal(clock.ms,undefined);assert.equal(o.made,o.gone)
}
{const {o,clock}=card(2,false);for(let i=0;i<30;i++)clock.of(()=>o.work++);assert.ok(!clock.works&&clock.ms===undefined&&o.made===0,'a browser without the times')}
{const {o,clock}=card();o.disjoint=true;for(let i=0;i<60;i++){o.now++;clock.of(()=>{o.work+=12})}assert.equal(clock.ms,undefined,'times that are not right were taken')}
{const {o,clock}=card();o.deaf=true;for(let i=0;i<900;i++){o.now++;clock.of(()=>{o.work+=12})}assert.ok(o.made-o.gone<=3,'a card that never answers')}
// A picture that fails must leave nothing open, or the next question is an error.
{const {o,clock}=card();for(let i=0;i<20;i++){o.now++;try{clock.of(()=>{throw Error('no')})}catch{/* as meant */}}assert.ok(!o.running)}
// Taken apart: each surface has its own time, and a picture inside a picture is part of it.
{
 const {o,clock}=card(),targets={setRenderTarget:(n:string)=>{on=n}};let on=''
 for(let i=0;i<40;i++){o.now++;clock.of(()=>{targets.setRenderTarget('shadow');o.work+=3;clock.of(()=>{o.work+=1});targets.setRenderTarget('scene');o.work+=9},{targets:targets as never,name:()=>on})}
 const mid=(k:string)=>clock.steps.get(k)!.sort((a,b)=>a-b)[1];assert.equal(mid('shadow'),4);assert.equal(mid('scene'),9)
}
console.log('card: ok')
