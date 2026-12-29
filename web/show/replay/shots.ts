// Where the cameras of the replay stand. Each shot is a pure function of the
// course and of where the horse is, so it can be judged without a picture:
// `sight` says if a wing or a fence stands in the way. The shots that ride along
// with the horse are the ones of the game (web/view/cameras.ts, by number); the
// ones on a tripod are made here and lent to the view for a frame.
import type {Course,Gate} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import {free,open} from '../ground'
import {postPlace} from '../../venue/line-place'
import type {At} from './stock'
export type Eye={at:At,to:At,fov:number,open:number}
// `look` is what kind of picture it is. Two of a kind never follow each other.
export type Look='behind'|'side'|'front'|'high'|'close'|'wide'
export type Shot={name:string,cam:number,look:Look,eye?:(horse:At,aspect:number,inset:number)=>Eye}
const {min,max,abs,hypot,atan,PI}=Math
// The cameras of the game. The number is their place in `cameras`.
export const riding:Record<'follow'|'track'|'portrait'|'stand',Shot>={
 follow:{name:'follow',cam:0,look:'behind'},
 track:{name:'track',cam:3,look:'side'},
 portrait:{name:'portrait',cam:5,look:'front'},
 stand:{name:'stand',cam:7,look:'side'}
}
// From metres along the way over the fence, to the right of its middle, and up.
export function on(g:Gate,along:number,across:number,up:number):At{
 return [g.p[0]+g.d[0]*along+g.d[1]*across,up,-(g.p[1]+g.d[1]*along-g.d[0]*across)]
}
export function over(g:Gate,p:At):[along:number,across:number]{
 const x=p[0]-g.p[0],v=-p[2]-g.p[1];return [x*g.d[0]+v*g.d[1],x*g.d[1]-v*g.d[0]]
}
// The angle of the lens that shows `tall` metres above and below the middle and
// `wide` metres to each side, over the bar of the replay.
const angle=(tall:number,wide:number,away:number,aspect:number,inset:number)=>2*atan(max(tall/(1-inset),wide/aspect)/away)*180/PI
const gap=(a:At,b:At)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const mix=(a:number,b:number,t:number)=>a+(b-a)*t,smooth=(t:number)=>{const u=max(0,min(1,t));return u*u*(3-2*u)}

