// What the isles of isles-c share: clinker boats, board walls, sheets of iron, nets, birds,
// ropes, and the sort of person who falls asleep at a horse show.
import {M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {limb} from './planters-trees'
import {noise,strap} from './isles-a-kit'
const {PI,sin,cos,min,max,abs,round,hypot,floor}=Math
export type Hull={L:number,B:number,D:number,strakes:number,skin:(i:number)=>Mat,inside:Mat,rim:Mat,wood:Mat,full?:number,tail?:number,sheer?:number,thwarts?:readonly number[],ribs?:number,double?:boolean}
// Planks that lap over each other from the keel to the rim. The bow looks to +x, the keel lies at y=0.
export const clinker=(k:Craft,o:Hull)=>{
 const {L,B,D}=o,tail=o.tail??.72,half=(u:number)=>o.double?B/2*max(0,1-abs(2*u-1)**2.6)**.85:u>.42?B/2*max(0,1-((u-.42)/.58)**2.3)**.86:B/2*(tail+(1-tail)*sin(PI/2*u/.42)),rise=(u:number)=>D*(1+(o.sheer??.32)*max(0,u-.4)**2/.36+.10*max(0,.4-u)**2/.16+(o.double?.30*max(0,.4-u)**2/.16:0)),keel=(u:number)=>.02*D+D*.62*max(0,(u-.80)/.20)**2.6+(o.double?D*.55*max(0,(.18-u)/.18)**2.6:0)
 const at=(u:number,v:number,s:number,out=0):P3=>{const q=(o.full??.8)*(1-.85*max(0,(u-.55)/.45)**1.3)*(o.double?1-.8*max(0,(.45-u)/.45)**1.3:1),a=v*PI/2,b=half(u),K=keel(u),S=rise(u),y=(1-q)*v+q*(1-cos(a)**1.2),z=(1-q)*v+q*sin(a)**.92,l=hypot(b,.35*D)||1;return [-L/2+L*u+.10*L*y*max(0,(u-.72)/.28)**2-(o.double?.08*L*y*max(0,(.28-u)/.28)**2:0),K+(S-K)*y-out*.35*D/l,s*(b*z+out*(b>.01?1:.2))]}
 const n=o.strakes,nu=k.low?7:18
 for(const s of [-1,1])for(let i=0;i<(k.low?min(3,n):n);i++){const N=k.low?min(3,n):n,a=i/N,c=(i+1.12)/N;k.skin(o.skin(k.low?round((i+.5)*n/N):i),nu,1,(u,v)=>at(s>0?u:1-u,a+(min(1,c)-a)*v,s,.016*(1-v)),{t:.012,scale:[L,.2],back:o.inside})}
 for(const s of [-1,1])strap(k,o.rim,Array.from({length:nu+1},(_,i)=>{const p=at(i/nu,1,s,.012);return [p[0],p[1]+.008,p[2]] as P3}),.024,k.low?4:6)
 // Keel, stem and the board that closes the stern.
 strap(k,o.rim,Array.from({length:13},(_,i)=>{const p=at(i/12,0,1);return [p[0],p[1]-.02,0] as P3}),.030,5);strap(k,o.rim,[0,.25,.5,.75,1,1.08].map(v=>{const p=at(1,min(1,v),1);return [p[0]+.012,p[1]+max(0,v-1)*.9*D,0] as P3}),.032,5)
 if(o.double)strap(k,o.rim,[0,.25,.5,.75,1,1.08].map(v=>{const p=at(0,min(1,v),1);return [p[0]-.012,p[1]+max(0,v-1)*.9*D,0] as P3}),.032,5);else k.skin(o.wood,k.low?4:10,k.low?2:5,(u,v)=>{const e=2*u-1,p=at(.004,v,1);return [p[0]-.012,p[1]+.02*(1-e*e)*(v>.9?1:0),-e*p[2]]},{t:.035})
 for(const u of o.thwarts??[]){const p=at(u,.80,1);k.box(o.wood,p[0],p[1],0,.20,.028,2*p[2]-.02)}
 if(!k.low)for(let i=1;i<(o.ribs??0);i++){const u=.06+.86*i/(o.ribs??1);strap(k,o.wood,Array.from({length:9},(_,j)=>{const e=j/4-1,p=at(u,abs(e),1,-.018);return [p[0],p[1]+.012,Math.sign(e)*max(0,p[2])] as P3}),.012,4)}
 return at
}
// Boards one over the other, each with its own bow and its own age. `gone` leaves one out.
export const weatherboards=(k:Craft,m:(i:number,x:number)=>Mat,x0:number,x1:number,y0:number,y1:(x:number)=>number,z:number,h:number,o:{side?:1|-1,cut?:(y:number)=>readonly P2[],lap?:number}={})=>{
 const s=o.side??1,q=k.low?h*2.6:h,most=max(y1(x0),y1(x1),y1((x0+x1)/2)),n=round((most-y0)/q);for(let i=0;i<n;i++){const y=y0+(i+.5)*(most-y0)/n;let a=x0,b=x1
  // Under a gable the boards grow shorter towards the top.
  if(y>y1(x0)+1e-3){let t=x0;while(t<(x0+x1)/2&&y1(t)<y)t+=.02;a=t}if(y>y1(x1)+1e-3){let t=x1;while(t>(x0+x1)/2&&y1(t)<y)t-=.02;b=t}
  if(b-a<.1)continue;let runs:P2[]=[[a,b]];for(const [c,d] of o.cut?.(y)??[])runs=runs.flatMap(([u,v])=>d<=u||c>=v?[[u,v] as P2]:[[u,c] as P2,[d,v] as P2].filter(p=>p[1]-p[0]>.03))
  for(const [u,v] of runs){let x=u,j=0;while(x<v-.02){const l=k.low?v-x:min(v-x,2.2+1.6*noise(i*3.1,j+z,x0+5)),e=v-x-l<.5?v:x+l;k.box(m(i*7+j,(x+e)/2),(x+e)/2,y,z+s*.012,e-x-.004,q*1.10,.022,{rx:-s*(o.lap??.09)+.004*(k.r()-.5),rz:.002*(k.r()-.5),b:0});x=e;j++}}
 }
}
// Corrugated iron on a slope: `at` leads from the ridge (v=0) to the eave (v=1). Every sheet was bought at another time.
export const corrugated=(k:Craft,m:(i:number,j:number)=>Mat|undefined,at:(u:number,v:number)=>P3,W:number,sheets:number,rows=2,lift=1)=>{
 for(let i=0;i<sheets;i++)for(let j=0;j<rows;j++){const t=m(i,j);if(!t)continue;const waves=round(W/sheets/.125),nu=k.low?4:waves*4,e=.02*noise(i*3,j*5,2)*(j===rows-1?1:0);k.skin(t,nu,k.low?1:2,(u,v)=>{const a=(i+u*1.03)/sheets,b=(j+v*(j<rows-1?1.05:1+e*2))/rows,p=at(min(1,a),b),w=k.low?0:.016*cos(2*PI*waves*u);return [p[0],p[1]+lift*(w+.03+.012*(rows-j)+(v>.9&&j===rows-1?.03*(noise(i*7,3,1)-.4):0)),p[2]]},{t:.004,scale:[W/sheets,1.6]})}
}
// A coil that somebody has laid down and not hung up.
export const coil=(k:Craft,m:Mat,x:number,y:number,z:number,R:number,r=.014,turns=5,tail:readonly P3[]=[])=>{const n=k.low?7:16,p:P3[]=[];for(let i=0;i<=n*turns;i++){const t=i/n,a=2*PI*t,q=R*(1-.07*(turns-t)*.6+.05*sin(t*5+1));p.push([x+q*cos(a),y+r+1.7*r*floor(t)*.62+.004*sin(a*3),z+q*.94*sin(a)])}strap(k,m,[...p,...tail],r,k.low?3:5)}
// Meshes of a net that hangs between points: threads both ways, a knot left out here and there.
export const net=(k:Craft,m:Mat,nu:number,nv:number,at:(u:number,v:number)=>P3,r=.006)=>{
 if(k.low){nu=round(nu*.34);nv=round(nv*.34);r*=2}
 for(let i=0;i<=nu+nv;i++)for(const s of [0,1]){const p:P3[]=[];for(let j=0;j<=nv;j++){const u=s?(i-nv+j)/nu:(i-j)/nu;if(u<-1e-6||u>1+1e-6)continue;p.push(at(min(1,max(0,u)),j/nv))}if(p.length>1&&noise(i*3.7,s*5,nu)>.06)strap(k,m,p,r,3)}
}
// Somebody asleep on his back along x, the hat over his face. Head at -x.
export const sleeper=(k:Craft,x:number,y:number,z:number,ry:number,o:{shirt:number,trousers:number,boots:number,hat:number,skin?:number})=>k.in(x,y,z,()=>{
 const S=M('canvas',o.shirt,{rough:.95,wear:.1,glow:0}),T_=M('canvas',o.trousers,{rough:.95,wear:.2}),B=M('glaze',o.boots,{rough:.5,wear:.6}),H=M('canvas',o.hat,{rough:.95,wear:.5}),skin=M('plaster',o.skin??0xb27c5e,{rough:.75,wear:0}),n=k.low?5:10
 // The body: a chest that is broader than deep, belly, hips.
 k.in(0,0,0,()=>limb(k,S,[[-.60,.115,0],[-.52,.125,0],[-.38,.13,0],[-.20,.12,0],[-.02,.115,0]],.105,.10,n),{s:[1,1.02,1.72]})
 k.in(0,0,0,()=>limb(k,T_,[[-.05,.115,0],[.06,.118,0],[.17,.108,0]],.103,.090,n),{s:[1,1,1.62]});k.in(-.045,.115,0,()=>k.turn(M('glaze',0x3a2418,{rough:.45,wear:.5}),[[.106,-.018],[.108,0],[.106,.018]],0,0,0,{n,s:[1,1,1.63],rz:PI/2}))
 // One leg drawn up, the other lies over the edge of comfort.
 limb(k,T_,[[.10,.11,.085],[.30,.27,.115],[.46,.41,.12],[.50,.395,.12]],.088,.066,n);limb(k,T_,[[.47,.41,.12],[.56,.24,.115],[.63,.09,.11]],.066,.050,n);limb(k,T_,[[.10,.10,-.09],[.40,.10,-.12],[.55,.105,-.13],[.92,.085,-.16]],.086,.048,n)
 for(const [a,b,c,r] of [[.665,.045,.11,0],[.985,.10,-.165,1]] as const)k.in(a,b,c,()=>{k.ball(B,.06,-.005,0,[.135,.045,.048],n);k.ball(B,-.02,.04,0,[.055,.075,.047],n);k.box(M('wood',0x2a1d14,{wear:.4}),.055,-.045,0,.25,.018,.086)},{rz:r?1.25:0,ry:r?.25:0})
 // Hands folded on the belt.
 for(const s of [-1,1]){limb(k,S,[[-.49,.15,s*.20],[-.32,.14,s*.29],[-.17,.16,s*.265]],.062,.050,n);limb(k,s>0?S:skin,[[-.18,.16,s*.265],[-.09,.235,s*.15],[-.05,.25,s*.06]],.046,.034,n);k.ball(skin,-.03,.258,s*.035,[.055,.024,.040],n)}
 limb(k,skin,[[-.62,.125,0],[-.69,.13,0]],.055,.055,n);k.ball(skin,-.79,.125,0,[.115,.10,.082],n);k.ball(M('canvas',0x4a3626,{rough:1,wear:0}),-.835,.115,0,[.095,.092,.086],n)
 k.in(-.745,.215,0,()=>k.turn(H,[[.0,.115],[.055,.118],[.085,.095],[.094,.01],[.125,.0],[.185,.012],[.188,.004],[.125,-.008],[.088,.0]],0,0,0,{n:k.low?8:20,s:[1.12,1,.96]}),{rz:.24,rx:.08})
},{ry})
// The white ibis with the black head, that knows every lunch in the city.
export const ibis=(k:Craft,x:number,y:number,z:number,ry:number,down=false)=>k.in(x,y,z,()=>{
 const w=M('stone',0xd9d3c4,{rough:.95,wear:0}),ink=M('stone',0x1b1a1c,{rough:.6,wear:0}),n=k.low?5:11
 for(const s of [-1,1]){limb(k,ink,[[-.02,.36,s*.03],[-.05,.19,s*.035],[.0,.0,s*.04]],.012,.008,4);if(!k.low)for(const e of [-.5,0,.5])k.rod(ink,[0,.006,s*.04],[.075*cos(e),.004,s*.04+.075*sin(e)],.006,.003,4)}
 k.in(-.02,.46,0,()=>{k.ball(w,0,0,0,[.20,.115,.10],n);k.ball(w,-.14,.01,0,[.13,.07,.075],n);k.ball(ink,-.235,-.02,0,[.085,.075,.045],n);k.ball(ink,-.22,-.07,0,[.05,.055,.035],n)},{rz:down?-.12:.18})
 const p:P3[]=down?[[.13,.48,0],[.24,.46,0],[.31,.37,.01],[.34,.26,.02]]:[[.12,.51,0],[.22,.57,0],[.24,.68,0],[.28,.755,0]],[a,b,c]=p[3];limb(k,ink,p,.050,.024,k.low?4:8);k.ball(ink,a+.015,b,c,[.045,.032,.028],n)
 const f=(t:number):P3=>down?[a+.03+.03*t,b-.02-.25*t,c+.0]:[a+.05+.20*t,b-.01-.17*t*t,c];strap(k,ink,[0,.25,.5,.75,1].map(f),.009,4)
},{ry})
// Rope from point to point that hangs as rope does.
export const slack=(k:Craft,m:Mat,a:P3,b:P3,drop:number,r=.012,n=10)=>{if(k.low)n=round(n*.5);strap(k,m,Array.from({length:n+1},(_,i)=>{const t=i/n;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*drop*t*(1-t),a[2]+(b[2]-a[2])*t] as P3}),r,k.low?3:5)}
export const paintedOld=(c:number,wear=.7)=>painted(c,{wear,rough:.62})
