// Tokyo: the equestrian park Baji Koen in Setagaya as it stood in the summer of 2021, when the championships were ridden there at
// night under eight masts. Every measure comes from photos and an aerial picture of that June (arenas/real/tokyo/venue.md).
import * as T from 'three'
import {height,placeOf} from '../estate'
import {glazing} from '../glazing'
import {atWork} from './real/crew'
import type {Built,Stage} from './real/stage'
import {masts} from './real/masts'
import {lamps,posts,strolls,traffic,type Fleet,type Road} from './real/passing'
import {vehicles} from './real/vehicles'
import {foldedSeats,Tiers,type Place} from './real/tiers'
import type {Setting} from './places'
import {Cloth} from './tokyo-boards'
import {centre,hall,clears,halls,office,screens,sheets,windows} from './tokyo-houses'
import {corner,judges} from './tokyo-judges'
import {poles,screenFrame,side,sides} from './tokyo-stands'
import {lane} from './tokyo-lane'
import {end,lanes,ring} from './tokyo-yard'
import {built,lastLight,plan} from '../skyline/tokyo'

const {PI}=Math
// Foot of each mast. All carry forty-five lamps at 33.5 m, of which a good half burns.
export const lampPosts:readonly (readonly [x:number,z:number])[]=[[54.4,-65],[74,-42.6],[71.5,57.4],[37,70],[-35.5,71.4],[-78.5,45.4],[-80,-48.5],[-47.1,-71.2]]
// Which of them stay dark: the lowest row, most of the next, of the middle one a side (four heads close by in photograph 1063).
const off=(i:number)=>Array.from({length:45},(_,k)=>k).filter(k=>{const c=k%9,r=Math.floor(k/9),side=[-1,-1,1,1,-1,1,-1,1][i];return r===0||r===1&&(c<3||c>5||(c+i)%3===0)||r===2&&(side>0?c<3-i%2:c>5+i%2)||r===4&&side>0&&i%3===2&&c<3})
const row=(from:number,n:number,step=2.62)=>Array.from({length:n},(_,i)=>from+i*step)
// The streets round the park, from the map. People drive on the left here. Taxis are deep blue, every third car is white.
const fleet:Fleet=[['minivan',26,[0xeceded,0x15181c,0x1b2546,0x1b2546,0xb7bbbd]],['Hatchback',26,[0xf0f0ee,0xf0f0ee,0x8f9698,0x2a4a7d,0x9b2622]],['Sedan',16,[0x14161a,0xe9eaea,0x1b2546]],['SUV',10,[0xf0f0ee,0x202327]],['Wagon',8,[0xc2c5c6,0x33383d]],['Lorry',10,[0xe8e9e6]],['Bus',4,[0xd3d6d6]]]
const streets:readonly Road[]=[
 {way:[[118,244],[115,216],[111,194],[107,169],[104,141],[103,128],[100,75],[99,50],[100,29],[101,13],[98,-40],[92,-94],[91,-111],[89,-137],[88,-156],[87,-212]],lanes:[{off:-1.7,n:7,speed:11},{off:1.7,back:true,n:7,speed:11}],stops:[{at:212,red:26,every:70}]},
 {way:[[91,-104],[87,-105],[-42,-149],[-59,-155],[-71,-159],[-137,-183]],lanes:[{off:-1.5,n:3,speed:8},{off:1.5,back:true,n:3,speed:8}]},
 {way:[[-25,-298],[5,-280],[60,-240],[80,-225],[108,-204],[147,-176],[171,-158],[206,-134],[250,-110],[283,-93]],lanes:[{off:-1.8,n:6,speed:13},{off:-5,n:5,speed:12},{off:1.8,back:true,n:6,speed:13},{off:5,back:true,n:5,speed:12}],stops:[{at:170,red:34,every:80,from:20}]},
 {way:[[274,103],[192,77],[154,59],[105,31]],lanes:[{off:0,n:3,speed:8}]}]
