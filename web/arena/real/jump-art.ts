// What is printed on the wings of a touring show: dials, letters one above the other, the marks of the firms that
// pay for a fence. All of them are marks of this game (sponsors.ts), in the places and colours of the real ones.
// Cells of an eighth of the sheet, y upwards; a tall cell runs from 0 to its height in widths.
export type Pen=CanvasRenderingContext2D
type P=readonly [number,number]
export type Cell=[x:number,y:number,w:number,h:number,paint:(c:Pen,r:()=>number,w:number,h:number)=>void]
const {PI,sin,cos}=Math
export const poly=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
export const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()}
export const ring=(c:Pen,k:string,w:number,x:number,y:number,r:number)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()}
export const say=(c:Pen,t:string,x:number,y:number,s:number,ink:string,font:string,w=9,flat=1)=>{c.save();c.translate(x,y);c.scale(.01*flat,-.01);c.font=font.replace('SIZE',s*100+'px');c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;const m=c.measureText(t).width*.01*flat;if(m>w)c.scale(w/m,1);c.fillText(t,0,0);c.restore()}
export const sans='760 SIZE "Archivo Variable",Archivo,sans-serif',serif='640 SIZE Besley,Georgia,serif'
// A pennant on its staff, the mark of the yard in the harbour.
const pennant=(c:Pen,k:string,x:number,y:number,s:number)=>{poly(c,k,[[x-.62*s,y+.42*s],[x+.70*s,y+.10*s],[x-.62*s,y-.22*s]]);c.fillRect(x-.76*s,y-.62*s,.09*s,1.10*s)}
export const horse=(c:Pen,k:string,x:number,y:number,s:number)=>{for(const [a,b,w] of [[0,0,.16],[.20,-.16,.13],[.42,-.30,.10]] as const){c.strokeStyle=k;c.lineWidth=w*s;c.lineCap='butt';c.beginPath();c.moveTo(x-.62*s+a*s,y+.44*s+b*.4*s);c.quadraticCurveTo(x-.1*s+a*s*.6,y+.30*s+b*s*.7,x+.66*s,y+(.34+b*1.5)*s);c.stroke()}}
export type Firm={town:string,firm:string,paint:string,second:string,name:string,accent:string}
export function tour(o:Firm):Record<string,Cell>{
 const {town,firm,paint,second,name,accent}=o
 return {
  dial:[0,6,2,2,c=>{
   c.fillStyle=paint;c.fillRect(0,0,1,1);ring(c,'#f4f4f0',.022,.5,.5,.478);disc(c,'#aeb4b9',.5,.5,.42);const g=c.createLinearGradient(.2,.9,.8,.1);g.addColorStop(0,'#f8f9f9');g.addColorStop(.45,'#c4cace');g.addColorStop(1,'#eef0f0');c.fillStyle=g;c.beginPath();c.arc(.5,.5,.395,0,2*PI);c.fill();ring(c,'#6d7479',.006,.5,.5,.355)
   for(let i=0;i<60;i++){const a=i*PI/30,l=i%5?.012:.030;c.strokeStyle='#1c2330';c.lineWidth=i%5?.004:.010;c.beginPath();c.moveTo(.5+.350*sin(a),.5+.350*cos(a));c.lineTo(.5+(.350-l)*sin(a),.5+(.350-l)*cos(a));c.stroke()}
   for(let i=1;i<=12;i++){const a=i*PI/6;say(c,String(i),.5+.275*sin(a),.5+.275*cos(a),.082,'#1c2330',sans)}
   for(const [t,l,w] of [[10*PI/6+PI/14,.17,.022],[2*PI*.14,.26,.014]] as const){c.strokeStyle='#22314f';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(.5-.04*sin(t),.5-.04*cos(t));c.lineTo(.5+l*sin(t),.5+l*cos(t));c.stroke()}disc(c,'#22314f',.5,.5,.018)}],
  ring:[2,6,2,2,c=>{c.fillStyle=paint;c.fillRect(0,0,1,1);ring(c,'#f4f4f0',.022,.5,.5,.478);pennant(c,'#f4f4f0',.5,.52,.34)}],
  mark:[4,6,2,2,c=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,1,1);horse(c,accent,.5,.56,.46);say(c,town,.5,.20,.085,accent,sans,.8)}],
  cross:[0,2,2,4,(c,_r)=>{c.fillStyle='#1f4fa3';c.fillRect(0,0,1,2);poly(c,'#f5f5f1',[[0,.42],[.13,.42],[1,1.50],[1,1.66],[.87,1.66],[0,.58]]);poly(c,'#f5f5f1',[[1,.42],[.87,.42],[0,1.50],[0,1.66],[.13,1.66],[1,.58]]);poly(c,'#1a3f86',[[.36,1.04],[.5,1.215],[.64,1.04],[.5,.865]]);horse(c,'#f5f5f1',.5,1.78,.22);say(c,town,.5,.27,.14,'#f5f5f1',sans,.86);say(c,firm,.5,.12,.075,'#f5f5f1',sans,.86)}],
  letters:[2,0,1,6,c=>{c.fillStyle='#f7f6f1';c.fillRect(0,0,1,6);const t=[...town.slice(0,8)],s=5.7/t.length;t.forEach((l,i)=>say(c,l,.5,5.85-s*(i+.5),Math.min(1.02,s*1.06),accent,sans,.86))}],
  crest:[3,3,2,3,c=>{
   c.fillStyle='#f7f6f1';c.fillRect(0,0,1,1.5);const x0=.30,x1=.70,y0=.36,y1=1.06;c.save();c.beginPath();c.moveTo(x0,y1);c.lineTo(x1,y1);c.lineTo(x1,.62);c.quadraticCurveTo(x1,.42,.5,y0);c.quadraticCurveTo(x0,.42,x0,.62);c.closePath();c.fillStyle='#f7f6f1';c.fill();c.clip()
   for(let i=-1;i<6;i++)for(let j=-1;j<5;j++){const x=x0+i*.114,y=y0+j*.21;poly(c,'#c4202b',[[x,y],[x+.057,y+.105],[x+.114,y],[x+.057,y-.105]])}c.restore()
   c.strokeStyle='#b08a3c';c.lineWidth=.014;c.beginPath();c.moveTo(x0,y1);c.lineTo(x1,y1);c.lineTo(x1,.62);c.quadraticCurveTo(x1,.42,.5,y0);c.quadraticCurveTo(x0,.42,x0,.62);c.closePath();c.stroke();ring(c,'#b08a3c',.012,.5,.74,.455);say(c,town,.5,.13,.105,'#9b7a36',serif,.8)}],
  poster:[3,0,2,3,c=>{c.fillStyle='#17181a';c.fillRect(0,0,1,1.5);c.strokeStyle='#e9e4d6';c.lineWidth=.012;c.strokeRect(.06,.06,.88,1.38);poly(c,'#e9e4d6',[[.5,1.30],[.70,1.18],[.70,.94],[.5,.80],[.30,.94],[.30,1.18]]);poly(c,'#17181a',[[.5,1.22],[.63,1.14],[.63,.98],[.5,.89],[.37,.98],[.37,1.14]]);say(c,town,.5,.62,.135,'#e9e4d6',sans,.78);say(c,'JUMP-OFF',.5,.46,.085,'#e9e4d6',sans,.78);const g=c.createLinearGradient(0,.1,0,.4);g.addColorStop(0,'#c2571b');g.addColorStop(1,'#17181a');c.fillStyle=g;c.fillRect(.072,.072,.856,.32)}],
  firm:[5,2,2,4,c=>{c.fillStyle='#f7f7f3';c.fillRect(0,0,1,2);c.save();c.translate(.5,1.42);c.rotate(PI/4);c.fillStyle='#f0b51d';c.fillRect(-.13,-.13,.26,.26);c.fillStyle='#f7f7f3';c.fillRect(-.055,-.055,.11,.11);c.restore();say(c,name,.5,1.03,.21,second,sans,.80);c.save();c.beginPath();c.rect(0,0,1,.72);c.clip();for(const [k,q] of [[second,.70],['#f7f7f3',.60],['#f0b51d',.50],['#f7f7f3',.38],[second,.28]] as const)disc(c,k,.5,.02,q*.72);c.restore()}],
  band:[5,0,3,1,c=>{c.fillStyle='#f6f5f0';c.fillRect(0,0,1,1);say(c,firm,.5,.5,.66,paint,serif,.9,1/3)}],
  bandTown:[5,1,3,1,c=>{c.fillStyle='#f6f5f0';c.fillRect(0,0,1,1);say(c,town,.5,.5,.72,accent,sans,.9,1/3)}],
  name:[7,2,1,1,c=>{c.fillStyle=paint;c.fillRect(0,0,1,1);say(c,firm,.5,.5,.24,'#f4f4f0',serif,.86)}],
  // A lotus on ribbed orange, the lines left pale by a stencil, a plaited border on the side of the poles.
  lotus:[7,3,1,3,(c,r)=>{
   const pale='#f9e7db',g=c.createLinearGradient(0,0,1,0);g.addColorStop(0,'#e56a26');g.addColorStop(.5,'#ee8038');g.addColorStop(1,'#df6220');c.fillStyle=g;c.fillRect(0,0,1,3)
   for(let i=0;i<26;i++){c.globalAlpha=.10+.10*r();c.fillStyle=i%2?'#a63f10':'#ffc08a';c.fillRect(.20+i*.031,0,.012,3)}c.globalAlpha=1
   const line=(w:number,p:readonly number[])=>{c.strokeStyle=pale;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)c.bezierCurveTo(p[i],p[i+1],p[i+2],p[i+3],p[i+4],p[i+5]);c.stroke()}
   // The border: two threads that cross, a drop in every eye.
   c.fillStyle=pale;c.fillRect(.0,0,.035,3);c.fillRect(.185,0,.030,3);for(const s of [-1,1])line(.017,[.11,0,...Array.from({length:20},(_,i)=>{const y=i*.15,q=(i%2?-1:1)*s*.062;return [.11+q,y+.03,.11+q,y+.12,.11,y+.15]}).flat()]);for(let i=0;i<20;i++)disc(c,pale,.11,i*.15+.075,.014,.026)
   // The flower: seven petals out of one eye, the middle one up to the edge of the board.
   for(const [a,l,w] of [[0,.52,.11],[.42,.46,.10],[-.42,.46,.10],[.86,.42,.09],[-.86,.40,.09],[1.36,.34,.075],[-1.36,.32,.075]] as const){const X=.61,Y=2.40,s=sin(a),q=cos(a),P=(u:number,v:number)=>[X+s*u*l+q*v*w,Y+q*u*l-s*v*w];line(.026,[X,Y,...P(.35,1.3),...P(.70,1.0),...P(1,0),...P(.70,-1.0),...P(.35,-1.3),X,Y]);line(.014,[...P(.18,0),...P(.4,.12),...P(.6,-.10),...P(.80,0)])}
   disc(c,pale,.61,2.40,.060);disc(c,'#e56a26',.61,2.40,.034)
   // Long leaves that fall from it to both sides, and the stem with its coil at the foot.
   for(const [d,e] of [[.00,.34],[.10,.29],[.20,.22],[.30,.15]] as const){line(.026-.03*d,[.60,2.30-d*.3,.56-d*.2,2.02-d,.40+e*.1,1.90-d,.255,1.62-d*1.5]);line(.026-.03*d,[.62,2.30-d*.3,.66+d*.2,2.02-d,.84-e*.1,1.90-d,.975,1.62-d*1.5])}
   line(.040,[.61,2.28,.60,1.90,.70,1.55,.62,1.22,.52,.92,.27,.90,.27,.55,.27,.22,.55,.12,.76,.24,.95,.36,.93,.72,.72,.76,.54,.79,.46,.60,.58,.52]);disc(c,pale,.60,.545,.052);line(.022,[.62,1.22,.72,1.02,.93,1.08,.95,1.30]);line(.022,[.64,1.40,.80,1.36,.92,1.50,.965,1.40]);disc(c,pale,.95,1.32,.022)
   for(const y of [.03,2.97]){c.fillStyle=pale;c.fillRect(0,y-.03,1,.06)}
  }]
 }
}
// Pampelonne: the tour's boards, the oval of the show itself, and a slice of blue agate, printed as high as a post.
export function bay(o:Firm):Record<string,Cell>{
 const {lotus:_,...rest}=tour(o)
 return {...rest,
  oval:[6,6,2,2,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,1);for(const [a,w] of [[0,.030],[.13,.026],[.26,.022],[.39,.016]] as const){c.strokeStyle=['#a58f63','#8f8d8a','#b7a77f','#8f8d8a'][Math.round(a/.13)];c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(.36+a*.62,.70);c.quadraticCurveTo(.33+a*.8,.84-a*.18,.50+a*.55,.95-a*.36);c.stroke()}say(c,'PAMPELONNE',.5,.56,.125,'#6e6c69',serif.replace('640','420'),.86);say(c,'GRAND PRIX',.5,.43,.070,'#8a8784',sans.replace('760','420'),.86);say(c,o.firm,.5,.27,.135,o.paint,serif,.84)}],
  agate:[7,3,1,3,(c,r)=>{
   c.fillStyle='#dfe8f0';c.fillRect(0,0,1,3)
   // Bands that follow one another round a hollow somewhere beside the picture, each bent a little otherwise than the last.
   for(const [X,Y,n] of [[-.25,.55,26],[1.30,1.75,28],[-.15,2.75,20]] as const)for(let i=n;i>0;i--){const R=i*.058+.02*r();c.strokeStyle=['#1d4f95','#2f74b8','#e8eef4','#6fa3d4','#c4d9ec','#17396f','#c79a4a','#9fc3e2'][Math.floor(r()*8)];c.lineWidth=.012+.040*r();c.globalAlpha=.55+.4*r();c.beginPath();for(let j=0;j<=40;j++){const a=j*PI/20,q=R*(1+.10*sin(a*3+X*9)+.05*sin(a*7+i*.35)+.02*sin(a*13+i));c.lineTo(X+q*cos(a),Y+q*1.25*sin(a))}c.stroke()}
   c.globalAlpha=1;for(let i=0;i<16;i++){c.strokeStyle='#d9b36a';c.lineWidth=.004+.004*r();c.globalAlpha=.7;c.beginPath();let x=r(),y=3*r();c.moveTo(x,y);for(let j=0;j<6;j++){x+=.12*(r()-.5);y+=.13*(r()-.3);c.lineTo(x,y)}c.stroke()}c.globalAlpha=1}]
 }
}
// Cascais: what the tour brings, and what the town, the riding school and the sadler of the place have put up.
export function coast(o:Firm):Record<string,Cell>{
 const {town,firm,paint,second,accent}=o,{dial,ring:mark_,name:plate,band,bandTown}=tour(o),upward=(c:Pen,t:string,x:number,y:number,s:number,ink:string,font:string,w:number)=>{c.save();c.translate(x,y);c.rotate(PI/2);say(c,t,0,0,s,ink,font,w);c.restore()}
 return {
  dial,ring:mark_,band,bandTown,name:[6,7,1,1,plate[4]],
  guild:[4,6,2,2,c=>{
   c.fillStyle=paint;c.fillRect(0,0,1,1);const edge=(k:string,w:number,s:number)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(.5-.36*s,.5+.36*s);c.quadraticCurveTo(.5-.18*s,.5+.36*s,.5,.5+.45*s);c.quadraticCurveTo(.5+.18*s,.5+.36*s,.5+.36*s,.5+.36*s);c.lineTo(.5+.36*s,.5-.02*s);c.quadraticCurveTo(.5+.34*s,.5-.30*s,.5,.5-.46*s);c.quadraticCurveTo(.5-.34*s,.5-.30*s,.5-.36*s,.5-.02*s);c.closePath();c.stroke()}
   edge('#f4f4f0',.030,1);edge('#f4f4f0',.008,.88);horse(c,'#f4f4f0',.5,.52,.36);say(c,'1.60',.5,.25,.11,'#f4f4f0',sans,.4)}],
  spine:[2,0,1,6,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,6);upward(c,firm,.5,3,.92,paint,serif,5.2)}],
  up:[7,3,1,3,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,3);upward(c,town,.52,1.5,.66,'#1b1d20',sans,2.7)}],
  coast:[5,2,3,1,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,1);say(c,'Hipódromo Municipal Manuel Possolo',.5,.5,.20,'#2b2e33',serif.replace('640','460'),.96,1/3)}],
  town:[3,1,2,1,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,1);say(c,town,.5,.5,.80,'#1b1d20',sans,.92,.23)}],
  bandDark:[3,0,2,1,c=>{c.fillStyle=second;c.fillRect(0,0,1,1);say(c,firm,.5,.5,.74,'#f4f4f0',serif,.92,.21)}]
 }
}
// Falsterbo: the crest of the show, a saddler from the coast, a feed merchant, a firm of timber.
export function heath(o:Firm&{saddler:string,feed:string}):Record<string,Cell>{
 const {town,paint,saddler,feed}=o,{dial,ring:mark_,name:plate,band,bandTown}=tour(o),upward=(c:Pen,t:string,x:number,y:number,s:number,ink:string,font:string,w:number)=>{c.save();c.translate(x,y);c.rotate(PI/2);say(c,t,0,0,s,ink,font,w);c.restore()},oval=(c:Pen,k:string,w:number,a:number,b:number)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(.5,1.02,a,b,0,0,2*PI);c.stroke()}
 return {
  dial,ring:mark_,band,bandTown,name:[6,7,1,1,plate[4]],
  crest:[0,2,2,4,c=>{
   c.fillStyle='#f8f7f3';c.fillRect(0,0,1,2);oval(c,'#a5813f',.020,.44,.86);oval(c,'#a5813f',.008,.405,.815);say(c,town,.5,1.60,.125,'#20242c',serif,.62);say(c,'HORSE SHOW',.5,.47,.080,'#20242c',serif,.56)
   c.fillStyle='#1b2234';c.beginPath();c.ellipse(.5,1.06,.215,.36,0,0,2*PI);c.fill();c.strokeStyle='#a5813f';c.lineWidth=.014;c.stroke();horse(c,'#ece6d6',.5,1.10,.24);for(const e of [-1,1])for(let i=0;i<6;i++){const a=.35+i*.30;poly(c,'#a5813f',[[.5+e*.25*sin(a),1.06-.42*cos(a)],[.5+e*(.25*sin(a)+.055),1.06-.42*cos(a)+.045],[.5+e*(.25*sin(a)+.012),1.06-.42*cos(a)+.075]])}
   say(c,'1920',.5,.66,.066,'#a5813f',serif,.3)}],
  label:[3,3,2,3,c=>{c.fillStyle='#e9eae6';c.fillRect(0,0,1,1.5);c.fillStyle='#17191b';for(const x of [.045,.925])c.fillRect(x,0,.030,1.5);say(c,feed,.5,1.27,.20,'#17191b',sans,.66);disc(c,'#9dbcae',.5,.80,.215);horse(c,'#e9eae6',.5,.82,.22);say(c,'STERLING',.40,.42,.075,'#17191b',sans,.5);say(c,'havre och hö',.40,.32,.060,'#17191b',serif,.5);for(let i=0;i<4;i++){c.fillStyle='rgba(23,25,27,.7)';c.fillRect(.15,.22-.035*i,.42-.07*(i%3),.010)}}],
  tablet:[3,0,2,3,c=>{c.fillStyle='#1c5138';c.fillRect(0,0,1,1.5);c.strokeStyle='#d6b94c';c.lineWidth=.024;c.strokeRect(.055,-.1,.89,1.70);pennant(c,'#d6b94c',.5,1.14,.17);say(c,'STRANDGÅRDEN',.5,.90,.115,'#d6b94c',serif,.74)}],
  stair:[2,0,1,6,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,6);upward(c,saddler,.5,2.7,.98,'#1f4a34',serif,4.6)}],
  up:[7,3,1,3,c=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,1,3);upward(c,town,.52,1.5,.44,'#6d7075',serif,2.6)}]
 }
}
