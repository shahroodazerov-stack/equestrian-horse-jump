// THE OLD TREES THAT REACH OVER THE WAY. Nature does not build in pairs: here one tree on one hand holds a limb over him,
// there three stand together and leave a gap, a stem out of an old stool leans away from its neighbours, a pine that a gale
// has thrown hangs in the crown of another. Only once on a course do they close to a tunnel, and then it is a long one.
// All of them are the scanned trees of the land (near-trees.ts), with their own bark and their own twigs. Each may lean as a
// whole (`lean`: how far, and towards where), and each is turned until the limb that it really has lies over the way, at a
// height that is another one each time. `reach` says what a land has; the ride decides where (tests/nature/boughs.test.ts).
import {rand} from '../mesh'
import type {Plant,Species} from '../groves'
import type {Relief} from '../wild-relief'
import {skirts} from './skirts'
import type {Way} from './progress'

type Tree=readonly [name:string,h:number,wide:number,lean:number]
type Land={
 // One tree on one hand, by turns. `lean` is the most that it leans, in radians.
 lone:readonly Tree[]
 // Three on one hand with a gap, of the same kinds or of these.
 three?:readonly Tree[]
 // Stems out of one stool: they part from each other.
 stool?:readonly Tree[]
 // Shrubs as high as a rider that lean out over the edge.
 brush?:readonly Tree[]
 // Thrown by a gale, and caught by the crown of the other.
 hung?:readonly [thrown:Tree,holds:Tree]
 tunnel?:{of:readonly Tree[],many:number,gap:number}
 // Metres from one of them to the next, about.
 every:number
 // Where riders leave the way by more than two metres nothing stands.
 leave?:readonly (readonly [from:number,to:number])[]
}
export const reach:Record<string,Land>={
 alps:{lone:[['birch1+',16,1.35,.30],['birch1+',13,1.4,.36],['pine1',23,1.3,.20],['birch2+',12,1.4,.30]],three:[['birch1+',15,1.1,.16],['spruce3',12,1,0],['birch2+',10.5,1.2,.24]],stool:[['birch1+',12.5,1.05,.34],['birch2+',9.5,1.1,.40]],brush:[['hazel0',4.1,1.5,.42],['hazel1',2.5,1.4,.30]],hung:[['pine1',22,.8,.62],['spruce4',23,1.05,0]],tunnel:{of:[['birch1+',15.5,1.35,.24],['birch2+',12,1.4,.26]],many:12,gap:4.3},every:66,leave:[[1960,2002]]},
 jungle:{lone:[['giant4',19,1.15,.10],['giant7',17,1.35,.20],['giant4!',17,1.2,.12],['giant7',14,1.4,.28]],three:[['giant5',14,1.1,.14],['giant7',14,1.2,.22],['giant4',17,1.1,.10]],stool:[['giant6',8.6,1.1,.40],['giant5',12.5,1,.30]],tunnel:{of:[['giant4',18.5,1.15,.08],['giant7',14.5,1.35,.24],['giant7',17,1.25,.16]],many:9,gap:5.6},every:72},
 // The wind of a hundred winters has laid them over, away from the sea.
 shore:{lone:[['pine2',13.5,1.4,.56],['pine2',11.5,1.4,.62],['pine1',16,1.4,.48]],three:[['pine2',12.5,1.35,.54],['pine1',15,1.2,.40],['pine2',10.5,1.4,.60]],stool:[['birch2',7.5,1.1,.40]],tunnel:{of:[['pine2',13.5,1.4,.50],['pine1',15.5,1.4,.42],['birch2',9.5,1.4,.40]],many:10,gap:4.8},every:78},
 lavender:{lone:[['olive2',11.5,.95,.06],['stone3',9.5,1.4,.30],['olive2',10.6,1.05,.10],['stone2',11.5,1.35,.26]],three:[['olive2',11,.9,.08],['olive3',8.4,.9,.14],['stone3',9,1.3,.26]],stool:[['olive3',6.6,1.1,.40],['olive2',8,1,.34]],tunnel:{of:[['olive2',11.4,.92,.08],['olive2',10.6,.98,.10],['stone3',10,1.3,.24]],many:10,gap:5.2},every:67},
 heather:{lone:[['pine4',13.5,1.4,.30],['birch1',13,1.4,.34],['pine3',15.5,1.35,.24],['birch2',10,1.4,.38]],three:[['birch1',12.5,1.1,.18],['birch2',9.5,1.15,.30],['pine4',11,1.2,.14]],stool:[['birch2',8.6,1.05,.42],['birch1',10.5,1.05,.36]],brush:[['hazel1',2.6,1.5,.40]],hung:[['pine3',17,.75,.60],['pine4',14,1.3,0]],tunnel:{of:[['birch1',14.5,1.35,.26],['birch2',11,1.4,.28],['birch1+',13.5,1.35,.24]],many:12,gap:4.2},every:72},
 bluegrass:{lone:[['maple3+',21,1.15,.14],['oak1+',17,1.35,.16],['maple1+',15,1.4,.22],['oak2+',11.5,1.4,.24]],three:[['maple2+',10,1.2,.18],['maple0+',13,1.2,.14],['oak2+',10.5,1.25,.22]],stool:[['maple2+',9.5,1.05,.34],['maple0+',11,.95,.28]],brush:[['hazel0',4.2,1.5,.42],['hazel1',2.5,1.4,.32]],tunnel:{of:[['maple3+',19,1.1,.10],['maple1+',15,1.3,.18],['maple0+',14,1.3,.18]],many:9,gap:5.8},every:75},
 autumn:{lone:[['oak1',18,1.35,.14],['beech0',17,1.3,.16],['oak1+',16,1.4,.18],['beech1',21,1.3,.14]],three:[['birch1',13,1.1,.20],['maple1!',12,1.15,.14],['birch2',10,1.2,.28]],stool:[['birch2',9.5,1.05,.40],['birch1',12,1.05,.34]],brush:[['hazel0',4.2,1.5,.42],['hazel1',2.5,1.4,.32]],every:150}
}
// A lean is told to the shaders in whole turns of the yaw (near-trees.ts, forest.ts): towards where in 32 parts of a circle,
// how far in steps of a twentieth of a radian.
export const steps=.05
export const turnsOf=(angle:number,to:number)=>{const a=Math.round(angle/steps);return a<1?0:32*a+((Math.round(to/6.2831853*32)%32)+32)%32}
// The same bend as in the shaders. `p` counts from the foot, x and z of the page.
export function leant(p:readonly [number,number,number],turns:number,h:number):[number,number,number]{
 if(!turns)return [...p];const to=(turns%32)*.19634954,a=Math.floor(turns/32)*steps*(1.12-.24*Math.min(1,Math.max(0,p[1]/h))),c=Math.cos(to),s=Math.sin(to),on=p[0]*c+p[2]*s,k=on*(Math.cos(a)-1)+p[1]*Math.sin(a)
 return [p[0]+c*k,p[1]*Math.cos(a)-on*Math.sin(a),p[2]+s*k]
}
export type Bough=Plant&{form:'lone'|'three'|'stool'|'brush'|'hung'|'tunnel',m:number,wide:number}
// Every twig of a tree that hangs near the way: x and v of the page, how high above the ground there.
export function twigs(r:Relief,p:Plant&{wide?:number},tell:(x:number,v:number,up:number)=>void){
 const s=skirts[p.name!.replace('!','')];if(!s)return;const k=p.h/s[0],w=p.wide??1,base=r.height(p.x,-p.z)
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){const low=parseInt(s[2][12*i+j],36)*.25*k;if(low>=8.7*k)continue;const a=(i+.5)/12*6.283185-p.yaw,d=(j+.5)*k*w,[x,y,z]=leant([d*Math.cos(a),low,d*Math.sin(a)],p.lean??0,p.h);tell(p.x+x,-(p.z+z),base+y-r.height(p.x+x,-(p.z+z)))}
}
const kindOf=(name:string):Species=>/^(hazel|briar|azalea|bush)/.test(name)?'scrub':name.startsWith('pine')?'pine':name.startsWith('palm')?'palm':'olive'
type Ask={way:Way,whole:number,low:boolean,seed:number
 clear:(x:number,v:number)=>number,wet:(x:number,v:number,room:number)=>boolean,free:(x:number,v:number,w:number)=>boolean,seen:(x:number,v:number,w:number)=>boolean,crowded:(x:number,v:number,w:number)=>boolean,window:(x:number,v:number,w:number)=>boolean
 // Where nobody plants: closed rooms, great views.
 shut:(m:number)=>boolean,jumps:readonly number[],take:(x:number,v:number,room:number)=>void}