// Without its landscape (in a test of the stands alone) the ground is flat.
const level_=(x:number,z:number)=>{const p=placeOf('tokyo');return p?height(p,x,z):0}
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const cloth=new Cloth(),seats:Place[]=[],{root,sc,low,night}=s
 for(const [plan,x,yaw,seed,at] of [[sides.east,41.5,-PI/2,1,{x0:-3.2,x1:19.1,z:-34.5,y0:20.5,y1:27.5,left:-34.9,right:21.8,poles:15,step:2.02}],[sides.west,-41.5,PI/2,2,{x0:-12,x1:11,z:-39.5,y0:22,y1:29.6,left:-46,right:13.2,poles:15,step:2.04}]] as const){
  const t=new Tiers(s,{x,z:0,yaw},seed),{r1,top}=side(t,cloth,plan,seed);screenFrame(t,at.x0,at.x1,at.z,at.y0,at.y1);poles(t,[...row(at.left,at.poles,at.step),...row(at.right,at.poles,at.step)],r1-.4,top-1,top+8.6,seed*5,/* In the summer of the show nearly every pole had its flag (1063). On the evening of 1259 the whole far group of the west stand had them, the near one none (1247). */i=>seed===1?i!==4:s.evening?i>14&&i<28:i!==3&&i!==22);t.end();seats.push(...t.seats);yield
 }
 seats.push(...end(s,cloth,true),...end(s,cloth,false));lanes(s,cloth);lane(s,ring.south);yield
 office(s);hall(s);centre(s);judges(s);corner(s);yield
 for(const [g,name,clear,coat,o] of [[windows(s),'Windows',false,s.evening?.20:.08,{line:s.evening?.30:.36,far:s.evening?[1.15,1.62,1.80]:[.32,.51,.74],late:.26}],[screens(s),'Windows with screens',false,s.evening?.40:.15,{line:s.evening?.30:.36,far:s.evening?[.50,.57,.66]:[.30,.45,.64],late:.16}],[sheets(s),'Balustrades',true,s.evening?.12:.03,s.evening?{line:.05,through:.72}:{line:.34,through:.80,far:[.30,.42,.44]}],[halls(s),'Glass of the riding hall',true,0,{line:.108,through:s.evening?.78:night?.5:.17,far:s.evening||night?[.055,.06,.062]:[.115,.14,.175],town:true}],[clears(s),'Glass of the judges',true,0,{line:.108,through:s.evening?.78:night?.66:.88,far:s.evening||night?[.055,.06,.062]:[.115,.14,.175],town:true}]] as [ReturnType<typeof windows>,string,boolean,number,{line:number,far?:[number,number,number],through?:number,late?:number,town?:boolean}][]){if(s.evening&&!o.town){o.far=(o.far?o.far.map(v=>v*.16):[.20,.22,.24]) as [number,number,number];if(clear)o.line=.26,o.through=.9}glazing(sc,g,night,false,name,clear,coat,o);g.removeFromParent()}
 masts(root,lampPosts.map(([x,z],i)=>({x,z,h:33.5,plain:true,foot:1.30,neck:.95,colour:0x8d9195,frame:0x3d4347,lamps:{cols:9,rows:5,size:.74,gap:[.785,.82]},aim:[0,8],dead:off(i),rod:3.4})),{lit:night||s.evening,low,level:night?1:.22})
 // Cars of the organisers in the lane under the walk, where the wide photograph has them.
 vehicles(s.sc,[{kind:'SUV',x:63.8,z:72.2,yaw:.55,paint:0xe9eaea,dust:.12},{kind:'minivan',x:72.8,z:73.4,yaw:.8,paint:0xc9ccce,dust:.15},{kind:'Hatchback',x:64.6,z:59.4,yaw:-2.7,paint:0x2b2f35,dust:.15}],{low})
 // At six the sun is red: its light finds crimson in the cloth and next to nothing in navy shells, where the shade stays purple (photograph 1243).
 foldedSeats(root,s.evening?seats.map(([x,y,z,t,c,o])=>[x,y,z,t,rust(c),o] as const):seats,low);const hung=cloth.print.into(root,'Cloth of the stands')
 if(hung&&s.evening){const m=hung.material as T.MeshStandardMaterial;m.color.setScalar(.60);m.onBeforeCompile=w=>{w.fragmentShader=w.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=vec3(1.15,.42,.54);')};m.customProgramCacheKey=()=>'cloth at six'}
 const mid=(plan:'east'|'west')=>plan==='east'?{x:41.5+34.5-.42,y:24,z:7.95,yaw:-PI/2,w:22.1,h:6.8}:{x:-41.5-39.5+.42,y:25.8,z:.5,yaw:PI/2,w:22.8,h:7.4}
 strolls(sc,[{way:[[-35,80.2],[36,80.2]],y:5.75,n:9,wide:2.2},{way:[[-49,70],[-49,-34]],y:.04,n:5},{way:[[49.4,56],[49.4,-34]],y:.04,n:4}],{low,seed:25})
 const go=traffic(sc,streets,{low,ground:(x,z)=>level_(x,z)+.08,lit:night?'night':s.evening?'dusk':undefined,sun:s.sun,fleet,seed:25})
 // White lamps on grey posts along the streets, a taller row on the ring road.
 const ground=(x:number,z:number)=>level_(x,z)+.08,street=posts(sc,[{way:streets[0].way,every:31,off:4.4},{way:streets[0].way,every:31,off:-4.4,from:2},{way:streets[1].way,every:29,off:4},{way:streets[2].way,every:36,off:8.6,high:10,arm:2.2},{way:streets[2].way,every:36,off:-8.6,high:10,arm:2.2,from:3},{way:streets[3].way,every:28,off:3.4,high:5.5,arm:.8}],{low,ground}),glow=night||s.evening?lamps(sc,street.map(l=>({...l,tint:[1,.93,.82] as const})),night?1:.4):undefined
 return {screens:[mid('east'),mid('west')],things:atWork(s),step:q=>{go(q[0]/120);glow?.(q[0]/120)}}
}
// Setagaya round the park: flats of six to twelve floors with a balcony along every one, tiled in beige, grey and brown, under
// flat roofs, and small houses of two floors with dark slates between them.
const render=2,brick=0,sheet=6,slate=8,gravel=9
const middleOf=(p:readonly number[])=>{const n=p.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=p[2*i]/n;z+=p[2*i+1]/n}return [x,z] as const}
// Behind the stands, where two photographs of 2021 put them: the evergreen oaks before the old people's home, a tall cedar and an
// oak over the last row in the east.
const trees:readonly (readonly [name:string,x:number,z:number,h:number,w:number])[]=[['oak2+',-54,89,15.4,11],['oak0+',-64.5,85,13.2,10],['oak1+',49.5,-104,15.8,11],['oak2+',56,-110,17.0,12],['maple1+',63.5,-106,15.2,10.5],['oak0+',70.5,-112,16.4,12],['oak2+',84,-108,14.8,11],['oak1+',92,-101,16.0,12],['pine2',86.5,-61.9,25,9],['monterey2',82.1,-24.2,23,13],
 // Over the far end of the west stand one crown looks past the last row, and a dark row stands before the flats up to their fifth floor (1259).
 ['oak1+',-87.6,-76.8,17.4,12],['oak2+',-116.4,-123.6,17.6,13],['oak0+',-109.8,-129.4,16.2,12],['maple1+',-104.6,-130.2,15.0,10],['oak1+',-98.9,-137.4,15.8,12]]