// --- What stands in the way --------------------------------------------------
// A fence is a wall as high as its rails, with a wing of a metre at each end.
const wing=1.05,tall=1.75
// Metres by which the line of sight clears the nearest thing. Below 0 it is blocked.
export function sight(c:Course,from:At,to:At,own=-1){
 let room=9
 c.g.forEach((g,i)=>{
  if(!g.k)return
  const [a0,s0]=over(g,from),[a1,s1]=over(g,to)
  for(const line of g.l>.6?[0,g.l]:[g.l/2]){
   if((a0-line)*(a1-line)>=0)continue
   const t=(line-a0)/(a1-a0);if(t>.985)continue
   const side=abs(s0+(s1-s0)*t)-g.w/2,y=from[1]+(to[1]-from[1])*t
   // The horse may be seen over the rails of its own fence: that is the picture.
   const top=side<0?i===own?0:g.h+.1:tall
   room=min(room,max(side-wing,y-top))
  }
 })
 return room
}
// The posts of start and finish are no fences, so `sight` knows nothing of them: the flag, the
// photocell under it and the board beside them. One of them between the lens and the pair cuts
// the horse in two. A lens above them looks over all but those just before him.
// `half` is half of his length in this picture, less where he comes towards it.
const lines=new WeakMap<Course,readonly {x:number,z:number}[]>()
export function posted(c:Course,at:At,x:number,z:number,half=1.35):boolean{
 let list=lines.get(c);if(!list)lines.set(c,list=c.g.filter(g=>!g.k).flatMap(g=>[1,-1].flatMap(s=>{const at=postPlace(c,g,s)?.at;return at===undefined?[]:[-.14,1.56].map(k=>{const [x,,z]=on(g,0,s*(at+k),0);return {x,z}})})))
 const dx=x-at[0],dz=z-at[2],far=hypot(dx,dz)
 return list.some(p=>{const u=((p.x-at[0])*dx+(p.z-at[2])*dz)/far;return u>.2&&u<far-.4&&at[1]+(1-at[1])*u/far<2.6&&abs((p.x-at[0])*dz-(p.z-at[2])*dx)/far<half*u/far+.12})
}
// The same for the wings of the fences and the flags on them, where the pair has nothing to do with the fence and only goes by
// behind it. The lens may look over them, down to his girth. The post with the flag is higher than the wing, see web/venue/fence.ts.
const wings=new WeakMap<Course,readonly {x:number,z:number,h:number}[]>()
export function winged(c:Course,at:At,x:number,z:number,half=1.35):boolean{
 let list=wings.get(c);if(!list)wings.set(c,list=c.g.filter(g=>g.k).flatMap(g=>(g.l>.6?[0,g.l]:[g.l/2]).flatMap(a=>[1,-1].flatMap(s=>[.15,.55].map(k=>{const [x,,z]=on(g,a,s*(g.w/2+k),0);return {x,z,h:max(1.55,g.h+.44)+.4}})))))
 const dx=x-at[0],dz=z-at[2],far=hypot(dx,dz)
 return list.some(p=>{const u=((p.x-at[0])*dx+(p.z-at[2])*dz)/far;return u>.2&&u<far-.4&&at[1]+(1.05-at[1])*u/far<p.h&&abs((p.x-at[0])*dz-(p.z-at[2])*dx)/far<half*u/far+.12})
}
// The part of the ring that is free: what the track and the fences take, with a
// margin, and never behind the boards.
export function ring(c:Course){
 const all=[...c.route,...c.g.map(g=>g.p)],x=all.map(p=>p[0]),v=all.map(p=>p[1]),m=4.5,f=floorOf(c)
 return {left:max(1-f.half,min(...x)-m),right:min(f.half-1,max(...x)+m),low:max(1.5-f.south,min(...v)-m),high:min(f.north-1.5,max(...v)+m)}
}
const inside=(r:ReturnType<typeof ring>,p:At)=>p[0]>r.left&&p[0]<r.right&&-p[2]>r.low&&-p[2]<r.high
// Nobody stands on the track or in a fence.
export function stands(c:Course,p:At,keep=2.1){
 if(!inside(ring(c),p))return false
 for(const q of c.route)if(hypot(q[0]-p[0],q[1]+p[2])<keep)return false
 return c.g.every(g=>{if(!g.k)return true;const [a,s]=over(g,p);return a<-.9||a>g.l+.9||abs(s)>g.w/2+wing+.4})
}
// The first place of a list that is free and sees every point. Without one the
// best of them, and how much it lacks.
function place(c:Course,list:At[],see:At[],own:number){
 let best=list[0],room=-9
 for(const p of list){
  // Not in a hedge, and with no tree before the horse. A tree is the smaller evil.
  const r=stands(c,p)?min(.3,free(c,p[0],-p[2]),...see.map(q=>min(sight(c,p,q,own),max(-1,open(c,p,q))))):-3
  if(r>room){room=r;best=p}
  if(r>.25)break
 }
 return {at:best,room}
}

