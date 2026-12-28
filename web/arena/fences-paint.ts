// What a brush or a kiln has to do and a saw cannot: painted tiles, mosaic,
// signs. One sheet of 1024 pixels for a ring, laid out in eighths, y upwards.
import type * as T from 'three'
import {canvasTexture,rand} from '../mesh'
import {azulejo} from './azulejo'
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos,floor,min}=Math
const fill=(c:Pen,k:string|CanvasGradient,p:P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a,t=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fill()}
const line=(c:Pen,k:string,w:number,p:P[])=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
const ring=(c:Pen,k:string,w:number,x:number,y:number,r:number,a=0,b=2*PI)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
const wave=(n:number,f:(t:number)=>P):P[]=>Array.from({length:n+1},(_,i)=>f(i/n))
// Four times round the middle of a tile.
const four=(c:Pen,fn:(i:number)=>void)=>{for(let i=0;i<4;i++){c.save();c.translate(.5,.5);c.rotate(i*PI/2);fn(i);c.restore()}}
// A tile fired by hand: a joint, a rounded edge that shades, uneven glaze.
const fired=(c:Pen,r:()=>number,joint='#b9b1a0')=>{
 for(let i=0;i<26;i++){c.globalAlpha=.035;disc(c,r()<.5?'#20304a':'#ffffff',r(),r(),.05+.2*r(),.04+.1*r(),r()*3)}
 c.globalAlpha=.22;line(c,'#1b2230',.02,[[.018,.985],[.018,.018],[.985,.018]]);c.globalAlpha=.5;line(c,'#ffffff',.012,[[.03,.972],[.972,.972],[.972,.03]]);c.globalAlpha=1
 c.strokeStyle=joint;c.lineWidth=.022;c.strokeRect(0,0,1,1)
}
// Broken plate set in lime: shards round points that keep their distance.
const shards=(c:Pen,r:()=>number,n:number,ink:(x:number,y:number)=>string,lime='#ddd5c2',w=1,h=1)=>{
 c.fillStyle=lime;c.fillRect(0,0,w,h)
 const s=1/n
 for(let j=-1;j<=n*h;j++)for(let i=-1;i<=n*w;i++){
  const x=(i+.5+.28*(r()-.5)+(j&1)*.5)*s,y=(j+.5+.28*(r()-.5))*s,m=4+floor(r()*3),a=r()*6
  const p=Array.from({length:m},(_,k):P=>{const t=a+(k+.35*(r()-.5))*2*PI/m,q=s*(.50+.12*r());return [x+q*cos(t),y+q*sin(t)]})
  fill(c,ink(x,y),p);c.globalAlpha=.25;fill(c,r()<.5?'#ffffff':'#101820',[p[0],p[1],[x,y]]);c.globalAlpha=1
 }
}
const sail=(c:Pen,k:string,ink:string,x:number,y:number,w:number,h:number)=>{const p:P[]=[[x-w,y],...wave(8,t=>[x-w+.22*w*sin(PI*t)-.12*w*t,y+h*t]),[x+w*.8,y+h],...wave(8,t=>[x+w*(.8+.2*t)+.24*w*sin(PI*t),y+h*(1-t)])];fill(c,k,p);line(c,ink,.008,[...p,p[0]])}

