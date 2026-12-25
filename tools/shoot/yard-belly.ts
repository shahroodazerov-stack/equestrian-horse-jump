// The part of yard-belly.mjs that runs in the page.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {withLite} from '../../web/lite'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {lookOf} from '../../web/wardrobe'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {limber,supple} from '../../web/horse/rig-bend'
import {loose} from '../../web/yard/loose'
export async function go(much=false){
 const [b]=await Promise.all([new GLTFLoader().loadAsync('./horse/body.glb').then(withLite),loadHide(),loadTack(),loadHair()])
 {const c=clone(b.scene).getObjectByName('Thalia') as T.SkinnedMesh;limber(c.skeleton);supple(c)}
 const l=loose(b.scene,{look:{...lookOf(0).horse,bonnet:'none',marks:'none'} as never,who:{seed:3,lively:.4}}),mesh=l.root.getObjectByName('Thalia') as T.SkinnedMesh,g=mesh.geometry,out:string[]=[]
 const names=mesh.skeleton.bones.map(b=>b.name),pos=(g.attributes.rest??g.attributes.position),n=pos.count,v=new T.Vector3()
 const run=(wish:any,tag:string)=>{
  l.pose(3,wish);l.root.updateMatrixWorld(true);mesh.skeleton.update()
  const bins=new Map<string,{y:number,x:number,i:number}>()
  for(let i=0;i<n;i++){const x=pos.getX(i)*mesh.scale.x,y=pos.getY(i)*mesh.scale.y,z=pos.getZ(i)*mesh.scale.z;if(x<-.35||x>.75||y>1.2||y<.75||z<0)continue
   const band=z<.05?0:z<.12?1:2;if(band==2&&z>.17)continue
   mesh.getVertexPosition(i,v);v.applyMatrix4(mesh.matrixWorld);const k=band+'|'+Math.round(x/.05),h=bins.get(k);if(!h||v.y<h.y)bins.set(k,{y:v.y,x:v.x,i})}
  for(const band of [0,1])out.push(tag+' band '+band+': '+[...bins].filter(([k])=>k.startsWith(band+'|')).sort((a,b)=>+a[0].slice(2)-+b[0].slice(2)).map(([k,h])=>(+k.slice(2)*.05).toFixed(2)+':'+h.y.toFixed(3)).join(' '))
  if(tag==='graze'&&much)for(const [k,h] of [...bins].filter(([k])=>k.startsWith('0|')||k.startsWith('1|')).sort((a,b)=>+a[0].slice(2)-+b[0].slice(2))){const w=[0,1,2,3].map(j=>[names[g.attributes.skinIndex.getComponent(h.i,j)],g.attributes.skinWeight.getComponent(h.i,j)] as const).filter(q=>q[1]>.02).map(q=>q[0]+' '+q[1].toFixed(2)).join(', ');out.push(k+' y '+(pos.getY(h.i)*mesh.scale.y).toFixed(3)+' -> '+h.y.toFixed(3)+'  '+w)}
 }
 run({still:1},'stand');run({still:1,reach:new T.Vector3(1.30,.03,.1),near:1,chew:.5},'graze')
 return out.join('\n')
}
