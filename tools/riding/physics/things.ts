// What stands in the ring of every course, as the picture sets it down: for the
// tests of the riding, which has no picture. A row is across, up the ring and
// the reach in metres.
import * as T from 'three'
import type {Course} from '../../../content/courses'
import {visit} from '../../../content/circuit'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document??={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {openRing}=await import('../../../web/arena/planters'),{dressRing}=await import('../../../web/arena/ring-dress')
export function thingsOf(own:Course,site:number,sand:boolean,low=false):[number,number,number][]{
 const c=own.circuit?own:visit(own,site,0,sand),sc=new T.Scene()
 openRing(sc,site,low);dressRing(sc,c,low)
 return (sc.userData.ringThings?.things??[]).map((t:{x:number,z:number,r:number})=>[t.x,-t.z,t.r].map(n=>Math.round(n*100)/100))
}
