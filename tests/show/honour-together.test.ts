// The last picture of the evening. Wherever the ring has room for it the two or three of them canter
// side by side before the stand: on free ground, an arm's length apart, close enough to thank each other when
// they do, and with nothing between them and the lens. Whoever follows never rides into them.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {lasts} from '../../web/people/ride-moments'
import {coreFile,newest} from '../../web/riding-core'
import {free} from '../../web/show/ground'
import {also,cleared,emptied} from '../../web/show/honour/crew'
import {together} from '../../web/show/honour/cuts'
import {Reins} from '../../web/show/honour/lap'
import {Marcher,bare,loose} from '../../web/show/honour/march'
import {infront,parade,post,stride} from '../../web/show/honour/place'
import {about} from '../../web/show/honour/round'
import {abreast,apart,company,follows,late,made,needs,picture,place,says} from '../../web/show/honour/together'
import {plant} from './planted'
// You are always on the side of the lens, but for the third, who has one on either side.
assert.deepEqual([company(0,3),company(1,3),company(2,3),company(0,1),company(0,2),company(1,2)],[[1,0],[0,1],[1,0,2],[],[1,0],[0,1]])
// One gesture is over before the next begins, and the last of them has his arm up while the picture is still there.
assert.ok(says.answer+lasts.stand<says.all+.3&&says.all+.18*2+1.4<together.long,'the greetings fit')
const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
let halls=0,paris=0,rings=0,pairs=0,threes=0,near=99,far=0,off=99,slow=99,fast=0,wait=99,wide=0,spent=0
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 if(k&&site!==5||k%2)continue
 const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);const crew=about(c,1)?undefined:emptied(c,1),l=about(c,1)??crew?.lane;if(!l)continue
 const stage=cleared(c,crew??{course:c,lane:l,gone:[],stuff:[]},parade(crew?.course??c,1,3).slots[0]),then=also(c,stage,infront(stage.course,post(stage.course,l,26,56),l,26,56)),name=`${stops[site].city} ${k}`;rings++;if(site===5)halls++
 const all=[0,1,2].map(i=>new Marcher(wasm,bare(c),i,version,3,l,60-i*12,i*23))
 for(const mine of site===5?[0,1,2]:site%2?[1,2]:[1,0]){
  const t0=performance.now(),free_=[company(mine,3),[mine-1,mine]].find(w=>w[0]>=0&&place(then.course,l,w.length)!==undefined),crewed=free_?undefined:made(c,then,l,2),who=free_??(crewed&&(mine?[mine-1,mine]:[1,0])),on=crewed?.crew.course??then.course;spent=Math.max(spent,performance.now()-t0);if(!who)continue
  const {at,inside}=crewed?.spot??place(on,l,who.length)!,first=Math.min(...who);who.length>2?threes++:pairs++;if(site===5)paris++
  assert.ok(at+needs<l.way.length*stride,name)
  const hands=all.map(()=>new Reins(on,l));let back=0
  for(const [i,m] of all.entries()){const q=who.indexOf(i);hands[i].aside=q<0?0:-apart*q;m.put(q<0?i<first?at+follows*(first-i)+needs:at-late-follows*++back:i===first?at:at-late,hands[i].aside)}
  for(let i=0;i<together.long*120;i++){
   // Whoever follows them may still be in the bend. That is no reason for these to wait.
   const slowest=(of:number[])=>Math.min(...of.map(j=>hands[j].most(all[j].at))),level=slowest(who),every=slowest([0,1,2])
   for(const [j,m] of all.entries()){const q=who.indexOf(j);m.tick(q>=0?j===first?undefined:all[first].at:j?all[j-1].at:undefined,()=>{},0,{turn:hands[j].turn(m.at,m.run.s,0,1/120,q>=0?-apart*q:undefined),...(q>=0?abreast(j===first,level,-apart*q):{most:every,gap:loose(j-1===mine)})})}
   const t=i/120
   for(const j of who){const s=all[j].run.s;off=Math.min(off,free(on,s[1],s[2]));slow=Math.min(slow,s[4]);fast=Math.max(fast,s[4]);assert.ok(free(on,s[1],s[2])>.7,`${name}, ${mine}: ${free(on,s[1],s[2]).toFixed(2)} m after ${t.toFixed(1)} s`)}
   const lens=picture(l,all[first].at,who.map(j=>all[j].run.s),16/9,t/together.long,inside);assert.ok(free(on,lens.at[0],-lens.at[2])>.4,`${name}: the lens after ${t.toFixed(1)} s`);wide=Math.max(wide,lens.fov)
   for(const [n,a] of who.entries())for(const b of who.slice(n+1)){
    const p=all[a].run.s,q=all[b].run.s,x=q[1]-p[1],v=q[2]-p[2],side=Math.abs(x*Math.cos(p[3])-v*Math.sin(p[3])),length=Math.abs(x*Math.sin(p[3])+v*Math.cos(p[3]))
    near=Math.min(near,side);assert.ok(side>1.25,`${name}, ${mine}: ${side.toFixed(2)} m from one to the other`)
    // When they look at each other he is there to be looked at.
    if(t>3)far=Math.max(far,length)
   }
   for(const [j,m] of all.entries())if(!who.includes(j))for(const q of who)wait=Math.min(wait,Math.hypot(m.run.s[1]-all[q].run.s[1],m.run.s[2]-all[q].run.s[2]))
  }
 }
}
console.log(`${rings} rings, ${pairs} pairs, ${threes} threes, ${near.toFixed(2)} m apart, ${far.toFixed(2)} m behind after 3 s, free ${off.toFixed(2)}, ${slow.toFixed(1)}-${fast.toFixed(1)} m/s, the others ${wait.toFixed(1)} m away, fov ${wide.toFixed(0)}, looked for ${spent.toFixed(0)} ms`)
// Nine rings of their real size have no straight long enough for it, Bercy and Geneva among them: there the winner rides alone.
assert.ok(pairs+threes>=rings*1.5&&threes>5&&paris===halls*3,`${pairs} and ${threes} in ${rings} rings, ${paris} of ${halls*3} in Paris`);assert.ok(wait>4.6,`${wait}`);assert.ok(far<1.8,`${far}`)
