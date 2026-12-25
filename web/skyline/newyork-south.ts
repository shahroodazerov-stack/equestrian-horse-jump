// What stands behind the gate. Here the town comes down to the shore as a wall: brick flats and
// lofts in one row, the taller houses of the next streets over their roofs, towers in groups behind,
// and the last ones only a shape in the haze. One avenue runs straight at the ring, so that the
// sky stands in it down to the street. Left of it a dome, right of it the power station.
import {luck,type Kit,type Site} from './kit'
import {flats,folded,glazed,granite,loft,plain,slab,stepped,type Look} from './towers'
import {court,domed,sign,station} from './uptown'

const {sin,cos,PI}=Math
type XZ=[number,number]
type Put=(name:string,x:number,z:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>void
// Two street plans meet at the shore. t: metres to the right of the street that points at the ring, s: metres along it.
export const avenue=173,wide=17,second=198
const turn=(deg:number)=>(t:number,s:number):XZ=>[s*sin(deg*PI/180)+t*cos(deg*PI/180),-s*cos(deg*PI/180)+t*sin(deg*PI/180)]
export const onGrid=turn(avenue)
const first=onGrid,other=turn(second)
export const shore:XZ[]=[first(-585,566),first(-300,564),first(-150,567),first(0,564),first(150,567),first(308,566),other(190,642),other(340,646),other(500,642),other(660,638)]
const kinds={court,domed,station,flats,folded,glazed,granite,loft,plain,slab,stepped}
type Lot=[kind:keyof typeof kinds,W:number,D:number,H:number,more?:Partial<Look>]|number
// A row of houses wall to wall. A number is a street of that many metres. to: 1 goes right, -1 left.
const rows:[grid:1|2,from:number,front:number,to:1|-1,lots:Lot[]][]=[
 // At the water, left of the avenue and right of it.
 [1,-wide,576,-1,[['court',40,30,82,{wall:0x9a6249}],['court',29,30,63,{wall:0x6f4636,trim:0xa8967a}],['loft',25,30,43,{wall:0xb08a66,trim:0x7e6c56}],['plain',21,26,113,{wall:0x55646b}],['court',45,32,89,{wall:0xb79c78,trim:0xd8ccb2}],15,
  ['domed',46,40,110],13,['loft',28,30,40,{wall:0x7b4636,trim:0xb8a88c}],['court',35,30,73,{wall:0x84503c}],['flats',47,22,93,{wall:0xc4beb0}],['loft',25,30,35,{wall:0xa5785c,trim:0xd0c2a4}],15,['court',41,30,68,{wall:0xa88b6a}],['loft',24,28,41,{wall:0x6f3e31}],['plain',29,28,84,{wall:0x8d6a55}],['loft',27,28,33,{wall:0xb9b2a2}],14,['court',38,30,64]]],
 [1,wide,576,1,[['plain',27,30,74,{wall:0xb8a688}],['court',43,32,98,{wall:0x7d4b3a,trim:0xbfae8e}],['loft',25,30,42,{wall:0xa67c5f,trim:0x6a5c4c}],15,['station',102,46,124]]],
 [2,36,652,1,[['court',42,30,92,{wall:0xa9775c}],['loft',26,30,44,{wall:0x6a4a3c,trim:0xb7a68a}],['plain',25,28,122,{wall:0x61727a}],['court',36,30,71,{wall:0xbda483}],14,['loft',30,30,39,{wall:0x8f5643}],['flats',45,22,97,{wall:0xbdb6a6}],['court',37,30,66,{wall:0x74483a}],['loft',24,28,42,{wall:0xc0ab8a,trim:0x7e705b}],15,['court',40,30,79,{wall:0x93604a}],['plain',30,28,64,{wall:0xa99478}],['loft',28,28,36,{wall:0x7a4c3d}],14,['court',38,30,72,{wall:0xb49a78}],['plain',28,28,87,{wall:0x6b7980}],['loft',26,28,34,{wall:0x86503d}]]],
 // The next street: twenty to thirty floors, office houses with shoulders and glass between them.
 [1,-wide,640,-1,[['stepped',36,34,142,{wall:0xbfa786,crown:'house',flood:.2}],['plain',30,30,103,{wall:0x7a5140}],3,['slab',41,30,121,{wall:0x2c2824}],['stepped',37,34,157,{wall:0xa87459,trim:0x6b4a3b,crown:'steps',flood:.3}],16,['plain',36,28,76,{wall:0xa08c74}],['plain',29,28,67,{wall:0x805341}],14,['granite',36,34,127,{wall:0x9e8a80}],['plain',33,30,106,{wall:0xae9a7c}],['plain',28,28,85,{wall:0x7e5546}],15,['stepped',38,34,115,{wall:0xb49a7c,crown:'house',flood:.1}],['plain',32,30,95,{wall:0x8d7a66}],['plain',30,28,74,{wall:0x93604a}]]],
 [1,wide,642,1,[['plain',31,32,119,{wall:0x93705a}],['stepped',40,36,161,{wall:0xc6b595,trim:0x8f8067,crown:'house',flood:.35}],18,['plain',30,28,68,{wall:0x9b6a50}],['plain',34,28,79,{wall:0xa7977c}],['plain',30,28,60,{wall:0x7c4d3e}],14,['plain',31,28,100,{wall:0x86604c}],['plain',35,28,72,{wall:0xad9c80}],['plain',27,28,58,{wall:0x74483a}]]],
 [2,58,716,1,[['stepped',38,36,149,{wall:0xb58a68,trim:0x7a5743,crown:'steps',flood:.3}],['plain',34,30,109,{wall:0xa08c74}],4,['slab',43,32,130,{wall:0x3a332c,glass:0x3a2f24}],['plain',29,28,86,{wall:0x805341}],16,['plain',34,30,116,{wall:0xb3a285}],['granite',36,34,134,{wall:0xa58c82}],['plain',30,28,91,{wall:0x8a5a47}],15,['stepped',36,34,125,{wall:0xa77f60,crown:'house',flood:.1}],['plain',32,28,97,{wall:0x9c8b74}],['plain',30,28,77,{wall:0x74483a}]]]
]
// Towers stand in groups of three and four and hide part of one another. The one of glass is turned out of
// the grid, and for some strides it hands the morning sun to the ring.
const towers:[grid:1|2,kind:keyof typeof kinds,t:number,s:number,W:number,D:number,H:number,more?:Partial<Look>,turned?:number][]=[
 [1,'stepped',-43,780,46,42,199,{wall:0xc2ad8b,trim:0x877660,crown:'lantern',flood:.6,lit:.16}],[1,'glazed',-93,848,38,36,233,{wall:0x7d949d,glass:0x557887,flood:.12,lit:.16},-23],[1,'stepped',-139,772,42,38,176,{wall:0xa66f55,trim:0x74503f,crown:'temple',flood:.45}],[1,'granite',-186,852,37,35,160,{wall:0xa89088}],
 [1,'slab',41,766,42,36,172,{wall:0x25211d,glass:0x2a241e}],[1,'stepped',88,842,48,44,251,{wall:0xcdbd9b,trim:0x93836a,crown:'pyramid',flood:.95,lit:.17}],[1,'plain',134,776,34,32,138,{wall:0x9a7f68}],
 // The avenue goes on between its houses until the air closes it.
 [1,'plain',-38,905,40,36,188,{wall:0xa58a6e,away:120}],[1,'plain',37,948,38,34,170,{wall:0x7f5f4d,away:200}],[1,'plain',-36,1040,36,36,214,{wall:0xb7a78c,away:380}],[1,'plain',36,1105,36,36,196,{wall:0x5e6f77,away:480}],[1,'plain',-35,1185,36,36,176,{wall:0x9c8b74,away:680}],
 [1,'stepped',-408,770,40,36,172,{wall:0xb58a68,trim:0x7a5743,crown:'spire',flood:.5}],[1,'slab',-458,826,44,34,142,{wall:0x39332c}],[1,'plain',-500,756,32,30,110,{wall:0xa79a84}],
 [2,'stepped',92,826,46,42,240,{wall:0xc7b592,trim:0x8b7b63,crown:'lantern',flood:.8,lit:.16}],[2,'folded',143,852,42,40,199],[2,'granite',186,804,38,36,158,{wall:0x9c8379}],[2,'slab',52,880,34,32,179,{wall:0x33383a,glass:0x2f3b41}],
 [2,'stepped',352,818,42,38,179,{wall:0xad8062,trim:0x74543f,crown:'temple',flood:.4}],[2,'glazed',398,860,36,34,194,{glass:0x47606a}],[2,'plain',440,808,34,32,133,{wall:0xb7a88c}]
]
// The next boroughs: bearing, distance, width, depth, height, and the metres of air before them.
const haze:[number,number,number,number,number,number,number?][]=[
 [149.6,950,34,30,103,260],[156.6,960,38,30,87,240,0x9a8672],[160.4,980,36,32,155,260],[166.4,1000,34,32,168,280,0x8c7864],[179.8,985,38,34,180,260,0x5e6f77],[185.4,960,34,30,78,240],[191.6,970,40,30,69,250,0x9b8a72],[196.6,985,36,32,132,260,0x6d7a80],
 [214.6,990,36,32,137,260],[220.4,985,34,32,116,260,0x8a7562],[224.4,1010,32,30,141,280],[228.6,1000,34,30,94,280],
 [133.6,1150,44,34,116,620],[137.4,1240,40,34,159,760],[141.2,1130,38,32,110,600],[144.8,1220,46,38,197,740],[147.6,1090,36,32,139,560],[151.4,1190,48,34,96,700],[155.0,1250,44,34,109,780],[158.2,1120,40,34,148,600],[161.6,1230,46,40,240,760],[164.2,1100,36,34,188,560],[166.7,1240,50,42,276,780],[169.4,1130,38,34,208,620],
 [177.0,1150,40,36,217,640],[179.4,1250,48,42,282,780],[182.2,1120,40,34,166,600],[184.8,1230,42,36,136,760],[188.0,1140,46,34,82,640],[191.0,1240,50,36,103,780],[193.8,1130,40,34,94,620],[197.0,1230,44,38,184,760],[199.4,1110,38,34,159,580],[202.0,1240,50,42,260,780],[204.8,1130,40,36,199,620],[207.4,1240,44,38,228,780],[210.2,1130,38,34,157,620],[213.2,1220,46,38,188,740],[216.6,1110,38,34,121,600],[220.0,1220,42,36,164,740],[223.6,1120,38,34,108,620],[227.4,1220,44,36,143,740],[231.6,1130,40,34,99,620],[236.0,1220,42,34,125,740],[240.6,1140,40,34,85,640]
]
export function south(k:Kit,low:boolean,put:Put){
 const at=[first,other],yaw=[360-avenue,360-second]
 rows.forEach(([g,from,front,to,lots],r)=>{let t=from;lots.forEach((lot,i)=>{
  if(typeof lot==='number'){t+=to*lot;return}
  const [kind,W,D,H,more]=lot,c=t+to*W/2,back=1.8*luck(r,i,3),[x,z]=at[g-1](c,front+D/2+back);t+=to*(W+.7);if(low&&front>620&&kind==='plain'&&i%2)return
  put(`south ${kind} ${r}.${i}`,x,z,yaw[g-1],W,D,s=>{kinds[kind](s,{W,D,H,seed:r*41+i*13+5,low,...more})
   if(r===0&&i===4)sign(s,['HOTEL'],-14,D/2-3,H+3,7,k.skin({form:4,wall:0x33302c,storey:3,bay:3,wide:2,tall:2}),0xff4a30,low)})
 })})
 towers.forEach(([g,kind,t,s,W,D,H,more,turned],i)=>{const [x,z]=at[g-1](t,s);put(`south tower ${i}`,x,z,yaw[g-1]+(turned??0),W,D,q=>kinds[kind](q,{W,D,H,seed:i*17+305,low,...more}))})
 haze.forEach(([deg,d,W,D,H,away,wall],i)=>{if(low&&i%3===1)return;const x=d*sin(deg*PI/180),z=-d*cos(deg*PI/180);put(`south far ${deg}`,x,z,yaw[deg<198?0:1]+4*(luck(i,8)-.5),W,D,q=>plain(q,{W,D,H,seed:i*7+700,low:low||away>500,away,...(wall===undefined?{}:{wall})}))})
 // Steam from the other roofs of the town.
 for(const [g,t,s,h,size,dark] of [[1,-120,686,104,3.2,0],[1,60,690,136,3.4,0],[2,120,764,110,3.6,.1],[1,-330,690,92,3,0]] as const){const [x,z]=at[g-1](t,s);k.steam.push([x,h,z,size,t*.31,dark])}
}
