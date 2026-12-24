// The man with the watch at the start box: one word a second, never while somebody else
// speaks, and not one word more once the horse is on its way.
import {strict as assert} from 'node:assert'
import {Starter} from '../../web/show/ring/box'

const signs:{textContent:string,parentElement:unknown,remove():void,setAttribute():void}[]=[],hud={append(e:{parentElement:unknown}){e.parentElement=hud}} as unknown as Element
globalThis.document={createElement(){const e={textContent:'',className:'',parentElement:undefined as unknown,remove(){e.parentElement=undefined},setAttribute(){}};signs.push(e);return e}} as unknown as Document
const said:string[]=[],voice={async say(c:string,_:unknown,near?:boolean){assert.ok(near,'not through the horns');said.push(c)},quiet(){said.push('quiet')}}
function box(frames:number,o:{free?:(t:number)=>boolean,waiting?:(t:number)=>boolean,aloud?:boolean}={}){
 said.length=0;signs.length=0;const s=new Starter(voice,()=>o.aloud!==false),seen:[number,string][]=[];s.begin()
 for(let t=0;t<120*14;t+=frames){s.step(t,o.waiting?.(t)??true,o.free?.(t)??true,hud);const e=signs.at(-1),w=e?.parentElement?e.textContent:'-';if(w!==(seen.at(-1)?.[1]??'-'))seen.push([t,w])}
 return {seen,words:said.join(' ')}
}
const all='five four three two ones go',easy=box(1)
assert.equal(easy.words,all);assert.deepEqual(easy.seen.map(q=>q[1]),['5','4','3','2','1','','-'])
for(let i=1;i<6;i++)assert.equal(easy.seen[i][0]-easy.seen[i-1][0],120,'one a second')
// Sixty pictures a second, or twelve.
assert.equal(box(2).words,all);assert.equal(box(10).words,all)
// The commentators have not finished: he waits for them.
assert.ok(box(1,{free:t=>t>500}).seen[0][0]>500)
// He sets off at three. Nothing comes after that, and the sign is gone.
const early=box(1,{waiting:t=>t<330});assert.equal(early.words,'five four three quiet');assert.equal(early.seen.at(-1)![1],'-')
// Whoever goes before the first word hears none.
assert.deepEqual(box(1,{waiting:t=>t<20}),{seen:[],words:''})
// Without the voices the numbers still stand there.
const mute=box(1,{aloud:false});assert.equal(mute.words,'');assert.equal(mute.seen.length,7)
console.log('start box ok')
