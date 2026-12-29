// Cloth that is laced to a frame. It is never flat: it pulls towards every eyelet along its edges and hangs a little loose between them,
// and each piece in its own way. u0 to u1 and v0 to v1 on the face, out: how far before it. slack 1 is a skin on a frame that somebody
// has drawn tight, 2 a skirt round a scaffold. hem: the lower edge is free and swings.
import type * as T from 'three'
import type {P3} from '../body'
import {membrane,type Face} from '../joinery'
import type {Print} from '../parts'

const {PI,sin,min,max,round,exp}=Math
type Lie={low?:boolean,slack?:number,hem?:boolean}
// Where a point of it lies: a and c run from 0 to 1 along and up.
const lies=(f:Face,u0:number,u1:number,v0:number,v1:number,out:number,o:Lie)=>{
 const l=u1-u0,t=v1-v0,k=o.slack??1,e=(d:number)=>exp(-d/.13),s=u0*5+f.x*.7+f.z*1.3
 return (a:number,c:number):P3=>{const U=a*l,V=c*t,low_=o.hem?0:e(V),pull=.010*k*((low_+e(t-V))*sin(U*2*PI/.46+s)+(e(U)+e(l-U))*sin(V*2*PI/.50+v0)),loose=k*(.016*sin(PI*a)*sin(PI*min(1,c+(o.hem?.35*(1-c):0)))*sin(U*1.9+V*3.1+s)+.006*sin(U*5.3-V*4.1+s*2))
  // Its upper edge sags a finger between two eyelets.
  return f.at(u0+U,v0+V-.012*k*c*c*c*sin(PI*((U/.46)%1)),out+pull+loose)}
}
const net=(l:number,k:number)=>max(2,min(44,round(l/(k>1?.2:.16))))
export function laced(f:Face,m:T.Material,u0:number,u1:number,v0:number,v1:number,out:number,o:Lie&{both?:boolean}={}){
 if(o.low){if(o.both)f.b.leaf(m,f.at(u0,v0,out),f.at(u1,v0,out),f.at(u1,v1,out),f.at(u0,v1,out),f.way(0,1));else f.sheet(m,u0,v0,u1,v1,out);return}
 const k=o.slack??1;membrane(f.b,m,lies(f,u0,u1,v0,v1,out,o),net(u1-u0,k),net(v1-v0,k),o.both)
}
// The same with a picture on it. A name on cloth goes over the creases with the cloth. up: it runs up the cloth, its first letter below,
// on that part of the width that `strip` names.
export function printed(p:Print,f:Face,u0:number,u1:number,v0:number,v1:number,out:number,pic:number[],o:Lie&{up?:boolean,strip?:readonly [number,number]}={}){
 const P=lies(f,u0,u1,v0,v1,out,o),k=o.slack??1,[s0,s1]=o.strip??[0,1]
 if(o.low){const a=u0+(u1-u0)*s0,c=u0+(u1-u0)*s1,q=[f.at(a,v0,out),f.at(c,v0,out),f.at(c,v1,out),f.at(a,v1,out)];if(o.up)p.quad(q[1],q[2],q[3],q[0],pic);else p.quad(q[0],q[1],q[2],q[3],pic);return}
 if(o.up)p.cloth((a,c)=>P(s1-(s1-s0)*c,a),net(v1-v0,k),net((u1-u0)*(s1-s0),k),pic);else p.cloth(P,net(u1-u0,k),net(v1-v0,k),pic)
}
