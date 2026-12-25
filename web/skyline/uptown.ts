// Houses that only stand behind the gate of New York: brick flats round a light court, an old
// newspaper with a dome on its roof, a power station with four chimneys, and a sign on a roof.
import {luck,part,Site,type Skin} from './kit'
import {clutter,fringe,ring,stairhead,tank} from './roofs'
import {letters,stained,type Look} from './towers'

const {max,round,floor,PI}=Math
type XZ=[number,number]
const lived=(o:Look,lit:number,warm:number):Partial<Skin>=>({use:1,lit:o.lit??lit,warm,seed:luck(o.seed,7),away:o.away??0})
// ---------------------------------------------------------------- flats before the war
// Two wings of brick with a court between them for the light, stone below, a terrace or two on top,
// and the tank up there because the water of the town only climbs six floors.
export function court(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,S=3.05+.15*r(1),wall=o.wall??0x8f5a45,trim=o.trim??0xc9bb9c,base=5.4+2*S
 const body:Skin={form:0,wall,trim,storey:S,bay:2.9+.6*r(2),wide:1.35+.35*r(3),tall:1.7,sill:.8,reveal:.26,foot:0,aged:.7+.3*r(4),blinds:.5,...lived(o,.26+.1*r(5),2.8+.4*r(6))},f=k.skin(body),g=k.skin({...body,wall:trim,trim:stained(trim,.7),foot:5.4})
 const n=floor((H-base)/S),top=base+n*S+1.2,mid=(r(7)-.5)*W*.16,c=W*(.12+.05*r(8)),e=D*(.32+.12*r(9)),shape=(q=0):XZ[]=>[[-a-q,d+q],[mid-c-q,d+q],[mid-c-q,d-e],[mid+c+q,d-e],[mid+c+q,d+q],[a+q,d+q],[a+q,-d-q],[-a-q,-d-q]]
 s.tube(shape(),shape(),0,base,g);s.tube(shape(),shape(),base,top,f);s.solid(ring(a,d),0,top-4,f)
 // Belts of stone where the masons stopped for the winter, a cornice that some have lost.
 for(const y of low?[base]:[base,base+S*floor(n*.72)])s.tube(shape(.25),shape(.25),y-.3,y+.25,f,part.plain,trim);if(r(10)<.7){s.tube(shape(.75),shape(.75),top-.9,top,f,part.plain,stained(trim,.94));if(!low)s.tube(shape(.35),shape(.35),top-2,top-.9,f,part.plain,stained(trim,.72))}else s.tube(shape(.12),shape(.12),top-.5,top,f,part.plain,trim)
 // The terraces step back and never on both sides alike.
 const up=k.skin({...body,over:top,lit:.34}),t=r(11)<.5?-1:1,h1=S*(2+floor(2.4*r(12))),h2=S*(1+floor(2.6*r(13)));s.box(-a*.86,a*.80,-d*.8,d-e-1.2,top-1,top+h1,up);s.lump(-a*.86-.2,a*.80+.2,d-e-1.2,d-e-.9,top+h1-.5,top+h1,up,trim);s.box(t*a*.34-a*.40,t*a*.34+a*.40,-d*.7,d*.05,top+h1-1,top+h1+h2,up)
 const roof=top+h1+h2,u=t*a*.34+(r(14)-.5)*a*.3;if(r(15)<.5){s.box(u-3.4,u+3.4,-d*.55,-d*.55+6.8,roof,roof+7.4,up,part.plain,stained(wall,.92));s.lump(u-3.7,u+3.7,-d*.55-.3,-d*.55+7.1,roof+6.6,roof+7.1,up,trim);for(const v of [-1.6,1.6])s.lump(u+v-.7,u+v+.7,-d*.55+6.8,-d*.55+6.9,roof+1.6,roof+5.2,up,0x2b2724)}else tank(s,u,-d*.2,roof,1.05,up,low)
 tank(s,-t*a*.55,-d*.1,top+(r(16)<.5?h1:0),.95,up,low);s.lump(-t*a*.72-1.1,-t*a*.72+1.1,-d*.7,-d*.45,top,top+h1+4.5,up,stained(wall,.8));if(low)return
 clutter(s,W*.8,D*.6,top+h1,up,seed,3);for(let i=0;i<4;i++){const v=(r(20+i)-.5)*W*.8;if(Math.abs(v-mid)>c+1)s.lump(v-1.2-r(24+i),v+1.2,d-2.4,d-.4,top-.3,top+1.3+r(28+i),up,[0x4c5a30,0x3c4c2b,0x8a3f30,0xb9b2a0][i])}
}
// ---------------------------------------------------------------- a newspaper of 1890
// Fourteen floors of red stone in arcades, a drum of columns, and a dome of copper that was once
// the highest roof of the town. The lantern on it still burns when the paper goes to press.
export function domed(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,a=W/2,d=D/2,wall=o.wall??0xa7694c,trim=o.trim??0xcdb591,S=3.9,Y=round(H*.60/S)*S+7,copper=0x79a894,n=low?12:20
 const f=k.skin({form:1,wall,trim,storey:S,bay:3.1,wide:1.7,tall:2.5,sill:.7,reveal:.5,foot:7,aged:.8,blinds:.4,use:0,lit:.34,warm:3.0,power:1,seed:luck(seed,1),away:o.away??0,flood:[Y-8,22,.5,3]}),p=part.plain
 s.box(-a,a,-d,d,0,Y,f);
 // Three storeys to an arcade, a ledge over each, towers at the corners with small hats.
 for(let y=7+S*3;y<Y-4;y+=S*4){s.lump(-a-.7,a+.7,d,d+.9,y-.5,y+.4,f,trim);s.lump(-a-.9,-a,-d,d+.7,y-.5,y+.4,f,trim);s.lump(a,a+.9,-d,d+.7,y-.5,y+.4,f,trim)}
 s.lump(-a-1.3,a+1.3,d,d+1.5,Y-1.2,Y+.4,f,trim);s.lump(-a-1.5,-a,-d,d+1.3,Y-1.2,Y+.4,f,trim);s.lump(a,a+1.5,-d,d+1.3,Y-1.2,Y+.4,f,trim)
 for(const e of [-1,1])for(const w of low?[1]:[1,-1]){const u=e*(a-1.6),v=w*(d-1.6);s.box(u-2.4,u+2.4,v-2.4,v+2.4,Y*.2,Y+6.5,f,p,stained(wall,1.05));s.lump(u-2.8,u+2.8,v-2.8,v+2.8,Y+6,Y+6.7,f,trim);s.round(u,v,[[2.7,Y+6.7],[2.4,Y+8.6],[1.4,Y+10.4],[.25,Y+11.4],[.12,Y+14]],low?6:9,f,copper)}
 if(!low)for(let i=1;i<6;i++){const u=-a+i*W/6;s.lump(u-.55,u+.55,d-.1,d+.7,7,Y-1.2,f,stained(wall,1.07));s.lump(-a-.7,-a+.1,-d+i*D/6-.5,-d+i*D/6+.5,7,Y-1.2,f,stained(wall,1.07));s.lump(a-.1,a+.7,-d+i*D/6-.5,-d+i*D/6+.5,7,Y-1.2,f,stained(wall,1.07))}
 const R=W*.335,h=(H-Y)*.30,y1=Y+3+h,rise=R*1.28;s.round(0,0,[[R*1.14,Y],[R*1.14,Y+3],[R*1.0,Y+3]],n,f,stained(wall,.95));s.round(0,0,[[R*.86,Y+3],[R*.86,y1]],n,f,0x3a332d,p);for(let i=0;i<n;i++){const t=2*PI*(i+.5)/n,u=R*.98*Math.cos(t),w=R*.98*Math.sin(t);s.lump(u-.5,u+.5,w-.5,w+.5,Y+3,y1,f,trim);if(!low&&i%2&&w>-2)s.lamp(u*.9,Y+4,w*.9,0xffcf90,.8,0,.8)}
 s.round(0,0,[[R*1.12,y1],[R*1.16,y1+1.3],[R,y1+1.5],[R*.98,y1+3]],n,f,trim);const q=y1+3,m=low?5:9;s.round(0,0,Array.from({length:m+1},(_,i):XZ=>{const t=i/m*1.36;return [R*.96*Math.cos(t),q+rise*Math.sin(t)]}),n,f,copper)
 if(!low)for(let i=0;i<n;i+=2){const t=2*PI*i/n,at=(e:number):[number,number,number]=>[R*.975*Math.cos(e)*Math.cos(t),q+rise*Math.sin(e),R*.975*Math.cos(e)*Math.sin(t)];if(Math.sin(t)>-.3)for(let j=0;j<5;j++)s.strut(at(j*.27),at((j+1)*.27),.22,f,0x9cc4b0)}
 const y=q+rise*.97;s.round(0,0,[[R*.27,y],[R*.27,y+1]],10,f,trim);s.round(0,0,[[R*.17,y+1],[R*.17,y+6]],8,f,0xffd9a0,part.lamp,1);for(let i=0;i<8;i++){const t=i*PI/4;s.lump(R*.22*Math.cos(t)-.22,R*.22*Math.cos(t)+.22,R*.22*Math.sin(t)-.22,R*.22*Math.sin(t)+.22,y+1,y+6,f,trim)}s.round(0,0,[[R*.29,y+6],[R*.2,y+7.6],[.3,y+9.4],[.12,y+15]],8,f,copper);s.lamp(0,y+15.4,0,0xff2a14,2.6,1)
 stairhead(s,-a*.7,-d*.6,Y,f,stained(wall,.8))
}
// ---------------------------------------------------------------- the power station
// It has fed the lifts and the trains since 1901: a hall of brick with windows as high as a house,
// the boilers behind it, a tower for the coal, and four chimneys of which one was shortened.
export function station(s:Site,o:Look){
 const {W,D,low}=o,k=s.k,a=W/2,d=D/2,wall=o.wall??0x84603f,trim=o.trim??0xc2ad8a,p=part.plain,H=34,back=50,n=9,w=W/n
 const f=k.skin({form:0,wall,trim,glass:0x3a4644,storey:15.6,bay:w,wide:w*.56,tall:12.4,sill:1.8,reveal:.7,aged:1,use:2,lit:.95,warm:2.9,power:.75,blinds:.1,seed:.31,flood:[1,24,.10,2.8]}),g=k.skin({form:0,wall:stained(wall,.86),trim,storey:7.4,bay:6,wide:2,tall:3.4,sill:2,aged:1,use:2,lit:.5,warm:3,power:.5,seed:.77,flood:[back-6,60,.22,3.0]})
 s.box(-a,a,-d*.1,d,0,H,f);s.box(-a*.92,a*.86,-d,-d*.1,0,back,g)
 // Piers, a cornice, a gable at each end, a lantern of glass along the roof of the turbines.
 for(let i=0;i<=n;i++){const u=-a+i*w;s.lump(u-.95,u+.95,d-.1,d+.95,0,H-2.4,f,stained(wall,1.08));if(!low)s.lump(u-1.2,u+1.2,d-.1,d+1.2,H-3.2,H-2.2,f,trim)}s.lump(-a-1,a+1,d,d+1.5,H-2.2,H-.6,f,trim);s.lump(-a-.7,-a,-d*.1,d+1,H-2.2,H-.6,f,trim);s.lump(a,a+.7,-d*.1,d+1,H-2.2,H-.6,f,trim)
 for(const e of [-1,1]){const u=e*(a-w*.9);s.lump(u-w*.9,u+w*.9,d-1,d+.6,H-.6,H+3.4,f,stained(wall,1.04));s.lump(u-w*.55,u+w*.55,d-1,d+.7,H+3.4,H+5.6,f,stained(wall,1.04));s.lump(u-w*.6,u+w*.6,d-1.1,d+.9,H+5.6,H+6.2,f,trim)}
 s.lump(-a*.78,a*.78,d*.15,d*.7,H-1,H+4,f,0x7d8a88,.35);s.tube([[-a*.8,d*.75],[a*.8,d*.75],[a*.8,d*.1],[-a*.8,d*.1]],[[-a*.8,d*.45],[a*.8,d*.45],[a*.8,d*.4],[-a*.8,d*.4]],H+4,H+7,f,p,0x4b4f4d)
 // The chimneys are riveted steel on brick feet. Rust runs from the straps, and the top is black.
 const m=low?9:18;[[-.66,122],[-.24,125],[.18,124],[.60,98]].forEach(([q,h],i)=>{const u=q*a,z=-d*.52,R=4.3,rows:XZ[]=[[R*1.02,back],[R*.94,back+(h-back)*.45],[R*.86,h-15]];s.box(u-6.4,u+6.4,z-6,z+6,back-2,back+7+i%2*1.5,g,p,stained(wall,.95));s.lump(u-6.9,u+6.9,z-6.5,z+6.5,back+6.6+i%2*1.5,back+7.6+i%2*1.5,g,trim);s.round(u,z,rows.map(([r,y]):XZ=>[r,y]),m,g,[0x8d7765,0x84705f,0x927b68,0x7c6555][i]);s.round(u,z,[[R*.86,h-15],[R*.84,h]],m,g,0x35302c);s.round(u,z,[[R*.95,h-1.1],[R*.97,h],[R*.7,h]],m,g,0x24211f)
  if(!low)for(let y=back+16;y<h-4;y+=13+i){s.round(u,z,[[R*1.02,y],[R*1.02,y+.5]],m,g,0x57483d)}s.round(u,z,[[R*1.35,h-17.4],[R*1.35,h-16.6]],m,g,0x3a3430);for(const e of [-1,1]){s.lamp(u+e*R*.8,h+.6,z+R*.4,0xff2a14,3,1);s.lamp(u+e*R,h-16,z+R*.6,0xff2a14,2,1)}s.strut([u+R*.4,back+8,z+R*1.02],[u+R*.3,h-1,z+R*.9],.3,g,0x4a403a)})
 // Coal goes up in a gallery on trestles and falls out of the tower.
 const t=a+9;s.box(t-6,t+6,-d*.3,d*.5,0,62,g);s.lump(t-6.8,t+6.8,-d*.3-.8,d*.5+.8,62,63.2,g,trim);s.box(t-3,t+3,-d*.1,d*.2,63,68,g,p,0x5e6460);const A=(q:number,y:number):[number,number,number]=>[t+6+q*50,y,d*.1];for(const y of [0,3.4])s.strut(A(0,54+y),A(1,8+y),1.7,g,y?0x6d7672:0x565c58);for(let i=1;i<6;i++)s.strut(A(i/6,0),A(i/6,54-46*i/6),.5,g,0x3b3f3d);s.lamp(t,68.8,0,0xff2a14,2,1);fringe(s,W*.7,D*.5,back,g,seedOf(o),true);for(let i=0;i<5;i++)s.lamp(-a+w*(i*2+.5),6,d+1.4,0xffd29a,1.1)
 const st=(q:number,h:number,size:number,dark:number)=>{const v=s.at(q*a,h,-d*.52);k.steam.push([v[0],v[1],v[2],size,q*9+3,dark])};st(-.24,126,4.6,.12);st(.18,125,3.8,.05)
}
const seedOf=(o:Look)=>o.seed+11
// ---------------------------------------------------------------- a sign on a roof
// Letters of bulbs on a frame of angle iron. Two of the bulbs have been dead for years.
export function sign(s:Site,words:string[],u:number,w:number,y:number,h:number,skin:number,colour:number,low:boolean){
 const L=max(...words.map(t=>t.length))*h*.95;for(let i=0,n=low?3:7;i<=n;i++){const v=u-.4+i*(L+.4)/n;s.strut([v,y-1,w],[v,y+words.length*h*1.32+1.4,w],.16,skin,0x33302c);if(!low)s.strut([v,y-1,w-4],[v,y+words.length*h*1.1,w],.12,skin,0x33302c)}for(let j=0;j<=words.length;j++)s.strut([u-.4,y+j*h*1.32+.5,w],[u+L,y+j*h*1.32+.5,w],.14,skin,0x33302c)
 letters(s,words,u,y+words.length*h*1.32+1,w+.35,h,skin,colour,part.lamp,1.5)
}
