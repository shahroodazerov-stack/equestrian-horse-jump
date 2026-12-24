// Paint, signs and small helpers that every part of a venue uses.
import * as T from 'three'
import {Course,groundAt} from '../../content/courses'
import {canvasTexture,mesh,V} from '../mesh'
export const white=0xfffbeb,navy=0x0e2e58,blue=0x1156ac,gold=0xd5a34c,red=0xbf2e25,stone=0xcdc5b5,metal=0x9da5aa
export const {sin,cos,PI:pi}=Math
export const field=(course:Course,x:number,z:number)=>course.mode===2?groundAt(course,x,-z):0
export function sign(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void,lit=true){
 let map=canvasTexture(w,h,draw);return lit?new T.MeshStandardMaterial({map,side:T.DoubleSide}):new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
export function plane(r:T.Object3D,c:T.Material,w:number,h:number,x:number,y:number,z:number){
 let o=mesh(r,new T.PlaneGeometry(w,h),c,x,y,z);o.castShadow=false;return o
}
export function plaque(r:T.Group,text:string,x:number,y:number,z:number,size=.45){
 let m=sign(192,160,c=>{c.fillStyle='#fffaef';c.fillRect(0,0,192,160);c.fillStyle='#122749';c.textAlign='center';c.font='bold '+(text.length>2?52:112)+'px sans-serif';c.fillText(text,96,text.length>2?102:120)})
 m.side=T.FrontSide
 plane(r,m,size*1.2,size,x,y,z)
 plane(r,m,size*1.2,size,x,y,z-.003).rotation.y=pi
}
export const stripe=(amber=false)=>sign(2048,192,c=>{
 let grad=c.createLinearGradient(0,0,2048,0);grad.addColorStop(0,'#113b8c');grad.addColorStop(.7,'#006ec7');grad.addColorStop(1,'#0b4bb9');c.fillStyle=grad;c.fillRect(0,0,2048,192)
 for(let i=0;i<9;i++){c.strokeStyle=i===8?'#f5bb46':'#ffffff44';c.lineWidth=i===8?5:2;c.beginPath();c.moveTo(0,185-i*7);c.bezierCurveTo(480,172+i*26,490,-102+i*17,910,8+i*14);c.stroke()}
 if(amber){
  const sun=c.createLinearGradient(0,0,2048,0);sun.addColorStop(0,'#eaa020');sun.addColorStop(.6,'#facc54');sun.addColorStop(1,'#ecae29')
  c.fillStyle=sun;c.fillRect(0,0,2048,192)
  for(let i=0;i<5;i++){c.strokeStyle='#fff2bb77';c.lineWidth=3;c.beginPath();c.moveTo(0,30+10*i);c.bezierCurveTo(780,355-i*30,1340,-10*i,2048,87);c.stroke()}
 }else{c.textAlign='center';c.fillStyle='#fff9ee';c.font='bold 82px sans-serif';c.fillText('M A R K O P O U L O',1480,121)}
 for(let i=0;i<20;i++){c.fillStyle='#ffffff15';c.fillRect(102.4*i,0,2,192)}
})
// Group instances by location for view-frustum culling and shorter field submissions.
export function cells(sc:T.Object3D,geo:T.BufferGeometry,items:number[][],size=140){
 let blocks=new Map<string,number[][]>()
 for(let a of items){const k=Math.floor(a[0]/size)+'/'+Math.floor(a[2]/size)
  if(!blocks.has(k))blocks.set(k,[])
  blocks.get(k)!.push(a)}
 for(let values of blocks.values()){
   const m=instances(sc,geo,values);m.computeBoundingSphere();m.userData.cell=true
 }
}
export function instances(sc:T.Object3D,geo:T.BufferGeometry,items:number[][]){
 let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:!!geo.attributes.color}),items.length)
 items.forEach(([x,y,z,a,b,d,col,angle],i)=>{
  m.setMatrixAt(i,new T.Matrix4().makeRotationY(angle||0).scale(V(a,b,d)).setPosition(x,y,z));m.setColorAt(i,new T.Color(col))
 })
 sc.add(m);return m
}
export const letters:Array<[string,number,number]>=[['A',0,0],['C',0,60]]
for(let j=0;j<5;j++){letters.push(['KVESH'[j],-10,6+12*j],['FPBRM'[j],10,6+12*j])}
