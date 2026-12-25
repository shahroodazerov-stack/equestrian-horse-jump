// Whose key is whose: two on one keyboard, two controllers, or one of each.
import assert from 'node:assert/strict'
const pads:{id:string,index:number,connected:boolean,mapping:string,axes:number[],buttons:{pressed:boolean,value:number}[]}[]=[]
const pad=(index:number)=>{const g={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};pads.push(g);return g}
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>pads},configurable:true})
const {defaults}=await import('../../web/controls'),{Hands,Watch,deviceOf,legOf,seatFor}=await import('../../web/race/hands')
const {readFileSync}=await import('node:fs'),{Race,version}=await import('../../web/race/rules'),{presetAids}=await import('../../web/interface/aids'),{coreFile}=await import('../../web/riding-core')
// The letters sit on the left and the arrows on the right, whoever is first.
assert.deepEqual([seatFor('letters',[,]),seatFor('arrows',[,]),seatFor(0,[,]),seatFor(1,[0])],[0,1,0,1])
assert.equal(seatFor('letters',[0,undefined]),1,'The left one has a controller');assert.equal(seatFor('arrows',[undefined,0]),0);assert.equal(seatFor('arrows',['letters','arrows']),undefined);assert.equal(seatFor(2,[0,1]),undefined)
assert.deepEqual(['KeyW','KeyD','ArrowLeft','ArrowDown','Space','Escape'].map(deviceOf),['letters','letters','arrows','arrows',undefined,undefined])
const core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),race=new Race(core,{site:4,tall:100},[0,1],[presetAids.novice,presetAids.novice])
const cfg=structuredClone(defaults),called:string[]=[],of=(d:never,i:0|1)=>new Hands(d,cfg,()=>race.riders[i],a=>called.push(a))
const at=()=>performance.now(),wait=(ms:number)=>new Promise(r=>setTimeout(r,ms))
{// Each has only his own four keys, and all of them reach the horse at once.
 const a=of('letters' as never,0),b=of('arrows' as never,1),both=(code:string,on:boolean)=>{a.key(code,on,at());b.key(code,on,at())}
 both('KeyW',true);both('ArrowRight',true);await wait(120)
 const x=a.input.read(0),y=b.input.read(0)
 assert(x[8]!>0&&x[9]!>0&&x[0]===0,'His leg: '+x);assert(!(y[8]!>0)&&y[0]>0,'His turn: '+y)
 both('KeyW',false);both('ArrowRight',false);both('ArrowDown',true);await wait(260);const z=b.input.read(0),still=a.input.read(0)
 assert(z[3]>0&&!(still[3]>0),'The arrow down pulls for the right one alone: '+z)
 // One press is one yes, and it is his.
 assert(a.yes);assert(!a.yes);assert(!b.yes);assert.equal(b.side,1);assert.equal(b.side,0)
 assert.match(a.mark('jump'),/W/);assert.match(b.mark('jump'),/↑/);assert.equal(legOf('arrows'),'ArrowUp')
 // The keys of the settings are not touched by it.
 assert.deepEqual(cfg.bindings,defaults.bindings);assert.equal(a.motor,-1)
}
{// Two controllers: each rides on his own, however much the other one presses.
 const [g,h]=[pad(0),pad(1)],look=new Watch();assert.deepEqual(look.look(),[]);g.buttons[0]={pressed:true,value:1};assert.deepEqual(look.look(),[0]);assert.deepEqual(look.look(),[]);g.buttons[0]={pressed:false,value:0}
 const a=of(0 as never,0),b=of(1 as never,1),poll=()=>{a.poll(1/60);b.poll(1/60)};poll()
 h.axes[0]=1;h.buttons[0]={pressed:true,value:1};for(let i=0;i<8;i++){poll();await wait(16)}
 const x=a.input.read(0),y=b.input.read(0);assert(x[0]===0&&!(x[8]!>0),'The other one rides for him: '+x);assert(y[0]>.3&&y[8]!>0,'The controller is not heard: '+y)
 assert(!a.yes&&b.yes&&!b.yes);assert.equal(b.side,1);assert.deepEqual([a.motor,b.motor],[0,1]);assert.match(b.mark('jump'),/A/)
 // Gone: that stops the clock, and only for the one whose it was.
 pads.splice(1,1);poll();poll();assert.deepEqual(called,['lost']);assert.equal(b.input.read(0)[0],0,'He turns on without a controller')
}
console.log('Two on the keys, two on controllers: each rides his own horse')
