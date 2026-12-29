// What the mason, the joiner and the tiler of the Royal Hospital made over and over: walls of smoked brick, sashes, corners of long and
// short stones, the white cornice, chimneys, dormers. The wings use them, and the hall with the chapel between the wings.
import {Body,type P3} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {ease,ripple} from './sward'
import {paint} from './surfaces'

const {PI,max,min,round}=Math
export const brick=()=>paint('brick',0x5c4a40),red=()=>paint('brick',0x965843),stone=()=>paint('stone',0xbab5ab),ashlar=()=>paint('precast',0xbab3a2),shade=()=>paint('render',0xa39c90),white=()=>paint('timber',0xc5c2ba),lead=()=>paint('zinc',0x7f878c),dull=()=>paint('precast',0x8b8d88),pipe=()=>paint('steel',0x2a2b2d),blind=()=>paint('canvas',0xbbbbb6)
export const slates=()=>[paint('stoneslate',0x807868),paint('stoneslate',0x7b7364),paint('stoneslate',0x847c6c)],pane=()=>paint('glass',0x3a444a)
// The ground of the forecourt, of the court, and the lines of the wings over it.
export const front={x:109.75,west:[-30.6,-13.1],east:[56.6,74.1],wing:204.25,ground:1.5,court:2.4,plinth:2.6,eave:14.7,top:20.7}
export const base=front.plinth
// Three hundred years of coal smoke. The brick came from many kilns and was mended in patches; it is dark under the eaves and
// along the pipes, and pale where the rain has washed the lime out of the joints.
export const smoked=(u:number,v:number,top:number):P3=>{const n=ripple(u*.19+7,v*.33+3),m=ripple(u*.8+31,v*.9+5),k=(.60+.25*n+.16*m)*(1-.24*ease(top-2.6,top,v))*(1-.12*ease(3,0,v-base));return [k*(1.0+.07*m),k*(1-.015*m),k*(.98-.05*m+.05*n)]}
export function walling(f:Face,u0:number,u1:number,v0:number,v1:number,low:boolean){
 const {b}=f,m=brick();if(low){f.sheet(m,u0,v0,u1,v1);return}
 const nu=max(1,round((u1-u0)/2.6)),nv=max(1,round((v1-v0)/2.0)),l=f.way(1,0),n=f.way(0,0,1)
 b.wall(m,f.yaw,f.at(u0,v0),f.at(u1,v0),f.y+v0,f.y+v1,l)
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const [a,c]=[i,i+1].map(q=>u0+(u1-u0)*q/nu),[d,e]=[j,j+1].map(q=>v0+(v1-v0)*q/nv),A=f.at(a,d),B=f.at(c,d),C=f.at(c,e),D=f.at(a,e),x=smoked(a+f.x,d,v1),y=smoked(c+f.x,d,v1),t=smoked(c+f.x,e,v1),q=smoked(a+f.x,e,v1);b.tri(m,A,B,C,l,n,n,n,[x,y,t]);b.tri(m,A,C,D,l,n,n,n,[x,t,q])}
}
// A sash in its frame (its layers lie further apart than the joiner made them: from two hundred metres the depth of the picture
// can't tell two centimetres), in a surround of soft red brick with a flat arch. Behind most
// of them hangs a white blind, let down as somebody liked it.
export function light(f:Face,u:number,v:number,w:number,h:number,low:boolean,o:{fine?:boolean,arch?:boolean,lift?:number,slant?:boolean}={}){
 const {b}=f,W=white(),R=red(),G=pane(),s=lot(f.at(u,v),3),t=lot(f.at(u,v),4),e=o.slant?.20:.27
 if(o.slant)b.hue=[.66,.62,.62]
 // The red of the surround: sides in long and short bricks, the arch over it.
 for(const k of [-1,1]){const a=u+k*w/2,c=a+k*e;f.sheet(R,min(a,c),v-.04,max(a,c),v+h+.06,.06,'v')}
 b.quad(R,f.at(u-w/2-e*.9,v+h+.06,.064),f.at(u+w/2+e*.9,v+h+.06,.064),f.at(u+w/2+e*1.15,v+h+.52,.064),f.at(u-w/2-e*1.15,v+h+.52,.064),f.way(0,1));b.hue=undefined
 // The sides along the court are only ever seen at a slant. There a window lies behind the edge of its brick: a pale blade, half of it dark
 // where no blind hangs, and no frame that stands out.
 if(o.slant){const y=s<.30?v+h-.10:s<.62?v+h*(.30+.4*t):v+.08,q=.38+.16*t,k=.7+.6*t,a=u-w/2,c=u+w/2
  b.hue=[q,q*.99,q*.97];f.sheet(W,a+.10,y,c-.10,v+h-.08,.03);b.hue=undefined;if(y>v+.1){b.hue=[k*.62,k*.62,k*.63];f.sheet(G,a+.10,v+.08,c-.10,y,.03)}
  // The frame lies no further out than the brick: one that stood out hid the red from everybody who looks along the wall.
  b.hue=[.70,.70,.70];for(const [x0,x1] of [[a,a+.12],[c-.12,c]] as const)f.box(W,x0,x1,v,v+h,.0,.055,'ktb');f.box(W,a,c,v+h-.10,v+h,.0,.055,'klr');f.box(W,a,c,v,v+.10,.0,.055,'klr');f.box(W,a,c,v+h*.5-.05,v+h*.5+.05,.03,.06,'klr');if(!low)f.box(W,u-.03,u+.03,v,v+h,.03,.055,'ktb');b.hue=undefined
  f.box(stone(),a-.10,c+.10,v-.12,v,0,.16,'k');return}
 f.box(stone(),u-w/2-.12,u+w/2+.12,v-.13,v,0,.16,'k')
 f.box(W,u-w/2,u-w/2+.11,v,v+h,0,.13,'ktb');f.box(W,u+w/2-.11,u+w/2,v,v+h,0,.13,'ktb');f.box(W,u-w/2,u+w/2,v+h-.10,v+h,0,.13,'klr');f.box(W,u-w/2,u+w/2,v,v+.09,0,.13,'klr')
 const a=u-w/2+.11,c=u+w/2-.11,y0=v+.09,y1=v+h-.10,down=s<.30?0:s<.62?.35+.5*t:1,y=y1-(y1-y0)*down,k=.45+.75*t
 if(down>0){const q=.80+.18*t;b.hue=[q,q*(1-.02*s),q*(.99-.05*s)];f.sheet(blind(),a,y,c,y1,.064);b.hue=undefined}
 if(down<1){b.hue=[k,k*1.03,k*1.07];f.sheet(G,a,y0,c,y,.06);b.hue=undefined}
 f.box(W,a,c,(y0+y1)/2-.035,(y0+y1)/2+.035,.06,.125,'klr');if(low)return
 b.hue=[.80,.80,.79];for(let i=1;i<3;i++){const p=a+(c-a)*i/3;f.box(W,p-.022,p+.022,y0,y1,.06,.115,'ktb')}
 for(const t of o.fine?[.25,.75]:[.17,.33,.67,.83]){const p=y0+(y1-y0)*t;f.box(W,a,c,p-.02,p+.02,.06,.115,'klr')}b.hue=undefined
}
// Long and short stones at a corner, by turns.
export const quoins=(f:Face,u:number,s:1|-1,v0:number,v1:number,low:boolean)=>{const n=low?1:round((v1-v0)/.44),S=ashlar();for(let i=0;i<n;i++){const w=low?.6:i%2?.78:.46,t=.92+.14*lot(f.at(u,v0+i),5);f.b.hue=[t,t*.985,t*.95];f.box(S,min(u,u+s*w),max(u,u+s*w),v0+(v1-v0)*i/n+.015,v0+(v1-v0)*(i+1)/n-.015,-.02,.05,'k')}f.b.hue=undefined}
// The white cornice of wood with its blocks, and the gutter on it.
export function cornice(f:Face,u0:number,u1:number,v:number,low:boolean){
 const W=white(),{b}=f;f.sheet(W,u0,v-.7,u1,v+.1,.03);f.box(W,u0,u1,v-.72,v-.42,0,.14,'k');f.box(W,u0-.5,u1+.5,v-.24,v-.06,0,.62,'k');f.box(W,u0-.6,u1+.6,v-.06,v+.12,0,.74,'k')
 if(!low){const n=round((u1-u0)/.75);for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;f.box(W,u-.10,u+.10,v-.40,v-.24,.12,.56,'kt')}}else b.quad(W,f.at(u0,v-.42,.14),f.at(u1,v-.42,.14),f.at(u1,v-.24,.62),f.at(u0,v-.24,.62))
}
export const drain=(f:Face,u:number,v0:number,v1:number)=>{f.box(pipe(),u-.065,u+.065,v0,v1-.55,.03,.16,'kb');f.box(pipe(),u-.15,u+.15,v1-.75,v1-.45,.02,.24,'k')}
// A stack of the chimneys: tall, oblong, on each side a panel set back between strips of brick, a crown of bands. Three hundred years of coal have
// left them black towards the top, and the rain runs down the panels in streaks (0001). Pots nobody sees from below.
export function stack(b:Body,x:number,z:number,y0:number,y1:number,w:number,d:number,low:boolean){
 const f=new Face(b,x,0,z,-PI/2),m=paint('brick',0x4d453a),tone=(k:number,n:number)=>{const t=k*(.82+.30*lot([x,n,z]));b.hue=[t,t*.975,t*.90]},n=low?1:6,v0=y0+.5,v1=y1-1.0
 tone(1.06,1);f.box(m,-w/2-.10,w/2+.10,y0-1.2,v0,-d/2-.10,d/2+.10)
 for(let i=0;i<n;i++){const a=v0+(v1-v0)*i/n,c=v0+(v1-v0)*(i+1)/n,k=1.02-.44*((i+.5)/n)**1.4;tone(k*.86,2+i);f.box(m,-w/2,w/2,a,c,-d/2,d/2,'tb')
  if(!low)for(const [u0,u1,o0,o1] of [[-w/2,-w/2+.24,d/2,d/2+.07],[w/2-.24,w/2,d/2,d/2+.07],[-w/2,-w/2+.24,-d/2-.07,-d/2],[w/2-.24,w/2,-d/2-.07,-d/2],[-w/2-.07,-w/2,d/2-.24,d/2],[-w/2-.07,-w/2,-d/2,-d/2+.24],[w/2,w/2+.07,d/2-.24,d/2],[w/2,w/2+.07,-d/2,-d/2+.24]] as const){tone(k*1.12,20+i+u0*3+o0*5);f.box(m,u0,u1,a,c,o0,o1,'tb')}}
 for(const [a,c,k,g] of [[y1-1.02,y1-.72,.66,.13],[y1-.74,y1-.42,.56,.09],[y1-.44,y1-.12,.50,.17],[y1-.14,y1,.42,.11]] as const){tone(k,40+a);f.box(m,-w/2-g,w/2+g,a,c,-d/2-g,d/2+g)}b.hue=undefined
}
export function dormer(f:Face,u:number,v:number,o:number,low:boolean,gabled:boolean){
 const {b}=f,W=white(),w=.62,h=1.95;b.hue=[.46,.50,.47];f.box(dull(),u-w-.13,u+w+.13,v,v+h+.1,o-2.6,o-.02,'kb');b.hue=undefined;for(const s of [-1,1])f.box(W,s<0?u-w-.17:u+w,s<0?u-w:u+w+.17,v,v+h+.1,o-.12,o+.06,'kb');f.box(W,u-w,u+w,v,v+.18,o-.1,o+.06,'kblr');f.box(W,u-w,u+w,v+h-.08,v+h+.1,o-.1,o+.06,'klr')
 const k=.5+.7*lot(f.at(u,v),2),y=v+h-.06-(h-.22)*(.42+.5*lot(f.at(u,v),6));b.hue=[k,k*1.02,k*1.05];f.sheet(pane(),u-w+.04,v+.16,u+w-.04,y,o+.05);b.hue=undefined;f.sheet(blind(),u-w+.04,y,u+w-.04,v+h-.06,o+.05)
 if(!low){for(const p of [-.2,.2])f.box(W,u+p*w*1.6-.025,u+p*w*1.6+.025,v+.16,v+h-.06,o+.05,o+.11,'ktb');f.box(W,u-w,u+w,v+h*.52,v+h*.52+.06,o+.05,o+.12,'klr')}
 if(gabled){for(const s of [-1,1])b.quad(dull(),...(s<0?[f.at(u-w-.34,v+h,o-2.6),f.at(u-w-.34,v+h,o+.2),f.at(u,v+h+.62,o+.2),f.at(u,v+h+.62,o-2.6)]:[f.at(u+w+.34,v+h,o+.2),f.at(u+w+.34,v+h,o-2.6),f.at(u,v+h+.62,o-2.6),f.at(u,v+h+.62,o+.2)]) as [P3,P3,P3,P3]);b.tri(W,f.at(u-w-.3,v+h,o+.17),f.at(u+w+.3,v+h,o+.17),f.at(u,v+h+.56,o+.17));f.box(W,u-w-.34,u+w+.34,v+h-.02,v+h+.1,o-.1,o+.22,'k')}
 else f.box(lead(),u-w-.30,u+w+.30,v+h+.06,v+h+.2,o-3.0,o+.24,'k')
}
// What rain, lichen and soot have made of three hundred years of stone slates.
export const mossy=(p:P3):P3=>{const n=ripple(p[2]*.21+p[0]*.17,p[1]*.8+3),m=ripple(p[2]*.9+p[0]*.8+9,p[1]*2.1),g=ripple(p[2]*3.1+p[0]*2.7+4,p[1]*5.3),k=.58+.20*n+.11*m+.07*g;return [k*(1.02+.04*n),k,k*(.93-.05*n)]}
