// Places to ride towards in Kentucky and in the Flathead Valley.
import {L,roof,walls,wall,pane,door,chimney,steps,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {round_,disc,sweep,soft} from './wings'
import {tau,lime,pale,oak,fresh,grey,white,iron,dark,straw,gold,moss,turned,tone,put,limb,log,fern,blades,panel,oldWall,stone,wheel,cask,hull,type Build,type Own,type Place,type Lay} from './place-kit'

const {sin,cos,PI,abs,hypot,max,min,round}=Math
const tar:C=[.034,.032,.030],tin:C=[.15,.155,.155],rust:C=[.25,.095,.045],blue:C=[.034,.075,.23],red:C=[.42,.030,.022],cream:C=[.68,.64,.53],lodge:C=[.27,.185,.115],greyed:C=[.31,.275,.225],leafy:C=[.060,.115,.028],rock:C=[.30,.285,.25]

// The black barn in which burley hangs from August until the winter, and the square of a quilt that somebody's grandmother pieced.
const tobaccoBarn:Build=({k,low,q,at})=>{
 const w=11.6,d=21,h=5.6,z=d/2,pitch=39,y0=min(at(-w/2,-z),at(w/2,-z),0)-1;walls(k,w,d,y0,.45,L.rubble,lime);walls(k,w,d,.45,h,L.siding,tar,[1,2,3])
 // The front stays open in the middle, two leaves folded back against it.
 for(const e of [-1,1]){panel(k,[e*2.15,.45,z],[e*w/2,.45,z],[e*w/2,h,z],[e*2.15,h,z],L.siding,tar);k.box(e*3.75,2.45,z+.14,3.05,4.0,.11,L.siding,tone(tar,1.15));for(const y of [.62,2.42,4.28])k.box(e*3.75,y,z+.22,3.0,.17,.06,L.boards,tone(grey,.55));k.beam([e*2.35,.68,z+.22],[e*5.15,4.22,z+.22],.15,L.boards,tone(grey,.55),.05)}
 panel(k,[-2.15,4.45,z],[2.15,4.45,z],[2.15,h,z],[-2.15,h,z],L.siding,tar);k.box(0,2.2,z-2.6,4.3,4.6,.1,L.plain,[.008,.007,.006]);for(const e of [-1,1])k.box(e*2.15,2.3,z-1.3,.1,4.4,2.6,L.siding,tone(tar,.5))
 // Sticks of leaf hanging in the dusk of the door.
 for(let j=0;j<(low?6:17);j++)for(let i=0;i<(low?2:3);i++){const x=-1.9+3.8*(j+.5)/(low?6:17),y=4.25-.15*i,l=1.15+.35*q(),zz=z-.5-.75*i,c:C=([[.43,.225,.055],[.34,.155,.042],[.50,.31,.085]] as C[])[(i+j)%3];for(const a of [0,1.3]){const b=.13+.05*q(),X=b*cos(a+j),Z=b*sin(a+j);k.tri([x-X,y,zz-Z],[x+X,y,zz+Z],[x+.05*(q()-.5),y-l,zz],L.thatch,c,[0,0],[.2,0],[.1,l],.75+.5*q())}}
 const top=roof(k,{w,d,y:h,pitch,eave:.55,gable:.55,thick:.12,l:L.shingle,t:tin,edge:tone(tar,1.2)}),r=pitch*PI/180
 for(const s of [-1,1]){const g=(s*d/2);k.tri([-w/2,h,g],[w/2,h,g],[0,h+w/2*Math.tan(r),g],L.siding,tar,[-w/2,h],[w/2,h],[0,h+4.7]);
  // Rust runs down from the nails of the tin.
  if(!low)for(let i=0;i<26;i++){const u=q(),zz=-z+d*q(),l=.6+1.6*q(),a=.15+.65*u,X=(v:number)=>s*(w/2+.55)*(1-v),Y=(v:number)=>h-.55*Math.tan(r)+.165+v*((w/2+.55)*Math.tan(r)),v1=min(.97,a+l/8);k.face([X(a),Y(a),zz-.14],[X(a),Y(a),zz+.16+.3*q()],[X(v1),Y(v1),zz+.1],[X(v1),Y(v1),zz-.08],L.shingle,mix(tin,rust,.45+.5*q()))}}
 // Vents down both sides, each a board on hinges, set ajar to let the air at the leaf.
 for(const e of [-1,1])for(let i=0;i<(low?6:12);i++){const zz=-z+1.4+(d-2.8)*i/(low?5:11),a=e*(.30+.5*noise(i*2.3,e+4));k.box(e*(w/2+.012),2.7,zz,.04,3.9,.36,L.plain,[.009,.008,.008]);k.box(e*(w/2+.17),2.7,zz+.20,.05,3.95,.40,L.siding,tone(tar,1.3),a)}
 for(const zz of [-z*.62,-z*.2,z*.22,z*.62]){const y=top-.12;k.box(0,y+.36,zz,.95,.72,1.5,L.siding,tar);for(const e of [-1,1]){k.box(e*.49,y+.38,zz,.03,.42,1.3,L.slats,[.02,.02,.02]);k.face([e*.75,y+.70,zz-.95],[e*.75,y+.70,zz+.95],[0,y+1.12,zz+.95],[0,y+1.12,zz-.95],L.shingle,tin)}}
 // The square: a star of eight points in four colours on a white board.
 const Q=2.9,cy=h+1.72,u=Q/4,zf=z+.10,p=(a:number,b:number,o=0):P=>[(a-2)*u,cy+(b-2)*u,zf+.06+o],half=(a:number,b:number,s:number,c:C,f:C)=>{const A=p(a,b),B=p(a+1,b),D=p(a+1,b+1),E=p(a,b+1);if(s){k.tri(A,B,D,L.boards,c,[0,0],[u,0],[u,u]);k.tri(A,D,E,L.boards,f,[0,0],[u,u],[0,u])}else{k.tri(A,B,E,L.boards,c,[0,0],[u,0],[0,u]);k.tri(B,D,E,L.boards,f,[u,0],[u,u],[0,u])}}
 k.box(0,cy,zf,Q+.36,Q+.36,.09,L.boards,cream);const g:C=[.62,.38,.055];for(const [a,b,s,c,f] of [[0,0,0,blue,cream],[3,0,1,blue,cream],[3,3,0,cream,blue],[0,3,1,cream,blue],[1,0,1,red,cream],[2,0,0,red,cream],[1,3,0,cream,red],[2,3,1,cream,red],[0,1,1,cream,red],[0,2,0,red,cream],[3,1,0,cream,red],[3,2,1,red,cream],[1,1,0,g,blue],[2,1,1,g,blue],[2,2,0,blue,g],[1,2,1,blue,g]] as const)half(a,b,s,c,f)
 for(let i=0;i<(low?0:34);i++){const e=i%4,s=q();blades(k,e<2?(e?-1:1)*(w/2+.12+.3*q()):-w/2+w*s,at(e<2?(e?-1:1)*w/2:-w/2+w*s,e<2?-z+d*s:z)-.05,e<2?-z+d*s:z+.25+.2*q(),.55,[.10,.14,.03],q,6)}
 // A flat wagon with the sticks for the next load.
 const X=-8.6,Zz=z-1.5,g0=at(X,Zz);k.box(X,g0+.98,Zz,2.0,.10,4.6,L.boards,greyed);for(const a of [-1,1])for(const b of [-1.5,1.5])wheel(k,X+a*1.05,g0+.46,Zz+b,.46,rust,{cross:true,low,spokes:8});for(let i=0;i<(low?5:22);i++)k.beam([X-.8+1.6*q(),g0+1.08+.22*q(),Zz-2],[X-.8+1.6*q(),g0+1.08+.22*q(),Zz+1.9],.05,L.boards,fresh)
}
// Where the stallions live. Limestone up to the sill, cream boards, dark green trim, three cupolas, and an aisle that is
// open from end to end, so that the light of the far door stands in the near one. Pin oaks and white boards line the drive.
const deep:C=[.020,.056,.038],seam:C=[.040,.078,.060],ivory:C=[.60,.575,.50],ashlar:C=[.42,.395,.335]
const stallionBarn:Build=({k,low,q,at})=>{
 const w=13.2,d=33,h=4.5,z=d/2,a=2.15,pitch=36,tan=Math.tan(pitch*PI/180),y0=min(...[-1,1].flatMap(e=>[-z,0,z].map(b=>at(e*w/2,b))),0)-1.2,sill=1.15
 walls(k,w,d,y0,sill,L.rubble,ashlar,[1,3]);walls(k,w,d,sill,h,L.siding,ivory,[1,3]);for(const e of [-1,1])k.box(e*w/2,sill+.03,0,.16,.11,d+.16,L.stucco,lime)
 for(const e of [-1,1]){
  // Both fronts: a high door under a gable with a loft hatch.
  const f=(x:number,y:number,o=0):P=>[x*e,y,e*(z+o)];for(const s of [-1,1]){const [x0,x1]=s<0?[-w/2,-a]:[a,w/2];panel(k,f(x0,y0),f(x1,y0),f(x1,sill),f(x0,sill),L.rubble,ashlar);panel(k,f(x0,sill),f(x1,sill),f(x1,h),f(x0,h),L.siding,ivory);k.box(e*(x0+x1)/2,sill+.03,e*z,x1-x0,.11,.16,L.stucco,lime)
   k.box(e*s*(a+1.18),2.0,e*(z+.13),2.15,3.75,.10,L.siding,deep);for(const y of [.32,1.98,3.70])k.box(e*s*(a+1.18),y,e*(z+.20),2.1,.15,.05,L.plain,ivory);for(const [u,v] of [[.32,1.98],[1.98,3.70]])k.beam([e*s*(a+.2),u,e*(z+.20)],[e*s*(a+2.16),v,e*(z+.20)],.11,L.plain,ivory)
   k.box(e*s*(a+.09),2.0,e*z,.22,4.1,.34,L.plain,deep);pane(k,w,d,e>0?0:2,s*4.95,2.35,1.15,1.45,{frame:deep,bars:[2,3],sill:lime});k.box(s*(w/2+.01),(sill+h)/2,e*(z+.01),.24,h-sill,.24,L.plain,deep)}
  panel(k,f(-a,3.95),f(a,3.95),f(a,h),f(-a,h),L.siding,ivory);k.box(0,3.98,e*z,2*a+.5,.24,.36,L.plain,deep)
  k.tri(f(-w/2,h),f(w/2,h),f(0,h+w/2*tan),L.siding,ivory,[-w/2,h],[w/2,h],[0,h+w/2*tan]);k.box(0,h+.02,e*(z+.04),w,.2,.1,L.plain,deep);k.box(0,h+1.75,e*(z+.05),1.5,1.7,.10,L.siding,deep);for(const s of [-1,1])k.beam([-.72,h+1.75-.8*s,e*(z+.13)],[.72,h+1.75+.8*s,e*(z+.13)],.10,L.plain,ivory);k.box(0,h+2.68,e*(z+.05),1.8,.13,.16,L.plain,deep)
  k.beam([0,h+w/2*tan-.55,e*z],[0,h+w/2*tan-.55,e*(z+1.7)],.2,L.boards,deep)
 }
 // The aisle: brick floor, dark stalls, a ceiling that holds the shade.
 k.face([-a,.03,z],[a,.03,z],[a,.03,-z],[-a,.03,-z],L.cut,[.16,.095,.07],.55);for(const s of [-1,1]){k.face([s*a,.0,-s*z],[s*a,.0,s*z],[s*a,3.95,s*z],[s*a,3.95,-s*z],L.boards,[.11,.065,.035],.45);for(let i=0;i<(low?0:7);i++){const zz=-z+2.4+i*4.6;k.box(s*(a-.03),1.7,zz,.06,2.0,1.3,L.slats,deep)}}k.face([-a,3.95,-z],[a,3.95,-z],[a,3.95,z],[-a,3.95,z],L.boards,[.10,.07,.045],.35)
 const top=roof(k,{w,d,y:h,pitch,eave:.85,gable:.9,thick:.14,l:L.shingle,t:seam,edge:ivory})
 // Every stall has its own half door on the yard, some of them open, and a shade over it.
 const n=low?5:8;for(const s of [1,3])for(let i=0;i<n;i++){const u=(i+.5-n/2)*(d-2.4)/n,p=(o:number,y:number,x=0)=>wall(w,d,s,u+x,y,o);k.box(...p(.05,.92),1.3,1.5,.09,L.siding,deep,s*PI/2);k.box(...p(.03,2.28),1.24,1.16,.05,L.plain,[.010,.009,.008],s*PI/2);if(!low){k.box(...p(.07,2.28,1.22),1.16,1.2,.06,L.siding,deep,s*PI/2);k.beam(p(.10,.28,-.55),p(.10,1.55,.55),.08,L.plain,ivory);k.beam(p(.10,1.55,-.55),p(.10,.28,.55),.08,L.plain,ivory)}k.box(...p(.09,3.0),1.75,.13,.18,L.plain,ivory,s*PI/2)}
 // Cupolas: white louvres, a roof like a bell, a gilded ball and vane.
 for(const [i,c] of [-.34,0,.34].entries()){const y=top-.45,zz=c*d,b=i===1?1.25:1,W=1.7*b;k.box(0,y+.55*b,zz,W,1.5*b,W,L.siding,ivory);for(const s of [0,1,2,3]){const p=wall(W,W,s,0,y+.72*b,.02);k.box(p[0],p[1],p[2]+zz,W*.62,.82*b,.06,L.slats,deep,s*PI/2)}k.box(0,y+1.34*b,zz,W+.34,.13,W+.34,L.plain,ivory)
  const R_=(u:number)=>(W/2+.2)*(1-u)**1.55+.03,hh=1.55*b;for(let j=0;j<(low?2:5);j++){const m=low?2:5,u=j/m,v=(j+1)/m;for(const [A,B,D,E] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])k.face([A*R_(u),y+1.4*b+hh*u,zz+B*R_(u)],[D*R_(u),y+1.4*b+hh*u,zz+E*R_(u)],[D*R_(v),y+1.4*b+hh*v,zz+E*R_(v)],[A*R_(v),y+1.4*b+hh*v,zz+B*R_(v)],L.shingle,seam)}
  const g=y+1.4*b+hh;k.box(0,g+.35,zz,.05,.8,.05,L.plain,[.40,.30,.11]);k.box(0,g+.18,zz,.17,.17,.17,L.plain,gold,.8);k.box(.05,g+.62,zz,.95*b,.10,.03,L.plain,[.40,.30,.11]);k.box(-.42*b,g+.62,zz,.22,.30,.03,L.plain,[.40,.30,.11])}
 // The drive, in white boards that follow the ground.
 for(const e of [-1,1]){let last:P|undefined;const m=low?5:10;for(let i=0;i<=m;i++){const zz=z+5+i*(20/m),x=e*(4.7+3.4*(1-i/m)**3),g=at(x,zz),p:P=[x,g,zz];k.box(x,g+.55,zz,.13,1.75,.13,L.boards,ivory);if(last)for(const y of low?[.45,1.15]:[.32,.64,.96,1.27])k.beam([last[0],last[1]+y,last[2]],[x,g+y,zz],low?.2:.145,L.boards,ivory,.03);last=p}}
 for(let i=0;i<(low?0:16);i++){const e=i%2?1:-1,x=e*(w/2+.45),zz=-z+1.2+(d-2.4)*(i>>1)/7;k.tuft(x,at(x,zz)+.22,zz,.42,i%3?[.070,.125,.034]:[.56,.50,.40],i*2.3,.85)}
}
const mix=(a:C,b:C,u:number):C=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
// The house at the end of the avenue. Six columns of the Ionic order carry its front.
const columnHouse:Build=({k,low,at})=>{
 const w=21,d=12.5,h=8.4,f=1.15,z=d/2,t:C=[.60,.585,.53],trim:C=[.70,.685,.63],shut:C=[.020,.050,.038],slate:C=[.080,.085,.092],y0=min(at(-w/2,z+5),at(w/2,z+5),at(-w/2,-z),at(w/2,-z),0)-1
 walls(k,w,d,y0,f,L.rubble,lime);walls(k,w,d,f,h,L.siding,t);roof(k,{w,d,y:h+.35,pitch:24,eave:.55,gable:.4,thick:.16,l:L.shingle,t:slate,edge:trim,turned:true,ends:{l:L.siding,t}});for(const s of [0,1,2,3]){const e=s%2?d:w,p=wall(w,d,s,0,h+.02,.12);k.box(...p,e+.5,.66,.26,L.plain,trim,s*PI/2)}
 // The portico: steps as wide as the columns, a deep floor, the entablature and its pediment.
 const pw=13.4,pd=4.0,zf=z+pd,n=low?9:16;k.box(0,(f+y0)/2,z+pd/2,pw,f-y0,pd,L.stucco,pale);for(let i=0;i<5;i++)k.box(0,f-.115-.23*i-.5,zf+.2+.36*i,pw-1.6,1.0,.42,L.stucco,pale)
 for(let i=0;i<6;i++){const x=-pw/2+.72+(pw-1.44)*i/5,r=.46,H=h-f-.35;k.box(x,f+.12,zf-.66,1.22,.24,1.22,L.stucco,trim);turned(k,x,zf-.66,[[r*1.28,f+.24],[r*1.28,f+.36],[r*1.05,f+.50],[r,f+.75],[r*.98,f+H*.34],[r*.84,f+H*.94],[r*.98,f+H*.955]],n,L.stucco,trim,.5);for(const e of [-1,1])round_(k,x+e*.40,f+H-.12,zf-.66,.20,.20,.42,L.stucco,trim,low?6:10,low?4:7);k.box(x,f+H+.10,zf-.66,1.12,.16,1.12,L.stucco,trim)}
 const e0=h-.10;k.box(0,e0+.26,z+pd/2+.12,pw+.2,.56,pd+.1,L.stucco,trim);k.box(0,e0+.62,z+pd/2+.2,pw+.75,.18,pd+.4,L.stucco,trim);for(let i=0;i<(low?0:30);i++)k.box(-pw/2+pw*(i+.5)/30,e0+.48,zf+.26,.20,.14,.16,L.stucco,trim)
 {const a=pw/2+.36,r=2.55,y=e0+.72,g=zf+.10;k.tri([-a+.5,y,g],[a-.5,y,g],[0,y+r-.22,g],L.siding,t,[0,0],[pw,0],[pw/2,r]);for(const e of [-1,1]){k.beam([e*a,y+.02,g+.12],[0,y+r+.04,g+.12],.34,L.stucco,trim,.26);k.face([e*(a+.2),y-.02,g+.4],[e*(a+.2),y-.02,-1],[0,y+r+.16,-1],[0,y+r+.16,g+.4],L.shingle,slate)}disc(k,0,y+.92,g+.06,.52,low?8:18,L.plain,trim);disc(k,0,y+.92,g+.09,.38,low?8:18,L.plain,[.05,.06,.07])}
 // Under it the door with its fan and side lights, a balcony above, tall windows with green shutters.
 const g={shut,frame:trim,sill:trim,bars:[2,4] as [number,number]};for(const u of [-.41,-.255,.255,.41]){pane(k,w,d,0,u*w,f+1.85,1.2,2.5,g);pane(k,w,d,0,u*w,f+5.35,1.2,2.1,g)}for(const u of [-.115,.115]){pane(k,w,d,0,u*w,f+1.85,1.15,2.5,g);pane(k,w,d,0,u*w,f+5.35,1.15,2.1,g)}
 door(k,w,d,0,0,f,1.45,2.7,[.035,.055,.045],trim);k.box(0,f+3.18,z+.05,2.5,.62,.10,L.plain,trim);disc(k,0,f+2.95,z+.12,.72,low?8:16,L.glass,[.5,.4,0]);pane(k,w,d,0,0,f+5.35,1.5,2.2,{frame:trim,bars:[3,4]});k.box(0,f+4.02,z+.65,3.6,.14,1.3,L.stucco,trim);for(let i=0;i<(low?5:17);i++)k.box(-1.7+3.4*i/(low?4:16),f+4.5,z+1.22,.045,.86,.045,L.plain,iron);k.beam([-1.75,f+4.95,z+1.22],[1.75,f+4.95,z+1.22],.07,L.plain,iron)
 for(const s of [1,3])for(const u of [-.3,0,.3]){pane(k,w,d,s,u*d,f+1.85,1.1,2.3,g);pane(k,w,d,s,u*d,f+5.35,1.1,2,g)}for(const e of [-1,1])for(const zz of [-3.1,3.1])chimney(k,e*(w/2-.55),zz,h,h+4.6,1.0,1.5,L.rubble,[.30,.125,.075])
 // Lower wings on both sides, box along the foot, and urns by the steps.
 for(const e of [-1,1]){const W=6.4,D=8.6,x=e*(w/2+W/2-.05);walls(k,W,D,y0,f,L.rubble,lime,[0,1,2,3],x,-1);walls(k,W,D,f,4.9,L.siding,t,[0,1,2,3],x,-1);roof(k,{w:W,d:D,y:4.9,pitch:20,eave:.4,gable:.3,thick:.13,l:L.shingle,t:slate,edge:trim,turned:true,dx:x,dz:-1,ends:{l:L.siding,t}});for(const u of [-1.5,1.5])pane(k,W,D,0,u,f+1.8,1.1,2.3,g,x,-1);turned(k,e*7.6,zf+.6,[[.40,at(e*7.6,zf)-.3],[.40,.75],[.30,.85],[.14,1.05],[.42,1.55],[.50,1.75],[.40,1.76]],low?8:14,L.stucco,pale);k.tuft(e*7.6,1.95,zf+.6,.42,[.62,.60,.52],e*3+5,.8)
  for(let i=0;i<(low?0:15);i++){const X=e*(7.4+i*.66);k.tuft(X,at(X,z+.9)+.28,(X*e>w/2?3.3:z)+.75,.48,i%4===2?[.60,.58,.56]:[.034,.075,.018],i*1.7+e,.85)}}
}
// Where the milk was kept cool: a little house of dry limestone over the spring, its roof drawn out over the basin.
const springHouse:Build=({k,low,q,at})=>{
 const w=4.4,d=4.0,h=2.35,s:C=[.40,.355,.265],z=d/2;walls(k,w,d,-1.4,h,L.rubble,s,[1,2,3]);for(const e of [-1,1])panel(k,[e*.62,-.6,z],[e*w/2,-.6,z],[e*w/2,h,z],[e*.62,h,z],L.rubble,s);panel(k,[-.62,1.82,z],[.62,1.82,z],[.62,h,z],[-.62,h,z],L.rubble,s);k.box(0,1.92,z+.04,1.7,.26,.3,L.stucco,lime);k.box(0,.7,z-1.2,1.3,2.4,.06,L.plain,[.008,.008,.009]);for(const e of [-1,1])k.box(e*.62,.7,z-.55,.05,2.3,1.1,L.rubble,s,0,.45)
 k.box(-1.08,.92,z+.38,.92,1.76,.07,L.boards,[.115,.135,.115],-.9);for(const zz of [-z,z])k.tri([-w/2,h,zz],[w/2,h,zz],[0,h+w/2*Math.tan(46*PI/180),zz],L.rubble,s,[-w/2,h],[w/2,h],[0,h+2.2])
 // Shakes of oak, silver and mossy, carried on two posts in front.
 const o=46*PI/180,x1=w/2+.45,y1=h-.45*Math.tan(o),z1=z+1.75,z2=-z-.35;for(const e of [-1,1]){const n=low?3:8;for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n+.03,X=(v:number)=>e*x1*(1-v),Y=(v:number)=>y1+x1*Math.tan(o)*v;k.face([X(a),Y(a)+.13,z1],[X(a),Y(a)+.13,z2],[X(b),Y(b)+.05,z2],[X(b),Y(b)+.05,z1],L.shingle,mix([.27,.245,.20],moss,.30*noise(j*1.7,e+3)),1);k.face([X(a),Y(a)+.13,z1],[X(a),Y(a)+.03,z1],[X(b),Y(b),z1],[X(b),Y(b)+.05,z1],L.boards,grey,.7)}k.face([e*x1,y1,z1],[e*x1,y1,z2],[0,y1+x1*Math.tan(o),z2],[0,y1+x1*Math.tan(o),z1],L.boards,dark,.6);const px=e*(w/2-.1),g=at(px,z1-.35);log(k,[px,g-.4,z1-.35],[px,h,z1-.35],.10,low?6:9,greyed);k.beam([px,h,z1+.05],[px,h,z],.17,L.boards,greyed)}k.beam([-w/2-.1,h,z1-.35],[w/2+.1,h,z1-.35],.18,L.boards,greyed);k.beam([0,y1+x1*Math.tan(o)+.08,z1+.02],[0,y1+x1*Math.tan(o)+.08,z2-.02],.2,L.boards,grey,.09)
 // The basin and the run of water out of it, edged with cress.
 const b=at(0,z+1.2);for(const [x,zz,a,c] of [[-1.0,z+1.15,.24,1.9],[1.0,z+1.15,.24,1.9],[0,z+2.0,2.2,.24]] as const)k.box(x,b+.08,zz,a,.62,c,L.stucco,tone(lime,.8));k.box(0,b+.20,z+1.12,1.8,.03,1.75,L.glass,[.0,.2,0]);
 for(let i=0;i<(low?4:16);i++){const zz=z+2.4+i*.42,x=.7*sin(i*.55)+(q()-.5)*.9;stone(k,x,at(x,zz)-.10,zz,.35+.3*q(),.20+.14*q(),.35+.2*q(),rock,i*1.9,q()*6)}
 for(let i=0;i<(low?3:14);i++){const e=i%2?1:-1,x=e*(1.5+1.6*q()),zz=z+.5+3.2*q();fern(k,x,at(x,zz)-.04,zz,.45+.35*q(),[.075,.14,.03],q,8)}for(let i=0;i<(low?0:22);i++)k.tuft((q()-.5)*w*.96,h+.3+1.6*q()*q(),-z*q(),.16,moss,i*1.3,.5)
}
// Two piers of limestone and a painted gate laid back on both sides; black four-board fence runs out from them.
const boardGate:Build=o=>{
 const {k,low,at}=o;for(const e of [-1,1]){
  const x=e*7.7,y=at(x,0);k.box(x,y+.05,0,1.25,.9,1.25,L.stucco,lime);k.box(x,y+1.45,0,1.02,2.5,1.02,L.rubble,[.42,.37,.27]);k.box(x,y+2.76,0,1.28,.16,1.28,L.stucco,pale);k.box(x,y+2.92,0,1.0,.16,1.0,L.stucco,pale)
  // A lantern on the pier.
  for(const a of [-1,1])for(const b of [-1,1])k.box(x+a*.17,y+3.36,b*.17,.035,.56,.035,L.plain,iron);k.box(x,y+3.33,0,.30,.44,.30,L.glass,[.4,.9,0]);k.box(x,y+3.05,0,.42,.07,.42,L.plain,iron);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,b=a+PI/2;k.tri([x+.34*sin(a),y+3.64,.34*cos(a)],[x+.34*sin(b),y+3.64,.34*cos(b)],[x,y+3.94,0],L.plain,iron)}
  const g=(u:number,h:number):P=>[e*(7.05-.10*u),at(e*7,-u)+h,-.45-u];for(const h of [.30,.62,.94,1.26,1.56])k.beam(g(0,h),g(3.7,h),.05,L.boards,white,.15);for(const u of [.05,1.85,3.65])k.beam(g(u,.20),g(u,1.68),.07,L.boards,white,.14);k.beam(g(.12,.34),g(1.8,1.52),.05,L.boards,white,.13);k.beam(g(3.58,.34),g(1.9,1.52),.05,L.boards,white,.13);k.beam(g(-.1,1.40),g(1.1,1.40),.075,L.plain,iron)
  let old:P|undefined;for(let i=0;i<=(low?6:12);i++){const s=(low?5.2:2.6)*i,X=e*(8.35+s),z=-.012*s*s*.6,p:P=[X,at(X,z),z];k.box(X,p[1]+.62,z,.15,1.95,.15,L.boards,tar);if(old)for(const h of [.34,.70,1.06,1.42])k.beam([old[0],old[1]+h,old[2]+.09],[X,p[1]+h,z+.09],.045,L.boards,tone(tar,1.1),.16);old=p}
  for(let i=0;i<(low?0:7);i++)k.tuft(e*(8.5+i*.42),at(e*8.5,.6)+.22,.75+.1*sin(i*2),.40,([[.60,.045,.06],leafy,[.62,.16,.22]] as C[])[i%3],i*1.9+e,.9)
 }
}
// The bridge at the creek, a barn that walks across. Its lattice shows below the eaves.
const coveredBridge:Build=({k,low,q,at,wide,water})=>{
 const l=2*wide+5.5,w=5.4,y=water+1.55,h=4.5,ox:C=[.33,.052,.030],z=w/2,wood:C=[.24,.175,.115],s:C=[.36,.32,.24]
 for(const e of [-1,1]){const x=e*(l/2-1.1);k.box(x,y-1.9,0,2.5,3.7,w+.5,L.rubble,s);k.box(x,y-.12,0,2.7,.2,w+.7,L.stucco,lime);
  // Wings of stone hold the bank, the lane climbs between them.
  for(const f of [-1,1])for(let i=0;i<4;i++){const X=e*(l/2+.5+i*1.35),g=at(X,f*(z+.3)),t=max(g+.35,y+.75-.42*i);k.box(X,(t+g)/2-.5,f*(z+.35+.14*i),1.4,t-g+1,.5,L.rubble,s,0,.95);k.box(X,t+.06,f*(z+.35+.14*i),1.44,.13,.62,L.stucco,lime)}
  for(let i=0;i<5;i++){const a=l/2+i*1.5,b=a+1.55,Y=(v:number)=>max(at(e*v,0)+.03,y+.06-(v-l/2)*.17);k.face([e*a,Y(a),z],[e*a,Y(a),-z],[e*b,Y(b),-z],[e*b,Y(b),z],L.thatch,[.27,.215,.15]);}}
 for(const f of [-1,1]){k.beam([-l/2,y-.25,f*(z-.2)],[l/2,y-.25,f*(z-.2)],.34,L.boards,wood,.42);
  // Boards up to the shoulder, the lattice above.
  k.box(0,y+1.42,f*z,l,2.75,.07,L.siding,ox);k.box(0,y+2.84,f*(z+.05),l,.12,.14,L.boards,tone(ox,.8));const m=round(l/(low?1.9:.95));for(let i=0;i<m;i++)for(const g of [-1,1]){const a=-l/2+l*(i+.5)/m,b=a+g*1.15;if(abs(b)<l/2-.1)k.beam([a,y+2.85,f*(z-.06+.05*g)],[b,y+h-.1,f*(z-.06+.05*g)],.19,L.boards,wood,.06)}}
 k.box(0,y-.02,0,l,.10,w-.2,L.boards,greyed);k.box(0,y+2.2,0,l-.5,.04,.04,L.plain,wood)
 roof(k,{w:l,d:w,y:y+h,pitch:36,eave:.75,gable:.55,thick:.12,l:L.shingle,t:[.155,.150,.140],edge:tone(ox,.8),turned:true})
 // Both mouths: a white frame with cut corners round the dark.
 for(const e of [-1,1]){const x=e*(l/2+.02),r=w/2*Math.tan(36*PI/180),p=(b:number,c:number,o=0):P=>[x+e*o,y+c,b];panel(k,p(-z,2.95),p(z,2.95),p(z,h),p(-z,h),L.siding,ox);k.tri(p(-z,h),p(z,h),p(0,h+r),L.siding,ox,[-z,h],[z,h],[0,h+r]);for(const f of [-1,1]){panel(k,p(f*z,0),p(f*(z-.62),0),p(f*(z-.62),2.95),p(f*z,2.95),L.siding,ox);k.tri(p(f*(z-.62),2.2),p(f*(z-.62),2.95),p(f*(z-1.5),2.95),L.siding,ox,[0,0],[0,1],[1,1]);k.beam(p(f*(z-.62),0,.06),p(f*(z-.62),2.22,.06),.16,L.boards,white,.10);k.beam(p(f*(z-.62),2.2,.06),p(f*(z-1.5),2.95,.06),.16,L.boards,white,.10);k.beam(p(f*(z+.6),h-.44,.5),p(0,h+r+.02,.5),.24,L.boards,white,.06)}k.beam(p(-z+1.45,2.95,.06),p(z-1.45,2.95,.06),.10,L.boards,white,.18);k.box(x+e*.05,y+3.85,0,.06,.62,2.6,L.boards,white);for(let i=0;i<4;i++)k.box(x+e*.09,y+3.85,-.93+.62*i,.03,.26,.40,L.plain,[.05,.045,.04])}
 for(let i=0;i<(low?3:14);i++){const e=i%2?1:-1,X=e*(l/2-2.6-1.4*q()),zz=(q()-.5)*(w+4);stone(k,X,at(X,zz)-.2,zz,.7+.7*q(),.6+.4*q(),.7+.5*q(),rock,i*2.1,q()*6)}
}
// A round tank under the wind wheel that fills it.
const windPump:Build=({k,low,q,at})=>{
 const h=10.6,b=1.75,steel:C=[.34,.35,.35],p=(j:number,y:number):P=>{const r=b*(1-y/h)+.16,a=j*PI/2+PI/4;return [r*1.41*sin(a),y,r*1.41*cos(a)]};for(let j=0;j<4;j++){const g=at(...([p(j,0)[0],p(j,0)[2]] as [number,number]));k.beam([p(j,0)[0],g-.4,p(j,0)[2]],p(j,h),.10,L.plain,steel);for(let i=0;i<5;i++){const y=1.1+i*1.95,y2=y+1.95;k.beam(p(j,y),p(j+1,y),.055,L.plain,steel);if(i<4&&!low){k.beam(p(j,y),p(j+1,y2),.028,L.plain,steel);k.beam(p(j+1,y),p(j,y2),.028,L.plain,steel)}}}
 k.box(0,h-1.35,0,1.5,.09,1.5,L.boards,greyed);for(let i=0;i<(low?0:22);i++)k.box(p(0,.6+i*.42)[0]*.99,.6+i*.42,p(0,.6+i*.42)[2]*.99,.34,.03,.04,L.plain,steel,PI/4)
 // Eighteen vanes, each turned a little against the wind.
 const z=.62,y=h+.35,R=1.95,m=low?9:18;for(let i=0;i<m;i++){const a=i/m*tau+.1,w=low?.30:.155,c=(r:number,o:number,s:number):P=>[r*cos(a)-o*sin(a),y+r*sin(a)+o*cos(a),z+s*(.07+.05*r)];k.face(c(.55,-w*.5,1),c(R,-w*1.9,1),c(R,w*1.9,-1),c(.55,w*.5,-1),L.plain,i===3?rust:steel,.85+.3*noise(i*1.7,4))}for(const r of [.62,1.5])for(let i=0;i<m;i++){const a=i/m*tau+.1,e=(i+1)/m*tau+.1;k.beam([r*cos(a),y+r*sin(a),z-.05],[r*cos(e),y+r*sin(e),z-.05],.035,L.plain,steel)}k.box(0,y,.2,.30,.34,.9,L.plain,steel);k.beam([0,y,-.2],[0,y+.1,-1.7],.06,L.plain,steel);k.face([-.02,y-.42,-1.5],[-.02,y-.62,-3.0],[-.02,y+.72,-3.0],[-.02,y+.44,-1.5],L.plain,red);k.beam([0,h,0],[0,.5,0],.04,L.plain,steel)
 const X=4.1,g=at(X,.6),n=low?14:28;turned(k,X,.6,[[1.95,g-.3],[1.95,g+.68],[2.0,g+.72],[1.9,g+.72],[1.88,g+.3]],n,L.shingle,[.30,.31,.31],.3);disc_(k,X,g+.60,.6,1.88,n);k.beam([.1,.75,.1],[X-1.7,g+.95,.6],.05,L.plain,steel);for(let i=0;i<(low?0:16);i++){const a=q()*tau;blades(k,X+2.1*sin(a),g-.05,.6+2.1*cos(a),.6,[.11,.15,.035],q,8)}
}
const disc_=(k:Lay['k'],x:number,y:number,z:number,r:number,n:number)=>{for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;k.tri([x,y,z],[x+r*sin(a),y,z+r*cos(a)],[x+r*sin(b),y,z+r*cos(b)],L.glass,[.0,.3,0],[.5,.5],[.5+.4*sin(a),.5+.4*cos(a)],[.5+.4*sin(b),.5+.4*cos(b)])}}

