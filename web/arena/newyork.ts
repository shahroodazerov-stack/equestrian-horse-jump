// New York, the lawn of Governors Island as the tour set it up in September 2019 and 2022. Measured from the air and from
// the course plan (arenas/real/newyork/venue.md in the project folder): a ring of 40 by 82 m on the ball field. Left five
// blocks of aluminium benches, right one white tent of a hundred and twenty metres, at the gate a house of two decks, at
// the far end the screen between two small decks. Over the trees on the left stands Lower Manhattan.
//   newyork-island    Liggett Hall behind the far end
//   ../skyline/manhattan    the city, from the map
import type {Setting} from './places'
import {plan as city} from '../skyline/manhattan'
import {Face} from './joinery'
import {liggett} from './newyork-island'
import {bleacher,deck,steps,tower} from './real/bleacher'
import {boards,hoarding,panels,pickets,where} from './real/boards'
import {chairs,table} from './real/furniture'
import {garden,lot} from './real/garden'
import {alloy,pavilion,peaks} from './real/pavilion'
import {screen} from './real/screen'
import {sanded} from './real/soil'
import type {Stage} from './real/stage'
import {level,sheet,stamp,works,type At} from './real/works'
import {boardsAt,letter,paintBoard} from './sponsors'
import {paint} from './surfaces'
import type {Print} from './parts'

const {PI,abs,round}=Math
const navy=0x1b2c55,navy_='#1b2c55',red=0xb3202c,red_='#b3202c',sand=0xcfc8ba
// What is printed on the cloth of the show: its own name in white on navy, the four houses that pay for it in between.
const names=(p:Print,i:number,wide=512,high=128)=>{const l=boardsAt(21),q=i%7,c=[navy_,'#f3f3ef',red_][[0,1,0,2,0,1,2][q]];return p.face('ny'+q+wide,wide,high,(d,w,h)=>{d.fillStyle=c;d.fillRect(0,0,w,h);if(q===0||q===4){d.fillStyle='#f4f5f3';d.textAlign='center';d.textBaseline='middle';d.font=`700 ${round(h*.40)}px "Archivo Variable",Archivo,sans-serif`;d.fillText(q?'GOVERNORS ISLAND':'NEW YORK',w/2,h*.53,w*.9)}
 else{const s={...l[(q*2+1)%l.length],paper:c,ink:c==='#f3f3ef'?navy_:'#f4f5f3'};if(q===2)letter(Object.assign(d,{fillStyle:c}),s,w,h,.5);else paintBoard(d,s,w,h)}})}
const cloth=(i:number)=>[navy,0xf0f0ec,navy,red,navy,0xf0f0ec,red][i%7]

