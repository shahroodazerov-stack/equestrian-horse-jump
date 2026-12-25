// The vineyards of Pratoni, the wisteria of Karuizawa and the eye that opens under a roof of leaves: nothing solid where a
// horse, a rider or the lens comes through, nothing tall before a fence, the great view left open, and no jump in the light.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {clearOf,growRooms,head,hides,roomsOf,sightsOf} from '../../web/nature/rooms'
import {wayOf} from '../../web/nature/progress'
import {plantVines,vines,yards} from '../../web/nature/vines'
import {wisteria} from '../../web/nature/wisteria'
import {dimness,lids,opened} from '../../web/nature/eye'

const clock={value:0},horse={value:new T.Vector3()},sun=new T.Vector3(.4,.8,.2),key=new T.Vector3(1,1,1)
// Every corner of what stands there. `loose` is what may be ridden through: leaves, petals, earth.
function free(c:typeof trails[number],root:T.Object3D,r:NonNullable<ReturnType<typeof relief>>,loose:RegExp){
 const clear=clearOf(r),sights=sightsOf(c),way=wayOf(r),wrong=new Set<string>(),p=new T.Vector3();let seen=0;root.updateMatrixWorld(true)
 root.traverse(o=>{if(!(o instanceof T.Mesh)||loose.test(o.name))return;const pos=o.geometry.getAttribute('position');if(o instanceof T.InstancedMesh||!pos)return;seen++
  for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos as T.BufferAttribute,i).applyMatrix4(o.matrixWorld);const x=p.x,v=-p.z,up=p.y-r.height(x,v);if(up<.12||up>head)continue
   if(clear(x,v)<4.45)wrong.add(`${c.name}, metre ${way.nearest(x,v).toFixed(0)}: ${o.name} in the way`);if(up>.45&&i%3===0)for(const s of sights)if(Math.abs(s.gx-x)<60&&Math.abs(s.gv-v)<60&&hides(s,x,v,-.25))wrong.add(`${c.name}, metre ${way.nearest(x,v).toFixed(0)}: ${o.name} before a fence`)}})
 assert.ok(!wrong.size,[...wrong].slice(0,20).join('\n'));return seen
}
for(const c of trails){
 const r=relief(c)!,way=wayOf(r),clear=clearOf(r),sights=sightsOf(c)
 if(yards[c.land!]){
  growRooms(r,[],[],false);const keep:{x:number,v:number,r:number}[]=[],made=plantVines(r,[],keep,[])!;assert.ok(made.at.length>1200,`${made.at.length} vines`)
  const p=new T.Vector3();for(const m of made.at){p.setFromMatrixPosition(m);assert.ok(clear(p.x,-p.z)>5.4,'a vine in the way');for(const s of sights)assert.ok(!hides(s,p.x,-p.z,.3),'a vine before a fence')}
  // Between the two vineyards the town and the aqueduct lie open.
  for(const o of made.at){p.setFromMatrixPosition(o);const m=way.nearest(p.x,-p.z);assert.ok(m<1312||m>1562,`a vine at metre ${m.toFixed(0)} in the great view`)}
  const root=new T.Group();vines(root,r,made,clock,false);assert.ok(free(c,root,r,/^(Vines|Rose|Earth)/)>=2)
 }
 if(roomsOf(c).some(o=>o.name==='Wisteria walk')){const root=new T.Group();wisteria(root,r,clock,horse,sun,key,1,false);assert.ok(root.children.length>4);assert.ok(free(c,root,r,/^(Wisteria|Blue flags|Fall)/)>=1)}
 // The lens opens as an eye does. At the fastest gallop, sixteen metres a second, a picture is never more than a
 // hundredth lighter than the one a sixtieth of a second before.
 const dim=dimness(r),p:[number,number,number]=[0,0,0],whole=way.metres[way.metres.length-1],lit=(m:number)=>{way.point(m,0,p);const d=dim(p[0],-p[1]),t=Math.max(0,Math.min(1,(d-lids.from)/(lids.to-lids.from))),k=t*t*(3-2*t);return opened({open:1,fill:.5,toe:1.7,punch:[1,1]},k).open}
 let was=lit(0),most=0;for(let m=.27;m<whole;m+=.27){const is=lit(m);most=Math.max(most,Math.abs(is-was));was=is}assert.ok(most<.012,`${c.name}: the light jumps by ${most.toFixed(3)} from one picture to the next`)
}
console.log('Fields: vines, wisteria and the eye')
