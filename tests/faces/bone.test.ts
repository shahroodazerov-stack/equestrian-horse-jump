// Bone and two halves that differ: a few millimetres, never on the lids, and the strap goes with the jaw.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {boned,bones,moved,sitting} from '../../web/faces/bone'
const way=(k:number,x:number,y:number,z:number,worn=false)=>moved(bones[k],x,y,z,worn,[0,0,0]).map(v=>1000*v),long=(v:number[])=>Math.hypot(...v)
test('nothing lies further away than a finger is wide, and lids, helmet and neck stay',()=>{
 for(let k=0;k<bones.length;k++){
  let most=0;for(let x=-.10;x<.06;x+=.006)for(let y=-.14;y<.10;y+=.006)for(let z=-.09;z<.09;z+=.006)most=Math.max(most,long(way(k,x,y,z)))
  assert.ok(most>1.5&&most<4.8,`${k}: ${most.toFixed(1)} mm`)
  for(const s of [-1,1])for(const [y,z] of [[0,.031],[.007,.031],[-.007,.031],[0,.016],[0,.046]])assert.ok(long(way(k,.012,y,s*z))<.35,`${k}: the lid at ${y} ${s*z} moves ${long(way(k,.012,y,s*z)).toFixed(2)} mm`)
  assert.ok(long(way(k,0,.055,.03))===0&&long(way(k,-.10,-.02,.05))===0&&long(way(k,-.03,-.13,.04))===0)
 }
})
test('no head has two equal halves, and the strap goes with the corner of the jaw',()=>{
 for(let k=0;k<bones.length;k++){
  const l=way(k,-.050,-.077,-.055),r=way(k,-.050,-.077,.055);assert.ok(l[2]<0&&r[2]>0,'Both corners stand out');assert.ok(Math.abs(-l[2]-r[2])>.5,'and not by the same')
  assert.ok(Math.abs(way(k,.045,-.036,0)[2])>1,'The nose stands a little aside')
  assert.ok(Math.abs(way(k,.02,.024,-.03)[1]-way(k,.02,.024,.03)[1])>1.2,'One brow is higher')
  assert.ok(long(way(k,-.050,-.077,.058,true).map((v,i)=>v-way(k,-.050,-.077,.058)[i]))<.3)
 }
})
test('a part keeps its place on the model, and its light stays one long',()=>{
 const ball=new T.SphereGeometry(.075,48,32),rest=ball.attributes.position.clone();for(let i=0;i<rest.count;i++)rest.setXYZ(i,rest.getX(i)/2,rest.getY(i)/2,rest.getZ(i)/2)
 ball.setAttribute('_rest',rest);ball.rotateZ(-.03).translate(.35,.64,0);const was=ball.attributes.position.clone(),sits=sitting(ball)
 assert.ok(Math.abs(sits.turn+.03)<1e-4&&Math.hypot(sits.at[0]-.35,sits.at[1]-.64)<1e-5)
 boned(ball,bones[0],sits);let moved_=0;const p=ball.attributes.position,n=ball.attributes.normal
 for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i)-was.getX(i),p.getY(i)-was.getY(i),p.getZ(i)-was.getZ(i));if(d>1e-4)moved_++;assert.ok(d<.005&&Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5)}
 assert.ok(moved_>100)
})
