import {drawnAlone} from '../../content/drawn'
import {floors} from '../../content/small'
const names=['pond','kiosk','bank?','n','bankW','bankE','bed1','bed2','bed3','bed4','basin']
for(const id of process.argv.slice(2)){const c:any=drawnAlone(id);if(process.env.K)console.log(Object.keys(c));if(!c){console.log(id,'no');continue}
 const isles=[...(floors[13].isles??[]),[9.8,-11.9,3] as const],gs=c.fences??c.gate??c.g,pts=c.route,step=0;let last=0,ends:number[]=[]
 for(const g of gs){let k=last,e=1e9;for(let i=last;i<pts.length;i++){const d=Math.hypot(pts[i][0]-g.p[0],pts[i][1]-g.p[1]);if(d<e){e=d;k=i}if(d>e+30&&e<2)break}ends.push(k);last=k}
 console.log(id,c.name,'gates',gs.length)
 gs.forEach((g:any,i:number)=>{let s='';if(i){let L=0;for(let k=ends[i-1]+1;k<=ends[i];k++)L+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);s+=L.toFixed(0)+'m ';isles.forEach(([x,z,r]:any,n:number)=>{let m=99,side=0;for(let k=ends[i-1];k<=ends[i];k++){const d=Math.hypot(pts[k][0]-x,-pts[k][1]-z)-r;if(d<m)m=d}if(m<9)s+=`${names[n]}(${x},${z}):${m.toFixed(1)} `})}
  console.log(' ',g.num+['','A','B','C'][g.part],'x',g.p[0].toFixed(0),'z',(-g.p[1]).toFixed(0),'d',g.d[0].toFixed(1),(-g.d[1]).toFixed(1),'|',s)})
}
