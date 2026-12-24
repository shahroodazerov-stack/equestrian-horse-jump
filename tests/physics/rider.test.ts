// The rider's own body: who goes with the horse stays with him, who does not is left
// behind and comes back, and nobody has to tell them.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jump,phases,Seated,type Want} from '../../web/physics/rider'
const module=new WebAssembly.Module(readFileSync('public/world.wasm'))
const calm:Want={ahead:0,side:0,up:.05,grip:1},with_:Want={ahead:.16,side:0,up:.16,grip:1},sit:Want={ahead:0,side:0,up:0,grip:1},behind:Want={...sit,ahead:-.12}
// `early`: seconds before the take-off at which the rider goes with him.
function over(rise:number,go:Want,early:number,rest=calm,until=.15){
 const r=new Seated(module),p=phases(rise);let back=0,hang=0,thump=0,loose=0,end=r.step(rest,jump(-2,rise))
 for(let i=1;i<600;i++){const t=i/120-2;end=r.step(t>-early&&t<p.air+until?go:rest,jump(t,rise));if(t>0){back=Math.min(back,end.ahead);hang=Math.max(hang,end.hang);thump=Math.max(thump,end.thump);loose=Math.max(loose,end.loose)}
  assert.ok(Object.values(end).every(Number.isFinite))}
 return {back,hang,thump,loose,end}
}
const good=over(3.3,with_,.2),late=over(3.3,with_,-.15),still=over(3.3,sit,0,sit),early=over(3.3,with_,.2,sit,-.2),hung=over(3.3,behind,.3,sit),small=over(2,sit,0,sit)
console.log(Object.fromEntries(Object.entries({good,late,early,still,hung,small}).map(([k,r])=>[k,`back ${(-100*r.back).toFixed(0)} cm, reins ${r.hang.toFixed(0)} N, into the saddle ${r.thump.toFixed(2)} m/s, loose ${r.loose.toFixed(2)}`])))
assert.ok(good.back>-.02&&good.hang===0&&good.thump<.1,'with him in time')
assert.ok(late.back<-.05&&still.back<-.1&&hung.back<still.back-.08,'the later, the further behind')
assert.ok(still.hang>20&&hung.hang>120&&hung.hang<=260,'left behind one holds on by the reins')
assert.ok(early.thump>good.thump+.5,'who sits down before he lands falls into his back')
assert.ok(small.back>still.back+.06&&small.hang===0,'a small fence leaves nobody behind')
for(const r of [good,late,still,hung,small])assert.ok(Math.abs(r.end.ahead)<.02&&r.end.loose<.1,'back in balance by themselves')
// A horse that ducks out throws his rider to the other side, a rider without stirrups further.
const duck=(grip:number,a:number)=>{const r=new Seated(module);let most=0;for(let i=0;i<360;i++){const t=i/120-1;const q=r.step({...calm,grip},{ax:0,ay:t>0&&t<.35?a:0,az:0,pitch:0,lean:0});if(t>0&&Math.abs(q.side)>Math.abs(most))most=q.side}return most}
console.log([4,5,6,7].map(a=>[a,+duck(1,a).toFixed(3),+duck(.3,a).toFixed(3)].join(' ')))
assert.ok(duck(1,4)<-.03&&duck(1,4)>-.25&&duck(.3,4)<duck(1,4)*1.2&&duck(1,7)<-.4,`${duck(1,4)} ${duck(.3,4)}`);assert.ok(Math.abs(duck(1,4)+duck(1,-4))<1e-6)
