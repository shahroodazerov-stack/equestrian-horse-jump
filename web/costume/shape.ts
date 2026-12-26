// Small things that are made at load time and hung on a part of the suit: straps, buckles, a collar, a tie.
import * as T from 'three'

export type V=T.Vector3
export type Shape={at:V[],up:V[],uv:[number,number][],tint:[number,number,number,number][],full:number[],short:number[]}
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ramp=(x:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export const shape=():Shape=>({at:[],up:[],uv:[],tint:[],full:[],short:[]})

// A sheet of rows by columns. From far away every second one is enough.
export function sheet(o:Shape,rows:number,cols:number,closed=false,step=2){
 const from=o.at.length-rows*cols,wide=closed?cols:cols-1,quad=(to:number[],r:number,q:number,c:number,d:number)=>{const a=from+r*cols+c,b=from+q*cols+c,e=from+r*cols+d%cols,f=from+q*cols+d%cols;to.push(a,b,e,e,b,f)}
 for(let r=0;r<rows-1;r++)for(let c=0;c<wide;c++)quad(o.full,r,r+1,c,c+1)
 const some=(n:number,by:number)=>{const l:number[]=[];for(let i=0;i<n-1;i+=by)l.push(i);return [...l,n-1]},rs=some(rows,step),cs=some(wide+1,2)
 for(let r=0;r<rs.length-1;r++)for(let c=0;c<cs.length-1;c++)quad(o.short,rs[r],rs[r+1],cs[c],cs[c+1])
}
// A round bar along places, closed or with ends that lie inside something else.
export function bar(o:Shape,line:V[],r:number|((i:number)=>number),tone:number,closed=false,sides=8){
 const n=line.length,dir=line.map((p,i)=>(closed?line[(i+1)%n]:line[Math.min(n-1,i+1)]).clone().sub(closed?line[(i+n-1)%n]:line[Math.max(0,i-1)]).normalize()),mid=line.reduce((s,p)=>s.add(p),v()).divideScalar(n),flat=v();for(let i=0;i<n;i++)flat.add(line[i].clone().sub(mid).cross(line[(i+1)%n].clone().sub(mid)))
 if(flat.length()<1e-9)flat.set(.3,1,.2);flat.normalize();const rows=closed?n+1:n
 for(let j=0;j<rows;j++){
  const i=j%n,a=flat.clone().addScaledVector(dir[i],-flat.dot(dir[i])).normalize(),b=dir[i].clone().cross(a),w=typeof r==='number'?r:r(i)
  for(let k=0;k<sides;k++){const q=k/sides*2*Math.PI,out=a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b,Math.sin(q));o.at.push(line[i].clone().addScaledVector(out,w));o.up.push(out);o.uv.push([0,0]);o.tint.push([1,1,1,tone])}
 }
 sheet(o,rows,sides,true)
}
// Hangs a shape on a part of the suit: every triangle faces the way its corners look, and stays with the bone of corner `like`,
// or with the bones that `held` names for it: four and their shares. `sewn`: where it lies in the clothes as they were sewn, seen from the eyes.
export function add(g:T.BufferGeometry,o:Shape,like:number,gone:Set<number>,held?:(i:number)=>{bones:number[],shares:number[]},sewn?:(i:number)=>V){
 const n=g.attributes.position.count,m=o.at.length,a=v(),b=v(),c=v()
 const holds=held&&Array.from({length:m},(_,i)=>held(i))
 for(const [name,from] of Object.entries(g.attributes)){
  const z=from.itemSize,all=new Float32Array((n+m)*z)
  // As it stands, unless its numbers are packed.
  if(from instanceof T.BufferAttribute&&!from.normalized)all.set(from.array.subarray(0,n*z));else for(let i=0;i<n;i++)for(let k=0;k<z;k++)all[i*z+k]=from.getComponent(i,k)
  for(let i=0;i<m;i++)all.set(name==='position'?o.at[i].toArray():name==='normal'?o.up[i].toArray():name==='uv'?o.uv[i]:name==='color'?o.tint[i]:holds&&name==='skinIndex'?holds[i].bones:holds&&name==='skinWeight'?holds[i].shares:sewn&&name==='_rest'?[...sewn(i).toArray().map(x=>x/2),0].slice(0,z):held&&name==='_rest'?[0,0,0,from.itemSize>3?from.getComponent(like,3):0].slice(0,z):Array.from({length:z},(_,k)=>from.getComponent(like,k)),(n+i)*z)
  g.setAttribute(name,new T.BufferAttribute(all,z))
 }
 const list=(old:T.BufferAttribute,more:number[])=>{
  const out:number[]=[];for(let f=0;f<old.count;f+=3){const i=old.getX(f),j=old.getX(f+1),k=old.getX(f+2);if(!gone.has(i)&&!gone.has(j)&&!gone.has(k))out.push(i,j,k)}
  for(let f=0;f<more.length;f+=3){
   const [i,j,k]=[more[f],more[f+1],more[f+2]];a.copy(o.at[j]).sub(o.at[i]);b.copy(o.at[k]).sub(o.at[i]);a.cross(b);if(a.lengthSq()<1e-22)continue
   c.copy(o.up[i]).add(o.up[j]).add(o.up[k]);if(a.dot(c)<0)out.push(n+i,n+k,n+j);else out.push(n+i,n+j,n+k)
  }
  return new T.BufferAttribute(Uint32Array.from(out),1)
 }
 const short=g.userData.lite as T.BufferAttribute|undefined;g.setIndex(list(g.index!,o.full));if(short)g.userData.lite=list(short,o.short)
}
