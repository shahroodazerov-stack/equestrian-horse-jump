// London, the South Grounds of the Royal Hospital in Chelsea, in the week of the show in August 2025.
//
// The ring is 78 by 47 m of sand, boards on all sides. It lies along the river, so the hospital stands across it on the right, the
// long tent of the guests on the left, the public under white cloth at the far end and beside the gate. Plan and heights were taken
// from a picture from the air of that week and from photograph 0477 (arenas/real/london/venue.md). Metres of the game.
import type {Setting} from './places'
import {along,ribbon} from './real/ribbon'
import {gear,type Put} from './real/ringside'
import {hallScreen} from './real/screen'
import type {Built,Stage} from './real/stage'
import {works} from './real/works'
import {atHome,yard} from './real/yard'
import {atWork} from './london-crew'
import {floors,furniture,planting} from './london-grounds'
import {hospital} from './london-hospital'
import {crest,panels} from './london-signs'
import {Seating,corner,farEnd,gateEnd,podium,roadside,terrace,towers,yards} from './london-tents'

function* whole(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,9)
 const ground=yard(s,91);floors(s,ground.k);furniture(s,ground.k);ground.end();yield
 const house=yard(s,92);hospital(house.k);house.end();yield
 planting(s);yield
 const left=works(s,93,[1024,1024]),seats=new Seating(left.k,s);terrace(left.k,s,seats);gateEnd(left.k,s,seats);left.end('The guests');seats.end();yield
 const far=works(s,94,[1024,512]);farEnd(far.k,s);roadside(far.k);far.end('The public');yield
 const near=works(s,95);podium(near.k);corner(near.k);const screens=towers(near.k);near.end('Gate and towers');yield
 const work=yard(s,98),G:Put[]=[],feet=atWork(work.k,s,G);work.end();gear(s,G);yield
 const back=works(s,96,[512,512]);yards(back.k);back.end('Yards');yield
 // The boards. Printed cloth, but along the road and beside the gate it is light.
 const f=s.floor,at=(x:number,z:number)=>along(f,x,z),b=yard(s,97),X=f.half+1,N=-f.north-1
 ribbon(s,b.k.b,f,{panels,h:.98,foot:.03,glow:.16,runs:[
  {from:.2,to:at(-X,N)-.1,show:[2,0,5,2,1,2,9]},
  {from:at(-X,N)+.1,to:at(X,N)-.1,show:[4,8,4,7,4]},
  {from:at(X,N)+.1,to:at(X,14.8),show:[3,3,2,0]},{from:at(X,26),to:at(X,60)-.1,show:[0,2,3,3,9]},
  {from:at(X,60)+.1,to:at(18.2,60),show:[1]},{from:at(13.6,60),to:at(-X,60)-.1,show:[6,6,0,6]}]});b.end();yield
 return {screens,board:hallScreen({aspect:1,side:0,bright:1.25,dark:'#141c3e',colour:'#c9d2e6',title:'Grand Prix of London',crest}),things:feet.map(([x,z,r])=>({x,z,r,h:1.8}))}
}
export const london:Setting={fair:null,whole,land:{keep:(x,z)=>!(x>-127&&x<238&&z>-112&&z<151)}}