// The trotting horse of the downs, for a bill. A copy, or two files would wait for each other.
const horse:P[]=[[1.10,1.01],[1.15,1.07],[1.07,1.18],[.98,1.28],[.955,1.37],[.92,1.30],[.80,1.28],[.65,1.17],[.52,1.03],[.42,.99],[.28,.945],[.10,.94],[-.06,.99],[-.19,.96],[-.31,.91],[-.40,.76],[-.42,.62],[-.52,.44],[-.66,.36],[-.74,.22],[-.67,.20],[-.58,.29],[-.40,.40],[-.28,.52],[-.24,.44],[-.38,.30],[-.50,.14],[-.43,.11],[-.32,.24],[-.14,.42],[-.02,.50],[.12,.50],[.25,.52],[.42,.52],[.56,.48],[.74,.50],[.90,.40],[.93,.30],[.86,.28],[.82,.36],[.70,.42],[.62,.40],[.78,.24],[.74,.14],[.68,.16],[.69,.24],[.56,.36],[.50,.44],[.58,.60],[.67,.73],[.70,.88],[.80,1.03],[.90,1.10],[1.02,1.06]]
// Lettering in a sheet whose y runs upwards: size in units of the square, no wider than `w`.
// `flat` undoes the squeeze of a cell that is wider than high.
const say=(c:Pen,t:string,x:number,y:number,s:number,ink:string,weight:string,face:string,w=9,line_?:string,flat=1)=>{c.save();c.translate(x,y);c.scale(.01*flat,-.01);c.font=`${weight} ${s*100}px "${face}",Georgia,serif`;c.textAlign='center';c.textBaseline='middle';const m=c.measureText(t).width*.01*flat,k=min(1,w/m);c.scale(k,1);if(line_){c.fillStyle=line_;c.fillText(t,s*4.5,s*4.5)}c.fillStyle=ink;c.fillText(t,0,0);c.restore()}
// Words with small raised letters after a ^, as 8^e. The letters that Unicode has for that are in none of our faces, and
// Windows then looks through all of its own, a quarter of a second.
const raised=(c:Pen,t:string,x:number,y:number,s:number,ink:string,weight:string,face:string,flat:number)=>{
 c.save();c.translate(x,y);c.scale(.01*flat,-.01);c.fillStyle=ink;c.textAlign='left';c.textBaseline='middle'
 const parts=t.split(/(\^.)/).filter(Boolean).map(q=>({q:q.replace('^',''),k:q[0]==='^'?.62:1,w:0})),font=(k:number)=>{c.font=`${weight} ${s*100*k}px "${face}",Georgia,serif`}
 for(const p of parts){font(p.k);p.w=c.measureText(p.q).width}
 let at=-parts.reduce((n,p)=>n+p.w,0)/2;for(const p of parts){font(p.k);c.fillText(p.q,at,p.k<1?-s*22:0);at+=p.w}
 c.restore()
}
// Paper that has hung for a month: folds, damp, a corner that somebody tore.
const aged=(c:Pen,r:()=>number,H:number)=>{for(const y of [H/3,2*H/3]){c.globalAlpha=.16;line(c,'#2a1c10',.006,[[0,y],[1,y]]);c.globalAlpha=.22;line(c,'#fff8e4',.004,[[0,y+.006],[1,y+.006]])}for(let i=0;i<34;i++){c.globalAlpha=.05;disc(c,r()<.6?'#3a2814':'#fff6df',r(),r()*H,.04+.2*r(),.03+.16*r(),r()*3)}c.globalAlpha=.30;for(let i=0;i<7;i++)line(c,'#4a321c',.02+.02*r(),[[.08+.14*i,H],[.08+.14*i+.02*r(),H-.12*r()-.02]]);c.globalAlpha=1;const s=r()<.5?0:1;fill(c,'#2c5b48',[[s,0],[s?1-.13:.13,0],[s?1-.09:.09,.05],[s?1-.05:.05,.055],[s,.12]])}
// Vitreous enamel: a rim, a shine, rust at the holes.
const plate=(c:Pen,r:()=>number,k:string,rim:string)=>{c.fillStyle=rim;c.fillRect(0,0,1,1);c.fillStyle=k;c.fillRect(.022,.044,.956,.912);c.strokeStyle='#f3efe2';c.lineWidth=.006;c.strokeRect(.034,.068,.932,.864);const g=c.createLinearGradient(0,1,.3,0);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,20,.18)');c.fillStyle=g;c.fillRect(0,0,1,1);for(const x of [.055,.945])for(const y of [.11,.89]){c.globalAlpha=.7;disc(c,'#6d351a',x,y,.016,.032);c.globalAlpha=.35;line(c,'#6d351a',.006,[[x,y],[x+.003,y-.10-.12*r()]]);c.globalAlpha=1}for(let i=0;i<4;i++)disc(c,'#23201c',.03+.94*r(),r()<.5?.03:.965,.010+.010*r(),.018+.02*r())}

