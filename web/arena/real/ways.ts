// Who comes by behind the rings of the Riviera, the Atlantic coast, Barcelona and Skanör while somebody rides: the cars of the real streets, those
// who walk about the show ground, and the lamps that burn along the harbour after dark. Lines out of OpenStreetMap (ODbL), in metres of the
// ring; what drives there after the photographs of the place: small vans and scooter-sized town cars in Monaco, estate cars in Sweden,
// lorries on the coast road past Vejer.
import {height,placeOf} from '../../estate'
import {lamps,posts,strolls,traffic,type Fleet,type Lamp,type Line,type Path,type Road} from './passing'
import type {Stage} from './stage'

const white=[0xe9e9e5,0xe4e4e0],greys=[0x23262a,0x4c5257,0x7d8286,0xb9bdbf],south:Fleet=[['Hatchback',34,[...white,...greys,0x8c1f1c,0x2f4a75]],['SUV',26,[...white,...greys]],['minivan',16,[...white,0xd9dad6]],['Sedan',12,greys],['Wagon',6,greys],['Lorry',3,white],['Bus',3,[0xe6e4dc,0xb5272d]]]
const rich:Fleet=[['SUV',34,[0x1c1f23,0x23262a,0xe9e9e5,0x3a4046]],['Sedan',26,[0x1c1f23,0x15171a,0xb9bdbf,0x2b3344]],['Hatchback',20,[...white,0x9ea3a6,0xa31d22]],['minivan',12,[0xe9e9e5,0x1c1f23]],['Bus',4,[0xe8e6df,0xc0282d]],['Lorry',4,white]]
const north:Fleet=[['Wagon',38,[0x23262a,0x5b6166,0xc6c9ca,0xe9e9e6,0x2f4a75]],['SUV',28,[...greys,...white]],['Hatchback',18,[...white,0x8c1f1c]],['minivan',10,white],['Pickup',4,[0xe6e6e2]],['Lorry',2,white]]
const coast:Fleet=[['Hatchback',30,[...white,...greys]],['SUV',24,[...white,...greys]],['Lorry',20,[0xe9e8e2,0xc9d3dc]],['minivan',14,white],['Wagon',8,greys],['Bus',4,[0xe8e6df]]]
const both=(way:Line,n:number,speed:number,o:Partial<Road>&{off?:number}={}):Road=>({way,lanes:[{off:o.off??1.7,n,speed},{off:-(o.off??1.7),back:true,n:Math.max(1,n-1),speed:speed*.96}],...o}),oneway=(way:Line,n:number,speed:number,o:Partial<Road>={}):Road=>({way,lanes:[{off:1.7,n:Math.ceil(n/2),speed},{off:-1.7,n:Math.floor(n/2),speed:speed*1.05}],...o})

type Place={fleet:Fleet,roads:readonly Road[],walks?:readonly Path[],
 // Rows of lamps: the line, metres from one to the next, how far beside it, how high. `bare`: lamps without a post, so far off that nobody sees one.
 lit?:readonly {way:Line,every:number,off:number,high?:number,bare?:boolean,tint?:readonly [number,number,number]}[]}
const warm=[1,.72,.42] as const,white_=[1,.90,.76] as const
const albert:Line=[[58,-25],[57,-12],[60,0],[68,24],[74,48],[77,72],[76,100],[75,138],[73,180],[68,211],[63,244],[52,290],[36,344],[20,382],[0,413],[-34,443]],kennedy:Line=[[-37,443],[-63,440],[-98,433],[-152,424],[-226,411],[-295,397],[-340,389],[-396,381],[-451,375],[-528,381],[-592,392],[-640,408]],
 ostende:Line=[[-48,451],[-76,453],[-111,446],[-159,442],[-233,439],[-278,432],[-318,427],[-377,434],[-435,433]],belgique:Line=[[690,129],[675,167],[644,192],[599,218],[566,240],[524,264],[486,292],[461,332],[440,382],[414,421],[384,451],[336,495],[295,526],[258,524],[216,513],[188,522],[158,542]],
 garden:Line=[[687,286],[622,312],[573,337],[552,357],[504,403],[464,434],[421,459],[402,495],[375,559],[346,587],[298,598]],rock:Line=[[50,-71],[-8,-81],[-57,-98],[-101,-102],[-178,-103],[-218,-105]]
