// The shade of the coat on the shirt is baked into the corners of the cloth, one ray at a time, and beside the lapel one
// corner lay in the dark and the next in the light: a frayed edge like fur. Shade under cloth has no edge.
// Each corner takes the mean of itself and its neighbours, a few times over, and what lies at one place stays one place.
import type * as T from 'three'
export function softShade(g:T.BufferGeometry,times=9){
 const {position:p,color:c}=g.attributes,index=g.index!.array,n=p.count,home=new Int32Array(n),places=new Map<string,number>()
 for(let i=0;i<n;i++){const key=Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4),had=places.get(key);home[i]=had??i;if(had===undefined)places.set(key,i)}
 // Not the cuffs (`w`), whose shade goes with the hand, nor the silk of the tie (`y`).
 const mine=(i:number)=>c.getW(i)<.5&&c.getY(i)<.75,edges=new Set<number>()
 for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
  const a=index[i+k],b=index[i+(k+1)%3];if(!mine(a)||!mine(b))continue
  const s=Math.min(home[a],home[b]),t=Math.max(home[a],home[b]);if(s!==t)edges.add(s*n+t)
 }
 let now=new Float32Array(n);const sum=new Float32Array(n),of=new Float32Array(n),pairs=[...edges].map(e=>[Math.floor(e/n),e%n])
 for(let i=0;i<n;i++)now[home[i]]=c.getZ(i)
 for(let r=0;r<times;r++){
  sum.fill(0);of.fill(0)
  for(const [a,b] of pairs){sum[a]+=now[b];of[a]++;sum[b]+=now[a];of[b]++}
  now=now.map((v,i)=>of[i]?.4*v+.6*sum[i]/of[i]:v)
 }
 for(let i=0;i<n;i++)if(mine(i))c.setZ(i,now[home[i]])
 c.needsUpdate=true
}
