// The printed boards on the fences at Markopoulo, drawn after photos of the festivals of 2019 to 2023. Names and marks of sponsors are
// left out; where one stood stands the name of the place in the same colours.
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos}=Math
const box=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const poly=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const line=(c:Pen,k:string,w:number,p:readonly P[])=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()}
const ring=(c:Pen,k:string,w:number,x:number,y:number,r:number)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()}
// Letters stand on their feet although y runs upwards here.
const word=(c:Pen,t:string,x:number,y:number,h:number,ink:string,face='600',gap=.04,turn=0)=>{const S=200;c.save();c.translate(x,y);c.rotate(turn);c.scale(h/S,-h/S);c.fillStyle=ink;c.font=`${face} ${S*1.36}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing=S*gap+'px';c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,0);c.restore()}
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
// The sheet squeezes a cell that is wider than high into a square (fences-paint.ts).
const on=(W:number,fn:(c:Pen,r:()=>number)=>void)=>(c:Pen,r:()=>number,w:number,h:number)=>{c.save();c.scale(1/W,Math.max(1,w/h)/W);fn(c,r);c.restore()}
// Head and neck of a horse that looks to the left, one unit high.
const horse=(c:Pen,x:number,y:number,s:number,k:string,eye:string)=>{const p=(q:readonly P[])=>q.map(([a,b]):P=>[x+a*s,y+b*s])
 poly(c,k,p([[-.10,.44],[-.06,.52],[-.02,.42],[.08,.40],[.20,.30],[.30,.12],[.36,-.12],[.38,-.50],[-.12,-.50],[-.10,-.28],[-.02,-.12],[-.02,-.04],[-.12,-.02],[-.22,-.10],[-.32,-.20],[-.42,-.17],[-.44,-.08],[-.36,.06],[-.26,.22],[-.18,.34]]));disc(c,eye,x-.17*s,y+.20*s,.022*s);line(c,eye,.016*s,p([[-.41,-.12],[-.37,-.10]]));line(c,eye,.014*s,p([[-.02,-.04],[.05,.08],[.06,.20]]))
 for(let i=0;i<6;i++)line(c,eye,.013*s,p([[.10+i*.045,.38-i*.062],[.045+i*.045,.26-i*.066]]))}
export const athensPrints:Record<string,Cell>={
 // Two blues that meet at an angle, the head in a white round.
 head:[0,0,2.4,3,on(.8,c=>{box(c,'#2272c4',0,0,.8,1);poly(c,'#1a5fae',[[0,0],[.8,0],[.8,.16],[.44,.54],[0,.10]]);poly(c,'#3486d4',[[0,.10],[.30,.40],[.12,0],[0,0]]);poly(c,'#174f96',[[.44,.54],[.8,.16],[.8,0],[.58,0]]);disc(c,'#eef0f0',.42,.68,.225);disc(c,'#2272c4',.42,.68,.195);c.save();c.beginPath();c.arc(.42,.68,.195,0,2*PI);c.clip();horse(c,.44,.66,.36,'#eef0f0','#2272c4');c.restore()})],
 // A silver piece with a horse on it, struck a little beside the middle.
 coin:[2.4,0,2.6,2.6,(c,r)=>{disc(c,'#b9bdbb',.5,.5,.5);disc(c,'#d3d6d2',.49,.51,.47);for(let i=0;i<40;i++){const a=i*2*PI/40;disc(c,'#8d9391',.5+.415*cos(a),.5+.415*sin(a),.012);disc(c,'#eceee9',.497+.415*cos(a),.504+.415*sin(a),.008)}
  const body=(d:number,k:string)=>{const p=(q:readonly P[])=>q.map(([a,b]):P=>[.5+a*.62+d,.49+b*.62-d]);poly(c,k,p([[-.30,.10],[-.12,.12],[.06,.10],[.16,.20],[.20,.34],[.24,.40],[.30,.36],[.42,.24],[.40,.20],[.30,.24],[.30,.10],[.26,-.04],[.12,-.10],[-.10,-.08],[-.26,-.12],[-.36,-.02]]));for(const q of [[[.24,-.02],[.38,.04],[.46,-.08],[.44,-.14]],[[.18,-.06],[.30,-.12],[.28,-.26],[.34,-.28]],[[-.28,-.06],[-.24,-.22],[-.34,-.34],[-.28,-.38]],[[-.20,-.08],[-.12,-.24],[-.18,-.38],[-.12,-.40]]] as const)line(c,k,.040,p(q as unknown as P[]));line(c,k,.030,p([[-.32,.08],[-.44,.10],[-.50,-.02],[-.47,-.14]]));for(let i=0;i<5;i++)line(c,k,.020,p([[.19-i*.02,.37-i*.055],[.10-i*.022,.36-i*.055]]))}
  body(.010,'#7f8684');body(-.004,'#eff0eb');for(let i=0;i<160;i++){c.fillStyle=r()<.5?'rgba(96,104,102,.16)':'rgba(248,248,242,.20)';c.fillRect(r(),r(),.006+.02*r(),.004+.012*r())}}],
 // The dial of a clock, no maker's name.
 dial:[5,0,1.9,1.9,c=>{disc(c,'#c4c7c8',.5,.5,.5);disc(c,'#8e9294',.5,.5,.445);disc(c,'#f0f0ea',.5,.5,.42);for(let i=0;i<60;i++){const a=i*PI/30,b=i%5?.375:.36;line(c,'#23262b',i%5?.005:.012,[[.5+b*sin(a),.5+b*cos(a)],[.5+.395*sin(a),.5+.395*cos(a)]])}for(let i=1;i<=12;i++){const a=i*PI/6;word(c,String(i),.5+.295*sin(a),.5+.295*cos(a),.072,'#1b2140','600',0)}line(c,'#1b2140',.024,[[.5,.5],[.5-.13,.5-.155]]);line(c,'#1b2140',.016,[[.5,.5],[.5-.30*sin(.3),.5-.30*cos(.3)]]);line(c,'#2c4fa0',.007,[[.52,.44],[.36,.76]]);disc(c,'#1b2140',.5,.5,.024)}],
 // White, the name runs up the post.
 post:[6.95,0,.62,4,on(.16,c=>{box(c,'#efefea',0,0,.16,1.033);word(c,'MARKOPOULO',.082,.52,.092,'#171d3b','700',.07,PI/2)})],
 // Navy, the place in white under a small mark.
 name:[2.4,2.7,2.0,2.0,c=>{box(c,'#1e78bd',0,0,1,1);poly(c,'#2f8ed2',[[0,0],[.34,0],[0,.52]]);poly(c,'#eef0ee',[[0,.52],[.34,0],[.39,0],[0,.60]]);horse(c,.56,.66,.36,'#eef0ee','#1e78bd');word(c,'ATHENS',.58,.34,.125,'#eef0ee','600',.08);word(c,'MARKOPOULO',.60,.19,.072,'#eef0ee','600',.10)}],
 // Purple, the class on it.
 class:[4.5,2.7,2.2,2.6,on(.8,c=>{box(c,'#4b1f63',0,0,.8,.945);box(c,'#8c3fa0',0,.86,.8,.085);box(c,'#2b5fae',0,0,.8,.055);word(c,'ATHENS',.4,.74,.095,'#f0edf0','700',.05);word(c,'JUMPING',.4,.56,.082,'#f0edf0','600',.05);word(c,'GRAND PRIX',.4,.455,.082,'#f0edf0','600',.05);line(c,'#c9a9d6',.006,[[.2,.655],[.6,.655]]);c.save();c.beginPath();c.rect(.1,.06,.6,.32);c.clip();horse(c,.42,.20,.36,'#f0edf0','#4b1f63');c.restore()})],
 // Grey stones laid in white mortar, no two of them alike.
 stone:[0,3.05,2.4,3,on(.6,(c,r)=>{box(c,'#e6e5df',0,0,.6,.75);let y=.010,j=0;while(y<.75){const h=.060+.034*r();let x=-.04*r()-(j%2)*.05;while(x<.6){const w=.075+.085*r(),g=()=>.008*(r()-.5),k=['#5f676b','#6e7577','#828988','#545c62','#777c7b','#939894'][Math.floor(r()*6)];poly(c,k,[[x+.010+g(),y+.006+g()],[x+w*.5,y+g()*.6],[x+w-.006+g(),y+.007+g()],[x+w+g()*.5,y+h*.5],[x+w-.010+g(),y+h-.008+g()],[x+w*.45,y+h-.002+g()],[x+.006+g(),y+h-.010+g()],[x+g(),y+h*.55]]);line(c,'rgba(210,214,212,.35)',.004,[[x+.016,y+h-.014],[x+w-.02,y+h-.013]]);x+=w+.010}y+=h+.008;j++}})],
 // The striped sails, one blue band after the other.
 sail:[0,6.05,1.95,1.95,c=>{box(c,'#eeeee9',0,0,1,1);for(let i=0;i<6;i++)poly(c,i===2?'#2a6fbe':'#2f7cc9',[[0,.06+i*.165],[1,.02+i*.165],[1,.10+i*.165],[0,.145+i*.165]]);line(c,'rgba(90,110,130,.30)',.006,[[.33,0],[.31,1]]);line(c,'rgba(90,110,130,.30)',.006,[[.68,0],[.66,1]])}]
}
