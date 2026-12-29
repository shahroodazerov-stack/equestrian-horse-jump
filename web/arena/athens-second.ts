// The second stand of Markopoulo from behind, as one sees it over the bank from the lawn: it looks away from us into a ring of sand.
// Measured from a photograph taken high in the great stand: struts every 6.46 m that lean in to the edge of the roof, a ledge along the
// top of the seats with sky above it, piers with dark recesses, a white portal, two open flights of stairs.
import type {Body,P3} from './body'
import {hash} from './athens-plan'
import {paint} from './surfaces'

export function second(b:Body,low:boolean){
 const x0=-130,x1=-90.6,z0=57.5,z1=135,y=4.75,n=12,step=(z1-z0)/n,round=low?4:6
 const rib=paint('steel',0xd8c9ae),sheet=paint('sheet',0xf1f2ef),under=paint('sheet',0xb9a585),pale=paint('concrete',0xcbc3b2),grey=paint('concrete',0xaca596),white=paint('concrete',0xe6e2d8),truss=paint('steel',0x9d8a70),dark=paint('render',0x35383a),deep=paint('render',0x1e2123),glass=paint('glass',0x35444c),rail=paint('zinc',0xa9adad)
 // How high the roof lies over a line along the stand: it climbs from its back edge to the front, away from us.
 const roof=(x:number)=>y+18.9+2.65*(x1-x)/(x1-x0)
 // ---- the roof
 b.quad(sheet,[x1,roof(x1)+.1,z1],[x1,roof(x1)+.1,z0],[x0,roof(x0)+.1,z0],[x0,roof(x0)+.1,z1],[0,0,1])
 b.quad(under,[x0,roof(x0)-.02,z1],[x0,roof(x0)-.02,z0],[x1,roof(x1)-.02,z0],[x1,roof(x1)-.02,z1],[0,0,1])
 b.bar(rib,[x1+.05,roof(x1)-.03,z0-.1],[x1+.05,roof(x1)-.03,z1+.1],.16,.34);b.bar(rib,[x0,roof(x0),z0-.1],[x0,roof(x0),z1+.1],.14,.3)
 for(const z of [z0,z1])b.bar(rib,[x1,roof(x1),z],[x0,roof(x0),z],.12,.26)
 if(!low)for(let i=1;i<10;i++){const x=x1+(x0-x1)*i/10;b.bar(truss,[x,roof(x)-.12,z0],[x,roof(x)-.12,z1],.09,.16,false)}
 for(let i=0;i<=n;i++){
  const z=z0+step*i,head:P3=[-97.1,y+16.1,z],inner:P3=[-112.4,roof(-112.4)-3.7,z]
  // The strut stands on a block out on the paving and leans in. From its head arms go up to the roof, and a tube back over the seats.
  b.pipe(rib,[[-92.2,y+.35,z],head],.21,low?5:8);b.slab(grey,-92.1,y+.1,z,1.5,.7,1.3,'b')
  b.pipe(truss,[head,[x1,roof(x1)-.15,z]],.12,round);b.pipe(truss,[head,[-104.4,roof(-104.4)-.15,z]],.1,round);b.pipe(truss,[head,inner,[x0+7,roof(x0+7)-.3,z]],.13,round)
  b.pipe(truss,[inner,[-104.4,roof(-104.4)-.15,z]],.08,round);b.pipe(truss,[inner,[-118.5,roof(-118.5)-.15,z]],.09,round);b.pipe(truss,[inner,[-112.4,roof(-112.4)-.1,z]],.07,round)
  if(i<n&&!low){const e=z+step/2,w=head[1];
   // Between two frames hang three rafters with a tube under each, and lattice runs along the middle of the depth: from the lawn it is a brown thicket.
   for(const k of [.25,.5,.75]){const c=z+step*k;b.bar(truss,[x1,roof(x1)-.2,c],[x0,roof(x0)-.2,c],.08,.2,false);b.pipe(truss,[[-93.8,roof(-93.8)-1.1,c],[-104.4,roof(-104.4)-1.9,c],[-118.5,roof(-118.5)-1.5,c]],.055,4)}
   for(const [x,d] of [[-93.8,1.1],[-104.4,1.9],[-118.5,1.5]] as const){b.pipe(truss,[[x,roof(x)-d,z],[x,roof(x)-d,z+step]],.06,4);for(let k=0;k<4;k++)b.pipe(truss,[[x,roof(x)-d,z+step*(k+(k%2?1:0))/4],[x,roof(x)-.15,z+step*(k+(k%2?0:1))/4]],.045,3)}
   for(const c of [z,z+step])b.pipe(truss,[[head[0],w,c],[-93.4,roof(-93.4)-.15,e]],.065,4);b.pipe(truss,[[head[0],w,z],[head[0],w,z+step]],.065,4);b.pipe(truss,[[inner[0],inner[1],z],[inner[0],inner[1],z+step]],.08,4);b.pipe(truss,[[inner[0],inner[1],z],[-108.6,roof(-108.6)-.15,e],[inner[0],inner[1],z+step]],.06,4)}
  // Dark pipes for the rain run down two of the struts.
  if(i===2||i===9)for(const e of [.32,.5])b.pipe(deep,[[-93.5,y+4.8,z+e],[head[0]+.2,head[1]-.5,z+e]],.1,round)
 }
 // ---- the house under the seats
 const X=-101,B=-103.4,E0=53.7,E1=126.1,ground=y-.4,shelf=y+10.2,top=y+12.4
 // What one sees between the piers: the floor of the upper storey with a parapet, and dark behind.
 b.quad(dark,[B,ground,E1],[B,ground,E0],[B,shelf,E0],[B,shelf,E1],[0,0,1]);b.slab(pale,X-.9,y+6.05,(E0+E1)/2,1.9,1.8,E1-E0,'l');b.quad(deep,[B,shelf-.01,E1],[B,shelf-.01,E0],[X,shelf-.01,E0],[X,shelf-.01,E1],[0,0,1])
 // The ledge: the back of the last row, its joints and what the rain has drawn on it.
 for(let i=0;i<11;i++){const a=E0+(E1-E0)*i/11,c=E0+(E1-E0)*(i+1)/11,g=.95+.09*hash(i,31);b.hue=[g,g,g];b.slab(pale,X-.35,(shelf+top)/2,(a+c)/2,.9,top-shelf,c-a-.03,i?'k':'');b.hue=undefined}
 // Piers: [from, to, how far they stand out].
 for(const [i,[a,c,o]] of ([[E0,54.9,.25],[60,61.5,.1],[66.6,67.4,0],[71.4,73.9,.15],[74.4,76.9,.05],[80.6,81.8,0],[84.8,86.6,.2],[88.3,90.6,.1],[110.4,113.4,.15],[115.6,117,0],[123,E1,.15]] as const).entries()){const g=.93+.12*hash(i,8);b.hue=[g,g,g];b.slab(i%3===1?grey:pale,(X+o+B)/2,(ground+shelf)/2,(a+c)/2,X+o-B,shelf-ground,c-a,'tbl');b.hue=undefined}
 // Between them: windows with frames, doors, and a wall that somebody has painted.
 for(const [a,c,h0,h1,k] of [[54.9,60,0,5.2,0],[61.5,66.6,.3,3.6,1],[67.4,71.4,0,3,2],[76.9,80.6,0,5.2,3],[81.8,84.8,0,2.9,2],[86.6,88.3,0,2.9,2],[107.2,110.4,0,5.2,0],[113.4,115.6,0,2.9,2],[117,123,.2,3.5,1]] as const){const x=X-.75
  if(k===1){b.quad(glass,[x,y+h0,c],[x,y+h0,a],[x,y+h1,a],[x,y+h1,c],[0,0,1]);for(let i=0;i<=4;i++)b.bar(rail,[x+.05,y+h0,a+(c-a)*i/4],[x+.05,y+h1,a+(c-a)*i/4],.08,.08,false);b.bar(rail,[x+.05,y+2.3,a],[x+.05,y+2.3,c],.08,.08,false);b.quad(pale,[x-.02,y+h1,c],[x-.02,y+h1,a],[x-.02,y+5.2,a],[x-.02,y+5.2,c],[0,0,1])}
  else if(k===2)b.quad(deep,[x,ground,c],[x,ground,a],[x,y+h1,a],[x,y+h1,c],[0,0,1])
  else b.quad(k?white:grey,[x-.4,ground,c],[x-.4,ground,a],[x-.4,y+h1,a],[x-.4,y+h1,c],[0,0,1])}
 // Openings of the upper storey: some have a wall set back, others look straight through to the light over the sand.
 for(const [a,c] of [[61.5,66.6],[76.9,80.6],[113.4,115.6]] as const)b.quad(grey,[X-1.7,y+6.9,c],[X-1.7,y+6.9,a],[X-1.7,shelf,a],[X-1.7,shelf,c],[0,0,1])
 // ---- the white portal, a storey higher than the ledge, with a deep opening
 {const P=X+.7,a=91.2,c=107.2,o0=94.2,o1=104.4,h=y+16.1,m=y+9.95;b.slab(white,(P+B)/2,(ground+h)/2,(a+o0)/2,P-B,h-ground,o0-a,'b');b.slab(white,(P+B)/2,(ground+h)/2,(o1+c)/2,P-B,h-ground,c-o1,'b');b.slab(white,(P+B)/2,(m+h)/2,(o0+o1)/2,P-B,h-m,o1-o0,'kf')
  b.quad(white,[X-1.1,ground,o1],[X-1.1,ground,o0],[X-1.1,y+6.95,o0],[X-1.1,y+6.95,o1],[0,0,1]);b.quad(deep,[X-1.05,ground,99.6],[X-1.05,ground,97.2],[X-1.05,y+2.75,97.2],[X-1.05,y+2.75,99.6],[0,0,1]);b.slab(grey,X-1.4,y+6.95,(o0+o1)/2,.8,.14,o1-o0,'')}
 // Rooms on the ledge: the one for the commentary and one for the plant, with a handrail before them.
 for(const [a,c,h,m] of [[73.9,91.1,2.75,grey],[107.3,116,2.75,pale]] as const){b.slab(m,-104.4,top+h/2-.1,(a+c)/2,4.6,h,c-a,'b');b.quad(deep,[-102.08,top,a+3.4],[-102.08,top,a+1.9],[-102.08,top+2.1,a+1.9],[-102.08,top+2.1,a+3.4],[0,0,1]);b.slab(rail,-102,top+2.2,c-3.2,.3,.7,1.5,'')}
 // Piers that carry the roof stand on the ledge, with sky between them.
 for(const z of [54.3,60.8,67,72.9,122.6,125.6]){b.slab(grey,-103.2,top+1.65,z,.95,3.3,.95,'tb');b.bar(rib,[-103.2,top+3.2,z],[-104.4,roof(-104.4)-.2,z],.14,.14,false)}
 const bars=(pts:readonly P3[],gap:number)=>{for(const h of [1.02,.55])b.pipe(rail,pts.map(p=>[p[0],p[1]+h,p[2]] as P3),.03,low?3:4);for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],l=Math.hypot(p[0]-q[0],p[2]-q[2]),k=Math.max(1,Math.round(l/(low?gap*3:gap)));for(let j=0;j<=k;j++){const t=j/k,at=(u:0|1|2)=>p[u]+(q[u]-p[u])*t;b.pipe(rail,[[at(0),at(1),at(2)],[at(0),at(1)+1.02,at(2)]],.022,3)}}}
 bars([[X-.1,top,E0+.4],[X-.1,top,91.1]],1.6);bars([[X-.1,top,107.3],[X-.1,top,E1-.4]],1.6)
 // ---- two flights of stairs between the struts, each a slab with steps on it and a wall for a rail
 for(const [zf,zt] of [[92.3,84.8],[79.6,72.2]] as const){const xa=-98.2,xb=-96.3,h=y+7.2,m=low?6:20;b.bar(pale,[(xa+xb)/2,ground+.1,zf],[(xa+xb)/2,h-.3,zt],xb-xa,.34);for(const x of [xa,xb])b.bar(white,[x,ground+.95,zf],[x,h+.6,zt],.12,.95);for(let i=0;i<m;i++)b.slab(grey,(xa+xb)/2,ground+.25+(h-ground)*(i+.5)/m-.1,zf+(zt-zf)*(i+.5)/m,xb-xa,.17,.34,'b');b.slab(pale,-98.9,h-.15,zt-1,5.2,.34,2.2,'');b.slab(pale,-97.4,(ground+h)/2-.15,zt-1.4,.5,h-ground-.3,.5,'tb')}
 // ---- the seats go down on the far side: the sloping beam at each end, the shade under it, the low wall of the yard
 for(const [z,e] of [[E0,-1],[E1,1]] as const){const f=[[X,top],[-128.6,y+.7],[-128.6,y-.6],[X,shelf]] as const,q=(i:number,k=0):P3=>[f[i][0],f[i][1],z+e*k];b.leaf(pale,q(0,.3),q(1,.3),q(2,.3),q(3,.3));b.quad(pale,...(e>0?[q(0,.3),q(0,-.3),q(1,-.3),q(1,.3)]:[q(0,-.3),q(0,.3),q(1,.3),q(1,-.3)]) as [P3,P3,P3,P3],[1,0,0]);b.leaf(deep,[X,ground,z-e*.4],[-124.6,ground,z-e*.4],[-124.6,y+.4,z-e*.4],[X,shelf,z-e*.4]);for(const x of [-108.5,-115.5]){const h=shelf-.427*(X-x)+.4;b.slab(pale,x,(ground+h)/2,z,.8,h-ground,.6,'tb')}}
 b.leaf(paint('fibre',0x2d5a94),[-101.6,top-.4,E1],[-101.6,top-.4,E0],[-128,y+.75,E0],[-128,y+.75,E1],[0,0,1])
 // A white wall runs on from there and hides the yard of the training ring, with a flight of steps up to the first row before it.
 b.slab(white,-130.5,y+3,53.4,29,6.4,.35,'b');b.slab(pale,-130.5,y+6.28,53.4,29.2,.14,.55,'');{const m=low?5:16;for(let i=0;i<m;i++){const h=4.6*(i+1)/m;b.slab(grey,-107.5-9*(i+.5)/m,ground+h/2,51.9,9/m+.02,h,2,'bk')}b.leaf(white,[-107.2,ground,50.8],[-116.6,ground,50.8],[-116.6,y+5.2,50.8],[-107.2,y+.9,50.8])}
}
