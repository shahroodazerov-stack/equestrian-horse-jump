// The Royal Hospital, Chelsea, as one sees it over the ring: two wings of dark brick that hold a court open to the river, the
// long range with the hall and the chapel behind it, and the low ranges on both sides. Worked out from photograph 0477 with its
// camera solved, from a picture out of the air and from the map (arenas/real/london/venue.md). Metres of the ring, so the
// front stands 86 metres behind the boards on the right.
import {Body,type P3} from './body'
import {Face,courses,dial,gable,hip} from './joinery'
import {lot} from './lived'
import {column,pediment} from './masonry'
import type {Work} from './parts'
import {ease,ripple} from './sward'
import {paint} from './surfaces'

const {PI,abs,max,min,round,sin,cos}=Math
const brick=()=>paint('brick',0x6e6157),red=()=>paint('brick',0x965843),stone=()=>paint('stone',0xbab5ab),ashlar=()=>paint('render',0xb5afa3),shade=()=>paint('render',0xa39c90),white=()=>paint('timber',0xc8c3b7),lead=()=>paint('zinc',0x7f878c),pipe=()=>paint('steel',0x2a2b2d),blind=()=>paint('canvas',0xbdb6a8)
const slates=()=>[paint('stoneslate',0x857d6f),paint('stoneslate',0x7e7669),paint('stoneslate',0x8b8375)],pane=()=>paint('glass',0x3a444a)
// The ground of the forecourt, of the court, and the lines of the wings over it.
export const front={x:109.75,west:[-30.6,-13.1],east:[56.6,74.1],wing:204.25,ground:1.5,court:2.4,plinth:2.6,eave:14.7,top:20.7}
const base=front.plinth
// Three hundred years of coal smoke. The brick came from many kilns and was mended in patches; it is dark under the eaves and
// along the pipes, and pale where the rain has washed the lime out of the joints.
const smoked=(u:number,v:number,top:number):P3=>{const n=ripple(u*.19+7,v*.33+3),m=ripple(u*.8+31,v*.9+5),k=(.80+.30*n+.18*m)*(1-.24*ease(top-2.6,top,v))*(1-.12*ease(3,0,v-base));return [k*(1.0+.07*m),k*(1-.015*m),k*(.98-.05*m+.05*n)]}
function walling(f:Face,u0:number,u1:number,v0:number,v1:number,low:boolean){
 const {b}=f,m=brick();if(low){f.sheet(m,u0,v0,u1,v1);return}
 const nu=max(1,round((u1-u0)/2.6)),nv=max(1,round((v1-v0)/2.0)),l=f.way(1,0),n=f.way(0,0,1)
 b.wall(m,f.yaw,f.at(u0,v0),f.at(u1,v0),f.y+v0,f.y+v1,l)
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const [a,c]=[i,i+1].map(q=>u0+(u1-u0)*q/nu),[d,e]=[j,j+1].map(q=>v0+(v1-v0)*q/nv),A=f.at(a,d),B=f.at(c,d),C=f.at(c,e),D=f.at(a,e),x=smoked(a+f.x,d,v1),y=smoked(c+f.x,d,v1),t=smoked(c+f.x,e,v1),q=smoked(a+f.x,e,v1);b.tri(m,A,B,C,l,n,n,n,[x,y,t]);b.tri(m,A,C,D,l,n,n,n,[x,t,q])}
}
// A sash in its frame (its layers lie further apart than the joiner made them: from two hundred metres the depth of the picture
// can't tell two centimetres), in a surround of soft red brick with a flat arch. Behind most
// of them hangs a white blind, let down as somebody liked it.
function light(f:Face,u:number,v:number,w:number,h:number,low:boolean,o:{fine?:boolean,arch?:boolean,lift?:number,slant?:boolean}={}){
 const {b}=f,W=white(),R=red(),G=pane(),s=lot(f.at(u,v),3),t=lot(f.at(u,v),4),e=o.slant?.36:.27
 // The red of the surround: sides in long and short bricks, the arch over it.
 for(const k of [-1,1]){const a=u+k*w/2,c=a+k*e;f.sheet(R,min(a,c),v-.04,max(a,c),v+h+.06,.06,'v')}
 b.quad(R,f.at(u-w/2-e*.9,v+h+.06,.064),f.at(u+w/2+e*.9,v+h+.06,.064),f.at(u+w/2+e*1.15,v+h+.52,.064),f.at(u-w/2-e*1.15,v+h+.52,.064),f.way(0,1))
 // The sides along the court are only ever seen at a slant. There a window lies behind the edge of its brick: a pale blade, half of it dark
 // where no blind hangs, and no frame that stands out.
 if(o.slant){const y=s<.30?v+h-.06:s<.62?v+h*(.30+.4*t):v,q=.86+.12*t,k=.7+.6*t;b.hue=[q,q*.985,q*.95];f.sheet(W,u-w/2+.10,y,u+w/2-.10,v+h-.04,.115);b.hue=undefined;if(y>v){b.hue=[k*.62,k*.60,k*.58];f.sheet(G,u-w/2+.10,v+.04,u+w/2-.10,y,.115);b.hue=undefined}return}
 f.box(stone(),u-w/2-.12,u+w/2+.12,v-.13,v,0,.16,'k')
 f.box(W,u-w/2,u-w/2+.11,v,v+h,0,.13,'ktb');f.box(W,u+w/2-.11,u+w/2,v,v+h,0,.13,'ktb');f.box(W,u-w/2,u+w/2,v+h-.10,v+h,0,.13,'klr');f.box(W,u-w/2,u+w/2,v,v+.09,0,.13,'klr')
 const a=u-w/2+.11,c=u+w/2-.11,y0=v+.09,y1=v+h-.10,down=s<.30?0:s<.62?.35+.5*t:1,y=y1-(y1-y0)*down,k=.45+.75*t
 if(down>0){const q=.80+.18*t;b.hue=[q,q*(.99-.02*s),q*(.95-.06*s)];f.sheet(blind(),a,y,c,y1,.064);b.hue=undefined}
 if(down<1){b.hue=[k,k*1.03,k*1.07];f.sheet(G,a,y0,c,y,.06);b.hue=undefined}
 f.box(W,a,c,(y0+y1)/2-.035,(y0+y1)/2+.035,.06,.125,'klr');if(low)return
 b.hue=[.80,.80,.79];for(let i=1;i<3;i++){const p=a+(c-a)*i/3;f.box(W,p-.022,p+.022,y0,y1,.06,.115,'ktb')}
 for(const t of o.fine?[.25,.75]:[.17,.33,.67,.83]){const p=y0+(y1-y0)*t;f.box(W,a,c,p-.02,p+.02,.06,.115,'klr')}b.hue=undefined
}
// Long and short stones at a corner, by turns.
const quoins=(f:Face,u:number,s:1|-1,v0:number,v1:number,low:boolean)=>{const n=low?1:round((v1-v0)/.44),S=ashlar();for(let i=0;i<n;i++){const w=low?.6:i%2?.78:.46,t=.92+.14*lot(f.at(u,v0+i),5);f.b.hue=[t,t*.985,t*.95];f.box(S,min(u,u+s*w),max(u,u+s*w),v0+(v1-v0)*i/n+.015,v0+(v1-v0)*(i+1)/n-.015,-.02,.05,'k')}f.b.hue=undefined}
// The white cornice of wood with its blocks, and the gutter on it.
function cornice(f:Face,u0:number,u1:number,v:number,low:boolean){
 const W=white(),{b}=f;f.sheet(W,u0,v-.7,u1,v+.1,.03);f.box(W,u0,u1,v-.72,v-.42,0,.14,'k');f.box(W,u0-.5,u1+.5,v-.24,v-.06,0,.62,'k');f.box(W,u0-.6,u1+.6,v-.06,v+.12,0,.74,'k')
 if(!low){const n=round((u1-u0)/.75);for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;f.box(W,u-.10,u+.10,v-.40,v-.24,.12,.56,'kt')}}else b.quad(W,f.at(u0,v-.42,.14),f.at(u1,v-.42,.14),f.at(u1,v-.24,.62),f.at(u0,v-.24,.62))
}
const drain=(f:Face,u:number,v0:number,v1:number)=>{f.box(pipe(),u-.065,u+.065,v0,v1-.55,.03,.16,'kb');f.box(pipe(),u-.15,u+.15,v1-.75,v1-.45,.02,.24,'k')}
// A stack of the chimneys: tall, oblong, with a waist of thin bands and pots nobody sees from below.
function stack(b:Body,x:number,z:number,y0:number,y1:number,w:number,d:number,low:boolean){
 const f=new Face(b,x,0,z,-PI/2),m=paint('brick',0x5d534b);for(const [a,c,k,g] of [[y0-1.2,y0+.5,1.06,.10],[y0+.5,y1-1.0,1,0],[y1-1.02,y1-.72,.86,.09],[y1-.74,y1-.42,.70,.12],[y1-.44,y1-.12,.60,.16],[y1-.14,y1,.5,.12]] as const){const t=k*(.80+.30*lot([x,a,z]));b.hue=[t,t*.97,t*.94];f.box(m,-w/2-g,w/2+g,a,c,-d/2-g,d/2+g,'b')}b.hue=undefined
}
function dormer(f:Face,u:number,v:number,o:number,low:boolean,gabled:boolean){
 const {b}=f,W=white(),w=.62,h=1.95;f.box(W,u-w-.16,u+w+.16,v,v+h+.1,o-2.6,o,'kb')
 const k=.5+.7*lot(f.at(u,v),2),y=v+h-.06-(h-.22)*(.42+.5*lot(f.at(u,v),6));b.hue=[k,k*1.02,k*1.05];f.sheet(pane(),u-w+.04,v+.16,u+w-.04,y,o+.05);b.hue=undefined;f.sheet(blind(),u-w+.04,y,u+w-.04,v+h-.06,o+.05)
 if(!low){for(const p of [-.2,.2])f.box(W,u+p*w*1.6-.025,u+p*w*1.6+.025,v+.16,v+h-.06,o+.05,o+.11,'ktb');f.box(W,u-w,u+w,v+h*.52,v+h*.52+.06,o+.05,o+.12,'klr')}
 if(gabled){for(const s of [-1,1])b.quad(slates()[1],...(s<0?[f.at(u-w-.34,v+h,o-2.6),f.at(u-w-.34,v+h,o+.2),f.at(u,v+h+.62,o+.2),f.at(u,v+h+.62,o-2.6)]:[f.at(u+w+.34,v+h,o+.2),f.at(u+w+.34,v+h,o-2.6),f.at(u,v+h+.62,o-2.6),f.at(u,v+h+.62,o+.2)]) as [P3,P3,P3,P3]);b.tri(W,f.at(u-w-.3,v+h,o+.17),f.at(u+w+.3,v+h,o+.17),f.at(u,v+h+.56,o+.17));f.box(W,u-w-.34,u+w+.34,v+h-.02,v+h+.1,o-.1,o+.22,'k')}
 else f.box(lead(),u-w-.30,u+w+.30,v+h+.06,v+h+.2,o-3.0,o+.24,'k')
}
// What rain, lichen and soot have made of three hundred years of stone slates.
const mossy=(p:P3):P3=>{const n=ripple(p[2]*.21+p[0]*.17,p[1]*.8+3),m=ripple(p[2]*.9+p[0]*.8+9,p[1]*2.1),g=ripple(p[2]*3.1+p[0]*2.7+4,p[1]*5.3),k=.80+.30*n+.10*m+.04*g;return [k*(1.03+.06*n),k,k*(.92-.08*n)]}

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
// ---------------------------------------------------------------- hall, chapel and what stands between them
function range(k:Work){
 const {b,low}=k,{wing:X,eave,court}=front,z0=front.west[1]-.45,z1=front.east[0]+.45,mid=22.7,f=new Face(b,X,0,mid,-PI/2),S=stone(),W=white(),v=eave-.4,tiles=slates(),B=brick()
 const L=z0-mid,R=z1-mid,p=6.8
 for(const [a,c,e] of [[L,-p,-1],[p,R,1]] as const){
  walling(f.turned(0,0,-.34,0),a,c,court,v-.6,low);cornice(f,a,c,v,low)
  // Seven tall windows with round heads, a red panel over each of them.
  const n=7,d=(c-a)/n;for(let i=0;i<n;i++){
   const u=a+(i+.5)*d,r=.92,y0=6.95,y1=10.0,q=low?6:12
   for(const s of [-1,1])f.sheet(red(),min(u+s*r,u+s*(r+.42)),y0,max(u+s*r,u+s*(r+.42)),y1,.06,'v')
   const g=.55+.5*lot(f.at(u,1),6);b.hue=[g*1.1,g*1.14,g*1.2];f.sheet(pane(),u-r,y0,u+r,y1,-.2)
   for(let j=0;j<q;j++){const t=PI*j/q,w=PI*(j+1)/q,P=(k_:number,a_:number,o:number)=>f.at(u-k_*cos(a_),y1+k_*sin(a_),o);b.hue=[g*1.1,g*1.14,g*1.2];b.tri(pane(),f.at(u,y1,-.2),P(r,w,-.2),P(r,t,-.2));b.hue=undefined;b.quad(red(),P(r,t,.06),P(r,w,.06),P(r+.42,w,.06),P(r+.42,t,.06))}
   b.hue=undefined;if(!low){for(const s of [-.31,.31])f.box(W,u+s*2*r*.5-.03,u+s*2*r*.5+.03,y0,y1+.8,.06,.12,'ktb');for(let j=1;j<5;j++)f.box(W,u-r,u+r,y0+j*(y1-y0)/4-.02,y0+j*(y1-y0)/4+.02,.06,.115,'klr')}
   f.box(S,u-r-.2,u+r+.2,y0-.14,y0,0,.12,'k');f.box(red(),u-1.1,u+1.1,11.75,13.05,0,.09,'k')
   if(i&&i%3===0)drain(f,a+i*d,court,v)
  }
  // The covered walk before them on pairs of columns, words cut into its beam, oak panels and benches at the back.
  const D=3.0,g=f.turned(0,0,D,0),y=5.75,Q=(c-a);g.box(S,a,c,y,6.72,-.55,.0,'k');g.box(S,a-.05,c+.05,6.72,6.9,-.6,.18,'k');b.quad(lead(),f.at(a,6.9,D),f.at(c,6.9,D),f.at(c,7.15,0),f.at(a,7.15,0));f.box(paint('timber',0x7d5636),a,c,court,4.5,0,.16,'k');f.sheet(paint('render',0xb9ae98),a,4.5,c,y,.0);f.box(paint('timber',0x5d422c),a+.4,c-.4,court+.4,court+.52,.12,.62,'k')
  for(let i=0;i<=n;i++){const u=a+.35+(Q-.7)*i/n;for(const s of i===0||i===n?[0]:[-.27,.27])column(b,S,...g.at(u+s,court,-.28),y-court,.17,true)}
  const text=e<0?'IN SUBSIDIUM ET LEVAMEN EMERITORUM SENIO BELLOQUE FRACTORUM':'CONDIDIT CAROLUS SECUNDUS  AUXIT JACOBUS SECUNDUS  PERFECERE',face=k.print.face('beam'+e,1400,48,(c_,w,h)=>{c_.fillStyle='#cfc8b8';c_.fillRect(0,0,w,h);c_.fillStyle='#4d463b';c_.textAlign='center';c_.textBaseline='middle';c_.font='600 34px "EB Garamond",serif';c_.letterSpacing='3px';c_.fillText(text,w/2,h*.55,w*.96)})
  k.print.quad(g.at(a+.3,y+.2,.06),g.at(c-.3,y+.2,.06),g.at(c-.3,y+.78,.06),g.at(a+.3,y+.78,.06),face)
 }
 // The great porch: four Doric columns, the beam, the gable with its clock.
 {
  // It is three metres deep: the wall behind lies in its shade, with niches, two low doors and the tall window over the middle one.
  const A=ashlar(),C=shade(),out=2.7,g=f.turned(0,0,out,0),top=12.65,black_=paint('glass',0x353b40);f.box(C,-p,p,court,v,-.1,.06,'k');for(const s of [-1,1]){f.box(A,s<0?-p:p-.7,s<0?-p+.7:p,court,top,0,1.0,'k')}
  for(const u of [-5.6,-2.45,2.45,5.6]){g.box(A,u-.85,u+.85,court,court+.5,-.85,.85,'b');b.turn(A,...((q:P3)=>[q[0],q[2]] as const)(g.at(u,0,0)),[[.86,court+.5],[.86,court+.66],[.76,court+.76],[.76,court+3.4],[.63,top-.75],[.68,top-.68],[.68,top-.55],[.84,top-.36],[.84,top-.28]],low?8:18);g.box(A,u-.84,u+.84,top-.28,top,-.84,.84,'b')}
  g.box(A,-p-.1,p+.1,top,v-.55,-out-.1,.72,'k');f.sheet(paint('render',0x6e685e),-p,top-.7,p,top,.09);if(!low)for(let i=0;i<17;i++){const u=-p+.3+i*(2*p-.6)/16;g.box(A,u-.16,u+.16,top+.42,top+1.0,.72,.78,'k')}
  f.box(A,-1.95,1.95,court,8.25,.06,.20,'k');f.sheet(paint('timber',0x5a3b2e),-1.45,court,-.25,7.7,.28);f.sheet(paint('render',0x1f1b18),-.25,court,1.45,7.7,.28);f.box(A,-1.75,1.75,8.6,12.35,.06,.20,'k');f.sheet(black_,-1.42,8.9,1.42,12.1,.28);if(!low){for(const u of [-.72,0,.72])f.box(A,u-.05,u+.05,8.9,12.1,.28,.36,'k');for(const y of [9.7,10.5,11.3])f.box(A,-1.42,1.42,y-.04,y+.04,.28,.36,'k')}
  for(const s of [-1,1]){const u=s*4.02;f.box(C,u-.85,u+.85,8.9,12.1,.06,.15,'k');f.sheet(paint('render',0x9c958a),u-.68,9.05,u+.68,11.95,.22);f.box(C,u-.85,u+.85,5.2,7.6,.06,.15,'k');f.sheet(paint('render',0x968f84),u-.62,5.3,u+.62,7.2,.22);f.box(A,u-.62,u+.62,court,4.35,.06,.16,'k');f.sheet(paint('timber',0x3b2a22),u-.45,court,u+.45,4.1,.24)}
  cornice(g,-p-.2,p+.2,v+.15,low);pediment(g,A,-p-.2,p+.2,v+.3,4.05,.62,9,tiles[0]);b.tri(shade(),g.at(-p+.9,v+.42,.40),g.at(p-.9,v+.42,.40),g.at(0,v+3.75,.40));dial(k,g,0,v+1.95,1.0,low,paint('zinc',0xb58f3e),'#2a2520','#d9cfae')
 }
 // Its roof, the lantern over the middle of it.
 {const q=X-.5,r=X+9.2,t=X+19,P=(x:number,y:number,z:number):P3=>[x,y,z];courses(b,tiles,P(q,v+.1,z0-1),P(q,v+.1,z1+1),P(r,20.1,z1+4),P(r,20.1,z0-4),low?1.6:.42,undefined,.05,low?undefined:mossy);b.quad(tiles[1],P(t,v,z1),P(t,v,z0),P(r,20.1,z0-4),P(r,20.1,z1+4));b.bar(lead(),P(r,20.18,z0-4),P(r,20.18,z1+4),.5,.22);new Face(b,X+18.5,0,mid,PI/2).sheet(B,-R-12,0,-L+12,v)
  // A gable of slates runs from the porch into the ridge.
  gable(f,{u0:-7,u1:7,v:v+.35,rise:4.2,deep:9.4,over:.25,tiles,trim:lead(),step:low?1.6:.6})}
 lantern(b,X+9.4,20.0,mid,low)
}
// Two storeys and a dome of lead with ribs. Below, a pair of pilasters at each corner with a tall opening between them; the beam breaks
// forward over the pairs and carries an urn on each; above it a low drum with round-headed lights.
function lantern(b:Body,x:number,y:number,z:number,low:boolean){
 const S=ashlar(),C=shade(),L=paint('zinc',0x70777c),R=paint('zinc',0x9aa1a5),G=paint('zinc',0xcf9f3e),dark=paint('render',0x34383b),h=1.72
 for(let i=0;i<4;i++){
  const f=new Face(b,x,y,z,-PI/2+i*PI/2);f.box(S,-h-.42,h+.42,-1.4,.9,0,h+.42,'k');f.box(S,-h-.50,h+.50,.9,1.12,0,h+.52,'k');f.box(C,-h,h,1.1,6.5,0,h,'k')
  for(const s of [-1,1]){for(const e of [.02,.72])f.box(S,s*(h-e)-.21,s*(h-e)+.21,1.1,5.7,h,h+.34,'klr');f.box(S,s*(h-.36)-.66,s*(h-.36)+.66,5.7,6.05,h-.1,h+.42,'klrb');f.box(S,s*(h-.36)-.80,s*(h-.36)+.80,6.28,6.62,h-.1,h+.62,'klrbt')}
  f.box(S,-h,h,5.7,6.05,0,h+.12,'k');f.box(S,-h-.2,h+.2,6.28,6.62,0,h+.30,'kbt');f.box(dark,-h-.3,h+.3,6.05,6.28,0,h+.06,'k')
  // The opening: a frame, dark behind the louvres, a panel under it.
  f.box(S,-.62,.62,2.5,5.3,h,h+.16,'k');f.sheet(dark,-.44,2.7,.44,5.1,h+.24);if(!low)for(let j=0;j<7;j++)f.box(C,-.44,.44,2.76+j*.34,2.90+j*.34,h+.24,h+.36,'kb');f.sheet(dark,-.5,1.9,.5,2.12,h+.10)
  f.box(S,-h+.10,h-.10,6.62,8.35,0,h-.10,'k');f.sheet(dark,-.52,7.05,.52,7.85,h-.02);for(const s of [-1,1])f.box(S,s*(h-.35)-.26,s*(h-.35)+.26,6.62,8.1,h-.12,h+.12,'klr');f.box(S,-h-.08,h+.08,8.10,8.40,0,h+.20,'kbt')
 }
 if(!low)for(const e of [-1,1])for(const g of [-1,1])b.turn(S,x+e*(h+.18),z+g*(h+.18),[[.16,y+6.62],[.07,y+6.8],[.22,y+7.1],[.20,y+7.3],[.09,y+7.42],[0,y+7.6]],7)
 b.turn(L,x,z,[[1.86,y+8.38],[1.90,y+9.0],[1.80,y+9.8],[1.50,y+10.7],[1.02,y+11.35],[.50,y+11.75],[.34,y+11.95],[.34,y+12.3],[.40,y+12.36],[.14,y+12.6]],low?10:24)
 if(!low)for(let i=0;i<12;i++){const a=i*PI/6+.13;b.pipe(R,[[1.88,8.4],[1.93,9.0],[1.83,9.8],[1.53,10.7],[1.05,11.37],[.52,11.77]].map(([r,h_])=>[x+r*sin(a),y+h_,z+r*cos(a)] as P3),.055,4)}
 b.turn(G,x,z,Array.from({length:7},(_,i)=>[.36*sin(PI*i/6),y+12.95-.36*cos(PI*i/6)] as [number,number]),10);b.pipe(dark,[[x,y+13.2,z],[x,y+16.6,z]],.07,5);b.bar(dark,[x,y+14.3,z-.55],[x,y+14.3,z+.55],.09,.09);b.leaf(G,[x,y+15.6,z-.1],[x,y+15.6,z+.75],[x,y+15.95,z+.6],[x,y+15.95,z-.1])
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
