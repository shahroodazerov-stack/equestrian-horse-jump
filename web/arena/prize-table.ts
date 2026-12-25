// The table with the prizes: a cloth that came folded and hangs to the ground in folds,
// what the class is named after, two small copies for the others, a rug for the horse,
// rosettes laid out in their order. The palace in Paris has its own (palais-prize.ts) and
// takes the cloth and the silver from here.
import {Craft,M,type Mat,type P2} from './fences-craft'
const {PI,sin,cos,min,abs}=Math
const sides=(fn:(s:number)=>void)=>{fn(-1);fn(1)}
export const silver=M('zinc',0xe6e4dc,{rough:.13,metal:1,wear:.05}),brass=M('brass',0xb98d45,{rough:.3,metal:1,wear:.35}),crystal=M('glaze',0xdfeaec,{rough:.05,metal:.35,wear:0})
const gold=M('brass',0xd8b268,{rough:.16,metal:1,wear:.05}),plinth=M('oak',0x2a1710,{rough:.25,wear:.1})
// Washed and ironed: nothing of the ring sticks to it yet.
export const linen=(c=0xece7da)=>M('canvas',c,{rough:.92,wear:0,size:.8})
export function draped(k:Craft,m:Mat,W:number,D:number,h:number){
 const crease=(u:number,v:number)=>.0045*(Math.exp(-((sin(u*4*PI)/.10)**2))+Math.exp(-((sin(v*2*PI)/.10)**2)));k.skin(m,k.low?4:36,k.low?2:16,(u,v)=>[(u-.5)*W,h+crease(u,v),(.5-v)*D],{t:.004,back:false,scale:[W,D],shade:(u,v)=>1-14*crease(u,v)})
 const P=2*(W+D),n=k.low?44:120,at=(t:number):[number,number,number,number]=>{let q=((t%1)+1)%1*P;for(const [len,ax,az,nx,nz,dx,dz] of [[W,-W/2,D/2,0,1,1,0],[D,W/2,D/2,1,0,0,-1],[W,W/2,-D/2,0,-1,-1,0],[D,-W/2,-D/2,-1,0,0,1]]){if(q<=len)return [ax+dx*q,az+dz*q,nx,nz];q-=len}return [-W/2,D/2,0,1]}
 // Folds begin at the edge as nothing and stand widest at the floor. In between lies shade.
 const wave=(q:number)=>.65*sin(q*9.5+1.4*sin(q*2.3))+.35*sin(q*21)
 k.skin(m,n,k.low?2:6,(u,v)=>{const [px,pz,nx,nz]=at(u),q=u*P,corner=Math.exp(-((min(abs(((q+.001)%P)),abs(q-W),abs(q-W-D),abs(q-2*W-D),P-q)/.16)**2)),f=(1-v)*(.052*wave(q)+.075*corner);return [px+nx*(.004+f+.02*(1-v)),.012+(h-.012)*v+.010*sin(q*5)*(1-v),pz+nz*(.004+f+.02*(1-v))]},{t:.004,back:false,scale:[P,h],shade:(u,v)=>(.74+.26*v)*(1+.27*(1-v*.8)*wave(u*P))})
}
export const cup=(k:Craft,x:number,z:number,s:number,y:number,ry:number,m:Mat=silver)=>k.in(x,y,z,()=>{
 const n=k.low?10:22;k.turn(plinth,[[.075,0],[.078,.008],[.066,.040],[0,.041]],0,0,0,{n:k.low?8:20});k.turn(m,k.low?[[.052,.041],[.018,.075],[.014,.130],[.040,.155],[.088,.275],[.100,.310],[.082,.275],[0,.18]]:[[.052,.041],[.050,.055],[.018,.075],[.014,.105],[.022,.118],[.014,.130],[.040,.155],[.075,.205],[.088,.275],[.094,.305],[.100,.310],[.094,.312],[.082,.275],[.06,.21],[0,.18]],0,0,0,{n})
 sides(e=>k.bar(m,[[e*.080,.285],[e*.125,.295],[e*.140,.250],[e*.115,.205],[e*.066,.190]],0,.010,.008))
},{s,ry})
// A tall vessel cut in facets, on a foot of silver.
export const great=(k:Craft,x:number,y:number,z:number)=>k.in(x,y,z,()=>{
 k.turn(M('oak',0x1f1410,{rough:.2,wear:.1}),[[.115,0],[.118,.010],[.105,.055],[0,.056]],0,0,0,{n:8});k.turn(silver,[[.078,.056],[.074,.075],[.030,.095],[.022,.120],[.034,.135],[.024,.150]],0,0,0,{n:k.low?12:22})
 for(const [m,p] of [[crystal,[[.024,.150],[.030,.165],[.016,.190],[.020,.215],[.060,.250],[.098,.330],[.108,.430],[.100,.520],[.112,.560]]],[M('glaze',0xf4fbfc,{rough:.03,metal:.5,wear:0}),[[.112,.560],[.106,.561],[.094,.520],[.100,.430],[.090,.335],[.050,.262],[0,.250]]]] as [Mat,P2[]][])k.turn(m,p,0,0,0,{n:k.low?8:12})
 for(let i=0,n=k.low?0:12;i<n;i++){const a=(i+.5)*2*PI/n;k.rod(crystal,[.062*cos(a),.255,.062*sin(a)],[.112*cos(a+.26),.430,.112*sin(a+.26)],.0035,.0035,4)}
},{ry:.2})
export const rosette=(k:Craft,x:number,z:number,y:number,a:number,b:number,ry:number)=>k.in(x,y,z,()=>{const A=M('canvas',a,{rough:.6,wear:0}),B=M('canvas',b,{rough:.6,wear:0}),n=k.low?9:22;for(const [m,r0,r1,h] of [[A,.024,.062,.006],[B,.016,.043,.012]] as const)k.skin(m,k.low?n:n*2,1,(u,v)=>{const t=2*PI*u,r=r0+(r1-r0)*v;return [r*cos(t),h+.004*sin(t*n)*v,r*sin(t)]},{t:.001,back:!k.low,scale:[.3,.05]});k.turn(brass,[[.022,.014],[.018,.019],[0,.020]],0,0,0,{n:k.low?7:14});for(const e of [-1,1])k.skin(e>0?A:B,2,k.low?2:5,(u,v)=>[.013*e+(u-.5)*.022+.022*e*v,.004+.003*sin(v*7+e),.045+.135*v],{t:.001,back:!k.low,scale:[.03,.14]})},{ry})
// ---- what else a club gives ----
// A cup with a lid that is only taken off to drink from it.
const lidded=(k:Craft,x:number,y:number,z:number,m:Mat)=>k.in(x,y,z,()=>{
 const n=k.low?12:26;k.turn(plinth,[[.13,0],[.135,.012],[.120,.030],[.112,.085],[0,.086]],0,0,0,{n:k.low?8:24});for(let i=0,q=k.low?0:7;i<q;i++){const a=PI*(.18+.64*i/(q-1));k.in(.1165*cos(a),.055,.1165*sin(a),()=>k.box(silver,0,0,0,.028,.022,.003,{b:0}),{ry:PI/2-a})}
 k.turn(m,[[.085,.086],[.082,.104],[.034,.128],[.022,.165],[.036,.180],[.022,.196],[.046,.222],[.104,.285],[.128,.375],[.124,.445],[.136,.470],[.137,.480],[.112,.500],[.070,.535],[.026,.552],[.016,.565],[.028,.585],[.020,.610],[0,.618]],0,0,0,{n})
 sides(e=>k.bar(m,[[e*.118,.440],[e*.165,.475],[e*.196,.435],[e*.180,.370],[e*.135,.325],[e*.105,.300]],0,.014,.012))
},{ry:.25})
// A shallow bowl on a stem: older than the club.
const bowl=(k:Craft,x:number,y:number,z:number,m:Mat)=>k.in(x,y,z,()=>{
 k.turn(plinth,[[.14,0],[.145,.010],[.130,.060],[0,.061]],0,0,0,{n:k.low?8:24});k.turn(m,[[.096,.061],[.090,.080],[.036,.100],[.026,.150],[.044,.172],[.026,.192],[.070,.215],[.178,.262],[.226,.325],[.236,.332],[.222,.330],[.170,.274],[.060,.232],[0,.228]],0,0,0,{n:k.low?14:30})
 for(let i=0,q=k.low?0:14;i<q;i++){const a=i*2*PI/q;k.ball(m,.202*cos(a),.292,.202*sin(a),.011,5)}
})
// A plate leaning on two pegs, its rim beaten.
const plate=(k:Craft,x:number,y:number,z:number,m:Mat,s=1)=>k.in(x,y,z,()=>{k.box(plinth,0,.012,.02,.20,.024,.13,{b:.004});sides(e=>k.box(plinth,e*.06,.035,.06,.014,.026,.012,{b:.003}));k.in(0,.176,.004,()=>k.turn(m,[[0,.006],[.100,.006],[.108,.013],[.146,.018],[.150,.014],[.104,.002],[0,.001]],0,0,0,{n:k.low?14:32,rx:PI/2}),{rx:-.24})},{s,ry:.12})
// The rug of the winner, folded by the groom and not by a shop.
const rug=(k:Craft,x:number,y:number,z:number,a:number,b:number)=>k.in(x,y,z,()=>{for(let i=0;i<3;i++){const o=.006*sin(i*2.4+1),d=.30-.012*i;k.skin(M('canvas',a,{rough:.95,wear:0}),k.low?3:8,k.low?6:12,(u,v)=>{const t=PI*(v*1.5-.25),e=v<.22?0:v>.78?1:(v-.22)/.56,r=.021;return [(u-.5)*(.44-.008*i)+o,.021+.041*i+r*cos(PI*e)+.002*sin(u*9+i),v<.22?-d/2+d*v/.22:v>.78?d/2-d*(v-.78)/.22:d/2+r*sin(PI*e)+0*t]},{t:.003,scale:[.44,.7]});k.box(M('canvas',b,{rough:.8,wear:0}),o,.021+.041*i,d/2+.0225,.436,.012,.003,{b:0})}},{ry:-.16})
const cooler=(k:Craft,x:number,y:number,z:number)=>k.in(x,y,z,()=>{k.turn(silver,[[.075,0],[.078,.01],[.100,.19],[.108,.195],[.100,.198],[.092,.17]],0,0,0,{n:k.low?10:22});k.in(.02,.06,0,()=>{k.turn(M('glaze',0x1c3324,{rough:.10,wear:0}),[[.044,0],[.044,.14],[.018,.22],[.016,.25]],0,0,0,{n:k.low?7:16});k.turn(brass,[[.0185,.21],[.019,.29],[.021,.30],[0,.318]],0,0,0,{n:k.low?6:12})},{rz:-.30,rx:.1})})
// Cloth takes the colour of the poles two baths darker.
const bath=(c:number)=>{const f=(s:number)=>Math.round((c>>s&255)*.62+((c>>16&255)+(c>>8&255)+(c&255))*.035)<<s;return f(16)|f(8)|f(0)}
const pale=(c:number)=>(c>>16&255)+(c>>8&255)+(c&255)>560
// Every club has its own cloth and its own silver, and puts them down in its own order. No
// two of the thirty-one are the same, and none is counted out with a ruler.
export function clubTable(k:Craft,site:number,[a,b,c]:readonly number[]){
 const W=2.14,D=.76,h=.77,dye=bath(pale(a)?pale(b)?c:b:a),other=pale(b)?b:pale(c)?c:0xf0eadc,way=site%2?1:-1,f=(site*7+(site>>2))%4,metal=site%3===1?gold:silver
 draped(k,linen([0xece7da,0xe6e4de,0xefe6d0][site%3]),W,D,h)
 // A breadth of cloth in the colours of the club, laid across and not quite straight.
 const x0=way*(.16+.05*(site%4)),w=.50+.06*(site%3),m=M('canvas',dye,{rough:.85,wear:0,size:.6}),drop=.30+.05*(site%3),half=D/2+.012,L=2*(half+drop),lay=(v:number):[number,number]=>{const q=v<1/3?-half-drop*(1-3*v):v>2/3?half+drop*(3*v-2):half*(6*v-3);return abs(q)<half?[h+.010,-q]:[h+.010-(abs(q)-half),-Math.sign(q)*(half+.012+.10*(abs(q)-half))]}
 for(const [e0,e1,mat] of [[-.5,.5,m],[-.56,-.5,M('canvas',other,{rough:.8,wear:0})],[.5,.56,M('canvas',other,{rough:.8,wear:0})]] as const)k.skin(mat,e1-e0>.5?k.low?4:12:1,k.low?6:24,(u,v)=>{const e=e0+(e1-e0)*u,[y,z]=lay(v),s=Math.max(0,h-y);return [x0+w*e+.05*way*(v-.5),y,z+Math.sign(z)*(.020*sin(e*14+site)*s/.35)]},{t:.003,back:false,scale:[w*(e1-e0),L],shade:(u,v)=>{const s=Math.max(0,h-lay(v)[0]);return 1+.30*s*sin((e0+(e1-e0)*u)*14+site)-.25*s}})
 const top=h+.012,X=x0-.02*way
 if(f===0)lidded(k,X,top,-.04,metal);else if(f===1)bowl(k,X,top,-.02,metal);else if(f===2)great(k,X,top,-.03);else{cup(k,X,-.05,1.62,top,.3,metal)}
 // The copies stand together on one side, the smaller one further forward.
 if(f===1){plate(k,X+way*.46,h+.004,-.10,metal,1.05);plate(k,X+way*.76,h+.004,.02,metal,.82)}else{cup(k,X+way*.40,-.09,.92,h+.004,.5,metal);cup(k,X+way*.63,.05,.72,h+.004,-.35,metal)}
 rug(k,x0-way*.86,h+.003,-.06,dye,other)
 const win=[0xb01c2a,0x1f4a8c,0xe9e4d6,0x2f6b43,0xd9b43c],n=3+site%2;for(let i=0;i<n;i++)rosette(k,x0-way*(.42+.125*i)-(i===2?.015:0),.20+.012*sin(i*2.7+site),h+.006,win[i],i===2?0xb01c2a:0xf0eadc,.16*sin(i*1.9+site))
 if(site%3===0)cooler(k,x0-way*.50,h+.004,-.17);else if(site%3===1){k.box(M('plaster',0xf0ecdf,{wear:.1}),x0-way*.48,h+.010,-.14,.148,.012,.21,{b:.001,ry:.35});k.box(M('oak',0x6a3a1c,{rough:.3}),x0-way*.44,h+.021,-.14,.010,.009,.14,{b:.003,ry:-.5})}
 // The box it all came in stands under the table and looks out at one end.
 k.box(M('oak',0x3a3f45,{rough:.6,wear:.6}),-way*(W/2+.16),.15,-.12,.34,.30,.46,{b:.012,ry:.2});k.box(silver,-way*(W/2+.16),.225,-.12,.346,.010,.466,{b:0,ry:.2})
}
