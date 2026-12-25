// What a rider brushes past and what hangs over him, as shapes: fronds and leaves cut from the scanned sheets, sprays of
// the same twigs that the great trees carry (public/trees/near), stems whose every leaf is a shape of its own (stems.ts),
// and what people have hung across a way. One material can draw all of it, so a whole land is one call (company.ts).
import * as T from 'three'
import {rand} from '../mesh'
import {stemForm,type Stem} from './stems'

export type V3=[number,number,number]
export type C=readonly [number,number,number]
type Q=()=>number
type R4=readonly [u0:number,v0:number,u1:number,v1:number]
const {sin,cos,PI,min,max,abs,sqrt,hypot,floor}=Math
const mix=(a:C,b:C,u:number):C=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],mul=(a:C,k:number):C=>[a[0]*k,a[1]*k,a[2]*k]
const unit=(a:V3):V3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// Which sheet a corner reads: none (it has a colour of its own), the first twigs, the second twigs, the herbs.
export const plain=0,first=1,second=2,herb=3
export class Weave{
 p:number[]=[];n:number[]=[];c:number[]=[];u:number[]=[];k:number[]=[];i:number[]=[]
 // `thin`: light that comes through from behind. `flex`: metres that it gives way. `open`: how much of the sky it sees.
 at(p:V3,n:V3,c:C,uv:readonly [number,number],skin:number,thin:number,flex:number,open:number){this.p.push(...p);this.n.push(...n);this.c.push(...c);this.u.push(...uv);this.k.push(skin,thin,flex,open);return this.p.length/3-1}
 tri(a:number,b:number,c:number){this.i.push(a,b,c)}
 // A frond or a leaf from the sheet: it leaves its foot steeply and bends over, always as long as it is.
 frond(o:V3,yaw:number,l:number,w:number,e0:number,e1:number,r:R4,t:C,segs:number,fold:number,skin=herb,give=1,open0=.45){
  const dx=cos(yaw),dz=sin(yaw),cols=segs>2?3:2;let x=o[0],y=o[1],z=o[2],was:number[]=[],way=0
  for(let j=0;j<=segs;j++){const v=j/segs,e=e0+(e1-e0)*v**1.15,nx=-sin(e)*dx,ny=cos(e),nz=-sin(e)*dz,row:number[]=[],flex=give*(.06+.94*v)*max(.15,min(1.5,y))
   for(let i=0;i<cols;i++){const s=i/(cols-1)*2-1,d=-fold*w*abs(s);row.push(this.at([x-dz*s*w/2+nx*d,y+ny*d,z+dx*s*w/2+nz*d],unit([nx*.5-dz*s*.35,ny*.5+.62,nz*.5+dx*s*.35]),t,[r[0]+(r[2]-r[0])*(s*.5+.5),r[3]+(r[1]-r[3])*v],skin,1,flex,open0+(1.05-open0)*v))}
   if(j)for(let i=1;i<cols;i++){this.tri(was[i-1],was[i],row[i]);this.tri(was[i-1],row[i],row[i-1])}
   was=row;const step=l/segs;x+=dx*cos(e)*step;y+=sin(e)*step;z+=dz*cos(e)*step;way+=step}
  void way;return [x,y,z] as V3}
 // A twig with its leaves. Its foot sits on the bough, it grows along Y and is folded along its middle, so it is never a line.
 spray(o:V3,Y:V3,size:number,cell:number,rows:number,t:C,skin:number,roll:number,flex:number,open:number,fine:number){
  Y=unit(Y);const a=abs(Y[1])>.92?[1,0,0] as V3:[0,1,0] as V3;let X=unit(cross(Y,a)),Z=cross(X,Y);const c=cos(roll),s=sin(roll);X=[X[0]*c+Z[0]*s,X[1]*c+Z[1]*s,X[2]*c+Z[2]*s];Z=cross(X,Y)
  const col=cell%4,line=floor(cell/4),u0=col/4,v0=line/rows,cv=1/rows,up=fine>1?2:1,cols=fine>0?3:2,row:number[][]=[]
  for(let j=0;j<=up;j++){const v=j/up,q:number[]=[];for(let i=0;i<cols;i++){const e=i/(cols-1)*2-1,f=(cols>2?.26*(1-abs(e)):0)-.10*v*v,p:V3=[0,1,2].map(k=>o[k]+size*(X[k]*e*.5+Y[k]*(v-.05)+Z[k]*f)) as V3;q.push(this.at(p,unit([Y[0]*.35+X[0]*e*.55+Z[0]*.35,Y[1]*.35+X[1]*e*.55+Z[1]*.35+.62,Y[2]*.35+X[2]*e*.55+Z[2]*.35]),t,[u0+(e*.5+.5)*.25,v0+(1-v)*cv],skin,1,flex*(.4+.6*v),open*(.82+.25*v)))}row.push(q)}
  for(let j=0;j<up;j++)for(let i=1;i<cols;i++){this.tri(row[j][i-1],row[j][i],row[j+1][i]);this.tri(row[j][i-1],row[j+1][i],row[j+1][i-1])}}
 // Wood: round, thinner towards its end. `mark` gives the bark its rings and scars.
 limb(pts:readonly V3[],r0:number,r1:number,c:C,sides:number,flex0=0,flex1=0,mark?:(j:number,i:number)=>number){
  let was:number[]=[];pts.forEach((p,j)=>{const a=pts[max(0,j-1)],b=pts[min(pts.length-1,j+1)],d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),X=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),Z=cross(X,d),v=j/(pts.length-1),r=r0+(r1-r0)*v,row:number[]=[]
   for(let i=0;i<=sides;i++){const e=i/sides*6.2832,n:V3=[X[0]*cos(e)+Z[0]*sin(e),X[1]*cos(e)+Z[1]*sin(e),X[2]*cos(e)+Z[2]*sin(e)];row.push(this.at([p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r],n,mul(c,mark?mark(j,i%sides):.9+.2*((j*7+i*3)%5)/4),[0,0],plain,0,flex0+(flex1-flex0)*v,.95))}
   if(j)for(let i=0;i<sides;i++){this.tri(was[i],was[i+1],row[i]);this.tri(was[i+1],row[i+1],row[i])}was=row})}
 // A berry, an apple, a grape: eight faces and smooth light.
 bead(o:V3,r:number,c:C,flex:number,fine:number,tall=1){const n=fine>1?5:3,t=this.at([o[0],o[1]+r*tall,o[2]],[0,1,0],mul(c,1.12),[0,0],plain,.15,flex,1),b=this.at([o[0],o[1]-r*tall,o[2]],[0,-1,0],mul(c,.62),[0,0],plain,.15,flex,.8),m:number[]=[];for(let i=0;i<n;i++){const e=i/n*6.2832;m.push(this.at([o[0]+r*cos(e),o[1],o[2]+r*sin(e)],[cos(e),.1,sin(e)],c,[0,0],plain,.15,flex,.95))}for(let i=0;i<n;i++){const a=m[i],d=m[(i+1)%n];this.tri(t,d,a);this.tri(b,a,d)}}
 quad(a:V3,b:V3,c:V3,d:V3,t:C,thin:number,flex:readonly [number,number,number,number],open=1,n?:V3){const m=n??unit(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[d[0]-a[0],d[1]-a[1],d[2]-a[2]])),[e,f,g,h]=[a,b,c,d].map((p,i)=>this.at(p,m,t,[0,0],plain,thin,flex[i],open));this.tri(e,f,g);this.tri(e,g,h)}
 // A plant of stems.ts.
 stem(kind:Stem,fine:0|1|2,seed:number,s=1){const g=stemForm(kind,fine,seed),[p,n,c,k]=['position','normal','color','thin'].map(a=>g.getAttribute(a).array),b=this.p.length/3;for(let i=0;i<k.length;i++){const y=p[3*i+1]*s;this.p.push(p[3*i]*s,y,p[3*i+2]*s);this.n.push(n[3*i],n[3*i+1],n[3*i+2]);this.c.push(c[3*i],c[3*i+1],c[3*i+2]);this.u.push(0,0);const h=max(0,y);this.k.push(plain,k[i],min(2.2,h*h),min(1.05,.40+.9*h));this.i.push(b+i)}g.dispose()}
 geometry(){const g=new T.BufferGeometry();for(const [k,a,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2],['leaf',this.k,4]] as const)g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(this.i);return g}
}
// What the twigs of a land are: their sheet and its rows, the cells that are taken, their tint, and the bark of the bough.
export type Twig={sheet:string,rows:number,cells:readonly [number,number],tint:C,bark:C,scar?:C}
export type Land={twigs:readonly [Twig,Twig],herbs:'park'|'south'|'wilds'}
const pale:C=[1,1,1]
export const lands:Record<string,Land>={
 alps:{twigs:[{sheet:'beech-autumn',rows:6,cells:[0,7],tint:[1.22,1.36,1.02],bark:[.36,.355,.28],scar:[.075,.065,.05]},{sheet:'hazel-autumn',rows:5,cells:[0,18],tint:[.92,1.02,.92],bark:[.14,.10,.07]}],herbs:'south'},
 jungle:{twigs:[{sheet:'giant-autumn',rows:7,cells:[0,24],tint:[1.05,1.05,1],bark:[.17,.14,.10]},{sheet:'quaresmeira-autumn',rows:5,cells:[0,18],tint:pale,bark:[.15,.12,.09]}],herbs:'south'},
 shore:{twigs:[{sheet:'olive-autumn',rows:6,cells:[0,24],tint:[1.10,1.12,1.08],bark:[.125,.105,.080]},{sheet:'pine-autumn',rows:6,cells:[0,24],tint:[1.10,1.05,.9],bark:[.125,.080,.055]}],herbs:'park'},
 autumn:{twigs:[{sheet:'beech-autumn',rows:6,cells:[4,24],tint:[1.12,1.06,.95],bark:[.155,.145,.12]},{sheet:'briar-autumn',rows:5,cells:[4,18],tint:[1.15,1.05,.9],bark:[.13,.085,.06]}],herbs:'park'},
 blossom:{twigs:[{sheet:'cherry-autumn',rows:3,cells:[0,12],tint:pale,bark:[.12,.075,.065],scar:[.24,.17,.15]},{sheet:'azalea-autumn',rows:5,cells:[0,18],tint:pale,bark:[.14,.10,.07]}],herbs:'south'},
 lavender:{twigs:[{sheet:'olive-autumn',rows:6,cells:[0,24],tint:[1.10,1.12,1.05],bark:[.135,.118,.092]},{sheet:'maple-summer',rows:6,cells:[0,24],tint:[1.15,1.10,.80],bark:[.20,.14,.09]}],herbs:'south'},
 heather:{twigs:[{sheet:'beech-autumn',rows:6,cells:[0,10],tint:[1.06,1.14,.92],bark:[.38,.375,.33],scar:[.075,.065,.055]},{sheet:'briar-summer',rows:5,cells:[0,12],tint:[1.05,1.12,.95],bark:[.22,.21,.19]}],herbs:'park'},
 bluegrass:{twigs:[{sheet:'maple-summer',rows:6,cells:[0,24],tint:[1.08,1.12,.95],bark:[.34,.32,.25],scar:[.15,.13,.085]},{sheet:'briar-summer',rows:5,cells:[4,18],tint:[1.05,1.1,.95],bark:[.16,.11,.07]}],herbs:'park'}
}
const fern:R4[]=[[.0186,.0225,.2246,.498],[.2705,.0215,.4873,.498],[.5146,.0215,.7314,.498]],thistle:R4=[.8066,.0352,.9619,.498],nettle:R4=[.1368,.5225,.2403,.998],rush:R4=[.2559,.5195,.4395,1],
 bananas:R4[]=[[.0049,.5137,.1201,.998],[.1299,.5137,.2451,.998]],palm:R4[]=[[.2638,.5112,.4274,.999],[.4503,.5112,.6133,.999]],split:R4[]=[[.4424,.0029,.6827,.2397],[.6924,.0029,.9327,.2397]],taro:R4=[.4459,.2563,.6172,.4912],claw:R4=[.6315,.2661,.7384,.5],
 lupins:R4[]=[0,1,2,3].map(i=>[.75+.0625*i,.5085,.8125+.0625*i,.749]),hand:R4=[.75,.8056,1,1]
