import {trees,rise} from '../../web/arena/rome-ground'
const C=[58.9,8.92,-112.39],dx=19.84-58.9,dz=-66.84+112.39,n=Math.hypot(dx,dz),d=[dx/n,dz/n],R=[-d[1],d[0]],f=3350
const L=trees().map((p:any)=>{const u=p.x-C[0],v=p.z-C[2],z=u*d[0]+v*d[1],x=699.5+f*(u*R[0]+v*R[1])/z,y=(h:number)=>430-f*(h-C[1])/z,g=rise(p.x,p.z);return {k:p.kind,n:p.name,s:+(-20-p.z).toFixed(0),t:+(.5-p.x).toFixed(0),x:Math.round(x),w:Math.round(2*p.w*f/z),top:Math.round(y(g+p.h)),foot:Math.round(y(g)),z:Math.round(z),h:+p.h.toFixed(1),tint:+p.tint.toFixed(2)}}).filter((q:any)=>q.z>5&&q.x+q.w/2>0&&q.x-q.w/2<1400).sort((a:any,b:any)=>a.z-b.z)
for(const q of L)console.log(Object.values(q).join(' '))
