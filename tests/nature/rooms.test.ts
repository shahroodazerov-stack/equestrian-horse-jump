// The rooms along the ride (web/nature/rooms.ts): closed woods, sunken lanes, bamboo. They come nearer to the horse than
// anything else on a course, so everything that must stay free is counted here, tree by tree, along both ways.
import * as T from 'three'
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {groundAt,suggested} from '../../content/courses'
import {liftOn,relief} from '../../web/wild-relief'
import {wayOf} from '../../web/nature/progress'
import {ahead,behind,clearOf,culmAt,growRooms,hangs,head,hides,inWindow,roomsOf,sightsOf} from '../../web/nature/rooms'
import {buildRooms} from '../../web/nature/rooms-build'
import {skirts} from '../../web/nature/skirts'
import {views} from '../../web/nature/close'
import {skirt} from '../../tools/assets/skirts.mjs'

// The table of the crowns is the one that belongs to the trees.
for(const name of ['giant3','oak0+','birch1','maple3+'])assert.equal(skirts[name][2],skirt(name),`${name}: run tools/assets/skirts.mjs`)
let built=0
for(const c of trails){
 const list=roomsOf(c);if(!list.length)continue
 const r=relief(c)!,way=wayOf(r),g=growRooms(r,[],[],false),clear=clearOf(r),sights=sightsOf(c),jumps=c.g.filter(q=>q.k>0&&!q.alt).map(q=>way.nearest(q.p[0],q.p[1])),both=[...c.route,...suggested(c,true)];built++
 const at=(o:{x:number,v:number})=>`${c.name}, metre ${way.nearest(o.x,o.v).toFixed(0)}`
 for(const [i,o] of [...list].sort((a,b)=>a.from-b.from).entries()){const row=[...list].sort((a,b)=>a.from-b.from)
  assert.ok(o.to>o.from&&(!i||o.from>row[i-1].to),`${c.name}: the rooms follow each other`)
  for(const [a,b] of views[c.land!]??[])assert.ok(o.to<=a||o.from>=b,`${o.name} stands in a moment of ${c.name}`)
  if(o.kind!=='open')for(const m of jumps)assert.ok(o.to<=m-ahead+1||o.from>=m+behind,`${o.name}: a fence at ${m.toFixed(0)}`)
 }
 assert.ok(list[0].from<900,`${c.name}: the first room comes in the first ninety seconds`)
 assert.deepEqual(g.lost,[],`${c.name}: a tree of the table found no place`)
 // Nothing stands where a horse goes, and no crown hangs into the way of rider or lens.
 for(const p of g.plants){const o={x:p.x,v:-p.z},d=clear(o.x,o.v);assert.ok(d>=4.5,`${at(o)}: ${p.name} ${d.toFixed(1)} m from the way`);assert.ok(!hangs(r,clear,p.name!,o.x,o.v,p.h,p.w*2/((skirts[p.name!.replace('!','')]?.[1]??1)*p.h/(skirts[p.name!.replace('!','')]?.[0]??1))*.58+.42,p.yaw),`${at(o)}: ${p.name} hangs into the way`)}
 for(const k of g.culms){assert.ok(clear(k.x,k.v)>=4.5,`${at(k)}: bamboo in the way`);for(let u=0;u<=1;u+=.05){const [a,b]=culmAt(k.h,k.lean,u),x=k.x+a*Math.cos(k.turn),v=k.v+a*Math.sin(k.turn);if(clear(x,v)<4.5)assert.ok(k.y+b>r.height(x,v)+head-.25,`${at(k)}: a culm ${(k.y+b-r.height(x,v)).toFixed(1)} m above the way`)}}
 for(const d of g.dead)assert.ok(clear(d.x,d.v)>4.5,`${at(d)}: dead wood in the way`)
 // From forty-five metres on every fence stands free, between its flags and a little beside them, and so does the landing.
 for(const p of g.plants)for(const s of sights)if(Math.abs(s.gx-p.x)<60&&Math.abs(s.gv+p.z)<60)assert.ok(!hides(s,p.x,-p.z,0),`${at({x:p.x,v:-p.z})}: ${p.name} before a fence`)
 for(const p of g.plants)if(p.kind!=='scrub')assert.ok(!inWindow(c,p.x,-p.z,.8),`${at({x:p.x,v:-p.z})}: ${p.name} before a landmark that the television looks for`)
 // The drawn ground is the ground of the simulation where he rides. Beside it he is carried over what is drawn.
 for(let i=0;i<both.length;i+=5){const [x,v]=both[i];assert.ok(Math.abs(liftOn(c,x,v))<1e-6,`${at({x,v})}: a bank in the way`)}
 let bank=0;for(const o of list)for(let m=o.from;m<o.to;m+=4)for(const off of [-3,3,-4.4,4.4,-8.5,8.5]){const p:[number,number,number]=[0,0,0];way.point(m,off,p);const up=liftOn(c,p[0],p[1]);if(clear(p[0],p[1])<3.1)assert.ok(Math.abs(up)<.12,`${o.name}, metre ${m}: ${up.toFixed(2)} m of bank ${off} m beside the way`);if(o.bank)bank=Math.max(bank,up);assert.ok(Math.abs(groundAt(c,p[0],p[1])+up-r.height(p[0],p[1]))<.06)}
 if(list.some(o=>o.bank&&Math.max(...o.bank)>1.5))assert.ok(bank>1.2,`${c.name}: a sunken lane without banks`)
 // A closed wood is closed: a trunk near the way for every nine metres on each side, and many behind.
 for(const o of list)if(o.kind==='wood'){const own=g.plants.filter(p=>{const m=way.nearest(p.x,-p.z);return m>o.from-3&&m<o.to+3}),long=(o.to-o.from)*(o.sides?.length??2),near=own.filter(p=>p.h>6&&clear(p.x,-p.z)<9.5).length+g.culms.filter(k=>{const m=way.nearest(k.x,k.v);return m>o.from&&m<o.to}).length;assert.ok(near>long/9,`${o.name}: ${near} trunks near the way`);assert.ok(own.filter(p=>p.h>5).length>long/4.2,`${o.name}: one looks through it`)}
 // The same ride, the same wood. On Performance there is less under the trees, and no other wood.
 const again=growRooms(r,[],[],false);assert.deepEqual(again.plants.map(p=>[p.x,p.z,p.yaw]),g.plants.map(p=>[p.x,p.z,p.yaw]))
 const low=growRooms(r,[],[],true);assert.ok(low.culms.length<=g.culms.length*.6+1)
 // What it costs: a tree is two triangles from afar, twenty-six at most are built near the lens.
 assert.ok(g.plants.length<1500,`${c.name}: ${g.plants.length} plants in the rooms`);assert.ok(g.culms.length<1000)
 // The shaders of the banks and the bamboo: a word for the compiler that does not begin its line stops the whole mesh, and then a tunnel is missing.
 const root=new T.Group(),seen=new Set<T.Material>();growRooms(r,[],[],false);buildRooms(root,r,{value:0},false)
 root.traverse(e=>{const m=(e as T.Mesh).material as T.Material|undefined;if(!m||seen.has(m))return;seen.add(m);const own=T.ShaderLib[m instanceof T.MeshStandardMaterial?'standard':'lambert'],s={uniforms:{},vertexShader:own.vertexShader,fragmentShader:own.fragmentShader};m.onBeforeCompile(s as never,null as never);for(const text of [s.vertexShader,s.fragmentShader])for(const line of text.split('\n'))assert.ok(!/\S\s*#\s*(if|define|endif|include|else)/.test(line.replace(/\/\/.*/,'')),`${m.name}: ${line.slice(0,120)}`)})
 // What people have put beside the way: no corner of it where a horse, a rider or the lens comes through, and none before a fence.
 const corner=new T.Vector3(),wrong=new Set<string>();root.traverse(e=>{if(!/^(Things|Roots|Creek|Standing stones|Lintels|Clapper bridge|Peat bank|Fallen roof trees|Dam and lodge)/.test(e.name)||!(e instanceof T.Mesh))return;const pos=e.geometry.getAttribute('position') as T.BufferAttribute;for(let i=0;i<pos.count;i++){corner.fromBufferAttribute(pos,i).applyMatrix4(e.matrixWorld);const x=corner.x,v=-corner.z,d=clear(x,v),up=corner.y-r.height(x,v),o={x,v}
   if(d<(e.name.startsWith('Roots')?4.3:4.45)&&up>(e.name.startsWith('Roots')?.35:.12)&&up<head-.05)wrong.add(`${at(o)}: ${e.name} in the way`)
   if(up>.45&&i%3===0)for(const s of sights)if(Math.abs(s.gx-x)<60&&Math.abs(s.gv-v)<60&&hides(s,x,v,-.25))wrong.add(`${at(o)}: ${e.name} before a fence`)}});assert.ok(!wrong.size,[...wrong].slice(0,30).join('\n'))
 if(g.culms.length)assert.ok(root.children.some(e=>e.name.startsWith('Bamboo')),`${c.name}: no bamboo`)
}
assert.ok(built>=1)
console.log(`Rooms along the ride: ${built} courses`)
