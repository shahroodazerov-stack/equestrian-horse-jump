// The backs of the town along the racecourse of Chantilly, two hundred and fifty metres off over the flags: long white and sand-coloured houses
// of three floors under roofs of brown tile, dormers and chimneys on them, lower ones squeezed in between, and before them all the row of limes
// that the town clips flat every winter. Where they stand and how long they are comes with the survey (OpenStreetMap, ODbL).
import type {Body,P3} from './body'
import {Face} from './joinery'
import {paint} from './surfaces'

const {floor,max,min,round}=Math
// Metres along the row, breadth, depth, floors, how the roof is made and in what, the colour of the wall, and what the owners did to it.
type House=readonly [z:number,W:number,D:number,floors:1|2|3,roof:'hip'|'gable',tiles:number,wall:number,also:string]
const BROWN=0x5b3f33,RUST=0x70432f,DARK=0x483830,SLATE=0x434b54
const row:readonly House[]=[
 [94,15,13,2,'gable',BROWN,0xf0e9da,'dormers shutters'],[114,21,15,3,'hip',BROWN,0xdccfae,'dormers shutters bands'],[136.5,20,14,3,'hip',SLATE,0xf6f3ec,'balcony'],[153.6,11.5,11,2,'gable',RUST,0xeadfca,'shutters'],
 [171,20.5,15,2,'hip',BROWN,0xf1e7d0,'pediment arches bands dormers'],[188,11,10,1,'gable',RUST,0xe9e2d2,''],[205.5,22.5,16,3,'hip',SLATE,0xf7f5ef,'pediment balcony bands'],[224,12,11,2,'gable',DARK,0xe6d9bd,'shutters'],
 [242,20,15,3,'hip',BROWN,0xd9c9a4,'dormers shutters'],[259.5,12.5,12,2,'gable',RUST,0xf0ebdf,'shutters'],[281,24,14,3,'hip',BROWN,0xefe5cf,'dormers bands shutters'],[301,13.5,12,2,'gable',BROWN,0xe4d8c0,''],[320,18,13,2,'hip',DARK,0xf2eee3,'dormers shutters'],
 [348,26,15,2,'hip',BROWN,0xe9dcc0,'dormers arches bands'],[374,15,12,2,'gable',RUST,0xf1ebdd,'shutters'],[398,22,15,3,'hip',SLATE,0xeae2d0,'balcony bands'],[424,20,13,2,'gable',BROWN,0xf0e6d2,'shutters dormers']]
