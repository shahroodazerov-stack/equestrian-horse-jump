// Draws courses from above, the way a course builder hangs his plan at the ring:
// the track, the fences with their numbers, and the metres between them.
//   npx tsx tools/courses/plan.ts out.svg masters5 masters5j ... or a file from draw.ts
import {readFileSync,writeFileSync} from 'node:fs'
import {coursesAt,formerly} from '../../content/circuit'
import {designs} from '../../content/designs'
import {draw,drawnAlone} from '../../content/drawn'
import {cut} from '../../content/jumpoff'
import {hasSunday,sunday} from '../../content/sunday'
import {planned} from '../../content/small'
import {len,length,type Course} from '../../content/courses'

export function sheet(list:{c:Course,site:number,note?:string}[]){
 const W=150,H=150,out=list.map(({c,site,note},n)=>{
  const {half,north}=planned[site]??{half:44,north:59},t=(x:number,y:number)=>[(x+W/2-18).toFixed(2),(north-y+12).toFixed(2)]
  let k=0;const at=c.g.map(g=>{let b=k,m=Infinity;for(let j=k;j<c.route.length;j++){const d=len(c.route[j],g.p);if(d<m-1e-9){m=d;b=j}if(m<.3&&d>3)break}return k=b})
  const fence=(g:Course['g'][number],i:number)=>{const [dx,dy]=g.d,w=g.w/2,bar=(b:number)=>{const x=g.p[0]+dx*b,y=g.p[1]+dy*b;return `<path d="M${t(x-dy*w,y+dx*w)}L${t(x+dy*w,y-dx*w)}" stroke="${g.k?'#111':'#2a7'}" stroke-width="${g.k?.8:.5}"/>`}
   const [lx,ly]=t(g.p[0]+dy*(w+2.2),g.p[1]-dx*(w+2.2)),before=c.g[i-1],m=before&&length(c.route.slice(at[i-1],at[i]+1))-before.l
   const mid=before&&c.route[(at[i-1]+at[i])>>1],[mx,my]=mid?t(...mid):[0,0]
   return bar(0)+(g.l&&g.k?bar(g.l):'')+(g.k?`<text x="${lx}" y="${+ly+1.2}" font-size="3.6" font-weight="700" text-anchor="middle">${g.num}${['','a','b','c'][g.part]}</text>`:'')+(m?`<text x="${mx}" y="${my}" font-size="2.3" fill="#b22" text-anchor="middle">${m.toFixed(1)}</text>`:'')}
  return `<g transform="translate(${n%4*W/1.35},${Math.floor(n/4)*(H/1.12)})"><path d="M${t(-half,north)}L${t(half,north)}L${t(half,-59)}L${t(-half,-59)}Z" fill="#efe6d2" stroke="#765"/><path d="M${c.route.map(p=>t(...p)).join('L')}" fill="none" stroke="#57a" stroke-width=".5"/>${c.g.map(fence).join('')}<text x="${W/2-18}" y="${north+59+20}" font-size="4" text-anchor="middle">${c.name} (${c.id}) ${Math.round(c.len)} m, ${c.g.length-2} efforts ${note??''}</text></g>`}).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.min(4,list.length)*W/1.35} ${Math.ceil(list.length/4)*H/1.12+8}" font-family="sans-serif"><rect width="100%" height="100%" fill="#fff"/>${out}</svg>`
}
if(process.argv[1]?.endsWith('plan.ts')){
 const [,,file,...ids]=process.argv,list=ids.flatMap(id=>{
  const drawn=/\.json$/.exec(id)?readFileSync(id,'utf8').trim().split('\n').map(l=>JSON.parse(l)):undefined
  if(drawn)return drawn.map(q=>{const site=Number(/\d+/.exec(q.id)![0])%100;return {c:draw(designs[site].find(d=>d.id===q.id)!,q.plan)!,site,note:'seed '+q.seed+' cost '+q.cost.toFixed(0)}})
  const m=/^([a-z]+)(\d+)(m?)(s?)(j?)$/.exec(id)!,site=+m[2]%100,all=[...coursesAt(site),...formerly(site)];let c=all.find(q=>q.id===id.replace(/j$/,''))??drawnAlone(id)??all.find(q=>q.id===m[1]+m[2]+m[3])!
  if(m[4]&&c.id!==id.replace(/j$/,'')&&hasSunday(c))c=sunday(c)
  return [{c:m[5]?cut(c):c,site}]})
 writeFileSync(file,sheet(list))
}
