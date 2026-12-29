// New York, the lawn of Governors Island as the tour set it up in September 2019 and 2022. Measured from the air and from
// the course plan (arenas/real/newyork/venue.md in the project folder): a ring of 40 by 82 m on the ball field. Left five
// blocks of aluminium benches, right one white tent of a hundred and twenty metres, at the gate a house of two decks, at
// the far end the screen between two small decks. Over the trees on the left stands Lower Manhattan.
//   real/tour         the tent, the house, the arch and the benches, as they come out of the containers
//   newyork-island    Liggett Hall behind the far end
//   ../skyline/manhattan    the city, from the map
import type {Setting} from './places'
import {plan as city} from '../skyline/manhattan'
import type {P3} from './body'
import {Face,membrane} from './joinery'
import {liggett} from './newyork-island'
import {liberty,spot} from './newyork-liberty'
import {deck,steps,tower} from './real/bleacher'
import {boards,hoarding,panels,pickets,where} from './real/boards'
import {garden,lot} from './real/garden'
import {pavilion,peaks} from './real/pavilion'
import {screen} from './real/screen'
import {sanded} from './real/soil'
import {apples} from './real/pots'
import {roomFor} from './real/room'
import {backstage,cable,crewCorner,edge,gear,mike,press,ramp,remote,speaker,steward,tv,type Put} from './real/ringside'
import type {Stage} from './real/stage'
import {cloth,navy,tour} from './real/tour'
import {level,sheet,works} from './real/works'
import {boardsAt,letter} from './sponsors'
import {paint} from './surfaces'