// Towers on the horizon that the map has and that summer had not.
const later=/麻布台ヒルズ|Sakura Stage|TAKANAWA GATEWAY|LINKPILLAR|BLUE FRONT|三田ガーデンタワー|Grid Tower|歌舞伎町タワー|田町タワー|Akasaka Green Cross|白金ザ・スカイ/
const rust=(c:number)=>new T.Color(c).multiply(new T.Color(.60,.50,.36)).getHex()
export const tokyo:Setting={fair:null,whole,land:{
 // The floor of the riding hall is level with the ring. The land behind it climbs.
 carve:(x,z,y)=>Math.abs(x)<56&&z>80&&z<167?Math.min(y,0):y,
 // The dusk from photograph 1063: grey towers before a grey sky, hardly a window lit in them. The low sun from 1259: flats dark before the west.
 distant:{air:.45,light:1.55,near:1.3,dusk:lastLight,low:.5},
 plants:trees.map(([name,x,z,h,w],i)=>({kind:'olive' as const,name,x,z,h,w:w*.5,yaw:i*2.4,tint:name==='monterey2'?1:.80+.05*(i%4)})),
 city:plan,
 // Beyond the left end of the east stand the trees stay under the roof of the low house behind them.
 crown:(x,z)=>x>55&&x<200&&z<-44&&z>-170?11.5:1e4,
 house:{kind:1,walls:[[render,0xdcd8ce],[render,0xc6c0b4],[sheet,0xb4b2ab],[render,0xeceae4],[sheet,0x9a948a],[render,0xb9ab97]],roofs:[[slate,0x43474c],[slate,0x5a524a],[sheet,0x666c70],[slate,0x363b41]],trim:[0xefede6,0x5b5e60],storey:2.8,pitch:.46},
 block:{kind:5,walls:[[render,0xdedad0],[render,0xc9c1b2],[brick,0x9c7f6b],[render,0xe9e7e1],[render,0xaea79c],[brick,0xb39a86],[render,0xd3c6b0]],roofs:[[gravel,0x9d9c97]],deck:[gravel,0xa6a49d],trim:[0xf0eee8,0xd2cfc7],storey:2.9,parapet:1.1},
 office:{kind:5,walls:[[render,0xe4e1d9],[render,0xcbc5b8],[render,0xb7b1a6]],roofs:[[gravel,0x9d9c97]],deck:[gravel,0x9d9c97],trim:[0xf0eee8],storey:3},
 hut:{kind:0,walls:[[sheet,0xb0b2b0],[render,0xd6d2c7]],roofs:[[sheet,0x7b8285],[slate,0x4b4f54]],trim:[0xe4e1d7],storey:3,pitch:.36},
 // The survey calls every larger roof a pitched one, and a chapel a church with a spire.
 town:(b,far)=>{if(far&&later.test(b.n))return;const [x,z]=middleOf(b.p);return built.some(([a,c,r])=>Math.hypot(x-a,z-c)<r)?undefined:{...b,k:b.k===5?0:b.k===0&&b.h>9?1:b.k,r:b.k===1||b.h>9?0:b.r}}
}}
