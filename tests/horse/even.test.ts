// What the player sees between two steps of the ride. The other tests of a pose look at whole ticks alone, and whatever jumped or stood still
// between two of them, or in the very tick in which something changes sides, was seen by nobody but the player. Here a ride is looked at 240 times a second.
import assert from 'node:assert/strict'
import {pictures,uneven,type Shown} from '../../tools/shoot/even'
import {ridden} from '../../tools/shoot/scripted'
import {lifted,newPlant} from '../../web/plant'

const worst=(p:Shown,which:RegExp)=>{const off=uneven(p);let most=0,said='';off.forEach((o,i)=>o.forEach((x,j)=>{if(x>most&&which.test(p.names[j])){most=x;said=`${p.names[j]} by ${x.toFixed(1)} mm at tick ${p.when[i+4]}`}}));return {most,said}}
const body=/^(trunk|belly|croup|r )/
// Metres over the ground from one picture to the next, for a hoof about the time it comes down.
function footfalls(p:Shown,which:string){
 const i=p.names.indexOf(which),y=p.rows.map(r=>r[3*i+1]),out:{tick:number,v:number[]}[]=[]
 for(let k=8;k<y.length-16;k++)if(y[k]-y[k-1]<-.001&&Math.abs(y[k+1]-y[k])<.0008&&y[k]<.11&&y.slice(k,k+12).every(h=>Math.abs(h-y[k])<.004))out.push({tick:p.when[k],v:Array.from({length:20},(_,j)=>{const a=p.rows[k+j-6],b=p.rows[k+j-7]??a;return Math.hypot(a[3*i]-b[3*i],a[3*i+2]-b[3*i+2])})})
 return out
}
// Over two fences, with the landing in which the knee of the leading foreleg was thrown back by four centimetres and the ribs sprang out by one.
{
 const p=await pictures(ridden({rider:'good',seed:7,site:6}),560,800),w=worst(p,body),l=worst(p,/^(fore|hind)/)
 assert(w.most<7,'the body jumps: '+w.said);assert(l.most<11,'a leg jumps: '+l.said)
 let all=0,again=0
 for(const hoof of ['fore hoof L','fore hoof R','hind hoof L','hind hoof R'])for(const {v} of footfalls(p,hoof)){all++;let least=v[4];for(let j=5;j<v.length;j++){if(v[j]>least+.0035){again++;break}least=Math.min(least,v[j])}}
 assert(all>8,`only ${all} footfalls`);assert(again<=1,`${again} of ${all} hooves stop as they touch the ground and set off again`)
}
// At a walk a hoof that has left the ground goes on up. It sank by a centimetre or two and rose again.
{
 const p=await pictures(ridden({rider:'paces'}),800,960),i=p.names.indexOf('hind hoof L'),y=p.rows.map(r=>r[3*i+1]);let dips=0,ups=0
 for(let k=30;k<y.length-20;k++)if(y[k]-y[k-20]>.03&&y[k+20]-y[k]>.004){ups++;let top=0;for(let j=k-20;j<k+20;j++){dips=Math.max(dips,top-y[j]);top=Math.max(top,y[j])}}
 assert(ups>5);assert(dips<.004,`a hoof sinks by ${(1000*dips).toFixed(0)} mm on its way up`)
 const w=worst(p,body);assert(w.most<2.5,'at a walk: '+w.said)
}
// His hands change sides near a halt, and the head of the rider went over by 24 mm with them.
{const w=worst(await pictures(ridden({rider:'paces'}),2380,2430),/^r /);assert(w.most<3,'the rider jumps: '+w.said)}
// Across country, where the bend changes sides on a slope.
{const w=worst(await pictures(ridden({rider:'good',land:203}),540,600),body);assert(w.most<5,'across country: '+w.said)}
// Down from a trot to a walk, and from a canter to a trot. All four feet were in the air for 15 ticks there, and one shot ahead at seven times his speed.
for(const [from,to,v] of [[1180,1230,2],[196,240,4]] as const){
 const p=await pictures(ridden({rider:'balk',seed:60}),from,to),hooves=['fore hoof L','fore hoof R','hind hoof L','hind hoof R'].map(n=>p.names.indexOf(n));let without=0,most=0,fast=0
 for(let k=2;k<p.rows.length;k++){const speed=hooves.map(i=>Math.hypot(p.rows[k][3*i]-p.rows[k-2][3*i],p.rows[k][3*i+2]-p.rows[k-2][3*i+2])*120);without=Math.min(...speed)<.9?0:without+1;most=Math.max(most,without);fast=Math.max(fast,...speed)}
 assert(most<=(v>3?14:6),`no hoof stands for ${most/2} ticks at ${v} m/s`);assert(fast<(v>3?15:11),`a hoof goes at ${fast.toFixed(1)} m/s while he goes at ${v}`)
}
// He steps round on the spot: thirteen ticks from the ground to the ground, and the hoof was still seven centimetres up in the last of them.
{
 const p=newPlant(),core=[0,.003,.011,.023,.037,.051,.060,.064,.060,.051,.037,.023,.011,.003,0];let was=0
 core.slice(1).forEach((h,k)=>{lifted(p,0,h===0,false,h,core[k],false,false,true);const now=h+p.up[0];assert(now-was>-.022,`a hoof is set down from ${(100*was).toFixed(0)} cm in one tick`);was=now})
}
console.log('Even between two steps of the ride')
