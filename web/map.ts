import {tr} from '../content/text'
import {challenge,paceSections,Pace} from '../content/pace'
import {Course,P,label,len} from '../content/courses'
import {floorOf} from '../content/small'
import {following} from './interface/ahead'
import {letters} from './venue'
import {clip} from './mesh'
// How a plan sits on its canvas. The full plan is drawn on a sheet 486 wide,
// whatever the pixels, and moves in on the part of the arena the course uses.
export function sheet(canvas:HTMLCanvasElement,c:Course,s?:Float32Array,full=false){
 const unit=full?canvas.width/486:1,w=canvas.width/unit,h=canvas.height/unit,dress=c.mode===1,xc=c.mode===2,f=floorOf(c),wide=2*f.half+2,long=f.north+f.south+2,mid=(f.north-f.south)/2
 let size=[wide+14,long+15],X=0,Y=mid
 if(dress){size=[33,74];Y=30}
 else if(xc&&!full&&s){X=s[1];Y=s[2];size=c.len<260?[84,102]:[190,230]}
 else{
  const xs=c.route.map(a=>a[0]),ys=c.route.map(a=>a[1]),l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys)
  if(xc){X=(l+r)*.5;Y=(b+t)*.5;size=[(r-l)*1.16,(t-b)*1.16]}
  else if(full){
   // Keep a drag of six metres and the numbers beside the fences in view.
   size=[Math.max(52,Math.min(wide+4,r-l+22)),Math.max(61,Math.min(long+4,t-b+20))]
   const grow=Math.max(size[0]/w,size[1]/h),side=Math.max(0,wide/2+2-w*grow/2),end=Math.max(0,long/2+2-h*grow/2)
   X=clip((l+r)*.5,-side,side);Y=mid+clip((b+t)*.5-mid,-end,end)
  }
 }
 const scale=Math.min(w/size[0],h/size[1])
 return {unit,w,h,scale,px:(x:number)=>w*.5+(x-X)*scale,py:(y:number)=>h*.5-(y-Y)*scale,X,Y}
}
// The sheet in the shape of the course: a long ring gets a long sheet, up to what
// the page has room for. Otherwise a narrow course is small and the paper empty.
export function shaped(canvas:HTMLCanvasElement,c:Course,most:number){
 const xs=c.route.map(a=>a[0]),ys=c.route.map(a=>a[1]),wide=Math.max(...xs)-Math.min(...xs)+22,tall=Math.max(...ys)-Math.min(...ys)+20
 canvas.height=Math.round(canvas.width*clip(tall/wide,.8,Math.max(.8,most)))
}
// Across country the small map turns with the horse: he stands always at the
// same place, low in the middle, and what lies ahead lies above him. So a turn
// to the left is a line to the left. North does not help anybody at a gallop.
const track=new WeakMap<P[],{at:number,index:number}>()
let facing=0,drawnAt=0
const chalk='#ffffff',night='#0b0c0d'
export function pocket(canvas:HTMLCanvasElement,c:Course,s:Float32Array,route:P[],ghost?:Float32Array,wide=false){
 const ctx=canvas.getContext('2d')!,w=canvas.width,h=canvas.height,k=w/300,cx=w*.5,cy=h*.74
 const small=c.len<700,scale=(small?2.4:1.8)*k
 // The way he looks, with a soft hand, and at once after a jump in time.
 const now=s[0],turn=Math.atan2(Math.sin(s[3]-facing),Math.cos(s[3]-facing));facing+=now-drawnAt>60||now<drawnAt?turn:turn*(1-Math.exp(-(now-drawnAt)/38));drawnAt=now
 const co=Math.cos(facing),si=Math.sin(facing)
 const to=(p:readonly number[]):P=>{const x=p[0]-s[1],y=p[1]-s[2];return [cx+(x*co-y*si)*scale,cy-(x*si+y*co)*scale]}
 const next=Math.max(0,Math.min(c.g.length-1,s[25]<0?0:s[24])),then=following(c,next,wide)
 // Where on the line he is. Only the stretch between the last fence and the
 // next one counts, or a crossing would send him elsewhere.
 const nearest=(p:readonly number[],a=0,b=route.length)=>{let best=Infinity,index=a;for(let i=Math.max(0,a);i<Math.min(route.length,b);i++){const d=len(route[i],p as P);if(d<best){best=d;index=i}}return index}
 const old=track.get(route),from=old?.index===next?old.at:Math.max(0,nearest(c.g[Math.max(0,next-1)].p)-60),here=nearest([s[1],s[2]],from,from+900)
 track.set(route,{at:Math.max(0,here-40),index:next})
 ctx.save();ctx.clearRect(0,0,w,h);ctx.fillStyle=night+'e6';ctx.fillRect(0,0,w,h)
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.lineJoin='round';ctx.lineCap='round'
 const line=(a:number,b:number)=>{ctx.beginPath();for(let i=Math.max(0,a);i<Math.min(route.length,b);i+=3){const q=to(route[i]);ctx.lineTo(q[0],q[1])}}
 const reach=540
 line(here-reach,here+1);ctx.strokeStyle=chalk+'59';ctx.lineWidth=5*k;ctx.stroke()
 line(here,here+reach);ctx.strokeStyle=night;ctx.lineWidth=13*k;ctx.stroke();ctx.strokeStyle=chalk;ctx.lineWidth=7*k;ctx.stroke()
 if(ghost&&ghost.length){const q=to([ghost[1],ghost[2]]);ctx.beginPath();ctx.arc(q[0],q[1],7*k,0,7);ctx.fillStyle='#75f3fa';ctx.fill()}
 // Fences near by without a number, then the two that count.
 c.g.forEach((g,i)=>{
  if(i===next||i===then)return
  const q=to(g.p);if(q[0]<0||q[1]<0||q[0]>w||q[1]>h||!g.k)return
  const [a,b]=[g.d[0]*co-g.d[1]*si,g.d[0]*si+g.d[1]*co],d=9*k
  ctx.beginPath();ctx.moveTo(q[0]-b*d,q[1]-a*d);ctx.lineTo(q[0]+b*d,q[1]+a*d);ctx.strokeStyle=chalk+(i<next?'4d':'a6');ctx.lineWidth=4*k;ctx.stroke()
 })
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(const i of [then,next]){
  if(i<0)continue
  const g=c.g[i],first=i===next,q=to(g.p),[a,b]=[g.d[0]*co-g.d[1]*si,g.d[0]*si+g.d[1]*co],d=16*k
  ctx.font=`680 ${(first?34:27)*k}px 'Archivo Variable',Arial,sans-serif`
  const name=g.k?label(g).replace(' • wide',''):g.num?tr`Finish`:tr`Start`,wide=ctx.measureText(name).width+20*k,high=(first?42:34)*k
  const seen=q[0]>4&&q[1]>4&&q[0]<w-4&&q[1]<h-4
  if(seen){ctx.beginPath();ctx.moveTo(q[0]-b*d,q[1]-a*d);ctx.lineTo(q[0]+b*d,q[1]+a*d);ctx.strokeStyle=night;ctx.lineWidth=15*k;ctx.stroke();ctx.strokeStyle=chalk;ctx.lineWidth=8*k;ctx.stroke()}
  // The plate stands at the right of the fence, where the red flag is, or at
  // the rim on the way to it.
  let x=q[0]+b*(d+wide*.5+8*k),y=q[1]+a*(d+high*.5+6*k)
  if(!seen){const v=Math.max(Math.abs(q[0]-cx)/(w*.5-wide*.5-6*k),q[1]<cy?(cy-q[1])/(cy-high*.5-6*k):(q[1]-cy)/(h-cy-high*.5-6*k));x=cx+(q[0]-cx)/v;y=cy+(q[1]-cy)/v}
  x=clip(x,wide*.5+5*k,w-wide*.5-5*k);y=clip(y,high*.5+5*k,h-high*.5-5*k)
  if(Math.hypot(x-cx,y-cy)<34*k){x=cx+(x<cx?-1:1)*(wide*.5+22*k)}
  ctx.fillStyle=first?chalk:night;ctx.fillRect(x-wide*.5,y-high*.5,wide,high)
  if(!first){ctx.strokeStyle=chalk;ctx.lineWidth=2.4*k;ctx.strokeRect(x-wide*.5,y-high*.5,wide,high)}
  ctx.fillStyle='#c8102e';ctx.fillRect(x+wide*.5-(first?6:4)*k,y-high*.5,(first?6:4)*k,high)
  ctx.fillStyle=first?night:chalk;ctx.fillText(name,x-2*k,y+2*k)
 }
 ctx.translate(cx,cy);ctx.rotate(Math.atan2(Math.sin(s[3]-facing),Math.cos(s[3]-facing)))
 ctx.beginPath();ctx.moveTo(0,-25*k);ctx.lineTo(17*k,17*k);ctx.lineTo(0,8*k);ctx.lineTo(-17*k,17*k);ctx.closePath()
 ctx.strokeStyle=night;ctx.lineWidth=11*k;ctx.stroke();ctx.fillStyle=chalk;ctx.fill()
 ctx.restore()
}
export function map(canvas:HTMLCanvasElement,c:Course,s?:Float32Array,route=c.route,guide=true,full=false,ghost?:Float32Array,section=0){
 if(!canvas)return
 const ctx=canvas.getContext('2d')!,dress=c.mode===1,xc=c.mode===2
 if(xc&&!full&&s){pocket(canvas,c,s,route,ghost);return}
 // A cross-country loop decides the shape of its own sheet.
 if(xc&&full){const ys=c.route.map(a=>a[1]),xs=c.route.map(a=>a[0]);canvas.height=Math.min(1240,Math.round(canvas.width*(Math.max(...ys)-Math.min(...ys))/(Math.max(...xs)-Math.min(...xs))))}
 const {unit,w,h,scale,px,py,X,Y}=sheet(canvas,c,s,full)
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.save();ctx.scale(unit,unit)
 ctx.lineJoin='round';ctx.lineCap='round'
 if(xc&&!full){ctx.fillStyle='#0b100d5c';ctx.fillRect(0,0,w,h)}
 // The full plan fills its sheet, so its edges stand in line with the page.
 if(full&&!xc&&!dress){ctx.fillStyle='#0b100db3';ctx.fillRect(0,0,w,h)}
 else if(!xc){
  ctx.fillStyle=full?'#0b100db3':'#0b100d5c';ctx.strokeStyle='#ffffff8c';ctx.lineWidth=full?1.6:2.4
  const f=floorOf(c),a=dress?10:f.half+1,b=dress?30:(f.north+f.south)/2+1,middle=dress?30:(f.north-f.south)/2
  ctx.fillRect(px(-a),py(middle+b),2*scale*a,2*scale*b);ctx.strokeRect(px(-a),py(middle+b),2*scale*a,2*scale*b)
 }
 const timed=challenge(c),masters=c.id.startsWith('masters')||timed
 // Split on fence numbers so an entire combination stays together.
 const group=(num:number)=>Math.min(3,Math.max(1,Math.ceil(num*3/(c.g.at(-1)!.num-1))))
 const selected=(i:number)=>!section||group(c.g[i].num)===section
 if(guide||full){
  ctx.beginPath()
  let drawing=false
  for(let i=0;i<route.length;i+=xc?3:1){
   if(xc&&!full&&s&&(Math.abs(route[i][0]-X)>148||Math.abs(route[i][1]-Y)>168)){drawing=false;continue}
   const x=px(route[i][0]),y=py(route[i][1])
   if(drawing)ctx.lineTo(x,y);else ctx.moveTo(x,y)
   drawing=true
  }
  ctx.strokeStyle=section?'#ffffff2e':masters?'#ffffff70':'#ffffffb8';ctx.lineWidth=full?3.8:2.25;ctx.stroke()
  if(masters){
   // Locate the previous and next gates on the route in course order.
   // At a crossing the nearest segment alone can point the wrong way.
   let first=0,last=route.length-1
   if(s&&!full||section){
    const nearest=(p:P)=>{
     let best=Infinity,index=0
     for(let i=0;i<route.length;i++){
      const d=len(route[i],p)
      if(d<best){best=d;index=i}
     }
     return index
    }
    if(section){
     const entry=c.g.findIndex((_,i)=>selected(i))
     first=nearest(c.g[Math.max(0,entry-1)].p)
     let end=entry
     while(end+1<c.g.length&&selected(end+1))end++
     last=nearest(c.g[end].p)
    }else{
     const next=clip(s![24],1,c.g.length-1)
     first=nearest(c.g[next-1].p);last=nearest(c.g[next].p)
    }
    ctx.beginPath()
    for(let i=first;i<=last;i++)ctx.lineTo(px(route[i][0]),py(route[i][1]))
    ctx.strokeStyle='#0b100d';ctx.lineWidth=full?9:6;ctx.stroke()
    ctx.strokeStyle='#fff';ctx.lineWidth=full?5:3;ctx.stroke()
   }
   if(timed&&guide){
    const zones=paceSections(c,route)
    for(let i=first;i<last;){
     const z=zones[i]
     if(z!==Pace.Extend&&z!==Pace.Settle){i++;continue}
     ctx.beginPath();ctx.moveTo(px(route[i][0]),py(route[i][1]))
     while(i<last&&zones[i]===z){
      i++;ctx.lineTo(px(route[i][0]),py(route[i][1]))
     }
     ctx.strokeStyle=z===Pace.Extend?'#59c2ff':'#ff9d3c'
     ctx.lineWidth=full?7:3.5;ctx.stroke()
    }
   }
   ctx.strokeStyle='#fff';ctx.lineWidth=full?2.4:2
   for(let i=first+(full?22:9);i<last-3;i+=full?40:24){
    const a=route[i-2],b=route[i+2]
    ctx.save();ctx.translate(px(route[i][0]),py(route[i][1]))
    ctx.rotate(Math.atan2(a[1]-b[1],b[0]-a[0]))
    const n=full?6:3.5
    ctx.beginPath();ctx.moveTo(-n,-n);ctx.lineTo(n,0);ctx.lineTo(-n,n);ctx.stroke()
    ctx.restore()
   }
  }
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(full?17:15)+"px 'Archivo Variable',Arial,sans-serif"
 if(dress){
  for(let [t,x,y] of letters){ctx.fillStyle='#fff';ctx.fillText(t,px(x*1.2),py(30+(y-30)*1.078))}
  ctx.fillStyle='#fff';ctx.fillText('X',px(0),py(30))
 }else{
  c.g.forEach((g,j)=>{
   if(!selected(j))return
   let [x,y]=g.p,[a,b]=g.d,d=Math.max(g.w*scale*.5,xc?3:6),u=px(x),v=py(y)
   let active=s&&j===s[24]
   if(!g.k&&!full&&!xc){ctx.fillStyle='#fff';ctx.fillText(g.num?'F':'S',u+15,v)}
   ctx.strokeStyle=active?'#e5483f':s&&j<s[24]?'#ffffff6b':'#fff';ctx.lineWidth=active?7:3.4;ctx.beginPath();ctx.moveTo(u-b*d,v-a*d);ctx.lineTo(u+b*d,v+a*d);ctx.stroke()
  })
 }
 if(full&&!dress){
  // Number plates stand beside the right wing where there is room, clear of
  // the rails, the line and each other. A combination keeps its letters.
  const put:number[][]=[],rails=c.g.flatMap((g,j)=>selected(j)?[-.8,0,.8].map(t=>[px(g.p[0]+g.d[1]*g.w*.5*t),py(g.p[1]-g.d[0]*g.w*.5*t)]):[])
  const line=route.filter((_,i)=>i%2===0).map(a=>[px(a[0]),py(a[1])])
  const small=xc||c.g.length>18,tall=small?17:20
  ctx.font=`680 ${small?13:15}px 'Archivo Variable',Arial,sans-serif`
  c.g.forEach((g,j)=>{
   if(!selected(j)||g.alt&&xc)return
   const text=g.k?label(g).replace(' • wide',''):g.num?tr`Finish`:tr`Start`,wide=ctx.measureText(text).width+(g.k?10:4)
   const [u,v]=[px(g.p[0]),py(g.p[1])],[a,b]=g.d,reach=Math.max(g.w*scale*.5,xc?3:6)+wide*.5*Math.abs(b)+tall*.5*Math.abs(a)+5
   let best=Infinity,x=u,y=v
   for(const out of [1,-1,1.35,-1.35,1.8,-1.8])for(const along of [0,12,-12,24,-24,36,-36]){
    const q=u+b*reach*out+a*along,r=v+a*reach*out-b*along
    if(q<wide*.5+2||r<tall*.5+2||q>w-wide*.5-2||r>h-tall*.5-2)continue
    const hits=(l:number,t:number,more=0,room=2)=>Math.abs(l-q)<(wide+more)*.5+room&&Math.abs(t-r)<tall*(more?1:.5)+room
    let cost=Math.abs(out)*8+(out<0?5:0)+Math.abs(along)*.4
    for(const [l,t,o] of put)if(hits(l,t,o))cost+=1000
    for(const [l,t] of rails)if(hits(l,t))cost+=90
    for(const [l,t] of line)if(hits(l,t,0,0))cost+=9
    if(cost<best){x=q;y=r;best=cost}
   }
   put.push([x,y,wide])
   const active=s&&j===s[24]
   if(g.k){
    ctx.fillStyle=active?'#d2342a':'#fbfaf5';ctx.fillRect(x-wide*.5,y-tall*.5,wide,tall)
    ctx.fillStyle=active?'#fff':'#0b100d'
   }else ctx.fillStyle='#fff'
   ctx.fillText(text,x,y+1)
  })
 }
 if(ghost){
  ctx.save()
  ctx.translate(px(ghost[1]),py(ghost[2]))
  ctx.rotate(ghost[3]);ctx.beginPath()
  ctx.moveTo(0,-14);ctx.lineTo(10,4);ctx.lineTo(0,11);ctx.lineTo(-10,4);ctx.closePath()
  ctx.strokeStyle='#75f3fa';ctx.lineWidth=3;ctx.stroke();ctx.restore()
 }
 if(s){
  ctx.translate(clip(px(s[1]),9,w-9),clip(py(s[2]),9,h-9));ctx.rotate(s[3])
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,9);ctx.lineTo(0,5);ctx.lineTo(-8,9);ctx.closePath();ctx.fillStyle='#fff';ctx.strokeStyle='#0b100d';ctx.lineWidth=3;ctx.stroke();ctx.fill()
 }
 ctx.restore()
}
