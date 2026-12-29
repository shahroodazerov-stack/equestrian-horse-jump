// The riding school of 1938 behind the tents on the east side, after photographs taken from the ring and from the road. A house on
// two floors looks at the ring over its whole length: a strip of glass close under the eaves, a band of white timber, the windows of
// the canteen with a wide pane between two narrow ones, and half of the ground floor open behind posts. The hall lies behind it under
// the same grey roof. In front of it, end on to the ring, the old stables: whitewashed below, boards above that were brown once and have gone grey (0353).
import type {Body,P3} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {paint} from './surfaces'

const {PI,floor,hypot,max,min,round}=Math
const white=()=>paint('timber',0xe9e6dc),brick=()=>paint('render',0xebe8df),grey=()=>paint('sheet',0x87949d),yellow=()=>paint('brick',0xc3a56a),dark=()=>paint('render',0x34383a),glass=()=>paint('glass',0x59666c),boards=()=>paint('timber',0xa8a096)

// A row of panes behind its posts; every pane shows another part of the rooms.
function strip(f:Face,u0:number,u1:number,v0:number,v1:number,n:number,o:{low:boolean,deep:number,post:number,thick:number,every:number,seed:number}){
 const {b}=f,w=(u1-u0)/n,m=white()
 for(let i=0;i<n;i++){const a=u0+w*i,k=lot([i,o.seed,round(v0*10)],7),q=k<.16?2.1:k<.3?1.5:.50+.62*k;b.hue=[q,q,q*(k<.3?.93:1.03)];b.quad(glass(),f.at(a,v0,-o.deep),f.at(a+w,v0,-o.deep),f.at(a+w,v1,-o.deep),f.at(a,v1,-o.deep),f.way(0,1));b.hue=undefined}
 for(let i=0;i<=n;i++){const t=i%o.every?o.post:o.thick,x=u0+w*i;f.box(m,max(u0,x-t/2),min(u1,x+t/2),v0,v1,-o.deep,i%o.every?-o.deep+.09:.02,'ktb')}
 b.quad(m,f.at(u0,v1,-o.deep),f.at(u1,v1,-o.deep),f.at(u1,v1,0),f.at(u0,v1,0),f.way(1,0))
}
// Sheets of a roof with their standing seams, running down from the ridge.
function slope(b:Body,a:P3,c:P3,d:P3,e:P3,low:boolean,step=.62,sheet=grey()){
 const n=max(1,round(hypot(c[0]-a[0],c[2]-a[2])/step)),mix=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],lay=[(e[0]-a[0]),(e[1]-a[1]),(e[2]-a[2])],L=hypot(lay[0],lay[1],lay[2]),run:P3=[lay[0]/L,lay[1]/L,lay[2]/L]
 const k=low?1:4;for(let i=0;i<n;i+=k){const s=i/n,t=min(1,(i+k)/n),q=.90+.17*lot([i,round(a[0]),round(a[2])],3);b.hue=[q,q,q*1.01];b.quad(sheet,mix(a,c,s),mix(a,c,t),mix(e,d,t),mix(e,d,s),run)}
 b.hue=undefined;if(!low)for(let i=1;i<n;i++){const p=mix(a,c,i/n),q=mix(e,d,i/n);b.bar(sheet,[p[0],p[1]+.02,p[2]],[q[0],q[1]+.02,q[2]],.035,.05,false)}
}

