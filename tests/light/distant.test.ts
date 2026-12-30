// The large shadow of an arena is drawn while a picture of the empty sky is made. Nothing may be drawn into that picture,
// also nothing that three.js never culls: it was up to 700,000 triangles, 122 times in a gallop. The shadow stays the same,
// the lamps stay the same, or every shader would be looked up anew, and nothing is left behind in the scene.
import assert from 'node:assert/strict'
import * as T from 'three'
import {distantSun} from '../../web/sun-shadow'
const sc=new T.Scene(),plain=()=>new T.MeshStandardMaterial(),box=()=>new T.BoxGeometry(1,1,1)
const add=<O extends T.Object3D>(o:O,name:string)=>{o.name=name;sc.add(o);return o}
add(new T.Mesh(box(),plain()),'stand').position.set(20,3,0)
const crowd=add(new T.InstancedMesh(box(),plain(),4),'crowd');crowd.frustumCulled=false
const grass=add(new T.Mesh(box(),new T.MeshStandardMaterial({transparent:true})),'grass');grass.frustumCulled=false
const horse=add(new T.Mesh(box(),plain()),'horse');horse.frustumCulled=false;horse.castShadow=true
const fence=add(new T.LOD(),'fence');fence.addLevel(new T.Mesh(box(),plain()),0);fence.addLevel(new T.Mesh(box(),plain()),40);fence.levels[1].object.name='far fence'
const near=add(new T.DirectionalLight(),'near');near.castShadow=true;const sky=add(new T.HemisphereLight(),'sky')
const gone=add(new T.PointLight(),'gone');gone.layers.mask=0
const far=distantSun(sc,new T.Vector3(.5,.8,.2),1024,{x:60,z:60,mid:0,moving:false})
// What WebGLRenderer.render asks of each thing, in the order in which it asks, and what WebGLShadowMap does.
const said={drawn:[] as string[],lamps:[] as string[],shadow:[] as string[],maps:[] as string[],renders:0}
const seen=(o:T.Object3D,cam:T.Camera,frustum:T.Frustum)=>!o.frustumCulled||frustum.intersectsObject(o),frustumOf=(c:T.Camera)=>new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
const r={target:null as T.WebGLRenderTarget|null,getRenderTarget(){return this.target},setRenderTarget(t:T.WebGLRenderTarget|null){this.target=t},
 shadowMap:{render(lights:T.DirectionalLight[],scene:T.Scene,cam:T.Camera){
  for(const l of lights){
   if(!l.shadow.autoUpdate&&!l.shadow.needsUpdate)continue
   said.maps.push(l.name);l.shadow.updateMatrices(l);const f=l.shadow.getFrustum()
   const walk=(o:T.Object3D)=>{if(!o.visible)return;if(o.layers.test(cam.layers)&&o instanceof T.Mesh&&o.castShadow&&seen(o,cam,f))said.shadow.push(o.name);o.children.forEach(walk)};walk(scene)
   l.shadow.needsUpdate=false
  }}},
 renderBufferDirect(_:T.Camera,o:T.Object3D){said.drawn.push(o.name)},
 render(scene:T.Scene,cam:T.Camera){
  said.renders++;scene.updateMatrixWorld();const lights:T.Light[]=[],f=frustumOf(cam)
  const walk=(o:T.Object3D)=>{if(!o.visible)return;if(o.layers.test(cam.layers)){if(o instanceof T.LOD)o.update(cam);else if(o instanceof T.Light)lights.push(o);else if(o instanceof T.Mesh&&seen(o,cam,f))this.renderBufferDirect(cam,o)}o.children.forEach(walk)};walk(scene)
  said.lamps=lights.map(l=>l.name);this.shadowMap.render(lights.filter(l=>l.castShadow) as T.DirectionalLight[],scene,cam)
 }}
const before=()=>JSON.stringify([...sc.children].map(o=>[o.name,o.layers.mask,o.visible,o.castShadow,(o as T.DirectionalLight).shadow?.autoUpdate])),was=before(),fill=r.shadowMap.render,draw=r.renderBufferDirect
far.render(r as unknown as T.WebGLRenderer,[horse])
assert.equal(said.renders,1);assert.deepEqual(said.drawn,[],'nothing is drawn into the picture of the sky')
assert.deepEqual(said.lamps,['near','sky','Distant shadow'],'all lamps that light the scene, and none that is switched off')
assert.deepEqual(said.maps,['Distant shadow'],'the closer map waits for the pair')
assert.deepEqual(said.shadow.sort(),['crowd','far fence','stand'],'everything that stands still, the fences as from far away')
assert.equal(before(),was,'the scene is as it was');assert.equal(r.shadowMap.render,fill);assert.equal(r.renderBufferDirect,draw,'the next picture is drawn as always');assert.equal(r.target,null)
far.render(r as unknown as T.WebGLRenderer,[horse]);assert.equal(said.renders,1,'and only once')
near.shadow.needsUpdate=true;far.stale();far.render(r as unknown as T.WebGLRenderer,[horse]);assert(said.renders===2&&near.shadow.needsUpdate,'a map that waits to be drawn still waits')
// Trees that come to hand after the first map get their shadow at once and not 25 metres further on.
{const land=distantSun(new T.Scene(),new T.Vector3(.5,.8,.2),1024,{x:86,z:86,mid:0,moving:true}),other={...r,initRenderTarget(){},clear(){}} as unknown as T.WebGLRenderer,go=()=>{const n=said.renders;land.render(other,[],0,0);return said.renders-n}
 assert.equal(go(),1);assert.equal(go(),0);land.arrived();assert.equal(go(),1,'the trees that came late are drawn into the map');assert.equal(go(),0)}
console.log('distant shadow: ok')