// How high it may hang: over the middle of the way above hat and lens, beside it above his knee, and where he never comes as low as it likes.
export const roof=3.7,skirt=2.9
export function reaching(r:Relief,ask:Ask):Bough[]{
 const land=reach[r.c.land!],out:Bough[]=[];if(!land)return out
 const q=rand(ask.seed*577+41),p:[number,number,number]=[0,0,0],{way,clear}=ask,fence=(m:number)=>ask.jumps.reduce((b,j)=>Math.min(b,m<j?j-m:m-j),999)
 let turn=0;const heights=[4.1,5.2,3.9,4.7,5.6,4.3]
 // One tree at metre m on that hand. Of many ways to stand it takes the one that lays its limb over the way at `want`.
 const stand=(form:Bough['form'],t:Tree,m:number,hand:number,want:number|undefined,o:{off?:number,room?:number,lean?:number,to?:number,size?:number,spot?:readonly [number,number]}={}):Bough|undefined=>{
  const [name,h0,wide0,most]=t,s=skirts[name.replace('!','')],scrub=kindOf(name)==='scrub',tries=want===undefined?6:34;let best:Bough|undefined,score=-1e9,where:[number,number]=[0,0]
  for(let i=0;i<tries;i++){
   const h=h0*(o.size??1)*(.90+.2*q()),wide=wide0*(.94+.12*q()),lean=o.lean??most*(want===undefined?q():.35+.65*q()),off=(o.off??(scrub?4.95+.9*q():5.05+2.5*lean+h*.014+(q()<.5?1.2:4)*q())),at=m+(want===undefined?1.2:4)*(q()-.5)
   if(o.spot){p[0]=o.spot[0];p[1]=o.spot[1]}else way.point(at,hand*off,p)
   const [x,v]=p,d=clear(x,v),foot=scrub?.30:.30+h*.012;if(d-foot-(scrub?0:2.3*Math.tan(lean))<4.52)continue
   if(ask.wet(x,v,2)||!ask.free(x,v,scrub?.4:1)||!o.spot&&ask.crowded(x,v,o.room??2.2)||!ask.seen(x,v,scrub?1.2:.9)||!scrub&&ask.window(x,v,1.6))continue
   way.point(at,0,p);const to=Math.atan2(-(p[1]-v),p[0]-x)+(o.to??.9*(q()-.5)),y=Math.min(r.height(x,v),r.height(x+.4,v),r.height(x-.4,v),r.height(x,v+.4),r.height(x,v-.4)),k=s?h/s[0]:1
   const tree:Bough={kind:kindOf(name),name,x,y:y-.12-h*.004,z:-v,h,w:s?(Math.min(1.42,wide)-.42)/.58*s[1]*k/2:h*.5*wide,yaw:q()*6.283,tint:.75+.5*q(),lean:turnsOf(lean,to),form,m:at,wide:Math.min(1.42,wide)}
   if(!s){if(1>score){best=tree;score=1;where=[x,v]}continue}
   // It is turned in twelve steps. What hangs too low over him is no way to stand.
   for(let j=0;j<12;j++){tree.yaw=(tree.yaw+6.283185/12)%6.283185;let bad=false,n=0,low=99;twigs(r,tree,(a,b,up)=>{if(bad||up>7.6)return;const e=clear(a,b);if(e<1.7&&up<roof||e<2.7&&up<skirt||e<4.2&&up<1.9)bad=true;else if(e<2.4&&up<6.6){n++;low=Math.min(low,up)}})
    if(bad||want!==undefined&&n<2)continue;const now=want===undefined?q():Math.min(n,7)*.35-2.2*Math.abs(low-want)-.16*off;if(now>score){score=now;best={...tree};where=[x,v]}}
  }
  if(!best||want!==undefined&&score<-4)return
  ask.take(where[0],where[1],o.room??2.2);out.push(best);return best}
 // Is this stretch his alone: no fence, no room, no view?
 const open=(a:number,b:number)=>{for(let m=a;m<=b;m+=3)if(ask.shut(m)||fence(m)<15||land.leave?.some(([x,y])=>m>x&&m<y))return false;return true}
 const taken:[number,number][]=[],clash=(a:number,b:number)=>taken.some(([x,y])=>a<y+18&&b>x-18)
 // The tunnel first: it wants the longest room. He rides through it for four or five seconds.
 if(land.tunnel){const {of,many,gap}=land.tunnel,long=many*gap;let from=0,room=0;for(let a=Math.round(ask.whole*.18);a<ask.whole*.86-long;a+=5){if(!open(a-3,a+long+3))continue;let n=0;for(let i=0;i<many;i++){way.point(a+i*gap,(i%2?1:-1)*6,p);if(ask.free(p[0],p[1],1)&&!ask.wet(p[0],p[1],2)&&ask.seen(p[0],p[1],1)&&!ask.window(p[0],p[1],1.6))n++}if(n+.4*q()>room){room=n+.4*q();from=a}}
  if(room>many*.7){taken.push([from,from+long]);for(let i=0;i<many;i++){const hand=i%2?1:-1,t=of[(i*7+Math.floor(i/3))%of.length];for(let j=0;j<4;j++)if(stand('tunnel',t,from+(i+.35*(q()-.5))*gap,j<3?hand:-hand,heights[(i*5+j)%6],{room:1.5,size:.86+.24*q()}))break}}}
 // Then one after the other, never two of a kind in a row, and the ground between them is open.
 const forms=(['lone','stool','three','brush','lone','hung','lone','three','stool','lone','brush'] as const).filter(f=>f==='lone'||land[f]);let at=Math.floor(q()*3),hand=q()<.5?-1:1,no=0
 for(let m=66+24*q();m<ask.whole-70;){
  const form=forms[at%forms.length],long=form==='three'?17:form==='brush'?9:5;let made=false
  for(let j=0;j<6&&!made;j++){const a=m+5*j,h=j<4?hand:-hand;if(!open(a-3,a+long+2)||clash(a,a+long))continue
   if(form==='lone')made=!!stand('lone',land.lone[no%land.lone.length],a,h,heights[turn%6])
   else if(form==='three'){const l=land.three!,k=no%l.length,first=stand('three',l[k],a,h,heights[turn%6]);if(first){made=true;stand('three',l[(k+1)%3],a+4.6+1.4*q(),h,undefined,{room:1.6,off:6.6+1.6*q()});stand('three',l[(k+2)%3],a+13+3*q(),h,heights[(turn+2)%6],{room:1.8})}}
   else if(form==='stool'){const l=land.stool!,first=stand('stool',l[no%l.length],a,h,heights[turn%6],{room:1});if(first){made=true;const n=ask.low?1:2+Math.floor(1.6*q());for(let i=0;i<n;i++){const e=(i+1)*2.1+q();stand('stool',l[(no+i)%l.length],a,h,undefined,{spot:[first.x+.42*Math.cos(e),-first.z+.42*Math.sin(e)],lean:.12+.22*q(),to:Math.PI+(i%2?1.2:-1.0)+.5*(q()-.5),size:.68+.34*q()})}}}
   else if(form==='brush'){const l=land.brush!;let n=0;for(let i=0;i<(ask.low?4:7);i++)if(stand('brush',l[q()<.62?0:l.length-1],a+1.35*i+.6*(q()-.5),h,undefined,{room:.45,off:4.95+(i%2?1.25:.15)+.4*q(),lean:l[0][3]*(i%2?.4:1)*(.6+.5*q()),to:.7*(q()-.5)}))n++;made=n>2}
   else if(form==='hung'){const [t,o]=land.hung!;way.point(a,h*8.4,p);const spot=[p[0],p[1]] as const;if(ask.free(p[0],p[1],1)&&!ask.crowded(p[0],p[1],1.5)&&ask.seen(p[0],p[1],1)&&!ask.window(p[0],p[1],2)&&!ask.wet(p[0],p[1],2)){const held=stand('hung',o,a+1.6,-h,undefined,{off:6.3+.6*q(),lean:0,room:1.6});if(held){const b=stand('hung',t,a,h,undefined,{off:8.6,lean:t[3],to:.10*(q()-.5),room:1.5});if(b)made=true;else out.splice(out.indexOf(held),1)}void spot}}
   if(made){if(h===hand&&q()<.72||h!==hand&&q()<.28)hand=-hand;taken.push([a,a+long])}}
  if(made){turn++;no++;at++;m+=long+land.every*(.55+.9*q())}else{at+=Number(q()<.5);m+=9}
 }
 return out
}
