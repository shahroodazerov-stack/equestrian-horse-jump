// What the big tour carries from town to town in its containers and sets up in three days: the printed cloth, a white tent
// of a hundred metres along one side, a house of two decks beside the gate, the navy arch, benches of aluminium planks.
// New York and Miami Beach are built of it. Every measure is of those two rings, taken from photographs and the course plan.
import {Face} from '../joinery'
import type {P3} from '../body'
import {clear,type Print} from '../parts'
import {boardsAt,letter,paintBoard,type Sponsor} from '../sponsors'
import {paint} from '../surfaces'
import {bleacher,deck,tower} from './bleacher'
import {hung as creased,used} from './boards'
import {chairsOf,plainOf,shell} from './furniture'
import {boarded} from './boarded'
import {laced,printed} from './laced'
import {setTables} from './laid-table'
import {lot,type garden} from './garden'
import {parasol as shade} from './marquee'
import {alloy,pavilion} from './pavilion'
import {practice as school} from './practice'
import {room} from './salon'
import type {Stage} from './stage'
import {stamp,type At,type Works} from './works'

const {PI,abs,ceil,floor,max,min,round,sin,cos}=Math
export const navy=0x1b2c55,red=0xb3202c
const navy_='#1b2c55',red_='#b3202c'
export const cloth=(i:number)=>[navy,0xf0f0ec,navy,red,navy,0xf0f0ec,red][i%7]
// What the tables wear and what is hired to sit on, and how close they stand: on photographs of Miami brown linen down to the floor and chairs of
// white plastic, a hand's breadth between one party and the next; in Mexico slats of red-brown wood. `full`: how many of the chairs are taken, from the rail to the back.
const hired:Record<number,{cloth?:number,petals?:readonly number[],shell?:number,wood?:number,pad?:number,gap?:number,full?:readonly number[]}>={20:{cloth:0x8f7f6c,petals:[0xf4f1e8,0xe8e4d2,0xc9d39a],shell:0xeceeee,gap:3.1,full:[.97,.92,.82]},21:{petals:[0xf3eef0,0xd9a9b8,0xb98bb0,0xf4f1e8],gap:3.3,full:[.95,.88,.76]},22:{cloth:0xdcd5c6,petals:[0xc2255c,0xe0702a,0xe8b53a,0xb0243c],wood:0x7d4e36,pad:0x4a3c33},23:{petals:[0xd9542b,0xe58a3a,0xf0d9a8,0xc23a3a]}}
export type Tour=ReturnType<typeof tour>
export function tour(s:Stage,k:Works,site:number,town:string,ground:string,g:ReturnType<typeof garden>){
 const {b,low}=k,A=alloy(),tag='tour'+site,houses=boardsAt(site),tables:At[]=[],seats:At[]=[],inside=room(s,k,g)
 // The sand of the ring as it dries on a board.
 const flown=({21:'198,193,182',22:'146,134,100',23:'190,152,112'} as Record<number,string>)[site]
 // The name of the town in white on navy, and the houses that pay for the show in between.
 const names=(i:number,wide=512,high=128,worn=0)=>{const q=i%7,c=[navy_,'#f3f3ef',red_][[0,1,0,2,0,1,2][q]];return k.print.face(tag+q+wide+(worn?'w'+worn:''),wide,high,(d,w,h)=>{d.fillStyle=c;d.fillRect(0,0,w,h);if(q===0||q===4){d.fillStyle='#f4f5f3';d.textAlign='center';d.textBaseline='middle';d.font=`700 ${round(h*.40)}px "Archivo Variable",Archivo,sans-serif`;d.fillText(q?ground:town,w/2,h*.53,w*.9)}
  else{const m={...houses[(q*2+1)%houses.length],paper:c,ink:c==='#f3f3ef'?navy_:'#f4f5f3'};if(q===2)letter(Object.assign(d,{fillStyle:c}),m,w,h,.5);else paintBoard(d,m,w,h)}if(worn)used(d,w,h,site*31+worn,flown)})}
 type Pic=ReturnType<Print['face']>
 const show=(f:Face,u0:number,u1:number,v0:number,v1:number,o:number,p:Pic)=>k.print.quad(f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,v1,o),f.at(u0,v1,o),p)
 // One house in one colour, for the boards that carry a single name all along a side.
 // `worn`: which of a few states it is in after three days at a rail, 0 fresh from the printer, for what hangs out of reach.
 const plain=(n:number,paper:string,ink:string,wide=768,high=128,worn=0)=>k.print.face(tag+'plain'+n+paper+wide+(worn?'w'+worn:''),wide,high,(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);letter(c,{...houses[n],paper,ink},w,h,.5);if(worn)used(c,w,h,site*17+worn,flown)})
 // A name in two lines, the way it is set where the cloth is narrow.
 const stack=(c:CanvasRenderingContext2D,m:Sponsor,x:number,y:number,w:number,size:number,ink:string)=>{
  const t=m.name.split(' '),n=t.length>2&&t[0].length<t[t.length-1].length?2:1,lines=t.length>1?[t.slice(0,n).join(' '),t.slice(n).join(' ')]:t,font=(q:number)=>{c.font=`${[700,600,800,600][m.face??0]} ${round(q)}px ${['"Archivo Variable",Archivo','Besley','"Barlow Condensed"','Saira'][m.face??0]},sans-serif`}
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';font(100);const q=Math.min(size,100*w/Math.max(...lines.map(l=>c.measureText(l).width)));font(q);lines.forEach((l,i)=>c.fillText(l,x,y+(i-(lines.length-1)/2)*q*1.08))}
 // The leg of an arch, one print from the foot to the beam with three names one over the other.
 const stripes=(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,n:number)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let i=0;i<n;i++){const u=x+w*(i/n)*1.25-h*.3,t=w/n*.62*(1-.55*i/n);c.fillStyle=['#4a52b4','#4048a6','#363f90','#2c3674'][Math.min(3,Math.floor(4*i/n))];c.beginPath();c.moveTo(u,y+h);c.lineTo(u+h*.62,y);c.lineTo(u+h*.62+t,y);c.lineTo(u+t,y+h);c.fill()}c.restore()}
 const column=(list:readonly number[],bold=false)=>k.print.face(tag+'column',220,820,(c,w,h)=>{c.fillStyle=navy_;c.fillRect(0,0,w,h);if(bold){stripes(c,0,0,w,h*.10,7);stripes(c,0,h*.78,w,h*.22,6)}for(const [i,n] of list.entries()){stack(c,houses[n],w/2,h*(.14+.20*i),w*.70,h*.052,'#e4e8ee')}})
 // The cloths behind the benches go up in the order in which they lie on the truck, all round the ring.
 let hung=site
 // A table with a cloth, and who sits at it.
 const dine=(x:number,z:number,y:number,n=6,full=.8)=>{const turn=lot(x,z)*6;tables.push([x,y,z,turn,1]);for(let i=0;i<n;i++){const a=turn+i*2*PI/n+.12*(lot(i,x)-.5),r=1.02+.1*lot(i,z);seats.push([x+r*sin(a),y,z+r*cos(a),a+PI,1]);if(lot(x+i,z,2)<full&&(!low||i%2))k.person(x+r*sin(a),y,z+r*cos(a),true,a+PI,'loge')}if(lot(x,z,7)<.55)inside.bucket(x+.42*sin(turn+.9),y+.745,z+.42*cos(turn+.9))}
 return {names,show,plain,dine,
  // Plants along a railing, tables and chairs are set down at the end, all at once.
  inside,end(){inside.end();const q=hired[site]??{};setTables(s,k,s.floor,tables,q);stamp(s,'Chairs',q.shell?shell(q.shell):(s.low?plainOf:chairsOf)(q.wood,q.pad),seats,{open:k.under,cell:70})},
  // Benches of planks with printed cloth behind the last row; `net` puts a light net on frames over them. Looks to +x with side -1.
  stand(o:{side:1|-1,at:number,z:number,long:number,rows?:number,first?:number,up?:number,net?:boolean,rail?:boolean,bare?:boolean,yaw?:number,full?:number,seat?:(u:number,row:number)=>number,free?:readonly (readonly [number,number,number])[]}){
   const rows=o.rows??8,first=o.first??.42,up=o.up??.3,back=.78,yaw=o.yaw??-o.side*PI/2,x=o.yaw===undefined?o.side*o.at:o.at;bleacher(k,{x,z:o.z,yaw,long:o.long,rows,first,up,back,blocks:2,aisle:1.2,full:o.full??.93,rail:0xa7adb0,free:o.free??[],frontRail:o.rail??first>.8,...(o.seat?{seat:o.seat}:{})})
   const q=new Face(b,x,0,o.z,yaw),top=first+up*(rows-1),deep=-rows*back,L=o.long/2,n=round(o.long/3.95),net=paint('canvas',0x6d7072)
   // Some blocks have nothing behind them but the railing of the hire firm, and one sees the sky through its bars.
   if(o.bare){const m=round(o.long/(low?.42:.14));for(let i=0;i<=m;i++){const u=-L+.04+(o.long-.08)*i/m,main=i%round(m/n/2)===0;q.box(A,u-(main?.024:.008),u+(main?.024:.008),main?0:top+.10,top+1.18,deep-.09,deep-(main?.042:.074),'b')}for(const v of [.12,1.18])b.pipe(A,[q.at(-L,top+v,deep-.08),q.at(L,top+v,deep-.08)],.022,low?4:6);return}
   for(let i=0;i<n;i++){const u0=-L+i*o.long/n,u1=u0+o.long/n,j=[5,0,3,1,2,4,6][(hung++)%7];q.box(paint('canvas',cloth(j)),u0+.02,u1-.02,top+.62,top+2.12,deep-.06,deep-.03,'');show(q,u0+.02,u1-.02,top+.62,top+2.12,deep-.02,names(j))}
   if(o.net===false){for(let i=0;i<=n;i++)b.pipe(A,[q.at(-L+.05+(o.long-.1)*i/n,0,deep-.12),q.at(-L+.05+(o.long-.1)*i/n,top+1.5,deep-.12)],.03,low?4:6);return}
   for(let i=0;i<=n;i++){const u=-L+.05+(o.long-.1)*i/n;b.pipe(A,[q.at(u,0,deep-.12),q.at(u,top+2.7,deep-.12)],.04,low?4:6);b.pipe(A,[q.at(u,top+2.7,deep-.12),q.at(u,top+2.25,deep+3.9)],.035,low?4:6);b.pipe(A,[q.at(u,top+1.5,deep-.12),q.at(u,top+2.48,deep+1.9)],.022,4);if(i<n)for(const [e,v] of [[deep-.12,2.72],[deep+3.9,2.27]] as const)b.pipe(A,[q.at(u,top+v,e),q.at(u+o.long/n,top+v,e)],.03,4)
    if(i<n){const m=low?1:4,Y=(t:number,e:number)=>top+2.72-.45*t-(.16*sin(PI*e)*sin(PI*t));for(let j=0;j<m;j++)for(let e=0;e<m;e++){const V=(t:number,d:number)=>q.at(u+d*o.long/n,Y(t,d),deep-.12+4.02*t);b.leaf(net,V((j+1)/m,e/m),V((j+1)/m,(e+1)/m),V(j/m,(e+1)/m),V(j/m,e/m),[0,1,0])}}}
   if(o.yaw===undefined)k.shades.push((X,y,Z)=>{const d=X*o.side-o.at;return d>-deep-4.2&&d<-deep+.3&&abs(Z-o.z)<L&&y>top-1&&y<top+2.2?.85:undefined})
  },
  // The long tent. The guests sit two steps over the sand and look at it from the shade, over a board and a row of green.
  tent(o:{side:1|-1,front:number,wide:number,long:number,mid:number,eave?:number,rise?:number,floor?:number,closed:readonly [number,number],text?:string,signs?:readonly (readonly [number,number])[],bars?:readonly (readonly [number,number])[],aisle?:number,dressed?:boolean}){
   const S=o.side,T=o.front,L=o.long,mid=o.mid,y=o.floor??.62,E=o.eave??4.15,yaw=-S*PI/2,X=(d:number)=>S*(T+d)
   pavilion(k,{x:X(o.wide/2),z:mid,yaw,long:L,wide:o.wide,eave:E,rise:o.rise??1.45,shape:'arch',welds:true,roof:site===20?0xd0d1ce:0xe4e4e0,floor:y,deck:site===21?0xa6967d:0x7a6a55,skirt:navy,clear:site===21?.6:undefined,sides:['open','white','white','white']})
   // The ends of the front that are closed: that is where the kitchens are. u runs along z on the right, against it on the left.
   const F=new Face(b,S*T,0,mid,yaw),[c0,c1]=o.closed,u0=-L/2+c0,u1=L/2-c1,v0=y+E-1.04,v1=y+E-.08
   if(o.text){/* Boards, not cloth: the sun over the roof shone through its upper edge in steps. It stands before the edge of the roof. Slate grey as on the photographs of 2019: on lighter boards the evening sun ate the white letters. */const J=2.44,n=max(1,ceil((u1-u0)/J-.08));boarded(F,'fibre',0x647389,u0,u1,v0,v1,{low,out:.165,wide:J,high:2,even:.03,cap:0x9aa6b0});const w=(v1-v0-.08)*42.7/2;show(F,-w,w,v0+.04,v1-.04,.175,k.print.face(tag+'fascia',2048,48,(c,W,h)=>{for(let i=0;i<n;i++){const at=(k:number)=>((u0+J*k-(n*J-(u1-u0))/2)+w)/(2*w)*W,l=round(98+5*(lot(i,17,site)-.5));c.fillStyle=`rgb(${l},${l+16},${l+39})`;c.fillRect(at(i),0,at(i+1)-at(i)+1,h);c.fillStyle='rgba(52,64,78,.55)';c.fillRect(at(i)-.6,0,1.2,h)}c.fillStyle='#fbfcfc';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${round(h*.62)}px "Archivo Variable",Archivo,sans-serif`;c.letterSpacing='6px';c.fillText(o.text!,W/2,h*.54)}))}
   for(const [u,i] of o.signs??[])show(F,u,u+4.4,v0+.04,v1-.04,.175,names(i))
   for(const [a,c] of [[-L/2+.1,u0],[u1,L/2-.1]] as const)if(c-a>.3)F.sheet(paint('canvas',0xf1f1ec),a,y,c,y+E-.05,.01,'v')
   // The back of the room is hung with dark cloth, and the bar stands before it.
   const B=new Face(b,X(o.wide-.4),y,mid,yaw);for(let u=u0;u<u1-.5;u+=9.6)inside.drape(B,u,Math.min(u1,u+9.6),E-.35,.03,round(u)%3?0x4a4f59:0x5a606c,lot(u,3)<.62?1+round(lot(u,4)):0)
   for(const [a,c] of o.bars??[])inside.bar(B,a,c,.25,{staff:3,guests:5});for(let u=u0+4,i=0;u<u1-3;u+=7.6,i++){const p=B.at(u+1.4*lot(i,71),0,.75+.5*lot(i,72));if(!(o.bars??[]).some(([a,c])=>u+1.4>a-1&&u<c+1))inside.leafy(p[0],y,p[2],.86+.35*lot(i,73));if(i%3===1)inside.tv(B,u+3.1,1.95,1.2,1.5)}
   // Lamps and loudspeakers hang on every second post of the front.
   for(let i=1,n=round(L/5);i<n;i++){const u=-L/2+i*L/n;if(u<u0||u>u1)continue;if(i%2){if(!o.dressed)inside.lights(F,u,E-.55,-.42,i%4===1?2:1)}else if(i%4===0)F.box(paint('sheet',0xf0f0ec),u+.12,u+.40,E-1.45,E-.85,-.36,-.12,'')}
   // At the sea the posts wear white sleeves, under the eave runs a truss with moving lamps in fives and sixes that look down on the
   // sand, and over the tables hang shades of three tiers of fringe.
   if(o.dressed){
    const n=round(L/5),w=L/n,W=paint('canvas',0xf1efe8),e=y+E-.20,heads:At[]=[],shades:At[]=[]
    for(let i=0;i<=n;i++){const u=-L/2+i*w;if(u>u0-.1&&u<u1+.1)F.box(W,u-.10,u+.10,y,y+E-.14,-.24,.03,'b')}
    for(const [v,d] of [[e,.20],[e,.49],[e-.26,.345]] as const)b.pipe(A,[F.at(u0,v,d),F.at(u1,v,d)],.024,low?3:5)
    if(!low)for(let u=u0,i=0;u<u1-.42;u+=.42,i++)b.pipe(A,[F.at(u,i%2?e:e-.26,i%2?.20:.345),F.at(u+.42,i%2?e-.26:e,i%2?.345:.49)],.011,3)
    for(let i=0;i<n;i++){
     const u=-L/2+(i+.5)*w;if(u<u0+1||u>u1-1)continue;const m=lot(i,91)<.3?6:5;for(let j=0;j<m;j++)heads.push([...F.at(u+(j-(m-1)/2)*.37+.05*(lot(i,j,92)-.5),e-.28,.345),yaw+.35*(lot(i,93)-.5)+.12*(lot(i,j,94)-.5)])
     if(i%2===0)shades.push([...F.at(u+.8*(lot(i,95)-.5),y+E+.22,-3.1-.4*lot(i,96)),6*lot(i,97)]);else if(o.wide>12)shades.push([...F.at(u,y+E+.62,-7.6),6*lot(i,97)])
    }
    stamp(s,'Moving lamps',q=>{const D=paint('steel',0x141518);q.slab(D,0,-.08,0,.29,.13,.25,'');if(low){q.slab(D,0,-.30,.04,.24,.28,.28,'');return}for(const u of [-.165,.165])q.slab(D,u,-.24,0,.035,.24,.10,'');q.pipe(D,[[0,-.19,-.13],[0,-.36,.17]],.115,14,.135,true);q.pipe(paint('zinc',0x55595c),[[0,-.352,.155],[0,-.362,.174]],.138,14,.138,false);q.pipe(paint('glass',0x74828b),[[0,-.36,.17],[0,-.367,.183]],.115,14,.105,true)},heads,{cast:false,cell:900})
    stamp(s,'Shades of fringe',q=>{const c=paint('canvas',0xece4d2);q.pipe(paint('steel',0x3a3b3c),[[0,0,0],[0,1.25,0]],.008,3);for(const [t,[r,v0,v1]] of ([[.62,0,-.36],[.45,-.26,-.62],[.27,-.52,-.88]] as const).entries()){
      // Strings of cotton, each a little longer or shorter than its neighbour and lit in its own way, from a hoop with a braid.
      const n=low?7:[72,54,34][t];for(let i=0;i<n;i++){const a=2*PI*i/n,h=2*PI*(i+1)/n,m=(a+h)/2,p=(a:number,v:number,k=1):P3=>[r*k*sin(a),v,r*k*cos(a)],end=v1+.035*lot(i,t,71),g=low?1:.80+.24*lot(i,t,72);q.hue=[g,g,g*.985];q.leaf(c,p(a,v0),p(h,v0),p(m+(h-m)*.7,end,1.03+.03*lot(i,t,73)),p(m+(a-m)*.7,end+.012,1.03+.03*lot(i,t,74)),[sin(m),0,cos(m)])}
      q.hue=undefined;if(!low)for(let i=0;i<24;i++){const a=2*PI*i/24,h=2*PI*(i+1)/24,p=(a:number,v:number):P3=>[(r+.006)*sin(a),v,(r+.006)*cos(a)];q.leaf(paint('canvas',0xcfc5af),p(a,v0-.035),p(h,v0-.035),p(h,v0+.008),p(a,v0+.008),[sin(a),0,cos(a)])}}},shades,{cast:false,open:k.under,cell:900})
   }
   for(let i=0;i<round((u1-u0)/13);i++)k.person(...F.at(u0+6+i*13+4*lot(i,81),y,-3.9-1.4*lot(i,82)),false,yaw+6*lot(i,83),'waiter')
   const {gap=3.9,full:busy=[.86,.66,.5]}=hired[site]??{};for(let i=0;;i++){const u=u0+6.6+i*(low?2:1)*gap+.5*lot(i,2);if(u>u1-3.4)break;const z=F.at(u,0)[2];dine(X(2.1+.3*lot(i,3)),z,y,6,busy[0]);if(!low||i%2)dine(X(5.3+.4*lot(i,4)),z+gap*.45,y,6,busy[1]);if(o.wide>14&&(!low||i%3===0))dine(X(8.9+.4*lot(i,6)),z+.4,y,6,busy[2])}
   // Somebody has always got up to see better: in twos and threes behind the leaves, and between the tables.
   for(let i=0;!low&&i<round((u1-u0-8)/2.6);i++)if(lot(floor(i/2),85)<.55){const p=F.at(u0+5+2.6*i+1.2*lot(i,86),y,-.62-.25*lot(i,87));k.person(...p,false,yaw+.9*(lot(i,88)-.5),'loge')}
   return {F,u0,u1,y}
  },
  // Two decks. `x0` is the end beside the gate, `x1` the one at the tent, `z` the front on the ring. Below, the third by the gate is
  // glazed and the rest a bar that is open to the ring; above, the far third is glazed against the wind from the water.
  house(o:{x0:number,x1:number,z:number,wide:number,glazed?:number,sheltered?:number,rise?:number,behind?:boolean}){
   const d=Math.sign(o.x1-o.x0),long=abs(o.x1-o.x0),Z=o.z+o.wide/2,gl=o.glazed??long*.4,sh=o.sheltered??long*.33,X=(t:number)=>o.x0+d*t,part=(a:number,c:number)=>({x:X((a+c)/2),z:Z,yaw:PI,long:c-a,wide:o.wide})
   // Seen from the ring its right end is the one with the lower x.
   const ends=<Q>(gate:Q,tent:Q):[Q,Q]=>d>0?[tent,gate]:[gate,tent],W=(front:'open'|'rail'|'glass',gate:'open'|'rail'|'glass'|'white',back:'white'|'window',tent:'open'|'rail'|'glass'|'white')=>{const [l,r]=ends(gate,tent);return [front,l,back,r] as const}
   pavilion(k,{...part(0,gl),bay:4.4,eave:3.02,rise:.05,sides:W('glass','glass','white','white'),doors:2});pavilion(k,{...part(gl,long),bay:4.95,eave:3.02,rise:.05,sides:W('open','white','white','white')})
   deck(k,new Face(b,X(long/2),0,Z,PI),{u0:-long/2-.05,u1:long/2+.05,o0:-o.wide/2-.06,o1:o.wide/2+.9,h:3.3,foot:3.0,wall:0xe9e9e4,wallAs:'canvas',floor:0x85817a})
   // Below, a bar runs along the back and whoever has no table stands before it; the wall behind is black cloth with pictures.
   const D0=new Face(b,X(long/2),0,o.z+o.wide-.35,PI),U0=new Face(b,X(long/2),3.32,o.z+o.wide-.35,PI),q=(t:number)=>d>0?long/2-t:t-long/2,span=(a:number,c:number):[number,number]=>[Math.min(q(a),q(c)),Math.max(q(a),q(c))]
   {const [a,c]=span(gl+.4,long-.3);inside.drape(D0,a,c,2.75,.02,0x4a4e57,3);inside.bar(D0,(a+c)/2-3.6,(a+c)/2+3.6,.25,{staff:3,guests:5});for(const e of [a+1,c-1.1]){const p=D0.at(e,0,1);inside.leafy(p[0],.0,p[2],.95)}inside.tv(D0,a+3.2,1.95,.9,1.4)}
   for(let i=0,n=Math.floor((long-gl-2)/(low?4.6:1.75));i<n;i++)k.person(X(gl+1.4+i*(low?4.6:1.75)+lot(i,7)),0,Z-1.6+2.2*lot(i,8),false,PI+.8*(lot(i,9)-.5),'loge')
   pavilion(k,{...part(0,long-sh),bay:4.4,eave:2.75,rise:o.rise??1.7,shape:'arch',welds:true,roof:site===20?0xd0d1ce:0xe4e4e0,ground:3.3,sides:W('rail','rail','white','open'),rail:0xf0f0ec});pavilion(k,{...part(long-sh,long),bay:5.5,eave:2.75,rise:o.rise??1.7,shape:'arch',welds:true,roof:site===20?0xd0d1ce:0xe4e4e0,ground:3.3,sides:W('glass','open','white','glass')})
   for(let i=0,n=Math.floor((long-3)/3.5)+1;i<n;i++){dine(X(2.6+i*3.5),Z-2.2+.6*lot(i,5),3.32,5,.8);if(!low||i%2)dine(X(4.1+i*3.5),Z+.9+.5*lot(i,15),3.32,5,.7)}
   {const [a,c]=span(.5,long-.5);inside.drape(U0,a,c,2.35,.02,0x555b67,4);inside.bar(U0,(a+c)/2-2.4,(a+c)/2+5,.2,{staff:3,guests:4});for(let i=0;i<5;i++){const p=U0.at(a+1.2+(c-a-2.4)*i/4,0,.9);if(abs(a+1.2+(c-a-2.4)*i/4-(a+c)/2-1.3)>4.6)inside.leafy(p[0],3.32,p[2],.8+.3*lot(i,5))}inside.tv(U0,a+4.2,1.85,1.1,1.4);inside.tv(U0,c-3.4,1.85,1.1,1.4)}
   // Nobody is meant to see it from behind, but every rider does, on the way in: hard walls of white sheet on both decks, a row of windows, the
   // door of the kitchen on two steps, and across the end beside the gate the name of the town on navy cloth.
   const K=new Face(b,X(long/2),0,o.z+o.wide+.09,0),E=new Face(b,X(-.09),0,Z,d>0?-PI/2:PI/2),L=long/2,Q=o.wide/2,sheet={low,wide:1.12,cap:0xb4babc,foot:0x6d6a63,strip:0xc3c8ca},frame=paint('steel',0x7f8689)
   boarded(K,'fibre',0xe3e4df,-L+.12,L-.12,.05,2.9,{...sheet,high:2.85});boarded(K,'fibre',0xe3e4df,-L+.12,L-.12,3.46,5.98,{...sheet,high:2.52});boarded(E,'fibre',0xe3e4df,-Q+.12,Q-.12,.05,2.9,{...sheet,high:2.85})
   K.box(paint('zinc',0xaab0b3),-L,L,2.96,3.02,0,.14,'');if(!low)for(let u=-L+4.4;u<L-1;u+=4.4)b.pipe(paint('fibre',0xe9e9e5),[K.at(u,3.0,.06),K.at(u,.12,.06),K.at(u+.02,.05,.2)],.04,6)
   for(let i=0,n=round(long/4.3);i<n;i++){const u=-L+long*(i+.5)/n;K.window(k,u,4.28,2.05,1.12,{frame,bars:[2,1],out:.05,wide:.05,sill:false});if(i%3!==1&&!low)K.window(k,u,1.25,1.7,1.0,{frame,bars:[2,1],out:.05,wide:.05,sill:false})}
   {const u=-L+long*(floor(long/4.3/2/3)*3+1.5)/round(long/4.3),D=paint('steel',0xd3d6d4);K.box(D,u-.5,u+.5,.34,2.44,.03,.07,'');K.box(frame,u-.56,u-.5,.3,2.5,.02,.10,'');K.box(frame,u+.5,u+.56,.3,2.5,.02,.10,'');K.box(frame,u-.56,u+.56,2.44,2.5,.02,.10,'');K.box(paint('zinc',0x9ba1a4),u+.34,u+.42,1.28,1.32,.07,.14,'');for(const [v,a] of [[.34,.62],[.17,.94]] as const){K.box(paint('zinc',0x9ba1a4),u-.7,u+.7,v-.04,v,.02,a,'');for(const e of [-.66,.66])K.box(paint('zinc',0x8b9194),u+e-.02,u+e+.02,0,v-.04,a-.06,a-.02,'b')}K.box(paint('fibre',0x3a3d3f),u-.12,u+.12,2.62,2.74,.03,.16,'')}
   if(o.behind){const w=min(Q-.5,3.1);laced(E,paint('canvas',navy),-w,w,.55,2.55,.05,{low,slack:1.1});printed(k.print,E,-w,w,.55,2.55,.062,k.print.face(tag+'end',768,248,(c,W_,H)=>{c.fillStyle=navy_;c.fillRect(0,0,W_,H);c.fillStyle='#f4f5f3';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${round(H*.30)}px "Archivo Variable",Archivo,sans-serif`;c.fillText(town,W_/2,H*.42,W_*.84);c.font=`500 ${round(H*.13)}px "Archivo Variable",Archivo,sans-serif`;c.letterSpacing='3px';c.fillText(ground,W_/2,H*.72,W_*.8)}),{low,slack:1.1})}
   // Panes stand in the white rail of the upper deck.
   for(let t=.05;t<long-sh-1;t+=1.85)clear(k.glass,X(t+.9),3.88,o.z-.02,1.74,.86,PI)
   // They stand together in twos and threes at the parapet and talk half turned to each other, with gaps between.
   for(let i=0,u=.8;u<long-sh-.4;i++){const n=1+Math.floor(3.4*lot(i,6)*lot(i,5)+.5);for(let j=0;j<n&&u<long-sh-.4;j++){k.person(X(u),3.32,o.z+.46+(j%2?.34:0)+.3*lot(i,j,3),false,PI+(n>1?(j-(n-1)/2)*(.5+.5*lot(i,j,9)):0)+.7*(lot(i,j,7)-.5),'loge');u+=.5+.22*lot(i,j)}u+=(low?2.6:.5)+1.7*lot(i,8)}
   // A stair of steel up to the second deck: at the end by the gate, or along the back where the lane has no room for it.
   {const n=low?9:18,G=paint('zinc',0xa9afb2),q=o.behind?new Face(b,X(8.2),0,o.z+o.wide+.98,d>0?0:PI):new Face(b,X(-1),0,Z+3.5,PI/2),w=o.behind&&d<0?-1:1,sgn=o.behind?-1:1,P=(t:number,v:number,e:number)=>q.at(sgn*t,v,e*w)
    for(let i=0;i<n;i++){const v=3.3*(i+1)/n-.03,u=.1+6.2*i/n;b.quad(G,P(u,v,-.75),P(u,v,.75),P(u+.34,v,.75),P(u+.34,v,-.75));b.quad(G,P(u+.34,v-.05,-.75),P(u+.34,v-.05,.75),P(u,v-.05,.75),P(u,v-.05,-.75));for(const e of [u,u+.34])b.bar(G,P(e,v-.025,-.75),P(e,v-.025,.75),.02,.05,false)}
    for(const e of [-.76,.76]){b.bar(G,P(0,.05,e),P(6.3,3.3,e),.06,.24);b.pipe(G,[P(0,1.05,e),P(6.3,4.3,e)],.025,5);b.pipe(G,[P(0,.56,e),P(6.3,3.81,e)],.016,5);for(let i=0;i<=6;i++)b.pipe(G,[P(6.3*i/6,.05+3.25*i/6,e),P(6.3*i/6,1.05+3.25*i/6,e)],.02,4)}
    // Along the back it ends on a landing before a door.
    if(o.behind){const a=P(6.3,3.3,-.8),c=P(8.0,3.3,.8);b.slab(G,(a[0]+c[0])/2,3.27,(a[2]+c[2])/2,abs(a[0]-c[0]),.06,abs(a[2]-c[2]),'');for(const [t,e] of [[6.35,.76],[7.95,.76]] as const){b.pipe(G,[P(t,0,e),P(t,4.3,e)],.035,6)}b.pipe(G,[P(6.3,4.3,.76),P(7.95,4.3,.76),P(7.95,4.3,-.7)],.025,5);b.pipe(G,[P(6.3,3.8,.76),P(7.95,3.8,.76),P(7.95,3.8,-.7)],.016,5);b.bar(G,P(6.35,.2,.76),P(7.95,3.1,.76),.03,.03);const D=X(1.05),h=(v0:number,v1:number,w0:number,c:number,z:number)=>b.slab(paint('steel',c),D,(v0+v1)/2,o.z+o.wide+z,w0,v1-v0,.05,'');h(3.34,5.46,1.12,0x7f8689,.10);h(3.36,5.38,.98,0xd3d6d4,.12)}}
  },
  // The arch through which they come in: cloth over a frame, the name of the town on both sides.
  arch(x:number,z:number,o:{high?:number,wide?:number,leg?:number,plain?:boolean,
   // The cloth of 2024 and after: bold white letters, the flag under them, and violet stripes that run up from the corners.
   bold?:boolean}={}){
   const M=paint('canvas',navy),R=new Face(b,x,0,z,PI),h=o.high??5.1,W=(o.wide??6.46)/2,l=(o.leg??.96)/2,c=W-l
   // A frame of square tube with cloth drawn round it: it is laced along the inner edge, a bead of tube shows at every corner, and each leg stands
   // on a steel foot with blocks of concrete strapped to it.
   const B=R.turned(0,0,0,PI),slack=1.15;for(const e of [-1,1]){R.box(paint('fibre',navy),e*c-l+.03,e*c+l-.03,.03,h,-.42,.42,'');for(const q of [R,B]){const s=q===R?e:-e;laced(q,M,s*c-l+.02,s*c+l-.02,.05,h-1.04,.44,{low,slack});if(o.plain||o.bold)printed(k.print,q,s*c-l+.02,s*c+l-.02,.05,h-1.06,.462,column([1,3,2],o.bold),{low,slack})}
    if(!o.plain&&!o.bold)for(let i=0;i<3;i++){const v=1.1+i*1.15;show(R,e*2.75-.36,e*2.75+.36,v,v+.3,.49,names([1,3,2][i],256,96))}
    for(const s of [-1,1]){const q=R.turned(e*c+s*l,0,0,s*PI/2);laced(q,M,-.43,.43,.05,s===e?h-.02:h-1.04,.0,{low,slack});for(const g of [-.45,.45])b.pipe(A,[R.at(e*c+s*l,.02,g),R.at(e*c+s*l,s===e?h:h-1.05,g)],.024,low?4:6)}
    R.box(paint('steel',0x8b9092),e*c-l-.12,e*c+l+.12,0,.025,-.62,.62,'b');if(!low)for(const g of [-.60,.60]){R.box(paint('concrete',0xa6a49c),e*c-l+.06,e*c+l-.06,.025,.27,g-.13,g+.13,'b');R.box(paint('fibre',0xc9722c),e*c-.035,e*c+.035,.02,.28,g-.14,g+.14,'b')}}
   R.box(paint('fibre',navy),-W+.02,W-.02,h-1.02,h-.02,-.43,.43,'');{for(const Q of [R,B])laced(Q,M,-W+.02,W-.02,h-1.04,h-.01,.45,{low,slack});R.box(M,-W+.02,W-.02,h-.02,h,-.45,.45,'');for(const g of [-.46,.46])for(const y of [h-1.05,h])b.pipe(A,[R.at(-W,y,g),R.at(W,y,g)],.024,low?4:6);for(const s of [-1,1])for(const y of [h-1.05,h])b.pipe(A,[R.at(s*W,y,-.46),R.at(s*W,y,.46)],.024,low?4:6)}const pic=k.print.face(tag+'arch',1024,round(1024*(o.bold?1.04:.94)/(2*W-.06)),(c,w,H)=>{c.fillStyle=navy_;c.fillRect(0,0,w,H);c.textAlign='center';c.textBaseline='middle'
    if(o.bold){stripes(c,0,0,w*.22,H,9);c.save();c.translate(w,0);c.scale(-1,1);stripes(c,0,0,w*.10,H,5);c.restore();c.fillStyle='#f6f7f8';c.font=`600 ${round(H*.13)}px "Archivo Variable",Archivo,sans-serif`;c.letterSpacing='3px';c.fillText(ground,w/2,H*.17);c.letterSpacing='1px';c.font=`850 ${round(H*.40)}px "Archivo Variable",Archivo,sans-serif`;c.save();c.translate(w/2,H*.50);c.scale(1.22,1);c.fillText(town,0,0);c.restore()
     const X=w/2-H*.16,Y=H*.76;for(let i=0;i<7;i++){c.fillStyle=i%2?'#f2f2f0':'#b22234';c.fillRect(X,Y+i*H*.021,H*.32,H*.021)}c.fillStyle='#3c3b6e';c.fillRect(X,Y,H*.13,H*.084);return}
    c.lineWidth=3;c.strokeStyle='#eef1f4';c.font=`800 ${round(H*.62)}px "Archivo Variable",Archivo,sans-serif`;c.letterSpacing='8px';c.strokeText(town,w/2,H*.55,w*.62);for(const X of [70,w-150]){for(let i=0;i<7;i++){c.fillStyle=i%2?'#f2f2f0':'#b22234';c.fillRect(X,H*.3+i*H*.057,80,H*.057)}c.fillStyle='#3c3b6e';c.fillRect(X,H*.3,34,H*.228)}})
   for(const Q of [R,B])printed(k.print,Q,-W+.03,W-.03,h-1.03,h-.03,.472,pic,{low,slack})
  },
  // The print of such a scaffold from edge to edge: deep blue that pales towards the top where the light comes through, darker where two
  // lengths overlap, two names beside one another in each of three rows, and the creases of net that is tied to tubes.
  net(wide:number,high:number,seed=site){
   return k.print.face(tag+'gauze'+seed+round(wide*10),340,round(340*high/wide),(c,w,H)=>{const sea=site===20;c.fillStyle=sea?'#1a3164':'#16264f';c.fillRect(0,0,w,H);const g=c.createLinearGradient(0,0,w*.35,H);g.addColorStop(0,sea?'rgba(22,34,74,.45)':'rgba(20,24,52,.55)');g.addColorStop(.45,sea?'rgba(36,84,176,.50)':'rgba(38,72,150,.35)');g.addColorStop(1,sea?'rgba(48,116,222,.80)':'rgba(44,96,190,.62)');c.fillStyle=g;c.fillRect(0,0,w,H)
    c.save();c.globalAlpha=.30;c.strokeStyle='#6f95d8';c.lineWidth=1.6;for(let i=0;i<26;i++){c.beginPath();c.moveTo(w*(.05+.05*i),H*1.02);c.quadraticCurveTo(w*(.3+.034*i),H*(.80-.006*i),w*(.62+.02*i),H*(.70+.013*i));c.stroke()}c.restore()
    c.fillStyle='rgba(8,12,30,.45)';c.fillRect(w*.497,0,4,H);for(let i=0;i<2;i++)for(let j=0;j<3;j++)stack(c,houses[(i*2+j*3+1+seed)%houses.length],w*(.25+.5*i),H*(.232+.30*j),w*.34,H*.050,'#dfe4ee')
    creased(c,w,H,wide,seed+3)})
  },
  // The scaffold for the two cameras at the gate, in printed gauze from the grass to the platform. The tubes stand before it.
  gauze(o:{x:number,z:number,yaw:number,w:number,d:number,h:number}){
   const f=tower(k,{...o,decks:[o.h/2,o.h],crew:[[-o.w*.27,-.15,.35],[o.w*.22,-.1,-.25]],cameras:true}),M=paint('canvas',0x26376a),W=o.w/2-.05,D=o.d/2-.05
   for(const e of [1,-1]){const D_=e*D-(e>0?.05:0);b.leaf(M,f.at(-W,.12,D_),f.at(W,.12,D_),f.at(W,o.h+.95,D_),f.at(-W,o.h+.95,D_),f.way(0,1));b.leaf(M,f.at(e*W,.12,D),f.at(e*W,.12,-D),f.at(e*W,o.h+.95,-D),f.at(e*W,o.h+.95,D),f.way(0,1))}
   for(const [q,w,i] of [[f.turned(0,0,D,0),W,0],[f.turned(0,0,-D,PI),W,1],[f.turned(W,0,0,PI/2),D,2],[f.turned(-W,0,0,-PI/2),D,3]] as const)printed(k.print,q,-w,w,.12,o.h+.95,.012,this.net(2*w,o.h+.83,site+[0,1,2,2][i]),{low,slack:1.8})
  },
  // A tower of hired scaffold behind printed gauze, as they stand left and right of a screen. The cloth lets the light through:
  // the trusses in the corners and the braces show as darker lines, and every two metres it is laced to a tube.
  shroud(o:{x:number,z:number,w:number,d:number,h:number,hue?:readonly [string,string,string],seed?:number}){
   const [top,foot,line]=o.hue??['#7f86c8','#4c5493','#39407a'],M=paint('canvas',Number('0x'+foot.slice(1))),f=new Face(b,o.x,0,o.z,0),H=o.h
   const pic=k.print.face(tag+'shroud'+foot,236,612,(c,w,h)=>{const g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,top);g.addColorStop(1,foot);c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle=line
    // A truss in each corner, a pair of tubes with a zigzag between them, and one brace a storey.
    for(const X of [.045,.80]){c.globalAlpha=.55;c.lineWidth=5;for(const e of [0,.15])c.strokeRect(w*(X+e),-9,.5,h+18);c.lineWidth=2.5;c.beginPath();for(let i=0;i<=30;i++)c.lineTo(w*(X+(i%2?.15:0)),h*i/30);c.stroke()}
    c.globalAlpha=.42;c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*.2,h*(i+(i%2?1:0))/4);c.lineTo(w*.8,h*(i+(i%2?0:1))/4);c.stroke();c.fillStyle=line;c.fillRect(0,h*i/4,w,5)}
    // Where a length of it sags between the laces it is paler.
    for(let i=0;i<24;i++){c.globalAlpha=.05+.06*lot(i,3);c.fillStyle=i%2?'#ffffff':line;c.beginPath();c.ellipse(w*lot(i,1),h*lot(i,2),w*(.10+.2*lot(i,4)),h*(.02+.06*lot(i,5)),.3,0,2*PI);c.fill()}
    c.globalAlpha=1;for(let j=0;j<4;j++)stack(c,houses[(j*3+(o.seed??0)+1)%houses.length],w/2,h*(.14+.235*j),w*.62,h*.042,'#f3f4f8')})
   for(const [u,v,yaw,w] of [[0,o.d/2,0,o.w],[o.w/2,0,PI/2,o.d],[0,-o.d/2,PI,o.w],[-o.w/2,0,-PI/2,o.d]] as const){const q=f.turned(u,0,v,yaw);laced(q,M,-w/2,w/2,.15,H,0,{low,slack:1.8,both:true});printed(k.print,q,-w/2,w/2,.15,H,.014,pic,{low,slack:1.8})}
   for(const x of [-1,1])for(const z of [-1,1]){b.pipe(A,[f.at(x*(o.w/2+.05),0,z*(o.d/2+.05)),f.at(x*(o.w/2+.05),H+.55,z*(o.d/2+.05))],.028,low?4:6);b.slab(paint('timber',0x8f7a5c),o.x+x*(o.w/2+.05),.03,o.z+z*(o.d/2+.05),.34,.06,.30,'')}
   for(const y of [.15,H*.5,H,H+.5])for(const [p,q] of [[[-1,-1],[1,-1]],[[-1,1],[1,1]],[[-1,-1],[-1,1]],[[1,-1],[1,1]]] as const)b.pipe(A,[f.at(p[0]*(o.w/2+.05),y,p[1]*(o.d/2+.05)),f.at(q[0]*(o.w/2+.05),y,q[1]*(o.d/2+.05))],.022,4)
  },
  // The clock at the gate: a watch of steel as large as a cartwheel, with its lugs and its crown, on a tapered foot in navy.
  watch(x:number,z:number,yaw:number,o:{r?:number,foot?:number}={}){
   const r=o.r??.56,F=o.foot??1.12,y=F+r+.10,q=new Face(b,x,0,z,yaw),S=paint('zinc',0xc3c7ca),n=low?16:36,C=paint('canvas',navy),W=(a:number,R:number,e:number)=>q.at(R*sin(a),y+R*cos(a),e)
   // The foot, wider on the grass than under the case, with the name of a house on it.
   for(const e of [0,1,2,3]){const g=q.turned(0,0,0,e*PI/2);b.quad(C,g.at(-.36,0,.36),g.at(.36,0,.36),g.at(.19,F,.19),g.at(-.19,F,.19))}k.print.quad(q.at(-.25,.52,.292),q.at(.25,.52,.292),q.at(.22,.66,.264),q.at(-.22,.66,.264),plain(3,navy_,'#e4e8ee',384,130))
   for(let i=0;i<n;i++){const a=2*PI*i/n,c=2*PI*(i+1)/n;for(const [r0,e0,r1,e1] of [[r,-.10,r,.07],[r,.07,r*.93,.12],[r*.93,.12,r*.87,.095]] as const)b.quad(S,W(c,r0,e0),W(a,r0,e0),W(a,r1,e1),W(c,r1,e1));b.tri(S,W(a,r,-.10),W(c,r,-.10),q.at(0,y,-.10))}
   for(const e of [-1,1])for(const v of [-1,1])b.bar(S,W(v>0?e*.52:PI-e*.52,r*.94,-.02),W(v>0?e*.36:PI-e*.36,r*1.30,-.06),.13,.12);b.pipe(S,[q.at(r*.98,y,-.01),q.at(r*1.13,y,-.01)],.055,low?6:12)
   const f=k.print.face(tag+'dial',256,256,(c,w)=>{const m=w/2;c.fillStyle='#f3f3ee';c.fillRect(0,0,w,w);c.translate(m,m);c.fillStyle=c.strokeStyle='#22252b';c.textAlign='center';c.textBaseline='middle';c.font=`500 ${round(w*.105)}px "Archivo Variable",Archivo,sans-serif`;for(let i=1;i<13;i++){const a=i*PI/6;c.fillText(String(i),.70*m*sin(a),-.70*m*cos(a))}
    c.lineWidth=1.5;for(let i=0;i<60;i++){const a=i*PI/30,l=i%5?.90:.86;c.beginPath();c.moveTo(m*l*sin(a),-m*l*cos(a));c.lineTo(m*.94*sin(a),-m*.94*cos(a));c.stroke()}
    // Ten past four in the afternoon, when the Grand Prix is on.
    for(const [a,l,t] of [[(4+1/6)*PI/6,.46,6.5],[2*PI/6,.70,4.5]] as const){c.lineWidth=t;c.beginPath();c.moveTo(-.10*m*sin(a),.10*m*cos(a));c.lineTo(l*m*sin(a),-l*m*cos(a));c.stroke()}c.beginPath();c.arc(0,0,6,0,2*PI);c.fill()}),mid=[(f[0]+f[2])/2,(f[1]+f[3])/2],half=[(f[2]-f[0])*.49,(f[3]-f[1])*.49],at=(i:number):[number,number]=>{const a=-2*PI*i/n;return [mid[0]+half[0]*sin(a),mid[1]+half[1]*cos(a)]}
   k.print.poly(Array.from({length:n},(_,i)=>W(-2*PI*i/n,r*.875,.098)),Array.from({length:n},(_,i)=>at(i)))
  },
  // A large umbrella with a table under it.
  parasol(x:number,z:number,o:{r?:number,colour?:number,y?:number,guests?:number}={}){
   // The good one has ribs, panels that sag between them, a border and a foot (marquee.ts).
   const r=o.r??1.62,y=o.y??0,c=o.colour??(low?0xf3f3ee:0xe4e3dc);if(!low){shade(k,x,y,z,r*1.06,2.80,c,round(x*7+z*3));if(o.guests!==0)dine(x,z,y+.01,o.guests??4,.75);return}
   b.pipe(paint('zinc',0xc8cccd),[[x,y,z],[x,y+2.75,z]],.03,6);b.turn(paint('canvas',c),x,z,[[r,y+2.18],[r*.555,y+2.52],[0,y+2.8]],8);b.turn(paint('canvas',c),x,z,[[0,y+2.76],[r*.555,y+2.48],[r,y+2.16]],8);if(o.guests!==0)dine(x,z,y+.01,o.guests??4,.75)
  },
  // The fences of the schooling ring (practice.ts): every third an oxer, every third a cross.
  practice(list:readonly (readonly [x:number,z:number,turn:number,high:number])[]){for(const [i,[x,z,turn,v]] of list.entries()){const c=[[0x2a4fa0,red],[red,undefined],[0x2a4fa0,0xd9a223]][i%3];if(i%3===2)school(k,x,z,turn,{cross:v*.62,ink:c});else if(i%3===1)school(k,x,z,turn,{h:[v,v-.34,v+.06],back:[0,0,v*.8],ink:c});else school(k,x,z,turn,{h:[v,v-.33,v-.66],ink:c})}}
 }
}
