// One afternoon and evening in Paris: three hours, three lights. The prize-giving is at eight
// after one round and after two, nothing is built for it, and afterwards the hall has the
// light of the ride again.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,tracks,visit} from '../../content/circuit'
import {honourHour,underGlass} from '../../web/light/conditions'
import {moodFor} from '../../web/light/moods'
import {honourLight,lookOf,looks,operators,palace,underPanes} from '../../web/light/palace'
import {spotFor} from '../../web/light/places'
import {beams} from '../../web/sun-shadow'
import {gallery,height} from '../../web/arena/palais-form'
import {parade} from '../../web/show/honour/place'

const paris=stops.findIndex(s=>s.scene==='glass'),ride=(day:number,stage=0)=>visit(tracks[0],paris,0,stops[paris].sand,false,false,underGlass(day,stage))
assert.equal(underGlass(4)!.hour,15);assert.equal(underGlass(4,1)!.hour,18.5);assert.equal(honourHour,20)
assert.deepEqual([[4,0],[4,1],[3,0],[2,0],[1,0]].map(([d,s])=>lookOf(ride(d,s))),['day','dusk','night','grey','day'])
assert.ok(!underPanes(visit(tracks[0],0,0,stops[0].sand,false,false)))

// A bare hall with what lightVenue and venueLight put into it.
function hall(day:number,stage:number){
 const sc=new T.Scene(),c=ride(day,stage),spot=spotFor(c)!,sun=new T.DirectionalLight(new T.Color(...spot.rig!.tint!),spot.rig!.sun),far=new T.DirectionalLight(0xffffff,0),probe=new T.LightProbe(),board=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({color:0x808080}))
 far.name='Distant shadow';probe.name='Diffuse surround';far.castShadow=sun.castShadow=true;sc.add(sun,sun.target,far,far.target,probe,board)
 sc.fog=new T.FogExp2(0xffffff,.0003);sc.userData.white=1.2;sc.userData.exposure=1.4;sc.userData.ambient=.5;sc.userData.mood=moodFor(c)
 return {sc,sun,far,board,part:palace(sc,c,sun,true)!}
}
const at=new Float32Array(80);at[1]=-20;at[2]=10
const seen=(h:ReturnType<typeof hall>)=>{h.part.update!(at);const {sc,sun,far,board}=h,left=sc.getObjectByName('Lamps on the left') as T.DirectionalLight;return {sun:sun.intensity,left:left.intensity,fog:(sc.fog as T.FogExp2).density,far:far.color.toArray(),hour:sc.userData.hour,open:sc.userData.mood.open,paint:board.material.color.r,lamps:sc.getObjectByName('Lamp faces')!.visible,lights:sc.children.filter(o=>o instanceof T.DirectionalLight).length,things:sc.children.length}}
for(const stage of [0,1]){
 const h=hall(4,stage),ridden=seen(h)
 assert.equal(ridden.hour,stage?18.5:15);assert.equal(ridden.lamps,!!stage)
 const back=honourLight(h.sc),prize=seen(h)
 assert.equal(prize.hour,20,'the prize-giving is at eight after '+(stage+1)+' rounds')
 assert.equal(prize.things,ridden.things,'nothing is built');assert.equal(prize.lights,3,'and no light comes or goes, or every shader would be made again')
 // The beam stands on him, two metres wide, and the house has a third of its light at most.
 assert.deepEqual(prize.far,[-20,-10-operators.beam,-10]);assert.ok(operators.beam<beams.wide)
 assert.ok(prize.paint<ridden.paint*.4&&prize.sun>1.5&&prize.left>1.5)
 // Where the line stands before the great stair, the first lamp looks him in the face, at an
 // angle and from no higher than his peak allows, and the second comes from behind.
 const {slots:[first]}=parade(visit(coursesAt(paris)[2],paris,0,stops[paris].sand,false,false,underGlass(4,stage)),1,3),there=new Float32Array(80);there[1]=first.at[0];there[2]=first.at[1];h.part.update!(there)
 const face=new T.Vector3(Math.sin(first.yaw),0,-Math.cos(first.yaw)),from=(l:T.DirectionalLight)=>l.position.clone().sub(l.target.position).normalize(),way=from(h.sun),left=from(h.sc.getObjectByName('Lamps on the left') as T.DirectionalLight)
 assert.ok(way.dot(face)>.6&&way.dot(face)<.85&&way.y>.35&&way.y<.65,'from the front: '+way.toArray().map(v=>v.toFixed(2)))
 // At most so far to one side that the peak still lies between the lamp and his eyes, wherever they stand.
 for(const [x,y,yaw] of [[first.at[0],first.at[1],first.yaw],[0,25,Math.PI],[8,27,2.83]]){
  const stood=new Float32Array(80);stood[1]=x;stood[2]=y;stood[3]=yaw;h.part.update!(stood)
  const l=from(h.sun),off=Math.abs(Math.asin((l.x*Math.cos(yaw)+l.z*Math.sin(yaw))/Math.hypot(l.x,l.z)))*180/Math.PI;assert.ok(off<20,`the lamp is ${off.toFixed()} degrees beside his nose`)
 }
 assert.ok(left.dot(face)<-.6&&left.x*way.x<0,'and one from behind, over the other shoulder: '+left.toArray().map(v=>v.toFixed(2)))
 // Both sit on something that is there: under the vault, on a truss and on a wall.
 for(const [x,y,z] of [operators.front,operators.right,operators.back])assert.ok(y<height(x)-1&&Math.abs(x)<gallery.d[1]&&z>-gallery.d[0])
 // On the lap each lamp has one horse: the player, who came second, and the winner in front of him.
 {
  const far=h.far,second=h.sc.getObjectByName('Lamps on the left') as T.DirectionalLight,guest=new T.Object3D(),body=new T.Object3D(),bone=new T.Bone()
  guest.name='Placed 1';body.name='Thalia';bone.name='Spine';Object.assign(body,{skeleton:{bones:[bone]}});bone.position.set(19,1.2,-30);guest.add(body,bone);h.sc.add(guest);guest.updateMatrixWorld(true)
  // He rides towards the great stair, and the man above the stair has him in the face.
  const lap=new Float32Array(80);lap[1]=19;lap[2]=18;lap[3]=0;lap[4]=6;h.part.update!(lap)
  const on=(l:T.DirectionalLight)=>[l.target.position.x,l.target.position.z]
  assert.deepEqual([on(second),on(h.sun)],[[19,-18],[19,-30]]);assert.ok(from(second).z<-.6,'from the front')
  assert.deepEqual(far.color.toArray(),[19,-20-operators.lap,-30]);assert.deepEqual([far.shadow.bias,far.shadow.normalBias],[19,-18],'the second pool')
  // He keeps his lamp round the bend, and all of it is gone with the prize-giving.
  lap[3]=Math.PI;h.part.update!(lap);assert.deepEqual(on(second),[19,-18])
  h.sc.remove(guest);back();assert.deepEqual([far.shadow.bias,far.shadow.normalBias],[0,0]);honourLight(h.sc)
 }
 h.part.update!(at)
 back();const after=seen(h)
 assert.ok(Math.abs(after.paint-ridden.paint)<1e-6);assert.deepEqual({...after,paint:0},{...ridden,paint:0},'the replay has the light of the ride')
 h.part.dispose!()
}
// The lamps burn in two of the three, and only at dusk does the sky behind the glass give light.
const lum=(v:readonly number[])=>.2126*v[0]+.7152*v[1]+.0722*v[2]
assert.ok(lum(looks.day.pane.zenith)>4*lum(looks.dusk.pane.zenith)&&lum(looks.dusk.pane.zenith)>10*lum(looks.honour.pane.zenith))
assert.ok(looks.dusk.pane.zenith[2]>2*looks.dusk.pane.zenith[1],'blue')
honourLight(new T.Scene())()
// What hangs high throws its shade only into the map that knows a wide edge. A fence is in both.
for(const stage of [0,1]){
 const c=ride(4,stage),sc=new T.Scene(),box=(from:number,to:number)=>{const m=new T.Mesh(new T.BoxGeometry(1,to-from,1).translate(0,(from+to)/2,0),new T.MeshStandardMaterial());m.castShadow=true;sc.add(m);return m}
 const speakers=box(21,25),body=box(0,25),fence=box(0,1.6),linen=box(24,40);linen.name='White cloth';linen.castShadow=false;linen.userData.noShadow=true
 palace(sc,c,new T.DirectionalLight(),true)
 assert.equal(speakers.castShadow,false);assert.ok(body.castShadow&&body.customDepthMaterial,'one body from the floor to the ribs asks at each point')
 assert.ok(fence.castShadow&&!fence.customDepthMaterial);assert.equal(!!linen.customDepthMaterial,!stage,'the sun comes through the linen by day')
}
console.log('Paris, three hours: ok')
