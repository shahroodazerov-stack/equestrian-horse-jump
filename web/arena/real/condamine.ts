// The town that looks down on Port Hercule, house by house where one knows it from the pictures of the
// show: the long balconies of the Shangri-La, the cream tower with the blue awnings beside it, the
// frame of brick behind the pool, the dark round tower under the Moyenne Corniche, the yellow flats with
// the yellow awnings across the water. On the Rock the houses along the rampart stand as they
// were built, narrow, each with its own height and paint, and at the end of the row the palace.
import type {Building} from '../../estate'
import {cloth,front,parapet} from '../../estate-fronts'
import type {Skin,Style} from '../../estate-styles'
import {Body} from '../body'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {facing} from './bits'
import type {Stage} from './stage'
import {litWall} from './uplight'

const {hypot,max,round,floor,PI,cos,sin,abs}=Math
const render=2,clay=7,gravel=9
const plaster=(...c:number[]):Skin[]=>c.map(v=>[render,v] as const)
const flat=(kind:number,awning:keyof typeof cloth|undefined,wall:number,trim:number,o:Partial<Style>={}):Partial<Style>=>({kind:kind+100*(awning?cloth[awning]:0),walls:plaster(wall),trim:[trim],roofs:[[gravel,0xb9b2a4]],deck:[gravel,0xb4ada0],storey:3.1,...o})
const known:Record<string,Partial<Style>>={
 'Le Shangri-La':flat(front.long+parapet.solid,'white',0xd3b48c,0xe4dac6),
 'Palais Héraclès':flat(front.loggia+parapet.solid,'blue',0xf0dfae,0xf2e6c4),
 'Les Caravelles':flat(front.frame,'blue',0x9c5c42,0xa8a397),
 'Ermanno Palace':flat(front.long+parapet.glass,'plain',0xb7a68a,0xd9cfb8),
 'Le Panorama':flat(front.long+parapet.solid,'plain',0xcdbfa4,0xe6e1d4),
 'Le Schuylkill':flat(front.glass,undefined,0x7c7a74,0xa19c92),
 'Le Beau Rivage':flat(front.loggia,'yellow',0xefcf7c,0xf3dfa2),
 'Le Winch':flat(front.glass,undefined,0x8fb2c2,0xeff0ec),
 'Harbour Crest':flat(front.long,'white',0xefe9dc,0xf6f3ea),'Harbour Lights':flat(front.long,'white',0xf1ede2,0xf8f6f0),
 'Villa Stella':flat(front.long,'orange',0xe6d3b6,0xf4efe2),'Palais Cynthia':flat(front.long,'plain',0xe3cfae,0xf1e8d4),'Résidence Herakleia':flat(front.long,'blue',0xf2eee4,0xfaf8f2),
 'Les Jacarandas - Bât. 1':flat(front.long,'plain',0xd8c6a6,0xf0e9da),'Les Jacarandas - Bât. 2':flat(front.long,'plain',0xd8c6a6,0xf0e9da),
 'Park Palace':flat(front.glass,undefined,0x6b5a4c,0x4d4640),'Sun Tower':flat(front.long,'white',0xeceae2,0xf7f5ef),'Palais Armida':flat(front.long,'white',0xe8e2d4,0xf5f2ea),
 'Buckingham':flat(front.long,'white',0xe9e6dc,0xf6f4ee),'Le Millefiori':flat(front.glass,undefined,0x9a978e,0xe2dfd6),
 "L'Engelin":flat(front.long,'white',0xe9e7e0,0xf5f3ee),
 'Musée Océanographique':{},
}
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
export function town(b:Building,far:boolean):Building|Building[]|undefined{
 const own=known[b.n];if(own)return Object.keys(own).length?{...b,own}:b
 const x=b.p[0],z=b.p[1],q=(s:number)=>lot([round(x),round(z),s])
 if(b.k===2&&b.y>50&&z<-150)return {...b,own:{kind:2,walls:plaster(0xefdca8),trim:[0xf8f1dc],storey:4.2,deck:[gravel,0xbcb19c]}}
 if(b.k===9||b.k===5||b.k===8)return b
 if(!far&&b.y>50&&z<-140&&b.k===1&&abs(area(b.p))>140)return rampart(b,round(x+z))
 const size=abs(area(b.p)),h=b.h
 // Below the station the old houses of the Condamine keep their tiles. OpenStreetMap gives nearly all of them the same height.
 if(b.k<2&&h<21&&b.y<34&&x>60&&z<230&&!far)return {...b,h:h*(.84+.46*q(1)),r:size<1400?2:0,own:old()}
 if(b.k===0||b.k===1&&h<11)return {...b,r:q(2)<.72?2:0,own:q(3)<.35?old():{walls:plaster([0xf0e2c4,0xf3ead6,0xe9c7a0,0xf4f1e8][floor(4*q(4))]),pitch:.34}}
 if(b.k===1||b.k===2&&h>18){
  const t=q(5),wall=[0xefe3c8,0xf1eee4,0xe7d3b2,0xecd9ac,0xe9c6a8,0xd9c7a8][floor(6*q(6))],trim=q(7)<.7?0xf6f3ea:0xe9dfca
  if(h<24&&t<.34)return {...b,r:q(8)<.6&&size<900?2:0,own:old()}
  if(t<.80)return {...b,own:flat(front.long,undefined,wall,trim)}
  if(t<.93)return {...b,own:flat(front.loggia,undefined,wall,trim)}
  return {...b,own:flat(front.frame,undefined,q(9)<.4?0xa06048:wall,trim)}
 }
 return b
}
// ---------------------------------------------------------------- the palace
const stone=()=>paint('stone',0xaea796),pale=()=>paint('render',0xead3a4),tile=()=>paint('brick',0xa8623f)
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
export function palace(k:Work){
 const {b,low}=k,y=54
 // The round bastion that carries the garden, and the rampart to both sides of it: old stone, darker at the foot, with a rounded string under the parapet.
 const c=[219,-94] as const,R=13.5,n=low?10:20
 for(let i=0;i<n;i++){const a0=PI*.62+PI*1.16*i/n,a1=PI*.62+PI*1.16*(i+1)/n,at=(a:number,r:number,v:number):[number,number,number]=>[c[0]+r*cos(a),v,c[1]+r*sin(a)],t=.80+.24*lot([i,3,601])
  for(const [r0,v0,r1,v1,s] of [[R+4.2,26,R+2.0,40,.84],[R+2.0,40,R,52.6,1],[R+.35,52.6,R+.35,53.2,1.12],[R,53.2,R,55.4,1.04]] as const)washed(b,[t*s,t*s*.985,t*s*.95],()=>b.quad(stone(),at(a1,r0,v0),at(a0,r0,v0),at(a0,r1,v1),at(a1,r1,v1)))}
 const line=[[176,-139],[207,-107],[214,-82],[240,-52],[262,-34],[300,-30],[340,-52]] as const
 for(let i=0;i<line.length-1;i++){const [x0,z0]=line[i],[x1,z1]=line[i+1],l=hypot(x1-x0,z1-z0),m=low?1:max(1,round(l/9));for(let j=0;j<m;j++){const P=(t:number,v:number,o:number):[number,number,number]=>[x0+(x1-x0)*t-(z1-z0)/l*o*-1,v,z0+(z1-z0)*t+(x1-x0)/l*o*-1],a=j/m,e=(j+1)/m,t=.82+.22*lot([i,j,602])
  washed(b,[t,t*.985,t*.95],()=>{b.leaf(stone(),P(a,38,1.4),P(e,38,1.4),P(e,55.2,0),P(a,55.2,0))})}}
 keep(k,239,-137,-2.02,9,9,y,85,stone(),611);keep(k,229.5,-119.5,-2.02,15,11,y,77,stone(),612);keep(k,232.5,-116,-2.02,3.6,3.6,76,83,stone(),613);keep(k,286,-61,-2.3,10,10,y,72,pale(),614)
 // The pole of the prince's flag.
 b.pipe(paint('steel',0xe2e1dc),[[236,85,-134],[236,103,-134]],.12,low?4:6)
 // Long galleries under a flat roof of tiles, open to the harbour.
 const f=new Face(b,236,y,-84,-2.30),L=26;f.box(pale(),-L/2,L/2,0,3.6,-6,0,'b');f.box(paint('timber',0x2a221c),-L/2+.3,L/2-.3,4.6,7.2,-3.4,-3.3,'');f.box(pale(),-L/2,L/2,3.6,4.6,-.3,0,'');for(let i=0;i<=11;i++){const u=-L/2+L*i/11;f.box(pale(),u-.22,u+.22,4.6,7.2,-.3,0,'')}
 const r=(u:number,v:number,o:number)=>f.at(u,v,o);b.quad(tile(),r(-L/2-.6,7.2,.8),r(L/2+.6,7.2,.8),r(L/2+.6,9.6,-6.5),r(-L/2-.6,9.6,-6.5))
}
// At night the princes' towers and the rampart below them are the brightest thing over the harbour: lamps in the grass shine up the stone.
export function palaceLit(s:Stage){
 const y=54,hue=[1,.60,.27] as const,up=(f:Face,u0:number,u1:number,h:number,share:number,every=4.4)=>litWall(s,{u0,u1,v0:0,v1:h/5,o:.5,every,hue,share,point:(u,v,o)=>f.at(u,h-5*v,o)})
 for(const [x,z,yaw,w,h,share] of [[239,-137,-2.02,9,31,.55],[229.5,-119.5,-2.02,15,23,.8],[286,-61,-2.3,10,18,.7]] as const)up(new Face(new Body(),x,y,z,yaw),-w/2,w/2,h,share)
 up(new Face(new Body(),236,y,-84,-2.30),-13,13,7,.9);up(facing(new Body(),[214,-82],[262,-34],38,-1.6).f,0,67,17,.42,7)
}
