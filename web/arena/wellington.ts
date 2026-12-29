// Wellington, the International Arena as it stands for the winter circuit in Florida. Measured from the air:
// every tent, stand, mast and path lies where it lies there (arenas/real/wellington/venue.md in the project
// folder). Left the three clubs behind five rows of navy seats, right a hundred metres of white hall with
// a lawn before it, at the far end the public, and behind the gate the board with the clock.
//   wellington-gate   the board, the terraces, the lane and the two gazebos in the ring
import * as T from 'three'
import {Color} from 'three'
import {rand} from '../mesh'
import {Face,membrane} from './joinery'
import type {Setting} from './places'
import {lamp} from '../bulbs'
import {floods} from '../light/floods'
import {hedge} from './ring-props'
import {bleacher,deck,tower} from './real/bleacher'
import {along,band,boards,paddock,used,where} from './real/boards'
import {chairs,plainChairs} from './real/furniture'
import {setTables} from './real/laid-table'
import {standing} from './real/lawn-blades'
import {garden,lot} from './real/garden'
import {masts} from './real/masts'
import {palms} from './real/palms'
import {pavilion,peaks,railing} from './real/pavilion'
import {crane,crewCorner,cable,edge,gear,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {cubes,heapsOf,pines} from './real/pots'
import {roomFor} from './real/room'
import {room} from './real/salon'
import {standards} from './real/standards'
import {tone} from './real/boarded'
import type {Stage} from './real/stage'
import {level,sheet,stamp,works,type At} from './real/works'
import {boardsAt,letter,paintBoard} from './sponsors'
import {paint} from './surfaces'
import {turfed} from './sward'
import {board,gazebo,lane,pineapple,terraces,way} from './wellington-gate'
import {floods as poles,pavilion as bandstand,school,schooling} from './wellington-yard'
import {aloft} from './real/aloft'

const {PI,abs,max,min,round,floor,sin}=Math
type P2=readonly [number,number]
const asphalt=()=>paint('concrete',0x55534f),slab=()=>paint('concrete',0xb9b4a8),turf=()=>turfed('florida',{wild:.12,mown:1.6}),navy=(u:number,j:number)=>[0x22355c,0x243962,0x1f3156,0x27406c][floor(lot(round(u*2),j)*4)]
// The name on the gable of the first club: one large W written with a broad pen, the rest of the word beside its foot. Our own hand.
const clubName=(c:CanvasRenderingContext2D,w:number,h:number)=>{
 c.fillStyle='#efefeb';c.fillRect(0,0,w,h);c.fillStyle='#3a3d42'
 const pen=(q:readonly number[],thin:number,wide:number)=>{for(let i=0;i<=160;i++){const t=i/160,u=1-t,X=u*u*u*q[0]+3*u*u*t*q[2]+3*u*t*t*q[4]+t*t*t*q[6],Y=u*u*u*q[1]+3*u*u*t*q[3]+3*u*t*t*q[5]+t*t*t*q[7];c.beginPath();c.ellipse(w*X,h*Y,h*(thin+(wide-thin)*Math.sin(PI*t)**1.4),h*(thin*.8+(wide-thin)*.45*Math.sin(PI*t)**1.4),-.5,0,7);c.fill()}}
 pen([.045,.36,-.03,.10,.09,.03,.155,.10],.006,.011);pen([.155,.10,.20,.30,.17,.62,.205,.90],.007,.026);pen([.205,.90,.27,.74,.32,.46,.315,.16],.006,.008);pen([.315,.16,.345,.36,.315,.66,.35,.90],.007,.027);pen([.35,.90,.44,.72,.50,.40,.475,.13],.006,.009);pen([.475,.13,.46,.03,.40,.05,.415,.13],.005,.008)
 c.textAlign='left';c.textBaseline='alphabetic';c.font=`500 ${round(h*.17)}px Besley,Georgia,serif`;c.fillText('THE',w*.56,h*.36);c.font=`500 ${round(h*.335)}px Besley,Georgia,serif`;c.fillText('ellington',w*.425,h*.70,w*.56);c.textAlign='right';c.font=`500 ${round(h*.15)}px Besley,Georgia,serif`;c.fillText('CLUB',w*.985,h*.92)
}
// The buildings that stay: one storey of plaster under a hipped roof, as everywhere in that county. A darker foot where the mowers go by,
// windows with white frames and shutters on all sides, gutters with their pipes, and the machines that cool them on a slab outside.
const house=(k:ReturnType<typeof works>['k'],o:{x:number,z:number,yaw:number,w:number,d:number,h:number,rise:number,roof:number,wall:number,tile?:boolean,doors?:readonly number[],front?:'open'})=>{
 const {b,low}=k,f=new Face(b,o.x,0,o.z,o.yaw),W=paint('render',o.wall),R=paint(o.tile?'tile':'sheet',o.roof),u=o.w/2,q=o.d/2,e=.9,trim=paint('timber',0xe9e4d6),top=o.h+o.rise,wood=paint('timber',0x4d5a55),foot=paint('render',tone(o.wall,.62)),white=paint('steel',0xe6e5de)
 f.box(W,-u,u,0,o.h,-q,o.front==='open'?q-3.4:q,'bt');if(o.front==='open')for(let i=0,n=round(o.w/3.6);i<=n;i++)f.box(trim,-u+o.w*i/n-.11,-u+o.w*i/n+.11,0,o.h,q-.3,q-.08,'b')
 // Four slopes with their overhang, a fascia and a gutter all round.
 const i=min(u,q)+0,A=(x:number,z:number,v:number)=>f.at(x,v,z),L=max(0,u-i),D=max(0,q-i);const quad=(a:P2,c:P2,g:P2,h:P2)=>b.quad(R,A(a[0],a[1],o.h),A(c[0],c[1],o.h),A(g[0],g[1],top),A(h[0],h[1],top))
 quad([-u-e,q+e],[u+e,q+e],[L,D],[-L,D]);quad([u+e,-q-e],[-u-e,-q-e],[-L,-D],[L,-D]);quad([u+e,q+e],[u+e,-q-e],[L,-D],[L,D]);quad([-u-e,-q-e],[-u-e,q+e],[-L,D],[-L,-D])
 b.quad(trim,A(-u-e,-q-e,o.h-.02),A(u+e,-q-e,o.h-.02),A(u+e,q+e,o.h-.02),A(-u-e,q+e,o.h-.02));for(const s of [-1,1]){f.box(trim,-u-e,u+e,o.h-.2,o.h+.04,s>0?q+e-.04:-q-e,s>0?q+e:-q-e+.04);f.box(trim,s>0?u+e-.04:-u-e,s>0?u+e:-u-e+.04,o.h-.2,o.h+.04,-q-e,q+e)}
 // The hips and the ridge: a row of round tiles in mortar, or a folded strip.
 {const cap=paint(o.tile?'tile':'steel',tone(o.roof,1.16)),r=o.tile?.12:.045,n=low?4:7;for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.pipe(cap,[A(s*(u+e),t*(q+e),o.h+.03),A(s*L,t*D,top+.02)],r,n);if(L||D)b.pipe(cap,[A(-L,-D,top+.03),A(L,D,top+.03)],r*1.15,n)}
 const gutter=[A(-u-e-.05,-q-e-.05,o.h),A(u+e+.05,-q-e-.05,o.h),A(u+e+.05,q+e+.05,o.h),A(-u-e-.05,q+e+.05,o.h),A(-u-e-.05,-q-e-.05,o.h)];b.pipe(white,gutter,.055,low?4:6)
 const sides=[['f',f.turned(0,0,q,0),u],['r',f.turned(u,0,0,PI/2),q],['k',f.turned(0,0,-q,PI),u],['l',f.turned(-u,0,0,-PI/2),q]] as const
 for(const [w,F,l] of sides){if(w==='f'&&o.front==='open')continue
  F.box(foot,-l-.02,l+.02,0,.42,0,.03,'bk');if(low)continue
  F.box(trim,-l,l,o.h-.42,o.h-.30,0,.035,'k');for(const s of [-1,1]){const c=s*(l-.2);F.box(W,c-.2,c+.2,.42,o.h-.42,0,.03,'ktb');b.pipe(white,[F.at(s*(l-.12),o.h-.05,e+.04),F.at(s*(l-.12),o.h-.42,.09),F.at(s*(l-.12),.12,.09),F.at(s*(l-.12),.05,.28)],.04,5)}
  const doors=w==='f'?o.doors??[]:[],n=max(1,Math.floor((2*l-1.4)/3.1));for(let i=0;i<n;i++){const c=-l+2*l*(i+.5)/n;if(doors.some(d=>abs(d-c)<1.9)||lot(i,l,o.x)<.12)continue
   F.window(k,c,1.02,1.25,1.2,{frame:trim,bars:[2,2]});for(const s of [-1,1])F.box(wood,c+s*.98-.24,c+s*.98+.24,.98,2.26,.01,.05,'k')}
  for(const d of doors){F.box(wood,d-.5,d+.5,.05,2.15,0,.05,'kb');F.box(trim,d-.62,d+.62,0,2.27,0,.03,'kb');F.box(paint('glass',0x40505a),d-.32,d+.32,1.15,1.95,.05,.054,'k');F.box(paint('steel',0x24282a),d+.8,d+.95,2.0,2.28,.0,.16,'');F.box(paint('concrete',0xb9b4a6),d-.9,d+.9,0,.09,0,1.1,'b')}
  // What cools the house stands on its slab where one does not look, and one side of it always hums.
  if(w==='r'||w==='k')for(const c of w==='r'?[l*.42]:[-l*.5,l*.18]){F.box(paint('concrete',0xb3aea2),c-.55,c+.55,0,.1,.3,1.35,'b');F.box(paint('steel',0xc9c8bd),c-.4,c+.4,.1,.95,.42,1.2,'b');F.box(paint('steel',0x3a3d3c),c-.33,c+.33,.2,.84,1.2,1.204,'k');for(let j=0;j<6;j++)F.box(paint('steel',0xb9b8ae),c-.33,c+.33,.25+j*.1,.275+j*.1,1.204,1.216,'k');b.turn(paint('steel',0x2c2f2f),...(F.at(c,0,.81).filter((_,i)=>i!==1) as [number,number]),[[.30,.952],[.30,.965],[0,.966]],10);b.pipe(paint('fibre',0x2a2b2a),[F.at(c+.4,.3,.6),F.at(c+.62,.3,.5),F.at(c+.62,1.4,.03)],.025,4)}
 }
 return f
}
// The roof of the hall, for the shadow map alone.
function roofShade(){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([49,3.7,-42,49,3.7,60,57,4.9,60,57,4.9,-42,66,7.6,60,66,7.6,-42],3));g.setIndex([0,1,2,0,2,3,3,2,4,3,4,5])
 const roof=new T.Mesh(g,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));roof.name='Shade of the hall';roof.userData.castFar=true;roof.castShadow=false;return roof
}
// Palms by kind: x, z and the height of the stem. Royal palms behind the clubs and round the far end, in a line that storms have thinned, sabals
// lower between them, and date palms at the gate, where they were planted in pairs and did not all grow alike.
const royals=[[-94,-48,10.4],[-92.4,-41,12.6],[-95,-28,8.2],[-93.4,-21,11],[-94,-17.5,12.9],[-95.4,-1,9.4],[-93,9,11.4],[-94.5,12.5,8.8],[-93,27,12.3],[-61,-70,9.6],[-52,-77,13.1],[-47.6,-79,10.4],[-29,-84,13.4],[-24.4,-85,11.2],[-8,-88,8.8],[12.6,-88,13.2],[17,-86.6,11.4],[21.4,-88.4,9.2],[41,-82,12.4],[57,-78,10.2],[61.4,-76,13],[74,-68,12.4],[84.6,-41,11],[85,-36,12.8],[86,-9,10],[86,5,12.4],[85.4,9.4,9.2],[84.6,41,12.4]] as const
const sabals=[[-90,-44,5.2],[-89.6,-25,6.8],[-90.4,-7,4.6],[-90,12,6.2],[-89,30,5.4],[-55,-73,6],[-36,-79,7.2],[-24,-81,4.8],[-13,-83,6.4],[11,-84,5.6],[23,-83,7],[34,-80,5.2],[46,-77,6.6],[57,-73,5],[80,-60,6.4],[84,-24,7.4],[84.4,34,5.8],[70,70,6.2],[-72,62,5.6],[-78,54,6.8]] as const
// Sabals in the corners of the ring, between the boards and the clubs, where one rides past them.
const corners=[[-46.5,-49,5.4],[-41.2,-46.2,4.2],[24.4,-54.6,5.2],[41.5,-44.5,4.6],[-42.6,38.4,4.4]] as const
// Two that are lifted into the ring in boxes for the season.
const dates=[[-8.7,76.4,12.2],[16.7,76.8,13.3],[-57,68,5.2],[53,81,7.9],[-62,57.6,6.1]] as const
// Coconuts stand in twos between the pair at the board, thinner, with their heads together. The others are far behind, at the rings of the
// hunters and along the road, and from the saddle only their heads look over the roofs.
const cocos=[[-3.4,77.6,9.9],[-1.9,79.2,9.1],[10.0,77.8,9.5],[11.9,79.4,10.4],[42.4,86,8.8],[-47,118,9.6],[-41,123,8.4],[-33,120,10.2],[-24.6,127,8.8],[24,131,9.4],[33.6,126,8.2],[47.4,122,9.9],[60,113,8.6],[-60,109,9.1],[-13,133,9.0],[-15.4,114.6,8.2],[-11.0,117.2,6.6],[-8.2,115.4,9.0],[14.8,114.4,8.6],[17.9,117,7.0],[21.6,113.2,9.7],[7.6,120.4,10.6],[-1.8,121.6,9.2]] as const
// A cube of boards that a lorry sets down, with ferns all round it (real/pots.ts) so that one hardly sees it.
const box_=(k:ReturnType<typeof works>['k'],x:number,z:number)=>{const f=new Face(k.b,x,0,z,.3+lot(x,z)),m=paint('timber',0x5d4a37);f.box(m,-.72,.72,0,.62,-.72,.72,'b');f.box(paint('stone',0x2a211a),-.66,.66,.60,.625,-.66,.66,'b')}
export const wellington:Setting={fair:null,land:{worn:.3,plants:[
 // Ficus, black olive and live oak behind everything, a dark wall that the palms stand out of.
 ...([[[-101,-58],[-103,52],34],[[-66,-82],[70,-92],38],[[95,-60],[98,58],30],[[-96,66],[-58,96],14],[[62,92],[94,66],11],[[-62,113],[-16,124],17],[[-14,125],[26,125],15],[[28,124],[74,108],17]] as const).flatMap(([a,c,n],k)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n,e=lot(i,k),f=lot(k,i,7),h=(6.4+4.8*e*e+1.6*f)*(k>4?.92:1);return {kind:(f<.22?'scrub':'olive') as 'scrub'|'olive',x:a[0]+(c[0]-a[0])*t+9*(e-.5),z:a[1]+(c[1]-a[1])*t+9*(f-.5),h:f<.22?h*.6:h,w:h*(.9+.35*f),yaw:e*6.28,tint:.62+.26*f}}))
],earth:0xa9a08e},whole:function*(s:Stage){
 const {low,floor:f,night}=s,{k,end}=works(s,19),{b}=k,g=garden(s,19),r=rand(1911),salon=room(s,k,g)
 // ---- the ground beside the rail ----
 const grass=turf(),lawns=[['Lawn before the club',[[-48.2,-48],[-39.7,-43.5],[-39.7,-32],[-48.2,-32]]],['Lawn on the left',[[-48.2,-32],[-39.6,-32],[-39.6,36],[-48.2,36]]],['Lawn on the right',[[39.2,-40],[45,-40],[45,60.6],[36.2,60.6],[41,53.4],[40.4,0]]],['Strip at the far end',[[-34,-53],[33,-53.2],[32,-50.6],[-33.6,-50.4]]]] as [string,P2[]][];for(const [name,edge] of lawns)sheet(s,grass,edge,.035,name)
 standing(s,s.floor,'wellington',lawns.map(l=>[l[1],.035] as const),{reach:7,tall:.85,leaves:.12,worn:(x,z)=>x<-39.7&&z<-14.3?1:0})
 level(k,slab(),[[-48.2,-32],[-39.9,-32],[-39.9,-14.5],[-48.2,-14.5]],.05);level(k,asphalt(),[[-50.6,-52],[-48.2,-52],[-48.2,38],[-50.6,38]],.045);level(k,asphalt(),[[-50,-57.2],[40,-57.2],[40,-53.1],[-50,-52.9]],.045);level(k,asphalt(),[[45,-42],[49,-42],[49,60],[45,60]],.05)
 // A square of synthetic turf with a kerb, where the prizes are given: rolls four metres wide, glued edge to edge, with sand in the pile.
 {const pile=turfed('florida',{lawn:0x3a6a3c,field:0x456f42,wild:.05,mown:0}),seam=paint('fibre',0x1d2a1e);sheet(s,pile,[[-48.2,-14.5],[-40,-14.5],[-40,10.5],[-48.2,10.5]],.06,'Turf where the prizes are given');for(let z=-10.4;z<10;z+=4.1){const e=.05*(lot(z,3)-.5);level(k,seam,[[-48.2,z],[-40,z+e],[-40,z+e+.014],[-48.2,z+.014]],.0625)}}yield
 // ---- the rail ----
 const at=(x:number,z:number)=>where(f,x,z),A=at(-39.3,36),B=at(-39.3,-43),D=at(31.5,-50.3),E=at(40.6,53),G=at(35.5,60),names=boardsAt(19)
 const pic=(i:number,paper:string,ink:string,worn=0)=>k.print.face('rail'+i+paper+(worn||''),512,128,(c,w,h)=>{const q={...names[i%names.length],paper,ink};if(i===0)letter(Object.assign(c,{fillStyle:paper}),q,w,h,.5);paintBoard(c,q,w,h);if(worn)used(c,w,h,worn*7+i,'214,200,176')}),plain:[string,string][]=[['#f3f2ec','#1d3b34'],['#1b2a4a','#eef0f2'],['#f3f2ec','#22345c'],['#0f5a45','#f1f3ee']]
 const show=(o:number)=>(i:number)=>{const q=(i*5+o)%7;return q===2||q===5?undefined:pic((i+o)%names.length,...plain[(i*3+o)%4],1+i%2)}
 boards(k,f,{from:.6,to:A,h:.76,wide:3.05,face:show(0)});
 // Diodes on the other three sides, each side its own picture: slate green before the clubs, a lighter green for the public.
 const words=(paper:string,list:readonly (readonly [string,number,string])[])=>(c:CanvasRenderingContext2D,w:number,h:number)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle='#eef3ee';c.textBaseline='middle';c.textAlign='center';for(const [t,x,font] of list){c.font=font.replace('H',`${round(h*.54)}px`);c.fillText(t,w*x,h*.53)}},wide='600 H "Archivo Variable",Archivo,sans-serif',book='640 H Besley,Georgia,serif',thin='500 H "Barlow Condensed",sans-serif'
 // On a Saturday night they run in blocks, a third of the side to each name: the green of the show, navy, and one in white. Dark cloth
 // beside the bright sand, as in the photographs from the roof of the hall; only the letters shine.
 const lit=(blocks:readonly (readonly [colour:string,to:number,text:string,font:string])[])=>(c:CanvasRenderingContext2D,w:number,h:number)=>{let a=0;c.textBaseline='middle';c.textAlign='center';for(const [colour,to,text,font] of blocks){c.fillStyle=colour;c.fillRect(round(w*a),0,round(w*to)-round(w*a),h);c.fillStyle=colour==='#dfe5e1'?'#0d4a36':'#f1f5f0';c.font=font.replace('H',`${round(h*.54)}px`);c.fillText(text,w*(a+to)/2,h*.53);a=to}}
 band(k,f,{from:A,to:B,h:.86,span:27,gain:night?1.5:1,draw:night?lit([['#0d4a36',.30,'Winter Circuit',book],['#10233f',.62,'LOXLEY & WEIR',wide],['#0d4a36',.86,'SANDRIDGE HAY CO.',thin],['#dfe5e1',1,'Sunny’s Diner',wide]]):words('#16352c',[['SANDRIDGE HAY CO.',.10,wide],['Winter Circuit',.29,book],['PIERSON & LYLE',.47,thin],['Dr. Ruth Feldman, Equine Dentist',.68,book],['Sunny’s Diner',.90,wide]])})
 band(k,f,{from:B,to:D,h:.86,span:22,gain:night?1.5:1.1,draw:night?lit([['#0c5f3f',.40,'Wellington International',book],['#10233f',.70,'PIERSON & LYLE',thin],['#0c5f3f',1,'LOXLEY & WEIR',wide]]):words('#0c5f3f',[['Sunny’s Diner',.10,wide],['Wellington International',.34,book],['SANDRIDGE HAY CO.',.62,thin],['Pierson & Lyle',.86,book]])})
 // On the right the one for the television, all the way down the lawn.
 band(k,f,{from:D,to:E,h:.92,behind:i=>pic(i%3===1?1:i%names.length,...plain[(i*3)%4]),span:24,gain:night?1.6:.86,draw:(c,w,h)=>{c.fillStyle=night?'#0b6b49':'#12795e';c.fillRect(0,0,w,h);c.fillStyle='#f4fbf8';c.textBaseline='middle';c.textAlign='center';c.font=`600 ${round(h*.52)}px "Archivo Variable",Archivo,sans-serif`;for(const [t,x] of [['Wellington International',.2],['LOXLEY & WEIR',.52],['Winter Circuit',.80]] as const)c.fillText(t,w*x,h*.54)}})
 // At the gate the diodes stand on both sides of the hedge, before the feet of whoever sits on the terraces.
 // The line round the ring begins at the corner behind the second, at x -31, so that one ends a hand's breadth before it.
 for(const [a,c,list] of [[at(34.6,60),at(18.4,60),[['Wellington International',.30,book],['PIERSON & LYLE',.76,thin]]],[at(-7.4,60),at(-30.7,60),[['LOXLEY & WEIR',.18,wide],['Winter Circuit',.50,book],['Dr. Ruth Feldman, Equine Dentist',.82,book]]]] as const)band(k,f,{from:a,to:c,h:.86,span:c-a,gain:night?1.5:1,draw:words(night?'#0d4a36':'#1c2624',list)})
 along(f,{from:.4,to:G},.62,(p,q)=>paddock(k,p,q,{h:1.22}));paddock(k,[lane.x+lane.half+4.4,60.6],[lane.x+lane.half,60.6],{h:1.22});paddock(k,[lane.x-lane.half,60.6],[lane.x-lane.half-4.4,60.6],{h:1.22});yield
 // ---- left: five rows of tip-up seats and the clubs over them ----
 bleacher(k,{x:-50.6,z:-4.5,yaw:PI/2,long:83,rows:5,first:.5,up:.3,back:.72,blocks:5,aisle:1.45,seat:navy,stair:0xe6e4dc,rail:0x202325,front:0xdad5c6})
 const H=1.75;level(k,asphalt(),[[-54.4,-46],[-54.2,-46],[-54.2,37],[-54.4,37]],.05)
 deck(k,new Face(b,-54.35,0,-4.5,PI/2),{u0:-41.5,u1:41.5,o0:-3.2,o1:-.1,h:H,wall:0xe3dfd3,floor:0x8b8479,wallAs:'timber',rail:'f'})
 const club={rise:4.1,eave:3.55,ground:0,floor:H,deck:0x8b8479,roof:0xcdd0d0,welds:true}
 pavilion(k,{...club,x:-66,z:-26.6,yaw:0,long:17,wide:31.4,shape:'arch',rise:4.35,sides:['white','room','window','white'],doors:3,sign:[{end:1,text:'The Wellington Club',h:3.1,wide:6.8,up:.47,face:'',ink:'',draw:clubName}]})
 pavilion(k,{...club,x:-69,z:-2,yaw:0,long:23,wide:15.6,shape:'arch',eave:4.9,rise:3.6,sides:['white','open','white','white'],sign:[{end:1,text:'CENTRAL PARK',h:1.45,wide:8.2,face:'600',ink:'#1f2224'}]})
 pavilion(k,{...club,x:-65.6,z:21.4,yaw:0,long:16,wide:31.6,shape:'arch',rise:4.6,sides:['white','room','white','window'],doors:4,sign:[{end:1,text:'THE GALLERY',h:1.5,wide:8,face:'600',ink:'#2a2d30'}]})
 for(const z of [-44,-36.4,-28,-19.6,-11.8,-3.6,4.4,12.6,20.2])peaks(k,{x:-83.6+.5*lot(z,1),z,yaw:PI/2+.03*lot(z,2),long:5.6,wide:5.6,eave:2.4,rise:2.35,n:1,guys:false});yield
 // Tables under Central Park and on the deck before the glass.
 const tables:At[]=[],seats:At[]=[],dine=(x:number,z:number,y:number,n=6,full=.8)=>{tables.push([x,y,z,lot(x,z)*6]);for(let i=0;i<n;i++){const a=i*2*PI/n+lot(z,x),X=x+1.12*Math.sin(a),Z=z+1.12*Math.cos(a);seats.push([X,y,Z,a+PI+.3*(lot(X,Z)-.5)]);if(r()<full&&(!low||i%2))k.person(X,y,Z,true,a+PI,'loge')}}
 // The back of it is the bar, before dark cloth, with a television on either hand. On Saturday night the lamps under the rafters are on
 // and from the ring one sees a warm brown wall behind the heads.
 {const B=new Face(b,-80.35,H,-2,PI/2);salon.drape(B,-7.6,7.6,3.5,.03,night?0x6b6258:0x24272c);salon.bar(B,-4.3,2.2,.25,{staff:3,guests:5});salon.tv(B,-6.1,1.98,1.1,1.6);salon.tv(B,4.6,2.0,1.1,1.7);const p=B.at(6.6,0,1.0);salon.leafy(p[0],H,p[2],1.1);for(const x of [-60.6,-66.6,-72.6])for(const z of [-6.8,-2.1,2.7])lamp(s.root,x,H+4.62+.05*lot(x,z),z,.36,.09,.36)}
 for(let i=0;i<6;i++)for(let j=0;j<5;j++)dine(-59.6-i*3.3+.3*lot(i,j),-8+j*3.05+.4*lot(j,i),H,6,.86-.08*i)
 // The terrace on the sand in the corner, under a white sail.
 deck(k,new Face(b,-49,0,50.8,PI/2),{u0:-14.6,u1:11.4,o0:-9.4,o1:7.4,h:.42,wall:0xd9cfb6,floor:0xb3a78e,rail:'f'});for(let i=0;i<4;i++)for(let j=0;j<6;j++)dine(-56+i*4.1+.5*lot(i,j,3),41.4+j*3.9+.5*lot(j,i,4),.42,6,.9)
 peaks(k,{x:-52.2,z:62.6,yaw:PI*.78,long:11.4,wide:6.6,eave:2.5,rise:1.5,n:1,ground:.42,guys:false,steep:1.2})
 house(k,{x:-61.4,z:44.2,yaw:PI/2,w:11.6,d:10.4,h:3.5,rise:2,roof:0x8d9496,wall:0xd9cfb8,doors:[-2.2]});yield
 // ---- right: the long hall, its lower roof to the ring, the walk and the lawn ----
 pavilion(k,{x:66.2,z:9,yaw:-PI/2,long:102,wide:18.6,eave:4.6,rise:3.1,shape:'arch',welds:true,roof:0xdfe0dc,bay:5.1,floor:.5,deck:0x837d73,sides:['glass','white','white','white'],doors:5})
 const front=new Face(b,56.9,0,9,-PI/2),T=paint('zinc',0xb9bec1),cloth=paint('canvas',0xf2f2ee),n=20;for(let i=0;i<n;i++){const u0=-51+i*5.1,u1=u0+5.1,y0=4.9,y1=3.75,o1=7.9;if(low){b.quad(cloth,front.at(u0,y1,o1),front.at(u1,y1,o1),front.at(u1,y0,-.1),front.at(u0,y0,-.1),front.way(0,0,1));b.quad(cloth,front.at(u1,y1-.05,o1),front.at(u0,y1-.05,o1),front.at(u0,y0-.05,-.1),front.at(u1,y0-.05,-.1),front.way(0,0,1));front.box(cloth,u0,u1,y1-.42,y1+.02,o1-.03,o1,'')}
  else{
   // One length of cloth from rafter to rafter: it lies a hand lower between them, two bands under it press through, and where it was welded it is double.
   const sag=.055+.05*lot(i,33),on=(u:number,v:number,lift=0)=>front.at(u0+(u1-u0)*u,y1+(y0-y1)*v-sag*sin(PI*u)**.8*sin(PI*min(1,.12+.88*v))**.6+lift,o1+(-.1-o1)*v),own=(q:number)=>paint('canvas',tone(0xdcdcd6,q*(.965+.05*lot(i,34))))
   membrane(b,own(1),(u,v)=>on(u,v),8,8,false,'v');membrane(b,own(.9),(u,v)=>on(1-u,v,-.02),8,8,false,'v')
   const w=.5+.14*(lot(i,35)-.5);membrane(b,own(.87),(u,v)=>on(w+(u-.5)*.018,v,.006),1,8,false,'v');for(const v0 of [.30,.64])for(const [h,q] of [[.05,.965],[.018,.92]] as const)membrane(b,own(q),(u,v)=>on(.02+.96*u,v0+(v-.5)*h,.005),8,1)
   b.bar(paint('zinc',0xa4abb0),front.at(u0,y1+.012,o1),front.at(u0,y0+.012,-.1),.085,.03,false)
   // The valance is cut in scallops and swings a little.
   const e=paint('canvas',0xc6c7c2);membrane(b,e,(u,v)=>front.at(u0+.05+(u1-u0-.1)*u,y1+.01-(.34+.06*abs(sin(PI*u*9)))*v,o1+.015+.03*v*sin(u*23+i*1.7)+.015*v*sin(u*61+i)),36,2,true)}
  if(!low||i%2===0){b.bar(T,front.at(u0,y1-.12,o1-.05),front.at(u0,y0-.12,0),.09,.16,false);front.box(T,u0-.06,u0+.06,0,y1-.05,o1-.28,o1-.14,'b')}}
 k.shades.push((X,Y,Z,ny)=>{const o=56.9-X;if(o<0||o>7.86||abs(Z-9)>51||Y>4.95-.146*o-(ny>.02?.1:0))return;return min(.85,.16+.6*Math.exp(-(7.9-o)/3.4))})
 // Under it the seats of the patrons rise in four steps, and behind them stand the tables.
 bleacher(k,{x:48.7,z:9,yaw:-PI/2,long:100,rows:4,first:.36,up:.27,back:.95,blocks:8,aisle:1.5,pitch:.6,seat:()=>0x24272a,stair:0x5c5a56,rail:0x1b1d1f,full:.93});deck(k,new Face(b,52.5,0,9,-PI/2),{u0:-50,u1:50,o0:-4.4,o1:0,h:1.2,wall:0x4c4a46,floor:0x7b756b,rail:''});for(let i=0;i<(low?14:27);i++)dine(54.9,-39+i*(low?7:3.66),1.2,5,.7)
 railing(k,new Face(b,45.3,0,9,-PI/2),-50,50,.05,0);for(let i=0;i<(low?26:64);i++){const z=-40+i*(low?3.8:1.55)+lot(i,7);if(lot(i,9)<.72)k.person(45.9+.5*lot(i,8),.05,z,false,-PI/2)}
 // On Saturday night (photograph on the page of the clubs) small warm lamps hang on a wire before the glass under that roof, and a glass with a candle stands on every table.
 if(night&&!low){for(let i=0;i<n;i++)for(let j=0;j<8;j++){const t=(j+.5)/8,p=front.at(-51+(i+t)*5.1,3.40-.22*4*t*(1-t)*(.7+.5*lot(i,41)),.24);lamp(s.root,p[0],p[1],p[2],.055,.075,.055)}
  for(const [x,y,z] of tables)if(x>50)for(let j=0;j<2;j++)lamp(s.root,x+.34*(lot(x,z,j)-.5),y+.82,z+.34*(lot(z,x,j)-.5),.045,.05,.045)}
 // ---- the far end: the public ----
 bleacher(k,{x:-3,z:-57.2,yaw:0,long:68,rows:4,first:.5,up:.32,back:.78,blocks:5,aisle:1.4,seat:navy,stair:0xe6e4dc,rail:0x202325,front:0xdad5c6})
 pavilion(k,{x:7.8,z:-66.4,yaw:0,long:35.8,wide:11.6,bay:5.11,eave:3.8,rise:3.5,floor:1.5,deck:0x8b8479,sides:['rail','white','open','white'],welds:true,roof:0xdfe0dc});pavilion(k,{x:8,z:-77.6,yaw:0,long:36.2,wide:10.6,bay:5.17,eave:3.8,rise:3.3,floor:1.5,deck:0x8b8479,sides:['open','white','window','white'],welds:true,roof:0xdfe0dc})
 for(let i=0;i<8;i++)for(let j=0;j<3;j++)dine(-7.6+i*4.45,-62.6-j*3.3,1.5,6,.8)
 pavilion(k,{x:-18.4,z:-66.2,yaw:0,long:12.6,wide:10.6,bay:4.2,eave:3.2,rise:2.7,floor:1.2,sides:['room','window','white','window'],welds:true,roof:0xdfe0dc});peaks(k,{x:-31.8,z:-63.6,yaw:0,long:10,wide:5.4,eave:2.6,rise:.7,n:2,guys:false,steep:1.1});peaks(k,{x:-37.6,z:-48.6,yaw:PI/4,long:5.2,wide:3.2,eave:2.4,rise:.6,n:1,guys:false,steep:1.1});yield
 // The corner to the right: a hall across it, and the house with the brown tiles behind.
 pavilion(k,{x:51.6,z:-51,yaw:-PI/4,long:25,wide:11.4,eave:3.5,rise:3.1,floor:.6,sides:['room','white','white','white'],welds:true,roof:0xdfe0dc});house(k,{x:66.5,z:-56.5,yaw:-PI/4,w:22,d:14,h:4.6,rise:3.4,roof:0x7a4a36,wall:0xe2d3b4,tile:true,doors:[-5,3]})
 pavilion(k,{x:52,z:66.4,yaw:-PI*.75,long:18,wide:10,eave:3.4,rise:2.7,floor:.5,sides:['rail','white','white','white'],welds:true,roof:0xdfe0dc});house(k,{x:66,z:80.6,yaw:PI,w:17,d:14,h:4.3,rise:3.2,roof:0x6d4836,wall:0xddcdac,tile:true,doors:[-4,2]})
 // ---- the gate end ----
 board(k);terraces(k,g,salon,seats,night);bandstand(k,night);poles(k,night);schooling(k);for(const [x,z,n] of [[-2.9,106,4],[-2.2,110.4,4],[.6,107.4,5],[1.6,111,4],[4.8,106.1,4],[5.6,110.2,5]] as const)dine(x,z,.42,n,.72);
 for(const [x,z,a] of [[8.9,107.4,PI/2],[8.7,108.5,1.9],[11.05,108.4,-PI/2],[-3.6,104.1,PI],[-2.8,104.0,PI-.3],[1.1,104.1,PI+.2],[7.4,104.0,PI],[8.1,104.1,PI-.5]] as const)k.person(x,.42,z,false,a,'loge');
 // Trainers by their fences, grooms at the rail, and those who have ridden and go back to the stables.
 for(const [x,z,a] of [[-4.0,90.7,-2.4],[-3.3,91.3,-2.0],[10.4,93.2,1.2],[-9.4,97.2,.5],[1.8,86.0,.7],[9.4,88.7,-1.2],[-11.8,88.4,1.7],[-13.1,89.6,1.5],[-13.2,90.3,1.8],[15.4,86.6,-1.9],[17.4,97.4,-1.5],[17.3,98.2,-1.8],[13.4,103.0,2.8],[14.2,103.3,-2.6],[-6.8,103.4,2.2],[20.6,95.4,.4]] as const)k.person(x,.01,z,false,a);way(k,0xc8baa4);house(k,{x:34,z:96.5,yaw:PI,w:8,d:20,h:3.6,rise:2.2,roof:0x84898a,wall:0xd6ccb6,front:'open'});pavilion(k,{x:27,z:84,yaw:PI,long:19,wide:7,eave:2.9,rise:2,sides:['open','white','white','white'],welds:true,roof:0xdfe0dc});pavilion(k,{x:-39.4,z:90,yaw:PI,long:13,wide:14,eave:3.2,rise:2.8,sides:['window','white','white','white'],welds:true,roof:0xdfe0dc});pavilion(k,{x:-22.4,z:89.4,yaw:PI,long:16,wide:7,eave:2.8,rise:1.9,sides:['open','white','white','white'],welds:true,roof:0xdfe0dc});yield
 // ---- screens on their towers ----
 const wall=(x:number,z:number,yaw:number,w:number,h:number,y:number,sign:boolean)=>{
  const q=new Face(b,x,0,z,yaw),K=paint('steel',0x1c1e20),Z=paint('zinc',0x9ca2a4);q.box(K,-w/2-.12,w/2+.12,y-h/2-.12,y+h/2+.12,-.62,-.12,'');if(sign){q.box(paint('fibre',0x0d6348),-w/2-.12,w/2+.12,y-h/2-1.9,y-h/2-.2,-.4,-.1,'');k.print.quad(q.at(-w*.32,y-h/2-1.55,-.09),q.at(w*.32,y-h/2-1.55,-.09),q.at(w*.32,y-h/2-.55,-.09),q.at(-w*.32,y-h/2-.55,-.09),k.print.face('screen',512,100,(c,W,H_)=>{c.fillStyle='#0d6348';c.fillRect(0,0,W,H_);c.fillStyle='#f2f4ef';c.textAlign='center';c.textBaseline='middle';c.font='600 56px "Archivo Variable",Archivo,sans-serif';c.fillText('Winter Circuit',W/2,H_*.54)}))}
  for(const u of [-w/2+.4,w/2-.4]){for(const [a,c] of [[-.7,-.7],[.0,-.7],[-.7,-1.4],[.0,-1.4]] as const)b.pipe(Z,[q.at(u+a*Math.sign(u)*.8,0,c),q.at(u+a*Math.sign(u)*.8,y+h/2+.5,c)],.03,low?4:6);for(let v=.2,i=0;v<y+h/2;v+=low?1.6:.8,i++)b.pipe(Z,[q.at(u-(i%2?0:.56)*Math.sign(u),v,-.7),q.at(u-(i%2?.56:0)*Math.sign(u),v+(low?1.6:.8),-.7)],.014,4)}
  q.box(paint('concrete',0x9b978d),-w/2-.3,w/2+.3,0,.6,-2.2,-1.2,'b');return {x:q.at(0,y,.0)[0],y,z:q.at(0,y,0)[2],yaw,w,h}
 }
 const screens=[wall(-51,-56.6,PI/4,9.9,7.2,6.7,true),wall(36.8,-57.6,-.12,4,2.25,5.4,false)]
 // ---- in the ring, the two gazebos ----
 gazebo(k,.7,-13,.2);gazebo(k,.7,25,.55)
 for(const [i,h] of heapsOf(s.c).entries())if(h.what==='pineapples')for(const [j,[x,z,tall]] of pines.entries()){const S=Math.sin(h.turn),C=Math.cos(h.turn);pineapple(k,h.x+x*C+z*S,h.z-x*S+z*C,tall,i*7+j*.37)}
 // ---- what grows along the edge ----
 // Clusia before the wall of the terraces, clipped at the height of a man's chest, and in front of it whatever flowers this week.
 // Its leaf is thick and yellowish and stands in the open sun: twice as light as the citrus it is cut from.
 const clusia=[[2.1,1.85,.62],[1.8,1.75,.55],[2.3,1.9,.80]].map(c=>new Color(...c as [number,number,number]));
 for(const [x0,x1] of [[lane.x-12.4,lane.x-3],[lane.x+3,lane.x+12.4]] as const){
  // Pieces as long as a man, planted in different years: none is quite as high as the next.
  for(let x=x0,i=0;x<x1-.4;i++){const w=min(x1-x,1.7+1.3*lot(i,x0,5));g.put(hedge(w+.14,1.36+.34*lot(i,x0,6),'plain','citrus',clusia[i%3]),x+w/2,61.75+.12*lot(i,8),PI);x+=w}
  for(let x=x0+.6,i=0;x<x1-2;i++){const w=2.6+3.4*lot(i,x0),near=abs(x-lane.x)<6.5;g.row([x,60.95],[min(x+w,x1-.4),60.95],i%3!==1&&!near?{leaf:'fern',h:.86,wide:.4,thick:3.4,cards:8,tint:0xd3e8b4}:{leaf:'citrus',h:.92,wide:.35,thick:4,tint:0xb4d192,flower:'hydrangeas',dye:i%4===2||near?[0xf1f2ee,0xe6ecdf]:[0xa9b9ea,0x94aeea,0xbfc6ee],every:near?1:2});x+=w+(near?.2:.5+1.6*lot(i,3))}
 }
 // Behind the rails of the schooling ring stands a clipped wall of ficus, higher than a man, with a gap where one goes to the stables.
 for(let z=school.z0+.6,i=0;z<school.z1-1.5;i++){const w=2+1.5*lot(i,41);if(i!==3)g.put(hedge(w+.12,1.95+.22*lot(i,42),'plain','citrus',clusia[(i+1)%3]),school.x0-.95+.1*lot(i,43),z+w/2,PI/2);z+=w}
 for(let x=-12.2,i=0;x<-6.4;i++){const w=1.8+1.2*lot(i,45);g.put(hedge(w+.12,1.7+.3*lot(i,46),'plain','citrus',clusia[i%3]),x+w/2,102.7+.1*lot(i,47),PI);x+=w}
 for(const [x0,x1] of [[-4.6,2],[4.8,11.4]] as const)g.row([x0,102.75],[x1,102.75],{leaf:'croton',h:.74,wide:.42,thick:3});
 for(let z=-46;z<36;z+=6.6)if(abs((z+4.5)%16.6)>1.5)g.row([-49.9,z],[-49.9,z+4.6],{leaf:'croton',h:.6,wide:.35,thick:2.4})
 const boxed=roomFor(s.c,cubes,2);for(const [x,z] of boxed)box_(k,x,z)
 // At night strings of small warm lamps go round three stems beyond the club, and out along the leaves of the nearest.
 if(night&&!low)for(const [n,[x,z,h]] of royals.filter(q=>q[0]>-62&&q[0]<-47).entries()){
  for(let i=0,y=.4;y<h*.62;i++,y+=.052+.02*lot(i,n)){const a=i*.86+n;lamp(s.root,x+.30*Math.cos(a),y,z+.30*Math.sin(a),.06,.06,.06)}
  if(!n)for(let j=0;j<13;j++)for(let i=2;i<15;i++){const t=i/14,a=j*.4833+.3*lot(j,3),R=(2.1+.9*lot(j,4))*t;lamp(s.root,x+R*Math.cos(a),h+.4+1.5*Math.sin(1.95*t)-.5*t*t*lot(j,5),z+R*Math.sin(a),.07,.07,.07)}
 }
 const wind=palms(s,[...royals.map(([x,z,h])=>({kind:'royal' as const,x,z,h,dark:.42})),...sabals.map(([x,z,h])=>({kind:'sabal' as const,x,z,h,dark:.36})),...corners.map(([x,z,h])=>({kind:'sabal' as const,x,z,h,dark:.12,lean:[.5*(lot(x,3)-.5),.5*(lot(z,3)-.5)] as const})),...dates.map(([x,z,h],i)=>({kind:i<2?'pruned' as const:'date' as const,x,z,h,dark:i<2?.2:0,size:i<2?1.12-.10*i:1.08+.2*lot(i,5)})),...cocos.map(([x,z,h],i)=>({kind:'coconut' as const,x,z,h,dark:.48,size:i<4?.62+.08*lot(i,8):.80+.12*lot(i,8),lean:[.9*(lot(i,x)-.5),.9*(lot(z,i)-.5)] as const})),...boxed.map(([x,z,h],i)=>({kind:'groomed' as const,x,z,h:h+1.1,y:.6,size:.92+.14*lot(i,6),/* No leaf shades another under lamps from eight sides. */dark:night?.52:0,tint:night?[.62,.86,.42] as const:undefined}))]);yield
 // Nations fly along the hall and on both sides of the gate.
 const teams=['USA','CAN','MEX','IRL','GBR','BRA','GER','FRA','SUI','BEL','NED','SWE','ITA','ESP','COL','AUS'].filter((_,i)=>i!==2&&i!==14),flags=standards(k,[...Array.from({length:15},(_,i)=>({x:49.6,z:-38.4+i*6.72,h:7.4,team:teams[i%teams.length],wide:1.75})),...[-33,-24.4,-15.2,-7.6,18.6,26.8,35.2].map((x,i)=>({x,z:x<-7||x>18?61.36:60.8,h:8.2+.3*lot(i,31),team:teams[(i*3+1)%teams.length],wide:1.6}))])
 tower(k,{x:-45,z:-40.6,yaw:PI/2,w:2.2,d:2.2,decks:[2.6],roof:0xefefe9,skirt:0x1d2b4d,crew:[[.3,.2,0],[-.6,-.4,.5]]})
 // The crew round the ring. The camera on its arm swings over the corner before the clubs, a second one stands on the lawn, and whoever puts
 // up rails sits on a barrow at the boards until one falls.
 const kit:Put[]=[],e=edge(f),by=(x:number,z:number,d:number,turn=0)=>e.at(at(x,z),d,turn);crane(k,kit,...by(-37.6,-45,1.3,-.4),6,{long:7.4,lift:.38,y:0});tv(k,kit,...by(39.6,-20,-1.5,.2),3,{kind:'camera',shade:true});tv(k,kit,...by(-39.3,30,-1.6,-.2),7,{kind:'camera',alone:true});crewCorner(k,kit,...by(-39.3,2,-1.5,.1),5,{people:4,poles:[0xf4f4f1,0x0f6a4d],barrow:true});crewCorner(k,kit,...by(38.9,-37,-1.6,-.3),9,{people:3,barrow:false});press(k,kit,...by(37.6,57,-1.2,.2),4,3);press(k,kit,...by(-34.6,-49.4,-1.1,-.1),3,8);steward(k,kit,...by(13.2,60,1.1,.3),4,{shade:0x0f6a4d})
 for(const [x,z] of [[-39.3,18],[-39.3,-14],[40,4],[40.4,34],[8,-50.2],[-24,60]] as const)mike(k,...by(x,z,-.5));for(const [x,z] of [[40.2,16],[-39.3,-36],[-6,60]] as const)remote(k,...by(x,z,.14),1.0,x);for(const [x,z,yaw] of [[-37.6,63.4,2.4],[37.9,-46.6,-.8],[.4,62.2,PI]] as const)speaker(k,kit,x,z,yaw);cable(k,[[-41.4,-46],[-41.6,-30],[-41.3,-6]],{seed:6});tap(kit,40.9,45,-1.3);kit.push({kind:'golf',x:-8.6,z:105.6,yaw:1.9},{kind:'golf',x:-11.2,z:106.2,yaw:2.1},{kind:'golf',x:15.6,z:105.4,yaw:-2.6},{kind:'quad',x:21.4,z:98.4,yaw:.4},{kind:'barrow',x:-13.6,z:99.4,yaw:.9},{kind:'broom',x:-12.62,z:98.6,yaw:0,lean:[.16,0]},{kind:'can',x:1.9,z:84.4,yaw:.3},{kind:'crate',x:1.5,z:83.7,yaw:.5},{kind:'cooler',x:9.2,z:84.0,yaw:-.3},{kind:'director',x:9.9,z:84.8,yaw:2.4},{kind:'director',x:10.8,z:84.6,yaw:2.8},{kind:'cone',x:17.2,z:101.6,yaw:1},{kind:'cone',x:12.2,z:102.2,yaw:2},{kind:'trunk',x:-13.9,z:86.4,yaw:1.6},{kind:'trunk',x:-13.8,z:87.8,yaw:1.5});tap(kit,-13.4,101.0,1.2);gear(s,kit);salon.end();const inside=(x:number,z:number,d:number,r:number,h:number)=>{const [a,c]=by(x,z,d);return {x:a,z:c,r,h}}
 // The clubs dine in violet light: the lining of their roofs is lit from below, and through the front one sees little more than that.
 end('Wellington',true,[.80,.62,1.25],[H,14,4.05]);g.end();setTables(s,k,s.floor,tables,{petals:[0xf4f2ea,0xf0ece0,0xd8dfae]});stamp(s,'Chairs',low?plainChairs:chairs,seats,{open:k.under})
 // Two masts stand behind the hall, and its roof keeps their light from the walk and from half of the lawn.
 if(night)s.sc.add(roofShade())
 masts(s.sc,floods.wellington.list.map(({x,z,h,aim,kelvin})=>({x,z,h,aim,white:kelvin,uneven:.5,foot:.74,neck:.34,colour:0xb0a794,ladder:false,lamps:{cols:6,rows:3,gap:[.90,.92],size:.66}})),{lit:night,low})
 const air=aloft(s,'wellington')
 return {screens,step:q=>{flags(q[0]);wind(q[0]);air(q[0])},things:[inside(39.6,-20,-1.5,1,2),inside(-39.3,30,-1.6,.9,1.8),inside(-39.3,2,-1.6,2.8,1.6),inside(38.9,-37,-1.7,2.4,1.6),inside(37.6,57,-1.2,1.8,1.7),inside(-34.6,-49.4,-1.1,1.4,1.7),{x:.7,z:-13,r:3.6,h:4},{x:.7,z:25,r:3.6,h:4},...boxed.map(([x,z])=>({x,z,r:1.7,h:3}))]}
}}
