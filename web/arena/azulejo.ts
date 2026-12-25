// The long picture on the tiled wall of Cascais: ships in the bay and two horses in the surf,
// painted in cobalt over 320 tiles. The wall has been mended by people who did not have the drawing.
type Pen=CanvasRenderingContext2D
type P=readonly [number,number]
const {PI,sin,cos}=Math
const W=3.2,cols=32,rows=10,ink='#17408c',deep='#0f2e6b',mid='#4a76bd',pale='#a9c1e6',faint='#d3dff0',tin='#eeece1'
const smooth=(c:Pen,p:readonly P[],closed=true)=>{const n=p.length;c.beginPath();for(let i=0;i<=n-(closed?0:2);i++){const a=p[i%n],b=p[(i+1)%n],m:P=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?c.quadraticCurveTo(a[0],a[1],m[0],m[1]):closed?c.moveTo(m[0],m[1]):c.lineTo(a[0],a[1])}if(!closed)c.lineTo(p[n-1][0],p[n-1][1])}
const stroke=(c:Pen,k:string,w:number,p:readonly P[],closed=false)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';smooth(c,p,closed);c.stroke()}
const wash=(c:Pen,k:string|CanvasGradient,p:readonly P[])=>{c.fillStyle=k;smooth(c,p);c.fill()}
const flat=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const near:P[]=[[1.03,.77],[.97,.86],[.92,.93],[.905,1.0],[.87,.94],[.77,.885],[.66,.76],[.57,.705],[.42,.665],[.26,.70],[.13,.665],[.06,.56],[.05,.44],[-.02,.345],[-.13,.30],[-.22,.18],[-.30,.12],[-.27,.075],[-.19,.10],[-.09,.215],[.03,.255],[.15,.32],[.27,.385],[.44,.355],[.58,.375],[.70,.345],[.84,.375],[.90,.29],[.92,.19],[.985,.15],[.95,.11],[.875,.135],[.845,.25],[.81,.30],[.69,.275],[.62,.33],[.73,.47],[.80,.575],[.855,.68],[.93,.70],[1.0,.705]]
const far:P[][]=[[[.18,.42],[.24,.30],[.13,.19],[.02,.17],[-.04,.07],[.00,.05],[.07,.12],[.19,.13],[.33,.26],[.32,.40]],[[.60,.42],[.76,.40],[.92,.46],[1.01,.40],[1.08,.35],[1.11,.38],[1.03,.46],[.93,.53],[.74,.50]]]
const horse=(c:Pen,x:number,y:number,s:number,dark:number)=>{
 c.save();c.translate(x,y);c.scale(-s,s)
 for(const l of far){wash(c,dark?ink:mid,l);stroke(c,deep,.012,l,true)}
 // Tail and mane fly behind, one brush stroke for each lock.
 for(let i=0;i<9;i++)stroke(c,i%3?ink:mid,.022-.0015*i,[[.10,.65],[-.04,.70+.012*i],[-.20,.66+.030*i-.10],[-.34-.02*(i%4),.60+.036*i-.12]])
 wash(c,dark?mid:tin,near)
 c.save();smooth(c,near);c.clip();c.globalAlpha=.75;for(const [k,p] of [[dark?ink:pale,[[-.3,.05],[.05,.40],[.28,.46],[.45,.42],[.62,.44],[.9,.38],[1.0,.1]]],[dark?ink:pale,[[.06,.62],[.16,.50],[.24,.40],[.10,.36]]],[dark?ink:pale,[[.60,.62],[.66,.50],[.60,.40],[.72,.42],[.74,.52]]],[dark?ink:pale,[[.80,.70],[.88,.72],[.92,.80],[.84,.78]]]] as [string,P[]][])wash(c,k,p);c.globalAlpha=.5;for(let i=0;i<14;i++)stroke(c,dark?deep:mid,.008,[[.12+.05*i,.66-.02*(i%3)],[.15+.05*i,.56],[.13+.05*i,.46]]);c.restore()
 stroke(c,deep,.015,near,true)
 for(let i=0;i<10;i++){const t=i/9;stroke(c,i%2?deep:ink,.020,[[.89-.30*t,.95-.23*t],[.80-.32*t,1.0-.20*t+.02*(i%3)],[.70-.33*t,.95-.17*t+.03*(i%2)]])}
 c.fillStyle=deep;c.beginPath();c.arc(.935,.845,.014,0,7);c.fill();stroke(c,deep,.010,[[1.0,.76],[.985,.765]]);c.restore()
}
const ship=(c:Pen,x:number,y:number,s:number,bold:boolean)=>{
 const b=bold?ink:mid;c.save();c.translate(x,y);c.scale(s,s);const hull:P[]=[[-.50,.20],[-.46,.22],[-.30,.13],[.05,.10],[.30,.14],[.46,.27],[.52,.26],[.44,.08],[.36,-.02],[-.34,-.02],[-.44,.06]]
 for(const [m,h] of [[-.26,.78],[.04,.98],[.30,.74]] as const){stroke(c,deep,.018,[[m,.1],[m,h*.6],[m,h]]);flat(c,mid,[[m,h],[m-.16,h-.02],[m-.09,h-.045],[m-.16,h-.07],[m,h-.06]])}
 for(const [m,y0,w,h] of [[-.26,.24,.13,.25],[-.26,.53,.095,.17],[.04,.22,.17,.34],[.04,.61,.12,.24],[.30,.26,.12,.23],[.30,.53,.085,.15]] as const){const p:P[]=[[m-w,y0],[m-w*.7,y0+h*.5],[m-w*.85,y0+h],[m+w*.85,y0+h],[m+w*1.35,y0+h*.5],[m+w,y0]];wash(c,bold?tin:faint,p);c.globalAlpha=.6;wash(c,pale,[[m-w*.8,y0+.02],[m-w*.6,y0+h*.6],[m-w*.2,y0+h*.9],[m-w*.2,y0+.03]]);c.globalAlpha=1;stroke(c,b,.013,p,true);if(m===.04&&y0<.3){stroke(c,b,.035,[[m+.04,y0+.05],[m+.05,y0+.17],[m+.04,y0+.29]]);stroke(c,b,.035,[[m-.06,y0+.17],[m+.05,y0+.17],[m+.16,y0+.17]])}}
 for(const [a,d] of [[[-.26,.78],[-.50,.20]],[[.04,.98],[-.26,.5]],[[.04,.98],[.30,.5]],[[.30,.74],[.62,.36]],[[.46,.27],[.64,.37]]] as [P,P][])stroke(c,b,.009,[a,[(a[0]+d[0])/2,(a[1]+d[1])/2],d]);wash(c,b,hull);stroke(c,deep,.014,hull,true);stroke(c,pale,.016,[[-.42,.11],[-.1,.065],[.2,.07],[.42,.15]]);for(let i=0;i<7;i++){c.fillStyle=faint;c.fillRect(-.33+i*.10,.022,.026,.024)}c.restore()
}
const cloud=(c:Pen,x:number,y:number,s:number)=>{for(const [i,[a,b,r]] of ([[-.14,0,.055],[-.06,.03,.075],[.04,.035,.085],[.14,.01,.06]] as const).entries()){c.fillStyle=i%2?faint:'#dfe7f2';c.beginPath();c.arc(x+a*s,y+b*s,r*s,0,7);c.fill();c.strokeStyle=mid;c.lineWidth=.0065;c.beginPath();c.arc(x+a*s,y+b*s,r*s,.2+i*.2,PI*.95+i*.1);c.stroke();c.beginPath();c.arc(x+a*s+.01,y+b*s-.01,r*s*.5,PI*.2,PI*1.1);c.stroke()}stroke(c,mid,.008,[[x-.22*s,y-.045*s],[x,y-.06*s],[x+.24*s,y-.04*s]])}
const scene=(c:Pen,r:()=>number)=>{
 c.fillStyle=tin;c.fillRect(0,0,W,1);
 for(let i=0;i<34;i++){c.globalAlpha=.28;const y=.56+.36*r(),x=W*r();stroke(c,pale,.012+.012*r(),[[x-.25,y],[x,y+.012*(r()-.5)],[x+.3*r()+.1,y+.01*(r()-.5)]])}c.globalAlpha=1
 cloud(c,.52,.83,1.15);cloud(c,1.42,.80,.85);cloud(c,2.06,.86,1.0);cloud(c,2.52,.76,.7);for(const [x,y,s] of [[1.15,.86,.05],[1.24,.82,.035],[1.70,.74,.045],[2.30,.70,.04]] as const)stroke(c,ink,.009,[[x-s,y+s*.35],[x-s*.4,y+s*.5],[x,y],[x+s*.4,y+s*.5],[x+s,y+s*.3]])
 // The far shore, the bay, the fort on its rock.
 wash(c,faint,[[.1,.55],[.45,.60],[.8,.575],[1.2,.59],[1.7,.55]]);stroke(c,mid,.007,[[.1,.553],[.45,.60],[.8,.575],[1.2,.59],[1.7,.553]])
 const g=c.createLinearGradient(0,.55,0,.12);g?.addColorStop(0,'#8fb0de');g?.addColorStop(.35,'#bcd0ec');g?.addColorStop(1,'#e2e9f1');c.fillStyle=g??pale;c.fillRect(0,.1,W,.45)
 for(let j=0;j<17;j++){const y=.54-.020*j-.0006*j*j;for(let i=0;i<5+j%3;i++){const x=W*r(),l=.10+.22*r(),a=.004+.0011*j;stroke(c,r()<.4?ink:mid,.0045+.0006*j,Array.from({length:7},(_,q)=>[x+l*q/6,y+a*sin(q*2.1+i)] as P))}}
 wash(c,mid,[[2.42,.47],[2.55,.53],[2.66,.60],[2.95,.63],[3.35,.66],[3.35,.36],[2.75,.38],[2.55,.42]]);for(let i=0;i<20;i++){const x=2.52+.6*r();stroke(c,ink,.008,[[x,.60-.05*r()],[x-.02,.52],[x+.02,.43+.04*r()]])}
 flat(c,tin,[[2.70,.60],[2.70,.74],[2.96,.74],[2.96,.60]]);flat(c,pale,[[2.88,.60],[2.88,.74],[2.96,.74],[2.96,.60]]);stroke(c,ink,.009,[[2.70,.60],[2.70,.67],[2.70,.74],[2.96,.74],[2.96,.60]]);for(let i=0;i<6;i++)flat(c,ink,[[2.70+i*.047,.74],[2.70+i*.047,.765],[2.72+i*.047,.765],[2.72+i*.047,.74]]);flat(c,tin,[[2.77,.76],[2.785,.91],[2.835,.91],[2.85,.76]]);stroke(c,ink,.009,[[2.77,.76],[2.785,.91]]);stroke(c,ink,.009,[[2.85,.76],[2.835,.91]]);flat(c,ink,[[2.775,.91],[2.81,.965],[2.845,.91]]);for(const y of [.64,.80,.86])flat(c,deep,[[2.80,y],[2.80,y+.03],[2.82,y+.03],[2.82,y]])
 ship(c,.34,.475,.16,false);ship(c,1.62,.485,.15,false);ship(c,.93,.40,.46,true);for(let i=0;i<9;i++)stroke(c,i%2?ink:mid,.008,[[.66+.03*i,.395-.012*(i%4)],[.80+.05*i,.385-.012*(i%4)],[.92+.05*i,.395-.012*(i%4)]])
 // The surf, and the horses in it.
 wash(c,'#ece8d6',[[-.2,-.1],[-.1,.16],[.6,.19],[1.2,.13],[1.9,.17],[2.6,.22],[3.5,.30],[3.5,-.1]]);for(let j=0;j<3;j++)stroke(c,j?pale:mid,.012-.002*j,Array.from({length:26},(_,i)=>[i*.13,.20-.03*j+.05*(i/25)**2+.012*sin(i*1.7+j*2)] as P))
 horse(c,2.16,.125,.40,1);horse(c,1.92,.095,.44,0)
 for(const [x,s] of [[1.52,1],[1.66,.7],[1.90,.8],[2.10,1.1],[2.30,.9],[2.42,.6]] as const)for(let i=0;i<11;i++){const a=PI*(.1+.08*i);c.fillStyle=i%3?'#f6f5ee':pale;c.beginPath();c.arc(x+.07*s*cos(a)*(1+.5*r()),.115+.07*s*sin(a)*r(),.006+.009*r(),0,7);c.fill()}
 for(let i=0;i<16;i++){const x=.2+2.9*r();stroke(c,mid,.006,[[x,.125+.02*r()],[x+.015,.15],[x+.035*(r()-.3),.175+.03*r()]])}
 // The border: scrolls that lean on each other, yellow at every second tile.
 for(const [y,e] of [[0,1],[.9,-1]] as const){c.fillStyle=ink;c.fillRect(0,y,W,.1);c.fillStyle='#e3b23f';c.fillRect(0,e>0?.088:.9,W,.012);for(let i=0;i<cols;i++){const x=(i+.5)*.1,u=y+.05;c.strokeStyle=tin;c.lineWidth=.012;c.beginPath();c.arc(x-.012*e,u-.006,.024,i%2?0:PI,i%2?PI*1.6:PI*2.6);c.stroke();c.beginPath();c.ellipse(x+.034,u+(i%2?.012:-.012),.020,.008,i%2?.7:-.7,0,7);c.fillStyle=pale;c.fill();if(i%2){c.fillStyle='#e3b23f';c.beginPath();c.arc(x,u,.009,0,7);c.fill()}}}
}
// `half` 0 is the left part, 1 the right one: together they make one picture of 3.2 to 1.
export const azulejo=(half:number)=>(c:Pen)=>{
 // Both halves must throw the same dice.
 let seed=77;const q=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};c.scale(2/W,1);c.translate(-half*W/2,0);scene(c,q)
 const i0=half*cols/2,m=c.getTransform?.(),own=c.canvas
 // No tile was laid quite where the brush had been.
 if(m&&own)for(let i=i0;i<i0+cols/2;i++)for(let j=0;j<rows;j++){const x=m.a*i*.1+m.e,y=m.d*(j+1)*.1+m.f,w=m.a*.1,h=-m.d*.1,dx=(q()-.5)*.045*w,dy=(q()-.5)*.045*h;if(q()<.45)continue;c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(x+1,y+1,w-2,h-2);c.clip();if(i===21&&j===6){c.translate(x+w/2,y+h/2);c.rotate(PI);c.drawImage(own,x,y,w,h,-w/2,-h/2,w,h)}else c.drawImage(own,x,y,w,h,x+dx,y+dy,w,h);c.restore()}
 const at=(i:number,j:number,fn:()=>void)=>{c.save();c.translate(i*.1,j*.1);c.scale(.1,.1);c.beginPath();c.rect(0,0,1,1);c.clip();fn();c.restore()}
 // Two from another wall, one that nobody has painted, one that is gone.
 at(8,3,()=>{c.fillStyle='#efe6cf';c.fillRect(0,0,1,1);for(let i=0;i<4;i++){const a=i*PI/2;c.fillStyle=i%2?'#c9822e':'#3f7a4a';c.beginPath();c.ellipse(.5+.22*cos(a),.5+.22*sin(a),.24,.10,a,0,7);c.fill();c.fillStyle=deep;c.beginPath();c.arc(i&1,i>>1,.26,0,7);c.fill()}c.fillStyle='#e3b23f';c.beginPath();c.arc(.5,.5,.11,0,7);c.fill()})
 at(23,7,()=>{c.fillStyle=tin;c.fillRect(0,0,1,1);ship(c,.5,.12,.8,true)})
 at(14,2,()=>{c.fillStyle='#e6e2d2';c.fillRect(0,0,1,1)});at(28,4,()=>{c.fillStyle='#a89c86';c.fillRect(0,0,1,1);for(let i=0;i<30;i++){c.fillStyle=i%2?'#93876f':'#b9ae98';c.fillRect(q(),q(),.10,.07)}})
 for(let i=i0;i<i0+cols/2;i++)for(let j=0;j<rows;j++){c.globalAlpha=.10*q();c.fillStyle=q()<.5?'#22324e':'#fff8e0';c.fillRect(i*.1,j*.1,.1,.1);if(q()<.16){c.globalAlpha=.8;c.fillStyle='#b8ab92';const u=q()<.5?0:1,v=q()<.5?0:1,s=.010+.018*q();c.beginPath();c.moveTo((i+u)*.1,(j+v)*.1);c.lineTo((i+u)*.1+(u?-s:s),(j+v)*.1);c.lineTo((i+u)*.1,(j+v)*.1+(v?-s:s));c.fill()}if(q()<.07){c.globalAlpha=.7;const y=j*.1+.02+.06*q();c.strokeStyle='#7b705c';c.lineWidth=.0022;c.beginPath();c.moveTo(i*.1,y);c.lineTo(i*.1+.05,y+.02*(q()-.5));c.lineTo(i*.1+.1,y+.05*(q()-.5));c.stroke()}}
 c.globalAlpha=.9;c.strokeStyle='#b0a68f';c.lineWidth=.0055;c.beginPath();for(let i=i0;i<=i0+cols/2;i++){c.moveTo(i*.1,0);c.lineTo(i*.1,1)}for(let j=0;j<=rows;j++){c.moveTo(i0*.1,j*.1);c.lineTo((i0+cols/2)*.1,j*.1)}c.stroke();c.globalAlpha=1
}
