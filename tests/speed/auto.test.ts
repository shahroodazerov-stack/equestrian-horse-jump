// What Auto begins with on cards that players have, and what a slow ride teaches it.
import assert from 'node:assert/strict'
import {FrameBudget,parts} from '../../web/budget'
import {autoStep,guess,mayRebuild,meet,simpler} from '../../web/view/auto'
import {presetOf} from '../../web/view/presets'
const cards:[string,0|1|2][]=[
 ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 (0x00002786) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3050 Laptop GPU (0x000025A2) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1060 6GB (0x00001C03) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti (0x00002182) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 (0x00001F82) Direct3D11 vs_5_0 ps_5_0, D3D11)',1],
 ['ANGLE (NVIDIA, NVIDIA GeForce MX250 (0x00001D13) Direct3D11 vs_5_0 ps_5_0, D3D11)',1],
 ['ANGLE (NVIDIA, NVIDIA GeForce 940MX (0x0000134D) Direct3D11 vs_5_0 ps_5_0, D3D11)',2],
 ['ANGLE (NVIDIA, NVIDIA GeForce GT 1030 (0x00001D01) Direct3D11 vs_5_0 ps_5_0, D3D11)',2],
 ['ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)',2],
 ['ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x000046A6) Direct3D11 vs_5_0 ps_5_0, D3D11)',1],
 ['ANGLE (Intel, Intel(R) Arc(TM) 140V GPU (16GB) (0x000064A0) Direct3D11 vs_5_0 ps_5_0, D3D11)',1],
 ['ANGLE (Intel, Intel(R) Arc(TM) B580 Graphics (0x0000E20B) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)',1],
 ['ANGLE (AMD, AMD Radeon 780M Graphics (0x000015BF) Direct3D11 vs_5_0 ps_5_0, D3D11)',1],
 ['ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (AMD, AMD Radeon RX 580 Series (0x000067DF) Direct3D11 vs_5_0 ps_5_0, D3D11)',0],
 ['ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)',1],
 ['ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Pro, Unspecified Version)',0],
 ['ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)',0],
 ['Adreno (TM) 740',2],['Mali-G78',2],['Apple GPU',0],['Something new',0]]
for(const [name,step] of cards)assert.equal(guess(name),step,name)
// A simpler picture means the whole ring anew. Whoever goes once more waits for that after the third
// slow ride only, and the next place or the menu has it after the first.
const asks=(...rides:[late:boolean,stands:boolean][])=>rides.map(q=>mayRebuild(...q))
assert.deepEqual(asks([false,false],[false,true]),[false,false])
assert.deepEqual(asks([true,true],[true,true],[true,true],[false,false]),[false,false,true,false])
assert.deepEqual(asks([true,true],[false,true],[false,false],[false,false]),[false,false,true,false])
assert.deepEqual(asks([true,false]),[true])
const kept=new Map<string,string>()
Object.assign(globalThis,{localStorage:{getItem:(k:string)=>kept.get(k)??null,setItem:(k:string,v:string)=>void kept.set(k,v)}})
const strong=cards[0][0],small=cards[8][0]
meet(strong);assert.equal(presetOf(0,false).name,'cinematic')
assert.ok(simpler());assert.equal(presetOf(0,false).name,'balanced')
assert.equal(presetOf(3,false).name,'cinematic','A choice of the player always stands')
meet(strong);assert.equal(autoStep(),1,'The next start knows it');meet(small);assert.equal(autoStep(),2);assert.equal(simpler(),false)
meet('Something new');assert.equal(autoStep(),0,'Another card starts afresh')
const old=JSON.parse(kept.get('auto-quality')!);kept.set('auto-quality',JSON.stringify({...old,gpu:strong,day:old.day-20}));meet(strong);assert.equal(autoStep(),0,'Two weeks later it tries again')
kept.set('auto-quality','not json');meet(strong);assert.equal(autoStep(),0)
assert.equal(presetOf(0,true).name,'performance')
// Only a ride that stays slow at the lowest resolution counts, not a slow start.
const b=new FrameBudget();let t=1;const ride=(ms:number,n:number)=>{while(n--)b.frame(t+=ms,false,false)}
b.reset(1,false);ride(16.67,400);assert.equal(b.worn,0);ride(45,300);assert.ok(b.worn<10);ride(45,600);assert.equal(b.level,2);assert.ok(b.worn>=10)
b.reset(1,false);assert.ok(b.worn>=10,'The next ride has to see it')
// Slow at every size of the scene: with the fewest points it is still 30 ms and more.
b.worn=0;for(let i=0;i<900;i++)b.frame(t+=20+35*b.part**2,false,false)
assert.equal(b.part,parts.at(-1));assert.ok(b.worn>=10)
// A card that holds 45 pictures a second keeps its picture. A display that is asked for thirty says nothing.
b.reset(1,false);b.worn=0;ride(22,900);assert.equal(b.worn,0)
b.reset(1,false);for(let i=0;i<900;i++)b.frame(t+=45,true,false);assert.equal(b.worn,0)
console.log('auto: ok')
