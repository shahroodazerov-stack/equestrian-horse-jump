// The eye that leans in to the hand: it comes near enough, it rests while the
// strokes are short, it never goes fast, and with reduced motion nothing sways.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {eye,nearness} from '../../web/yard/barn/eye'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),dt=1/60
const run=(still:boolean)=>{
 const e=eye(2),was=V(),look=V();let t=0,most=0,turn=0,path=0,swing=0
 // The hand strokes twenty centimetres to and fro, and after ten seconds half a metre farther along.
 for(let i=0;i<60*20;i++){
  t+=dt;const x=.10*Math.sin(t*5)+(t>10?.5:0),hand=V(x,1.4,-.28),lens={from:V(0,1.55,-1.1),to:V(.1,1.4,-.12),fov:57,open:.01,focus:.9}
  e.see(dt,lens,{hand,mind:1,still});e.close(dt,lens,{hand,by:1,...nearness(.66,50,16/9),still})
  const ahead=lens.to.clone().sub(lens.from).normalize();if(i){const d=lens.from.distanceTo(was);most=Math.max(most,d/dt);turn=Math.max(turn,ahead.angleTo(look)/dt);if(t>7&&t<10)path+=d;if(t>17)swing+=d}
  was.copy(lens.from);look.copy(ahead)
  if(Math.abs(t-9.9)<dt/2||Math.abs(t-19.9)<dt/2){const far=lens.from.distanceTo(hand);assert.ok(far>.56&&far<.80,`the eye is ${far.toFixed(2)} m from the hand`);assert.ok(Math.abs(lens.focus!-far)<.06,'sharp is the hand')}
 }
 return {most,turn:turn*180/Math.PI,path:path/3,swing:swing/3}
}
const free=run(false),calm=run(true);console.log('metres a second at most',free.most.toFixed(3),calm.most.toFixed(3),'degrees a second',free.turn.toFixed(1),calm.turn.toFixed(1),'while it strokes',free.path.toFixed(4),calm.path.toFixed(4),calm.swing.toFixed(4))
assert.ok(free.most<.75&&free.turn<26,'slow enough for everybody')
assert.ok(calm.path<.002&&calm.swing<.002,'with reduced motion the eye stands still while the hand works')
assert.ok(free.path<.05,'short strokes do not pull the eye along')
assert.ok(nearness(.66,50,.46).near>.95,'upright one keeps farther back')