const YAW=1.448,front=(z:number)=>-217-(z-114)*.121
// What of the survey they stand for.
export const town=(x:number,z:number)=>x>-284&&x<-160&&z>78&&z<448
export function houses(b:Body,rise:(x:number,z:number)=>number,low:boolean,r:()=>number){
 const glass=paint('glass',0x39444a),frame=paint('fibre',0xf6f4ee),band=paint('render',0xf4eedf),pot=paint('brick',0x9a5a42),iron=paint('steel',0x3c4145)
 for(const [z,W,D,floors,roof,tiles,wall,also] of row){
  const x=front(z),f=new Face(b,x,max(rise(x,z),rise(x+4,z))-.2,z,YAW),plaster=paint('render',wall),T_=paint(tiles===SLATE?'slate':'tile',tiles),has=(s:string)=>also.includes(s),F=3.15,e=.7+F*floors,up=roof==='hip'?min(5.6,D*.36):D*.36,leaf=[0xb9c4c6,0xe9ebe6,0x8fa09a,0xc9c0ac][floor(4*r())],shut=paint('timber',leaf)
  f.box(plaster,-W/2,W/2,-1.5,e,-D,0,'b');if(has('bands')){for(let i=1;i<=floors;i++)f.box(band,-W/2-.12,W/2+.12,.7+F*i-.34,.7+F*i-(i<floors?.12:-.04),-.1,.26,'k');for(const s of [-1,1])f.box(band,s*(W/2-.35)-.4,s*(W/2-.35)+.4,-.5,e-.3,-.1,.2,'kb')}
  // One window as one sees it from the grass: dark panes well behind a white frame, a sill, and shutters that are open, or not.
  const n=max(3,round(W/(3.0+.5*r()))),w=W/n,door=has('pediment')?n>>1:floor(r()*n)
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
   const u=-W/2+w*(i+.5),v0=.7+F*j+(j?.62:has('arches')?.25:.75),h=j===floors-1&&floors===3?1.55:1.9,q=.56,tall=has('balcony')&&j===1,y0=tall?.7+F*j+.12:v0,y1=v0+h
   if(j===0&&i===door){f.box(shut,u-.7,u+.7,-.2,2.6,0,.24,'kb');continue}
   if(!low&&has('shutters')&&r()<.16){f.box(shut,u-q-.06,u+q+.06,y0,y1,0,.26,'kb');continue}
   f.box(glass,u-q,u+q,y0,y1,0,.10,'kblrt');if(low)continue
   for(const s of [-1,1])f.box(frame,u+s*q-.09,u+s*q+.09,y0,y1,0,.34,'kbt');f.box(frame,u-.05,u+.05,y0,y1,.1,.32,'kbt');f.box(frame,u-q-.16,u+q+.16,y0-.14,y0,0,.44,'k');f.box(frame,u-q-.1,u+q+.1,y1-.02,y1+.14,0,.36,'kb')
   if(has('arches')&&j===0)f.box(band,u-q-.22,u+q+.22,y1+.14,y1+.5,0,.3,'kb')
   if(has('shutters'))for(const s of [-1,1])f.box(shut,u+s*(q+.38)-.27,u+s*(q+.38)+.27,y0,y1,0,.24,'kb')
   if(tall||has('shutters')&&j===1&&r()<.12){for(const y of [y0+.35,y0+.68,y0+1.0])b.bar(iron,f.at(u-w*.46,y,.62),f.at(u+w*.46,y,.62),.05,.05);f.box(band,u-w*.46,u+w*.46,y0-.16,y0-.02,0,.7,'k')}
  }
  // The roof: tiles that hang half a metre over the wall, a gutter, and at each end a chimney as wide as the hearths below it were many.
  const o=.5,a=f.at(-W/2-o,e,o),c=f.at(W/2+o,e,o),d=f.at(W/2+o,e,-D-o),g=f.at(-W/2-o,e,-D-o),k=roof==='hip'?min(W/2,D*.42):-0,R0=f.at(-W/2-(k?-k:o),e+up,-D/2),R1=f.at(W/2+(k?-k:o),e+up,-D/2)
  b.quad(T_,a,c,R1,R0);b.quad(T_,d,g,R0,R1);if(k){b.tri(T_,c,d,R1);b.tri(T_,g,a,R0)}else for(const s of [-1,1]){const A=f.at(s*W/2,e-.05,0),C=f.at(s*W/2,e-.05,-D),P=f.at(s*W/2,e+up-.12,-D/2);s>0?b.tri(plaster,A,C,P):b.tri(plaster,C,A,P)}
  f.box(frame,-W/2-o,W/2+o,e-.18,e+.06,o-.05,o+.1,'k');b.bar(paint(tiles===SLATE?'zinc':'tile',tiles===SLATE?0x8b9499:tiles),R0,R1,.3,.22)
  const cap=(u:number,q:number,h:number,m:number)=>{f.box(r()<.5?pot:plaster,u-m,u+m,e,e+h,q-.45,q+.45,'b');if(!low)for(let i=0;i<round(m*2.4);i++){const t=u-m+.35+i*.62;f.box(pot,t-.13,t+.13,e+h,e+h+.5,q-.13,q+.13,'b')}}
  cap(-W/2+(k||.5)*.9,-D/2+.3,up+1.5,.75);if(W>13)cap(W/2-(k||.5)*.9-.4,-D/2-.4,up+1.3,.95)
  if(has('dormers')&&!low)for(let i=0,m=max(2,round(W/6.4));i<m;i++){const u=-W/2+W*(i+.5)/m,y=e+.35,q=-D*.09,t:P3[]=[f.at(u-.75,y+1.5,q+.6),f.at(u+.75,y+1.5,q+.6),f.at(u+.75,y+1.5,q-3),f.at(u-.75,y+1.5,q-3)],P=f.at(u,y+2.3,q+.7),Q=f.at(u,y+2.3,q-3.6)
   f.box(plaster,u-.68,u+.68,y,y+1.5,q-3,q+.4,'kb');f.box(glass,u-.42,u+.42,y+.25,y+1.35,q+.4,q+.52,'kblrt');for(const s of [-1,0,1])f.box(frame,u+s*.46-.06,u+s*.46+.06,y+.2,y+1.4,q+.4,q+.66,'kbt');b.quad(T_,t[1],t[2],Q,P);b.quad(T_,t[3],t[0],P,Q);b.tri(plaster,t[0],t[1],P)}
  // The middle of the grand ones steps forward under a pediment.
  if(has('pediment')){const w_=W*.17,y=e+.1;b.tri(band,f.at(-w_-.4,y,.72),f.at(w_+.4,y,.72),f.at(0,y+w_*.62,.72));f.box(band,-w_-.5,w_+.5,y-.3,y+.04,0,.9,'k');for(const s of [-1,1]){b.quad(T_,...(s>0?[f.at(w_+.5,y,.9),f.at(w_+.5,y,-3.2),f.at(0,y+w_*.66,-3.2),f.at(0,y+w_*.66,.9)]:[f.at(-w_-.5,y,-3.2),f.at(-w_-.5,y,.9),f.at(0,y+w_*.66,.9),f.at(0,y+w_*.66,-3.2)]) as [P3,P3,P3,P3]);f.box(band,s*w_-.25,s*w_+.25,0,e-.2,0,.42,'kb')}}
 }
 // Garden walls close the gaps, a coach door here and there.
 for(let i=1;i<row.length;i++){const [z0,W0]=row[i-1],[z1,W1]=row[i],a=z0+W0/2,c=z1-W1/2;if(c-a<.6)continue;const m=(a+c)/2,x=front(m)-1,f=new Face(b,x,rise(x,m)-.2,m,YAW),w=(c-a)/2+.4;f.box(paint('render',0xddd2ba),-w,w,-1.5,2.5,-.3,0,'b');f.box(paint('tile',0x8a5540),-w,w,2.5,2.62,-.45,.15,'b')}
}
// The clipped limes before them: metres of the ring, height.
export const limes=(r:()=>number)=>{const at:[number,number,number][]=[];for(let z=84;z<446;z+=5.1+.35*(r()-.5))if(!(z>166&&z<176))at.push([-203-(z-114)*.121+.3*(r()-.5),z,7.1+.35*r()]);return at}
