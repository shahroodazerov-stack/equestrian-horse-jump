// The harbour in Sydney, invented. Left of the white shells the town comes down to the water: sheds on
// piles, stores of yellow stone, and behind them sixty years of offices round a turret of gold. Right of
// them the arch, and over there the flats that look back. Measures are metres, bearings are degrees to
// the right of straight ahead.
import type {Plan} from './city'
import {budded,sliced} from './bay'
import {condo} from './condo'
import {carry,ferryboat,sloop} from './harbour'
import {inside,Kit,luck,part,Site} from './kit'
import {capped,ribbed,toothed} from './prairie'
import {archway,lookout,stores,wharf} from './quays'
import {banks,ground,shoreAt,type XZ} from './shore'
import {flats,folded,glazed,granite,plain,slab,type Look} from './towers'

const {PI,hypot}=Math
export const land:Record<string,XZ[]>={
 town:[[-690,-300],[-560,-372],[-430,-404],[-300,-430],[-176,-452],[-92,-436],[-34,-420],[10,-436],[72,-462],[78,-590],[66,-960],[-900,-960],[-900,-420]],
 north:[[398,-462],[470,-470],[560,-430],[660,-420],[760,-330],[1010,-330],[1010,-820],[430,-820],[400,-620]]
}
const kinds={budded,capped,flats,folded,glazed,granite,lookout,plain,ribbed,slab,sliced,toothed}
type Row=[kind:keyof typeof kinds,x:number,z:number,W:number,D:number,H:number,yaw:number,more?:Partial<Look>]
export const towers:Row[]=[
 // Nobody planned it: the streets follow the tracks of the first sheep.
 ['lookout',-92,-712,20,20,232,0],['sliced',-150,-628,40,34,156,16,{glass:0x4c6f7e}],['ribbed',-60,-640,36,32,132,-6,{wall:0xc0b7a6}],['folded',-206,-690,38,36,184,22,{glass:0x537484}],['glazed',-14,-690,36,32,148,4,{glass:0x4a6e78}],
 ['toothed',-262,-640,40,36,138,26,{wall:0x9b6a50}],['slab',-124,-776,42,34,186,8,{wall:0x2d2a27}],['capped',-306,-716,40,38,170,30,{wall:0xb7a48c}],['granite',-40,-772,36,32,164,6,{wall:0xa99688}],['budded',-184,-790,42,42,206,14],
 ['glazed',-250,-800,38,34,192,20,{glass:0x5a7a80,crown:'temple'}],['ribbed',-340,-640,36,32,116,34,{wall:0xada392}],['slab',-392,-700,40,34,146,32,{wall:0x3a4144,glass:0x2f4149}],['folded',-352,-800,40,38,178,26,{glass:0x486876}],['plain',-430,-630,32,28,92,36],
 ['granite',-444,-764,36,32,128,34,{wall:0x9f8a78}],['plain',-494,-690,34,30,104,36],['plain',-546,-620,32,28,76,40],['plain',14,-650,28,26,96,-4],['plain',26,-760,32,28,120,-4],['plain',-84,-872,36,32,176,4],['plain',-300,-884,36,32,158,20],['plain',-218,-894,34,30,188,12],['plain',-410,-868,34,30,134,28],['plain',-20,-890,34,30,140,0],['plain',-520,-790,34,30,112,34]
]
const over:[number,number,number,number,number,0|1|2|3|9][]=[[452,-540,32,26,64,1],[506,-520,30,26,88,2],[548,-590,32,28,112,9],[600,-540,30,26,78,0],[486,-650,34,30,124,9],[640,-640,34,30,104,9],[700,-520,38,20,56,1],[560,-700,34,30,138,9],[740,-620,32,28,84,2],[800,-470,38,20,48,1],[660,-740,34,30,92,9],[846,-590,32,28,72,2],[446,-740,32,28,96,9]]
export const plan:Plan=low=>{
 const k=new Kit(low),jobs:{far:number,go:()=>void}[]=[],put=(name:string,x:number,z:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>jobs.push({far:hypot(x,z),go(){const s=new Site(k,x,z,yaw*PI/180,name);s.foot([[-W/2,D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]);go(s)}})
 towers.forEach(([kind,x,z,W,D,H,yaw,more],i)=>put(`${kind} ${x}`,x,z,yaw,W,D,s=>kinds[kind](s,{W,D,H,seed:i*13+9,low:low||z<-850,...more})))
 over.forEach(([x,z,W,D,H,way],i)=>put(`over there ${x}`,x,z,-38+12*(luck(i,3)-.5),W,D,s=>way===9?plain(s,{W,D,H,seed:i*7+41,low}):condo(s,{way,W,D,H,seed:i*11+31,low,far:true})))
 // Stores along the front in one row, each broker a little higher than the last.
 for(let i=0,t=.03;t<.86&&i<20;i++){const W=26+16*luck(i,41),L=690,[x,z]=shoreAt(land.town,0,5,t+W/2/L),[x1,z1]=shoreAt(land.town,0,5,t+W/2/L+.01),a=Math.atan2(-(z1-z),x1-x),q=30;put(`stores ${i}`,x-q*Math.sin(a),z-q*Math.cos(a),a*180/PI,W,22,s=>stores(s,{W,D:22,H:14+9*luck(i,42),seed:i*5+71,low,wall:[0xb8955f,0xc2a273,0xa98556,0x9c6a50,0xb99c74][i%5]}));t+=(W+5+(luck(i,43)<.25?18:0))/L}
 for(const [x,z,L,yaw,wall] of [[-150,-408,118,9,0x6d8a8a],[-292,-380,104,14,0x8b7f63],[-430,-346,96,20,0x5e7a6c]] as const)put(`wharf ${x}`,x,z,yaw,L,22,s=>wharf(s,{W:L,D:22,H:14,seed:x,low,wall}))
 jobs.sort((a,b)=>b.far-a.far).forEach(j=>j.go())
 const stone=k.skin({form:4,wall:0xb59a70,storey:1.6,bay:6,wide:3,tall:1,aged:1});banks(k,Object.values(land),stone);archway(k,[85.5,-624.4],[403,-432],low)
 // Figs and gums in the gardens behind the shells and along both shores.
 for(let i=0,n=low?22:84;i<n;i++){const [x,z]=i%3===0?shoreAt(land.north,0,5,(i+.5*luck(i,1))/n):i%3===1?shoreAt(land.town,5,9,(i+.6*luck(i,1))/n):shoreAt(land.town,0,5,(i+.6*luck(i,1))/n),q=1+9/hypot(x,z),h=9+8*luck(i,3),s=new Site(k,x*q,z*q,0);for(let j=0;j<(low?1:3);j++){const a=j*2.2+i,r=(3+2*luck(i,j))*(h/13),y=ground+h*(.45+.2*luck(i,j,5));s.round(j?2.8*Math.cos(a):0,j?2.4*Math.sin(a):0,[[r*.4,y-r*.7],[r,y],[r*.6,y+r*.7],[.05,y+r*.9]],low?5:7,stone,[0x31432a,0x3f5030,0x55603c][(i+j)%3],part.leaf)}}
 // The ferries cross on the hour, whoever took the afternoon off sails between them.
 carry(k,[-260,0,-262],[250,0,-250],340,.42,s=>ferryboat(s,.74,low,0xeadfb8));carry(k,[150,0,-300],[252,0,-580],-300,.12,s=>ferryboat(s,.8,low,0xeadfb8));carry(k,[-90,0,-330],[-330,0,-298],260,.3,s=>ferryboat(s,.62,true,0xeadfb8))
 for(const [x,z,X,Z,t,h,c] of [[-250,-290,-84,-258,-380,13,0xf1efe8],[112,-298,274,-262,420,14,0x2f4c6c],[336,-300,186,-400,360,12,0xb8432e],[-120,-300,-300,-336,300,13,0xf1efe8]] as const)carry(k,[x,0,z],[X,0,Z],t,luck(x,z),s=>sloop(s,h,c))
 shine(k,low);return k
}
function shine(k:Kit,low:boolean){
 const warm=[1,.74,.42],white=[1,.95,.85];for(const [p,a,b,n] of [[land.town,0,6,low?18:52],[land.north,0,5,low?12:40]] as const)for(let i=0;i<n;i++){const [x,z]=shoreAt(p,a,b,(i+.3*luck(i,1))/n),q=1+4/hypot(x,z);if(luck(i,n,4)<.08)continue;const c=luck(i,3)<.8?warm:white,e=.9+.6*luck(i,5);k.lamps.push([x*q,ground+6,z*q,x*q,ground+6,z*q,...c.map(v=>v*e),luck(i,6),0,0,1])}
}
export const dry=(x:number,z:number)=>Object.values(land).some(p=>inside(p,x,z))
