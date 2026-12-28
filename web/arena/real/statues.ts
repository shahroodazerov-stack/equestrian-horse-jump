// Figures of stone and lead on the front of a building, from scans of sculptures (tools/assets/statues/list.json, all CC BY). Each
// has a near and a far form, and in every corner how deep it lies: there the rain never came and the stone is black. They go into the
// Body of the building in one of its materials, so they cost no draw.
//   statue(b,face,m,'boar',{u:8.7,v:15.9,o:.3,h:3.1,flip:-1})
// h is how high it is. deep makes a relief of it, turn shows another side. Where the file is missing, in a test for example, nothing
// is drawn and the answer is false.
import type * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer'
import {forRing} from '../../view/ring-files'
import type {Body,P3} from '../body'
import type {Face} from '../joinery'

export type Statue='fame'|'marly'|'arms'|'boar'|'nymph'
type Part={name:Statue,far:number,n:number,t:number,at:[number,number,number],s:number,a:number,b:number}
let file:ArrayBuffer|undefined,going:Promise<void>|undefined
export const loadStatues=()=>going??=fetch('./arena/statues.bin').then(r=>{if(!r.ok)throw Error('statues.bin '+r.status);return r.arrayBuffer()}).then(b=>{file=b},e=>{going=undefined;throw e})
forRing(loadStatues)

type Form={P:Float32Array,N:Float32Array,S:Float32Array,I:Uint32Array}
const forms=new Map<string,Form>()
function form(name:Statue,far:number):Form|undefined{
 const key=name+far,had=forms.get(key);if(had)return had
 const size=new DataView(file!).getUint32(0,true),parts=JSON.parse(new TextDecoder().decode(new Uint8Array(file!,4,size))) as Part[];let at=4+size
 for(const p of parts){
  if(p.name===name&&p.far===far){
   const v=new Uint8Array(p.n*12),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(v,p.n,12,new Uint8Array(file!,at,p.a));MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(file!,at+p.a,p.b))
   const d=new DataView(v.buffer),P=new Float32Array(3*p.n),N=new Float32Array(3*p.n),S=new Float32Array(p.n)
   for(let k=0;k<p.n;k++){for(let j=0;j<3;j++){P[3*k+j]=p.at[j]+d.getUint16(12*k+2*j,true)/65535*p.s;N[3*k+j]=d.getInt8(12*k+8+j)/127}S[k]=v[12*k+11]/255*1.3}
   const f={P,N,S,I:new Uint32Array(i.buffer)};forms.set(key,f);return f
  }
  at+=p.a+p.b
 }
}
export function statue(b:Body,g:Face,m:T.Material,name:Statue,o:{u:number,v:number,o:number,h:number,flip?:number,turn?:number,deep?:number,low?:boolean,
 // How much of the dirt in the folds shows, one as it was scanned, and the colour of the clean stone.
 dirt?:number,hue?:P3}){
 const f=file&&form(name,o.low?1:0);if(!f)return false
 const F=o.flip??1,D=o.deep??1,c=Math.cos(o.turn??0),s=Math.sin(o.turn??0),O=g.at(0,0,0),hue=o.hue??[1,1,1],dirt=o.dirt??1,n=f.S.length,P:P3[]=[],N:P3[]=[],C:P3[]=[]
 for(let k=0;k<n;k++){
  const [x,y,z]=[f.P[3*k],f.P[3*k+1],f.P[3*k+2]],[p,q,r]=[f.N[3*k],f.N[3*k+1],f.N[3*k+2]],w=(c*r-s*p)/D,a=F*(c*p+s*r),l=Math.hypot(a,q,w)||1,B=g.at(a/l,q/l,w/l)
  P.push(g.at(o.u+F*(c*x+s*z)*o.h,o.v+y*o.h,o.o+(c*z-s*x)*o.h*D));N.push([B[0]-O[0],B[1]-O[1],B[2]-O[2]])
  // Clean stone is warm, dirt is grey and nearly black.
  const e=Math.max(.12,1-(1-f.S[k])*dirt),t=Math.max(0,1-e);C.push([hue[0]*e,hue[1]*e*(1+.03*t),hue[2]*e*(1+.12*t)])
 }
 for(let k=0;k<f.I.length;k+=3){const i=f.I[k],[j,l]=F>0?[f.I[k+1],f.I[k+2]]:[f.I[k+2],f.I[k+1]];b.tri(m,P[i],P[j],P[l],g.way(1,0),N[i],N[j],N[l],[C[i],C[j],C[l]])}
 return true
}