export type Kind={
 // How near to the middle of the way its root may stand, how tall it is about, and how wide.
 min:number,tall:number,wide:number,over?:true
 // Low things may stand in a great view.
 low?:true,
 // What comes off it as he goes by.
 sheds?:C
 make:(o:Weave,q:Q,fine:0|1|2,l:Land)=>void
}
const stem=(kind:Stem,min_:number,tall:number,wide:number,more:Partial<Kind>={},s=1):Kind=>({min:min_,tall:tall*s,wide,make:(o,q,fine)=>o.stem(kind,fine,floor(q()*9973),s),...more})
const cellOf=(t:Twig,q:Q)=>t.cells[0]+floor(q()*(t.cells[1]-t.cells[0]))
type Extra=(o:Weave,q:Q,p:V3,fine:number,flex:number)=>void
const berries=(c:C,n:number,r:number,wide:number):Extra=>(o,q,p,fine,flex)=>{const m=fine>1?ceil_(n*.7):fine?ceil_(n*.35):2,s=fine>1?1.12:fine?1.5:2.1;for(let i=0;i<m;i++){const a=i*2.4,d=wide*sqrt((i+.4)/m);o.bead([p[0]+d*cos(a),p[1]-.03-.5*d+.02*q(),p[2]+d*sin(a)],r*s*(.8+.4*q()),mul(c,.75+.5*q()),flex,0)}},ceil_=Math.ceil
// The seed of the wild clematis: silver feathers in a ball, the whole hedge grey with it in October.
const beard:Extra=(o,q,p,fine,flex)=>{const m=fine>1?16:fine?7:3;for(let i=0;i<m;i++){const a=q()*6.283,e=q()*1.9-.6,l=.045+.035*q(),w=fine>1?.0035:fine?.009:.022,d:V3=[cos(a)*cos(e),sin(e),sin(a)*cos(e)],t:V3=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],s:V3=[-sin(a)*w,w*.4,cos(a)*w];o.quad([p[0]-s[0]*.3,p[1],p[2]-s[2]*.3],[p[0]+s[0]*.3,p[1],p[2]+s[2]*.3],[t[0]+s[0],t[1]+s[1],t[2]+s[2]],[t[0]-s[0],t[1]-s[1],t[2]-s[2]],mul([.52,.50,.44],.7+.6*q()),1,[flex,flex,flex,flex],1,[d[0]*.5,.7,d[2]*.5])}}
// A thicket of young shoots out of one root: they lean out, and the twigs stand off to all sides.
const thicket=(which:1|2,h:number,wide:number,size:number,min_:number,extra?:Extra,share=.3,more:Partial<Kind>={}):Kind=>({min:min_,tall:h,wide,...more,make:(o,q,fine,l)=>{
 const t=l.twigs[which-1],many=fine>1?9:fine?7:5,per=fine>1?7:fine?4:2,grow=fine>1?1:fine?1.22:1.62
 for(let i=0;i<many;i++){const a=i/many*6.283+.8*(q()-.5),out=wide*(.35+.65*q()),H=h*(.62+.42*q()),b=[.05*cos(a),.05*sin(a)],at=(u:number):V3=>[b[0]+out*u**1.6*cos(a),-.05+H*(u-.16*u*u*u),b[1]+out*u**1.6*sin(a)]
  if(fine)o.limb([0,.35,.7,1].slice(fine>1?0:0).map(at),fine>1?.0085:.011,.003,t.bark,fine>1?4:3,0,.5*H)
  for(let j=0;j<per;j++){const u=.22+.80*(j+.6*q())/per,p=at(min(1,u)),e=j*2.4+i+q(),up=.55+.5*u,Y:V3=[cos(e)*.75+cos(a)*.35,up,sin(e)*.75+sin(a)*.35],s=size*grow*(1.08-.38*u)*(.82+.36*q()),k=.80+.36*q();o.spray(p,Y,s,cellOf(t,q),t.rows,mul(t.tint,k),which,q()*3.14,.22+.75*u*H,.45+.62*u,fine)
   if(extra&&q()<share)extra(o,q,[p[0]+Y[0]*s*.35,p[1]+up*s*.35,p[2]+Y[2]*s*.35],fine,.22+.75*u*H)}}}})
