// The first ride of a horse that was born here. What makes it feel young are its own
// numbers and nothing else, so they are measured here on the riding itself.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {packAssists,presets} from '../../content/ride-events'
import {mountOf,type Mount} from '../../content/horse'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
import {angle,empty,type Controls} from '../../web/sim'
import {birth,cover,parentOf,sireOf} from '../../web/yard/foal'
import {matured,open,teach} from '../../web/yard/growth'
import {HomeRide,firstRide,mounted,outside} from '../../web/yard/homeride'
import {moment,type Life} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {keyOf,stallion,type Register} from '../../web/yard/pedigree'
import {able} from '../../web/yard/record'
import {recordOf} from '../../content/horse'
const V=26;setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));const wasm=new WebAssembly.Module(readFileSync(`public/ride${V}.wasm`))
const own:Register={[keyOf(3)]:['Mare','','']},mare=lifeFor({id:3,look:2,age:9,scope:150,grade:130,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']} as never,5,moment(1,18))
const body=(l:Life,at:number):Mount=>mountOf(able(recordOf({id:1,name:'x',look:l.frame,sex:l.sex,age:3} as never,7),l,at))
let l=birth(cover(sireOf(stallion('wilg')!),moment(1,18),4),parentOf(mare,keyOf(3),moment(1,18)),own).life,green:Mount|undefined
let due=l,when=0
for(let w=0;w<260;w++){const at=l.born+w;l=matured(l,at);const q=open(l,at)[0];if(q?.id==='back'&&!green){green=body(l,at);due=l;when=at}if(q)l=teach(l,q.id,.95,at).life}
const grown=body(mare,moment(1,18))
console.log('green',JSON.stringify(green));console.log('grown',JSON.stringify(grown))
// The same hand on both: once round the outside at the trot, then at the canter.
const track:[number,number][]=[];for(let i=0;i<=200;i++){const a=i/200*Math.PI*2,x=-Math.cos(a),z=-Math.sin(a);track.push([Math.sign(x)*Math.min(38,46*Math.abs(x)),Math.sign(z)*Math.min(52,64*Math.abs(z))])}
export function ride(mount:Mount,help:keyof typeof presets,secs=75,seed=1){
 const h=packAssists(presets[help],V),run=new Run(wasm,mounted(),0,h,0,0,undefined,{version:V,mount,ground:{grip:1,deep:0,seed}}),s=run.s,seen=new Map<number,number>();let at=track.reduce((b,q,i)=>Math.hypot(q[0]+30,q[1]+48)<Math.hypot(track[b][0]+30,track[b][1]+48)?i:b,0)+200,canter=0,asked=0,off:number[][]=[[],[],[]],turn=0,last=0
 for(let t=0;t<120*secs;t++){
  while(true){const [x,y]=track[at%200];if(Math.hypot(x-s[1],y-s[2])>8)break;at++}
  const [x,y]=track[at%200],want=t<120*12?2:3,e=angle(Math.atan2(x-s[1],y-s[2])-s[3]),c=empty();c[6]=h;c[0]=Math.max(-1,Math.min(1,e*1.6));c[1]=.12
  c[5]=(s[5]<want&&t%60===4?1:0)|(help!=='guided'&&s[4]<(want>2?5.5:2.8)&&t%58<16?8:0);if(want===3&&!asked)asked=t;if(s[6]>=3&&!canter)canter=t
  // A pull at one rein, and how long until the way bends.
  run.step(c as Controls,ev=>seen.set(ev.type,(seen.get(ev.type)??0)+1))
  let near=99;for(let i=at-14;i<at+4;i++){const a=track[(i+200)%200],b=track[(i+201)%200],dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((s[1]-a[0])*dx+(s[2]-a[1])*dy)/(dx*dx+dy*dy)));near=Math.min(near,Math.hypot(a[0]+dx*k-s[1],a[1]+dy*k-s[2]))}
  turn+=Math.abs(angle(s[3]-last));last=s[3];if(t>600)off[Math.min(2,Math.floor(t/(40*secs)))].push(near)
 }
 const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
 return {status:s[29],canter:canter?(canter-asked)/120:-1,off:off.map(v=>+mean(v).toFixed(2)),turn:+turn.toFixed(1),v:+s[4].toFixed(1),dist:+s[21].toFixed(0),trust:+s[130].toFixed(2),heat:+s[129].toFixed(2),tank:+s[140].toFixed(2),events:[...seen].map(a=>a.join('x')).join(' ')}
}
// Whether the riding tells a green horse from a grown one. One ride each said yes, by a hand's
// breadth. With other fences in the ring the same ride has other ground under it and said no,
// so it is eight grounds now, and the mean of them. It is written down here and not covered up.
for(const help of ['guided','club'] as const){
 const all=[green!,grown].map(m=>Array.from({length:8},(_,k)=>ride(m,help,75,k+1))),mean=(q:typeof all[0],j:number)=>q.reduce((n,r)=>n+r.off[j],0)/q.length
 for(const [i,q] of all.entries()){console.log(help,i?'grown':'green',[0,1,2].map(j=>mean(q,j).toFixed(2)+' m').join(', '));assert.ok(q.every(r=>!r.status));assert.ok(mean(q,2)<mean(q,0),'It goes straighter at the end')}
 assert.ok(Math.abs(mean(all[0],2)-mean(all[1],2))<.25,'If a green horse ever rides differently, the first ride can say so')
}
// --- Hands off on the way round the outside: over nothing, and nothing ends it.
{
 const h=packAssists(presets.guided,V),run=new Run(wasm,mounted(),0,h,0,0,undefined,{version:V,mount:green!});run.line=outside();run.follow=true;const home=new HomeRide(run)
 for(let t=0;t<120*90;t++){const c=empty();c[6]=h;c[1]=.2;if(run.s[5]<2&&t%60===4)c[5]=1;run.step(c as Controls,e=>home.event(e));home.step()}
 assert.ok(!home.jumps&&!home.rails&&!home.stops&&!home.falls&&!run.s[29]);console.log('Round the outside:',home.seconds.toFixed(0),'s, no fence, no stop')
}
// --- What stays: the entry that opens the box to it, trust, and nothing for less than a minute.
{
 assert.equal(firstRide(due,when,59),undefined);const n=firstRide(due,when,60)!;assert.deepEqual(n.diary.at(-1),[when,'backed']);assert.ok(n.trust>=due.trust+4);assert.equal(firstRide(n,when+1,90),undefined,'There is one first ride')
 for(const quick of [0,50,100])assert.equal(firstRide({...due,nature:[...due.nature.slice(0,4),quick] as never},when,60)!.diary.at(-1)![1],'backed','Nothing goes wrong for good')
}
