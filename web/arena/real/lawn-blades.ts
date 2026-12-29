// GRASS THAT STANDS. A lawn beside the ring is a painted sheet from fifty metres, and a sheet it stayed when one rode past it at three. Here are
// its blades for the first metres behind the rail: in handfuls that lean together, longer where the mower does not get to, along a kerb and at
// the foot of a board, thin where people walk, a dry one among them, and leaves that have come down from the trees.
import * as T from 'three'
import {inside,type Floor} from '../../../content/small'
import {turfAt} from '../../nature/show-turf'
import {turfTone} from '../../light/places'
import {lot} from './garden'
import type {Stage} from './stage'

type P2=readonly [number,number]
const {min,max,sin,cos,floor,hypot,abs}=Math,mix=(a:number,b:number,t:number)=>a+(b-a)*t
const soft=(x:number,z:number,k:number)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(lot(i,j,k),lot(i+1,j,k),a),mix(lot(i,j+1,k),lot(i+1,j+1,k),a),b)}
// How far a point lies in from the edge of a lawn, less than nothing outside.
const depth=(edge:readonly P2[],x:number,z:number)=>{let far=1e9,in_=false;for(let i=0,j=edge.length-1;i<edge.length;j=i++){const [a,b]=edge[i],[c,d]=edge[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)in_=!in_;const u=c-a,v=d-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));far=min(far,hypot(x-a-t*u,z-b-t*v))}return in_?far:-far}
export function standing(s:Stage,ring:Floor,place:string,lawns:readonly (readonly [edge:readonly P2[],y:number])[],o:{reach?:number,most?:number,tall?:number,leaves?:number,worn?:(x:number,z:number)=>number,tint?:readonly [number,number,number]}={}){
 if(s.low)return
 const {reach=8,most=34000,tall=1,leaves=.35,worn,tint=[1,1,1]}=o,{green,pale}=turfAt(place),p:number[]=[],n:number[]=[],c:number[]=[],cell=.062
 const spots:[number,number,number,number,number][]=[],fell:[number,number,number][]=[]
 for(const [k,[edge,y]] of lawns.entries()){const xs=edge.map(e=>e[0]),zs=edge.map(e=>e[1]);for(let i=floor(min(...xs)/cell);i<=max(...xs)/cell;i++)for(let j=floor(min(...zs)/cell);j<=max(...zs)/cell;j++){
  const x=(i+lot(i,j,k))*cell,z=(j+lot(j,i,k+3))*cell,away=-inside(ring,x,z);if(away<-.2||away>reach||lot(i,j,k+5)>(1.15-away/reach)**1.6)continue
  const e=depth(edge,x,z);if(e<0)continue;const w=worn?.(x,z)??0;if(lot(i,j,k+7)<w)continue
  spots.push([x,z,y,e,w]);if(lot(i,j,k+9)<leaves*.012)fell.push([x,z,y])}}
 const keep=min(1,most/3/(spots.length||1))
 for(const [q,[x,z,y,e,w]] of spots.entries()){if(lot(q,3)>keep)continue
  // A handful: they lean the same way more or less, and the next handful another way.
  const way=6.3*soft(x*3.1,z*3.1,2),high=(.026+.030*soft(x*2.3,z*2.3,4)**1.5+.034*max(0,1-e/.11))*tall*(1-.6*w),dry=soft(x*.7,z*.7,6)
  for(let b=0;b<3;b++){const a=way+2.6*(lot(q,b,11)-.5),lean=.25+.95*lot(q,b,12),h=high*(.6+.7*lot(q,b,13)),t=.0022+.0022*lot(q,b,14),X=x+.03*(lot(q,b,15)-.5),Z=z+.03*(lot(q,b,16)-.5),brown=lot(q,b,17)<.05+.10*dry,g=min(1,.25+.55*lot(q,b,18)+.35*(dry-.5))
   p.push(X-t*cos(a),y-.004,Z+t*sin(a),X+t*cos(a),y-.004,Z-t*sin(a),X+h*lean*sin(a),y+h,Z+h*lean*cos(a));for(let i=0;i<3;i++)n.push(.42*sin(a),1,.42*cos(a))
   const C=[0,1,2].map(i=>brown?[.30,.235,.12][i]:mix(green[i],pale[i],g)*turfTone[i]*tint[i]*(1.05+.55*lot(q,b,19)));for(const k of [.42,.42,1.45])c.push(C[0]*k,C[1]*k,C[2]*k)}}
 for(const [q,[x,z,y]] of fell.entries()){const a=6.3*lot(q,1),l=.028+.032*lot(q,2),w=l*(.32+.22*lot(q,3)),h=.010+.018*lot(q,4),C=[[.20,.105,.040],[.29,.19,.075],[.13,.075,.038],[.24,.21,.07]][floor(4*lot(q,5))],P=(u:number,v:number,r:number)=>[x+u*l*sin(a)+v*w*cos(a),y+h+r,z+u*l*cos(a)-v*w*sin(a)],A=P(-1,0,0),B=P(0,1,.010),D=P(1,0,.004*(1+lot(q,6))),E=P(0,-1,.008);for(const v of [A,D,B,A,E,D])p.push(...v);for(let i=0;i<6;i++){n.push(0,1,0);const k=.8+.4*abs(lot(q,i,7)-.5);c.push(C[0]*k,C[1]*k,C[2]*k)}}
 if(!p.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.normalizeNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide,envMapIntensity:.7});m.name='Blades of a lawn';m.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')};m.customProgramCacheKey=()=>'blades of a lawn'
 const e=new T.Mesh(g,m);e.name='Grass behind the rail';e.receiveShadow=true;e.castShadow=false;e.userData.noShadow=true;s.root.add(e);return e
}
