// Sunday night: after which shows he is seen coming home, which horse it is, and that the
// roll in the straw is one movement that begins and ends on his feet.
import assert from 'node:assert/strict'
import test from 'node:test'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {nightOf} from '../../web/yard/homecoming/rules'
import {kneels,long,roll,rolls} from '../../web/yard/homecoming/rolling'

const you={rows:[{r:[[4,60]]}],horse:7,place:9,prize:0,points:0,falls:[]},they={rows:[{id:'x',r:[[0,60]]}],horse:7,place:0,prize:0,points:0,falls:[]}
const career=(show:{id:string},done:(object|null)[],more:object={})=>({season:1,state:{week:1,log:[],horses:[{id:7,name:'Bright Harbour'},{id:8,name:'Other'}],visit:{season:1,show:show.id,horses:[7],done,next:done.length,...more}}}) as never
const big=(s:(typeof calendar extends (n:number)=>infer R?R:never)[number])=>classes(s).findIndex(k=>k.kind==='grandprix'||k.kind==='final')

test('He is seen coming home after every show at which he went in the Grand Prix, Paris among them',()=>{
 const shows=calendar(1).filter(s=>big(s)>=0);assert.ok(shows.some(s=>s.place==='paris'))
 for(const s of shows){const list=classes(s),i=big(s),n=nightOf(career(s,list.map((_,k)=>k===i?you:null)));assert.equal(n?.horse.id,7,s.id);assert.equal(n!.won,undefined)}
})
test('Nobody is seen who only rode the small classes, watched the others, or is still in the ring',()=>{
 const s=calendar(1).find(s=>s.place==='paris')!,list=classes(s),i=big(s),small=list.findIndex(k=>k.kind!=='grandprix'&&k.kind!=='final');assert.ok(small>=0)
 assert.equal(nightOf(career(s,list.map((_,k)=>k===i?they:null))),undefined)
 assert.equal(nightOf(career(s,list.map(()=>null))),undefined)
 assert.equal(nightOf(career(s,list.map((_,k)=>k===i?you:null),{live:{}})),undefined)
 assert.equal(nightOf(career(s,list.map((_,k)=>k===i?{...you,horse:8}:null))),undefined)
 assert.equal(nightOf(undefined),undefined)
})
test('The roll goes from his feet to his back and up again without a jump',()=>{
 const a=kneels(0);assert.deepEqual([a.front,a.rear,a.roll],[1,1,0])
 let was=rolls(0),over=0;const step=1/240
 for(let t=step;t<long+.4;t+=step){
  const now=rolls(t);over=Math.max(over,now.over)
  now.neck.forEach((v,k)=>assert.ok(Math.abs(v-was.neck[k])<.06,`the neck jumps at ${t.toFixed(2)}`));assert.ok(Math.abs(now.press-was.press)<.08,`the straw jumps at ${t.toFixed(2)}`);was=now
 }
 assert.ok(over>.98&&was.press<.02&&roll.rubs>=2&&long<14)
})