const diagonal:Line=[[142,262],[63,221],[-20,173],[-93,131],[-142,103],[-219,59],[-300,16]],maranon:Line=[[-163,62],[-152,43],[-106,-36],[-89,-74],[-69,-140],[-61,-201],[-63,-290],[-76,-355]]
const republica:Line=[[269,70],[230,71],[174,74],[129,75],[40,78.5],[-51,83],[-104,85],[-156,88],[-238,91]]
const places:Record<string,Place>={
 monaco:{fleet:rich,roads:[oneway(albert,9,9.5,{stops:[{at:300,red:24,every:66}]}),both(kennedy,7,10,{stops:[{at:120,red:22,every:58,from:9}]}),both(ostende,5,9),both(belgique,5,9),both(garden,4,9.5),both(rock,2,7)],
  walks:[{way:[[-140,411],[-206,400],[-273,387]],n:9,wide:3}],
  lit:[{way:kennedy,every:26,off:5,bare:true,tint:white_},{way:ostende,every:29,off:-4,bare:true,tint:warm},{way:albert.slice(8),every:28,off:5,bare:true,tint:white_},{way:belgique,every:34,off:4,bare:true,tint:warm},{way:garden,every:36,off:4,bare:true,tint:warm},{way:rock,every:27,off:4,high:7,tint:warm}]},
 barcelona:{fleet:south,roads:[{way:diagonal,lanes:[{off:2,n:7,speed:13},{off:5.4,n:5,speed:12},{off:-2,back:true,n:7,speed:13},{off:-5.4,back:true,n:5,speed:12}],stops:[{at:175,red:28,every:80}]},oneway(maranon,6,11,{stops:[{at:14,red:30,every:80,from:34}]}),both([[81,200],[90,188],[147,115],[176,94],[232,104],[268,110]],2,8)],
  lit:[{way:diagonal,every:30,off:11,high:10,tint:white_},{way:diagonal,every:30,off:-11,high:10,tint:white_},{way:maranon,every:31,off:6.5,high:9,tint:white_}]},
 cascais:{fleet:south,roads:[both(republica,6,11),oneway([[-51,83],[-34,142],[-22,184],[2,271]],2,8),both([[260,-98],[105,-100],[-1,-140],[-55,-226]],2,8)],
  walks:[{way:[[48,72.2],[4,73.6],[-44,76.6]],n:8,wide:1.2}],lit:[{way:republica,every:32,off:5.6,high:8.5,tint:warm}]},
 falsterbo:{fleet:north,roads:[both([[434,-201],[309,-186],[192,-168],[98,-157],[51,-153],[-74,-169],[-179,-183],[-233,-198]],5,13),both([[-139,-447],[-170,-365],[-229,-206],[-301,-18],[-383,199],[-422,301]],5,15),both([[56,-103],[90,-85],[138,-73],[151,-43],[157,21],[156,68],[154,160]],2,4,{dust:.35})],
  walks:[{way:[[59,-61],[65,-26],[65,10],[61,35]],n:12,wide:3.4}]},
 vejer:{fleet:coast,roads:[both([[-192,223],[-70,193],[3,177],[51,170],[228,151]],6,22),both([[-296,-470],[-261,-335],[-203,-152],[-166,-39],[-146,41],[-147,79],[-188,196]],2,9,{dust:.45}),both([[-129,-136],[-64,-115],[-46,-125],[3,-119],[58,-89],[94,-81],[205,-80]],2,6,{dust:.8})]},
 ramatuelle:{fleet:south,roads:[both([[-30,-126],[-33,-103],[-31.5,60],[-31,240],[-38,294],[-66,366],[-89,397]],4,8),both([[-35,285],[-96,179],[-99,146],[-165,-9],[-214,-52],[-289,-116]],2,8),{way:[[-30,-126],[-15,-129.6],[14,-134.5],[15.4,-127],[15.4,-72]],lanes:[{off:0,n:2,speed:3.2}],dust:.5}],
  walks:[{way:[[-15.9,-60],[-15.8,-40],[-14.6,-29]],n:9,wide:2.6}]}
}
// Gives a function of the clock of the ride, in seconds.
export function passers(s:Stage,name:keyof typeof places&string){
 const p=places[name],map=placeOf(name);if(!p||!map)return (_:number)=>{}
 const ground=(x:number,z:number)=>height(map,x,z)+.1,go=traffic(s.sc,p.roads,{low:s.low,ground,lit:s.night?'night':s.evening?'dusk':undefined,sun:s.sun,fleet:p.fleet,seed:name.length*41+p.roads.length})
 if(p.walks)strolls(s.sc,p.walks,{low:s.low,ground,seed:name.length*17})
 let glow=(_:number)=>{};const rows=(p.lit??[]).filter(r=>!s.low||r.bare)
 if(rows.length&&(s.night||rows.some(r=>!r.bare))){
  const posts_=rows.filter(r=>!r.bare),burn:Lamp[]=posts_.length?posts(s.sc,posts_,{low:s.low,ground}):[]
  // Across the harbour a lamp is a point over the road and a pale spot under it.
  if(s.night){for(const r of rows)if(r.bare){const n=r.way.length;let left=r.every/2;for(let i=0;i<n-1;i++){const [a,b]=[r.way[i],r.way[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;for(;left<l;left+=r.every*(.9+.2*Math.abs(Math.sin(left*7.3+i)))){const x=a[0]+ux*left-uz*r.off,z=a[1]+uz*left+ux*r.off,y=ground(x,z);burn.push({at:[x,y+(r.high??8),z],tint:r.tint??warm,pool:9,floor:y})}left-=l}}
   glow=lamps(s.sc,burn,.9)}
 }
 return (seconds:number)=>{go(seconds);glow(seconds)}
}