// Morning in Alberta, two halves of a board 4.3 m long and 1.3 m high. x runs from 0 to 2, y from 0 to .5.
const prairie=(c:Pen,r:()=>number,half:0|1)=>{
 c.save();c.scale(1,2);c.translate(-half,0);const Y=.5,g=c.createLinearGradient(0,.22,0,Y);for(const [t,k] of [[0,'#f0c98f'],[.35,'#e9b98a'],[.7,'#9fb3b4'],[1,'#5f8797']] as const)g.addColorStop(t,k);c.fillStyle=g;c.fillRect(-.1,0,2.2,Y)
 const ridge=(n:number,f:(x:number)=>number):P[]=>Array.from({length:n+1},(_,i)=>{const x=-.05+2.1*i/n;return [x,f(x)]}),saw=(x:number,s:number)=>{const q=(a:number)=>Math.abs(((x*a+s)%1+1)%1-.5)*2;return q(2.3)*.55+q(5.1)*.28+q(11.7)*.12+q(27)*.05}
 // Clouds first, long and level.
 for(const [x,y,w] of [[.30,.435,.26],[.52,.418,.15],[1.12,.452,.22],[1.62,.425,.30],[1.80,.405,.14]] as const){fill(c,'#f3dcb8',[[x-w,y],...wave(14,t=>[x-w+2*w*t,y+.016*sin(PI*t)*(1+.5*sin(t*19))]),[x+w,y]]);line(c,'#d99f78',.0025,[[x-w*.9,y-.001],[x+w*.9,y-.001]])}
 // The front range: blue shade, the side to the sun in rose, snow in the gullies.
 const top=(x:number)=>.225+.175*saw(x,.13)*(.75+.25*sin(x*3.1+.6)),p=ridge(170,top);fill(c,'#4f6577',[...p,[2.05,.1],[-.05,.1]])
 for(let i=2;i<p.length-1;i++){const [x,y]=p[i],b=p[i-1][1],v=p[i+1][1];if(y>b&&y>=v&&y>.27){const h=y-.20;fill(c,'#c98d78',[[x,y],[x-.02-.30*h,y-.55*h],[x-.42*h,y-h],[x-.12*h,y-h],[x-.02*h,y-.5*h]]);fill(c,'#f4ead8',[[x,y+.002],[x-.13*h,y-.30*h],[x-.09*h,y-.24*h],[x-.05*h,y-.42*h],[x+.01,y-.26*h],[x+.09*h,y-.40*h],[x+.07*h,y-.20*h],[x+.12*h,y-.22*h]]);line(c,'#33475a',.003,[[x,y],[x+.02*h,y-.5*h],[x-.04*h,y-h]])}}
 line(c,'#2f4152',.0045,p)
 // Foothills, spruce, then the wheat.
 const hill=(k:string,b:number,s:number,e:string)=>{const q=ridge(60,x=>b+.026*sin(x*4.3+s)+.014*sin(x*9.7+s*2));fill(c,k,[...q,[2.05,0],[-.05,0]]);line(c,e,.004,q);return q};hill('#5c7567',.215,1,'#33463f');const q=hill('#3f5a48',.185,2.6,'#263a30');for(let i=0;i<190;i++){const [x,y]=q[Math.floor(r()*60)],h=.016+.022*r(),X=x+.035*r(),b=y-.022*r();fill(c,r()<.5?'#243a30':'#31493a',[[X-h*.24,b],[X,b+h],[X+h*.24,b]])}
 hill('#c99a45',.135,4.1,'#7d5a24');fill(c,'#d8ae55',[[-.05,.118],...ridge(40,x=>.118+.006*sin(x*7)),[2.05,0],[-.05,0]])
 // The furrows run to one point behind the train.
 for(let i=-40;i<60;i++){c.globalAlpha=.5;line(c,i%3?'#b98933':'#9c6d28',.0035,[[.86+i*.012,.118],[.86+i*.075,0]]);c.globalAlpha=1}
 // The line, and a freight: engine, boxcars in four paints, a caboose.
 fill(c,'#6d5f52',[[-.05,.098],[2.05,.098],[2.05,.116],[-.05,.116]]);line(c,'#2d2724',.0035,[[-.05,.1165],[2.05,.1165]]);const dark='#201d1c',car=(x:number,w:number,k:string,h=.052)=>{c.fillStyle=dark;c.fillRect(x+.004,.117,w-.008,.010);for(const e of [.018,.034,w-.034,w-.018])disc(c,dark,x+e,.1225,.0068);c.fillStyle=k;c.fillRect(x,.127,w,h);line(c,dark,.003,[[x,.127],[x+w,.127],[x+w,.127+h],[x,.127+h],[x,.127]]);for(let i=1;i<9;i++){c.globalAlpha=.25;line(c,dark,.0018,[[x+w*i/9,.129],[x+w*i/9,.125+h]]);c.globalAlpha=1}c.globalAlpha=.8;fill(c,'#efe4cc',[[x+w*.42,.133],[x+w*.58,.133],[x+w*.58,.121+h],[x+w*.42,.121+h]]);c.globalAlpha=1;line(c,dark,.002,[[x+w*.5,.131],[x+w*.5,.123+h]])}
 const paints=['#8c3a26','#3f5e58','#b27a2c','#8c3a26','#5b5347','#8c3a26','#2f4a63','#a8562b'];let x=.22;for(let i=0;i<9;i++){car(x,.128,paints[i%8]);x+=.138}
 // The engine is black, with a red cab, and a cloud goes back over the whole train.
 fill(c,dark,[[x,.127],[x,.186],[x+.055,.186],[x+.055,.168],[x+.190,.168],[x+.200,.150],[x+.215,.127]]);c.fillStyle='#8f2f22';c.fillRect(x+.004,.140,.046,.040);c.fillStyle='#e9c98d';c.fillRect(x+.018,.156,.018,.016);for(const [a,s] of [[.075,.018],[.115,.018],[.155,.018],[.198,.010]] as const){disc(c,dark,x+a,.117+s*.95,s);ring(c,'#a43a2a',.0028,x+a,.117+s*.95,s*.72)}line(c,'#b8b2a4',.004,[[x+.07,.133],[x+.16,.133]]);fill(c,dark,[[x+.165,.168],[x+.162,.196],[x+.186,.196],[x+.180,.168]]);disc(c,'#c9a24a',x+.105,.171,.008,.007);disc(c,'#f3dcb8',x+.206,.158,.007)
 for(let i=0;i<46;i++){const t=i/46,X=x+.17-1.05*t,s=.012+.030*Math.sqrt(t)*(.7+.5*r());c.globalAlpha=.85*(1-t*.75);disc(c,i%3?'#efe3cf':'#d3c3ae',X+.02*r(),.205+.045*Math.sqrt(t)+.018*(r()-.5),s*1.5,s*.62)}c.globalAlpha=1
 // Telegraph poles, a gate, cattle, and the ears that stand in front of everything.
 for(let i=0;i<9;i++){const X=.10+i*.235;line(c,'#3a2c20',.005,[[X,.085],[X,.205]]);line(c,'#3a2c20',.004,[[X-.016,.194],[X+.016,.194]]);c.globalAlpha=.7;line(c,'#3a2c20',.0014,wave(8,t=>[X+.235*t,.194-.012*sin(PI*t)]));c.globalAlpha=1}
 for(const [X,y,s] of [[.16,.062,1],[.25,.052,1.1],[.32,.070,.9],[1.72,.060,1.05],[1.84,.050,1.15]] as const){const k=y===.052||X>1.8?'#5a2f20':'#2b2220';disc(c,k,X,y,.020*s,.010*s);for(const e of [-.014,-.009,.009,.014])line(c,k,.0034*s,[[X+e*s,y],[X+e*s,y-.017*s]]);disc(c,k,X+.023*s,y+(X<.3?-.004:.006),.007*s,.005*s)}
 for(let i=0;i<520;i++){const X=-.03+2.06*r(),h=.030+.042*r(),b=.012*(r()-.5),k=['#e9c26a','#c4923c','#9a6a26','#f0d58c'][floor(r()*4)];line(c,k,.0030,[[X,-.004],[X+b,h]]);fill(c,k,[[X+b-.0032,h-.002],[X+b,h+.019],[X+b+.0032,h-.002]])}
 // A sheaf in a ring, for the elevator: it lies in the sky of the right half, where no board reaches.
 if(half){c.fillStyle='#6f2a1f';c.fillRect(1.055,.427,.19,.073);c.save();c.translate(1.15,.4635);ring(c,'#ecdfc2',.0042,0,0,.031);for(let i=0;i<15;i++){const a=(i-7)*.085,l=.022+.004*(i%2);line(c,'#e2b64e',.0016,[[a*.018,-.019],[a*.006,-.004],[l*sin(a*1.25),l*cos(a)-.002]]);disc(c,'#f0cd74',l*sin(a*1.25),l*cos(a),.0016,.0036,-a)}line(c,'#ecdfc2',.0032,[[-.0055,-.005],[.0055,-.005]]);c.restore()}
 c.restore()
}

