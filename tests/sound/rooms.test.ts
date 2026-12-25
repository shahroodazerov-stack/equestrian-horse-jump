// What stands beside the way across the country can be heard: a wood holds the wind back and answers from both hands,
// a lane shuts out the water, a tree goes by on its own side and is over again, and an open field changes nothing.
import {strict as assert} from 'node:assert'
import {trails} from '../../content/country'
import {weather,weatherAt,dry} from '../../web/light/conditions'
import {roomsOf} from '../../web/nature/rooms'
import {bedsOf} from '../../web/sound/air'
import {Along,brush,closeOf,free,leafy,shelter,type Place} from '../../web/sound/rooms'

const list:Place[]=[{kind:'wood',from:100,to:200,near:6},{kind:'hollow',from:300,to:380,near:8},{kind:'open',from:500,to:600,near:9,lone:[[520,-7,'oak',20,1]],line:[['dry',1,6,560,590],['iron',-1,6,540,590]]}]
const wood=closeOf(list,150),lane=closeOf(list,340),tree=closeOf(list,520),wall=closeOf(list,575)
assert.deepEqual(closeOf(list,250),free);assert.deepEqual(closeOf([],10),free)
assert.ok(wood.wood===1&&wood.left===wood.right&&wood.left>.5&&wood.off===6);assert.ok(lane.lane===1&&lane.wood===0&&lane.left>wood.left)
assert.ok(tree.left>.5&&tree.right===0,'the oak stands at his left hand');assert.equal(closeOf(list,530).left,0)
assert.ok(wall.right>.7&&wall.left===0,'a stone wall answers, an iron rail does not')
// It comes and goes over a few metres and never jumps.
for(let m=60;m<640;m+=.25){const a=closeOf(list,m),b=closeOf(list,m+.25);for(const k of ['wood','lane','left','right'] as const)assert.ok(a[k]>=0&&a[k]<=1&&Math.abs(a[k]-b[k])<.13,`${k} jumps at ${m}`)}
assert.ok(shelter(wood)<-5&&shelter(lane)<-5&&shelter(free)===0&&leafy(wood)>5)
assert.ok(brush(tree,13)>.4&&brush(tree,4)<.1&&brush(wood,13)<.05,'one tree is a breath, a wood is not one long one')
// The state of the ride finds its metre, also after a jump in time.
let heard=0
for(const c of trails){
 const R=c.route,way=new Along();let m=0,last=-1
 for(let i=0;i<R.length;i+=6){m=way.at(c,R[i][0]+1,R[i][1]);assert.ok(m>=last-2,`${c.id} goes back at ${i}`);last=m}
 assert.ok(way.at(c,R[40][0],R[40][1])<60);assert.ok(Math.abs(way.at(c,...R[R.length-9] as [number,number])-m)<30)
 const s=[0,R[300][0],R[300][1],0,11],w=weatherAt(dry,0,weather()),out=bedsOf(c,s,w),inside=bedsOf(c,s,w,wood),level=(l:typeof out,b:string)=>l.find(x=>x.bed===b)?.db??-99
 assert.ok(level(inside,'leaves')>level(out,'leaves')+5,c.id);assert.deepEqual(bedsOf(c,s,w,free),out)
 // Every place in the list of the countryside can be heard, and most of the way is still open country.
 const rooms=roomsOf(c);if(rooms.length){
  let close=0,n=0
  for(const p of rooms.filter(p=>p.kind==='wood'||p.kind==='hollow'))assert.ok(closeOf(rooms,(p.from+p.to)/2)[p.kind==='wood'?'wood':'lane']>.9,`${c.id} ${p.name}`)
  for(let q=0;q<m;q+=3){n++;const v=closeOf(rooms,q);if(Math.max(v.left,v.right)>.4)close++}
  assert.ok(close/n>.04&&close/n<.5,`${c.id}: ${close} of ${n}`);heard++;if(process.env.SAY)console.log(c.id,(close/n*100).toFixed(0)+' % close')
 }
}
assert.ok(heard>=4)
console.log(`rooms ok, ${heard} lands with a list of their own`)
