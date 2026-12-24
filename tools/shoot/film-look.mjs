// Reads the track beside a film (film.mjs) and says how smoothly the lens moved.
//   node tools/shoot/film-look.mjs FILM.json
// A thing that moves evenly has the same step from picture to picture. What is printed
// is the change of that step, in pixels of a picture 480 lines high: rms, the largest,
// and its tick. Above 1.5 the stands visibly twitch. The horse may do more, he works.
// ground: the change of the speed over the ground from one picture to the next, m/s.
import {readFileSync} from 'node:fs'
const t=JSON.parse(readFileSync(process.argv[2],'utf8')),{sin,cos,hypot,tan,PI}=Math
const shot=({pos,at,fov,roll=0},p)=>{
 const h=hypot(at[0],at[2]),r=[-at[2]/h,0,at[0]/h],u=[0,0,0],c=cos(roll),k=sin(roll)
 u[0]=r[1]*at[2]-r[2]*at[1];u[1]=r[2]*at[0]-r[0]*at[2];u[2]=r[0]*at[1]-r[1]*at[0]
 const d=p.map((v,i)=>v-pos[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x=dot(d,r),y=dot(d,u),z=dot(d,at),f=240/tan(fov*PI/360)
 return [(x*c+y*k)/z*f,-(y*c-x*k)/z*f]
}
const say=(name,list)=>{let top=0,at=0,sum=0;list.forEach(([v,tick])=>{sum+=v*v;if(v>top){top=v;at=tick}});console.log(name.padEnd(8),'rms',(sum/list.length)**.5>=.01?((sum/list.length)**.5).toFixed(2):0,'largest',top.toFixed(1),'at',at)}
const stands=[],horse=[],ground=[]
for(let i=1;i+1<t.length;i++){
 const q=t[i],h=hypot(q.at[0],q.at[2]),far=[q.pos[0]+q.at[0]/h*90,6,q.pos[2]+q.at[2]/h*90],step=(p)=>{const [a,b,c]=[-1,0,1].map(k=>shot(t[i+k],p(t[i+k])));return hypot(a[0]-2*b[0]+c[0],a[1]-2*b[1]+c[1])}
 stands.push([step(()=>far),q.t]);horse.push([step(({s})=>[s[1],s[33]+1.2+s[17],-s[2]]),q.t])
 const go=k=>hypot(t[i+k].pos[0]-t[i+k-1].pos[0],t[i+k].pos[2]-t[i+k-1].pos[2])*120/(t[i+k].t-t[i+k-1].t)
 ground.push([Math.abs(go(1)-go(0)),q.t])
}
say('stands',stands);say('horse',horse);say('ground',ground)
