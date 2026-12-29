// The town that looks down on Port Hercule, house by house where one knows it from the pictures of the
// show: the long balconies of the Shangri-La, the cream tower with the blue awnings beside it, the
// frame of brick behind the pool, the dark round tower under the Moyenne Corniche, the yellow flats with
// the yellow awnings across the water. On the Rock the houses along the rampart stand as they
// were built, narrow, each with its own height and paint, and at the end of the row the palace.
import type {Building} from '../../estate'
import {cloth,front,parapet} from '../../estate-fronts'
import type {Skin,Style} from '../../estate-styles'
import {Body,type P3} from '../body'
import {Face} from '../joinery'
import {lot,washed as tinted} from '../lived'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {facing} from './bits'
import type {Stage} from './stage'
import {litWall,pools} from './uplight'
import {level} from './head-of-port'
import type {Lit} from './town-lamps'
import {behind,taken,ville} from './ville'

const {hypot,max,min,round,floor,PI,cos,sin,abs}=Math
const render=2,clay=7,gravel=9
// By daylight the town is pale: on the photographs from the ring the plaster has a tenth of the colour one remembers, even the yellow flats.
const calm=(c:number,k=.28)=>{const r=c>>16,g=c>>8&255,b=c&255,l=.3*r+.59*g+.11*b,m=(v:number)=>round((v+(l-v)*k)*.97);return m(r)<<16|m(g)<<8|m(b)}
const plaster=(...c:number[]):Skin[]=>c.map(v=>[render,calm(v)] as const)
const flat=(kind:number,awning:keyof typeof cloth|undefined,wall:number,trim:number,o:Partial<Style>={}):Partial<Style>=>({kind:kind+100*(awning?cloth[awning]:0),walls:plaster(wall),trim:[calm(trim)],roofs:[[gravel,0xb9b2a4]],deck:[gravel,0xb4ada0],storey:3.1,...o})
const known:Record<string,Partial<Style>>={
 // Ledges the colour of cream, grey panes, white shutters between piers of brown brick, and only three or four of its awnings let down (0183).
 'Le Shangri-La':{...flat(front.long+parapet.glass,'linen',0xcfc8c1,0xfbf8f1),trim:[0xf4f1ef],wrap:true},
 // Cream, the lightest front in the row, with dark rooms behind its loggias; hardly anybody has the awning down, and those are blue (0183).
 'Palais Héraclès':{...flat(front.long+parapet.solid,'azure',0xf0dfae,0xf2e6c4),walls:[[render,0xd0c3a6]],trim:[0xd9ccb0]},
 // Bands of terracotta before long balconies, the walls behind them a pale grey rose (0183).
 'Les Caravelles':{...flat(front.long+parapet.solid,'linen',0xb9a9aa,0x8d5d50),wrap:true},
 'Ermanno Palace':flat(front.long+parapet.glass,'linen',0xb7a68a,0xd9cfb8),
 'Le Panorama':flat(front.long+parapet.solid,'linen',0xcdbfa4,0xe6e1d4),
 'Le Schuylkill':flat(front.glass+parapet.bars,undefined,0x57554f,0xc6c4bb),
 'Le Beau Rivage':flat(front.frame,'linen',0xd6bd8a,0xe6d2a4),
 // An ochre house of the first years of the harbour, a cornice and a low top floor (0183).
 'Le Winch':{kind:2,walls:[[render,0xcda577]],trim:[0xe6d2ab],storey:4.1,deck:[gravel,0xb7a88e]},
 // Over the head of the port, right of the rock (0183): a pale rose house with white round its windows, then a palazzo in dark red with a cornice
 // under its tiles, an ochre one whose corner is a loggia, a plain cream one lower down.
 'Les Bruyères':{kind:2,walls:[[render,0xd2b0a0]],trim:[0xefe6da],roofs:[[clay,0x96604c]],pitch:.24,storey:3.7},
 'Villa Montjoie':{kind:2,walls:[[render,0x9a4638]],trim:[0xd8b49c],roofs:[[clay,0xa0543e]],pitch:.26,storey:4.4},
 'Villa Colombe':{kind:2,walls:[[render,0xb78f62]],trim:[0xe0cda8],roofs:[[clay,0x93614a]],pitch:.28,storey:3.4},
 'Les Princes':{kind:2,walls:[[render,0xc08a5c]],trim:[0xead2ae],deck:[gravel,0xb39a80],storey:3.9},
 'Harbour Crest':flat(front.long,'white',0xefe9dc,0xf6f3ea),'Harbour Lights':flat(front.long,'white',0xf1ede2,0xf8f6f0),
 'Villa Stella':flat(front.long,'orange',0xe6d3b6,0xf4efe2),'Palais Cynthia':flat(front.long,'plain',0xe3cfae,0xf1e8d4),'Résidence Herakleia':flat(front.long,'blue',0xf2eee4,0xfaf8f2),
 'Les Jacarandas - Bât. 1':flat(front.long,'plain',0xd8c6a6,0xf0e9da),'Les Jacarandas - Bât. 2':flat(front.long,'plain',0xd8c6a6,0xf0e9da),
 'Park Palace':flat(front.glass,undefined,0x6b5a4c,0x4d4640),'Sun Tower':flat(front.long,'white',0xeceae2,0xf7f5ef),'Palais Armida':flat(front.long,'white',0xe8e2d4,0xf5f2ea),
 'Buckingham':flat(front.long,'white',0xe9e6dc,0xf6f4ee),'Le Millefiori':flat(front.glass,undefined,0x9a978e,0xe2dfd6),
 "L'Engelin":flat(front.long,'white',0xe9e7e0,0xf5f3ee),
 'Musée Océanographique':{},
 // Cream walls, white round the windows, a balustrade along the edge of the roof.
 'Pensionnat des Dames de Saint-Maur':{kind:2,walls:plaster(0xf0dfb2),trim:[0xfaf4e2],storey:4.4,deck:[gravel,0xc4b9a4]},'Foyer Sainte-Dévote':{kind:2,walls:plaster(0xf3e6c6),trim:[0xfbf7ea],storey:4,deck:[gravel,0xc4b9a4]},"Ministère d'État":{kind:2,walls:plaster(0xefe2c2),trim:[0xf9f3e2],storey:4.6,deck:[gravel,0xbfb5a0]},
}
const sheet:Partial<Style>={kind:-3,walls:[[render,0xab9a88]],trim:[0xab9a88],roofs:[[gravel,0xa89c86]],deck:[gravel,0xa89c86],parapet:0,storey:3.1}
const pane:Partial<Style>={...sheet,walls:[[render,0x4a545c]],trim:[0x4a545c]}
const old=(o:Partial<Style>={}):Partial<Style>=>({kind:front.row,walls:plaster(0xf1e6d0),trim:[0xf4ecd9],roofs:[[clay,0xb0643f],[clay,0xa65a3a],[clay,0xbb7550]],pitch:.34,storey:3.3,parapet:1,...o})
const area=(p:number[])=>{let a=0;for(let i=0,n=p.length/2;i<n;i++){const j=(i+1)%n;a+=p[2*i]*p[2*j+1]-p[2*j]*p[2*i+1]}return a/2}
// A block of the survey along the rampart holds a dozen houses. Here they are taken apart again along every side that sees the harbour.
function rampart(b:Building,i0:number):Building[]{
 const p=b.p,n=p.length/2,turn=area(p)<0?-1:1,out:Building[]=[{...b,h:b.h-3.2,r:2,own:old()}]
 for(let i=0;i<n;i++){
  const j=(i+1)%n,ax=p[2*i],az=p[2*i+1],dx=p[2*j]-ax,dz=p[2*j+1]-az,l=hypot(dx,dz);if(l<6.5)continue
  const nx=dz/l*turn,nz=-dx/l*turn,far=hypot(ax,az)||1;if(-(nx*ax+nz*az)/far<.12)continue
  const m=max(1,round(l/8.6)),q=(k:number,s:number)=>lot([i0*31+i,k,s]),cut=Array.from({length:m+1},(_,k)=>k===0?0:k===m?1:(k+.42*(q(k,1)-.5))/m)
  for(let k=0;k<m;k++){
   const a=cut[k]+.0008,c=cut[k+1]-.0008,o=.9*q(k,2),d=8.4+2*q(k,3),h=b.h*(.80+.52*q(k,4)),P=(t:number,e:number)=>[ax+dx*t+nx*e,az+dz*t+nz*e]
   out.push({...b,n:'',h,r:q(k,5)<.78?2:0,p:[...P(a,o),...P(c,o),...P(c,o-d),...P(a,o-d)],s:undefined,own:old({chimneys:q(k,6)<.4?0xc9a27c:undefined})})}
 }
 return out
}
// The Ligures on 0183: every floor is a little narrower than the one below it, on the right all the way up and on the left from two thirds of its
// height, and the front is folded, out at a third of its width, in again behind that, and out to the right end. [height, left end, right end].
const outline=[[0,-39,31.4],[16.7,-39,31.4],[21.5,-39,29.9],[29.4,-39,22.8],[37.3,-39,16.4],[39.6,-38.5,14.2],[41.5,-22,12.2],[45,-18.3,8.5],[52,-15,4.4],[54,-10,2.4],[57,-7,.6]] as const,fold=[[-39,0],[-10.4,-9],[8.5,-3],[31.4,-10]] as const
function along<T extends readonly number[]>(l:readonly T[],v:number,c:number){let i=1;while(i<l.length-1&&l[i][0]<v)i++;const a=l[i-1],b=l[i],t=max(0,min(1,(v-a[0])/(b[0]-a[0])));return a[c]+(b[c]-a[c])*t}
function terraced(b:Building):Building[]{
 const n=b.p.length/2,cx=b.p.reduce((t,v,i)=>i%2?t:t+v,0)/n,cz=b.p.reduce((t,v,i)=>i%2?t+v:t,0)/n,l=hypot(cx,cz),dx=cx/l,dz=cz/l,rx=-dz,rz=dx,s=3.17
 return Array.from({length:18},(_,i)=>{const h=(i+.5)*s,u0=along(outline,h,1),u1=along(outline,h,2),P=(a:number,o:number)=>[cx+rx*a+dx*o,cz+rz*a+dz*o],us=[u0,...fold.map(f=>f[0]).filter(u=>u>u0+1&&u<u1-1),u1]
  return {...b,n:'',y:b.y+i*s,h:s,r:0,s:undefined,p:[...us.flatMap(u=>P(u,along(fold,u,1))),...P(u1,8),...P(u0,8)],own:{...flat(front.glass+parapet.bars,undefined,0xa89a87,0xf4e8d8),storey:s,parapet:.3}}})
}
// What the survey says of heights on the slope behind the boulevard is a guess, the same few numbers again and again. These were measured on 0183
// from the camera's own place, where every one of them stands exactly as wide as on the map: metres, and what it is like.
const house=(c:number,trim=0xefe8d9):Partial<Style>=>({kind:2,walls:[[render,c]],trim:[trim],storey:3.5,deck:[gravel,0xb0a596]}),tiled:Partial<Style>={roofs:[[clay,0x9b6450]],pitch:.62}
const slope:Record<string,readonly [number,Partial<Style>]>={
 // The long one with the blue panes under the Ligures, twelve floors and a terrace, in two halves of the map.
 'Les Mandariniers':[36.5,flat(front.long+parapet.glass,'linen',0x9a9893,0xe6e0d8)],'Les Orangers':[40.5,flat(front.long+parapet.glass,'linen',0x9a9893,0xe6e0d8)],
 // A sheet of pale grey panels, hardly a balcony on it.
 'Observatoire':[31,flat(front.frame,'linen',0xbab9ba,0xd2d0cf)],
 'Les Villas des Pins - Bât. A':[27.5,flat(front.long+parapet.solid,'linen',0xd6d2cc,0xefede8)],'Les Villas des Pins - Bât. B':[27,flat(front.long+parapet.solid,'linen',0xd9d5cf,0xf0eee9)],
 // Two palazzi of the first years of the century, cream, with a cornice and long balconies of stone.
 "L'Emeraude":[26,{kind:2,walls:[[render,0xe2d6c2]],trim:[0xf2ebdd],storey:4,deck:[gravel,0xb7ab98]}],'Adélaida Palace':[20,{kind:2,walls:[[render,0xe3d5b2]],trim:[0xf0ead8],storey:3.9,deck:[gravel,0xb7ab98]}],
 // The old houses under the Moneghetti, wall over wall at the left edge of 0183: the survey has the plan of each and gives all of them two floors. Read off
 // the photograph with its foot on the map: a cream one of four floors under a storey of red with white windows, a yellow one, two with balconies,
 // a small grey one under tiles, one in ochre, one the colour of brick, beige ones between them.
 'Villa Negro':[12.6,house(0xe0d3b8)],'Villa Clotilde':[23.5,house(0xdcc594)],"L'Horizon":[22.3,flat(front.long+parapet.bars,'linen',0xc9a894,0xe2d3c4)],
 "Les Boutons d'Or":[17,{...house(0xc3c4c2),...tiled}],'Villa Les Coccinelles':[21,{...house(0xcdb795),...tiled}],'Villa J. Rey':[21.5,{...house(0xc8b496),...tiled}],'Villa P. Medecin':[9,{...house(0xd6cbb8),...tiled}],
 'Villa Keller':[18,{kind:2,walls:[[render,0xe6dfd2]],trim:[0xf1ece2],storey:3.4,deck:[gravel,0xb0a596]}],
 'Les Rotondes':[15,flat(front.glass+parapet.bars,'linen',0x8aa0b4,0xe6e8ea)],'Les Magnolias':[15,flat(front.long+parapet.solid,'linen',0x94605a,0xeeeae4)],
 'La Felouque':[40,flat(front.long+parapet.bars,'linen',0xd9d3c8,0xf3f0ea)],'Le Stella':[27.7,flat(front.long+parapet.solid,'linen',0xd8cdbd,0xece6da)],'Palais Bel Azur':[15,{kind:2,walls:[[render,0xe4d8c0]],trim:[0xf1eada],storey:3.7,roofs:[[clay,0x9c6a58]],pitch:.3}],
 'Beverly Palace bloc A':[48,flat(front.long+parapet.solid,'linen',0xb9b2ac,0xe4e1dc)],
 // In the gap between the long block and the cream tower: a high one with small windows in rows, before it white balconies with blue panes.
 'Les Tropiques':[51,flat(front.frame,'linen',0xd6c2b4,0xd9c9bd)],'Les Jacarandas - Bât. 5':[39.6,flat(front.long+parapet.glass,'azure',0xc9d2da,0xeff1f2)],'Villa Stella':[34,flat(front.long+parapet.solid,'linen',0xe6d3b6,0xf4efe2)],
 // Right of the cream tower: a round one, its four upper floors all glass and the ones below brown, over the pale blue house; behind it a flat grey block.
 'Résidence Herakleia':[41,flat(front.glass+parapet.bars,'linen',0x8f8278,0xcfc5ba)],"Soleil d'Or":[12.3,flat(front.long,'linen',0xdcd5c8,0xefe9de)],'Les Oliviers':[41,flat(front.long+parapet.solid,'linen',0xa8a199,0xcac4ba)],
 // The old hotel with its tall pilasters. It stands on a wall of cut stone as high as itself.
 'Palais du Soleil':[35.8,{kind:2,walls:[[render,0xe6dac2]],trim:[0xf3ecdc],storey:5.2,deck:[gravel,0xb7ab98]}],'Harbour Lights':[39,flat(front.long+parapet.solid,'linen',0xe2ddd4,0xf6f4ee)],
 'Villa Bellevue Bât. A':[30.3,flat(front.frame,'linen',0xa9b1ba,0xd3d6da)],'Villa Bellevue Bât. B':[19.9,{kind:2,walls:[[render,0xe2d6c0]],trim:[0xf0e9da],storey:4,deck:[gravel,0xb7ab98]}],
 'Palais Armida':[57.5,flat(front.long+parapet.solid,'linen',0x8d6d62,0xe9dcd6)],
 // Over the rock on the right of the boulevard: two mansard houses, rose and white with panes the colour of the sky, long cream ones with bands of
 // windows, one of dark glass in a white frame, and beside the round tower a high cream one.
 'Villa Hermosa':[32.9,{...flat(front.loggia+parapet.glass,'linen',0xc4bac2,0xe6e0e2),roofs:[[gravel,0x6f747c]],pitch:.5}],'Villa de Rome':[33.7,flat(front.loggia+parapet.solid,'linen',0xdac9c6,0xf0e9e6)],'Le Windsor':[38.4,flat(front.long+parapet.solid,'linen',0xe9e6e2,0xf7f5f2)],
 'Le Royal':[34,flat(front.long+parapet.solid,'linen',0xc9bda6,0xddd3be)],'Le Shakespeare':[36.4,flat(front.long+parapet.solid,'linen',0xd9d0bf,0xeae3d4)],'Villa Sevigne':[36.9,flat(front.glass,'linen',0x5f7684,0xe9ebec)],'Girasole':[30.9,flat(front.frame,'azure',0x8fa0ae,0xe6e8ea)],
 'Saint André':[29.1,{kind:2,walls:[[render,0xe3d6b8]],trim:[0xf1ead8],storey:3.3,deck:[gravel,0xb7ab98]}],'Le Victoria':[30,flat(front.long+parapet.solid,'linen',0xc99c92,0xe6c6bc)],
 'FANB':[24.6,flat(front.long,'linen',0xd9cfc2,0xece6da)],'Le Splendido':[25,flat(front.long,'linen',0xe2dace,0xf0ebe0)],'Buckingham':[34.5,flat(front.long,'linen',0xe9e6dc,0xf6f4ee)],
 // Piers of white from the ground to the roof, a dark strip of glass between them, white balconies in the other bays.
 'Le Millefiori':[117,flat(front.long+parapet.solid,'linen',0x7c7872,0xd8d5cf)],'Château de Plaisance':[29.1,flat(front.frame,'linen',0x9aa0a9,0xb9bec5)],
}
const spot=(b:Building,x:number,z:number)=>{const n=b.p.length/2;return hypot(b.p.reduce((t,v,i)=>i%2?t:t+v,0)/n-x,b.p.reduce((t,v,i)=>i%2?t+v:t,0)/n-z)<4}
// The height model was measured from above, over the roofs: between houses that stand wall to wall it takes a dozen metres of house for ground.
// On 0183 the tower behind the pool, the Schuylkill and the villas under the Moyenne Corniche are all lower by that. Up in the wood it is still eight or nine: the rows of 0183 stand that much lower.
const settle=(z:number,y:number)=>z<230||y<14?y:y-min(13,(y-14)*.30)*max(z>700&&y>96?.68:0,min(1,(132-y)/30))*min(1,(z-230)/90)
export const town=(b:Building,far:boolean):Building|Building[]|undefined=>{
 const r=placed(b,far);if(!r||far&&b.y<20)return r
 const n=b.p.length/2,z=b.p.reduce((t,v,i)=>i%2?t+v:t,0)/n,d=settle(z,b.y)-b.y;if(!d)return r
 return Array.isArray(r)?r.map(q=>({...q,y:q.y+d})):{...r,y:r.y+d}
}
// The blocks over the Moyenne Corniche, a kilometre off. On 0183 each of them is a stack of white or cream edges over dark rooms, the ends plain, a floor
// set back on top of it with the house of the lifts, and below it a wall that holds the garden; the crowns before it hide the lowest floor.
const shifted=(p:number[],s:number)=>{/* narrower by the end that lies towards the middle of the port */const n=p.length/2,far=Array.from({length:n},(_,i)=>i).reduce((m,i)=>Math.atan2(p[2*i],p[2*i+1])>Math.atan2(p[2*m],p[2*m+1])?i:m,0);return p.map((v,i)=>{const o=p[2*far+i%2];return o+(v-o)*s})}
const shrunk=(p:number[],s:number,x=0,z=0)=>{const n=p.length/2,cx=p.reduce((t,v,i)=>i%2?t:t+v,0)/n,cz=p.reduce((t,v,i)=>i%2?t+v:t,0)/n;return p.map((v,i)=>i%2?cz+z+(v-cz)*s:cx+x+(v-cx)*s)}
function aloft(b:Building,q:(s:number)=>number):Building[]{
 const wall=[0xb9a78e,0xcfc4b0,0xb58f7e,0xc2a878,0xa79a88,0xcdc7ba,0xc49f8c][floor(7*q(21))],trim=[0xe9e2d4,0xefebe2,0xd9c8b2,0xe6d9c8][floor(4*q(22))],h=b.h*(.62+.20*q(23)),up=shrunk(b.p,.58+.22*q(24),5*(q(25)-.5),5*(q(26)-.5))
 return [{...b,h,r:0,s:undefined,own:flat(front.long+(q(27)<.72?parapet.solid:parapet.glass),q(28)<.5?'linen':'azure',wall,trim,{storey:2.9})},
  {...b,n:'-',y:b.y+h-.4,h:3.3,p:up,r:q(29)<.36?2:0,s:undefined,own:{...flat(front.glass,undefined,0x6d7478,trim),roofs:[[clay,0x8c5f4c]],pitch:.3}},
  {...b,n:'-',y:b.y+h+2.4,h:2.6+1.4*q(30),p:shrunk(b.p,.17,9*(q(31)-.5),6*(q(32)-.5)),r:0,s:undefined,own:{...sheet,walls:[[render,wall]]}},
  {...b,n:'-',y:b.y-4,h:4.6,p:shrunk(b.p,1.12),r:0,s:undefined,own:{...sheet,walls:[[render,0x8f8574]]}}]
}
// And those crowns: pines and holm oaks before every house on that slope and between them, from the gardens up to its sills.
export const uphill=(far:readonly Building[]):Hill[]=>far.flatMap((b,i)=>{
 const n=b.p.length/2,cx=b.p.reduce((t,v,j)=>j%2?t:t+v,0)/n,cz=b.p.reduce((t,v,j)=>j%2?t+v:t,0)/n,d=hypot(cx,cz);if(b.y<70||cz<650||d>1700||b.k===9)return []
 const Q=(k:number,s:number)=>lot([i*37+k,s,733]),wide=max(...b.p.map((v,j)=>j%2?hypot(v-cz,b.p[j-1]-cx):0)),y=b.y+settle(cz,b.y)-b.y,m=b.k===1?6+floor(4*Q(0,1)):2+floor(3*Q(0,1))
 return Array.from({length:m},(_,k)=>{const a=(k+.5+.8*(Q(k,2)-.5))/m*2.5-1.25,R=wide+2+5*Q(k,3),ux=-cx/d,uz=-cz/d,x=cx+R*(ux*cos(a)-uz*sin(a)),z=cz+R*(uz*cos(a)+ux*sin(a)),fall=.34*R*cos(a),pine=Q(k,4)<.34,cypress=!pine&&Q(k,4)<.44,h=(pine?9:cypress?10:7)+5*Q(k,5)
  return {kind:pine?'pine':cypress?'cypress':'olive',x,z,at:y-fall-.6,h,w:h*(pine?.62:cypress?.2:.86),yaw:6.283*Q(k,6),tint:.62+.4*Q(k,7),dye:/* dark and cool in the shade of the mountain */[.27,.31,.46]} as Hill})
})
type Hill={kind:'pine'|'olive'|'cypress',x:number,z:number,at:number,h:number,w:number,yaw:number,tint:number,dye:[number,number,number]}
function placed(b:Building,far:boolean):Building|Building[]|undefined{
 // "Yellow" in the survey is no paint: the plaster is cream.
 if(b.c)b={...b,c:''}
 // Measured on 0183 from the camera's own place. The slab of the Shangri-La is seventeen metres deep and sixty long, with a plain sandy end wall
 // towards the harbour; what the survey has before it on the side of the ring are two low floors under a terrace. The Caravelles and the house
 // behind it have twelve floors and no more.
 if(b.n==='Le Shangri-La')return [{...b,s:undefined,p:[125.26,141.69,117.42,140.74,117.56,139.15,108.9,138.1,103.7,198.7,118.1,200.3],own:known[b.n]},
  // Half of that end wall is one sheet of sandy brick without a window; it goes up past the terrace to the house of the lifts.
  {...b,n:'',h:b.h+1,r:0,s:undefined,p:[125.51,141.34,117.56,140.38,117.36,141.99,125.32,142.93],own:sheet},{...b,n:'',h:b.h+4,r:0,s:undefined,p:[125.55,140.95,121.98,140.52,121.36,145.89,124.91,146.29],own:sheet},
  // Beside its balconies it has one small window on every floor.
  ...Array.from({length:9},(_,i)=>({...b,n:'',y:b.y+b.h-2.9-i*3.1,h:1.25,r:0,s:undefined,p:[119.62,140.56,118.62,140.44,118.6,140.6,119.6,140.72],own:pane})),{...b,n:'',h:7.4,r:0,s:undefined,p:[108.6,138.1,89.3,135.8,82,195.9,103.4,198.7],own:flat(front.long+parapet.solid,'white',0xe6d2c4,0xf1ebe0)}]
 // The three before it, measured the same way: eight floors under brown tiles with rosy balconies, before its end a red one of six with white round
 // the windows, and to the right of both a low rose house with a white terrace on its roof. The survey guesses all three at a third of that.
 if(!far&&b.k===1&&!b.n&&spot(b,121,122))return {...b,h:31,s:undefined,own:{...flat(front.long+parapet.glass,'linen',0xd6c3ba,0xdcc6bf),roofs:[[clay,0x9d7a6c]],pitch:.68}}
 if(!far&&b.k===0&&!b.n&&spot(b,104,92))return {...b,h:24.6,r:2,s:undefined,own:{...flat(front.loggia+parapet.solid,'linen',0x93645c,0xe6dcd2),walls:[[render,0x93645c]],roofs:[[clay,0x9d7a6c]],pitch:.78,wrap:true}}
 if(b.n==='Albatros')return {...b,h:20.6,s:undefined,own:{...flat(front.long+parapet.solid,'rose',0xcf9a92,0xf1e8e0),wrap:true}}
 if(b.n==='Les Caravelles')b={...b,h:38};if(b.n==='Ermanno Palace')b={...b,h:30};if(b.n==='Le Panorama')b={...b,h:40};if(b.n==='Le Schuylkill')b={...b,h:72};if(b.n==='Le Winch')b={...b,h:21.5}
 // On the slope under the Jardin Exotique the floors of the Ligures step up from both sides to a point, every one with a balcony along it (0183).
 if(b.n==='Les Ligures')return terraced(b)
 // At the foot of the cream tower its own low wings, a yellow one with square windows and the terrace over the garages. No tiles there (0183).
 if(!far&&b.n==='Social Funds of Monaco')return {...b,h:19.9,r:0,own:{kind:2,walls:[[render,0xdfcb98]],trim:[0xeadcb8],storey:4,deck:[gravel,0xb7ab98]}}
 if(!far&&b.k===1&&spot(b,85.4,223.6))return {...b,h:18.7,r:0,own:flat(front.loggia+parapet.solid,'linen',0xdccfb8,0xece3d2)}
 if(b.n==='Sûreté Publique de Monaco')return {...b,r:0,own:{kind:2,walls:[[render,0xd8cbb4]],trim:[0xeae1d0],storey:3.8,deck:[gravel,0xb7ab98]}}
 // The survey has a shed at the end of the sand that is not there during the show.
 if(b.k===8&&spot(b,19.1,174.6))return undefined
 if(!far&&!b.n){if(spot(b,418.8,354))return {...b,h:25.4,r:2,own:{...house(0xbf9560),...tiled}};if(spot(b,416.2,365))return {...b,h:21,r:2,own:{...house(0xb5805f),...tiled}};if(spot(b,411.9,376.8))return {...b,h:9.5,r:0,own:house(0xe9e5dc)}}
 const seen=slope[b.n];if(seen){const q={...b,h:seen[0],r:seen[1].pitch?2:0,own:seen[1]};/* Its front goes down past the edge of the rock to the street below. */return b.n==='Villa Negro'?[q,{...b,n:'-',y:b.y+12.5,h:8.4,p:shrunk(b.p,.93),r:2,own:{...house(0x8e3f35,0xf1ece2),storey:4,roofs:[[clay,0x7c4a3e]],pitch:.8}}]:/* Its right end stands further left than on the map. */b.n==='La Felouque'?{...q,p:shifted(b.p,.61)}:b.n==='Observatoire'?{...q,y:b.y-14,p:b.p.map(v=>v*.93)}:b.n==='Palais du Soleil'?[{...q,y:b.y+17,h:19},{...b,n:'',h:17,r:0,own:{...sheet,walls:[[render,0xa39e96]],trim:[0xa39e96]}}]:q}
 if(!b.n&&spot(b,378.2,321.9))return {...b,h:19.7,r:2,own:old()}
 const own=known[b.n];if(own)return Object.keys(own).length?{...b,own}:b
 const x=b.p[0],z=b.p[1],q=(s:number)=>lot([round(x),round(z),s])
 // Behind the terrace a round tower of bronze glass stands up to the skyline of the hill, darker than all the plaster round it, with an open rail
 // round its roof (0058, 0059). The survey has its plan right and half its height.
 if(b.k===1&&!b.n&&b.p.length===32&&b.y>78&&b.y<88)return {...b,h:61,r:0,own:{...flat(front.lattice,undefined,0xa9a59a,0xe2dfd6),storey:3.2,parapet:2.4}}
 // The chapel of Sainte-Dévote stands at the bottom of its gorge, under the viaduct: from the ring nobody sees it. The other houses of prayer
 // in the streets have no steeple either.
 if(b.n==='Chapelle Sainte-Dévote')return undefined
 if(b.k===5&&z>0)return {...b,n:'-',r:0,own:flat(front.long,undefined,0xeee8da,0xf4f0e6)}
 if(b.k===2&&b.y>50&&z<-150)return {...b,own:{kind:2,walls:plaster(0xefdca8),trim:[0xf8f1dc],storey:4.2,deck:[gravel,0xbcb19c]}}
 if(b.k===9||b.k===5||b.k===8)return b
 // The map calls the bastion a house: it is built below, in stone. The guard house before the towers is a low cream wing.
 if(!far&&b.y>50&&hypot(x-201.5,z+75.2)<2)return undefined
 if(!far&&b.y>50&&hypot(x-214.5,z+90.3)<2)return {...b,y:52,h:8.4,own:{kind:2,walls:plaster(0xeadcb8),trim:[0xf6efdb],storey:4.2,deck:[gravel,0xb9ae98]}}
 if(!far&&b.y>50&&b.k===1&&abs(area(b.p))>140){const n=b.p.length/2,mx=b.p.reduce((t,v,i)=>i%2?t:t+v,0)/n,mz=b.p.reduce((t,v,i)=>i%2?t+v:t,0)/n;
  // The front row is built house by house in ville.ts. What the survey has of it stays behind as the backs and roofs.
  if(taken(x,z))return {...b,h:b.h-4.6,r:2,own:old(),p:behind(b.p,7)};if(mz<-140&&mx<190)return rampart(b,round(x+z))}
 // Over the roof of the red stand look three blocks of the eighties: sand-coloured, flat, with square windows between broad frames.
 const late=far||b.k!==1?-1:([[168,7],[204,10],[170,-19]] as const).findIndex(([u,v])=>{const n=b.p.length/2;return hypot(b.p.reduce((t,w,i)=>i%2?t:t+w,0)/n-u,b.p.reduce((t,w,i)=>i%2?t+w:t,0)/n-v)<3})
 if(late>=0)return {...b,r:0,h:b.h*[.92,1,.86][late],own:flat(front.frame,undefined,[0xcbbda5,0xd6cab4,0xc4b8a2][late],0xe3dccd)}
 const size=abs(area(b.p)),h=b.h
 // Below the station the old houses of the Condamine keep their tiles. OpenStreetMap gives nearly all of them the same height.
 if(b.k<2&&h<21&&b.y<34&&x>60&&z<230&&!far)return {...b,h:h*(.84+.46*q(1)),r:size<1400?2:0,own:old()}
 // Above the station the front of one house is all pale blue glass between white floors (0183).
 if(!far&&b.k===1&&spot(b,119.5,418.4))return {...b,h:25.4,own:flat(front.glass,undefined,0x8fb2c2,0xeff0ec)}
 // The cream one behind the tower's left edge, and the ochre pair behind the row of flags.
 if(!far&&b.k===1&&spot(b,162.8,369.8))return {...b,h:40,r:0,own:{kind:2,walls:[[render,0xe6d7ae]],trim:[0xf2ead2],storey:3.6,deck:[gravel,0xb7ab98]}}
 if(!far&&b.k===1&&spot(b,80.7,384.5))return {...b,h:16.8,r:0,own:{kind:2,walls:[[render,0xab9378]],trim:[0xd6c8ac],storey:4.2,deck:[gravel,0xa8967c]}}
 // What is scattered over the slope of Beausoleil are villas of two floors under trees. The map gives every one of them the height of a block of flats.
 if(far&&b.y>40&&(b.k===0||b.k===1&&h<14&&q(5)<.5))return {...b,h:b.k?h*(.62+.2*q(4)):6.2+3.4*q(4),r:q(2)<.62?2:0,own:{kind:1,walls:[[render,[0xcfc5b4,0xc9b699,0xdad5ca,0xc4a896,0xb9b3a8,0xd0bb90][floor(6*q(6))]]],trim:[0xe2ddd2],roofs:[[clay,0x8c5f4c],[clay,0x7f5647]],pitch:.32,storey:3}}
 if(far&&b.k===1&&b.y>85&&z>700)return aloft(b,q)
 // On the Costa and above it no wall is as white as on the quay: thirty years of sun and soot (0183 has the rows there at 106, 109, 122 on the whole).
 const high=z>420&&b.y>20,worn=(c:number)=>high?[16,8,0].reduce((t,s,i)=>t|round((c>>s&255)*[.83,.81,.79][i])<<s,0):c
 if(b.k===0||b.k===1&&h<11)return {...b,r:q(2)<.72?2:0,own:q(3)<.35?old():{walls:plaster(worn([0xf0e2c4,0xf3ead6,0xe9c7a0,0xf4f1e8][floor(4*q(4))])),pitch:.34}}
 if(b.k===1||b.k===2&&h>18){
  const t=q(5),wall=worn([0xefe3c8,0xf1eee4,0xe7d3b2,0xecd9ac,0xe9c6a8,0xd9c7a8][floor(6*q(6))]),trim=worn(q(7)<.7?0xf6f3ea:0xe9dfca)
  /* Up on the hill nearly every block has its floors of balconies, light edge over dark room: from the port they are its whole drawing (0183). */if(h<24&&t<(far?.05:.34))return {...b,r:q(8)<.6&&size<900?2:0,own:old()}
  // Where the survey has a hipped roof there lie tiles on it.
  const tiles:Partial<Style>=b.r?{roofs:[[clay,0x8f5f4c]],pitch:.27}:{}
  // By half past five in the afternoon hardly anybody has the awning down any more: a white or a blue one here and there, no yellow, no orange.
  const few=q(10)<.6?'linen' as const:'azure' as const
  if(t<.80)return {...b,own:flat(front.long,few,wall,trim,tiles)}
  if(t<.93)return {...b,own:flat(front.loggia,few,wall,trim,tiles)}
  return {...b,own:flat(front.frame,few,q(9)<.4?0xa06048:wall,trim,tiles)}
 }
 return b
}
// ---------------------------------------------------------------- the palace
// Under the blue sky of dusk the old wall stays grey: the haze over the harbour takes the blue that the open sky lays on it.
// Measured on 0059: what stands there without a lamp of its own has half as much again of blue as of red, no more.
let late=false
const washed=(b:Body,h:P3,draw:()=>void)=>tinted(b,late?[h[0]*1.7,h[1]*1.62,h[2]*1.3]:h,draw)
const stone=()=>paint('stone',late?0xffe98a:0xb8a37e),pale=()=>paint('render',late?0xfff0a0:0xead3a4),tile=()=>paint('brick',0xa8623f)
// A square tower with a crown of merlons.
function keep(k:Work,x:number,z:number,yaw:number,w:number,d:number,y0:number,y1:number,m:ReturnType<typeof paint>,seed:number){
 const {b,low}=k,f=new Face(b,x,y0,z,yaw),h=y1-y0,D=paint('steel',0x1d1c1a)
 for(let i=0;i<(low?1:6);i++)washed(b,[.90+.16*lot([seed,i,1]),.90+.15*lot([seed,i,1]),.88+.15*lot([seed,i,1])],()=>f.box(m,-w/2,w/2,h*i/(low?1:6),h*(i+1)/(low?1:6),-d,0,''))
 f.box(m,-w/2-.45,w/2+.45,h,h+.7,-d-.45,.45,'')
 for(const [u0,u1,o0,o1] of [[-w/2-.45,w/2+.45,.05,.45],[-w/2-.45,w/2+.45,-d-.45,-d-.05]] as const){const n=max(3,round((u1-u0)/1.9));for(let i=0;i<n;i+=1)f.box(m,u0+(u1-u0)*(i+.22)/n,u0+(u1-u0)*(i+.78)/n,h+.7,h+2.0,o0,o1,'b')}
 for(const e of [-1,1]){const n=max(3,round(d/1.9));for(let i=0;i<n;i++)f.box(m,e>0?w/2+.05:-w/2-.45,e>0?w/2+.45:-w/2-.05,h+.7,h+2.0,-d*(i+.78)/n,-d*(i+.22)/n,'b')}
 // Pairs of narrow windows.
 for(let i=0;i<2;i++)for(const u of w>8?[-w*.22,w*.18]:[0])for(const e of [-.5,.5]){const v=h*(.50+.24*i);f.box(D,u+e-.32,u+e+.32,v,v+1.9,-.02,.03,'k')}
}
// Between the port and the old town the survey has a ramp where in fact a wall of old stone stands on a wooded bank: the garden
// wall of the convent school. `edge` is its foot, `bank` the ground below it as [x, z, y] at `t` from 0 at the wall to 1 at the road.
const edge=[[-112,-163],[-93,-153],[-88,-138.6],[-35,-138.2],[-26,-139.6],[22,-139.8],[30,-146],[56,-143]] as const,foot=[[-112,17],[-92,15],[-68,11],[-20,8],[16,9],[40,14],[56,18]] as const
const between=(l:readonly (readonly [number,number])[],x:number)=>{for(let i=0;i<l.length-1;i++)if(x<=l[i+1][0])return l[i][1]+(l[i+1][1]-l[i][1])*max(0,x-l[i][0])/(l[i+1][0]-l[i][0]);return l[l.length-1][1]}
const crest=(x:number)=>43.5-7*max(0,(abs(x+28)-62)/40)**2-1.4*sin(x*.11)
export const bank=(x:number,t:number):[number,number,number]=>{const z=between(edge,x)+.6+27*t,a=crest(x),e=between(foot,x)-1;return [x,z,a-(a-e)*t**.86]}
const wall=()=>paint('stone',late?0xffe98a:0xc2beb2)
function terrace(k:Work){
 const {b,low}=k,W=54.9
 for(let i=0;i<edge.length-1;i++){const [x0,z0]=edge[i],[x1,z1]=edge[i+1],l=hypot(x1-x0,z1-z0),m=low?1:max(1,round(l/7.5));for(let j=0;j<m;j++){
  const P=(t:number,v:number,o:number):[number,number,number]=>[x0+(x1-x0)*t-(z1-z0)/l*o,v,z0+(z1-z0)*t+(x1-x0)/l*o],a=j/m,e=(j+1)/m,t=.80+.26*lot([i,j,622]),y0=crest(x0)-7
  washed(b,[t*.86,t*.85,t*.80],()=>b.leaf(wall(),P(a,y0,1.5),P(e,y0,1.5),P(e,47,.5),P(a,47,.5)));washed(b,[t,t*.985,t*.95],()=>{b.leaf(wall(),P(a,47,.5),P(e,47,.5),P(e,W,0),P(a,W,0));b.quad(wall(),P(a,W,0),P(e,W,0),P(e,W,-.7),P(a,W,-.7))})
  // Where the garden lies behind it: level with the top, up to the houses.
  washed(b,[.62,.66,.44],()=>b.quad(paint('render',0x8d8a6c),P(a,W-1,-.6),P(e,W-1,-.6),P(e,W-1,-26),P(a,W-1,-26)))}}
 // The square tower that breaks the line, a buttress here and there, and the bank itself.
 keep(k,-6,-137.6,0,8.6,5.5,41,57.4,wall(),631)
 for(let x=-84;x<20;x+=11.5+5*lot([round(x),1,623])){const z=between(edge,x);washed(b,[.86,.85,.81],()=>b.slab(wall(),x,47,z+.7,1.6,13,1.5,'b'))}
 const n=low?14:42,rows=low?3:7,E=paint('render',0x59603a);for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const p=(u:number,v:number):[number,number,number]=>{const [x,z,y]=bank(-112+168*u/n,v/rows);return [x,y+(v>0&&v<rows?1.1*(lot([u,v,624])-.5):0),z]},t=.60+.5*lot([i,j,625]);washed(b,[t,t*1.02,t*.86],()=>b.quad(E,p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j)))}
}
export const bankWoods=()=>{
 const out:{kind:'olive'|'pine'|'cypress'|'scrub',name?:string,x:number,z:number,at:number,h:number,w:number,yaw:number,tint:number}[]=[]
 for(let i=0,x=-110;x<54;i++,x+=3.7)for(let j=0;j<8;j++){const q=(s:number)=>lot([i*13+j,s,626]);if(q(1)<.10)continue
  const X=x+3*(q(2)-.5),[,z,y]=bank(X,min(.98,max(.02,(j+.5+.7*(q(3)-.5))/8))),low_=q(4)<(j?.18:.45),h=low_?2.6+2.4*q(5):(j===0?7.5:5.8)+5.2*q(5)
  out.push({kind:low_?'scrub':q(6)<.07?'cypress':q(6)<.17?'pine':'olive',x:X,z,at:y-.5,h:q(6)<.07&&!low_?h*1.25:h,w:low_?h*.9:q(6)<.07?h*.2:h*(.62+.3*q(7)),yaw:6.283*q(8),tint:.62+.56*q(9)**1.6})
  if(low_){const o=out[out.length-1],H=1.9*h+1;Object.assign(o,{kind:'olive',name:['oak1+','oak2+','olive0'][floor(3*q(10))],at:y-H*.46,h:H,w:H*(.8+.3*q(11)),tint:.55+.4*q(12)})}}
 // The garden behind the wall looks over it.
 for(let i=0,x=-88;x<20;i++,x+=2.2+4.4*lot([i,1,627])){const q=(s:number)=>lot([i,s,628]);if(abs(x+6)<6)continue;const tall=q(1)<.34,h=tall?4.5+3.5*q(2):1.7+1.1*q(2);out.push({kind:tall?q(3)<.3?'pine':'olive':'scrub',x,z:between(edge,x)-1.6-4*q(4)*Number(tall),at:53.7,h,w:h*(tall?.7:1.2),yaw:6.283*q(5),tint:.9+.5*q(6)})}
 return out
}
// Under the houses, the tower of the palace and the round bastion the wood is kept low: from the ring one sees the walls down to their feet.
// By direction from the middle of the ring: how steeply one looks at the lowest stone that shows, and how far off it stands.
const clear=[[17,.205,176],[24,.232,182],[38,.224,205],[47,.202,228],[51,.190,232],[55,.170,236],[58.5,.125,236],[61,.100,236],[68,.098,236],[72,.118,242],[78,.135,262],[84,.130,300]] as const
export const crown=(x:number,z:number)=>{
 const a=Math.atan2(x,20-z)*180/PI,d=hypot(x,z-20);if(a<clear[0][0]||a>84||z>10)return undefined
 for(let i=0;i<clear.length-1;i++){const p=clear[i],q=clear[i+1];if(a>q[0])continue;const t=(a-p[0])/(q[0]-p[0]),far=p[2]+(q[2]-p[2])*t;return d>far-4?undefined:3+(p[1]+(q[1]-p[1])*t)*d+1.6*sin(x*.31)*sin(z*.27)}
}
// Where the rock ends towards the port, from the last house round the bastion to the gardens of the palace: x, z and the foot of the wall.
const brow=[[158,-129,51],[174,-127.5,48],[184,-112,40],[191,-96,32],[200,-80,25],[206,-69,23],[218,-64,23],[231,-61,25],[241,-50,29],[262,-33,32],[300,-28,34],[340,-51,36]] as const
// The gorge at the head of the port: the survey lays an even slope over it. In fact the street goes in almost level under a viaduct, and
// behind that a face of bare limestone stands up to the villas of the Costa.
const gorge=(x:number,z:number,y:number)=>{const w=max(0,min(1,(x+56)/11,(9-x)/9)),t=min(1,max(0,(z-503-3*sin(x*.23))/15));if(z<424||w<=0)return y;const base=min(y,5+.12*(z-424)),face=t>0?base+(max(y,44+2.5*sin(x*.31+1))-base)*t**.8:base;return y+(face-y)*w}
export const carve=(x:number,z:number,y:number)=>{
 y=settle(z,y)
 if(x>-56&&x<9&&z>424&&z<570)return gorge(x,z,y)
 if(z>134&&z<=424&&x>-75&&x<75)return level(x,z,y)
 // The quay under the avenue is level up to the wall that carries it.
 if(x<=-56&&x>-208&&z>418&&z<442)return min(y,3.2)
 if(x<150||x>345||z<-140||z>70||y<15)return y
 let best=1e9,foot=0,side=0;for(let i=0;i<brow.length-1;i++){const [x0,z0,f0]=brow[i],[x1,z1,f1]=brow[i+1],dx=x1-x0,dz=z1-z0,t=max(0,min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz))),d=hypot(x-x0-dx*t,z-z0-dz*t);if(d<best){best=d;foot=f0+(f1-f0)*t;side=((x-x0)*dz-(z-z0)*dx)>0?-1:1}}
 // Behind the wall it is level with the houses again after a few steps. Before it the bank falls to the Place d'Armes.
 if(side<0)return best>9?y:min(y,foot)
 const s=min(1,best/42),flat=16+max(0,best-88)*1.4,e=min(1,max(0,(x-150)/26));return y+(min(y,max(flat,foot+(16-foot)*s**.9))-y)*e
}
// The umbrella pines of the boulevard, two rows whose crowns have grown into one another, from the bend of the race track to the head of the
// port, then small round trees along the quay under the yellow flats. The town begins behind them.
const boulevard=[[74,126],[72,190],[67,236],[53,292],[42,326],[25,362],[9,391],[-6,410],[-30,424],[-54,434]] as const,quayside=[[-66,440],[-104,452],[-150,452],[-196,446]] as const
export const avenue=()=>{
 const out:{kind:'pine'|'olive',name:string,x:number,z:number,h:number,w:number,yaw:number,tint:number}[]=[]
 const walk=(l:readonly (readonly [number,number])[],step:number,put:(x:number,z:number,nx:number,nz:number,i:number)=>void)=>{let left=0,n=0;for(let i=0;i<l.length-1;i++){const [ax,az]=l[i],[bx,bz]=l[i+1],d=hypot(bx-ax,bz-az);let u=left;for(;u<d;u+=step*(.82+.36*lot([n,1,651])))put(ax+(bx-ax)*u/d,az+(bz-az)*u/d,-(bz-az)/d,(bx-ax)/d,n++);left=u-d}}
 for(const row of [0,1])walk(boulevard,row?9.4:7.8,(x,z,nx,nz,i)=>{const q=(s:number)=>lot([i,s,652+row]);if(q(1)<.05)return;const h=(row?8.0:9.2)+2.0*q(2),o=row*-8.4+1.6*(q(3)-.5);out.push({kind:'pine',name:q(4)<.6?'stone2!':'stone3!',x:x-nx*o,z:z-nz*o,h,w:h*(.98+.26*q(5)),yaw:6.283*q(6),tint:.50+.22*q(7)})})
 walk(quayside,12.5,(x,z,_n,_m,i)=>{const q=(s:number)=>lot([i,s,655]),h=5.2+1.9*q(1);out.push({kind:'olive',name:['oak1+','olive0','oak2+'][floor(3*q(2))],x,z:z+1.5*(q(3)-.5),h,w:h*(.8+.25*q(4)),yaw:6.283*q(5),tint:.8+.3*q(6)})})
 // Between the villas on the rock and at its foot.
 for(let i=0;i<27;i++){const q=(s:number)=>lot([i,s,656]),top=i<11;out.push({kind:q(1)<.3?'pine':'olive',name:q(1)<.3?'stone2!':['oak1+','olive0','oak2+'][floor(3*q(2))],x:-50+56*q(3),z:top?522+22*q(4):488+13*q(4),h:(top?4.4:6.2)+3.4*q(5),w:(top?4.4:6.2)*(.8+.4*q(6)),yaw:6.283*q(7),tint:.44+.34*q(8)})}
 // Under the yellow flats the bank down to the low houses of the quay is a dark wood on 0183, not a meadow.
 for(let i=0;i<46;i++){const q=(s:number)=>lot([i,s,660]),pine=q(1)<.35,h=5.4+3.6*q(2);out.push({kind:pine?'pine':'olive',name:pine?'stone2!':['oak1+','oak2+','olive0'][floor(3*q(3))],x:-148-88*(i+.8*q(4))/46,z:447+24*q(5),h,w:h*(.95+.35*q(6)),yaw:6.283*q(7),tint:.42+.30*q(8)})}
 // The gardens in the bend of the race track, between the head of the port and the viaduct.
 for(let i=0;i<16;i++){const q=(s:number)=>lot([i,s,659]),h=6.4+3.8*q(1);out.push({kind:q(5)<.4?'pine':'olive',name:q(5)<.4?'stone3!':['oak1+','oak2+'][floor(2*q(2))],x:-49+47*(i+q(3))/16,z:444+30*q(4),h,w:h*(.85+.3*q(6)),yaw:6.283*q(7),tint:.42+.28*q(8)})}
 // Holm oak, mastic and ivy hang in the cracks of the face, most of them low down and under the rim.
 for(let i=0;i<30;i++){const q=(s:number)=>lot([i,s,658]),t=q(1)<.6?.03+.26*q(2):.70+.30*q(2),x=-48+52*q(3),z=501.6+3*sin(x*.23)+15*t,h=1.5+2.4*q(4);out.push({kind:'olive',name:['oak1+','oak2+','olive0','oak1+'][floor(4*q(5))],x,z:z-.6,h,w:h*(1+.7*q(6)),yaw:6.283*q(7),tint:.36+.30*q(8)})}
 return out
}
// The face of the gorge, as it stands behind the flags at the head of the port on 0183: limestone the colour of old bone where it broke last, grey with
// rain below every ledge, and black in the clefts that run down it from the gardens. Half of it hangs over.
export function crag(k:Work){
 const {b,low}=k,n=low?16:84,m=low?7:32,R=paint('render',late?0xcfc9a8:/* 128, 120, 112 where it is lightest (0183) */0xb0a698),x0=-55,x1=8,soft=(t:number)=>t*t*(3-2*t)
 // Smooth noise from 0 to 1, one lump to every unit.
 const lump=(u:number,v:number,s:number)=>{const i=floor(u),j=floor(v),f=soft(u-i),g=soft(v-j),q=(a:number,c:number)=>lot([i+a,j+c,s]);return (q(0,0)*(1-f)+q(1,0)*f)*(1-g)+(q(0,1)*(1-f)+q(1,1)*f)*g}
 // Ribs stand up and down, a little askew; between them run the clefts.
 const rib=(x:number,y:number)=>{const w=x+.16*y+3*lump(x/9,y/11,666);return .62*abs(2*lump(w/4.6,y/34,667)-1)**.7+.38*abs(2*lump(w/2.1+7,y/13,668)-1)}
 const out=(x:number,y:number)=>3.6*rib(x,y)+2.6*(lump(x/11,y/9,669)-.5)+.9*(lump(x/1.7,y/2.3,670)-.5)
 const top=(x:number)=>41+6.5*lump(x/8,3,671)+1.8*lump(x/2.2,5,672),P=(i:number,j:number):P3=>{const x=x0+(x1-x0)*(i+(i%n?.6*(lot([i,j,662])-.5):0))/n,t=(j+(j%m?.5*(lot([i,j,665])-.5):0))/m,y=8+(top(x)-8)*t;return [x,y,503.4+3*sin(x*.23)+13*t**1.2-out(x,y)]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const x=x0+(x1-x0)*(i+.5)/n,t=(j+.5)/m,y=8+34*t,c=rib(x,y),wet=soft(lump(x/2.4,y/17,673)),l=(.12+.80*min(1,c*1.7)**1.25)*(.70+.40*lot([i,j,663]))*(1-.46*wet),w=1-wet
  washed(b,[l*(.93+.07*w),l*(.94+.02*w),l*(.95-.10*w)],()=>b.leaf(R,P(i+1,j),P(i,j),P(i,j+1),P(i+1,j+1)))
 }
}
// Below the red palazzo the avenue climbs from the port on a wall of rubble with blind arches; at its foot, on the quay side, stand the last low
// houses of the old harbour.
export function ostende(k:Work){
 const {b,low}=k,R=paint('stone',late?0xc8b890:0xbda481),line=[[-57,441],[-84,441.5],[-122,441],[-150,443],[-206,444]] as const
 for(let i=0;i<line.length-1;i++){const [xa,za]=line[i],[xe,ze]=line[i+1],l=hypot(xe-xa,ze-za),n=max(1,round(l/(low?9:4.6)))
  for(let j=0;j<n;j++){const a=j/n,e=(j+1)/n,P=(t:number,v:number,o:number):P3=>[xa+(xe-xa)*t+(ze-za)/l*o,v,za+(ze-za)*t+(xe-xa)/l*o],t=.72+.30*lot([i,j,664]),Y=17
   washed(b,[t,t*.97,t*.90],()=>{b.leaf(R,P(e,2,.6),P(a,2,.6),P(a,Y,0),P(e,Y,0));b.leaf(R,P(e,Y,.1),P(a,Y,.1),P(a,Y+1.1,.1),P(e,Y+1.1,.1))})
   // The arches are walled up and dark with soot.
   if(!low&&j%2===0)washed(b,[t*.42,t*.40,t*.38],()=>{const c=(a+e)/2,r=.36*(e-a);b.leaf(R,P(c+r,2.6,.85),P(c-r,2.6,.85),P(c-r,9.4,.62),P(c+r,9.4,.62));b.leaf(R,P(c+r,9.4,.62),P(c-r,9.4,.62),P(c-r*.6,11.2,.55),P(c+r*.6,11.2,.55))})}
 }
}
// The viaduct in the mouth of the gorge: grey concrete on five arches with a railing, and a house wall of ashlar where it lands.
export function viaduct(k:Work){
 const {b,low}=k,C=paint('stone',0xb9b5ab),z=498,y=27,x0=-58,x1=14,n=5,P=(u:number,v:number,o:number):[number,number,number]=>[x0+(x1-x0)*u,v,z+o+4*sin(PI*u)]
 for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n,m=low?4:9,r=.40/n,mid=(a+e)/2,t=.84+.2*lot([i,1,657])
  washed(b,[t,t*.985,t*.95],()=>{const front=(u0:number,v0:number,u1:number,v1:number,o=-3.4,top=y)=>b.quad(C,P(u1,v1,o),P(u0,v0,o),P(u0,top,o),P(u1,top,o))
   front(a,8,mid-r,8);front(mid+r,8,e,8)
   for(let j=0;j<m;j++){const f=(q:number)=>[mid-r*cos(PI*q/m),17+6.4*sin(PI*q/m)] as const,[ua,va]=f(j),[ue,ve]=f(j+1);front(ua,va,ue,ve);b.quad(C,P(ua,va,-3.4),P(ue,ve,-3.4),P(ue,ve,3.4),P(ua,va,3.4))}
   b.quad(C,P(mid-r,17,-3.4),P(mid-r,17,3.4),P(mid-r,8,3.4),P(mid-r,8,-3.4));b.quad(C,P(mid+r,8,-3.4),P(mid+r,8,3.4),P(mid+r,17,3.4),P(mid+r,17,-3.4))
   front(a,y,e,y,-3.9,y+1.5);b.quad(C,P(a,y,-3.9),P(e,y,-3.9),P(e,y,-3.4),P(a,y,-3.4));b.quad(C,P(a,y+1.5,3.9),P(e,y+1.5,3.9),P(e,y+1.5,-3.9),P(a,y+1.5,-3.9))})
}
}
// What stands on the rim itself: two old stone pines beside the last house, a lime before it, holm oaks and a carob along the wall.
export const rim=([['pine','stone2!',188,-141,9.2,12.5],['pine','stone3!',195,-133,8.0,8.6],['pine','stone2!',203,-127,8.8,13.4],['olive','maple1+',168,-134.5,10.2,7.4],['olive','oak2+',175,-133,8.6,6.8],['olive','oak1+',122,-146,7.4,7.8],['olive','oak2+',101,-150,8.2,7.6],['olive','olive0',84,-153,6.4,6.2],['olive','oak1+',68,-148,8.8,8.4],['pine','stone0',262,-40,8.4,7.4],['olive','oak2+',277,-37,6.6,6.4],['olive','oak1+',289,-34,7.2,6.6]] as const).map(([kind,name,x,z,h,w],i)=>({kind,name,x,y:0,z,at:x>255?53.5:54.2,h,w,yaw:i*2.1,tint:.60+.24*lot([i,1,642])}))
// The pink flats at the foot of the bank, five floors with a set back sixth, and the lower wing beside the old store houses.
const flats=(p:number[],y:number,h:number,r=0,wall=0xeebfa8):Building=>({k:1,h,b:0,y,r,c:'#e2ab92',rc:'#b5694a',m:'',n:'',p,own:{kind:2,walls:plaster(wall),trim:[0xf0d5c4],storey:3.15,deck:[gravel,0xc9b8a4],pitch:.3}})
const quay=(p:number[],y:number,h:number,wall:number,trim:number,storey=3.2):Building=>({k:1,h,b:0,y,r:2,c:'',rc:'',m:'',n:'-',p,own:{kind:2,walls:[[render,wall]],trim:[trim],storey,roofs:[[clay,0x935c46]],pitch:.27}})
const slab=(x0:number,x1:number,z0:number,z1:number,turn=-.06):number[]=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,c=cos(turn),s=sin(turn);return [[x0,z1],[x1,z1],[x1,z0],[x0,z0]].flatMap(([x,z])=>[cx+(x-cx)*c-(z-cz)*s,cz+(x-cx)*s+(z-cz)*c])}
export const atFoot:Building[]=[flats(slab(-58,-6,-92,-78),2,16.6),flats(slab(-52,-14,-91,-81),18.6,3.3,0,0xeeb592),flats(slab(-6,13,-90,-77),2,13.2,0,0xf0c9b0),flats(slab(-88,-62,-98,-84),2,12.6,2,0xeac49a),
 quay(slab(-71.5,-61,430,440,.03),3,14.2,0x8a5f58,0xcfb8aa),quay(slab(-83,-72.5,430.5,440,.01),3,15.4,0xc7b596,0xe9dfc8),quay(slab(-99,-89,430,440,-.03),3,11.8,0xc4b69e,0xe9e0d0),quay(slab(-170,-152,431,441,-.02),3,8.4,0xd4c3a4,0xf0e8d8)]
