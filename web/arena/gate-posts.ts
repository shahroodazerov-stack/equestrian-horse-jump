// The two posts, the first six metres of the lane and the leaf that opens: made at
// each show by somebody else, out of what they had. Local frame of the gate, x to the
// right as one rides in, z out of the ring. The posts stand at x 2.84, the leaf hangs
// on the left one and is 5.42 m long.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {arc,Craft,craftMaterial,gilt,iron,M,painted,type Mat,type P3} from './fences-craft'
import {prism} from './fences-parts'
import {artwork,hasArt} from './fences-paint'
import {curve,line,rope,cloth} from './gate-things'
import {goesOut,railLeaf} from './rail-lane'
const {PI,sin}=Math
type Post='square'|'log'|'ball'|'stone'|'pipe'|'brick'|'lime'|'bollard'|'iron'|'spar'|'slim'
type Leaf='rail'|'braced'|'field'|'mesh'|'pales'|'cloth'|'rope'|'slip'|'planks'|'iron'|'pipe'
type Lane='board'|'three'|'pipe'|'rope'|'chain'|'planks'|'pole'|'wire'
type Made={post:Post,leaf:Leaf,lane:Lane,a:number,b:number,c:number}
const made=(post:Post,leaf:Leaf,lane:Lane,a:number,b:number,c=b):Made=>({post,leaf,lane,a,b,c})
// a: the posts, b: leaf and rails, c: a second paint. In the order of `stops`.
const rows:Made[]=[
 made('lime','braced','rope',0xf4f1ea,0x2a6ba6,0xe8e2d2),made('square','field','board',0x5a4433,0x5f4937,0x17503f),made('log','pipe','pole',0x8a6238,0x8f2c24,0x9a7248),made('iron','rail','three',0x1b5a3f,0x1b5a3f,0xd9b35a),
 made('stone','rope','chain',0xd2c19f,0x4a4438,0x7b3a36),made('iron','rail','three',0x4f7466,0x4f7466,0xc9a24f),made('bollard','rope','rope',0x2b3036,0xf5f1e6,0xb32a35),made('stone','iron','board',0xdccba4,0x5d462f,0xc79a52),
 made('pipe','rail','pipe',0xb9bfc2,0xd5232b,0xd5232b),made('iron','iron','three',0x16191c,0x1a2028,0xc9a24a),made('ball','field','three',0xf3f0e6,0xf3f0e6,0x24456b),made('stone','iron','chain',0xe0d5ba,0x1f3f7a,0xc9a24a),
 made('stone','pipe','three',0xd8c9a6,0xf8f7f1,0xe9dfc6),made('spar','rail','rope',0xf6f3ea,0x1f5fa8,0xfaf7ee),made('brick','field','board',0x8a4432,0x7d6a52,0xd9cfbc),made('square','rail','board',0xf1ede1,0x702e24,0x702e24),
 made('log','slip','pole',0x9b7347,0xb98c57,0x9b3029),made('pipe','pipe','three',0xa9b1b4,0xa9b1b4,0xef7d22),made('bollard','slip','rope',0xa9a294,0xa39a8c,0xc8352e),made('ball','braced','board',0xf4f2ea,0xf4f2ea,0x1f6a4d),
 made('pipe','pipe','rope',0x7fd0cb,0xfbfaf5,0xf2a7a0),made('pipe','pipe','pipe',0x24282b,0x2c3236,0xd8a62c),made('lime','planks','board',0xe0873a,0x0f6a52,0xf7efdc),made('log','slip','rope',0x7d4a2a,0x9d6a40,0x1b7a50),
 made('square','rail','board',0x861f20,0xb98f45,0x2f2a26),made('slim','rail','three',0x4a3a2e,0xb59a5c,0x2b2622),made('log','pipe','wire',0x8f8a80,0x8d9698,0xa9542f),made('lime','slip','rope',0xb97a50,0x86654a,0x9a5f3c),
 made('spar','rail','rope',0xc9b592,0xf3eee0,0x1f74a8),made('lime','braced','three',0xf8f5ec,0x4d3a2d,0xe5b444),made('lime','slip','board',0xfaf7ee,0x94785a,0xc8a14e),made('iron','iron','three',0x2a4b46,0x2a4b46,0xc9a24a)
]
export const gateMade=(site:number)=>rows[site]??rows[10]
const oak=(c:number,wear=.8)=>M('oak',c,{rough:.7,wear}),steel=M('zinc',0xa8b0b3,{rough:.42,metal:.6,wear:.6})
const light=(c:number)=>new T.Color(c).getHSL({h:0,s:0,l:0}).l,worn=(c:number,w=.85)=>painted(c,{wear:w,rough:.5})
const bricks=(k:Craft,m:Mat,h:number,w:number)=>k.box(m,0,h/2,0,w,h,w,{b:.01})
// One post about its own foot. `s` is -1 on the left.
const posts:Record<Post,(k:Craft,q:Made,s:number)=>void>={
 square(k,{a,b,c}){const m=worn(a);k.box(m,0,.80,0,.24,1.60,.24,{b:.012});k.box(worn(c),0,.16,0,.255,.32,.255,{b:.01});prism(k,worn(b),[[.20,1.60],[.20,1.64],[0,1.76]],4,0,0,0,PI/4);for(const y of [.35,1.13])k.box(steel,0,y,.12,.05,.13,.02)},
 log(k,{a},s){k.turn(M('oak',a,{rough:.85,wear:.9}),[[.175,-.1],[.18,.05],[.165,.8],[.158,1.62],[.12,1.665],[0,1.67]],0,0,0,{n:16,rz:s*.012});for(const y of [.42,1.30])k.turn(iron(0x2c2824,{wear:.8}),[[.172,y-.022],[.176,y],[.172,y+.022]],0,0,0,{n:16})},
 ball(k,{a}){const m=worn(a);k.box(m,0,.78,0,.21,1.56,.21,{b:.012});k.box(m,0,.10,0,.27,.20,.27,{b:.015});k.box(m,0,1.58,0,.29,.045,.29,{b:.01});k.box(m,0,1.62,0,.22,.04,.22,{b:.008});k.ball(m,0,1.75,0,.125,16)},
 stone(k,{a}){const h=1.42;for(let i=0;i<4;i++)k.box(M('stone',new T.Color(a).multiplyScalar(.94+.10*k.r()).getHex(),{wear:.8,rough:.9}),.006*(i%2),h/4*(i+.5),0,.46-.004*i,h/4-.012,.46,{b:.014});k.box(M('stone',a,{wear:.7}),0,h+.05,0,.56,.10,.56,{b:.02});k.box(M('stone',a,{wear:.7}),0,h+.12,0,.42,.05,.42,{b:.02});k.ball(iron(0x3a3632),0,1.04,.24,.022,8)},
 pipe(k,{a,c}){const m=worn(a,.9);k.rod(m,[0,0,0],[0,1.52,0],.052,.052,14);k.turn(m,[[.056,1.50],[.06,1.52],[.04,1.55],[0,1.555]],0,0,0,{n:14});k.box(steel,0,.01,0,.24,.02,.24);for(const e of [-1,1])for(const f of [-1,1])k.rod(steel,[e*.09,.02,f*.09],[e*.09,.045,f*.09],.011,.011,6);for(const y of [1.05,1.17])k.turn(worn(c),[[.054,y],[.054,y+.11]],0,0,0,{n:14})},
 brick(k,{a,c}){bricks(k,M('brick',a,{wear:.7}),1.44,.44);k.box(M('stone',c,{wear:.6}),0,1.475,0,.54,.07,.54,{b:.015});prism(k,M('stone',c,{wear:.6}),[[.34,1.51],[0,1.64]],4,0,0,0,PI/4);k.box(M('stone',c,{wear:.6}),0,.06,0,.50,.12,.50,{b:.015})},
 lime(k,{a,c}){const m=M('plaster',a,{wear:.95,rough:.95});k.turn(m,[[.30,0],[.295,.06],[.285,1.35],[.26,1.44],[.18,1.52],[0,1.56]],0,0,0,{n:4,ry:PI/4,s:[.80,1,.80]});k.box(M('plaster',c,{wear:.95,rough:.95}),0,.14,0,.345,.28,.345,{b:.02})},
 bollard(k,{a,c}){const wood=light(a)>.4,m=wood?M('oak',a,{rough:.95,wear:1}):iron(a,{wear:.8,rough:.6});if(wood){k.turn(m,[[.19,-.1],[.185,.9],[.175,1.28],[.15,1.33],[0,1.35]],0,0,0,{n:14});k.turn(worn(c),[[.188,1.05],[.187,1.17]],0,0,0,{n:14})}else k.turn(m,[[.23,0],[.23,.04],[.15,.09],[.13,.30],[.125,.80],[.15,.90],[.20,.95],[.205,1.02],[.17,1.08],[0,1.12]],0,0,0,{n:20})},
 iron(k,{a,c}){const m=iron(a,{wear:.7,rough:.45});k.box(M('stone',0xb9b2a2,{wear:.6}),0,.09,0,.36,.18,.36,{b:.015});k.turn(m,[[.12,.18],[.13,.24],[.085,.30],[.07,.42],[.06,1.30],[.085,1.34],[.06,1.38],[.055,1.56],[.09,1.60],[.09,1.63],[.03,1.68]],0,0,0,{n:16});k.turn(light(c)>.45?gilt({wear:.5}):worn(c),[[.03,1.67],[.065,1.72],[.045,1.80],[.012,1.90],[0,1.94]],0,0,0,{n:12})},
 spar(k,{a,b,c}){const m=light(a)>.8?worn(a):M('oak',a,{rough:.85,wear:.9});k.turn(m,[[.085,0],[.082,1.2],[.075,1.62],[.05,1.66],[0,1.665]],0,0,0,{n:14});for(let i=0;i<3;i++)k.turn(worn(i%2?a:b),[[.087,.18+i*.18],[.086,.36+i*.18]],0,0,0,{n:14});k.turn(rope,[[.082,1.30],[.10,1.33],[.082,1.36],[.10,1.39],[.082,1.42]],0,0,0,{n:12});void c},
 slim(k,{a,c}){const m=oak(a,.5);k.box(m,0,.74,0,.15,1.48,.15,{b:.006});k.box(iron(c),0,1.50,0,.17,.045,.17,{b:.004});k.box(M('granite',0x8d8b84,{wear:.4}),0,.06,0,.34,.12,.34,{b:.03})}
}
// One bay of three metres from z0, on the side s. Its board has sagged by a finger.
const lanes:Record<Lane,(k:Craft,q:Made,s:number,z:number)=>void>={
 board(k,{b},s,z){const m=light(b)>.72?worn(b):oak(b);k.box(m,s*2.86,.62,z+3,.15,1.24,.15,{b:.01});k.box(m,s*2.80,1.08-.012*(z?1:0),z+1.5,.045,.145,2.98,{b:.006,rx:.004*(s+z*.2)})},
 three(k,{a,b},s,z){const m=worn(light(b)>.6||light(a)<.5?b:a);k.box(m,s*2.86,.62,z+3,.12,1.24,.12,{b:.01});k.box(m,s*2.80,1.08,z+1.5,.04,.11,2.98,{b:.006,rx:.005*s});if(s<0||z>0)for(const y of [.40,.74])k.box(m,s*2.80,y,z+1.5,.035,.10,2.98,{b:.006,rx:-.004})},
 pipe(k,{a},s,z){const m=worn(a,.9);k.rod(m,[s*2.86,0,z+3],[s*2.86,1.12,z+3],.032,.032,10);for(const y of s<0?[.55,1.10]:[1.10])k.rod(m,[s*2.86,y,z],[s*2.86,y,z+3],.026,.026,10);k.turn(steel,[[.045,1.06],[.045,1.14]],s*2.86,0,z+3,{n:10})},
 rope(k,{a,b},s,z){const m=light(b)>.6?rope:cloth(b);k.turn(light(a)<.3?iron(a,{wear:.7}):M('oak',0xa8977a,{rough:.9,wear:.9}),[[.055,0],[.05,1.02],[.03,1.07],[0,1.075]],s*2.86,0,z+3,{n:10});for(const [y,g] of s<0?[[.98,.12],[.62,.16]]:[[.98,.15]])line(k,m,curve([[s*2.86,y,z+.08],[s*2.86,y-g*.75,z+.9],[s*2.86,y-g,z+1.6],[s*2.86,y-g*.7,z+2.3],[s*2.86,y,z+3]],3),.017,7)},
 chain(k,{a},s,z){k.box(M('stone',a,{wear:.8,rough:.9}),s*2.86,.46,z+3,.26,.92,.26,{b:.02});prism(k,M('stone',a,{wear:.8,rough:.9}),[[.185,.92],[.004,1.06]],4,s*2.86,0,z+3,PI/4);const n=26,at=(t:number):P3=>[s*2.86,.84-.95*t*(1-t),z+.2+2.7*t],m=iron(0x3c3a36,{wear:.6});for(let i=0;i<n;i++){const p=at(i/n),q=at((i+1)/n),d=[0,q[1]-p[1],q[2]-p[2]];k.in((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,()=>k.in(0,0,0,()=>k.bar(m,arc(0,0,.058,.026,0,2*PI,8).slice(0,-1),0,.012,0,true),{rx:i%2?PI/2:0}),{ry:-PI/2,rx:0,rz:Math.atan2(d[1],d[2])})}},
 planks(k,{b},s,z){for(let j=0;j<4;j++)k.box(worn(b),s*2.82,.16+j*.26,z+1.5,.03,.25,2.98)},
 pole(k,{c},s,z){const m=M('oak',c,{rough:.9,wear:.9});k.turn(m,[[.105,0],[.095,1.20],[.06,1.23],[0,1.235]],s*2.86,0,z+3,{n:12});k.rod(m,[s*2.80,1.05+.02*s,z-.1],[s*2.80,1.09,z+3.15],.062,.050,10);if(s<0)k.rod(m,[s*2.80,.60,z-.1],[s*2.80,.56,z+3.15],.055,.06,10)},
 wire(k,{a},s,z){k.box(oak(0x9a8a74,1),s*2.86,.60,z+3,.12,1.20,.11,{b:.012});k.rod(worn(a),[s*2.86,1.12,z],[s*2.86,1.12,z+3],.025,.025,8);for(const y of [.35,.62,.88])k.rod(steel,[s*2.86,y,z],[s*2.86,y-.01,z+3],.0035,.0035,4)}
}
// The leaf along +x from its hinge.
const leaves:Record<Exclude<Leaf,'rail'>,(k:Craft,q:Made)=>void>={
 braced(k,{b,c}){const m=worn(b),w=5.30;for(const y of [.31,.62,1.14])k.box(m,w/2+.06,y,0,w,.105,.045,{b:.006,rz:.0015*(y*7%2-1)});for(const x of [.10,2.71,5.30])k.box(m,x,.73,.0,.11,1.02,.07,{b:.006});for(const [x0,x1] of [[.12,2.66],[5.26,2.76]])k.beam(m,[x0,.32],[x1,1.12],.035,.08,.025);k.box(steel,5.33,1.02,.05,.16,.03,.03);void c},
 field(k,{b}){const m=light(b)>.8?worn(b):oak(b,.95);for(const [i,y] of [.26,.46,.68,.92,1.20].entries())k.box(m,2.70,y,0,5.26,.088,.03,{b:.004,rz:i===2?.004:-.001*i});k.box(m,.08,.80,0,.10,1.34,.075,{b:.008});k.box(m,5.32,.70,0,.075,1.14,.06,{b:.008});k.beam(m,[.10,1.44],[1.75,1.22],0,.09,.05);for(const [a,h,b2,h2] of [[.14,.24,2.6,1.22],[2.6,1.22,3.3,.24],[2.6,.24,2.6,1.22]])k.beam(m,[a,h],[b2,h2],.028,.07,.022);for(const y of [.30,1.20])k.box(iron(0x2a2826,{wear:.9}),.42,y,.022,.75,.045,.012)},
 mesh(k,{b,c}){const m=worn(b,.9);k.bar(m,[[.10,.20],[.10,1.18],[5.28,1.18],[5.28,.20]],0,.044,0,true);k.rod(m,[2.69,.20,0],[2.69,1.18,0],.018,.018,8);for(let i=1;i<42;i++)k.rod(steel,[.10+i*.123,.21,0],[.10+i*.123,1.17,0],.0028,.0028,3);for(const y of [.38,.58,.78,.98])k.rod(steel,[.10,y,0],[5.28,y,0],.0028,.0028,3);k.box(worn(c),4.75,1.0,.03,.62,.22,.006,{b:0})},
 pales(k,{b,c}){const m=worn(b);for(const y of [.34,.92])k.box(m,2.70,y,-.02,5.24,.075,.035,{b:.005});for(let i=0;i<34;i++){if(i===23)continue;const x=.10+i*.158;k.cut(m,[[x-.040,.13],[x+.040,.13],[x+.040,1.10+.012*(k.r()-.5)],[x,1.18],[x-.040,1.10]],.012,.018,{b:.003})}k.beam(m,[.12,.34],[5.2,.92],-.045,.07,.02);k.box(worn(c),.09,.66,0,.09,1.16,.07,{b:.006})},
 cloth(k,{b,c}){const f=steel;k.bar(f,[[.10,.22],[.10,1.18],[5.28,1.18],[5.28,.22]],0,.040,0,true);k.rod(f,[2.69,.22,0],[2.69,1.18,0],.016,.016,8);const at=(u:number,v:number):P3=>[.20+4.98*u,.28+.82*v-.02*sin(PI*u)*(v>.5?1:-1),.022+.018*sin(u*19)*sin(PI*v)];for(const [v0,v1,q] of [[0,.22,c],[.22,.80,b],[.80,1,c]] as const)k.skin(cloth(q,.05),20,3,(u,v)=>at(u,v0+(v1-v0)*v),{t:.006,scale:[5,.8*(v1-v0)]});for(let i=0;i<=16;i++)for(const e of [0,1]){const p=at(i/16,e);k.rod(rope,[p[0],p[1]-(e?.02:-.02),.03],[p[0]+(i%2?.04:-.04),e?1.20:.20,.0],.005,.005,4)}},
 rope(k,{c}){// No leaf at all: a rope with a hook that hangs from the post until the last horse has gone in.
  line(k,rope,curve([[.05,1.02,.15],[.07,.62,.17],[.04,.22,.17],[.06,.03,.22],[.20,.022,.33],[.33,.022,.20],[.20,.022,.10],[.09,.040,.21],[.22,.042,.29],[.40,.022,.27]],5),.016,7);k.turn(worn(c),[[.022,0],[.024,.05],[.022,.09]],.40,.022,.27,{n:8,rz:PI/2-.1,ry:.6});for(let i=0;i<3;i++)k.in(.02,1.02-.032*i,.0,()=>k.bar(rope,arc(0,0,.15,.15,0,2*PI,14).slice(0,-1),0,.03,0,true),{rx:PI/2+.05*i})},
 slip(k,{b}){// Three peeled poles that slide back through the post.
  const m=M('oak',b,{rough:.85,wear:.8});for(const [y,x,r] of [[.42,.0,.052],[.80,-.10,.048],[1.16,.06,.055]])k.rod(m,[.02+x,y,.05],[5.30+x*2,y+.01,.05],r,r*.86,10);k.box(oak(b,.95),.10,.76,.05,.16,1.30,.13,{b:.012});k.box(oak(b,.95),5.05,.70,.05,.10,1.14,.12,{b:.012})},
 planks(k,{b,c}){const m=worn(b);for(const y of [.30,1.02])k.box(m,2.70,y,-.03,5.24,.10,.035,{b:.005});for(let i=0;i<32;i++){const x=.12+i*.166;k.box(worn(i%8===5?new T.Color(b).multiplyScalar(1.12).getHex():b),x+.002*(k.r()-.5),.67,.0,.158,1.02,.022,{b:.004})}k.box(worn(c),2.70,1.20,0,5.30,.06,.075,{b:.01});k.beam(m,[.16,.32],[5.2,1.0],.024,.10,.022)},
 iron(k,{b,c}){const m=iron(b,{wear:.6,rough:.45}),g=light(c)>.45?gilt({wear:.5}):m;for(const y of [.20,.52,1.05])k.box(m,2.70,y,0,5.24,.035,.022);for(const x of [.10,5.30])k.box(m,x,.72,0,.045,1.26,.045);for(let i=1;i<34;i++){const x=.10+i*.153,h=1.16+.22*sin(PI*i/34);k.rod(m,[x,.20,0],[x,h,0],.0085,.0085,6);k.turn(g,[[.008,h-.01],[.018,h+.02],[0,h+.075]],x,0,0,{n:6})}for(let i=0;i<16;i++)k.in(.26+i*.32,.36,0,()=>k.bar(m,arc(0,0,.115,.115,0,2*PI,12).slice(0,-1),0,.012,.012,true))},
 pipe(k,{b}){const m=worn(b,.95);k.bar(m,[[.10,.24],[.10,1.20],[5.10,1.20],[5.28,1.04],[5.28,.24]],0,.050,0,true);for(const y of [.48,.72,.96])k.rod(m,[.10,y,0],[5.27,y-.004,0],.019,.019,8);for(const x of [1.8,3.55])k.rod(m,[x,.24,0],[x,1.20,0],.019,.019,8)}
}
const half:Partial<Record<Post,number>>={stone:.28,brick:.27,lime:.26,bollard:.21,log:.18,iron:.17,ball:.145,pipe:.12,spar:.10,slim:.09}
export function gatePosts(k:Craft,site:number){const q=gateMade(site);for(const s of [-1,1]){k.in(s*(2.72+(half[q.post]??.12)),0,0,()=>posts[q.post](k,q,s),{ry:.02*s*(site%3-1),rz:.006*((site*7+s)%3-1)});if(!goesOut(site))for(const z of [0,3])lanes[q.lane](k,q,s,z)}}
// Between the earth of the way and the paving of the walk lies an edging: sleepers where the
// show stands on a meadow, stone in town. It covers the seam between the two grounds.
const kerbs=(k:Craft,site:number,low:boolean)=>{
 const meadow=[1,2,10,14,16,17,18,26,29].includes(site),r=k.r
 for(const s of [-1,1])for(let z=.08;z<(low?4:7);){const l=(meadow?2.05:.92)+.12*r(),m=meadow?M('oak',[0x6b5a46,0x5c4d3e,0x766450][(r()*3)|0],{rough:.95,wear:1}):M(site%3?'stone':'granite',[0xa9a294,0x9c968a,0xb5ad9c][(r()*3)|0],{rough:.95,wear:.9});k.box(m,s*(2.905+.012*(r()-.5)),.004,z+l/2,.31,.052,l-.012,{b:.007,ry:.006*(r()-.5),rx:.003*(r()-.5)});z+=l}
}
// The rest of the lane, as far as somebody looks back to it (a chain costs more than a
// board), and how far a post reaches along the rail.
export const laneOn=(k:Craft,site:number,low:boolean)=>{const q=gateMade(site);kerbs(k,site,low);if(goesOut(site))return;for(const s of [-1,1])for(let z=6;z<=(q.lane==='chain'?low?0:6:q.lane==='rope'?low?6:9:low?9:15);z+=3)lanes[q.lane](k,q,s,z)}
export const postReach=(site:number)=>2.72+(gateMade(site).post==='ball'?.23:2*(half[gateMade(site).post]??.12))
// Beside a post that is slimmer than the rail is deep, the rail ends on a post of its own.
export const slender=(site:number)=>['iron','bollard','pipe','spar','slim'].includes(gateMade(site).post)
// Where the top of the posts is, for whoever hangs something over them.
export const postTop=(site:number)=>({square:1.70,log:1.66,ball:1.86,stone:1.56,pipe:1.54,brick:1.60,lime:1.55,bollard:1.12,iron:1.92,spar:1.66,slim:1.52})[gateMade(site).post]
// Paris: a leaf of the hide the boards are made of, with the same white seam on both sides, a lip
// of polished wood on top where hands take it, brass at the lock.
function hide(k:Craft){
 const h=M('canvas',0x33221b,{rough:.52,wear:.12,size:.5}),deep=M('canvas',0x241710,{rough:.6,wear:.1}),thread=M('plaster',0xe6dfcd,{rough:.8,wear:.1}),brass=M('brass',0xb98d45,{rough:.35,metal:1,wear:.4}),n=k.low?18:52
 for(let i=0;i<3;i++)k.box(h,.10+.866+i*1.732,.615,0,1.726,.95,.078,{b:.012});k.box(deep,2.70,1.105,0,5.24,.05,.10,{b:.012});k.box(deep,2.70,.125,0,5.22,.05,.09,{b:.006})
 for(const s of [-1,1])for(const y of [.22,1.01])for(let i=0;i<n;i++)k.box(thread,.16+(i+.5)*5.08/n,y,s*.0405,5.08/n*.66,.013,.004,{b:0,rz:.03*s})
 for(const y of [.32,.92])k.box(brass,.13,y,0,.20,.07,.092,{b:.006});for(const s of [-1,1]){k.box(brass,5.20,.86,s*.043,.10,.17,.012,{b:.004});k.rod(brass,[5.13,.88,s*.075],[5.27,.88,s*.075],.010,.010,7)}
}
export function gateLeaf(door:T.Object3D,site:number,low:boolean){
 const k=new Craft(low,site+811,low?.35:.75);const q=gateMade(site);site===5?hide(k):q.leaf==='rail'?railLeaf(k,site):leaves[q.leaf](k,q);const m=k.build(craftMaterial(site,low,!!stops[site]?.sand,hasArt(site)?()=>artwork(site,low):undefined));m.name='Gate leaf';door.add(m)
}