// A trapper's cabin: round logs notched into each other, earth and grass on the roof, last year's antlers over the door.
const logCabin:Build=({k,low,q,at})=>{
 const w=7.6,d=5.6,n=9,r=.165,f=.35,z=d/2,h=f+n*r*1.86,m=low?5:9;walls(k,w-.2,d-.2,-1,f+.05,L.rubble,rock);walls(k,w-.16,d-.16,f,h,L.plain,[.20,.17,.13])
 for(let i=0;i<n;i++){const y=f+r+i*r*1.86,t=(j:number):C=>tone(lodge,.80+.45*noise(i*2.7+j,j*3.1)),o=.42+.16*q();for(const e of [-1,1]){if(e>0&&i<6){log(k,[-w/2-o,y,z],[-.62,y,z],r,m,t(1));log(k,[.62,y,z],[w/2+o,y,z],r,m,t(2))}else log(k,[-w/2-o,y,e*z],[w/2+o,y,e*z],r,m,t(3+e));log(k,[e*w/2,y+r*.93,-z-o],[e*w/2,y+r*.93,z+o],r,m,t(6+e))}}
 k.box(0,f+1.0,z-.02,1.16,2.0,.10,L.boards,[.155,.10,.06]);for(const e of [-1,1])k.box(e*.66,f+1.0,z+.10,.14,2.1,.34,L.boards,lodge);k.box(0,f+2.08,z+.1,1.6,.16,.36,L.boards,lodge);k.box(.38,f+1.0,z+.05,.05,.22,.06,L.plain,iron);pane(k,w,d+.3,0,-2.35,f+1.35,.95,.80,{frame:lodge,bars:[2,2]});pane(k,w,d+.3,0,2.35,f+1.35,.95,.80,{frame:lodge,bars:[2,2],box:[.60,.10,.07]})
 // Gable logs, purlins, then a hand of turf with everything that has seeded itself there.
 const pitch=25*PI/180,span=z,top=h+span*Math.tan(pitch);for(const e of [-1,1]){for(let i=0;i<5;i++){const y=h+r+i*r*1.8,l=span*(1-(i+.6)/5.4);if(l>.2)log(k,[e*w/2,y,-l],[e*w/2,y,l],r*.95,m,tone(lodge,.9+.2*q()))}}
 const zf=2.0;for(const [y,zz] of [[top+.02,0],[h+(top-h)*.5,span*.5],[h+(top-h)*.5,-span*.5],[h-.02,z],[h-.02,-z]] as const)log(k,[-w/2-.95,y,zz],[w/2+.95,y,zz],.13,m,lodge)
 const E=(e:number,v:number)=>e>0?(span+zf)*v:(span+.55)*v,Y=(zz:number)=>top+.16-abs(zz)*Math.tan(pitch)*(zz>span?.93:1),x1=w/2+.85;for(const e of [-1,1]){const c=low?4:10,s=low?3:7,g=(i:number,j:number,o:number):P=>{const x=-x1+2*x1*i/c,zz=e*E(e,j/s);return [x,Y(zz)+o+(o?.13*noise(x*1.6+3,zz*1.6):0),zz]};for(let i=0;i<c;i++)for(let j=0;j<s;j++)k.face(g(i,j,.20),g(i+1,j,.20),g(i+1,j+1,.20),g(i,j+1,.20),L.thatch,mix([.115,.125,.038],[.23,.20,.09],noise(i*1.3,j*1.7+e*4)),.9);k.face([-x1,Y(E(e,1)),e*E(e,1)],[x1,Y(E(e,1)),e*E(e,1)],[x1,Y(0),0],[-x1,Y(0),0],L.boards,dark,.7);k.beam([-x1,Y(E(e,1))+.14,e*E(e,1)],[x1,Y(E(e,1))+.14,e*E(e,1)],.10,L.boards,lodge,.30);for(const a of [-1,1])k.beam([a*x1,Y(E(e,1))+.12,e*E(e,1)],[a*x1,Y(0)+.12,0],.10,L.boards,lodge,.30)
  for(let i=0;i<(low?18:190);i++){const x=-x1+2*x1*q(),zz=e*E(e,q());blades(k,x,Y(zz)+.24,zz,.30+.18*q(),q()<.6?[.13,.175,.04]:[.30,.27,.11],q,5)}for(let i=0;i<(low?0:18);i++){const x=-x1+2*x1*q(),zz=e*E(e,q());k.tuft(x,Y(zz)+.46,zz,.075,([[.24,.12,.50],[.60,.48,.05],[.62,.60,.54]] as C[])[i%3],i*1.9)}}
 // The porch in front: posts, a bench, firewood under cover. The chimney at the end is river stone.
 for(const x of [-w/2-.2,-1.5,1.5,w/2+.2]){const g=at(x,z+zf-.4);log(k,[x,g-.5,z+zf-.4],[x,Y(z+zf-.4)-.05,z+zf-.4],.12,m,lodge)}k.box(0,f-.10,z+zf/2-.05,w+.5,.10,zf-.1,L.boards,greyed);k.box(0,f-.45,z+zf-.55,w+.4,.6,.2,L.rubble,rock);k.box(0,f-.34,z+zf+.1,1.7,.14,.4,L.boards,greyed);for(let i=0;i<(low?10:44);i++){const c=i%11,y=f+.10+Math.floor(i/11)*.19;disc(k,1.55+c*.20+(Math.floor(i/11)%2)*.09,y,z+.98,.095,low?5:7,L.cut,tone(fresh,.8+.5*q()));if(!low)k.beam([1.55+c*.20+(Math.floor(i/11)%2)*.09,y,z+.97],[1.55+c*.20+(Math.floor(i/11)%2)*.09,y,z+.4],.17,L.boards,lodge)}
 k.box(-2.4,f+.46,z+.62,1.7,.07,.42,L.boards,greyed);for(const e of [-.7,.7])k.box(-2.4+e,f+.22,z+.62,.1,.46,.36,L.boards,greyed);{const X=-w/2-.72;for(let j=0;j<(low?6:13);j++){const y=-.7+j*(low?.98:.45),s=1-.028*j*(low?2:1);k.box(X,y+.2,-.2,1.05*s,low?1.0:.47,1.65*s,L.rubble,tone(rock,.85+.3*q()),.06*(q()-.5))}k.box(X,5.15,-.2,1.0,.14,1.5,L.stucco,tone(rock,.8))}
 for(const e of [-1,1])antler(k,e*.08,f+2.42,z+.32,.62,e,low);skull(k,0,f+2.38,z+.30)
 const cx=4.6,cz=z+2.4,g=at(cx,cz);log(k,[cx,g-.1,cz],[cx,g+.52,cz],.30,m+3,[.17,.12,.08]);k.beam([cx+.02,g+.50,cz],[cx-.32,g+1.05,cz+.1],.045,L.boards,fresh);k.box(cx+.05,g+.56,cz,.07,.12,.24,L.plain,[.25,.25,.26],.2);for(let i=0;i<(low?3:9);i++){const x=cx+1.4*(q()-.5)+.4,zz=cz+1.5*(q()-.5);k.beam([x,at(x,zz)+.08,zz],[x+.42*cos(i),at(x,zz)+.10,zz+.42*sin(i)],.13,L.boards,fresh)}
}
function antler(k:Lay['k'],x:number,y:number,z:number,s:number,e:number,low:boolean,t:C=[.52,.45,.33]){
 const n=low?4:6,p=(a:number,b:number,c:number):P=>[x+e*a*s,y+b*s,z+c*s];limb(k,[p(0,0,0),p(.35,.30,-.10),p(.62,.85,-.05),p(.60,1.45,.12),p(.42,1.85,.25)],.045*s*1.6,.014*s,n,t,.05,L.plain);for(const [a,b,c,d,f,g] of [[.10,.06,0,.30,.10,.55],[.22,.20,-.06,.48,.34,.48],[.55,.70,-.06,.86,.86,.34],[.62,1.15,.03,.98,1.42,.20],[.58,1.5,.14,.80,1.92,.18]] as const)limb(k,[p(a,b,c),p((a+d)/2+.05,(b+f)/2-.04,(c+g)/2),p(d,f+.12,g)],.030*s*1.5,.008,n,t,.05,L.plain)
}
const skull=(k:Lay['k'],x:number,y:number,z:number)=>{round_(k,x,y,z+.02,.10,.13,.09,L.plain,[.58,.54,.44],8,6);round_(k,x,y-.19,z+.05,.055,.15,.06,L.plain,[.58,.54,.44],7,5)}
// The eye of the forest: a cabin of glass on four legs, a stair that climbs inside them, a shutter over each window.
const fireLookout:Build=({k,low,q,at})=>{
 const H=13.2,b=3.5,t=2.35,t_:C=[.23,.165,.105],c=(y:number)=>b+(t-b)*y/H,p=(i:number,y:number):P=>{const a=i*PI/2+PI/4,r=c(y)*1.414;return [r*sin(a),y,r*cos(a)]},m=low?6:9
 for(let i=0;i<4;i++){const [x,,z]=p(i,0),g=at(x,z);k.box(x,g-.1,z,.9,.8,.9,L.stucco,grey);limb(k,[[x,g,z],p(i,H*.5),p(i,H)],.24,.17,m,t_,.05);for(let j=0;j<4;j++){const y=.4+j*3.25,e=y+3.0;log(k,p(i,y+.1),p(i+1,y+.1),.10,low?4:6,t_);k.beam(p(i,y+.2),p(i+1,e),.13,L.boards,t_);k.beam(p(i+1,y+.2),p(i,e),.13,L.boards,t_)}}
 // Flights and landings.
 for(let j=0;j<4;j++){const y=.2+j*3.25,s=j%2?1:-1,r=c(y+3)*.62,a:P=[-r,y,s*r],e:P=[r,y+3.1,s*r];for(const o of [-.42,.42])k.beam([a[0],a[1],a[2]+o],[e[0],e[1],e[2]+o],.07,L.boards,greyed,.22);for(let i=1;i<(low?5:14);i++){const u=i/(low?5:14);k.box(a[0]+(e[0]-a[0])*u,a[1]+(e[1]-a[1])*u+.08,a[2],.26,.05,.84,L.boards,greyed)}for(const o of [-.46,.46])k.beam([a[0],a[1]+.95,a[2]+o],[e[0],e[1]+.95,e[2]+o],.06,L.boards,greyed);k.box(r,y+3.12,0,1.0,.09,2*r+.9,L.boards,greyed)}
 const y=H+.05,w=2*t+2.0,cab=4.3,h=2.45;k.box(0,y+.05,0,w,.16,w,L.boards,greyed);for(let i=0;i<4;i++){const f=(u:number,v:number):P=>{const a=i*PI/2,s=sin(a),o=cos(a),r=w/2-.08;return [u*o+r*s,y+v,-u*s+r*o]};for(const v of [.55,1.10])k.beam(f(-w/2,v),f(w/2,v),.07,L.boards,greyed);for(let j=0;j<=(low?3:6);j++)k.beam(f(-w/2+.05+(w-.1)*j/(low?3:6),.05),f(-w/2+.05+(w-.1)*j/(low?3:6),1.12),.08,L.boards,greyed)}
 const white_:C=[.62,.61,.56],green:C=[.045,.095,.065],dy=y+.13;walls(k,cab,cab,dy,dy+.95,L.siding,white_);walls(k,cab,cab,dy+2.05,dy+h,L.siding,white_);for(const s of [0,1,2,3]){for(const u of [-1.42,0,1.42]){pane(k,cab,cab,s,u,dy+1.5,1.32,1.12,{frame:white_,bars:[2,2],lit:.1})}
  // The shutters are propped up like the brim of a hat.
  const a=s*PI/2,f=(u:number,v:number,r:number):P=>[u*cos(a)+r*sin(a),dy+v,-u*sin(a)+r*cos(a)];k.face(f(-2.1,2.16,cab/2+.06),f(2.1,2.16,cab/2+.06),f(2.1,2.52,cab/2+1.25),f(-2.1,2.52,cab/2+1.25),L.boards,green);k.face(f(-2.1,2.12,cab/2+.06),f(2.1,2.12,cab/2+.06),f(2.1,2.48,cab/2+1.25),f(-2.1,2.48,cab/2+1.25),L.boards,tone(green,.8));for(const u of [-1.9,0,1.9])k.beam(f(u,1.02,cab/2+.05),f(u,2.44,cab/2+1.15),.045,L.boards,white_)}
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4,b=a+PI/2,r=(cab/2+.55)*1.414;k.tri([r*sin(a),dy+h-.02,r*cos(a)],[r*sin(b),dy+h-.02,r*cos(b)],[0,dy+h+1.55,0],L.shingle,[.25,.12,.07],[0,0],[5.4,0],[2.7,3]);k.beam([r*sin(a),dy+h,r*cos(a)],[r*sin(b),dy+h,r*cos(b)],.12,L.boards,green)}k.beam([0,dy+h+1.4,0],[0,dy+h+3.4,0],.035,L.plain,iron);k.box(.0,dy+h+1.6,0,.36,.3,.36,L.plain,iron)
 k.beam([1.2,dy+h+1,0],[1.2,dy+h+3.6,0],.05,L.plain,white_);k.face([1.22,dy+h+2.75,0],[2.5,dy+h+2.62,.15],[2.5,dy+h+3.4,.15],[1.22,dy+h+3.55,0],L.plain,red);for(let i=0;i<(low?3:9);i++){const a=q()*tau,r=4.6+2.6*q(),x=r*cos(a),z=r*sin(a);stone(k,x,at(x,z)-.25,z,1+q(),.8+.6*q(),.9+.7*q(),rock,i*2.3,q()*6)}
}
// Derrick for loose hay: a mast on skids, a boom with the sling still hanging, and the loaf it has built.
const hayDerrick:Build=({k,low,q,at})=>{
 const m=low?6:10,t=lodge,y=at(-3.6,0),X=-3.6;for(const z of [-1.7,1.7])log(k,[X-2.8,at(X-2.8,z)+.16,z],[X+2.8,at(X+2.8,z)+.16,z],.19,m,t);for(const x of [-2,2])log(k,[X+x,y+.42,-2.0],[X+x,y+.42,2.0],.15,m,t);limb(k,[[X,y+.4,0],[X,y+4,0],[X+.05,y+7.6,0]],.24,.18,m,t,.05);for(const [a,b] of [[-2.4,-1.6],[2.4,-1.6],[-2.4,1.6],[2.4,1.6]] as const)log(k,[X+a,y+.45,b],[X+.05*a,y+4.6,b*.05],.10,low?5:7,t)
 const tip:P=[X+6.6,y+10.9,.5],foot:P=[X-2.6,y+5.6,-.2];limb(k,[foot,[X,y+7.35,0],[X+3.4,y+9.25,.25],tip],.17,.09,m,t,.05);k.beam(tip,[X-.05,y+7.7,0],.03,L.plain,iron);k.beam(tip,[tip[0],y+7.4,tip[2]],.035,L.thatch,fresh);k.beam(foot,[X-2.4,y+.5,-.3],.03,L.thatch,fresh);k.box(tip[0],y+7.3,tip[2],.14,.24,.14,L.plain,iron);for(const e of [-1,1])for(const s of [-1,1]){k.beam([tip[0],y+7.2,tip[2]],[tip[0]+e*.95,y+6.35,tip[2]+s*.5],.022,L.thatch,fresh)}for(const s of [-.5,.5])k.beam([tip[0]-1.05,y+6.35,tip[2]+s],[tip[0]+1.05,y+6.35,tip[2]+s],.08,L.boards,fresh)
 // The stack: tall as a house, combed by the rain, propped where it leans.
 const lx=4.0,lz=.4,L_=8.6,W=4.6,H=5.4,n=low?10:20,r=low?5:10,g=at(lx,lz),f=(i:number,j:number):P=>{const a=i/n*tau,v=j/r,c=cos(a),s=sin(a),e=.62,k_=(v<.5?1+.10*sin(v*PI):(1.10-.10*(v-.5))*max(.02,1-((v-.5)*2)**2.6)**.62),b=1+.10*(noise(c*2.3+v*3,s*2.3+7)-.5);return [lx+L_/2*Math.sign(c)*abs(c)**e*(k_*.5+.5*min(1,k_*1.15))*b*(v>=1?.0:1),g-.2+H*v**.92*(1+.05*noise(c*3,s*3)),lz+W/2*Math.sign(s)*abs(s)**e*k_*b*(v>=1?0:1)]};const from=k.p.length/3;for(let i=0;i<n;i++)for(let j=0;j<r;j++)k.face(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),L.plain,mix(straw,[.42,.31,.135],.55+.08*((i+j)%3)),.66+.50*(j+1)/r,[i*1.2,j*.6]);soft(k,from,.9)
 for(let i=0;i<(low?60:2000);i++){const a=q()*n,b=.3+(r-.9)*q(),p=f(a,b),z=p[2]-lz,x=p[0]-lx,w=hypot(x/2,z)||1,o=.10+.16*q(),e=(q()-.5)*.24,l=.35+.55*q(),u=.05+.06*q(),tx=-z/w*u,tz=x/2/w*u,ox=(q()-.5)*.5,oy=(q()-.5)*.5,b0:P=[p[0]+tx*8*ox,p[1]+oy,p[2]+tz*8*ox];k.tri([b0[0]-tx,b0[1],b0[2]-tz],[b0[0]+tx,b0[1]+.03,b0[2]+tz],[b0[0]+x/2/w*o+tx*8*e,b0[1]-l,b0[2]+z/w*o+tz*8*e],L.plain,q()<.5?straw:[.50,.37,.16],[0,0],[.1,0],[0,.3],.45+.85*q())}for(const e of [-1.4,1.5])log(k,[lx+e*1.6,at(lx+e*1.6,lz+3.6)-.2,lz+3.7],[lx+e*1.3,g+3.2,lz+W/2-.1],.075,low?4:6,t)
 for(let i=0;i<(low?2:8);i++){const x=(q()-.5)*13,z=2.9+2*q();k.tuft(x,at(x,z)+.06,z,.42,straw,i*1.3,.3)}
}
// The way into the ranch: two tall posts, a beam with the year's antlers piled on it, buck-and-rail to both sides.
const antlerGate:Build=({k,low,q,at})=>{
 const m=low?7:12,t=lodge;for(const e of [-1,1]){const x=e*7.3,g=at(x,0);for(const z of [-.32,.32])limb(k,[[x,g-.8,z],[x,g+3.4,z*.9],[x,g+6.5,z*.8]],.24,.19,m,t,.06);k.beam([x,g+.7,-.5],[x,g+.7,.5],.12,L.boards,iron,.10);for(let i=0;i<(low?4:12);i++)stone(k,x+(q()-.5)*1.5,g-.18,(q()-.5)*1.7,.5+.35*q(),.36+.3*q(),.45+.3*q(),rock,i*1.7+e,q()*6)
  const s=(i:number):[number,number]=>[e*(9.2+i*3.0),-.02*i*i*3];for(let i=0;i<=(low?5:8);i++){const [X,Z]=s(i),G=at(X,Z);log(k,[X-.05,G-.1,Z+.75],[X+.05,G+1.65,Z-.30],.085,low?4:7,greyed);log(k,[X+.12,G-.1,Z-.75],[X+.02,G+1.65,Z+.30],.085,low?4:7,greyed);if(i){const [A,B]=s(i-1),J=at(A,B);for(const [h,o] of [[1.40,.0],[1.02,.36],[.66,.50],[.30,.64]] as const)log(k,[A-e*.25,J+h+.05*q(),B+o],[X+e*.25,G+h+.05*q(),Z+o],.070,low?4:7,tone(greyed,.85+.3*q()))}}}
 const g=max(at(-7.3,0),at(7.3,0))+5.75;log(k,[-9.0,g,0],[9.0,g,0],.25,m+2,t);log(k,[-8.5,g+.62,0],[8.5,g+.62,0],.15,m,t);for(const e of [-1,1])log(k,[e*7.2,g-1.7,0],[e*5.5,g-.1,0],.12,m,t);for(let i=0;i<(low?6:17);i++){const u=(i-(low?2.5:8))/(low?2.5:8),x=u*2.6;put(k,x,g+.75+.25*(1-abs(u)),(q()-.5)*.3,(q()-.5)*1.4+u*.5,1.0+.25*q(),o=>antler(o,0,0,0,.72,i%2?1:-1,low,tone([.55,.49,.37],.8+.4*q())),(q()-.5)*.6)}
 // The brand of the ranch, burned into a plank that hangs from two chains.
 k.box(0,g-1.05,0,3.4,.85,.09,L.boards,[.33,.225,.13]);for(const e of [-1.35,1.35])k.beam([e,g-.2,0],[e,g-.64,0],.035,L.plain,iron);const b=(x:number,y:number):P=>[x,g-1.05+y,.06];k.beam(b(-.42,-.25),b(0,.27),.07,L.plain,iron,.03);k.beam(b(0,.27),b(.42,-.25),.07,L.plain,iron,.03);k.beam(b(-.55,-.28),b(.55,-.28),.07,L.plain,iron,.03);for(const e of [-1,1])for(let i=0;i<5;i++)k.beam(b(e*(.85+.10*i),-.24+.10*i),b(e*(.95+.10*i),-.14+.10*i),.05,L.plain,iron,.03)
}
// A red canoe drawn up on the pebbles, the fire of last night, a tent of white canvas behind it.
const canoeCamp:Build=({k,low,q,at})=>{
 put(k,0,at(0,1.6)+.02,1.6,.18,1,o=>{hull(o,5.1,.92,.36,.20,[.42,.045,.025],[.36,.245,.13],fresh,low);for(const x of [-1.35,.25,1.45])o.box(x,.33,0,.10,.05,.84,L.boards,fresh);for(let i=0;i<(low?4:18);i++)o.box(-2.1+4.2*i/(low?3:17),.07,0,.05,.02,.5,L.boards,fresh);o.beam([-1.9,.42,.30],[.5,.40,-.16],.045,L.boards,fresh);o.box(.65,.40,-.19,.52,.03,.19,L.boards,fresh,.2)},.07)
 // Wall tent on a ridge pole that rests in two crossed pairs.
 const c:C=[.60,.575,.49],X=-4.6,Z=-4.6,w=3.2,d=4.0,h=1.1,H=2.35,g=at(X,Z);put(k,X,g,Z,.45,1,o=>{const s=(e:number,a:number,b:number,z:number):P=>[e*a,b,z],n=low?3:8,sag=(u:number)=>-.10*sin(u*PI);for(const e of [-1,1]){for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,z0=d/2-d*u,z1=d/2-d*v;o.face(s(e,w/2,-.3,z0),s(e,w/2,-.3,z1),s(e,w/2-.05*sin(v*PI*3),h+sag(v)*.5,z1),s(e,w/2-.05*sin(u*PI*3),h+sag(u)*.5,z0),L.plain,c,.92);o.face(s(e,w/2+.16,h-.06+sag(u)*.5,z0),s(e,w/2+.16,h-.06+sag(v)*.5,z1),s(e,0,H+sag(v),z1),s(e,0,H+sag(u),z0),L.plain,c,.95+.08*noise(i*2.2,e))}o.tri([0,H,-d/2],s(e,w/2,h,-d/2),s(e,w/2,-.3,-d/2),L.plain,c);o.tri([0,H,-d/2],s(e,w/2,-.3,-d/2),[0,-.3,-d/2],L.plain,c);
   // One flap is tied back.
   o.tri([0,H-.02,d/2],s(e,w/2,h,d/2),s(e,w/2,-.3,d/2),L.plain,c,[0,0],[1,0],[1,1],1.02);o.tri([0,H-.02,d/2],s(e,w/2,-.3,d/2),s(e,e>0?.95:.10,-.3,d/2+(e>0?.25:0)),L.plain,c,[0,0],[1,0],[1,1],.96);for(const z of [d/2+.5,-d/2-.5]){log(o,[e*1.0,-.3,z],[-e*.16,H+.5,z*.98],.05,low?4:6,lodge)}for(const z of [-1.3,0,1.3])o.beam(s(e,w/2+.16,h-.06,z),s(e,w/2+1.4,-.05,z),.018,L.thatch,fresh)}log(o,[0,H+.06,d/2+.8],[0,H+.06,-d/2-.8],.06,low?4:6,lodge);o.face([-.42,-.3,d/2-.25],[.75,-.3,d/2-.25],[.2,H-.4,d/2-.25],[-.05,H-.4,d/2-.25],L.plain,[.03,.027,.02])})
 const fx=2.9,fz=-3.0,f=at(fx,fz);for(let i=0;i<(low?6:11);i++){const a=i/(low?6:11)*tau;stone(k,fx+.62*cos(a),f-.08,fz+.62*sin(a),.30,.26,.26,[.17,.16,.15],i*1.7,a,0,low?5:6)}for(let i=0;i<6;i++){const a=i*1.05;k.beam([fx,f+.20,fz],[fx+.50*cos(a),f+.06,fz+.50*sin(a)],.09,L.boards,[.035,.028,.024])}for(let i=0;i<3;i++){const a=i/3*tau+.4;log(k,[fx+.95*cos(a),f-.1,fz+.95*sin(a)],[fx-.05*cos(a),f+1.75,fz-.05*sin(a)],.035,low?4:6,lodge)}k.beam([fx,f+1.62,fz],[fx,f+.82,fz],.014,L.plain,iron);round_(k,fx,f+.62,fz,.20,.18,.20,L.plain,[.03,.03,.032],low?7:12,low?4:7);log(k,[fx+.2,f+.18,fz+1.75],[fx+2.0,at(fx+2,fz+1.1)+.2,fz+1.1],.20,low?6:10,[.21,.155,.10])
 for(let i=0;i<(low?5:26);i++){const x=(q()-.5)*9,z=.4+3.4*q();stone(k,x,at(x,z)-.08,z,.25+.4*q(),.16+.18*q(),.22+.3*q(),tone(rock,.7+.5*q()),i*1.9,q()*6,0,low?5:6)}
}
// A freight waggon that got this far in 1883. One wheel has gone, the hoops of the cover are bare.
const oldWaggon:Build=({k,low,q,at})=>{
 const t:C=[.29,.255,.205],b:C=[.15,.215,.225],g=at(0,0),tilt=(x:number)=>g+1.12-.075*(x-1.6)*(x>1.6?0:-1)*0-.055*max(0,-x),l=4.6,w=1.25,P_=(x:number,y:number,z:number):P=>[x,tilt(x)+y-.05*z,z];
 for(const z of [-w/2,w/2]){k.face(P_(-l/2,0,z),P_(l/2,0,z),P_(l/2+.15,.72,z*1.18),P_(-l/2-.2,.80,z*1.18),L.boards,b);for(let i=0;i<6;i++){const x=-l/2+.15+(l-.3)*i/5;k.beam(P_(x,-.05,z*1.03),P_(x,.80,z*1.22),.07,L.boards,t)}k.beam(P_(-l/2-.2,.80,z*1.19),P_(l/2+.15,.73,z*1.19),.09,L.boards,t)}k.face(P_(-l/2,.02,-w/2),P_(l/2,.02,-w/2),P_(l/2,.02,w/2),P_(-l/2,.02,w/2),L.boards,t);k.face(P_(-l/2,0,-w/2),P_(-l/2,0,w/2),P_(-l/2-.2,.80,w*.59),P_(-l/2-.2,.80,-w*.59),L.boards,b)
 for(let i=0;i<5;i++){if(i===3)continue;const x=-l/2+.3+(l-.6)*i/4,n=low?6:12,e=(j:number):P=>{const a=j/n*PI;return P_(x+.03*sin(a),.55+1.62*sin(a)**.8,w*.60*cos(a))};for(let j=0;j<n;j++)k.beam(e(j),e(j+1),.05,L.boards,tone(t,1.15))}
 // Rags of the cover are left on the last hoop.
 if(!low)for(let i=0;i<7;i++){const a=(.18+.10*i)*PI,x=-l/2+.3,p=P_(x,.55+1.62*sin(a)**.8,w*.60*cos(a)),o=.35+.35*q();k.tri(p,P_(x+.02,.55+1.62*sin(a+.3)**.8,w*.60*cos(a+.3)),[p[0]+o*.8,p[1]-o,p[2]*1.05],L.plain,[.50,.47,.38],[0,0],[1,0],[0,1],.8+.3*q())}
 for(const x of [-1.55,1.65])k.beam([x,tilt(x)-.22,-.95],[x,tilt(x)-.22,.95],.14,L.boards,t);k.beam([-1.7,g+.72,0],[2.0,g+.86,0],.11,L.boards,t);wheel(k,-1.55,at(-1.55,.95)+.68,.95,.70,t,{spokes:14,low,tyre:rust});wheel(k,1.65,at(1.65,.95)+.54,.95,.56,t,{spokes:12,low,tyre:rust});wheel(k,1.65,at(1.65,-.95)+.54,-.95,.56,t,{spokes:12,low,tyre:rust});put(k,-2.9,at(-2.9,1.25)+.06,1.35,.5,1,o=>wheel(o,0,.66,0,.70,t,{spokes:14,low,tyre:rust}),-.28)
 limb(k,[[2.0,g+.70,0],[3.6,g+.46,.15],[5.3,at(5.3,.3)+.06,.3]],.07,.05,low?5:7,t);k.beam([3.1,g+.52,-.7],[3.3,g+.50,.95],.08,L.boards,t);cask(k,.2,g+.45,w/2+.28,.24,.62,low?8:12,[.25,.20,.145]);k.box(-.2,tilt(-.2)+.30,0,.8,.5,.7,L.boards,fresh,.2)
 for(let i=0;i<(low?0:60);i++){const x=(q()-.5)*6.4,z=(q()<.5?-1:1)*(.3+1.3*q());blades(k,x,at(x,z)-.04,z,.55+.5*q(),q()<.6?[.14,.18,.045]:[.33,.29,.12],q,6)}for(let i=0;i<(low?0:15);i++){const x=(q()-.5)*7,z=(q()<.6?1:-1)*(1.2+1.1*q()),y=at(x,z),c:C=([[.20,.13,.52],[.33,.14,.46],[.55,.24,.42]] as C[])[i%3];for(let j=0;j<5;j++)k.tuft(x,y+.34+j*.10,z,.075-.010*j,c,i*3+j,1.1);fern(k,x,y,z,.26,[.065,.125,.035],q,6)}
}
void hypot;void gold;void oak;void steps;void oldWall;void sweep

