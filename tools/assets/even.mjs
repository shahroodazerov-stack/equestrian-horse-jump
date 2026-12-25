// Thinning leaves needles: triangles as long as a finger and as wide as a hair. The light on them
// is wrong, and one sees a scratch in the cloth. Each needle gives its long side away: the two
// triangles on that side share the other diagonal instead. No point moves, none is added.
export function even(list,position,uv){
 const d=(a,b,f,w)=>{let s=0;for(let c=0;c<w;c++)s+=(f[a*w+c]-f[b*w+c])**2;return Math.sqrt(s)}
 const face=(a,b,c)=>{
  const p=position,x=p[b*3]-p[a*3],y=p[b*3+1]-p[a*3+1],z=p[b*3+2]-p[a*3+2],u=p[c*3]-p[a*3],v=p[c*3+1]-p[a*3+1],w=p[c*3+2]-p[a*3+2],n=[y*w-z*v,z*u-x*w,x*v-y*u],l=Math.hypot(...n)
  return {n:n.map(k=>k/(l||1)),slim:l/Math.max(1e-12,d(a,b,p,3)**2,d(b,c,p,3)**2,d(c,a,p,3)**2)}
 }
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],stretch=(a,b)=>uv?d(a,b,uv,2)/Math.max(1e-6,d(a,b,position,3)):0
 let turned=0
 for(let round=0;round<6;round++){
  const at=new Map,key=(a,b)=>a*4194304+b;for(let i=0;i<list.length;i+=3)for(let k=0;k<3;k++)at.set(key(list[i+k],list[i+(k+1)%3]),i+k)
  const done=new Set;let now=0
  for(let i=0;i<list.length;i+=3){
   if(done.has(i))continue
   const t=[list[i],list[i+1],list[i+2]],mine=face(...t);if(mine.slim>.12)continue
   let k=0;for(let j=1;j<3;j++)if(d(t[j],t[(j+1)%3],position,3)>d(t[k],t[(k+1)%3],position,3))k=j
   const a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],o=at.get(key(b,a));if(o===undefined)continue
   const j=o-o%3;if(done.has(j)||j===i)continue
   const e=list[j+(o%3+2)%3];if(e===c||at.has(key(c,e))||at.has(key(e,c)))continue
   const other=face(b,a,e),one=face(a,e,c),two=face(e,b,c),flat=other.n
   if(Math.min(one.slim,two.slim)<=1.3*Math.min(mine.slim,other.slim)||dot(one.n,flat)<.9||dot(two.n,flat)<.9)continue
   if(stretch(c,e)>1.6*Math.max(stretch(a,b),stretch(b,c),stretch(c,a),stretch(a,e),stretch(e,b)))continue
   list.set([a,e,c],i);list.set([e,b,c],j);done.add(i);done.add(j);now++
  }
  turned+=now;if(!now)break
 }
 return turned
}
