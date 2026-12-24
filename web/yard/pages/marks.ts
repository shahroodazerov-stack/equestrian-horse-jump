export type Dot=[x:number,y:number]
// A soft line through a few points that never goes higher or lower than they do.
export function soft(p:readonly Dot[],each=9):Dot[]{
 const n=p.length,d=p.slice(1).map((q,i)=>(q[1]-p[i][1])/(q[0]-p[i][0])),m=p.map((_,i)=>i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])),out:Dot[]=[p[0] as Dot]
 for(let i=0;i<n-1;i++){const h=p[i+1][0]-p[i][0];for(let k=1;k<=each;k++){const t=k/each,a=t*t*(3-2*t);out.push([p[i][0]+h*t,p[i][1]*(1-a)+p[i+1][1]*a+h*(m[i]*t*(1-t)*(1-t)-m[i+1]*t*t*(1-t))])}}
 return out
}