export const newyork:Setting={fair:null,land:{city,town:b=>b.n==='Liggett Hall'||b.h>10&&abs(b.p[1]+330)<45&&b.p[0]>-120&&b.p[0]<215?undefined:b,
 keep:(x,z,h)=>h>0||!(x>-62&&x<54&&z>-64&&z<116),earth:0x8d8468},whole:function*(s:Stage){
 const {low,floor:f}=s,{k,end}=works(s,21),{b}=k,g=garden(s,21),A=alloy()
 const tables:At[]=[],seats:At[]=[],dine=(x:number,z:number,y:number,n=6,full=.8)=>{const turn=lot(x,z)*6;tables.push([x,y,z,turn,1]);for(let i=0;i<n;i++){const a=turn+i*2*PI/n+.12*(lot(i,x)-.5),r=1.02+.1*lot(i,z);seats.push([x+r*Math.sin(a),y,z+r*Math.cos(a),a+PI,1]);if(lot(x+i,z,2)<full&&(!low||i%2))k.person(x+r*Math.sin(a),y,z+r*Math.cos(a),true,a+PI)}}
 // ---- the ground: the lawn is worn to earth where the trucks went, mats and green carpet lie where the public walks ----
 level(k,paint('canvas',0x3a8a4c),[[-24.2,-26],[-21.5,-26],[-21.5,62],[-24.2,62]],.05);level(k,paint('timber',0x8d8a83),[[-24.8,-27],[-24.2,-27],[-24.2,62],[-24.8,62]],.04)
 sheet(s,sanded({colour:0xc4b9a2,ridden:.9,damp:.35}),[[-20.6,59.5],[-13.6,59.5],[-13.6,71],[21,71],[21,109],[-31,109],[-31,71],[-20.6,71]],.012,'Schooling ring')
 sheet(s,sanded({colour:0xa3947a,ridden:.35,damp:.5,big:1.6}),[[-33.5,-28],[-24.8,-28],[-24.8,63.5],[-33.5,63.5]],.01,'Worn earth');sheet(s,sanded({colour:0x9d9078,ridden:.3,damp:.6,big:1.7}),[[-21,-50],[21,-50],[21,-23.6],[-21,-23.6]],.008,'Worn earth at the end');yield
 // ---- the rail ----
 const at=(x:number,z:number)=>where(f,x,z),P0=at(-20,58.9),P1=at(-20,-23),P2=at(20,-23),P3=at(20,59),slate='#46505c'
 const slab=(i:number)=>k.print.face('nyrail'+i%3,768,128,(c,w,h)=>{const q=boardsAt(21)[[0,2,1][i%3]];c.fillStyle=slate;c.fillRect(0,0,w,h);letter(c,{...q,paper:slate,ink:'#e6e8e8'},w,h,.5)}),blue=(i:number)=>names(k.print,i*3%7===5?0:i*3%7)
 boards(k,f,{from:P0+.4,to:P1-.3,h:.98,wide:6.1,out:.06,face:slab,back:0x2c3a35,paper:0x46505c});panels(k,f,{from:P0+.4,to:P1-.3,colour:0x1f5140,out:.16})
 boards(k,f,{from:P1+.3,to:P2-.3,h:.98,wide:3.4,out:.06,face:i=>i%4===2?undefined:blue(i),back:navy,paper:navy});boards(k,f,{from:P2+.3,to:P3-.3,h:.98,wide:4.8,out:.06,face:i=>names(k.print,i===4?0:[2,5,0,1,4][i%5]),back:navy})
 pickets(k,[-21.4,-25.6],[-21.4,58.6]);pickets(k,[-21.4,58.6],[-20.3,59.6]);for(const x of [-6,2,10])boards(k,f,{from:at(x-3.9,59),to:at(x+3.9,59),h:.98,wide:3.9,out:.06,face:i=>blue(i+round(x)+20),back:navy});yield
 // ---- left: five blocks of planks, three and two, under a net against the sun ----
 const rows=8,first=.42,up=.3,back=.78,stand=(z:number,long:number,free:readonly (readonly [number,number,number])[]=[])=>{
  bleacher(k,{x:-24.9,z,yaw:PI/2,long,rows,first,up,back,blocks:2,aisle:1.2,full:.93,rail:0xa7adb0,free})
  const q=new Face(b,-24.9,0,z,PI/2),top=first+up*(rows-1),deep=-rows*back,L=long/2,n=round(long/3.95),net=paint('canvas',0x9a9b96)
  // Printed cloth behind the last row, and over it the net on its light frames.
  for(let i=0;i<n;i++){const u0=-L+i*long/n,u1=u0+long/n,c=cloth(i*2+round(z)),pic=names(k.print,(i*2+round(z)+70)%7);q.box(paint('canvas',c),u0+.02,u1-.02,top+.12,top+1.42,deep-.06,deep-.03,'');k.print.quad(q.at(u0+.02,top+.12,deep-.02),q.at(u1-.02,top+.12,deep-.02),q.at(u1-.02,top+1.42,deep-.02),q.at(u0+.02,top+1.42,deep-.02),pic)}
  for(let i=0;i<=n;i++){const u=-L+.05+(long-.1)*i/n;b.pipe(A,[q.at(u,0,deep-.12),q.at(u,top+2.7,deep-.12)],.04,low?4:6);b.pipe(A,[q.at(u,top+2.7,deep-.12),q.at(u,top+2.25,deep+3.9)],.035,low?4:6);b.pipe(A,[q.at(u,top+1.5,deep-.12),q.at(u,top+2.48,deep+1.9)],.022,4);if(i<n)for(const [o,v] of [[deep-.12,2.72],[deep+3.9,2.27]] as const)b.pipe(A,[q.at(u,top+v,o),q.at(u+long/n,top+v,o)],.03,4)
   if(i<n){const m=low?1:4,Y=(t:number,e:number)=>top+2.72-.45*t-(.16*Math.sin(PI*e)*Math.sin(PI*t));for(let j=0;j<m;j++)for(let e=0;e<m;e++){const V=(t:number,d:number)=>q.at(u+d*long/n,Y(t,d),deep-.12+4.02*t);b.leaf(net,V((j+1)/m,e/m),V((j+1)/m,(e+1)/m),V(j/m,(e+1)/m),V(j/m,e/m),[0,1,0])}}}
  k.shades.push((x,y,Z)=>x<-24.9+deep+4.2&&x>-24.9+deep-.3&&abs(Z-z)<L&&y>top-1&&y<top+2.2?.55:undefined)}
 for(const z of [-17.6,-1.4,14.8])stand(z,15.8);yield;for(const z of [38.2,54.2])stand(z,15.6);yield
 // The way through between the third and the fourth block, and what one sells beside it.
 deck(k,new Face(b,-25.4,0,26.6,PI/2),{u0:-3.6,u1:3.6,o0:-5.2,o1:0,h:.42,wall:0x8d8a83,floor:0x9b968c});steps(k,new Face(b,-25.4,0,26.6,PI/2),0,2.4,.42,0)
 const crew=[[-.5,.2,0],[.6,-.3,.4]] as const;tower(k,{x:-26.4,z:65.4,yaw:PI*.75,w:3.4,d:3.0,decks:[4.6],skirt:navy,crew});tower(k,{x:-25.6,z:-29.6,yaw:PI*.3,w:3,d:2.4,decks:[2.6],skirt:navy,crew});tower(k,{x:18.6,z:-26.6,yaw:-PI*.12,w:3.2,d:2.8,decks:[3.6],skirt:navy,crew})
 // ---- right: a hundred and twenty metres of white tent. The guests sit two steps over the sand, behind a row of green ----
 const T0=21.9,W=13.6,L=122,mid=14;pavilion(k,{x:T0+W/2,z:mid,yaw:-PI/2,long:L,wide:W,eave:4.1,rise:2.5,shape:'arch',floor:.62,deck:0x7a6a55,skirt:navy,sides:['open','white','white','white']})
 const F=new Face(b,T0,0,mid,-PI/2),y=.62;F.box(paint('canvas',0xb9c6d2),-L/2+5,L/2-10,y+3.06,y+4.02,.02,.06,'k');
 k.print.quad(F.at(-19,y+3.1,.07),F.at(19,y+3.1,.07),F.at(19,y+3.98,.07),F.at(-19,y+3.98,.07),k.print.face('nyfascia',2048,48,(c,w,h)=>{c.fillStyle='#b9c6d2';c.fillRect(0,0,w,h);c.fillStyle='#fbfcfc';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${round(h*.62)}px "Archivo Variable",Archivo,sans-serif`;c.letterSpacing='6px';c.fillText('GOVERNORS ISLAND   NEW YORK',w/2,h*.54)}))
 for(const [u,i] of [[-50,1],[-45.4,3],[-40.8,5],[34,1],[38.6,6],[43.2,5]] as const){const p=names(k.print,i);k.print.quad(F.at(u,y+3.1,.07),F.at(u+4.4,y+3.1,.07),F.at(u+4.4,y+3.98,.07),F.at(u,y+3.98,.07),p)}
 // The first and the last bays are closed: that is where the kitchens are.
 for(const [u0,u1] of [[-L/2+.1,-L/2+5],[L/2-10,L/2-.1]] as const)F.sheet(paint('canvas',0xf1f1ec),u0,y,u1,y+4.05,.01,'v')
 // The back of the room is hung with dark cloth, and the bar stands before it.
 const B=new Face(b,T0+W-.4,y,mid,-PI/2);B.sheet(paint('canvas',0x2a2d33),-L/2+5,.05,L/2-10,3.9,.02,'v');for(const [u0,u1] of [[-30,-22],[8,18]] as const){B.box(paint('timber',0xe8e5dc),u0,u1,0,1.08,1.9,2.6,'b');B.box(paint('timber',0x3b3029),u0-.05,u1+.05,1.08,1.14,1.8,2.7,'b');for(let i=0;i<4;i++)k.person(...B.at(u0+1.4+i*1.7,0,1.3),false,-PI/2)}
 for(let i=0;i<(low?13:26);i++){const z=mid-L/2+11.6+i*(low?7.8:3.9)+.5*lot(i,2);if(z>mid+L/2-6.6)break;dine(T0+2.1+.3*lot(i,3),z,y,6,.86);if(!low||i%2)dine(T0+5.3+.4*lot(i,4),z+1.7,y,6,.66)}
 for(let z=mid-L/2+10.4;z<mid+L/2-6;z+=4.6)g.row([T0-.2,z],[T0-.2,z+4.3],{leaf:lot(z,1)<.5?'citrus':'croton',h:.55,wide:.3,thick:3.6,y:.55,tint:0xb7c79c});yield
 // The kitchen tent behind it, generators, a cold store, and the bins that nobody was to see.
 pavilion(k,{x:44,z:-6,yaw:-PI/2,long:14,wide:10,eave:3.4,rise:2.4,sides:['white','white','window','white']});for(const [x,z,w,d,h,c] of [[38.4,16,2.4,6.1,2.6,0xe6e7e3],[38.6,25,2.4,6.1,2.6,0x4b7a63],[39,34.6,1.6,3.2,1.9,0xd9b53a],[39,40.4,1.6,3.2,1.9,0xd8d9d6],[38.4,50,2.4,6.1,2.6,0xe9e9e5]] as const){b.slab(paint('sheet',c),x,h/2+.16,z,w,h,d,'b');b.slab(paint('steel',0x2c2f31),x,.08,z,w*.9,.16,d*.94,'b')}
 // ---- the gate end: two decks, glass below, white rails above ----
 const gx=2.7,gl=33,gw=9,gz=61.9+gw/2;pavilion(k,{x:gx,z:gz,yaw:PI,long:gl,wide:gw,eave:3.06,rise:.05,sides:['glass','white','window','glass'],doors:5});deck(k,new Face(b,gx,0,gz,PI),{u0:-gl/2-.05,u1:gl/2+.05,o0:-gw/2-.06,o1:gw/2+.9,h:3.3,wall:0xe9e9e4,floor:0x85817a})
 pavilion(k,{x:gx,z:gz,yaw:PI,long:gl,wide:gw,eave:2.75,rise:1.7,shape:'arch',ground:3.3,sides:['rail','rail','white','rail'],rail:0xf0f0ec});for(let i=0;i<9;i++)dine(gx-gl/2+2.6+i*3.5,gz-2.2+.6*lot(i,5),3.32,5,.8);for(let i=0;i<(low?8:20);i++)k.person(gx-gl/2+1+i*(low?4:1.6)+lot(i,6),3.32,gz-gw/2+.5,false,PI)
 // A stair of steel at its end, up to the second deck.
 {const q=new Face(b,gx-gl/2-1.0,0,gz+3.6,PI/2),n=low?9:18,Z=paint('zinc',0xa9afb2);for(let i=0;i<n;i++){const v=3.3*(i+1)/n,o=6.2*i/n;b.slab(Z,q.at(0,0)[0],v-.03,gz+3.4-o-.17,1.5,.05,.34,'')}for(const e of [-.76,.76]){b.bar(Z,[q.x+e,.05,gz+3.5],[q.x+e,3.3,gz-2.8],.06,.24);b.pipe(Z,[[q.x+e,1.05,gz+3.5],[q.x+e,4.3,gz-2.8]],.025,5);for(let i=0;i<=6;i++)b.pipe(Z,[[q.x+e,.05+3.25*i/6,gz+3.5-6.3*i/6],[q.x+e,1.05+3.25*i/6,gz+3.5-6.3*i/6]],.02,4)}}
 // The arch through which they come in.
 const ax=-16.75,M=paint('canvas',navy),R=new Face(b,ax,0,60.1,PI),h=5.1;for(const e of [-1,1]){R.box(M,e*2.75-.48,e*2.75+.48,0,h,-.45,.45,'b');for(let i=0;i<3;i++){const v=1.1+i*1.15;k.print.quad(R.at(e*2.75-.36,v,.46),R.at(e*2.75+.36,v,.46),R.at(e*2.75+.36,v+.3,.46),R.at(e*2.75-.36,v+.3,.46),names(k.print,[1,3,2][i],256,96))}}
 R.box(M,-3.23,3.23,h-1.05,h,-.46,.46,'');for(const o of [1,-1]){const q=o>0?R:R.turned(0,0,0,PI),pic=k.print.face('nyarch',1024,150,(c,w,H)=>{c.fillStyle=navy_;c.fillRect(0,0,w,H);c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='#eef1f4';c.font=`800 ${round(H*.62)}px "Archivo Variable",Archivo,sans-serif`;c.letterSpacing='8px';c.strokeText('NEW YORK',w/2,H*.55);for(const X of [70,w-150]){for(let i=0;i<7;i++){c.fillStyle=i%2?'#f2f2f0':'#b22234';c.fillRect(X,H*.3+i*H*.057,80,H*.057)}c.fillStyle='#3c3b6e';c.fillRect(X,H*.3,34,H*.228)}});k.print.quad(q.at(-3.2,h-1,.47),q.at(3.2,h-1,.47),q.at(3.2,h-.06,.47),q.at(-3.2,h-.06,.47),pic)}
 pickets(k,[-13.3,60.2],[-12.6,60.2]);yield
 // ---- the far end: the screen, two decks with white roofs, the tent of the owners, umbrellas ----
 const screens=[screen(k,{x:3.2,z:-27.4,yaw:-.03,w:7.4,h:4.2,y:4.5,side:.95,over:.95,under:2.3,cloth:0x2446a0,foot:0xb0235f,signs:[[-3.6,3.6,6.68,7.46,names(k.print,0)],[-3.4,3.4,.4,1.9,k.print.face('nyfoot',640,140,(c,w,H)=>{c.fillStyle='#b0235f';c.fillRect(0,0,w,H);letter(Object.assign(c,{fillStyle:'#b0235f'}),{...boardsAt(21)[1],paper:'#b0235f',ink:'#fbf3f6'},w,H,.5)})]]})]
 for(const [x,z,w,d] of [[12.6,-37.6,10.6,8.6],[-6.6,-38,10.4,8.8]] as const){pavilion(k,{x,z,yaw:0,long:w,wide:d,bay:3.6,eave:3.0,rise:.5,floor:.9,deck:0x8b8176,skirt:navy,sides:['rail','rail','white','rail'],rail:0xeff0ec});for(let i=0;i<6;i++)dine(x-w/2+1.9+(i%3)*3.3,z-d/2+2.2+Math.floor(i/3)*3.6,.92,5,.8);steps(k,new Face(b,x,0,z+d/2,0),w/2-1.4,1.5,.9,0)}
 pavilion(k,{x:9,z:-52.5,yaw:0,long:20,wide:8,eave:3,rise:1.8,sides:['open','white','white','white']});pavilion(k,{x:-27,z:-39.5,yaw:PI/2,long:15,wide:6,eave:2.9,rise:1.7,sides:['open','white','white','white']})
 for(const [x,z] of [[-15.4,-30.4],[-17.6,-35.8],[-13.4,-41],[-19.2,-44.6],[20.4,-34.4],[19,-44.8]] as const){b.pipe(paint('zinc',0xc8cccd),[[x,0,z],[x,2.75,z]],.03,6);b.turn(paint('canvas',0xf3f3ee),x,z,[[1.62,2.18],[.9,2.52],[0,2.8]],8);b.turn(paint('canvas',0xe6e6df),x,z,[[0,2.76],[.9,2.48],[1.62,2.16]],8);dine(x,z,.01,4,.75)}
 for(let i=0;i<(low?20:62);i++){const x=-19+38*lot(i,1),z=-25-3.6*lot(i,2)**2;if(abs(x-3.2)<5.4&&z<-26)continue;k.person(x,.01,z,false,(lot(i,4)-.5)*.9)}
 // ---- the schooling ring behind the gate: rails of navy cloth, four fences, whoever is next ----
 hoarding(k,[[-20.9,71.4],[-31,71.4],[-31,109],[21,109],[21,71.6]],{h:1.05,wide:3.3,pic:i=>i%3===1?names(k.print,i,512,128):undefined,cloth:()=>0x1f4a9c,out:-1})
 for(const [x,z,t,v] of [[-18,84,.2,1.2],[-4,92,1.4,.9],[8,82,-.3,1.3],[-10,101,.1,1.05]] as const){const q=new Face(b,x,0,z,t);for(const u of [-1.75,1.75]){q.box(paint('timber',0xf2f1ea),u-.06,u+.06,0,1.7,-.06,.06,'b');q.box(paint('timber',0xf2f1ea),u-.4,u+.4,0,.09,-.3,.3,'b')}for(let j=0;j<3;j++)for(let i=0;i<5;i++)b.pipe(paint('steel',i%2?0xf4f3ee:j%2?0x2a4fa0:red),[q.at(-1.75+i*.7,v-j*.32,.09),q.at(-1.05+i*.7,v-j*.32,.09)],.05,low?5:8)}
 for(const [x,z,t] of [[-14,86,.4],[-13,87.2,1.9],[-2,95,2.6],[6.6,85,.2],[12,96,3],[-24,98,1.4],[-23,99.1,4.4]] as const)k.person(x,.02,z,false,t)
 // The boards that close the show off from the lawn follow the road on the right and the path along the cabins on the left.
 const pic=(i:number)=>names(k.print,i),out={pic,cloth,wide:3.6,h:1.85};hoarding(k,[[-8,-61],[18,-60],[40,-52],[51,-34],[55.4,-8],[55,20],[51.5,46],[44,70],[32,92],[25,113]],out);hoarding(k,[[-8,-61],[-34,-56],[-50,-40],[-57.6,-14],[-59.6,16],[-58.4,46],[-51,72],[-39,98],[-34,113]],{...out,out:-1})
 // What stands about on the lawn behind the benches: two pole tents, tables, the bins and the carts of the crew.
 peaks(k,{x:-47,z:58,yaw:.4,long:8,wide:8,eave:2.5,rise:3.6,n:1,steep:1.4});peaks(k,{x:-44,z:4,yaw:-.1,long:15,wide:5.4,eave:2.4,rise:1.6,n:3});for(const [x,z] of [[-40,20],[-43.6,25],[-39.4,30],[-45,36],[-41,42]] as const)dine(x,z,.01,4,.7);for(let i=0;i<(low?14:46);i++)k.person(-35-19*lot(i,11),.01,-24+88*lot(i,12),false,6.28*lot(i,13));yield
 // ---- what grows here: pots at the gate and the arch, heather and lilies at the corners ----
 for(const [x,z] of [[-19.7,61.4],[-13.7,59.9],[-12.8,60.4],[19.2,59.8]] as const)for(let i=0;i<3;i++)g.row([x-.5+.4*i,z-.3],[x-.1+.4*i,z+.3],{leaf:'fern',h:.8,wide:.4,thick:5,cards:7,...(i===1?{flower:'hydrangeas' as const,dye:[0x6d86d8,0x8fa4e4],every:1}:{})})
 for(let x=-18;x<19;x+=3.1)if(abs(x-3)>4.6)g.row([x,-24.1],[x+2.2,-24.1],{leaf:lot(x,2)<.5?'fern':'strap',h:.7,wide:.4,thick:3.4,cards:6,flower:lot(x,3)<.5?'geraniums':'hydrangeas',dye:lot(x,3)<.5?[0xe2702c,0xef9440]:[0x7a8fdd,0xb79ad6,0xf0f0ee],every:2})
 end('Governors Island');g.end();stamp(s,'Tables',table,tables,{open:k.under});stamp(s,'Chairs',chairs,seats,{open:k.under});liggett(s)
 return {screens,things:[]}}
}