const {PI,abs,round}=Math
// The lawn is open towards the water behind the gate. The map has a row of young planes there which stands beside this view, not in it.
const harbour=(x:number,z:number)=>{const l=Math.hypot(spot.x,spot.z-32),u=spot.x/l,v=(spot.z-32)/l,along=x*u+(z-32)*v;return along>20&&abs(x*v-(z-32)*u)<17+.012*along}
export const newyork:Setting={fair:null,land:{city,town:b=>b.n==='Liggett Hall'||b.h>10&&abs(b.p[1]+330)<45&&b.p[0]>-120&&b.p[0]<215?undefined:b.h>10&&b.p[0]<-110&&b.p[1]<-240?/* Its trees hide it from the ring. */{...b,h:b.h*.6}:b.k===0&&b.p[0]<-50?{...b,h:3.1,c:'#e9e9e4',rc:'#eeeeea',r:0}:b,
 // The lawn runs up to Liggett Hall between trees that are lower than its roof: one sees slate, two stacks and the cupola over them.
 crown:(x,z)=>{const t=(60-z)/391;return z<-70&&t<1&&abs(x-35*t)<14+52*t?3+12.5*t:undefined},
 keep:(x,z,h)=>h>0||!(x>-62&&x<54&&z>-64&&z<116||harbour(x,z)),earth:0x8d8468},whole:function*(s:Stage){
 const {low,floor:f}=s,{k,end}=works(s,21),{b}=k,g=garden(s,21),t=tour(s,k,21,'NEW YORK','GOVERNORS ISLAND',g),{names,dine}=t
 // ---- the ground: the lawn is worn to earth where the trucks went, mats and green carpet lie where the public walks ----
 level(k,paint('canvas',0x3a8a4c),[[-24.2,-26],[-21.5,-26],[-21.5,62],[-24.2,62]],.05);level(k,paint('timber',0x8d8a83),[[-24.8,-27],[-24.2,-27],[-24.2,62],[-24.8,62]],.04)
 sheet(s,sanded({colour:0xc4b9a2,ridden:.9,damp:.35}),[[-20.6,59.5],[-13.6,59.5],[-13.6,71],[21,71],[21,109],[-31,109],[-31,71],[-20.6,71]],.012,'Schooling ring')
 sheet(s,sanded({colour:0xa3947a,ridden:.35,damp:.5,big:1.6}),[[-33.5,-28],[-24.8,-28],[-24.8,63.5],[-33.5,63.5]],.01,'Worn earth');sheet(s,sanded({colour:0x9d9078,ridden:.3,damp:.6,big:1.7}),[[-21,-50],[21,-50],[21,-23.6],[-21,-23.6]],.008,'Worn earth at the end');yield
 // ---- the rail ----
 const at=(x:number,z:number)=>where(f,x,z),P0=at(-20,58.9),P1=at(-20,-23),P2=at(20,-23),P3=at(20,59),slate='#46505c'
 const slab=(i:number)=>t.plain([0,2,1][i%3],slate,'#e6e8e8'),blue=(i:number)=>names(i*3%7===5?0:i*3%7)
 boards(k,f,{from:P0+.4,to:P1-.3,h:.98,wide:6.1,out:.06,face:slab,back:0x2c3a35,paper:0x46505c});panels(k,f,{from:P0+.4,to:P1-.3,colour:0x1f5140,out:.16})
 boards(k,f,{from:P1+.3,to:P2-.3,h:.98,wide:3.4,out:.06,face:i=>i%4===2?undefined:blue(i),back:navy,paper:navy});boards(k,f,{from:P2+.3,to:P3-.3,h:.98,wide:4.8,out:.06,face:i=>names(i===4?0:[2,5,0,1,4][i%5]),back:navy})
 pickets(k,[-21.4,-25.6],[-21.4,58.6]);pickets(k,[-21.4,58.6],[-20.3,59.6]);for(const x of [-6,2,10])boards(k,f,{from:at(x+3.9,59),to:at(x-3.9,59),h:.98,wide:3.9,out:.06,face:i=>blue(i+round(x)+20),back:navy});yield
 // ---- left: six blocks of planks, three and three, under a net against the sun, but for the one next to the gate ----
 // Tip-up seats of grey plastic, of two deliveries, some gone pale in the sun.
 const seat=(u:number,row:number)=>[0x7d8084,0x74777b,0x868a8c,0x7d8084,0x8f918f][Math.floor(5*lot(round(u*7),row,61))],full=.86;for(const [z,long] of [[-17.6,15.8],[-1.4,15.8],[10.6,7.6]])t.stand({side:-1,at:24.9,z,long,seat,full});yield;for(const [z,long,bare] of [[25.6,9,false],[38.2,15.6,false],[51,9.4,true]] as const)t.stand({side:-1,at:24.9,z,long,bare,seat,full:bare?.9:full+.06});yield
 // The way through between the two rows, and what one sells beside it.
 deck(k,new Face(b,-25.4,0,17.7,PI/2),{u0:-3.6,u1:3.6,o0:-5.2,o1:0,h:.42,wall:0x8d8a83,floor:0x9b968c});steps(k,new Face(b,-25.4,0,17.7,PI/2),0,2.4,.42,0)
 const crew=[[-.5,.2,0],[.6,-.3,.4]] as const;t.gauze({x:-24.5,z:63.4,yaw:PI,w:5.1,d:2.6,h:3.3});tower(k,{x:-25.6,z:-29.6,yaw:PI*.3,w:3,d:2.4,decks:[2.6],skirt:navy,crew});tower(k,{x:18.6,z:-26.6,yaw:-PI*.12,w:3.2,d:2.8,decks:[3.6],skirt:navy,crew})
 // ---- right: a hundred and twenty metres of white tent. The guests sit two steps over the sand, behind a row of green ----
 const T0=21.9,L=122,mid=14;t.tent({side:1,front:T0,wide:13.6,long:L,mid,rise:.95,closed:[5,10],text:'GOVERNORS ISLAND   NEW YORK',signs:[[-50,1],[-45.4,3],[-40.8,5],[34,1],[38.6,6],[43.2,5]],bars:[[-30,-22],[8,18]]})
 for(let z=mid-L/2+10.4;z<mid+L/2-6;z+=4.6)g.row([T0-.2,z],[T0-.2,z+4.3],{leaf:lot(z,1)<.5?'citrus':'croton',h:.55,wide:.3,thick:3.6,y:.55,tint:0xeef4d8});yield
 // The kitchen tent behind it, generators, a cold store, and the bins that nobody was to see.
 pavilion(k,{x:44,z:-6,yaw:-PI/2,long:14,wide:10,eave:3.4,rise:2.4,sides:['white','white','window','white']});for(const [x,z,w,d,h,c] of [[38.4,16,2.4,6.1,2.6,0xe6e7e3],[38.6,25,2.4,6.1,2.6,0x4b7a63],[39,34.6,1.6,3.2,1.9,0xd9b53a],[39,40.4,1.6,3.2,1.9,0xd8d9d6],[38.4,50,2.4,6.1,2.6,0xe9e9e5]] as const){b.slab(paint('sheet',c),x,h/2+.16,z,w,h,d,'b');b.slab(paint('steel',0x2c2f31),x,.08,z,w*.9,.16,d*.94,'b')}
 // ---- the gate end: two decks, glass below, white rails above ----
 t.house({x0:-13.8,x1:19.2,z:61.9,wide:9});t.arch(-16.75,60.1,{high:5.5,wide:6.04,leg:1.2,plain:true});t.watch(-12.7,59.55,PI+.1)
 pickets(k,[-13.3,60.2],[-12.6,60.2]);yield
 // ---- the far end: the screen, two decks with white roofs, the tent of the owners, umbrellas ----
 const screens=[screen(k,{x:3.2,z:-27.4,yaw:-.03,w:7.4,h:4.2,y:4.5,side:.95,over:.95,under:2.3,cloth:0x2446a0,foot:0xb0235f,signs:[[-3.6,3.6,6.68,7.46,names(0)],[-3.4,3.4,.4,1.9,k.print.face('nyfoot',640,140,(c,w,H)=>{c.fillStyle='#b0235f';c.fillRect(0,0,w,H);letter(Object.assign(c,{fillStyle:'#b0235f'}),{...boardsAt(21)[1],paper:'#b0235f',ink:'#fbf3f6'},w,H,.5)})]]})]
 for(const [x,z,w,d] of [[12.6,-37.6,10.6,8.6],[-6.6,-38,10.4,8.8]] as const){pavilion(k,{x,z,yaw:0,long:w,wide:d,bay:3.6,eave:3.0,rise:.5,floor:.9,deck:0x8b8176,skirt:navy,sides:['rail','rail','white','rail'],rail:0xeff0ec});for(let i=0;i<6;i++)dine(x-w/2+1.9+(i%3)*3.3,z-d/2+2.2+Math.floor(i/3)*3.6,.92,5,.8);steps(k,new Face(b,x,0,z+d/2,0),w/2-1.4,1.5,.9,0)}
 pavilion(k,{x:9,z:-52.5,yaw:0,long:20,wide:8,eave:3,rise:1.8,sides:['open','white','white','white']});pavilion(k,{x:-27,z:-39.5,yaw:PI/2,long:15,wide:6,eave:2.9,rise:1.7,sides:['open','white','white','white']})
 for(const [x,z] of [[-15.4,-30.4],[-17.6,-35.8],[-13.4,-41],[-19.2,-44.6],[20.4,-34.4],[19,-44.8]] as const)t.parasol(x,z)
 for(let i=0;i<(low?20:62);i++){const x=-19+38*lot(i,1),z=-25-3.6*lot(i,2)**2;if(abs(x-3.2)<5.4&&z<-26)continue;k.person(x,.01,z,false,(lot(i,4)-.5)*.9)}
 // ---- the schooling ring behind the gate: rails of navy cloth, four fences, whoever is next ----
 hoarding(k,[[-20.9,71.4],[-31,71.4],[-31,109],[21,109],[21,71.6]],{h:1.05,wide:3.3,pic:i=>i%3===1?names(i,512,128):undefined,cloth:()=>0x1f4a9c,out:-1})
 t.practice([[-18,84,.2,1.2],[-4,92,1.4,.9],[8,82,-.3,1.3],[-10,101,.1,1.05]])
 for(const [x,z,a] of [[-14,86,.4],[-13,87.2,1.9],[-2,95,2.6],[6.6,85,.2],[12,96,3],[-24,98,1.4],[-23,99.1,4.4]] as const)k.person(x,.02,z,false,a)
 // The boards that close the show off from the lawn follow the road on the right and the path along the cabins on the left.
 const pic=(i:number)=>names(i),out={pic,cloth,wide:3.6,h:1.85};hoarding(k,[[-8,-61],[18,-60],[40,-52],[51,-34],[55.4,-8],[55,20],[51.5,46],[44,70],[32,92],[25,113]],out);hoarding(k,[[-8,-61],[-34,-56],[-50,-40],[-57.6,-14],[-59.6,16],[-58.4,46],[-51,72],[-39,98],[-34,113]],{...out,out:-1})
 // What stands about on the lawn behind the benches: two pole tents, tables, the bins and the carts of the crew.
 peaks(k,{x:-47,z:58,yaw:.4,long:8,wide:8,eave:2.5,rise:3.6,n:1,steep:1.4});peaks(k,{x:-44,z:4,yaw:-.1,long:15,wide:5.4,eave:2.4,rise:1.6,n:3});for(const [x,z] of [[-40,20],[-43.6,25],[-39.4,30],[-45,36],[-41,42]] as const)dine(x,z,.01,4,.7);for(let i=0;i<(low?14:46);i++)k.person(-35-19*lot(i,11),.01,-24+88*lot(i,12),false,6.28*lot(i,13));yield
 // ---- what grows here: pots at the gate and the arch, heather and lilies at the corners ----
 for(const [x,z] of [[-19.7,61.4],[-13.7,59.9],[-12.8,60.4],[19.2,59.8]] as const)for(let i=0;i<3;i++)g.row([x-.5+.4*i,z-.3],[x-.1+.4*i,z+.3],{leaf:'fern',h:.8,wide:.4,thick:5,cards:7,...(i===1?{flower:'hydrangeas' as const,dye:[0x6d86d8,0x8fa4e4],every:1}:{})})
 for(let x=-18;x<19;x+=3.1)if(abs(x-3)>4.6)g.row([x,-24.1],[x+2.2,-24.1],{leaf:lot(x,2)<.5?'fern':'strap',h:.7,wide:.4,thick:3.4,cards:6,flower:lot(x,3)<.5?'geraniums':'hydrangeas',dye:lot(x,3)<.5?[0xe2702c,0xef9440]:[0x7a8fdd,0xb79ad6,0xf0f0ee],every:2})
 // The apple of the city: glass fibre, chest high, in a mound of ferns, wherever the course of the day leaves a corner of the ring free.
 const [spot_]=roomFor(s.c,apples,1,2.1);if(spot_){const [x,z]=spot_;/* Broad shoulders over five soft ribs, a hollow for the stalk, polished like a car. */const skin=(u:number,v:number):P3=>{const a=2*PI*u,q=PI*v,w=Math.sin(q),rib=1+.035*Math.cos(5*a+.4)*(.35+.65*Math.cos(q)**2)*w,r=.80*rib*w*(1+.20*Math.cos(q)),y=.98+.71*Math.cos(q)*(1-.27*Math.exp(-((w/.34)**2)));return [x+r*Math.sin(a),y+.012*Math.sin(2*a+1)*w,z+r*Math.cos(a)]};membrane(b,paint('fibre',0xb80f16),(u,v)=>skin(u,1-v),low?14:44,low?9:26)
  b.pipe(paint('timber',0x3d2a1c),[[x,1.44,z],[x+.03,1.64,z+.02],[x+.12,1.82,z+.05]],.030,6,.042);b.turn(paint('fibre',0x1c241b),x,z,[[.50,0],[.46,.40],[0,.40]],low?6:12)}
 // ---- who works here: a camera beside the last fence, the crew in the free corner, photographers under the house, the woman who counts the horses in ----
 const G:Put[]=[],e=edge(f),by=(x:number,z:number,d:number,turn=0)=>e.at(at(x,z),d,turn),corner=spot_&&spot_[0]<0&&spot_[1]<0?[19.2,-18]:[-19.2,-17.6]
 tv(k,G,...by(20,54.4,-1.0,.35),4,{kind:'tripod',alone:true});tv(k,G,...by(-20,8.6,1.1,-.2),9,{kind:'tripod',alone:true});crewCorner(k,G,...by(corner[0],corner[1],-1.2,.25),5,{people:3,poles:[0xf4f4f1,0xd8263a],barrow:false});press(k,G,...by(8.6,60,-.85,.1),4,6);press(k,G,...by(-10.6,60,.85,-.2),2,11);steward(k,G,...by(-12.9,60,-.8,-.3),3)
 for(const [x,z] of [[-20,33],[-20,-4],[20,12],[20,40],[3,-23]] as const)mike(k,...by(x,z,-.45));for(const [x,z] of [[20,-8],[-20,45],[-6,-23]] as const)remote(k,...by(x,z,.12),1.02,x);for(const [x,z,yaw] of [[-21,59.4,2.4],[20.9,-24.3,-.7],[-21.2,-24.2,.8]] as const)speaker(k,G,x,z,yaw)
 backstage(k,G,-26.8,66.6,.4,7);backstage(k,G,17.4,-30.6,2.9,3);cable(k,[[-22.9,61.8],[-22.2,52],[-22.6,38],[-22.1,24.5]],{seed:5});cable(k,[[1.2,-26.4],[-6.4,-25.5],[-13,-26.2],[-21,-25.4]],{seed:2});ramp(k,-16.7,62.4,0,3)
 gear(s,G);end('Governors Island');g.end();t.end();liggett(s);liberty(s)
 const inside=(x:number,z:number,d:number,r:number,h:number)=>{const [a,c]=by(x,z,d);return {x:a,z:c,r,h}}
 return {screens,things:[...(spot_?[{x:spot_[0],z:spot_[1],r:1.9,h:1.8}]:[]),inside(20,54.4,-1.0,.8,1.8),inside(corner[0],corner[1],-1.3,2.4,1.6),inside(8.6,60,-.85,1.8,1.7),inside(-12.9,60,-.8,.8,1.6)]}}
}