// The way along the rampart has a low wall towards the port, patched in every century, with a turret on it where it turns.
function parade(k:Work){
 const {b,low}=k,line=[[56,-143],[84,-150],[112,-147],[139,-138],[158,-129],[174,-127.5],[181,-131],[186,-136]] as const
 for(let i=0;i<line.length-1;i++){const [x0,z0]=line[i],[x1,z1]=line[i+1],l=hypot(x1-x0,z1-z0),m=low?1:max(1,round(l/5.5));for(let j=0;j<m;j++){const P=(t:number,v:number,o:number):[number,number,number]=>[x0+(x1-x0)*t-(z1-z0)/l*o,v,z0+(z1-z0)*t+(x1-x0)/l*o],a=j/m,e=(j+1)/m,t=.78+.26*lot([i,j,641]),W=56.1
  washed(b,[t*.90,t*.89,t*.85],()=>b.leaf(stone(),P(a,43,1.3),P(e,43,1.3),P(e,51,.5),P(a,51,.5)));washed(b,[t*1.04,t*1.02,t*.97],()=>{b.leaf(stone(),P(a,51,.5),P(e,51,.5),P(e,W,0),P(a,W,0));b.quad(stone(),P(a,W,0),P(e,W,0),P(e,W,-.6),P(a,W,-.6))})}}
 b.turn(stone(),174.6,-126.6,[[.3,52.2],[1.15,54.2],[1.15,57.6],[1.3,57.7],[1.25,57.9],[.75,58.9],[0,59.4]],low?6:12)
}
export function palace(k:Work,s?:Stage){
 late=!!s?.night
 terrace(k);parade(k);ville(k,s)
 const {b,low}=k,y=54
 // The round bastion that carries the garden, and the rampart to both sides of it: old stone, darker at the foot, with a rounded string under the parapet.
 const c=[216,-82] as const,R=16.4,n=low?10:26
 for(let i=0;i<n;i++){const a0=PI*.20+PI*1.30*i/n,a1=PI*.20+PI*1.30*(i+1)/n,at=(a:number,r:number,v:number):[number,number,number]=>[c[0]+r*cos(a),v,c[1]+r*sin(a)],t=.80+.24*lot([i,3,601])
  for(const [r0,v0,r1,v1,s] of [[R+6.6,17,R+4.0,30,.78],[R+4.0,30,R+1.8,42,.90],[R+1.8,42,R,54,1],[R+.40,54,R+.40,54.7,1.12],[R,54.7,R,57.4,1.04]] as const)washed(b,[t*s,t*s*.985,t*s*.95],()=>b.quad(stone(),at(a1,r0,v0),at(a0,r0,v0),at(a0,r1,v1),at(a1,r1,v1)))}
 const line=[[186,-136],[184,-112],[190.5,-97],[203,-88],[222,-70],[231,-66],[241,-52],[262,-35],[300,-30],[340,-53]] as const
 for(let i=0;i<line.length-1;i++){const [x0,z0]=line[i],[x1,z1]=line[i+1],l=hypot(x1-x0,z1-z0),m=low?1:max(1,round(l/9));for(let j=0;j<m;j++){const P=(t:number,v:number,o:number):[number,number,number]=>[x0+(x1-x0)*t-(z1-z0)/l*o,v,z0+(z1-z0)*t+(x1-x0)/l*o],a=j/m,e=(j+1)/m,t=.82+.22*lot([i,j,602])
  washed(b,[t,t*.985,t*.95],()=>{b.leaf(stone(),P(a,24,3.0),P(e,24,3.0),P(e,55.4,0),P(a,55.4,0))})}}
 keep(k,239,-137,-2.02,9,9,y,85,stone(),611);keep(k,229.5,-119.5,-2.02,15,11,y,77,stone(),612);keep(k,232.5,-116,-2.02,3.6,3.6,76,83,stone(),613);keep(k,286,-61,-2.3,10,10,y,72,pale(),614)
 // The pole of the prince's flag.
 b.pipe(paint('steel',0xe2e1dc),[[236,85,-134],[236,103,-134]],.12,low?4:6)
 // Long galleries under a flat roof of tiles, open to the harbour.
 const f=new Face(b,236,y,-84,-2.30),L=26;f.box(pale(),-L/2,L/2,0,3.6,-6,0,'b');f.box(paint('timber',0x2a221c),-L/2+.3,L/2-.3,4.6,7.2,-3.4,-3.3,'');f.box(pale(),-L/2,L/2,3.6,4.6,-.3,0,'');for(let i=0;i<=11;i++){const u=-L/2+L*i/11;f.box(pale(),u-.22,u+.22,4.6,7.2,-.3,0,'')}
 const r=(u:number,v:number,o:number)=>f.at(u,v,o);b.quad(tile(),r(-L/2-.6,7.2,.8),r(L/2+.6,7.2,.8),r(L/2+.6,9.6,-6.5),r(-L/2-.6,9.6,-6.5))
}
// Lamps in the grass shine up the towers of the princes and the rampart below them. While the sky is still blue they are only a warm breath on the stone.
export function palaceLit(s:Stage){
 const y=54,hue=[1,.60,.27] as const,up=(f:Face,u0:number,u1:number,h:number,share:number,every=4.4)=>litWall(s,{u0,u1,v0:0,v1:h/5,o:.5,every,hue,share:share*.35,point:(u,v,o)=>f.at(u,h-5*v,o)})
 for(const [x,z,yaw,w,h,share] of [[239,-137,-2.02,9,31,.55],[229.5,-119.5,-2.02,15,23,.8],[286,-61,-2.3,10,18,.7]] as const)up(new Face(new Body(),x,y,z,yaw),-w/2,w/2,h,share)
 up(new Face(new Body(),236,y,-84,-2.30),-13,13,7,.9);up(facing(new Body(),[214,-82],[262,-34],38,-1.6).f,0,67,17,.42,7)
}
// The bank under the wall at night. Between the flats and the ramparts it was one black shape; in fact a road runs below it and a path climbs through the
// wood, both with the old yellow lamps, and the town lights its wall from the garden at the foot of it.
const posts:readonly (readonly [number,number,number])[]=[[-101,.30,3.6],[-79,.44,3.8],[-60,.24,3.5],[-41,.40,3.9],[-19,.20,3.6],[2,.36,3.8],[21,.17,3.5],[43,.30,3.7]]
const sodium=[1,.50,.16] as const
export const bankLamps=():Lit[]=>[
 ...posts.map(([x,t,h],i):Lit=>{const [X,y,z]=bank(x,t);return {at:[X,z+h+.9,y],dye:i===3||i===6?[1,.84,.62]:sodium,size:.72}}),
 ...([[-84,8.2,-80.8],[-62.5,8.2,-73.8],[-50,8.4,-73.4],[-30,8.4,-74.6],[-12.4,8.4,-75.7],[4,8.2,-74.0]] as const).map((at):Lit=>({at:[at[0],at[1],at[2]],dye:sodium,size:.8}))]
