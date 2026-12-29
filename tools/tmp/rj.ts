import {courseAt} from '../../content/circuit'
import {groups,build,ways} from '../../content/jumpoff'
import {drawnFor,inside,roomAt} from '../../content/small'
const c=courseAt(17,process.argv[2])!,f=drawnFor(c.id)!,all=groups(c)
console.log('spawn',c.spawn,'yaw',c.yaw,'half',f.half,'north',f.north,'len',c.len)
c.g.forEach(g=>console.log(g.num,'abc'[g.part-1]??'',g.p.map(v=>v.toFixed(1)).join(','),'in',inside(f,g.p[0],-g.p[1]).toFixed(1),'room',roomAt(f,g.p[0],-g.p[1]).toFixed(1)))
let w=99,at=[0,0];for(const p of c.route){const i=inside(f,p[0],-p[1]);if(i<w){w=i;at=p as any}}
console.log('route min',w,at,'start',c.route[0],inside(f,c.route[0][0],-c.route[0][1]))
const bad=c.route.map((p,i)=>[i,p,inside(f,p[0],-p[1]),roomAt(f,p[0],-p[1]),p[1]<f.north-3.2] as const).filter(q=>q[2]<3.2||q[3]<2.4||!q[4]);console.log('bad',bad.length,bad.slice(0,3),bad.at(-1),'of',c.route.length)
for(let i=0;i<all.length;i++)console.log(i,all[i].g[0].num,Array.from({length:all.length-i-1},(_,k)=>i+k+1).filter(j=>ways(c,all,i,j).length).join(' '))