export const kentucky:readonly Place[]=[
 {name:'Spring house',size:1.35,part:.050,off:[15,26],room:7,build:springHouse,tall:5,trees:[['oak2+',-7.5,-5.5,17]],path:[0,7]},
 {name:'Tobacco barn',size:1.15,part:.165,off:[27,46],room:17,build:tobaccoBarn,tall:12,far:800,turn:.42,path:[0,13]},
 {name:'Covered bridge',part:0,ford:[0,46],across:true,room:15,build:coveredBridge,tall:7,far:700},
 {name:'Gate with four boards',size:1.25,part:.375,gate:7,room:0,build:boardGate,tall:4},
 {name:'Stallion barn',size:1.15,part:.945,off:[62,100],room:19,build:stallionBarn,tall:12,far:1100,turn:.22,path:[0,17],trees:[-1,1].flatMap(e=>[23,33,43].map((z,i)=>[i%2?'oak1+':'oak0+',e*(9.4+.6*(i%2)),z+(e>0?2:0),15.5+i%2] as Own))},
 {name:'House with the columns',size:1.25,part:.52,great:true,off:[66,115],room:21,build:columnHouse,tall:15,far:1200,path:[0,15],trees:[-1,1].flatMap(e=>[-2,13,27,41].map((z,i)=>[i%2?'oak1+':'oak0+',e*(24+(i===0?1:0)-i*.8),z,16.5] as Own))},
 {name:'Wind pump',size:1.25,part:.66,off:[17,30],room:8,build:windPump,tall:12,far:700},
 {name:'Lower barn',size:1.05,part:.78,off:[30,52],room:17,build:tobaccoBarn,tall:12,far:800,turn:-.35}
]
export const flathead:readonly Place[]=[
 {name:'Gate with antlers',size:1.12,part:.052,gate:7,room:0,build:antlerGate,tall:7,far:600},
 {name:'Old waggon',size:1.5,part:.155,off:[11,19],room:6,build:oldWaggon,tall:3.5,turn:.5},
 {name:'Canoe and camp',size:1.4,part:0,ford:[0,34],bank:4,room:9,build:canoeCamp,tall:3},
 {name:'Hay derrick',size:1.2,part:.39,off:[17,32],room:11,build:hayDerrick,tall:11,far:700,turn:.25},
 {name:'Fire lookout',size:1.15,part:.545,great:true,off:[60,150],room:13,build:fireLookout,tall:19,far:1200},
 {name:'Second derrick',size:1.2,part:.785,off:[19,36],room:11,build:hayDerrick,tall:11,far:700,turn:-.3},
 {name:'Cabin under turf',size:1.3,part:.68,off:[19,34],room:11,build:logCabin,tall:5.5,far:600,turn:.35,path:[0,7],smoke:[-4.5,5.3,-.2]},
 {name:'Wind pump',size:1.25,part:.90,off:[17,30],room:8,build:windPump,tall:12,far:700}
]