export const bankTrees=posts.map(([x,t,h],i)=>{const [X,y,z]=bank(x,t);return [X,z+h+.6,y,6.6+1.8*lot([i,1,661]),.8+.5*lot([i,2,661])] as const})
export function bankLit(s:Stage){
 const b=new Body()
 for(const [x,z,W,h,lamps] of [[-31.6,-78.0,26,16.4,[[-18.4,6.2,5.4,.85],[1.6,6.2,5.8,1.0],[19.2,6.2,5.2,.75]]],[3.9,-77.0,9.5,13,[[.4,6.1,5.2,.9]]],[-74.6,-84.0,13,12.4,[[-9.4,6.1,5.2,.8],[11.6,6.1,5.4,.7]]]] as const){const f=new Face(b,x,2,z,.06);pools(s,{u0:-W,u1:W,v0:0,v1:h,hue:sodium,lamps:lamps.map(([u,v,r,a])=>[u,v,r,/* the lamp over the restaurant turns half the front behind it amber (0061, 0063) */a*.38] as const),point:(u,v)=>f.at(u,v,.32)})}
 for(let i=0;i<edge.length-1;i++){const [x0,z0]=edge[i],[x1,z1]=edge[i+1],l=hypot(x1-x0,z1-z0),n=max(1,round(l/12)),p=(u:number,v:number):[number,number,number]=>{const o=(v<47?1.5-(v-37)/10:.5*(55-v)/8)+.22;return [x0+(x1-x0)*u/l-(z1-z0)/l*o,v,z0+(z1-z0)*u/l+(x1-x0)/l*o]}
  pools(s,{u0:0,u1:l,v0:crest((x0+x1)/2)-3,v1:54.8,hue:[1,.66,.34],lamps:Array.from({length:n},(_,j)=>[l*(j+.3+.4*lot([i,j,662]))/n,crest((x0+x1)/2)+1.2,6.4+2*lot([i,j,663]),lot([i,j,664])<.14?0:.075+.060*lot([i,j,665])] as const),point:p})}
}
