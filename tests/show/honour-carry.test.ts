// A fence that the crew carries out before the prize-giving is gone with its posts, also when one
// of its wings still rocks from the last touch, and it stands there again afterwards as it was.
import {strict as assert} from 'node:assert'
import {BufferAttribute,BufferGeometry,Group,Mesh,MeshStandardMaterial,Scene} from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {rockWings} from '../../web/arena/fence-rock'
import type {Rails} from '../../web/rail-motion'
import {carry} from '../../web/show/honour/carry'

// No page here, and no ground that is painted.
Object.assign(globalThis,{HTMLCanvasElement:class{}})
const c=visit(coursesAt(0)[0],0,0,stops[0].sand),[here,there]=c.g.filter(g=>g.k)
// Two fences with one post each beside them, in the one mesh in which a place keeps its wings.
const scene=new Scene(),border=new Group();border.name='Flower border';scene.add(border)
const corners=[here,there].flatMap(g=>[0,.8,1.6].flatMap(y=>[g.p[0]+g.d[1]*(g.w/2+.3),y,-g.p[1]+g.d[0]*(g.w/2+.3)]))
const mesh=new Mesh(new BufferGeometry(),new MeshStandardMaterial());mesh.name='Planters';mesh.userData.wings=true;border.add(mesh)
const at=new BufferAttribute(new Float32Array(corners),3);mesh.geometry.setAttribute('position',at)
const fences=[here,there].map((g,i)=>{const o=new Group();o.userData.fence=true;o.position.set(g.p[0],0,-g.p[1]);o.rotation.y=-Math.atan2(g.d[0],g.d[1]);o.userData.spans=[{from:3*i,count:3,which:0}];scene.add(o);return o})
scene.updateMatrixWorld(true)
const rock=fences.map((o,i)=>rockWings(o,i,3.6,0)),leans=(by:number)=>({wing:()=>by}) as unknown as Rails
const was=Float32Array.from(at.array),same=(a:ArrayLike<number>,b:ArrayLike<number>,text:string)=>{for(let k=0;k<b.length;k++)assert.ok(Math.abs(a[k]-b[k])<1e-4,text)}
// What the card holds after a picture: only the pieces that were sent, or everything without one.
const card=Float32Array.from(at.array)
const drawn=()=>{if(!at.updateRanges.length)card.set(at.array);for(const r of at.updateRanges)card.set(at.array.slice(r.start,r.start+r.count),r.start);at.clearUpdateRanges()}

rock.forEach(f=>f(leans(.05),10));drawn();assert.ok(Math.abs(card[6]-was[6])+Math.abs(card[8]-was[8])>.05,'the wing leans')
// In one and the same picture the other wing comes to rest and the crew carries the first one out.
const back=carry(scene,{course:c,gone:[here],stuff:[]});rock.forEach(f=>f(leans(0),11));drawn()
assert.ok([1,4,7].every(k=>card[k]<-50),'the post is gone from the picture');same(card.slice(9,18),was.slice(9,18),'the other fence stands')
rock.forEach(f=>f(undefined,400));drawn();assert.ok([1,4,7].every(k=>card[k]<-50),'and stays away')
back();rock.forEach(f=>f(leans(0),401));drawn();same(card,was,'both stand as they stood')
console.log('A fence that is carried out takes its posts along, also a wing that still rocks')
