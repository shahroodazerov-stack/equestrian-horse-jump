// The printed boards on the fences at AlUla. No show jumping has been held in this ring, so the lorry is the one that goes round the
// big shows of the country: drawn after photos of the shows at Al Janadriyah near Riyadh, 2020 to 2025. Names and marks of sponsors
// are left out; where one stood stands the name of the village in the ring's own black and white.
import {mark} from './alula-signs'
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos,abs,floor}=Math
const box=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const poly=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const line=(c:Pen,k:string,w:number,p:readonly P[])=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()}
const ring=(c:Pen,k:string,w:number,x:number,y:number,r:number)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()}
const word=(c:Pen,t:string,x:number,y:number,h:number,ink:string,face='600',gap=.04,turn=0)=>{const S=200;c.save();c.translate(x,y);c.rotate(turn);c.scale(h/S,-h/S);c.fillStyle=ink;c.font=`${face} ${S*1.36}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing=S*gap+'px';c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,0);c.restore()}
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
// The sheet squeezes a cell that is wider than high into a square (fences-paint.ts).
const on=(W:number,fn:(c:Pen,r:()=>number)=>void)=>(c:Pen,r:()=>number,w:number,h:number)=>{c.save();c.scale(1/W,Math.max(1,w/h)/W);fn(c,r);c.restore()}
const poles=(c:Pen,x:number,y:number,r:number,ink:string)=>{c.save();c.translate(x,y);c.scale(1,-1);mark(c,0,0,r,ink);c.restore()}
// The leaf of the four on one board: a belly that runs up into a point. Half width a, up b, down d.
export const leaves=[[.655,.985,.205,.305,.235,'#c9c42a','#e6e27c'],[.445,.635,.215,.300,.240,'#b9bcc4','#dfe1e6'],[.865,.605,.205,.300,.240,'#6fb4c6','#bfe0e8'],[.655,.300,.215,.310,.250,'#5c7480','#aebcc4']] as const
export const above=(q:typeof leaves[number],x:number)=>{const u=abs(x-q[0])/q[2];return u>1?-1:q[1]+q[3]*(1-u)**.62}
const leaf=(c:Pen,q:typeof leaves[number])=>{const [x,y,a,b,d,k,v]=q,o=(s:number):P[]=>{const p:P[]=[];for(let i=-14;i<=14;i++){const u=i/14;p.push([x+a*s*u,y+b*s*(1-abs(u))**.62])}for(let i=13;i>-14;i--){const u=i/14;p.push([x+a*s*u,y-d*s*Math.sqrt(1-u*u)])}return p};poly(c,'#eceded',o(1.03));poly(c,k,o(.93));for(let i=-3;i<=3;i++){const m:P[]=[];for(let j=0;j<=12;j++){const t=j/12;m.push([x+i*a*.27*sin(PI*(.12+.80*t))**.8*(1-.10*t),y-d*.86+(b*.70+d*.86)*t*(1-.09*abs(i))])}line(c,i?v:'#f0f1f0',i?.010:.017,m)}}
const D=(c:Pen,k:string,x:number,y:number,a:number,b:number)=>poly(c,k,[[x-a,y],[x,y-b],[x+a,y],[x,y+b]])
export const alulaPrints:Record<string,Cell>={
 // The painted doors and plaster of the Najd on a white pillar: teeth, diamonds, checks, a stem of palm over every tooth.
 najd:[0,0,1.4,4,on(.45,c=>{const R='#c8392b',G='#2f7a45',Y='#e6a21f',B='#2e6fa8',K='#3a3530',W=.45;box(c,'#f0eee8',0,0,W,1.286)
  for(const [y,k] of [[.012,R],[.046,Y],[.080,'#8fc13a'],[.114,B]] as const)box(c,k,0,y,W,.026)
  for(let j=0;j<4;j++)for(let i=0;i<12;i++)if((i+j)%2)box(c,[R,Y,G,B][j],i*W/12,.158+j*.031,W/12,.031);for(const y of [.146,.292,.476,1.166,1.262])line(c,K,.004,[[0,y],[W,y]])
  for(let i=0;i<4;i++){const x=(i+.5)*W/4;D(c,i%2?G:Y,x,.384,.050,.078);D(c,'#f0eee8',x,.384,.012,.018);for(const s of [-1,1])D(c,K,x+s*.0563,.384+s*.055,.006,.010)}
  for(let i=0;i<5;i++){const x=(i+.5)*W/5;poly(c,i%2?Y:R,[[x-.041,.484],[x+.041,.484],[x,.592]]);line(c,K,.0035,[[x,.602],[x,.745]]);for(let j=0;j<6;j++)for(const s of [-1,1])line(c,K,.0035,[[x,.628+j*.020],[x+s*.014,.644+j*.020]])}
  for(let i=0;i<6;i++){const x=(i+.5)*W/6;D(c,i%3===0?R:i%3===1?G:Y,x,1.214,.030,.036);D(c,'#f0eee8',x,1.214,.008,.010)}})],
 leaves:[1.45,0,3.1,4,on(.95,c=>{c.save();c.translate(-.18,0);box(c,'#eceded',.18,0,1,1.3);for(const i of [3,1,2,0])leaf(c,leaves[i]);c.restore()})],
 // A door like those of the old town: planks, bands of nails, a round top in a frame of black and white.
 door:[4.6,0,1.6,4,on(.52,(c,r)=>{const W=.52;box(c,'#e9e6de',0,0,W,1.3);for(let i=0;i<20;i++){const y=.02+i*.045;box(c,i%2?'#20242c':'#efece4',0,y,.052,.045);box(c,i%2?'#20242c':'#efece4',W-.052,y,.052,.045)}for(let i=0;i<13;i++){const a=PI*i/13,b=PI*(i+1)/13,p=(q:number,s:number):P=>[W/2+s*cos(q),.92+s*sin(q)];if(i%2===0)poly(c,'#20242c',[p(a,.208),p(b,.208),p(b,.262),p(a,.262)])}
  c.fillStyle='#23479e';c.beginPath();c.moveTo(.060,.02);c.lineTo(.060,.92);c.arc(W/2,.92,.200,PI,0,true);c.lineTo(W-.060,.02);c.fill()
  for(let i=1;i<8;i++){const x=.060+i*.050;line(c,i===4?'#0f2356':'#1a377f',i===4?.010:.005,[[x,.02],[x,.92+Math.sqrt(Math.max(0,.04-(x-W/2)**2))-.004]])}
  for(const y of [.14,.36,.60,.84]){box(c,'#1c3c8c',.062,y-.018,.396,.036);for(let i=0;i<10;i++)disc(c,'#c9b48a',.080+i*.040,y,.0062)}for(let i=0;i<4;i++)for(const s of [-1,1]){const x=W/2+s*.10,y=.25+i*.235;if(y<.9){ring(c,'#8fa6dc',.005,x,y,.042);for(let j=0;j<6;j++)line(c,'#8fa6dc',.004,[[x,y],[x+.040*cos(j*PI/3),y+.040*sin(j*PI/3)]])}}
  ring(c,'#b89a5c',.010,W/2-.032,.50,.022);for(let i=0;i<90;i++){c.fillStyle=r()<.5?'rgba(12,24,60,.20)':'rgba(190,206,240,.13)';c.fillRect(.06+.4*r(),.02+1.0*r(),.004+.010*r(),.02+.05*r())}})],
 // Gold on black, one line that turns and turns, no letters in it.
 fret:[6.25,0,1.7,1.7,c=>{box(c,'#17191b',0,0,1,1);const g='#c0915a';for(const [x,y,s] of [[.27,.73,1],[.73,.73,-1],[.27,.27,-1],[.73,.27,1]] as const){const p:P[]=[[-.19,-.19],[.19,-.19],[.19,.19],[-.10,.19],[-.10,-.10],[.10,-.10],[.10,.10],[-.01,.10],[-.01,0]];line(c,g,.040,p.map(([a,b]):P=>[x+a*s,y+b]))}ring(c,g,.001,.5,.5,.1);c.strokeStyle=g;c.lineWidth=.022;c.strokeRect(.02,.02,.96,.96)}],
 stripe:[6.25,1.75,.6,4.1,on(.14,c=>{box(c,'#8d6843',0,0,.14,.96);for(let i=0;i<7;i++){const y=.015+i*.135;c.strokeStyle='#efe2c8';c.lineWidth=.009;c.strokeRect(.018,y,.104,.104);line(c,'#efe2c8',.009,[[.040,y+.022],[.100,y+.022],[.100,y+.082],[.058,y+.082],[.058,y+.052],[.078,y+.052]])}})],
 // The ring's own black, the crossed poles and the name.
 title:[0,4.05,2.5,3.9,on(.8,c=>{box(c,'#1a1b1e',0,0,.8,1.25);poles(c,.4,.86,.205,'#eeece6');word(c,'ALFURSAN',.4,.50,.128,'#eeece6','700',.05);word(c,'EQUESTRIAN VILLAGE',.4,.365,.054,'#eeece6','500',.05);line(c,'#8c8a84',.006,[[.13,.285],[.67,.285]]);word(c,'ALULA',.4,.185,.090,'#eeece6','500',.16)})],
 plank:[2.55,4.05,3.65,1.0,on(3.5,c=>{box(c,'#ecebe6',0,0,3.5,.96);word(c,'GRAND PRIX OF ALULA',1.66,.49,.215,'#1b1c1f','600',.05);poles(c,3.12,.50,.27,'#1b1c1f');poles(c,.24,.50,.18,'#a9a7a0')})],
 // A round board, a ring of brass colour in it.
 medal:[2.55,5.1,1.8,1.8,c=>{disc(c,'#efeeea',.5,.5,.5);ring(c,'#b98d52',.030,.5,.5,.435);ring(c,'#b98d52',.008,.5,.5,.385);poles(c,.5,.51,.21,'#2a2b2e')}],
 // White board, a net of laths on it, the gaps seen as dark.
 net:[4.4,5.1,1.8,2.8,on(.6,(c,r)=>{box(c,'#4c2a20',0,0,.6,.94);for(let i=-9;i<9;i++)for(const s of [-1,1])line(c,`rgb(${floor(226+18*r())},${floor(222+16*r())},${floor(212+14*r())})`,.022,[[i*.10+(s>0?0:.94),0],[i*.10+(s>0?.94:0),.94]])})]
}
