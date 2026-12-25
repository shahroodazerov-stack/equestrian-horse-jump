// Boulders that the ice, the hill or the plough has left beside the way. Split along flat faces, their edges worn by
// ten thousand winters, sunk into the ground they lie on, with the skin of the standing stones (gneiss.ts): layers,
// cracks, crusts of lichen, moss at the foot. Eight shapes, no two of them turned or tinted alike, one call.
import * as T from 'three'
import {hills,noise,smooth,type Relief} from '../wild-relief'
import {rand} from '../mesh'
import type {C} from '../wild-houses'
import {Pieces,boxAt} from './batch'
import {gneiss} from './gneiss'
import {growStems,type Spot} from './stems'

const {max,min,sqrt,cos,sin}=Math,kinds=8
// What the grey of the gneiss becomes where the hills are of something else.
const tones:Partial<Record<string,C>>={alps:[1.10,1.07,1.0],heather:[1,1,1],jungle:[.72,.72,.64],blossom:[.80,.77,.74],lavender:[1.45,1.18,.84],autumn:[1.42,1.24,.94],bluegrass:[1.40,1.32,1.16],shore:[1.1,1.05,.95]}
// About a metre long as it is made, its middle at the height where the turf meets it.
function hewn(no:number,detail:number){
 const q=rand(no*919+41),o=no*17.3,g=new T.IcosahedronGeometry(1,detail),p=g.getAttribute('position'),wide=[.66,.47+.13*q(),.50+.12*q()],turn=q()*6.283,
  // A top, a foot, and six or seven sides at angles as rock breaks, not as a ball is turned.
  planes=Array.from({length:9},(_,i)=>{const a=turn+i*.92+(q()-.5)*.75,y=i===0?.95:i===1?-.95:.50-.46*q()+(i%3===0?.26:0),s=sqrt(max(0,1-y*y));return [s*cos(a),y,s*sin(a),(i===0?.50:.46)+.26*q()] as const}),
  // The layers it was made of lie aslant, and each has broken back a little further or less far than the next.
  slope=[.75*(q()-.5),.8,.75*(q()-.5)],ledge=Array.from({length:32},()=>q()-.5)
 const at=new Map<string,number>(),P:number[]=[],I:number[]=[]
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),key=[x,y,z].map(v=>Math.round(v*4000)).join();let n=at.get(key)
  if(n===undefined){
   // The nearest of the faces decides, and near an edge both of them a little: worn, not cut with a knife.
   let sum=1.05**-26;for(const [a,b,c,d] of planes){const u=x*a+y*b+z*c;if(u>.05)sum+=(u/d)**26}
   let k=sum**(-1/26)*(.96+.09*hills(x*.9+o,y*.9+z*.8+o));const X=x*k,Y=y*k,Z=z*k
   // Flakes that frost has lifted off, each with a sharp upper edge, and the small unrest of a broken face.
   const lay=(X*slope[0]+Y*slope[1]+Z*slope[2])*7.5+1.1*noise(X*1.7+o,Z*1.7-o)+12,n0=Math.floor(lay),f=smooth(.38,.62,lay-n0);k+=.095*(ledge[n0&31]*(1-f)+ledge[n0+1&31]*f)*k;
   k-=.050*smooth(.52,.56,noise(X*2.3+Z*1.1+o,Y*2.6-Z*1.3+o))+.030*smooth(.58,.61,noise(X*4.6-Z*2.2+o*2,Y*4.4+Z*2.1));k+=.030*(noise(X*8.1+o,Y*7.7+Z*6.3)-.5)+(detail>6?.014*(noise(X*19+Z*7,Y*18-Z*11+o)-.5):0)
   n=P.length/3;at.set(key,n);P.push(x*k*wide[0]*1.18,y*k*wide[1]*1.20,z*k*wide[2]*1.25)}
  I.push(n)}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(P,3));out.setIndex(I);out.computeVertexNormals()
 // It is told how high above the turf each corner lies by its own place: a fifth of it is in the ground.
 out.translate(0,wide[1]*.36,0);return out
}
type Bed={r:Relief,low:boolean,pieces:Pieces,shape:number[],top:number[],grass:Spot[],tone:C}
const beds=new WeakMap<Relief,Bed>()
// Gives back how high its top is, for a bird that wants to sit on it.
export function erratic(r:Relief,low:boolean,x:number,v:number,size:number,q:()=>number,flat=1){
 let b=beds.get(r)
 if(!b){const pieces=new Pieces('Boulders',gneiss());beds.set(r,b={r,low,pieces,shape:[],top:[],grass:[],tone:tones[r.c.land??'']??[1,1,1]})}
 const n=Math.floor(q()*kinds);if(b.top[n]===undefined){const g=hewn(n,3);g.computeBoundingBox();b.top[n]=g.boundingBox!.max.y;g.dispose()}
 const i=b.shape[n]??=b.pieces.shape(low?[{g:hewn(n,3),to:26},{g:hewn(n,1),to:170}]:[{g:hewn(n,11),to:8},{g:hewn(n,6),to:20},{g:hewn(n,3),to:62},{g:hewn(n,1),to:380}],[boxAt(0,.08,0,.70,.40,.46),boxAt(0,.08,0,.46,.40,.60),boxAt(0,.21,0,.38,.70,.32)])
 // The lowest ground under it decides, so that no edge of it hangs in the air on a slope.
 const e=size*.42,y=min(...[[0,0],[e,0],[-e,0],[0,e],[0,-e]].map(([a,c])=>r.height(x+a,v+c))),k=.78+.44*q(),s=size*(.92+.16*q()),tall=s*flat*(.86+.30*q())
 b.pieces.put(i,new T.Matrix4().compose(new T.Vector3(x,y+.02*size,-v),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*.34,q()*6.283,(q()-.5)*.34)),new T.Vector3(s,tall,s*(.9+.2*q()))),new T.Color(b.tone[0]*k,b.tone[1]*k,b.tone[2]*k))
 // Nothing grazes or mows right at the stone: the grass stands long round its foot.
 for(let j=0,m=low?2:Math.round(5+9*size);j<m;j++){const a=q()*6.283,d=size*(.55+.16*q()),X=x+d*cos(a),V=v+d*sin(a);if(r.near(X,V)>3.6)b.grass.push({x:X,y:r.height(X,V)-.02,z:-V,s:.55+.55*q()})}
 return y+.02*size+b.top[n]*tall
}
export function raiseErratics(root:T.Object3D,r:Relief,clock:T.IUniform){const b=beds.get(r);if(!b)return;b.pieces.raise(root,b.low);growStems(root,'sedge',b.grass,clock,b.low,'Grass round the boulders');beds.delete(r)}