// Column, row, width and height in eighths of the sheet, then the brush in a
// unit square.
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
const sheets:Record<number,Record<string,Cell>>={
 // Calgary: one picture for a whole fence, in two halves, as a sign painter does it: flat inks,
 // one light, a dark line where two of them meet. The sky stands on the upper edge.
 2:{west:[0,4,8,4,(c,r)=>prairie(c,r,0)],east:[0,0,8,4,(c,r)=>prairie(c,r,1)]},
 // Paris: bills, enamel and a pane of a café. Flat inks laid one over the other, a line
 // round everything, letters cut by the man who cut the rest.
 5:{
  ride:[0,0,2,3,(c,r)=>{const H=1.5;c.fillStyle='#e2a63c';c.fillRect(0,0,1,H);disc(c,'#f0c766',.60,.92,.40);disc(c,'#e58a34',.60,.92,.33)
   // A bank of turf, a fence of brush, and over it a grey with a rider in red.
   fill(c,'#2f5a45',[[0,.30],[.3,.36],[.7,.33],[1,.40],[1,.18],[0,.18]]);fill(c,'#7a4a24',[[.40,.36],[.72,.35],[.70,.56],[.43,.57]]);for(let i=0;i<13;i++)line(c,'#3b2413',.008,[[.42+i*.023,.37],[.43+i*.022,.60+.02*r()]])
   c.save();c.translate(.50,.86);c.rotate(.36);c.scale(.50,.50);c.translate(-.30,-.62);const h=horse;fill(c,'#efe6d2',h);line(c,'#33241b',.030,[...h,h[0]]);fill(c,'#33241b',[[-.26,.80],[-.52,.66],[-.70,.40],[-.60,.62],[-.40,.84]])
   fill(c,'#b3271f',[[.18,.92],[.40,1.02],[.56,1.36],[.44,1.50],[.28,1.42],[.20,1.16]]);line(c,'#33241b',.026,[[.18,.92],[.40,1.02],[.56,1.36],[.44,1.50],[.28,1.42],[.20,1.16],[.18,.92]]);line(c,'#b3271f',.085,[[.46,1.32],[.66,1.14],[.80,1.12]]);line(c,'#f2ead8',.10,[[.26,.94],[.44,.80],[.36,.62]]);line(c,'#1d1613',.085,[[.42,.78],[.34,.52]]);disc(c,'#e9c39c',.52,1.60,.085,.10);fill(c,'#1d1613',[[.38,1.66],[.42,1.86],[.62,1.84],[.62,1.68],[.72,1.64],[.36,1.62]]);c.restore()
   for(const [t,x,y,s,k] of [['CONCOURS',.5,1.355,.150,.90],['HIPPIQUE',.5,1.215,.150,.90]] as const)say(c,t,x,y,s,'#b3271f','900','Besley',k,'#33241b');c.fillStyle='#33241b';c.fillRect(0,0,1,.18);say(c,'GRAND PALAIS',.5,.120,.092,'#f0c766','700','Barlow Condensed',.9);say(c,'du 21 mars au 9 avril',.5,.045,.062,'#efe6d2','500','Besley',.8);aged(c,r,H)}],
  hat:[2,0,2,3,(c,r)=>{const H=1.5;c.fillStyle='#a83a24';c.fillRect(0,0,1,H);fill(c,'#c4553a',[[0,.0],[1,.62],[1,H],[.55,H]]);c.save();c.translate(.52,.80);c.rotate(-.14);fill(c,'#15130f',[[-.24,-.06],[-.29,.42],...wave(10,t=>[-.29+.58*t,.42+.045*sin(PI*t)]),[.29,.42],[.24,-.06]]);disc(c,'#2b2721',0,.43,.285,.050);fill(c,'#15130f',[...wave(14,t=>[-.46+.92*t,-.05-.13*sin(PI*t)]),...wave(14,t=>[.46-.92*t,.02-.05*sin(PI*t)])]);fill(c,'#efe2c6',[[-.247,.00],[-.255,.085],...wave(8,t=>[-.255+.51*t,.085-.03*sin(PI*t)]),[.247,.00],...wave(8,t=>[.247-.494*t,-.035*sin(PI*t)])]);fill(c,'#3d3830',[[-.20,.12],[-.22,.38],[-.17,.38],[-.15,.12]]);c.restore()
   // Gloves and a whip lie under it.
   line(c,'#efe2c6',.012,[[.12,.36],[.92,.60]]);line(c,'#c9a24f',.020,[[.12,.36],[.24,.396]]);for(const [x,y,t] of [[.34,.46,.3],[.42,.43,-.1]]){c.save();c.translate(x,y);c.rotate(t);fill(c,'#e3bf86',[[-.05,-.07],[.05,-.07],[.06,.03],[.045,.10],[.02,.10],[.012,.05],[0,.11],[-.022,.11],[-.028,.05],[-.045,.095],[-.066,.085]]);line(c,'#6b2a18',.006,[[-.05,-.045],[.05,-.045]]);c.restore()}
   say(c,'Delaunoy',.5,1.375,.165,'#efe2c6','800','Besley',.86,'#15130f');say(c,'CHAPEAUX DE CHEVAL',.5,.215,.092,'#efe2c6','700','Barlow Condensed',.88);say(c,'14, passage du Havre',.5,.115,.062,'#efe2c6','500','Besley',.8);aged(c,r,H)}],
  bill:[4,0,2,3,(c,r)=>{const H=1.5;c.fillStyle='#e9ddbf';c.fillRect(0,0,1,H);c.fillStyle='#24437a';c.fillRect(.05,1.30,.90,.13);const k='#1c1a17',e='#a32a20'
   for(const [t,y,s,q,f,w] of [['VILLE DE PARIS',1.365,.080,'#e9ddbf','600','Barlow Condensed'],['Samedi',1.235,.090,e,'700','Besley'],['PRIX DU PONT DES ARTS',1.140,.076,k,'700','Barlow Condensed'],['à deux heures',1.070,.052,k,'500','Besley'],['Dimanche',.965,.090,e,'700','Besley'],['GRAND',.835,.165,k,'900','Besley'],['PRIX',.690,.165,k,'900','Besley'],['à trois heures',.575,.052,k,'500','Besley'],['Musique de la Garde',.480,.066,k,'600','Besley'],['TRIBUNES 2 F · PROMENOIR 50 c',.385,.058,k,'600','Barlow Condensed'],['Location au bureau du Palais',.300,.050,k,'500','Besley']] as const)say(c,t,.5,y,s,q,f,w,.86)
   for(const y of [1.015,.530,.245]){line(c,k,.004,[[.2,y],[.8,y]]);disc(c,k,.5,y,.014,.010)}c.strokeStyle=k;c.lineWidth=.008;c.strokeRect(.035,.035,.93,H-.07);say(c,'Imp. Lemoine, r. de Seine',.5,.090,.036,k,'400','Besley',.8);aged(c,r,H)}],
  small:[6,0,2,2,(c,r)=>{c.fillStyle='#22405c';c.fillRect(0,0,1,1);disc(c,'#e9d9a6',.70,.70,.17);disc(c,'#22405c',.77,.75,.15);for(let i=0;i<16;i++)disc(c,'#e9d9a6',r(),.45+.5*r(),.006);fill(c,'#101c2a',[[0,.30],[.12,.30],[.12,.46],[.2,.46],[.2,.38],[.34,.38],[.34,.52],[.38,.60],[.42,.52],[.42,.36],[.6,.36],[.6,.44],[.74,.44],[.74,.34],[1,.34],[1,0],[0,0]]);for(let i=0;i<14;i++){c.fillStyle='#e8b74e';c.fillRect(.04+.93*r(),.31-.05*r(),.016,.022)}say(c,'BAL',.27,.80,.24,'#d8573a','900','Besley',.46);say(c,'des Cavaliers',.5,.175,.110,'#e9d9a6','700','Besley',.88);say(c,'SALLE WAGRAM',.5,.070,.066,'#e9d9a6','600','Barlow Condensed',.8);aged(c,r,1)}],
  glass:[0,3,3,4,(c,r)=>{const H=4/3,g=c.createLinearGradient(0,0,1,H);g.addColorStop(0,'#33312c');g.addColorStop(.42,'#4a4a43');g.addColorStop(.5,'#6d7470');g.addColorStop(.58,'#45463f');g.addColorStop(1,'#2a2b29');c.fillStyle=g;c.fillRect(0,0,1,H)
   // Lamps inside, bottles on the shelf, the shine of the hall across it.
   for(const [x,y,s] of [[.24,1.02,.05],[.62,1.10,.04],[.80,.96,.045]]){const q=c.createRadialGradient(x,y,0,x,y,s*4);q.addColorStop(0,'rgba(255,214,140,.95)');q.addColorStop(.25,'rgba(255,190,100,.40)');q.addColorStop(1,'rgba(255,180,90,0)');c.fillStyle=q;c.fillRect(0,0,1,H)}for(let i=0;i<17;i++){c.fillStyle=['#5a7a55','#a8762e','#7c3a2a','#c4c0a8'][floor(r()*4)];c.globalAlpha=.55;c.fillRect(.05+i*.054,.60,.026,.10+.05*r());c.globalAlpha=1}
   c.globalAlpha=.10;fill(c,'#ffffff',[[.05,0],[.30,0],[.85,H],[.55,H]]);fill(c,'#ffffff',[[.38,0],[.44,0],[1,H],[.93,H]]);c.globalAlpha=1
   // Lace half way up.
   c.fillStyle='#eae2cc';c.fillRect(0,0,1,.44);for(let i=0;i<22;i++){c.globalAlpha=.16;line(c,'#8d8468',.012,[[i/21,0],[i/21+.006*sin(i),.44]]);c.globalAlpha=1}for(let i=0;i<12;i++){const x=(i+.5)/12;disc(c,'#2f2d28',x,.440,.030,.022);ring(c,'#bdb291',.006,x,.33,.026);for(let j=0;j<5;j++)disc(c,'#bdb291',x+.014*cos(j*1.257),.33+.014*sin(j*1.257),.007);disc(c,'#a79c7c',x,.23,.010,.018)}
   c.save();for(const [t,a] of [['C',-.42],['A',-.14],['F',.14],['É',.42]] as const){c.save();c.translate(.5,.42);c.rotate(-a);say(c,t,0,.56,.23,'#d6ab52','900','Besley',.3,'#2a1a10');c.restore()}c.restore();say(c,'du Cirque',.5,.735,.10,'#d6ab52','600','Besley',.7,'#2a1a10');const q='#d6ab52';c.strokeStyle=q;c.lineWidth=.007;c.strokeRect(.045,.50,.91,H-.55);for(const [x,y] of [[.045,.50],[.955,.50],[.045,H-.05],[.955,H-.05]]){ring(c,q,.007,x+(x<.5?.045:-.045),y+(y<.8?.045:-.045),.03)}}],
  enamel:[3,3,3,1.5,(c,r)=>{plate(c,r,'#1f3f86','#f3efe2');say(c,'DÉFENSE D’AFFICHER',.5,.66,.27,'#f3efe2','700','Barlow Condensed',.84,undefined,.5);say(c,'loi du 29 juillet 1881',.5,.27,.17,'#f3efe2','500','Besley',.74,undefined,.5)}],
  street:[3,4.5,3,1.5,(c,r)=>{plate(c,r,'#1f3f86','#2f7a55');raised(c,'8^e Arr^t',.5,.80,.15,'#f3efe2','500','Besley',.5);say(c,'QUAI DES ÉCUYERS',.5,.42,.31,'#f3efe2','700','Barlow Condensed',.84,undefined,.5)}],
  // The order of the class as the office prints it, with what the ring master has struck out.
  order:[6,2,1.5,2,(c,r)=>{const H=4/3,k='#23262a';c.fillStyle='#f1eee3';c.fillRect(0,0,1,H);say(c,'ORDRE DE PASSAGE',.5,1.255,.078,k,'700','Barlow Condensed',.86);say(c,'Grand Prix · 13 obstacles · 1 m 50',.5,1.185,.044,k,'500','Barlow Condensed',.86);line(c,k,.005,[[.07,1.145],[.93,1.145]])
   for(let i=0;i<21;i++){const y=1.105-i*.0495;say(c,String(i+1),.105,y,.040,k,'600','Barlow Condensed',.05);for(const [a,b] of [[.16,.20+.16*r()],[.42,.12+.14*r()],[.72,.10+.09*r()]] as const){c.globalAlpha=.78;for(let x=a;x<a+b;){const w=.008+.016*r();c.fillStyle=k;c.fillRect(x,y-.009,w,.016+.006*r());x+=w+(r()<.14?.018:.005)}}c.globalAlpha=1;if([3,9].includes(i))line(c,'#b3301f',.007,[[.07,y+.006],[.5,y-.004],[.95,y+.008]]);if(i<6&&i!==3)line(c,'#2a4a9a',.007,[[.955,y-.012],[.965,y-.020],[.988,y+.016]])}
   line(c,'#2a4a9a',.006,[[.30,.555],[.38,.585],[.36,.545],[.46,.590],[.50,.560],[.62,.590]]);const g=c.createLinearGradient(0,0,1,.2);g.addColorStop(0,'rgba(110,84,48,.24)');g.addColorStop(.35,'rgba(110,84,48,0)');c.fillStyle=g;c.fillRect(0,0,1,H);fill(c,'#7d6340',[[1,0],[.86,0],[.93,.03],[.95,.09],[1,.12]]);c.globalAlpha=.12;for(const y of [.44,.89])line(c,'#3a2a18',.010,[[0,y],[1,y+.004]]);for(let i=0;i<9;i++)disc(c,'#5a4326',r(),r()*H,.02+.05*r(),.015+.04*r(),r()*3);c.globalAlpha=1}],
  door:[3,6,3,1,(c,r)=>{plate(c,r,'#1d4a3a','#f3efe2');c.save();c.scale(1,3);c.restore();say(c,'ENTRÉE EN PISTE',.5,.56,.46,'#f3efe2','700','Barlow Condensed',.84,undefined,.34);say(c,'cavaliers et grooms',.5,.21,.20,'#f3efe2','500','Besley',.6,undefined,.34)}],
  silence:[0,7,3,1,(c,r)=>{plate(c,r,'#efe9d8','#8e2a22');say(c,'AU PAS',.5,.58,.58,'#8e2a22','700','Barlow Condensed',.7,undefined,.34);say(c,'passage de chevaux',.5,.20,.20,'#2a2622','500','Besley',.7,undefined,.34)}],
 },
 17:{
  tile:[0,0,2,2,(c,r)=>{c.fillStyle='#f1f0e8';c.fillRect(0,0,1,1);const b='#24509c',l='#7f9fd0'
   four(c,()=>{line(c,b,.028,[[-.44,.30],[-.40,.40],[-.30,.44]]);disc(c,b,-.40,.40,.035);for(const s of [-1,1])line(c,b,.02,wave(6,t=>s>0?[-.40+.14*t,.34+.02*sin(PI*t)]:[-.34-.02*sin(PI*t),.40-.14*t]))})
   // A mill on its dyke, two birds.
   for(let i=0;i<5;i++)line(c,i%2?l:b,.012,wave(10,t=>[.2+.6*t,.27-.022*i+.008*sin(t*20+i)]));fill(c,l,[[.42,.30],[.46,.56],[.56,.56],[.60,.30]]);line(c,b,.014,[[.42,.30],[.46,.56],[.56,.56],[.60,.30],[.42,.30]]);for(let i=0;i<4;i++){const a=.5+i*PI/2,q:P=[.51,.57];line(c,b,.016,[q,[q[0]+.2*cos(a),q[1]+.2*sin(a)]]);for(let k=1;k<5;k++)line(c,b,.006,[[q[0]+.045*k*cos(a),q[1]+.045*k*sin(a)],[q[0]+.045*k*cos(a)-.045*sin(a),q[1]+.045*k*sin(a)+.045*cos(a)]])}
   for(const [x,y] of [[.25,.66],[.33,.72]])line(c,b,.01,[[x-.035,y+.01],[x-.012,y+.022],[x,y],[x+.014,y+.022],[x+.036,y+.012]]);fired(c,r)}],
  vine:[2,0,2,1,(c,r)=>{c.fillStyle='#f1f0e8';c.fillRect(0,0,1,1);const b='#24509c';line(c,b,.03,wave(30,t=>[t,.5+.22*sin(t*4*PI)]));for(let i=0;i<8;i++){const t=(i+.5)/8,y=.5+.22*sin(t*4*PI),s=i%2?1:-1;disc(c,i%2?'#5c83c2':b,t+.02,y+s*.2,.028,.10,s*.4);disc(c,b,t-.03,y-s*.16,.018,.06,-s*.5)}for(const y of [.05,.95])line(c,b,.05,[[0,y],[1,y]])}]},
 22:{
  tile:[0,0,2,2,(c,r)=>{c.fillStyle='#f4ecd6';c.fillRect(0,0,1,1);const b='#1c3f94',y='#eeb02c',o='#d9602a',g='#2f8a57'
   four(c,()=>{disc(c,b,-.5,.5,.2);disc(c,y,-.5,.5,.14);disc(c,o,-.5,.5,.07);line(c,g,.024,wave(8,t=>[-.10-.2*t,.12+.2*t+.03*sin(PI*t)]));disc(c,g,-.24,.17,.07,.028,.4);disc(c,g,-.17,.25,.07,.028,1.2);disc(c,b,0,.22,.06,.13);disc(c,y,0,.24,.032,.085)})
   for(let i=0;i<8;i++){const a=i*PI/4+PI/8;disc(c,i%2?o:'#e0762f',.5+.11*cos(a),.5+.11*sin(a),.075,.04,a)}disc(c,y,.5,.5,.062);disc(c,b,.5,.5,.026);fired(c,r)}],
  fret:[2,0,2,1,(c,r)=>{c.fillStyle='#1c3f94';c.fillRect(0,0,1,1);for(let i=0;i<4;i++){const x=i/4;fill(c,'#eeb02c',[[x,.12],[x+.125,.86],[x+.25,.12]]);fill(c,'#d9602a',[[x+.06,.12],[x+.125,.54],[x+.19,.12]]);disc(c,'#f4ecd6',x,.7,.03,.12)}}]},
 23:{
  // Portuguese pavement: small cut stones, black waves in white.
  wave:[0,0,4,4,(c,r)=>{c.fillStyle='#5f5a50';c.fillRect(0,0,1,1);const n=34;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n,y=(j+.5)/n,black=((y+.085*sin(x*4*PI))*3%1+1)%1<.48,k=r()*28|0,q=.47/n
   fill(c,black?`rgb(${22+k},${23+k},${25+k})`:`rgb(${214+k},${208+k},${192+k})`,[[x-q*(.8+.3*r()),y-q*(.8+.3*r())],[x+q*(.8+.3*r()),y-q*(.8+.3*r())],[x+q*(.8+.3*r()),y+q*(.8+.3*r())],[x-q*(.8+.3*r()),y+q*(.8+.3*r())]])}}],
  white:[4,0,2,2,(c,r)=>{c.fillStyle='#6b655a';c.fillRect(0,0,1,1);const n=17;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n,y=(j+.5)/n,k=r()*30|0,q=.46/n;fill(c,`rgb(${212+k},${206+k},${190+k})`,[[x-q,y-q*(.7+.4*r())],[x+q*(.7+.4*r()),y-q],[x+q,y+q*(.7+.4*r())],[x-q*(.7+.4*r()),y+q]])}}]},
 29:{
  ship:[0,0,4,6,(c,r)=>{const b='#1d4a9a',l='#7ea0d6',p='#b7c9e8',H=1.5
   c.fillStyle='#f3f1e7';c.fillRect(0,0,1,H);for(let i=0;i<9;i++){c.globalAlpha=.5;line(c,p,.02,wave(12,t=>[.1+.8*t,1.02+.05*i+.02*sin(t*7+i*1.9)]))}c.globalAlpha=1
   for(const [x,y,s] of [[.24,1.22,.8],[.74,1.27,1],[.52,1.33,.6]] as number[][])for(let i=0;i<4;i++)disc(c,i%2?p:l,x+(i-1.5)*.05*s,y+.012*(i%2),.045*s,.028*s)
   fill(c,l,[[.13,.52],[.22,.36],[.72,.36],[.86,.60],[.74,.56],[.70,.50],[.28,.48]]);fill(c,b,[[.15,.49],[.22,.36],[.72,.36],[.80,.46]]);line(c,b,.012,[[.13,.52],[.22,.36],[.72,.36],[.86,.60],[.74,.56],[.70,.50],[.28,.48],[.13,.52]]);for(let i=0;i<7;i++)disc(c,'#f3f1e7',.27+i*.065,.425,.012)
   for(const [x,h] of [[.34,1.05],[.54,1.17],[.71,.94]])line(c,b,.014,[[x,.48],[x,h]]);for(const [x,y,w,h] of [[.34,.54,.10,.22],[.34,.80,.075,.17],[.54,.54,.13,.27],[.54,.86,.09,.2],[.71,.56,.08,.2]]){sail(c,'#e6edf8',b,x,y,w,h);line(c,b,.014,[[x+.02,y+h*.25],[x+.02,y+h*.75]]);line(c,b,.014,[[x-.03,y+h*.5],[x+.07,y+h*.5]])}
   for(const [x,h] of [[.34,1.05],[.54,1.17],[.71,.94]])fill(c,l,wave(5,t=>[x-.1*t,h+.012*sin(t*9)]).concat([[x-.1,h-.03],[x,h-.028]]));line(c,b,.008,[[.86,.60],[.71,.90]]);line(c,b,.008,[[.13,.52],[.34,.98]])
   for(let i=0;i<8;i++){line(c,i%2?l:b,.014,wave(40,t=>[.08+.84*t,.34-.03*i+.014*sin(t*26+i*2.1)]))}
   // Border of scrolls, then the joints of the tiles over all of it.
   for(const [u,q] of [[.0,.10],[.90,.10]]){c.fillStyle='#f3f1e7';c.fillRect(u,0,q,H);for(let i=0;i<12;i++){const y=(i+.5)*H/12;ring(c,b,.014,u+.05,y,.03,i%2?0:PI,i%2?PI*1.5:PI*2.5);disc(c,l,u+.05+(i%2?.022:-.022),y+.034,.02,.012,.6)}for(const x of [u+.006,u+q-.006])line(c,b,.012,[[x,0],[x,H]])}
   for(const y of [0,H-.10]){c.fillStyle='#f3f1e7';c.fillRect(0,y,1,.10);for(let i=0;i<8;i++)disc(c,i%2?b:l,(i+.5)/8,y+.05,.045,.018,i%2?.5:-.5);for(const q of [y+.008,y+.092])line(c,b,.012,[[0,q],[1,q]])}
   c.globalAlpha=.75;for(let i=0;i<=6;i++)line(c,'#bdb7a6',.005,[[i/6,0],[i/6,H]]);for(let j=0;j<=9;j++)line(c,'#bdb7a6',.005,[[0,j*H/9],[1,j*H/9]]);c.globalAlpha=1
   for(let i=0;i<54;i++){c.globalAlpha=.06*r();c.fillStyle=r()<.5?'#203050':'#fff';c.fillRect((i%6)/6,floor(i/6)*H/9,1/6,H/9)}c.globalAlpha=1}],
  tile:[4,0,2,2,(c,r)=>{c.fillStyle='#f3f1e7';c.fillRect(0,0,1,1);const b='#1d4a9a',l='#7ea0d6'
   four(c,()=>{ring(c,b,.03,-.5,.5,.30);ring(c,l,.05,-.5,.5,.22);disc(c,b,-.5,.5,.12);disc(c,'#e5b444',-.5,.5,.05);disc(c,b,0,.20,.055,.15);disc(c,'#f3f1e7',0,.20,.02,.09);disc(c,l,-.13,.13,.03,.10,.78)});disc(c,'#e5b444',.5,.5,.06);ring(c,b,.018,.5,.5,.075);fired(c,r)}],
  rope:[4,2,2,1,(c)=>{c.fillStyle='#1d4a9a';c.fillRect(0,0,1,1);for(let i=-1;i<8;i++)fill(c,i%2?'#f3f1e7':'#e5b444',[[i/8+.03,.2],[i/8+.10,.2],[i/8+.15,.8],[i/8+.08,.8]])}],
  bayL:[4,3,4,2.5,azulejo(0)],bayR:[4,5.5,4,2.5,azulejo(1)]},
 31:{
  shards:[0,0,4,4,(c,r)=>{const k=['#1f7fa8','#36a6a0','#f0b63c','#d9502f','#f4ecd9','#2a559c','#7fb56a','#ffffff','#e8902f'];shards(c,r,17,(x,y)=>{const h=.5+.5*sin(x*7+y*5+1.4*sin(y*9));return k[min(8,floor(h*6)+(r()<.3?floor(r()*3):0))]})}],
  blue:[4,0,2,2,(c,r)=>shards(c,r,11,()=>['#174f86','#1f6a9c','#123c6e','#2a7fae','#1a5a8f'][floor(r()*5)],'#c9c0ac')],
  sun:[6,0,2,2,(c,r)=>shards(c,r,11,()=>['#f0b63c','#e8902f','#f6cf6a','#d9702f','#fff3d6'][floor(r()*5)])],
  scale:[4,2,2,2,(c,r)=>{c.fillStyle='#ded6c4';c.fillRect(0,0,1,1);for(let j=6;j>=-1;j--)for(let i=-1;i<6;i++){const x=(i+(j&1)*.5+.5)/5,y=(j+.3)/6,k=['#2f9c8f','#1f7f95','#58b7a0','#2d6d9c','#8fcf9a'][floor(r()*5)];disc(c,'#ded6c4',x,y,.108,.128);disc(c,k,x,y,.098,.118);c.globalAlpha=.35;disc(c,'#ffffff',x-.02,y+.04,.05,.03,.3);c.globalAlpha=1}}],
  white:[6,2,2,2,(c,r)=>shards(c,r,10,()=>['#fbf8ef','#efe9da','#ffffff','#e4ddcb'][floor(r()*4)],'#c2b9a4')]},
}
const S=1024
export const hasArt=(site:number)=>!!sheets[site]
// The fences, the gate and the lane behind it ask one after the other. They get one sheet, until the ring goes.
const standing=new Map<string,T.CanvasTexture>()
export function artwork(site:number,low=false){
 const key=site+(low?' low':''),had=standing.get(key);if(had)return had
 const px=low?512:site===5||site===2?2*S:S
 const t=canvasTexture(px,px,c=>{
  for(const [i,[x,y,w,h,paint]] of Object.values(sheets[site]).entries()){
   c.save();c.setTransform(px/8*w,0,0,-px/8*w,px/8*x,px-px/8*y);c.beginPath();c.rect(0,0,1,h/w);c.clip()
   if(h<w)c.transform(1,0,0,h/w,0,0)
   paint(c,rand(site*97+i*13+3),w,h);c.restore()
  }
 })
 t.anisotropy=8;standing.set(key,t);t.addEventListener('dispose',()=>{if(standing.get(key)===t)standing.delete(key)});return t
}
// Where a picture lies on the sheet, half a pixel inside its edge.
export function pic(site:number,name:string,part:readonly [number,number,number,number]=[0,0,1,1]):[number,number,number,number]{
 const [x,y,w,h]=sheets[site][name],e=.7/S,u=(a:number)=>x/8+a*w/8,v=(a:number)=>y/8+a*h/8
 return [u(part[0])+e,v(part[1])+e,u(part[2])-e,v(part[3])-e]
}