// A young tree at the edge that has grown out over the way for its light, and hangs there in a bow. Nought is its foot, x
// leads over the way. It rises to the height of his hat outside of everything a horse needs, and only then does it lean in.
type Bow={which:1|2,reach:number,high:number,tip:number,size:number,many:number,thick:number,hang?:Extra,share?:number,vines?:'liana'|'wisteria'|'beard',sheds?:C}
const high_=(o:Weave,make:()=>void)=>{const was=[o.p,o.n,o.c,o.u,o.k,o.i].map(a=>a.length);make();for(let i=was[0];i<o.p.length;i+=3){const x=o.p[i],y=o.p[i+1];if(y<(x>.32?3.86:x>.08?2.5:.8)){[o.p,o.n,o.c,o.u,o.k,o.i].forEach((a,j)=>{a.length=was[j]});return false}}return true}
const bow=(b:Bow):Kind=>({min:4.98,tall:b.high+.5,wide:b.reach,over:true,sheds:b.sheds,make:(o,q,fine,l)=>{
 const t=l.twigs[b.which-1],grow=fine>1?1:fine?1.32:2.05,twig:C=t.scar?mul(t.scar,1.25):t.bark,bark=(j:number,i:number)=>t.scar&&((j*5+i*3)%7===0)?t.scar[0]/t.bark[0]:.82+.3*((j*3+i*5)%4)/3
 const lean=.5*(q()-.5),main=(u:number):V3=>[b.reach*(.055*u+.945*(max(0,u-.12)/.88)**2.15),-1.3+(b.high+1.3)*(1-(1-min(1,u/.78))**1.9)-(b.high-b.tip)*max(0,(u-.66)/.34)**2,lean*2.2*u*u+.10*sin(u*7+lean*20)]
 const n=fine>1?13:fine?8:5;o.limb(Array.from({length:n+1},(_,j)=>main(j/n)),b.thick*.84,.010,t.bark,fine>1?8:fine?5:3,0,.16,bark)
 // The tree itself goes on upwards outside of the way, with a crown of its own: this is only the bough that wanted the light.
 {const H=b.high*(1.22+.22*q()),dx=-.35-.45*q(),dz=.5*(q()-.5),f=(u:number):V3=>[dx*u**1.4+.05*sin(u*9),-1.3+(H+1.3)*u,dz*u*u+.06*sin(u*6+2)];o.limb([0,.2,.4,.6,.8,1].map(f),b.thick*1.18,.016,t.bark,fine>1?9:fine?6:4,0,.12,bark)
  const m=Math.round(b.many*.62*(fine>1?1:fine?.52:.24)),R=b.size*1.45;for(let j=0;j<m;j++){const u=.46+.56*(j+.8*q())/m,p=f(min(1,u)),e=j*2.4+.6*q(),w=R*sin(PI*min(1,max(.10,(u-.40)/.66)))**.7*sqrt(q()),s=b.size*grow*(.82+.40*q()),at:V3=[p[0]+w*cos(e)-.12,p[1]+(q()-.6)*.4,p[2]+w*sin(e)],cell=cellOf(t,q),roll=q()*3.14,c=.76+.34*q();high_(o,()=>o.spray(at,[cos(e)*.85,.42-.55*q(),sin(e)*.85],s,cell,t.rows,mul(t.tint,c),b.which,roll,.08+.14*u,.42+.55*w/R+.12*u,fine))
   if(fine>1&&j%5===0)o.limb([p,at],b.thick*.22,.005,twig,3,.06,.12)}}
 // And two or three more stand up out of the same root.
 const poles=fine>1?3:fine?2:0;for(let i=0;i<poles;i++){const a=PI*(.62+.76*(i+.5)/poles)+.3*(q()-.5),H=b.high*(.52+.34*q()),out=.55+.55*q(),f=(u:number):V3=>[.05*cos(a)+out*cos(a)*u**1.5,-1.2+(H+1.2)*(u-.10*u**3)/.9,.10*sin(a)+out*sin(a)*u**1.5];if(fine)o.limb([0,.3,.6,.8,1].map(f),b.thick*(.42+.2*q()),.006,t.bark,fine>1?6:4,0,.3,bark);const m=Math.round(b.many*.16*(fine>1?1:fine?.6:.36));for(let j=0;j<m;j++){const u=.38+.62*(j+.8*q())/m,p=f(min(1,u)),e=j*2.4+i,s=b.size*grow*(.62+.36*q())*(1.15-.35*u),Y:V3=[cos(e)*.8+cos(a)*.3,.25+.6*u*q(),sin(e)*.8+sin(a)*.3],cell=cellOf(t,q),c=.78+.34*q(),roll=q()*3.14;high_(o,()=>o.spray(p,Y,s,cell,t.rows,mul(t.tint,c),b.which,roll,.05+.28*u,.55+.5*u,fine))}}
 // Boughs off it to both sides, each hanging a little, and twigs all along.
 const arms:[(u:number)=>V3,number,number][]=[[main,.40,1]];const k=fine>1?8:fine?7:5
 for(let i=0;i<k;i++){const u0=.42+.50*(i+.5*q())/k,s=i%2?1:-1,L=(1.55-.75*u0)*(.75+.5*q()),p=main(u0),dx=.55+.5*q(),dz=s*(.75+.4*q()),up=.42-.35*u0,f=(u:number):V3=>[p[0]+dx*L*u,max(min(p[1],3.92),p[1]+L*(up*u-.55*u*u*(.4+u0))),p[2]+dz*L*u];if(fine)o.limb([0,.5,1].map(f),b.thick*.30*(1.1-u0*.6),.004,twig,fine>1?5:3,.04,.2);arms.push([f,.12,.5*L])}
 const total=arms.reduce((m,a)=>m+a[2]*(1-a[1]),0),want=b.many*1.3*(fine>1?1:fine?.52:.22)
 for(const [f,from,w] of arms){const m=max(1,Math.round(want*w*(1-from)/total));for(let j=0;j<m;j++){const u=from+(1-from)*(j+.7*q())/m,p=f(min(1,u)).map((v,i)=>v+(i===1?.42*q()-.06:.30*(q()-.5))) as V3,e=f(min(1,u+.06)),z=f(max(0,u-.06)),d=unit([e[0]-z[0],e[1]-z[1],e[2]-z[2]]),a=j*2.4+q(),Y:V3=[d[0]*.7+.55*cos(a),d[1]*.5+.20-.45*q(),d[2]*.7+.55*sin(a)],s=b.size*grow*(.78+.42*q())*(u>.9?1.1:1),c=.82+.34*q();if(p[1]-.6*s<b.tip-.75)Y[1]=max(Y[1],.12)
   // What hangs lower than his hat, or into his way below it, is not there.
   const cell=cellOf(t,q),roll=q()*3.14,open=.72+.34*q();if(!high_(o,()=>o.spray(p,Y,s,cell,t.rows,mul(t.tint,c),b.which,roll,.13+.10*u,open,fine))&&!high_(o,()=>o.spray(p,[Y[0]*.5,.9,Y[2]*.5],s*.8,cell,t.rows,mul(t.tint,c),b.which,roll,.13+.10*u,open,fine)))continue
  if(b.hang&&q()<(b.share??.3))b.hang(o,q,[p[0]+Y[0]*s*.4,p[1]+Y[1]*s*.4-.03,p[2]+Y[2]*s*.4],fine,.2)}}
 if(b.vines)for(let i=0,m=fine?9:5;i<m;i++){const u=.42+.55*(i+q()*.6)/m,p=main(min(1,u)),z=p[2]+(q()-.5)*1.5,x=p[0]+(q()-.5)*.6,top=p[1]-.05,L=min(top-3.82,b.vines==='wisteria'?.55+.45*q():.5+.9*q());if(L<.2)continue
  if(b.vines==='liana'){const pts=Array.from({length:4},(_,j):V3=>[x+.10*sin(j*2+i),top-L*j/3,z+.10*cos(j*2.4+i)]);if(fine)o.limb(pts,.011,.007,[.13,.10,.065],3,.05,.55);for(let j=0;j<(fine>1?5:3);j++){const v=(j+.5)/5,y=top-L*v;o.spray([x,y,z],[cos(j*2.4+i),-.4,sin(j*2.4+i)],.36*grow,cellOf(t,q),t.rows,mul(t.tint,.8+.4*q()),b.which,q()*3,.1+.5*v,.9,fine)}}
  else if(b.vines==='wisteria'){const nn=fine>1?52:fine?18:7,c0:C=[.36,.20,.56],c1:C=[.62,.48,.74];for(let j=0;j<nn;j++){const v=j/nn,a=j*2.4,r=.075*(1-v)**.7+.008,s=(fine>1?.021:fine?.040:.075)*(1.15-.6*v),c:V3=[x+r*cos(a),top-.03-L*v,z+r*sin(a)],sx=-sin(a)*s,sz=cos(a)*s,F=.06+.5*v;o.quad([c[0]-sx,c[1],c[2]-sz],[c[0]+cos(a)*s*.5,c[1]-s*.9,c[2]+sin(a)*s*.5],[c[0]+sx,c[1],c[2]+sz],[c[0]+cos(a)*s*.35,c[1]+s*.8,c[2]+sin(a)*s*.35],mul(mix(c1,c0,min(1,v*1.2)*.8+.2*q()),.75+.45*q()),1,[F,F,F,F],1,[cos(a)*.6,.6,sin(a)*.6])}}
  else for(let j=0,nn=fine>1?7:3;j<nn;j++)beard(o,q,[x+.12*(q()-.5),top-L*j/nn,z+.12*(q()-.5)],fine,.1+.5*j/nn)}
}})
const herbs:Record<string,Kind>={
 // Bracken as high as his knee when he sits: fronds that rise steeply out of one place and bend over at the shoulder.
 bracken:{min:2.55,tall:1.15,wide:.75,make:(o,q,fine)=>{const n=fine>1?10:fine?8:5;for(let i=0;i<n;i++){const a=i/n*6.283+.7*(q()-.5),l=1.05+.55*q(),r=fern[floor(q()*2.35)];o.frond([.05*cos(a),-.05,.05*sin(a)],a,l,l*.45,1.45-.25*q(),.25-.55*q(),r,mul([1.05,1.10,.92],.82+.38*q()),fine>1?6:fine?3:2,.10,herb,1,.35)}}},
 thistle:{min:2.45,tall:1.3,wide:.35,make:(o,q,fine)=>{for(let i=0;i<(fine?3:2);i++){const a=i*2.1+q(),h=1.05+.4*q();for(const e of [0,1.57])o.frond([.12*cos(a),-.04,.12*sin(a)],a+e,h,h*.335,1.52,1.42-.12*q(),thistle,mul([1.05,1.05,.95],.85+.3*q()),fine>1?3:1,.05,herb,.8)}}},
 nettle:{min:2.45,tall:1.05,wide:.4,make:(o,q,fine)=>{const n=fine>1?8:fine?6:4;for(let i=0;i<n;i++){const a=i*2.4+q(),d=.05+.28*sqrt(q()),h=.80+.42*q(),b:V3=[d*cos(a),-.04,d*sin(a)];for(const e of fine>1?[0,1.57]:[q()*3])o.frond(b,a+e,h,h*.225,1.5,1.25-.2*q(),nettle,mul([.95,1.05,.9],.8+.4*q()),fine>1?3:1,.05,herb,.9,.4)}}},
 rush:{min:2.45,tall:1.05,wide:.4,make:(o,q,fine)=>{const n=fine>1?6:fine?4:3;for(let i=0;i<n;i++){const a=i/n*3.14+.4*q(),h=.85+.40*q();o.frond([.10*(q()-.5),-.05,.10*(q()-.5)],a,h,h*.40,1.55,1.35-.3*q(),rush,mul([1,1.05,.95],.85+.35*q()),fine>1?3:1,-.06,herb,.8,.45)}}},
 // The great leaves of the tropics.
 banana:{min:3.0,tall:2.1,wide:1.1,make:(o,q,fine)=>{if(fine)o.limb([[0,-.2,0],[.02,.35,.01],[.03,.75,.02]],.085,.045,[.16,.17,.06],fine>1?8:5,0,.05);const n=fine>1?8:fine?7:5;for(let i=0;i<n;i++){const a=i*2.4+.5*q(),l=1.45+.75*q()-.05*i;o.frond([.03,.55+.05*i,.02],a,l,l*.25,1.42-.10*i*(n>6?.8:1),-.35-.75*q(),bananas[i%2],mul([1.05,1.08,.9],.80+.40*q()),fine>1?8:fine?4:2,.13,herb,.42,.6)}}},
 heliconia:{min:2.7,tall:1.6,wide:.75,make:(o,q,fine)=>{const n=fine>1?9:fine?7:5;for(let i=0;i<n;i++){const a=i*2.4+.5*q(),d=.16*sqrt(q()),l=1.15+.55*q();o.frond([d*cos(a),-.05,d*sin(a)],a,l,l*.21,1.5,.55-.75*q(),bananas[i%2],mul([1,1.08,.9],.8+.4*q()),fine>1?6:fine?3:2,.12,herb,.7,.4)}for(let i=0;i<(fine?3:2);i++){const a=i*2.1+q()*2,l=.62+.2*q(),p:V3=[.22*cos(a),.80+.35*q(),.22*sin(a)];if(fine)o.limb([[.08*cos(a),0,.08*sin(a)],p],.008,.006,[.10,.15,.04],3,0,.6);o.frond(p,a,l,l*.46,.9,-1.5,[claw[0],claw[3],claw[2],claw[1]],pale,fine>1?5:2,.04,herb,.8,.95)}}},
 treefern:{min:2.9,tall:1.5,wide:1.2,make:(o,q,fine)=>{if(fine)o.limb([[0,-.2,0],[.02,.42,0]],.10,.075,[.075,.050,.032],fine>1?8:5);const n=fine>1?13:fine?9:6;for(let i=0;i<n;i++){const a=i*2.4+.4*q(),l=1.15+.55*q();o.frond([.05*cos(a),.36,.05*sin(a)],a,l,l*.37,1.30-.55*(i/n),-.25-.55*q(),palm[i%2],mul([1.05,1.08,.95],.8+.4*q()),fine>1?7:fine?3:2,.10,herb,.6,.6)}}},
 lady:{min:2.45,tall:.85,wide:.6,low:true,make:(o,q,fine)=>{const n=fine>1?12:fine?9:6;for(let i=0;i<n;i++){const a=i*2.4+.4*q(),l=.70+.40*q();o.frond([.03*cos(a),-.03,.03*sin(a)],a,l,l*.37,1.48-.25*q(),-.05-.55*q(),palm[i%2],mul([1.02,1.10,.85],.8+.4*q()),fine>1?6:fine?3:2,.10,herb,1,.4)}}},
 window:{min:2.6,tall:1.1,wide:.7,make:(o,q,fine)=>{const n=fine>1?9:fine?7:5;for(let i=0;i<n;i++){const a=i*2.4+q(),big=q()<.45,h=.50+.60*q(),d=.25+.22*q(),p:V3=[d*cos(a),h,d*sin(a)];if(fine)o.limb([[.04*cos(a),-.05,.04*sin(a)],[d*.55*cos(a),h*.62,d*.55*sin(a)],p],.010,.007,[.075,.125,.035],3,0,.5*h);const l=.40+.20*q();o.frond(p,a,l,l*(big?1.0:.74),.15,-.95-.4*q(),big?split[i%2]:taro,mul([.92,1.02,.88],.78+.4*q()),fine>1?4:2,.12,herb,.7,.7)}}},
 lupin:{min:2.4,tall:.85,wide:.4,low:true,make:(o,q,fine)=>{for(const e of fine?[0,1.57]:[0])o.frond([0,-.05,0],e+q(),.62,.80,1.55,1.35,hand,mul([.95,1.05,.85],.85+.3*q()),fine>1?2:1,-.08,herb,.5,.4);const n=fine>1?8:fine?6:4;for(let i=0;i<n;i++){const a=i*2.4+q(),d=.24*sqrt(q()),h=.68+.30*q();for(const e of fine>1?[0,1.57]:[q()*3])o.frond([d*cos(a),0,d*sin(a)],a+e,h,h*.26,1.5,1.35-.15*q(),lupins[i%4],mul([1.05,1.02,1.05],.85+.4*q()),fine>1?3:1,.03,herb,.9,.6)}}}
}
// What people hang across a way. Nought is the middle of the way; the masts stand outside of the four and a half metres.
const cloths:readonly C[]=[[.52,.030,.025],[.70,.68,.62],[.035,.075,.24],[.68,.45,.035],[.70,.68,.62]]
const span=(x:number,h:number,sag:number)=>h-sag*(1-(x/5.25)**2)
const lines:Record<string,Kind>={
 bunting:{min:0,tall:6.4,wide:5.4,over:true,make:(o,q,fine)=>{const wood:C=[.36,.33,.28];for(const e of [-1,1]){o.limb([[e*5.3,-1.6,0],[e*5.28,2.5,.02],[e*5.24,6.5,0]],.075,.045,wood,fine>1?9:fine?6:4);if(fine){o.bead([e*5.24,6.58,0],.085,[.60,.45,.12],0,2);for(const f of [-1,1])o.limb([[e*5.26,5.2,0],[e*6.6,-.6,f*1.1]],.009,.009,[.40,.33,.22],3)}}
  const z=(x:number)=>.05*sin(x*1.3);for(const [h,sag,flip] of [[6.1,1.05,0],[5.45,.95,1]] as const){if(!fine&&flip)continue;const n=fine>1?22:10;o.limb(Array.from({length:n+1},(_,j):V3=>{const x=(j/n*2-1)*5.24;return [x,span(x,h,sag),z(x)]}),.010,.010,[.42,.35,.23],3,.08,.08);const m=fine?15:9;for(let j=0;j<m;j++){const x=((j+.5)/m*2-1)*4.95,w=(fine?.25:.42),y=span(x,h,sag)-.02,c=mul(cloths[(j+flip*2)%5],.8+.3*q()),l=.50+.05*q(),t=.05*(q()-.5);const up=(a:number):V3=>[x+a,span(x+a,h,sag)-.02,z(x+a)],mid=(a:number):V3=>[x+a*.55,y-l*.5,z(x)+t];
     o.quad(up(-w),up(0),mid(0),mid(-w),c,1,[.08,.08,.42,.42]);o.quad(up(0),up(w),mid(w),mid(0),c,1,[.08,.08,.42,.42]);o.quad(mid(-w),mid(0),[x,y-l,z(x)+t*2],[x-.004,y-l,z(x)+t*2],c,1,[.42,.42,1.0,1.0]);o.quad(mid(0),mid(w),[x+.004,y-l,z(x)+t*2],[x,y-l,z(x)+t*2],c,1,[.42,.42,1.0,1.0])}}}},
 lanterns:{min:0,tall:5.6,wide:5.4,over:true,make:(o,q,fine)=>{const cane:C=[.40,.34,.16];for(const e of [-1,1]){const p=Array.from({length:fine>1?9:4},(_,j,a=fine>1?8:3):V3=>[e*(5.3-.25*(j/a)**2),-1.6+7.7*j/a,.05*sin(j)]);o.limb(p,.052,.034,cane,fine>1?8:4,0,.02,(j)=>j%2?.86:1.08);if(fine)for(let i=0;i<9;i++)o.frond([e*5.06,5.9-.10*i,0],i*2.4+q(),.40+.2*q(),.045,.6,-.9,[.31,.55,.36,.95],[.9,1.05,.7],2,.0,plain,.4,.9)}
  const n=fine>1?18:8,h=5.75,sag=.80;o.limb(Array.from({length:n+1},(_,j):V3=>{const x=(j/n*2-1)*5.1;return [x,span(x,h,sag),0]}),.008,.008,[.05,.04,.035],3,.06,.06);
  for(let j=0;j<7;j++){const x=(j-3)*1.42,y=span(x,h,sag)-.10,R=.155+.02*q(),H=.40+.05*q(),c=([[.62,.055,.030],[.80,.68,.48],[.80,.68,.48]] as C[])[(j*2+1)%3],s=fine>1?12:fine?7:5,v=fine>1?8:4;let was:number[]=[];if(fine)o.limb([[x,y+.10,0],[x,y,0]],.004,.004,[.05,.04,.035],3,.06,.10)
   for(let k=0;k<=v;k++){const u=k/v,r=R*(.50+.50*sin(PI*(.08+.84*u))**.75)*(k%2&&fine>1?.965:1),row:number[]=[];for(let i=0;i<=s;i++){const a=i/s*6.2832;row.push(o.at([x+r*cos(a),y-H*u,r*sin(a)],[cos(a)*.9,.25-.4*u,sin(a)*.9],mul(c,(k%2&&fine>1?.80:1)*(1.05-.12*u)),[0,0],plain,.9,.10+.10*u,1))}if(k)for(let i=0;i<s;i++){o.tri(was[i],was[i+1],row[i]);o.tri(was[i+1],row[i+1],row[i])}was=row}
   for(const [u,r] of [[-.02,.62],[1.0,.60]] as const)o.limb([[x,y-H*u-.018,0],[x,y-H*u+.018,0]],R*r,R*r,[.030,.026,.024],fine>1?10:5,.1+.1*max(0,u),.1+.1*max(0,u));if(fine)o.quad([x-.014,y-H-.02,0],[x+.014,y-H-.02,0],[x+.02,y-H-.20,.01],[x-.02,y-H-.20,.01],[.55,.06,.03],1,[.2,.2,.42,.42])}}},
 // Norfolk: a drift net hung up to dry over the strand, with its corks and its glass and orange floats.
 floats:{min:0,tall:5.9,wide:5.4,over:true,make:(o,q,fine)=>{const h=5.75,sag=1.05,tar:C=[.105,.085,.062],n=fine>1?24:10,z=(x:number)=>.06*sin(x*1.1);for(const e of [-1,1]){o.limb([[e*5.36,-1.8,0],[e*5.30,1.2,.06],[e*5.33,3.6,-.04],[e*5.24,6.0,.02]],.105,.070,[.23,.205,.17],fine>1?9:5,0,0,(j,i)=>.78+.4*((j*5+i*3)%4)/3);if(fine)for(const y of [5.62,5.70,5.78])o.limb([[e*5.33,y,.09],[e*5.17,y+.02,.02],[e*5.31,y+.01,-.09]],.016,.016,[.42,.35,.23],4)}
  o.limb(Array.from({length:n+1},(_,j):V3=>{const x=(j/n*2-1)*5.2;return [x,span(x,h,sag),z(x)]}),.016,.016,[.42,.35,.23],fine>1?5:3,.06,.06);
  if(fine){const m=fine>1?44:22,w=fine>1?.0045:.010,at=(j:number,k:number):V3=>{const x=(Math.min(m,Math.max(0,j))/m*2-1)*4.9,d=k*(.24+.05*sin(x*2.3+1));return [x,span(x,h,sag)-.02-d,z(x)+.05*k*sin(x*3.1)]};for(let k=0;k<3;k++)for(let j=k%2;j<m;j+=2)for(const e of [-1,1]){const a=at(j,k),b=at(j+e,k+1);if(b[0]===a[0])continue;o.quad([a[0]-w,a[1],a[2]],[a[0]+w,a[1],a[2]],[b[0]+w,b[1],b[2]],[b[0]-w,b[1],b[2]],tar,.2,[.06+.10*k,.06+.10*k,.16+.10*k,.16+.10*k],1)}}
  const inks:readonly C[]=[[.74,.17,.018],[.46,.33,.19],[.46,.33,.19],[.05,.20,.15],[.46,.33,.19],[.70,.67,.60],[.46,.33,.19]];for(let j=0,m=fine?23:13;j<m;j++){const x=((j+.5)/m*2-1)*4.8,cork=j%7===1||j%7===2||j%7===4||j%7===6,r=cork?.062:.115+.02*q(),y=span(x,h,sag)-(cork?0:r+.03),s=fine>1?9:fine?6:4,v=fine>1?6:3;let was:number[]=[];for(let k=0;k<=v;k++){const u=k/v,e=PI*u,R=r*sin(e),row:number[]=[];for(let i=0;i<=s;i++){const a=i/s*6.2832;row.push(o.at([x+R*cos(a)*(cork?1.25:1),y+r*cos(e),z(x)+R*sin(a)],[sin(e)*cos(a),cos(e),sin(e)*sin(a)],mul(inks[j%7],(cork?.8+.3*q():1)*(cork||k!==v/2?1:.86)),[0,0],plain,j%7===3?.8:.06,.09,1))}if(k)for(let i=0;i<s;i++){o.tri(was[i+1],was[i],row[i]);o.tri(was[i+1],row[i],row[i+1])}was=row}}}},
 // Burghley dresses its avenue for the trials: a rope of beech leaves between two hazel poles, with apples in it and a bow at each end.
 garland:{min:0,tall:5.9,wide:5.4,over:true,sheds:[.50,.24,.05],make:(o,q,fine,l)=>{const t=l.twigs[0],n=fine>1?170:fine?72:24,h=6.0,sag=1.35,at=(x:number)=>span(x,h,sag)-.10*Math.abs(sin(x*1.35));for(const e of [-1,1]){o.limb([[e*5.35,-1.6,0],[e*5.30,2.2,.03],[e*5.25,6.25,0]],.075,.055,[.60,.58,.52],fine>1?10:5);o.bead([e*5.25,6.36,0],.11,[.64,.46,.09],0,2);if(fine)for(let j=0;j<(fine>1?20:9);j++){const y=5.95-j*(fine>1?.095:.2),a=j*2.4;o.spray([e*5.25+.05*cos(a),y,.05*sin(a)],[cos(a)*.7,-.35,sin(a)*.7],.30*(fine>1?1:1.4),cellOf(t,q),t.rows,mul(t.tint,.85+.35*q()),1,q()*3,.10,.9,fine)}}
  if(fine)o.limb(Array.from({length:17},(_,j):V3=>{const x=(j/16*2-1)*5.2;return [x,at(x),0]}),.045,.045,[.11,.085,.035],4,.10,.10);
  for(let j=0;j<n;j++){const x=((j+.5*q())/n*2-1)*5.18,a=j*2.4,Y:V3=[(j%2?.62:-.62)*(.6+.6*q()),.80*sin(a),.80*cos(a)];o.spray([x,at(x),0],Y,(fine>1?.31:fine?.46:.86)*(.8+.4*q()),cellOf(t,q),t.rows,mul(t.tint,.80+.40*q()),1,q()*3.14,.12,.72+.33*q(),fine)}
  for(let j=0,m=fine?15:0;j<m;j++){const x=((j+.5)/m*2-1)*4.8,a=q()*6.283;o.bead([x,at(x)-.05,.12*sin(a)],.040,q()<.65?[.46,.040,.022]:[.40,.34,.05],.12,fine>1?2:1)}
  if(fine)for(const e of [-1,1])for(const [dx,L] of [[-.12,1.5],[.12,1.7]] as const)o.quad([e*5.12-.06,5.95,.08],[e*5.12+.06,5.95,.08],[e*5.12+dx+.08,5.95-L,.14],[e*5.12+dx-.08,5.95-L,.14],[.44,.030,.028],1,[.02,.02,.7,.7])}},
 // A wire over the farm road with the vine that has run along it, its grapes already blue.
 vine:{min:0,tall:5.2,wide:5.4,over:true,make:(o,q,fine,l)=>{const t=l.twigs[1],n=fine>1?70:fine?32:14,h=5.0,sag=.42;for(const e of [-1,1]){o.limb([[e*5.3,-1.6,0],[e*5.28,2,.04],[e*5.22,5.15,0]],.085,.070,[.22,.17,.12],fine>1?8:4,0,0,(j,i)=>.8+.35*((j*5+i*3)%4)/3);if(fine)o.limb([[e*5.12,-.3,.12],[e*5.42,1.2,-.08],[e*5.10,2.6,.10],[e*5.36,3.9,-.07],[e*5.1,5.0,.02]],.030,.018,[.13,.095,.065],5)}
  o.limb(Array.from({length:9},(_,j):V3=>{const x=(j/8*2-1)*5.2;return [x,span(x,h,sag),.05*sin(j*2)]}),.016,.012,[.14,.10,.07],4,.03,.03);
  for(let j=0;j<n;j++){const x=((j+.6*q())/n*2-1)*5.2,y=span(x,h,sag),a=j*2.4,Y:V3=[.6*cos(a),-.55+.75*q(),.8*sin(a)];o.spray([x,y+.02,.04*sin(j)],Y,(fine>1?.42:fine?.62:1.0)*(.8+.45*q()),cellOf(t,q),t.rows,mul(t.tint,.80+.40*q()),2,q()*3.14,.18,.75+.3*q(),fine)}
  for(let j=0,m=fine?10:5;j<m;j++){const x=((j+.2+.6*q())/m*2-1)*4.8,y=span(x,h,sag)-.14,b=fine>1?22:fine?8:3;for(let i=0;i<b;i++){const v=i/b,a=i*2.4,r=.062*(1-v)**.6;o.bead([x+r*cos(a),y-.24*v,r*sin(a)],(fine>1?.0165:fine?.028:.052)*(.9+.2*q()),mix([.045,.030,.085],[.12,.14,.05],q()*.35),.10+.15*v,fine>1?1:0)}}}}
}
const rowan=berries([.58,.045,.012],15,.0088,.055),thorn=berries([.80,.24,.010],16,.0075,.10),spindle=berries([.62,.10,.17],6,.0105,.06),hips=berries([.50,.035,.015],4,.011,.05)
export const kinds:Record<string,Kind>={...herbs,...lines,
 fireweed:stem('fireweed',2.4,1.3,.45,{sheds:[.50,.20,.40]}),parsnip:stem('parsnip',2.5,1.55,.45),beargrass:stem('beargrass',2.4,1.3,.4),foxglove:stem('foxglove',2.4,1.2,.3),heath:stem('heath',2.45,.62,.55,{low:true},1.75),reeds:stem('phragmites',2.75,1.9,.5,{sheds:[.60,.52,.42]},.82),marram:stem('marram',2.5,1.05,.4,{low:true}),limonium:stem('limonium',2.3,.62,.5,{low:true},1.25),
 goldenrod:stem('goldenrod',2.45,1.2,.4,{sheds:[.66,.50,.14]}),ironweed:stem('ironweed',2.45,1.5,.35),seedgrass:stem('seedgrass',2.35,1.05,.4,{low:true,sheds:[.42,.34,.24]},1.08),barley:stem('barley',2.35,.98,.42,{low:true,sheds:[.58,.46,.22]},1.06),poppy:stem('poppy',2.35,.80,.35,{low:true,sheds:[.62,.05,.02]},1.12),sasa:stem('sasa',2.4,1.0,.5,{low:true}),broom:stem('broom',2.6,1.3,.6,{sheds:[.80,.56,.05]}),
 // Thickets of the twigs of the land.
 willow:thicket(2,1.55,.75,.46,2.75),aspen:thicket(1,1.7,.55,.62,2.75),buckthorn:thicket(1,1.45,.75,.50,2.75,thorn,.75),spindle:thicket(2,1.6,.75,.48,2.75,spindle,.55,{sheds:[.50,.22,.05]}),clematis:thicket(2,1.5,.8,.46,2.75,beard,1,{sheds:[.62,.60,.54]}),beech:thicket(1,1.55,.65,.52,2.75,undefined,0,{sheds:[.55,.26,.05]}),azalea:thicket(2,1.25,.75,.52,2.6,undefined,0,{sheds:[.80,.24,.38]}),
 oleaster:thicket(1,1.5,.7,.48,2.75),rowanling:thicket(2,1.5,.6,.48,2.75,rowan,.5),birchling:thicket(1,1.6,.55,.58,2.75),rose:thicket(2,1.35,.8,.48,2.7,hips,.12,{sheds:[.80,.58,.62]}),glory:thicket(2,1.6,.8,.54,2.75,undefined,0,{sheds:[.44,.10,.46]}),
 // Boughs over him.
 aspenbow:bow({which:1,reach:6.6,high:5.0,tip:4.1,size:.70,many:180,thick:.085}),birchbow:bow({which:1,reach:6.4,high:5.0,tip:4.0,size:.62,many:190,thick:.080}),rowanbow:bow({which:2,reach:5.9,high:4.9,tip:4.0,size:.66,many:130,thick:.080,hang:rowan,share:.34}),beechbow:bow({which:1,reach:6.7,high:5.1,tip:4.0,size:.70,many:150,thick:.090,sheds:[.55,.26,.05]}),beardbow:bow({which:1,reach:6.2,high:5.0,tip:4.1,size:.68,many:110,thick:.085,vines:'beard',sheds:[.62,.60,.54]}),
 cherrybow:bow({which:1,reach:6.8,high:4.9,tip:3.95,size:.62,many:190,thick:.10,sheds:[.86,.66,.72]}),wisteriabow:bow({which:1,reach:6.2,high:5.2,tip:4.5,size:.56,many:90,thick:.09,vines:'wisteria',sheds:[.56,.42,.70]}),olivebow:bow({which:1,reach:6.1,high:5.0,tip:4.1,size:.66,many:150,thick:.11}),sycamorebow:bow({which:1,reach:7.0,high:5.2,tip:4.1,size:.88,many:125,thick:.105}),
 fig:bow({which:1,reach:6.9,high:5.3,tip:4.3,size:.92,many:115,thick:.115,vines:'liana'}),glorybow:bow({which:2,reach:6.2,high:4.9,tip:4.0,size:.80,many:115,thick:.085,sheds:[.44,.10,.46]}),pinebow:bow({which:2,reach:6.6,high:4.9,tip:4.1,size:.78,many:95,thick:.11})
}
export function shape(name:string,land:string,fine:0|1|2,no:number){const o=new Weave();kinds[name].make(o,rand(no*733+name.length*97+name.charCodeAt(1)*13+5),fine,lands[land]);return o.geometry()}
