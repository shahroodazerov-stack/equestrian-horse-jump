import {coursesAt} from '../../content/circuit'
import {frame,labels} from '../../web/interface/plan'
for(const s of (process.argv[2]??'0').split(',').map(Number))for(const c of coursesAt(s)){
 const b=frame(c,c.mode===2?340:250),way=c.route.map((p,i)=>({x:p[0],y:p[1],speed:6,tick:i,metres:i})),all=labels(c,b,way)
 for(const q of all)if(!(q.x-q.w/2>=0&&q.y-q.h/2>=0&&q.x+q.w/2<=b.w&&q.y+q.h/2<=b.h))console.log(c.id,q.text,'leaves',q.x.toFixed(1),q.y.toFixed(1),q.w,q.h,'of',b.w,b.h)
 for(let i=0;i<all.length;i++)for(let k=0;k<i;k++){const a=all[i],z=all[k];if(Math.abs(a.x-z.x)<(a.w+z.w)/2-.5&&Math.abs(a.y-z.y)<(a.h+z.h)/2-.5)console.log(c.id,a.text,'on',z.text)}
}
