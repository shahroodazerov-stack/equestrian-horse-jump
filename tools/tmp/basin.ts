import {readFileSync,readdirSync} from 'node:fs'
import {draw} from '../../content/drawn'
import {designs} from '../../content/designs'
import * as RC from '../../content/real-courses'
import {drawnFor,planned} from '../../content/small'
const dir='/home/user/study/plans/',want=process.argv.slice(2)
const [bx,bz]=[9.8,-11.9]
for(const f of readdirSync(dir).filter(f=>f.endsWith('.json')&&want.some(w=>f.startsWith(w)))){
 for(const l of readFileSync(dir+f,'utf8').trim().split('\n')){const q=JSON.parse(l);let near=99,gate=99
  const d=[...Object.values(designs),...Object.values(Object.values(RC)[0] as any)].flat().find((d:any)=>d.id===q.id) as any;const c:any=draw(d,q.plan)
  if(!c){console.log(f,'undrawable');continue}const pts=(c.route??[]) as any[]
  if(process.env.KEYS)console.log(Object.keys(c),typeof draw)
  for(const g of c.gates??c.fences??[]){const p=g.p??g.at;if(p)gate=Math.min(gate,Math.hypot(p[0]-bx,-p[1]-bz))}
  for(const p of pts){const x=p[0]??p.x,y=p[1]??p.y;near=Math.min(near,Math.hypot(x-bx,-y-bz))}
  console.log(f,q.cost.toFixed(1),q.len.toFixed(0),'way',near.toFixed(1),'gate',gate.toFixed(1),pts.length)
 }}
