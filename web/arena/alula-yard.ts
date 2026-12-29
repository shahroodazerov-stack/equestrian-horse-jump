// What stands round the sand at AlFursan village: seven masts painted like timber, the score board and two frames of beams on the desert
// side, cars left wherever there was room, a tent of black goat hair, pony lines under palm leaf, and the stables behind the hall.
import {group} from '../mesh'
import {hash} from './alula-plan'
import type {Signs} from './alula-signs'
import {Body,type P3} from './body'
import {craftMaterial,Craft} from './fences-craft'
import {lorries} from './lorries'
import {other,tractor,water} from './machines'
import {masts} from './real/masts'
import type {Stage,Wall} from './real/stage'
import {vehicles,type Car} from './real/vehicles'
import {paint,settle} from './surfaces'

const {PI,sin,cos,max,round,floor,hypot}=Math
type M=ReturnType<typeof paint>
const timber=()=>paint('timber',0xc6a06a),steel=()=>paint('steel',0x1d1f22),black=()=>paint('render',0x131416)
// ---------------------------------------------------------------- the score board and the frames
// Everything here faces the terrace across the ring.
function board(b:Body,low:boolean):Wall{
 // A wall of black panels on a scaffold, held down with drums of water. Cables hang where they were pulled through.
 const x=-26.9,z0=-12.4,z1=-20.4,y0=1.18,y1=4.2,k=steel();b.quad(k,[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],[0,0,1]);b.slab(k,x-.12,(y0+y1)/2,(z0+z1)/2,.22,y1-y0,z0-z1,'r')
 const rod=paint('zinc',0x9da3a4);for(const z of [z0-.6,(z0+z1)/2,z1+.6]){b.pipe(rod,[[x-.3,0,z],[x-.3,y1,z]],.03,low?4:6);b.pipe(rod,[[x-1.9,0,z],[x-1.9,2.6,z],[x-.3,2.6,z]],.03,low?4:6);b.pipe(rod,[[x-1.9,0,z],[x-.3,2.6,z]],.024,low?3:5);if(!low)b.turn(paint('fibre',0x2a5f8c),x-1.3,z,[[.29,0],[.29,.86],[.26,.9],[0,.9]],10)}
 if(!low){for(let i=1;i<8;i++)b.bar(paint('steel',0x0e0f11),[x+.012,y0,z0+(z1-z0)*i/8],[x+.012,y1,z0+(z1-z0)*i/8],.012,.012,false);b.pipe(steel(),[[x-.25,y0,z1+1],[x-.3,.5,z1+1.3],[x-.6,.03,z1+.6],[x-3.2,.03,z1-2.4]],.022,4)}
 return {x:x+.02,y:(y0+y1)/2,z:(z0+z1)/2,yaw:PI/2,w:z0-z1-.16,h:y1-y0-.14}
}
function frames(b:Body,low:boolean):Wall{
 // Four beams a foot thick, nine metres high, and a picture hung in them on chains; lamps along the bar above it.
 const wood=paint('timber',0xd9bf9c),x=-27.6,z0=-47.2,z1=-53.8,h=9.1,t=.44,k=steel();for(const z of [z0-t/2,z1+t/2]){b.bar(wood,[x,0,z],[x,h,z],t,t,false);b.bar(wood,[x-3.1,.05,z],[x-.1,h*.62,z],.2,.24,false);b.slab(paint('concrete',0xb9b2a2),x-2.9,.3,z,1.1,.6,1.1,'b')}b.bar(wood,[x,h-t/2,z0],[x,h-t/2,z1],t,t);b.bar(wood,[x,.24,z0-t],[x,.24,z1+t],t,t,false);b.bar(wood,[x,6.86,z0-t],[x,6.86,z1+t],.2,.24,false)
 const a=z0-.62,c=z1+.62,y0=2.05,y1=6.1;b.slab(k,x-.05,(y0+y1)/2,(a+c)/2,.2,y1-y0,a-c,'');for(const z of [a-.5,c+.5])b.pipe(k,[[x,y1,z],[x,6.8,z]],.02,4)
 for(let i=0;i<3;i++){const z=a-.9-i*1.7;b.slab(k,x+.28,7.2,z,.34,.3,.4,'');if(!low)b.quad(paint('fibre',0xe9e6da),[x+.46,7.07,z+.17],[x+.46,7.07,z-.17],[x+.46,7.33,z-.17],[x+.46,7.33,z+.17]);b.bar(k,[x+.28,7.1,z],[x+.1,6.9,z],.04,.04,false)}
 // The narrow one beside it holds loudspeakers.
 for(const z of [-57.3,-59.1])b.bar(wood,[x-.3,0,z],[x-.3,6.3,z],.26,.26);b.bar(wood,[x-.3,6.17,-57.2],[x-.3,6.17,-59.2],.26,.26);for(let i=0;i<5;i++)b.slab(k,x-.24+.05*i*i*.12,5.0-.44*i,-58.2,.52,.4,.86,'');b.pipe(k,[[x-.3,6.1,-58.2],[x-.3,5.2,-58.2]],.02,4);for(const u of [-.3,.3])b.pipe(k,[[x-.1,5.1,-58.2+u],[x+.9,.05,-58.2+u*4]],.012,3)
 return {x:x+.07,y:(y0+y1)/2,z:(a+c)/2,yaw:PI/2,w:a-c-.14,h:y1-y0-.14}
}
// A low screen of pale boards beside the score board, and what it is there to hide.
function screens(b:Body,low:boolean){
 const pine=paint('timber',0xd8bd8d);for(const [x,z0,z1,h] of [[-29.4,15.4,6.2,2.7],[-28.6,41.8,37,2.2]] as const){const n=low?2:round((z0-z1)/.21);for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n,c=z0+(z1-z0)*(i+1)/n+.01,k=.85+.26*hash(i,x);b.hue=[k,k,k*.98];b.leaf(pine,[x,.04,a],[x,.04,c],[x,h+.03*hash(i,z0),c],[x,h+.03*hash(i,z0),a],[0,1,0])}b.hue=undefined;for(const y of [.4,h-.4])b.bar(pine,[x-.05,y,z0],[x-.05,y,z1],.06,.12)}
 // Generator in its box, a water tank, cases on wheels, a stack of chairs under a sheet.
 b.slab(paint('steel',0xd6d3c8),-32.2,1.02,10.8,1.5,1.7,3.5,'b');b.slab(steel(),-32.2,.12,10.8,1.6,.24,3.7,'b');b.pipe(steel(),[[-32,1.85,9.6],[-32,2.35,9.6]],.06,6);if(!low)for(let i=0;i<7;i++)b.quad(steel(),[-31.44,.8+.1*i,12.1],[-31.44,.8+.1*i,11.1],[-31.44,.85+.1*i,11.1],[-31.44,.85+.1*i,12.1])
 b.turn(paint('fibre',0xe5e5dd),-31.6,39.2,[[.68,0],[.7,.5],[.7,1.35],[.52,1.62],[.2,1.7],[0,1.7]],low?8:16);for(const [x,z,y,w] of [[-28.4,-23.2,0,1.2],[-28.5,-24.6,0,1],[-28.4,-23.3,.62,1.1],[-29,-56.6,0,1.2],[-28.9,-58,0,.8]] as const){b.slab(black(),x,y+.36,z,.6,.56,w,'b');if(!low)for(const e of [-1,1])b.bar(paint('zinc',0xb9bebe),[x-.3,y+.36+.28*e,z-w/2],[x-.3,y+.36+.28*e,z+w/2],.02,.02,false)}
 b.slab(paint('canvas',0x5c6f80),-29.8,.62,-40.2,1.4,1.2,2.2,'b')
}
// Cloth of goat hair over eight poles, pulled out with ropes; the back is let down against the wind.
function tent(b:Body,low:boolean){
 const cx=-30.5,cz=69,yaw=.42,c=cos(yaw),n=sin(yaw),L=8.2,D=3.7,hair=paint('canvas',0x24201d),rope=paint('canvas',0xb9a27c),pole=paint('timber',0x8b6b42),at=(u:number,y:number,v:number):P3=>[cx+u*c+v*n,y,cz-u*n+v*c],nu=low?4:16,nv=low?4:8
 const H=(u:number,v:number)=>{const s=.5+.5*cos(u*PI*4/L*1.0);return 1.72+.98*(1-(v/D)**2)**.8+.34*s*(1-.4*Math.abs(v)/D)-.16*(1-s)},w=(u:number,v:number)=>at(u*(1+.02*sin(v*2)),H(u,v),v*(1-.05*(.5-.5*cos(u*PI*4/L))))
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u0=-L+2*L*i/nu,u1=-L+2*L*(i+1)/nu,v0=-D+2*D*j/nv,v1=-D+2*D*(j+1)/nv,k=.82+.36*hash(j,3);b.hue=[k,k,k];b.leaf(hair,w(u0,v1),w(u1,v1),w(u1,v0),w(u0,v0),[c,0,-n])}b.hue=undefined
 for(let i=0;i<5;i++){const u=-L+L*i/2;for(const v of [-D,0,D]){b.pipe(pole,[at(u,0,v*.98),at(u,H(u,v)+.12,v*.98)],.04,low?4:6);if(v)b.pipe(rope,[at(u,H(u,v),v),at(u*1.04,.03,v*1.72)],.014,3)}}
 // The band of red and white wool inside, rugs and cushions on the sand.
 const m=low?4:20;for(let i=0;i<m;i++){const u0=-L*.96+1.92*L*i/m,u1=-L*.96+1.92*L*(i+1)/m;b.leaf(hair,at(u0,.02,-D*1.02),at(u1,.02,-D*1.02),at(u1,H(u1,-D),-D),at(u0,H(u0,-D),-D),[c,0,-n]);for(const [y0,y1,q] of [[1.0,1.12,0xa3332c],[1.12,1.18,0xe5dcc6],[1.18,1.3,0x7c2a26]] as const)b.quad(paint('canvas',q),at(u0,y0,-D*.985),at(u1,y0,-D*.985),at(u1,y1,-D*.985),at(u0,y1,-D*.985),[c,0,-n])}
 for(const [u,v,w_,d,q] of [[-5,0,4.6,2.8,0x8c2f2a],[.4,.3,4.4,2.9,0x6f2a26],[5.4,-.1,4.2,2.8,0x93402f]] as const)b.quad(paint('canvas',q),at(u-w_/2,.03,v+d/2),at(u+w_/2,.03,v+d/2),at(u+w_/2,.03,v-d/2),at(u-w_/2,.03,v-d/2));for(let i=0;i<(low?5:12);i++){const u=-7+1.25*i;b.slab(paint('canvas',i%3?0x8c2f2a:0x3a3330),...at(u,.2,-2.7),.5,.36,.62,'b')}
}
// Two roofs of palm leaf on poles over the ponies, a rail to tie them to, brush all round.
function lines(b:Body,low:boolean){
 const leaf=paint('timber',0x9a8a66),pole=paint('timber',0x8a6c44);for(const z of [94.2,107]){const x0=8.4,x1=38,n=low?6:40;for(const e of [-1,1])for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n+.05,k=.68+.55*hash(i,z+e),r=.12*hash(i,e);b.hue=[k,k,k*.96];const y=3.15,o=4+r;b.quad(leaf,...(e>0?[[a,2.45,z+o],[c,2.45,z+o],[c,y+.03*r,z],[a,y,z]]:[[c,2.45,z-o],[a,2.45,z-o],[a,y,z],[c,y+.03*r,z]]) as [P3,P3,P3,P3],[0,0,1]);if(!low){b.quad(leaf,...(e>0?[[a,2.18-.2*r,z+o+.05],[c,2.22,z+o+.05],[c,2.46,z+o],[a,2.46,z+o]]:[[c,2.2,z-o-.05],[a,2.18-.2*r,z-o-.05],[a,2.46,z-o],[c,2.46,z-o]]) as [P3,P3,P3,P3],[0,1,0])}}b.hue=undefined
  for(let i=0;i<=8;i++){const x=x0+.3+(x1-x0-.6)*i/8;for(const o of [-3.7,0,3.7])b.pipe(pole,[[x,0,z+o],[x,o?2.45:3.1,z+o]],.07,low?4:6);}b.pipe(pole,[[x0,1.15,z],[x1,1.15,z]],.05,low?4:6)}
 brush(b,[[2,86],[2,115],[44,117],[44,87],[10,85.6]],1.8,low)
}
// A fence of dry branches stuck upright in the sand.
export function brush(b:Body,line:readonly (readonly [number,number])[],h:number,low:boolean){
 const m=paint('timber',0x6d5a3e);let k=0;for(let i=1;i<line.length;i++){const [x0,z0]=line[i-1],[x1,z1]=line[i],l=hypot(x1-x0,z1-z0),n=max(1,round(l/(low?6:1.1)));for(let j=0;j<n;j++){const a=j/n,c=(j+1)/n,y=h*(.86+.24*hash(k++,2)),y2=h*(.86+.24*hash(k,2)),q=.7+.5*hash(k,5);b.hue=[q,q,q];b.leaf(m,[x0+(x1-x0)*a,-.1,z0+(z1-z0)*a],[x0+(x1-x0)*c,-.1,z0+(z1-z0)*c],[x0+(x1-x0)*c,y2,z0+(z1-z0)*c],[x0+(x1-x0)*a,y,z0+(z1-z0)*a],[0,1,0])}}b.hue=undefined
}
// Behind the hall: five stable rows under pale sheet, a long tent, offices in boxes, a roof over the walker. Only seen from above.
function village(b:Body){
 const roof=paint('sheet',0xcfc8b8),side=paint('render',0xb79c76),white=paint('canvas',0xe9dfcd),box=(x:number,z:number,w:number,d:number,h:number,m:M,top:M,pitch=.06)=>{for(const [a,c] of [[[x-w/2,z+d/2],[x+w/2,z+d/2]],[[x+w/2,z+d/2],[x+w/2,z-d/2]],[[x+w/2,z-d/2],[x-w/2,z-d/2]],[[x-w/2,z-d/2],[x-w/2,z+d/2]]] as const){b.quad(m,[a[0],0,a[1]],[c[0],0,c[1]],[c[0],h,c[1]],[a[0],h,a[1]],[0,1,0])}const y=h+pitch*w/2;b.quad(top,[x-w/2-.3,h,z+d/2+.3],[x,y,z+d/2+.3],[x,y,z-d/2-.3],[x-w/2-.3,h,z-d/2-.3],[1,0,0]);b.quad(top,[x,y,z+d/2+.3],[x+w/2+.3,h,z+d/2+.3],[x+w/2+.3,h,z-d/2-.3],[x,y,z-d/2-.3],[1,0,0])}
 for(let i=0;i<5;i++)box(137+20*i,-58,12,49,3.2,side,roof);box(174,-114,70,12,4,white,white,.0);box(157,49,40,7.4,3.4,side,roof);for(const [x,z] of [[186,-19],[170,-21],[146,-22],[143,84],[140,86],[60,-96],[43,-98],[62,82],[126,160],[134,161]] as const)box(x,z,7,5.4,2.7,paint('render',0xddd2bb),roof,.03)
}
const kinds=['Pickup','SUV','Sedan','Offroad','Wagon','SUV','minivan','Hatchback'] as const,coats=[0xe6e4de,0xdedcd5,0x2a2d31,0xe9e7e1,0x8b8f91,0xcfc9ba,0x3a4148,0xe4e2dc,0x5a4634,0x1b1e22]
function cars(s:Stage){
 const list:Car[]=[{kind:'SUV',x:-33.6,z:-3.9,yaw:PI+.05,paint:0x5b4231,dust:.42},{kind:'SUV',x:-34.4,z:-33.2,yaw:.04,paint:0x232a33,dust:.36},{kind:'Offroad',x:-36.8,z:23.4,yaw:2.5,paint:0xb9a887,dust:.7},{kind:'Pickup',x:-41.5,z:46.4,yaw:.7,paint:0xe6e4de,dust:.66},{kind:'Pickup',x:28.4,z:73.5,yaw:-1.2,paint:0xe2dfd8,dust:.6}]
 for(let i=0;i<13;i++){if(hash(i,4)<.18)continue;list.push({kind:kinds[floor(hash(i,1)*8)],x:52+2.75*i+.3*hash(i,2),z:78.5+1.2*hash(i,3)+.12*i,yaw:(hash(i,5)<.6?0:PI)+.08*(hash(i,6)-.5),paint:coats[floor(hash(i,7)*10)],dust:.3+.5*hash(i,8),far:true})}
 for(const [x,z,yaw] of [[-2,121,1.7],[9,123.5,1.5],[-62,58,2.3],[104,-30,.1],[104,-22,.05],[104,-10,3.1]] as const)list.push({kind:kinds[floor(hash(x,z)*8)],x,z,yaw,paint:coats[floor(hash(z,x)*10)],dust:.6,far:true})
 vehicles(group(s.root),list,{low:s.low})
}
// Tall narrow cloths on poles behind both ends. The wind comes down the valley from the west.
function cloths(s:Stage,b:Body,q:Signs){
 const pole=paint('zinc',0xc9cccc);for(const [i,[x,z,k]] of ([[12.6,61.9,'navy'],[9.3,62.2,'violet'],[2.7,61.8,'violet'],[-.6,62.3,'navy'],[20.6,-61.9,'navy'],[17.2,-62.2,'violet'],[1.2,-62,'navy'],[-22.6,-66,'violet']] as const).entries()){const h=3.35+.12*hash(i,1),n=s.low?1:4,e=z>0?-1:1,w=.62;b.pipe(pole,[[x,0,z],[x,h,z]],.022,s.low?3:5);b.pipe(pole,[[x,h-.03,z],[x+w,h-.03,z]],.014,3)
  for(let j=0;j<n;j++){const y=(t:number)=>h-.05-2.35*t,o=(t:number)=>.16*sin(t*2.1+i)*t*(.6+.6*hash(i,2)),a=j/n,c=(j+1)/n,A:P3=[x+.03,y(c),z+o(c)],B:P3=[x+w,y(c),z+o(c)*1.4],C:P3=[x+w,y(a),z+o(a)*1.4],D:P3=[x+.03,y(a),z+o(a)],f=q.face(k),v0=f[1]+(f[3]-f[1])*(1-c),v1=f[1]+(f[3]-f[1])*(1-a),face=[f[0],v0,f[2],v1];if(e<0){q.print.quad(B,A,D,C,face);q.print.quad(A,B,C,D,face)}else{q.print.quad(A,B,C,D,face);q.print.quad(B,A,D,C,face)}}}
}
export function yard(s:Stage,q:Signs):Wall[]{
 const {low}=s,b=new Body(),root=group(s.root);root.name='Village';const score=board(b,low),big=frames(b,low);screens(b,low);tent(b,low);lines(b,low);village(b);cloths(s,b,q)
 // The camera stands on a scaffold at the far end, behind the black boards.
 const rod=paint('zinc',0xa9aeae);for(const x of [15.4,18.2])for(const z of [-63.4,-65.4])b.pipe(rod,[[x,0,z],[x,3.05,z]],.026,low?4:6);b.slab(paint('timber',0x9c8156),16.8,1.98,-64.4,3,.06,2.2,'');for(const y of [2.5,3])for(const [p,r] of [[[15.4,-63.4],[18.2,-63.4]],[[15.4,-65.4],[18.2,-65.4]],[[15.4,-63.4],[15.4,-65.4]],[[18.2,-63.4],[18.2,-65.4]]] as const)b.pipe(rod,[[p[0],y,p[1]],[r[0],y,r[1]]],.022,low?3:5)
 b.slab(steel(),16.9,3.28,-63.9,.26,.26,.62,'');b.pipe(steel(),[[16.9,2,-63.9],[16.9,3.16,-63.9]],.05,6)
 b.into(root);settle(root,{cell:70});cars(s)
 // With the sun still over the canyon nobody has switched them on (photograph 0438).
 const lit=s.night;masts(s.root,([[-23.7,-1,0,0],[-23.7,-32,0,-32],[22.8,61.9,2,20],[.2,62,-4,24],[12.4,-62,2,-22],[-1.1,-61.9,-6,-24]] as const).map(([x,z,ax,az],i)=>({x,z,h:16.8+.3*hash(i,2),foot:.27,neck:.17,colour:0xb98a4c,frame:0x8d969a,lamps:{cols:3,rows:2,gap:[.78,.82] as const,size:.58,form:'led' as const,top:3,under:2,body:0x9da5a6},aim:[ax,az] as const,white:5000,ladder:false,rod:0})),{lit,low,level:s.night?1:.35})
 // The tractor with its leveller and the water lorry wait in the run-off at the far end; poles and wings of the builder beside them.
 const k=new Craft(low,519,.7);k.in(-9.4,0,-79.5,()=>tractor(k,'modern',0x2f6b35,0xd8b23a,'leveller',.8),{ry:.5});k.in(-28.6,0,-76,()=>water(k,'lorry',0xe3e0d6),{ry:.12});k.in(-5.2,0,-88.6,()=>other(k,'rakes',0x9b7a4c),{ry:1.2});k.in(-24.7,0,31.2,()=>other(k,'heap',0xcdbd9f),{ry:.3});const m=k.build(craftMaterial(s.site,low,true),false);m.name='Machines';group(s.root).add(m)
 lorries(s.root,s.site,low,[{make:'gooseneck',x:-8.5,z:112.5,yaw:1.72,paint:0xe5e2da,band:0x7b2f2c},{make:'trailer',x:-14,z:121,yaw:1.5,paint:0xdad7ce,band:0x6e5a3c},{make:'van',x:-21,z:113,yaw:1.9,paint:0xe9e7e1,band:0xe9e7e1},{make:'gooseneck',x:50,z:98,yaw:.1,paint:0xdedbd2,band:0x2d4a5e}])
 // Grooms, stewards, somebody with a camera: at the gate, by the score board, under the black tent.
 for(const [x,z,yaw,sit] of [[-9.6,61.2,PI,0],[-14.6,61,PI+.3,0],[-16.4,62.4,2.7,0],[-7.4,66.5,3.4,0],[-6.8,67.3,4.2,0],[-25.3,-9.8,1.5,0],[-25.1,-24.6,1.9,0],[-25.6,-43.8,1.2,0],[-25.7,-44.7,1.7,0],[-24.9,19.5,1.4,0],[-27.6,66.8,2.2,1],[-29.6,68.6,2.0,1],[-32.6,67.4,1.6,1],[-26.2,71.6,2.6,0],[-24.9,72.3,4.4,0],[16.9,-64.6,0,0],[8.3,-61.4,.2,0],[24.5,62.6,3.6,0],[25.4,62.9,4.2,0],[12,90.5,1.2,0],[20,101,3,0]] as const)s.guests.push({x,y:x>15&&z<-60?2.02:sit?-.28:0,z,yaw,size:.94+.12*hash(x,z),width:.92+.12*hash(z,x),kind:floor(hash(x,1)*8),shirt:floor(hash(z,1)*3),phase:hash(x,2)*6.28,lean:0,shade:.96,row:0,seated:!!sit})
 return [score,big]
}
