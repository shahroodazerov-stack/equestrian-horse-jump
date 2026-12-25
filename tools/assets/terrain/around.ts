// Do the mountains of web/wild-peaks.ts hold from every point of the ride?
//
//     npx tsx tools/assets/terrain/around.ts            looks and counts
//     npx tsx tools/assets/terrain/around.ts write      and writes public/land/*.bin again
//
// glacier.py and cones.py judge what can be seen from a handful of points. A rider who comes round the last bend
// looks along the mountains from the side: there the survey ended in a cliff with sky under it, and slopes that no
// one of those points had seen were left out. Here every way of every course is ridden, twelve metres at a time,
// once as the rider's camera sees it and once from the crane of the television.
// The ends of the survey sink into the plain, and everything is built that stands above the near hills from anywhere.
import {readFileSync,writeFileSync} from 'node:fs'
import {trails} from '../../../content/country'
import {relief} from '../../../web/wild-relief'
import {lands,surveyed} from '../../../web/wild-peaks'

const write=process.argv.includes('write'),smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
for(const c of trails){
 const own=lands[c.land!];if(!own)continue
 const file=`public/land/${own.file}.bin`,blob=readFileSync(file),raw=new Uint16Array(blob.buffer.slice(blob.byteOffset,blob.byteOffset+blob.length)),{cols,rows,h,seen}=surveyed(raw),r=relief(c)!,{span,near,far}=own,deep=Math.log(far/near)
 const [[cx,cv],[ax,av]]=own.from(r)!,n=Math.hypot(ax-cx,av-cv),ux=(ax-cx)/n,uv=(av-cv)/n
 // The last fifth on either side falls away in ribs, not along one line.
 // Once: what sank already is left alone.
 let cliff=-100;for(let j=0;j<rows;j++)cliff=Math.max(cliff,h[j*cols],h[j*cols+cols-1])
 if(own.ends&&cliff>-20)for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=Math.abs(i/(cols-1)*2-1),rib=.05*Math.sin(j*.31)+.035*Math.sin(j*.83+1.7)+.02*Math.sin(j*1.9+.6),k=smooth(.985,own.ends,a+rib*smooth(own.ends-.1,own.ends+.1,a)*smooth(1,.9,a)),l=j*cols+i;h[l]=-26+(h[l]+26)*k}
 const height=(s:number,t:number)=>{const x=(Math.atan2(t,s)/span+1)*.5*(cols-1),y=Math.log(Math.hypot(s,t)/near)/deep*(rows-1);if(x<0||y<0||x>=cols-1||y>=rows-1)return -100
  const i=x|0,j=y|0,f=x-i,g=y-j,k=j*cols+i;return (h[k]*(1-f)+h[k+1]*f)*(1-g)+(h[k+cols]*(1-f)+h[k+cols+1]*f)*g}
 const S=new Float32Array(cols*rows),Z=new Float32Array(cols*rows);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=(i/(cols-1)*2-1)*span,d=near*Math.exp(j/(rows-1)*deep);S[j*cols+i]=d*Math.cos(a);Z[j*cols+i]=d*Math.sin(a)}
 const view=new Uint8Array(cols*rows);let last=-1e9,run=0,eyes=0,holes=0,rays=0;const bad:string[]=[]
 c.route.forEach((p,m)=>{
  if(m)run+=Math.hypot(p[0]-c.route[m-1][0],p[1]-c.route[m-1][1]);if(run-last<12)return;last=run;eyes++
  for(const lift of [3.4,16]){const [x,v]=p,y=r.height(x,v)+lift,s0=(x-cx)*ux+(v-cv)*uv,t0=-(x-cx)*uv+(v-cv)*ux
  // The near hills, a value for each degree. Trees on them do not count.
  const hills=new Float32Array(360).fill(-.02);for(let a=0;a<360;a++){const cs=Math.cos(a*Math.PI/180),sn=Math.sin(a*Math.PI/180);for(let d=30;d<900;d*=1.045){const s=s0+d*cs,t=t0+d*sn,X=cx+ux*s-uv*t,V=cv+uv*s+ux*t;if(X<r.box.x||-V<r.box.y||X>r.box.x+r.box.z||-V>r.box.y+r.box.w)break;hills[a]=Math.max(hills[a],(r.height(X,V)-y)/d)}}
  const over=(s:number,t:number)=>{const a=(Math.atan2(t,s)*180/Math.PI+360)%360,i=Math.floor(a);return Math.min(hills[i],hills[(i+1)%360],hills[(i+359)%360])}
  // What is hidden from here and what is not.
  for(let k=0;k<view.length;k++){if(view[k])continue;const s=S[k]-s0,t=Z[k]-t0,d=Math.hypot(s,t),e=(h[k]+3-y)/d;if(e<over(s,t)-.004||h[k]<-20)continue
   let free=true;for(let u=.05;free&&u<.985;u+=.0155)free=height(s0+s*u,t0+t*u)-1.5<y+(h[k]+3-y)*u;if(free)view[k]=1}
  // And a fan of rays: does one that meets the mountain meet it where it is built? Does the mountain end in the air? (At the last ring it does, but that is a ridge like any other.)
  if(lift<4)for(let a=0;a<360;a+=1){const cs=Math.cos(a*Math.PI/180),sn=Math.sin(a*Math.PI/180);let top=hills[a],cut=0;rays++
   for(let d=60,was=-100;d<6200;d*=1.012){const g=height(s0+d*cs,t0+d*sn),e=(g-y)/d;if(e>top){top=e;if(was<-90&&g>30)cut=Math.max(cut,e)}else if(g<-90&&was>60&&(was-y)/d>=top-.004&&Math.hypot(s0+d*cs,t0+d*sn)<far*.985)cut=Math.max(cut,(was-y)/d);was=g}
   if(cut>Math.max(.03,hills[a]+.012)){holes++;if(bad.length<6)bad.push(`${run.toFixed(0)} m at ${a} deg ${(cut*57.3).toFixed(1)} high`)}}}
 })
 const grown=view.slice();for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(view[j*cols+i])for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(i+a>=0&&i+a<cols&&j+b>=0&&j+b<rows)grown[(j+b)*cols+i+a]=1
 const count=(a:ArrayLike<number>)=>{let n=0;for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){const k=j*cols+i;if(a[k]||a[k-1]||a[k-cols]||a[k-cols-1])n+=2}return n}
 let missing=0;for(let k=0;k<view.length;k++)if(view[k]&&!seen[k])missing++
 console.log(c.id??c.name,c.land,'eyes',eyes,'triangles',count(seen),'->',count(grown),'seen but not built',missing,'rays that end in the air',holes,'of',rays,bad.join('; '))
 if(write){for(let k=0;k<h.length;k++)raw[k+2]=Math.min(65535,Math.max(0,Math.round((h[k]+40)*64)))&0xfffe|grown[k];writeFileSync(file,Buffer.from(raw.buffer))}
}
