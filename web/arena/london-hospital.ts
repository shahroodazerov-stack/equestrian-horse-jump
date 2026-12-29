// The Royal Hospital, Chelsea, as one sees it over the ring: two wings of dark brick that hold a court open to the river, the
// long range with the hall and the chapel behind it, and the low ranges on both sides. Worked out from photograph 0477 with its
// camera solved, from a picture out of the air and from the map (arenas/real/london/venue.md). Metres of the ring, so the
// front stands 86 metres behind the boards on the right.
import type {P3} from './body'
import {Face,courses,hip} from './joinery'
import {lot} from './lived'
import {range} from './london-chapel'
import {ashlar,base,brick,cornice,dormer,drain,front,lead,light,mossy,pane,quoins,red,slates,stack,stone,walling,white} from './london-mason'
import {pediment} from './masonry'
import type {Work} from './parts'
import {paint} from './surfaces'

const {PI,abs,max,min,round,sin,cos}=Math

// ---------------------------------------------------------------- the two wings
// e -1 is the wing on the left as one looks from the ring, 1 the one on the right.
function wing(k:Work,e:-1|1){
 const {b,low}=k,[z0,z1]=e<0?front.west:front.east,{x,eave,top,wing:X}=front,W=z1-z0,deep=19.5,inner=e<0?z1:z0,S=stone(),tiles=slates()
 // The front: five windows wide, three floors, on a foot of white stone with the cellar lights in it.
 const f=new Face(b,x,0,(z0+z1)/2,-PI/2),h=W/2,rows=[3.15,7.05,10.95]
 walling(f,-h,h,base,eave-.6,low)
 const foot=(g:Face,u0:number,u1:number,v0:number)=>{const n=max(1,round((u1-u0)/2.4));for(let i=0;i<n;i++){const t=.93+.12*lot(g.at(u0+i,1),7);b.hue=[t,t*.99,t*.96];g.box(S,u0+(u1-u0)*i/n,u0+(u1-u0)*(i+1)/n,v0,base-.14,-.1,.10,'kblr')}b.hue=undefined;g.box(S,u0-.12,u1+.12,base-.14,base,-.1,.17,'k')}
 foot(f,-h,h,front.ground-.5)
 const pitch=W/5.25;for(let i=0;i<5;i++){const u=(i-2)*pitch;for(const v of rows)light(f,u,v,1.28,v>10?2.35:2.55,low,{fine:true});f.sheet(paint('render',0x43413d),u-.5,1.62,u+.5,2.16,.106)}
 f.box(red(),-h+.6,h-.6,6.50,6.68,0,.07,'k');quoins(f,-h,1,base,eave-.7,low);quoins(f,h,-1,base,eave-.7,low);cornice(f,-h,h,eave,low);for(const s of [-1,1])drain(f,s*(h-1.05),front.ground,eave)
 // The long side towards the court, and the end of the pavilion that stands half a metre before it.
 const out=e<0?0:PI,g=new Face(b,0,0,inner,out),U=(X:number)=>e<0?X:-X,span=(a:number,c:number):[number,number]=>e<0?[a,c]:[-c,-a]
 {const [u0,u1]=span(x,x+deep);walling(g,u0,u1,base,eave-.6,low);foot(g,u0,u1,front.ground-.5);for(let i=0;i<4;i++){const u=U(x+3.4+i*4.0);for(const v of rows)light(g,u,v,1.22,v>10?2.35:2.55,low,{slant:true})}g.box(red(),u0+.6,u1-.6,6.50,6.68,0,.07,'k');quoins(g,u0,1,base,eave-.7,low);quoins(g,u1,-1,base,eave-.7,low);cornice(g,u0,u1,eave,low);drain(g,U(x+5.4),front.ground,eave);drain(g,U(x+15.3),front.ground,eave)}
 const set=.45,w=new Face(b,0,0,inner+e*set,out),bay=[158.6,172.6] as const
 for(const [a,c,n,p] of [[x+deep,bay[0],9,1],[bay[1],X,9,0]] as const){
  const [u0,u1]=span(a,c);walling(w,u0,u1,front.court+.3,eave-.6,low);w.box(S,u0,u1,front.court-.6,front.court+.3,-.1,.09,'k');const d=(c-a)/n
  for(let i=0;i<n;i++){const u=U(a+(i+.5)*d);for(const v of rows)if(!(p&&i===1&&v<5))light(w,u,v,1.16,v>10?2.35:2.55,low,{slant:true});if(i%4===3)drain(w,U(a+(i+1)*d),front.court,eave)}
  w.box(red(),u0,u1,6.50,6.68,0,.06,'k');cornice(w,u0,u1,eave,low);quoins(w,p?(e<0?u0:u1):(e<0?u1:u0),(p?1:-1)*(e<0?1:-1) as 1|-1,base,eave-.7,low)
 }
 // The door of the pavilion with its hood on brackets.
 {const u=U(x+deep+4.9);w.box(S,u-1.15,u+1.15,front.court,6.0,0,.28,'k');w.box(paint('timber',0x2c3b34),u-.62,u+.62,front.court+.25,5.1,.28,.31,'k');w.box(S,u-1.5,u+1.5,5.6,6.1,0,.95,'k')}
 // In the middle of the wing two pairs of white columns, flat against the wall, carry a gable.
 {
  const A=ashlar(),u=U((bay[0]+bay[1])/2),q=(bay[1]-bay[0])/2;w.box(A,u-q,u+q,front.court-.5,eave-1.7,-.2,.12,'k')
  for(const s of [-5.9,-3.7,3.7,5.9]){w.box(A,u+s-.62,u+s+.62,front.court-.4,front.court+1.0,.1,.62,'k');w.box(A,u+s-.52,u+s+.52,front.court+1.0,eave-2.7,.1,.52,'k');for(const [r,y0,y1] of [[.6,eave-2.7,eave-2.45],[.7,eave-2.3,eave-1.95]] as const)w.box(A,u+s-r,u+s+r,y0,y1,.1,r+.02,'k')}
  w.box(A,u-q-.1,u+q+.1,eave-1.95,eave-.7,-.1,.72,'k');for(const v of [3.4,8.6]){const hgt=v<5?3.6:3.1;w.box(paint('render',0xb9b4aa),u-.85,u+.85,v-.6*(v<5?1:0),v+hgt,.1,.16,'k');w.box(A,u-1.2,u+1.2,v+hgt,v+hgt+.4,.1,.4,'k')}
  cornice(w,u-q-.4,u+q+.4,eave,low);pediment(w,A,u-q-.3,u+q+.3,eave+.15,4.1,.8,6,tiles[0])
 }
 // Roofs. Steep stone slates up to a wide flat of lead.
 {const o:Parameters<typeof hip>[1]={u0:-h-.5,u1:h+.5,o0:-deep-.3,o1:.5,v:eave+.1,rise:top-eave,tiles,trim:white(),step:low?1.6:.42,flat:.46};hip(f,o)}
 const lie=(a:number,c:number)=>{const z=(d:number)=>inner+e*(set-.5+d),P=(X:number,y:number,d:number):P3=>[X,y,z(d)],s=5.2;courses(b,tiles,...(e<0?[P(a,eave+.1,0),P(c,eave+.1,0),P(c,top-.2,-0+s),P(a,top-.2,s)]:[P(c,eave+.1,0),P(a,eave+.1,0),P(a,top-.2,s),P(c,top-.2,s)]) as [P3,P3,P3,P3],low?1.6:.42,undefined,.05,low?undefined:mossy)
  const far=13.4;b.quad(lead(),...(e<0?[P(a,top-.2,s),P(c,top-.2,s),P(c,top,far-s),P(a,top,far-s)]:[P(c,top-.2,s),P(a,top-.2,s),P(a,top,far-s),P(c,top,far-s)]) as [P3,P3,P3,P3]);b.quad(tiles[1],...(e<0?[P(c,eave,far),P(a,eave,far),P(a,top,far-s),P(c,top,far-s)]:[P(a,eave,far),P(c,eave,far),P(c,top,far-s),P(a,top,far-s)]) as [P3,P3,P3,P3])
 }
 lie(x+deep-4,X+8)
 // The outer walls are never seen from the ring: plain brick, so that no light falls through.
 {const y=inner+e*W,q=inner+e*13.9,o=new Face(b,0,0,y,e<0?PI:0),[u0,u1]=e<0?[-(x+deep),-x]:[x,x+deep];o.sheet(brick(),u0,0,u1,eave);const p=new Face(b,0,0,q,e<0?PI:0),[a,c]=e<0?[-X-9,-(x+deep)]:[x+deep,X+9];p.sheet(brick(),a,0,c,eave);new Face(b,x+deep,0,(y+q)/2,PI/2).sheet(brick(),-abs(y-q)/2,0,abs(y-q)/2,eave)}
 // Dormers: three with gables on the front, a close white row along the court.
 const at=.30;for(let i=-1;i<2;i++)dormer(f,i*pitch*.98,eave+.20,-at+.62,low,true)
 for(let i=0;i<3;i++)dormer(g,U(x+6.6+i*4.0),eave+.55,-at+.35,low,false);for(const [a,c,n] of [[x+deep,bay[0],9],[bay[1],X,9]] as const)for(let i=0;i<n;i++)dormer(w,U(a+(i+.5)*(c-a)/n),eave+.55,-at+.35,low,false)
 // Four stacks stand on the front pavilion, then two pairs side by side, then a broad one where the ranges meet.
 const Z=(d:number)=>inner+e*d;for(const X of [115.6,121.2])for(const d of [7.1,10.3])stack(b,X,Z(d),top-.3,X>120?25.1:25.9,1.12,1.5,low);for(const X of [152,181.5])for(const d of [5.6,8.0])stack(b,X,Z(d),top-.3,25.6,1.15,1.6,low);stack(b,213,Z(6.4),top-.6,24.6,2.6,1.5,low)
}
// ---------------------------------------------------------------- the low ranges beside the wings
function aside(k:Work,e:-1|1){
 const {b,low}=k,x=110.6,f=new Face(b,x,0,0,-PI/2),S=stone(),g0=1.5,tiles=slates(),link=e<0?[-43.5,-30.6]:[74.1,87.5],house=e<0?[-94,-43.5]:[87.5,138],eave=8.5,W=white()
 // One storey and a flat roof between the wing and the house, with a yellow door.
 {const [u0,u1]=link,F=f.turned(0,0,-.8,0);walling(F,u0,u1,2.3,5.5,low);F.box(S,u0,u1,g0-.6,2.3,-.1,.08,'k');F.box(W,u0,u1,5.35,5.7,-.1,.3,'k');b.quad(lead(),F.at(u0,5.7,.3),F.at(u1,5.7,.3),F.at(u1,5.9,-9),F.at(u0,5.9,-9));F.turned(0,0,-9,PI).sheet(brick(),-u1,0,-u0,5.8)
  // White posts between tall windows, six openings, one of them the yellow door.
  const n=6,d=(u1-u0-.8)/n;for(let i=0;i<=n;i++)F.box(S,u0+.4+i*d-.17,u0+.4+i*d+.17,g0,5.35,0,.20,'k')
  for(let i=0;i<n;i++){const u=u0+.4+(i+.5)*d;if(i===(e<0?4:1)){F.box(S,u-.80,u+.80,g0,4.75,0,.10,'k');F.box(paint('timber',0xb8782e),u-.56,u+.56,g0,4.35,.10,.14,'k')}else light(F,u,2.75,1.05,2.15,low)}
 }
 // The house: two floors, a gable in the middle that stands a little forward, hipped slates with dormers, chimneys.
 const [u0,u1]=house,m=(u0+u1)/2,half=(u1-u0)/2,q=5.6,D=15
 walling(f,u0,u1,2.3,eave-.5,low);f.box(S,u0,u1,g0-.6,2.3,-.1,.10,'k');quoins(f,u0,1,2.3,eave-.6,low);quoins(f,u1,-1,2.3,eave-.6,low);cornice(f,u0,u1,eave,low)
 // One tall storey, four windows and four dormers on each side.
 const pitch=(half-q)/4.25;for(const s of [-1,1])for(let i=0;i<4;i++){const u=m+s*(q+(i+.62)*pitch);light(f,u,3.35,1.36,3.0,low,{fine:true});dormer(f,u,eave+.40,.05,low,true);if(i===1)drain(f,u+s*pitch/2,g0,eave)}
 {
  // The middle is a storey higher: tall windows under three with round heads, and a gable of brick in a white frame.
  const F=f.turned(0,0,.7,0),up=eave+3.6,R=red(),r=.68;walling(F,m-q,m+q,2.3,up-.5,low);for(const s of [-1,1]){F.turned(m+s*q,0,0,s*PI/2).sheet(brick(),s<0?-6:0,g0,s<0?0:6,up);quoins(F,m+s*q,-s as 1|-1,2.3,up-.6,low)}F.box(S,m-q,m+q,g0-.6,2.3,-.7,.1,'k');cornice(F,m-q,m+q,up,low)
  pediment(F,W,m-q-.2,m+q+.2,up+.1,3.1,.35,8,tiles[0]);b.tri(brick(),F.at(m-q+.5,up+.32,.20),F.at(m+q-.5,up+.32,.20),F.at(m,up+2.95,.20));if(!low)F.box(S,m-.5,m+.5,up+1.0,up+2.0,.18,.26,'k')
  for(const i of [-1,0,1]){const u=m+i*3.35,y=eave+1.55,n=low?6:10;if(i||e<0)light(F,u,3.35,1.36,3.0,low,{fine:true});F.box(S,u-r-.14,u+r+.14,7.55,7.7,0,.15,'k');for(const s of [-1,1])F.sheet(R,min(u+s*r,u+s*(r+.3)),7.7,max(u+s*r,u+s*(r+.3)),y,.06,'v')
   const t=.6+.5*lot(F.at(u,1),6);b.hue=[t,t*1.02,t*1.05];F.sheet(pane(),u-r,7.7,u+r,y,.05);for(let j=0;j<n;j++){const a=PI*j/n,c=PI*(j+1)/n,P=(k_:number,w:number,o:number)=>F.at(u-k_*cos(w),y+k_*sin(w),o);b.hue=[t,t*1.02,t*1.05];b.tri(pane(),F.at(u,y,.05),P(r,c,.05),P(r,a,.05));b.hue=undefined;b.quad(R,P(r,a,.06),P(r,c,.06),P(r+.3,c,.06),P(r+.3,a,.06));b.quad(W,P(r-.10,a,.09),P(r-.10,c,.09),P(r,c,.09),P(r,a,.09))}
   if(!low){for(const p of [-.23,.23])F.box(W,u+p-.022,u+p+.022,7.7,y+.6,.05,.11,'ktb');for(const v of [8.25,8.85,9.45,10.05])F.box(W,u-r,u+r,v-.02,v+.02,.05,.11,'klr')}}
  if(e>0){F.box(S,m-1.1,m+1.1,g0,5.6,0,.3,'k');F.box(paint('timber',0xa8752f),m-.65,m+.65,g0+.2,4.9,.3,.34,'k')}
 }
 hip(f,{u0:u0-.5,u1:u1+.5,o0:-D,o1:.5,v:eave+.1,rise:4.9,tiles,trim:W,step:low?1.6:.42,flat:.12});for(const s of [-1,1]){f.turned(s<0?u0:u1,0,0,s*PI/2).sheet(brick(),s<0?-D:0,0,s<0?0:D,eave);for(const t of [.30,.74])stack(b,x+7.2,m+s*half*t,eave+4.4,eave+9.6,1.3,2.5,low)}
 f.turned(0,0,-D,PI).sheet(brick(),-u1,0,-u0,eave)
}
export function hospital(k:Work){for(const e of [-1,1] as const){wing(k,e);aside(k,e)}range(k)}