function house(b:Body,low:boolean,r:()=>number){
 const f=new Face(b,-116,0,65,PI/2),L=28,deep=12.5,E=8.35,R=9.95,m=white(),bay=L/6
 // The ground floor: whitewashed brick on the left, on the right a deep porch with posts and the doors of the changing rooms.
 const open=2*bay
 f.sheet(brick(),0,-.4,open,2.82,0);for(const u of [2.2,6.3]){f.box(m,u-.62,u+.62,.9,2.3,-.02,.05,'k');b.quad(glass(),f.at(u-.52,1.0,.06),f.at(u+.52,1.0,.06),f.at(u+.52,2.2,.06),f.at(u-.52,2.2,.06),f.way(0,1))}
 b.quad(brick(),f.at(open,-.4,-4.2),f.at(L,-.4,-4.2),f.at(L,2.82,-4.2),f.at(open,2.82,-4.2),f.way(1,0));b.quad(brick(),f.at(open,-.4,0),f.at(open,-.4,-4.2),f.at(open,2.82,-4.2),f.at(open,2.82,0),f.way(0,0,1));b.quad(dark(),f.at(open,2.8,-4.2),f.at(L,2.8,-4.2),f.at(L,2.8,0),f.at(open,2.8,0),f.way(1,0));b.quad(paint('render',0x8f8b84),f.at(open,.02,0),f.at(L,.02,0),f.at(L,.02,-4.2),f.at(open,.02,-4.2),f.way(1,0))
 for(let i=0;i<4;i++){const u=open+bay*(i+.5)-.4;f.box(paint('timber',0x2f4640),u-.5,u+.5,0,2.15,-4.2,-4.13,'kb');if(i%2)b.quad(glass(),f.at(u+.9,1.0,-4.17),f.at(u+2.1,1.0,-4.17),f.at(u+2.1,2.1,-4.17),f.at(u+.9,2.1,-4.17),f.way(0,1))}
 for(let i=1;i<=4;i++)f.box(m,open+bay*i-.11,open+bay*i+.11,0,2.8,-.24,-.02,'tb')
 // The floor above: broad band, dark panel, windows, rail, dark panel, band, glass up to the eaves.
 f.box(m,-.04,L+.04,2.80,3.38,-.1,.10,'k');f.sheet(dark(),0,3.38,L,3.86,-.04);f.box(m,0,L,3.84,4.10,-.2,.07,'k');f.box(m,0,L,5.80,6.03,-.2,.05,'k');f.sheet(dark(),0,6.03,L,6.62,-.05);f.box(m,-.04,L+.04,6.60,6.92,-.2,.09,'k')
 for(let i=0;i<=6;i++)f.box(m,max(0,bay*i-.19),min(L,bay*i+.19),3.38,6.62,-.2,.04,'ktb')
 for(let i=0;i<6;i++){const a=bay*i+.19,c=bay*(i+1)-.19,s=1.02
  for(const [p,q] of [[a,a+s],[a+s+.12,c-s-.12],[c-s,c]]){const wide=q-p>1.5,k=r(),t=k<.22?2.2:.45+.7*k;b.hue=[t,t,t*(k<.22?.94:1.02)];b.quad(glass(),f.at(p,4.1,-.17),f.at(q,4.1,-.17),f.at(q,5.8,-.17),f.at(p,5.8,-.17),f.way(0,1));b.hue=undefined;if(wide&&k>.6&&!low){b.hue=[2.5,2.4,2.2];b.quad(glass(),f.at(p,4.1,-.165),f.at(p+.35,4.1,-.165),f.at(p+.28,5.8,-.165),f.at(p,5.8,-.165),f.way(0,1));b.hue=undefined}if(!wide){f.box(m,p,q,4.92,5.02,-.17,-.06,'klr');if(!low)f.box(m,(p+q)/2-.03,(p+q)/2+.03,4.1,5.8,-.17,-.09,'ktb')}}
  for(const u of [a+s,c-s-.12])f.box(m,u,u+.12,4.1,5.8,-.17,-.02,'ktb');if(!low)f.box(m,(a+c)/2-.05,(a+c)/2+.05,3.38,3.86,-.04,.03,'ktb')}
 strip(f,0,L,6.92,E-.12,24,{low,deep:.16,post:.07,thick:.17,every:4,seed:3})
 // A gangway with boxes of flowers runs before the canteen over the porch.
 f.box(m,open-.6,L,2.72,2.86,.10,1.35,'k');for(let u=open-.6;u<=L+.01;u+=(L-open+.6)/9)f.box(m,min(L-.05,u),min(L-.05,u)+.05,2.86,3.82,1.27,1.33,'tb');for(const v of [3.32,3.80])f.box(m,open-.6,L,v,v+.05,1.27,1.33,'klr')
 if(!low)for(let u=open;u<L-1;u+=1.9){b.hue=[.5+.4*r(),.8+.3*r(),.4];f.box(paint('timber',0x4d5a38),u+.2,u+1.5,3.55,3.95+.14*r(),1.33,1.62,'k');b.hue=undefined}
 // The two ends: whitewashed brick between piers of yellow brick, and the glass goes round the corner.
 for(const s of [0,1]){const g=f.turned(s?L:0,0,-deep/2,s?PI/2:-PI/2),w=deep/2;g.sheet(brick(),-w,-.4,w,5.6,0);for(const u of [-w,-w/3,w/3,w-.5])g.box(yellow(),u,u+.5,-.4,E,-.02,.07,'kb');strip(g,-w,w,5.6,E-.12,9,{low,deep:.14,post:.07,thick:.16,every:3,seed:5+s});g.box(m,-w,w,5.5,5.66,-.1,.06,'k');b.tri(m,g.at(-w,E-.12,.01),g.at(w,E-.12,.01),g.at(0,R-.12,.01),g.way(1,0))}
 // The roof stands out all round on its rafters, with a pale edge and a gutter.
 const q=.95,A=f.at(-q,E,q),B=f.at(L+q,E,q),C=f.at(L+q,R,-deep/2),D=f.at(-q,R,-deep/2),G=f.at(L+q,E,-deep-q),H=f.at(-q,E,-deep-q);slope(b,A,B,C,D,low);slope(b,G,H,D,C,low)
 const under=paint('timber',0xd8d2c2);b.quad(under,f.at(L+q,E-.14,q),f.at(-q,E-.14,q),f.at(-q,E+.02,-.1),f.at(L+q,E+.02,-.1),f.way(1,0));f.box(m,-q,L+q,E-.16,E+.03,q-.04,q,'k');if(!low){f.box(paint('zinc',0x9aa3a6),-q,L+q,E-.10,E+.02,q,q+.12,'k');for(let u=.3;u<L;u+=1.166)f.box(under,u-.05,u+.05,E-.30,E-.14,0,q-.06,'k');for(const u of [bay*2,bay*4])b.pipe(paint('zinc',0x9aa3a6),[f.at(u,E-.1,q),f.at(u,E-.7,.14),f.at(u,.1,.14)],.05,5)}
 for(const s of [0,1])for(const [p,z] of [[A,D],[H,D],[B,C],[G,C]].slice(s*2,s*2+2) as [P3,P3][])b.bar(m,[p[0],p[1]-.06,p[2]],[z[0],z[1]-.06,z[2]],.06,.2,false)
}
// The hall and its lean-to, of which one sees a corner between the tents.
function hall(b:Body,low:boolean){
 const f=new Face(b,-129,0,36.5,PI),L=30,g=(u:number)=>f.at(u,0,0);void g
 f.sheet(brick(),0,-.4,L,3.9,0);for(let u=0;u<=L;u+=5)f.box(yellow(),u,u+.45,-.4,6.2,-.02,.08,'kb');strip(f,0,L,3.9,6.1,18,{low,deep:.14,post:.08,thick:.18,every:3,seed:11})
 slope(b,f.at(L+.8,6.2,.9),f.at(-.8,6.2,.9),f.at(-.8,9.2,-14.5),f.at(L+.8,9.2,-14.5),low,.9);slope(b,f.at(-.8,6.2,-29.9),f.at(L+.8,6.2,-29.9),f.at(L+.8,9.2,-14.5),f.at(-.8,9.2,-14.5),low,.9);f.box(white(),-.8,L+.8,6.02,6.2,.84,.92,'k')
 const k=new Face(b,-118,0,36,PI/2);k.box(brick(),0,13,-.4,2.2,-38,0,'kb');strip(k,0,13,2.2,3.1,9,{low,deep:.1,post:.08,thick:.14,every:3,seed:21});k.box(paint('sheet',0x9aa0a2),-.3,13.4,3.1,3.32,-38.4,.4,'k');k.box(paint('timber',0x2f4640),4.6,8.2,0,2.7,-.05,.06,'kb')
}
// The stables, ten metres deep and twenty-six long, end on to the ring.
function stables(b:Body,low:boolean,r:()=>number){
 const f=new Face(b,-67.6,0,67.3,PI/2-.03),w=10.6,L=26.6,E=4.15,R=5.35,m=white(),t=boards()
 const top=(u:number)=>E+(R-E)*(1-Math.abs(u/w*2-1))
 // The gable: whitewash below with a window of three panes and a door in dark steel, grey boards above that stand a hand's breadth out.
 f.sheet(brick(),0,-.3,w,2.55,0);const n=low?12:44;for(let i=0;i<n;i++){const a=w*i/n,c=w*(i+1)/n,q=.72+.5*lot([i,4,1],3);b.hue=[q,q*.97,q*.93];b.quad(t,f.at(a,2.5,.12),f.at(c,2.5,.12),f.at(c,top(c),.12),f.at(a,top(a),.12),f.way(0,1))}b.hue=undefined;b.quad(t,f.at(0,2.5,0),f.at(w,2.5,0),f.at(w,2.5,.12),f.at(0,2.5,.12),f.way(1,0))
 const steel=paint('steel',0x3a4044);f.box(steel,3.5,8.2,0,2.12,-.02,.05,'kb');for(const [p,q,v] of [[3.6,4.9,1.0],[5.0,6.3,1.0],[6.4,7.2,.08]] as const){b.hue=v<.5?[.35,.35,.36]:[.8,.84,.88];b.quad(glass(),f.at(p,v,.055),f.at(q,v,.055),f.at(q,2.04,.055),f.at(p,2.04,.055),f.way(0,1))}b.hue=undefined;f.box(brick(),3.5,6.35,0,.94,0,.07,'kb');b.quad(paint('timber',0xd8d5cc),f.at(7.25,.05,.056),f.at(8.12,.05,.056),f.at(8.12,2.04,.056),f.at(7.25,2.04,.056),f.way(0,1))
 // Tails of the purlins under the pale edge of the roof.
 if(!low)for(let i=0;i<=10;i++){const u=w*i/10;f.box(m,u-.05,u+.05,top(u)-.20,top(u)-.06,.1,.5,'k')}
 // The long sides: white below with a small window for every horse, a strip of glass, boards up to the eaves.
 for(const s of [1,-1]){const g=f.turned(s>0?w:0,0,-L/2,s*PI/2),h=L/2,k=11;g.sheet(brick(),-h,-.3,h,2.45,0);strip(g,-h,h,2.45,2.95,22,{low,deep:.1,post:.06,thick:.14,every:2,seed:31});const N=low?16:70;for(let i=0;i<N;i++){const a=-h+L*i/N,c=-h+L*(i+1)/N,q=.74+.46*lot([i,s,8],3);b.hue=[q,q*.97,q*.93];b.quad(t,g.at(a,2.95,.03),g.at(c,2.95,.03),g.at(c,E,.03),g.at(a,E,.03),g.way(0,1))}b.hue=undefined
  for(let i=0;i<k;i++){const u=-h+L*(i+.5)/k;if(i===4||i===9){f.b.hue=undefined;g.box(paint('timber',0x2f4640),u-.65,u+.65,0,2.2,0,.06,'kb');continue}g.box(m,u-.36,u+.36,1.15,1.98,0,.06,'k');b.quad(r()<.4?paint('render',0x191a19):glass(),g.at(u-.28,1.23,.065),g.at(u+.28,1.23,.065),g.at(u+.28,1.9,.065),g.at(u-.28,1.9,.065),g.way(0,1))}}
 const q=.55,A=f.at(-q,E-.06,q),B=f.at(-q,E-.06,-L-q),C=f.at(w+q,E-.06,q),D=f.at(w+q,E-.06,-L-q),P=f.at(w/2,R+.06,q),Q=f.at(w/2,R+.06,-L-q);const old=paint('sheet',0x918d86);slope(b,B,A,P,Q,low,.9,old);slope(b,C,D,Q,P,low,.9,old);for(const a of [A,C])b.bar(m,[a[0],a[1]-.05,a[2]],[P[0],P[1]-.05,P[2]],.05,.2,false)
 for(const g of [[A,B],[C,D]] as const)b.bar(paint('zinc',0x9aa3a6),g[0],g[1],.11,.10,false);b.tri(brick(),f.at(w,-.3,-L),f.at(0,-.3,-L),f.at(w/2,R,-L));void floor
}
export function manege(b:Body,low:boolean,r:()=>number){stables(b,low,r);house(b,low,r);hall(b,low)}
