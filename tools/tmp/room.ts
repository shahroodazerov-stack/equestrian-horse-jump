import {drawnAlone} from '../../content/drawn'
import {floors,inside} from '../../content/small'
for(const id of process.argv.slice(2)){const c:any=drawnAlone(id),f=floors[+id.replace(/\D/g,'')%100];let a=99,pa:any;for(const [x,y] of c.route){if(y<=-56)continue;const d=inside(f,x,-y);if(d<a){a=d;pa=[x,-y]}}
 console.log(id,'edge',a.toFixed(1),pa.map((v:number)=>v.toFixed(0)),(f.isles??[]).map(([x,z,r])=>{let m=99;for(const p of c.route)m=Math.min(m,Math.hypot(p[0]-x,-p[1]-z)-r);return m.toFixed(1)}).join(' '))}