// --- The tripods ---------------------------------------------------------------
export type Found={shot:Shot,room:number}
// The way over a fence as the eye needs it: where the horse leaves the ground, where it
// lands, and the points between them. `hold` is for a rail on its way
// down: the camera stands behind the fence, on that side of it (1 right, −1 left),
// and the frame stays there when the horse has gone, unless he has to jump again (`goes`).
export type Way={lift:At,land:At,see:At[],hold?:number,goes?:boolean}
// Square to the fence and a little to the side of the take-off: the near wing has
// to hide something, and there it hides neither the take-off nor the rail. The frame stands still over the jump and takes the horse in on
// the way to it.
export function side(c:Course,i:number,w:Way,wide=0):Found{
 const g=c.g[i],[a]=over(g,w.lift),[b]=over(g,w.land),mid=(a+b)/2,half=max(5.3,(b-a)/2+2.2)+wide
 const before=[[11.5,-2.6],[13.5,-3.2],[10,-2.4],[8.6,-2.1],[16,-3.6]],behind=[[11.5,2.8],[13.5,3.3],[10,2.6],[8.6,2.4],[16,3.8]]
 const list=(w.hold?[w.hold,-w.hold]:[1,-1]).flatMap(s=>(w.hold?[...behind,...before]:[...before,...behind]).map(([away,along])=>on(g,mid+along,s*away,2.1)))
 // Where he leaves the ground and where he lands no tree and no man stands before his legs, if
 // there is such a place.
 // The metre before the take-off belongs to that: the measure lies there. Where the next fence hides it from all of
 // these places, the lens goes up and looks over it.
 const foot=(p:At,back=0):At=>[p[0]-g.d[0]*back,.35,p[2]+g.d[1]*back],ground=[...w.see,foot(w.lift),foot(w.lift,1),foot(w.land)]
 // Over two fences close together it has to go higher still, or nearer.
 const above=(ups=[3,4,5.2,6.6],aways=[12,14.5,10,17.5])=>ups.flatMap(up=>(w.hold?[w.hold,-w.hold]:[1,-1]).flatMap(s=>aways.flatMap(away=>[2.6,-2.6,.4,4.6,-4.6].map(along=>on(g,mid+along,s*away,up)))))
 let legs=c.land?undefined:place(c,list,ground,i)
 if(legs&&legs.room<=.12)legs=place(c,above(),ground,i)
 if(legs&&legs.room<=.12){const up=place(c,above([5.2,6.6,8.2,9.8],[8,12,21]),ground,i);if(up.room>legs.room)legs=up}
 // On a quay fifty metres wide the fences stand so close that only a lens near by, or one on a crane, sees the ground between them.
 if(legs&&legs.room<=.12)legs=place(c,[3.4,5.2,7,9,11].flatMap(up=>(w.hold?[w.hold,-w.hold]:[1,-1]).flatMap(s=>[7,8.5,10,12,14].flatMap(away=>[1.2,-1.2,3.6,-3.6,6.2,-6.2].map(along=>on(g,mid+along,s*away,up))))),ground,i)
 const low=legs&&legs.room>.12?legs:place(c,list,w.see,i)
 // Where the crew stands together in every line of sight, the lens goes over their heads.
 const {at,room}=low.room<0?place(c,list.map(([x,,z]):At=>[x,3.4,z]),w.see,i):low
 return {room,shot:{name:'side',cam:3,look:'side',eye:(horse,aspect,inset)=>{
  // Before the take-off the frame comes in with the horse, after the landing it goes along.
  // On an upright screen it is narrower and goes along earlier, or the horse would be a dot.
  const slim=aspect<1,span=slim?half*.82:half,[h]=over(g,horse),reach=slim?.6:half-3.6,early=min(0,h-(mid-reach)),late=min(w.hold&&!w.goes?1.3:99,max(0,h-(mid+reach))),to=on(g,mid+soft(early)*(slim?.75:1)+soft(late)*(slim?.5:1),0,1.2)
  return {at,to,fov:angle(2.75,span,gap(at,to),aspect,inset),open:.02}
 }}}
}
// A bold take-off is seen from low down and near by, on his side of the fence: the last stride, the place where he leaves the
// ground, and how far it is from there to the rails. The frame stands still until he is in the air, and goes along to the landing.
export function spring(c:Course,i:number,w:Way):Found{
 const g=c.g[i],[a]=over(g,w.lift),[b]=over(g,w.land),mid=a+.9,foot=(p:At,back=0):At=>[p[0]-g.d[0]*back,.2,p[2]+g.d[1]*back]
 const list=[.75,1.05,1.5].flatMap(up=>[9,8,10.5,12].flatMap(away=>[-1.6,-2.8,-.4,-4].flatMap(along=>[1,-1].map(s=>on(g,mid+along,s*away,up)))))
 const {at,room}=place(c,list,[...w.see,foot(w.lift),foot(w.lift,2.4),foot(on(g,-.4,over(g,w.lift)[1],0))],i)
 return {room,shot:{name:'side',cam:3,look:'side',eye:(horse,aspect,inset)=>{
  const slim=aspect<1,span=slim?3.1:4.5,[h]=over(g,horse),late=max(0,min(h,b)-(mid+(slim?.4:1.4))),to=on(g,mid+soft(late),0,1.45)
  return {at,to,fov:angle(2.2,span,gap(at,to),aspect,inset),open:.02}
 }}}
}
// A pan that starts from rest.
const soft=(d:number)=>Math.sign(d)*(hypot(d,.8)-.8)
// The hoof and the rail, from behind the fence and outside the wing.
export function close(c:Course,i:number,hoof:At,plane:number):Found{
 const g=c.g[i],[a,s]=over(g,hoof),way=plane||g.l<.01?1:-1
 const list=[1,-1].flatMap(q=>[[2.1,2.9],[2.5,3.3],[1.7,2.6],[2.8,2.5]].map(([along,off])=>on(g,a+way*along,s+q*off,hoof[1]+.22)))
 const {at,room}=place(c,list,[hoof],i),to:At=[hoof[0],hoof[1]+.12,hoof[2]]
 return {room,shot:{name:'close',cam:6,look:'close',eye:(_,aspect,inset)=>({at,to,fov:angle(.78,1.05,gap(at,to),aspect,inset),open:.03})}}
}
// Low on the far side, looking back at the horse over the rails.
export function low(c:Course,i:number,w:Way):Found{
 const g=c.g[i],[b]=over(g,w.land)
 const list=[1,-1].flatMap(s=>[[4.6,3],[5.6,3.2],[3.6,2.8],[7,3.4]].map(([past,off])=>on(g,b+past,s*off,.52)))
 const {at,room}=place(c,list,w.see,i)
 return {room,shot:{name:'low',cam:3,look:'front',eye:(horse,aspect,inset)=>{const to:At=[horse[0],mix(1.45,horse[1]+.35,.8),horse[2]];return {at,to,fov:min(58,max(24,angle(1.9,2.1,gap(at,to),aspect,inset))),open:.008}}}}
}
// Head on through a long lens.
export function head(c:Course,i:number,w:Way):Found{
 const g=c.g[i],[b]=over(g,w.land)
 // In a hall the boards may stand ten metres behind the fence, and then he works from there with a shorter lens.
 const list=[17,21,14,25,11.5,9.5,8].flatMap(past=>[1.7,-1.7,3,-3,4.4,-4.4].map(off=>on(g,b+past,off,1.75)))
 const {at,room}=place(c,list,w.see,i)
 return {room,shot:{name:'head',cam:3,look:'front',eye:(horse,aspect,inset)=>{const to:At=[horse[0],mix(1.4,horse[1]+.3,.7),horse[2]];return {at,to,fov:min(40,max(9,angle(1.95,2.1,gap(at,to),aspect,inset))),open:.045}}}}
}
// A whole combination from the side. `last` is its last element.
export function row(c:Course,i:number,last:number,see:At[]):Found{
 const g=c.g[i],[end]=over(g,on(c.g[last],c.g[last].l,0,0)),mid=end/2,half=end/2+5.5
 const list=[1,-1].flatMap(s=>[[15,2.4],[17.5,3],[13,2],[15,-2.4],[17.5,-3],[20,3.4],[11,1.6]].map(([away,b])=>on(g,mid+b,s*away,2.5)))
 const {at,room}=place(c,list,see,i)
 return {room,shot:{name:'row',cam:7,look:'side',eye:(horse,aspect,inset)=>{
  const [h]=over(g,horse),to=on(g,mix(mid,max(-7,min(end+7,h)),.62),0,1.45)
  return {at,to,fov:angle(2.6,half*.62,gap(at,to),aspect,inset),open:.02}
 }}}
}
// How the horse is seen from a place on its way: coming, going, or passing by.
function facing(p:At,way:readonly At[]):Look{
 const k=way.length>>1,a=way[k-1],b=way[k+1]??way[k],x=b[0]-a[0],z=b[2]-a[2],n=hypot(x,z)||1,q=way[k],d=hypot(p[0]-q[0],p[2]-q[2])||1
 const to=(x*(p[0]-q[0])+z*(p[2]-q[2]))/n/d
 return to>.55?'front':to<-.45?'behind':'side'
}
// From the edge of the ring into a turn. The lens follows and keeps the size of the horse.
// `not` are the pictures that stand beside it: this one has to be another.
export function corner(c:Course,way:readonly At[],not:readonly (Look|undefined)[]=[],high=2.7):Found{
 const r=ring(c),mid=way[way.length>>1]
 const list:At[]=[]
 for(const x of [r.left+.8,r.right-.8,mix(r.left,r.right,.25),mix(r.left,r.right,.75)])for(const v of [r.low+.8,r.high-.8,mix(r.low,r.high,.25),mix(r.low,r.high,.5),mix(r.low,r.high,.75)])list.push([x,high,-v])
 const far=(p:At)=>hypot(p[0]-mid[0],p[2]-mid[2])
 const cost=(p:At)=>{const f=facing(p,way);return abs(far(p)-17)+(f==='behind'?60:f==='side'?6:0)+(not.includes(f)?90:0)}
 list.sort((a,b)=>cost(a)-cost(b))
 const {at,room}=place(c,list,way as At[],-1)
 return {room,shot:{name:'corner',cam:3,look:facing(at,way),eye:(horse,aspect,inset)=>{const to:At=[horse[0],1.5,horse[2]];return {at,to,fov:min(42,max(7,angle(2.15,2.7,gap(at,to),aspect,inset))),open:.035}}}}
}
// Behind the line, for the way home: he comes towards the lens and through the posts of the
// finish, which stand to the left and the right of him and never before him.
export function homeward(c:Course,way:readonly At[]):Found{
 const end=way.at(-1)!,back=way.at(-2)!,n=hypot(end[0]-back[0],end[2]-back[2])||1,x=(end[0]-back[0])/n,z=(end[2]-back[2])/n
 const list=[16,13,19.5,10.5,23].flatMap(far=>[3,-3,4.4,-4.4,6.2,-6.2].flatMap(off=>[1.5,2.4].map(up=>[end[0]+x*far-z*off,up,end[2]+z*far+x*off] as At))).filter(p=>!way.some(q=>posted(c,p,q[0],q[2])))
 if(!list.length)return {room:-9,shot:riding.track}
 const {at,room}=place(c,list,way as At[],-1)
 return {room,shot:{name:'home',cam:3,look:'front',eye:(horse,aspect,inset)=>{const to:At=[horse[0],1.4,horse[2]];return {at,to,fov:min(38,max(6.5,angle(2.5,2.9,gap(at,to),aspect,inset))),open:.035}}}}
}
// From inside a short turn, over the head of a man on foot: he goes round the lens with the
// line of his turn on the sand before him, and the stands go past behind him.
export function bend(c:Course,way:readonly At[]):Found{
 const f=floorOf(c),mid=way[way.length>>1],list:{at:At,cost:number}[]=[]
 for(const up of [3.4,4.4,2.6,5.6])for(const far of [12,14,10,16.5,19])for(let k=0;k<32;k++){
  const at:At=[mid[0]+far*Math.sin(k*PI/16),up,mid[2]+far*Math.cos(k*PI/16)];if(abs(at[0])>f.half-1.4||-at[2]<1.6-f.south||-at[2]>f.north-1.6)continue
  // The same distance all the time is the inside. Whoever is outside has him from behind at one end.
  const all=way.map(p=>hypot(p[0]-at[0],p[2]-at[2])),near=min(...all);if(near<6.5)continue
  list.push({at,cost:(max(...all)-near)*.5+abs(far-13)*.15+abs(up-3.4)*.5+(facing(at,way)==='behind'?6:0)+(way.some(p=>posted(c,at,p[0],p[2]))?4:0)})
 }
 list.sort((a,b)=>a.cost-b.cost)
 const {at,room}=place(c,list.map(q=>q.at),way as At[],-1)
 return {room,shot:{name:'bend',cam:3,look:'high',eye:(horse,aspect,inset)=>{const to:At=[horse[0],1.15,horse[2]];return {at,to,fov:min(46,max(9,angle(2.75,4,gap(at,to),aspect,inset))),open:.02}}}}
}
// The ring from above, with the horse small in it. It closes in as the horse comes on.
export function wide(c:Course,way:readonly At[],high=8.5,near=4.2):Found{
 const r=ring(c),a=way[0]
 const list:At[]=[]
 for(const s of [1,-1])for(const k of [.42,.3,.55,.7])list.push([s*Math.sign(-a[0]||1)>0?r.right-.8:r.left+.8,high,-mix(r.low,r.high,-a[2]<0?k:1-k)])
 // The post of the start is before him only from some of these.
 const clear=list.filter(p=>!way.some(q=>posted(c,p,q[0],q[2]))),{at,room}=place(c,clear.length?clear:list,way as At[],-1),far=gap(at,a)
 return {room,shot:{name:'wide',cam:7,look:'wide',eye:(horse,aspect,inset)=>{
  const d=gap(at,horse),to:At=[horse[0],2.2,horse[2]];return {at,to,fov:min(50,max(13,angle(mix(near,1.7*near,smooth((d-18)/max(8,far-18))),near*1.6,d,aspect,inset))),open:.006}
 }}}
}
