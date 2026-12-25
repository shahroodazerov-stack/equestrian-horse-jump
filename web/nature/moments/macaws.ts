// Deodoro: macaws. A golden ipe stands where the ride bends towards the river, and in it sit the macaws, scarlet ones
// and blue-and-yellow ones. When he comes they break out of it, pair by pair. The first swing out over the ride before
// him and fall in on his right, the others drop out of the tree as he goes by and fly on his left, close enough to see
// each quill. Before the river they draw ahead, sway out over the water and climb away into the light.
// The whole flight is worked out once (`flights`): a table for each bird, of which every picture is a reading.
import * as T from 'three'
import {rand} from '../../mesh'
import {noise,type Relief} from '../../wild-relief'
import {wayOf} from '../progress'
import {bird,dressed,plumage} from './macaw'
import {cue,type Moment,type Plan,type Stage} from './cue'

const {sin,cos,PI,min,max,hypot,atan2,exp,floor}=Math,ease=(x:number)=>{const u=min(1,max(0,x));return u*u*(3-2*u)},mix=(a:number,b:number,u:number)=>a+(b-a)*u
export const begun=748,pace=10.8,seen=[655,990] as const
// The tree: metres of the course, metres to the right of it, how high.
export const ipe={at:801,off:-15.5,h:15}
export const pairsOf=(low:boolean)=>low?3:11
export const timeOf=(t:number,way:{at:number})=>{const free=begun+pace*t,d=way.at-free;return free+60*Math.tanh(d/60)}
// When each pair leaves, whether it swings round before him, and where it flies while they are together: metres ahead of
// him, metres to his right, height.
type Pair={go:number,round:boolean,red:boolean,by:readonly [number,number,number],on:readonly [number,number,number],over?:readonly [number,number,number]}
const plan:readonly Pair[]=[
 {go:.30,round:true,red:true,by:[8.2,7.4,3.4],on:[3.7,5.7,2.9]},{go:.62,round:true,red:false,by:[12.5,9.0,4.2],on:[7.8,7.6,3.5]},{go:.98,round:true,red:true,by:[15.5,6.4,4.7],on:[12.5,4.9,4.5]},
 {go:1.34,round:true,red:false,by:[10.2,6.2,4.5],on:[5.8,7.5,4.3]},{go:1.50,round:false,red:true,by:[24,-1.6,5.4],on:[17.5,1.0,5.3]},{go:1.90,round:false,red:false,by:[18.5,-4.9,4.3],on:[12.5,-3.6,4.4]},
 {go:2.24,round:false,red:true,by:[13,-7.4,3.4],on:[9.6,-6.7,3.2]},{go:2.56,round:false,red:false,by:[9.4,-5.9,2.9],on:[5.8,-5.5,2.8]},{go:2.86,round:false,red:true,by:[7.0,-7.6,4.1],on:[6.4,-8.0,4.1]},
 // These two change over from his left to his right, just before him.
 {go:3.16,round:false,red:true,by:[5.8,-5.7,3.2],over:[6.4,-.9,4.5],on:[9.2,4.0,4.0]},{go:3.46,round:false,red:false,by:[3.6,-6.4,3.7],on:[3.3,-5.7,3.0]}
]
const step=.15,first=-1.5,many=Math.ceil((27-first)/step)
export type Flight={X:Float32Array,V:Float32Array,Y:Float32Array,go:number,red:boolean,luck:number,sit:number,size:number}
const known=new WeakMap<Relief,Map<boolean,Flight[]>>()
export function flights(r:Relief,low:boolean):Flight[]{
 let both=known.get(r);if(!both)known.set(r,both=new Map());const made=both.get(low);if(made)return made
 const way=wayOf(r),p:[number,number,number]=[0,0,0],q=rand(20117),from=690,far=1180
 // Birds do not fly the small bends of the ride.
 const G:number[][]=[];for(let m=from;m<=far;m++){let x=0,v=0,h=0,w=0;for(let k=-14;k<=14;k+=2){const a=exp(-k*k/72);way.point(m+k,0,p);x+=p[0]*a;v+=p[1]*a;h+=r.height(p[0],p[1])*a;w+=a}G.push([x/w,v/w,h/w])}
 const guide=(m:number,off:number,high:number):[number,number,number]=>{const u=min(far-from-2,max(1,m-from)),i=floor(u),f=u-i,a=G[i],b=G[i+1],dx=b[0]-a[0],dv=b[1]-a[1],l=hypot(dx,dv)||1;return [mix(a[0],b[0],f)+dv/l*off,mix(a[1],b[1],f)-dx/l*off,mix(a[2],b[2],f)+high]}
 const own=low?[0,3,7]:plan.map((_,i)=>i),all:Flight[]=[],places:number[][][]=[]
 own.forEach((k,i)=>{
  const o=plan[k],H=7.4+3.6*q(),turn=q()*1.9-.5,rad=2.6+1.5*q(),A=[...ipe_(r),H],at=(t:number)=>begun+pace*t
  // Seconds, metres of the course, to the right, height.
  const M=ipe.at,K:number[][]=[],g=o.go,[a,s,h]=o.by,[a2,s2,h2]=o.on,slip=o.round?max(0,10.8*g-7.6):0
  if(o.round)K.push([g,M,ipe.off,H],[g+1.05,M-2+slip*.2,-8.2,H-1.4],[g+1.85,M-5+slip*.6,-.4,6.3],[g+2.6,M-4+slip,6.8,5.0],[g+3.3,M+2+slip,10.6,4.2])
  else K.push([g,M,ipe.off,H],[g+1.0,M+3.2,-13,H-1.6],[g+1.9,M+10.5,-9.8,mix(H-2.6,h,.6)],[g+2.75,M+20.5,mix(-9,s,.5),h+.3])
  const last=K[K.length-1][0],t1=max(last+1,o.round?5.9:last+1.3);const mid=max(7.5,t1+.9),[a1,s1,h1]=o.over??[mix(a,a2,.6),mix(s,s2,.6),mix(h,h2,.6)];K.push([t1,at(t1)+a,s,h],[mid,at(mid)+a1,s1,h1],[9.1,at(9.1)+a2,s2,h2])
  // Ahead of him, out over the river and past the falling water, whose rock stands on his left there (nature/cascade.ts),
  // one long sway after the other, and higher with each.
  const b=(own.length/2-i)*2.1;K.push([10.5,at(10.5)+a2*.8+8,s2*1.12,5.2+.2*h2],[12,at(12)+.6*a2+19,s2*.95-3,6.8+.2*h2],[13.5,at(13.5)+.5*a2+29,-2.6+.42*s2,7.8+.25*h2],[15.2,at(15.2)+.5*a2+39,-1+.45*s2,9.4+.25*h2],[17,at(17)+.5*a2+49,7+.3*s2+.6*b,11+.3*h2+.25*(i%3)],[19,at(19)+.5*a2+59,-3+1.2*b,19+.3*h2],[21.4,at(21.4)+.5*a2+68,-25+1.5*b,33],[24.4,at(24.4)+a2*.4+78,-58+2*b,44],[28,at(28)+88,-98+2.8*b,47])
  const path=(t:number)=>{if(t<=K[0][0])return K[0].slice(1);let j=0;while(j<K.length-2&&K[j+1][0]<=t)j++
   const z=K[max(0,j-1)],c=K[j],d=K[j+1],e=K[min(K.length-1,j+2)],w=d[0]-c[0],u=min(1,(t-c[0])/w),g2=u*u,g3=g2*u;return [1,2,3].map(n=>{const m0=j?(d[n]-z[n])/(d[0]-z[0])*w:0,m1=(e[n]-c[n])/((e[0]-c[0])||1)*w;return (2*g3-3*g2+1)*c[n]+(g3-2*g2+u)*m0+(3*g2-2*g3)*d[n]+(g3-g2)*m1})}
  for(const mate of [0,1]){
   const luck=q(),way_=turn+mate*(.42+.3*q()),sit:[number,number]=[A[0]+cos(way_)*rad*ipe_side(r)[0]-sin(way_)*rad*ipe_side(r)[1],A[1]+cos(way_)*rad*ipe_side(r)[1]+sin(way_)*rad*ipe_side(r)[0]],high=H+(mate?.5*q()-.6:0),out:number[][]=[],side=(i%2?1:-1)*(mate?1:-1)
   for(let j=0;j<many;j++){const t=first+j*step,late=mate?.12:0,[m,off,y]=path(t-late),[x,v,g0]=guide(m,off,0),e=guide(m+1,off,0),w=.72*ease((t-g-late)/1.1),f=ease((t-g-late)/.55)
    // Wing tip to wing tip, and neither of them holds its place exactly.
    const n=.22*ease((t-g-1.5)/2),dx=e[0]-x,dv=e[1]-v,l=hypot(dx,dv)||1,c=side*w+n*(noise(t*.55+luck*70,3)*2-1)*1.6,d=(mate?-.34*w:0)+n*(noise(t*.41+luck*90,9)*2-1)*2,X=x+dv/l*c+dx/l*d,V=v-dx/l*c+dv/l*d
    const Y=max(g0+y+n*(noise(t*.6+luck*50,17)*2-1)*1.3+(mate?.10*w:0),r.height(X,V)+1.9)
    out.push(f<1&&t<g+.6?[mix(sit[0],X,f),mix(sit[1],V,f),mix(A[2]+0,0,1)+mix(r.height(A[0],A[1])+high,Y,f)]:[X,V,Y])}
   places.push(out);all.push({X:new Float32Array(many),V:new Float32Array(many),Y:new Float32Array(many),go:g+(mate?.10:0),red:o.red,luck,sit:.5*PI*(luck-.5),size:(o.red?1.12:1.07)*(.96+.08*q())})}
 })
 // Nobody flies into another: who comes too near gives way, and comes back when there is room. And nobody into him.
 const room=1.62
 for(let j=0;j<many;j++){const t=first+j*step;for(let k=0;k<24;k++)for(let a=0;a<places.length;a++){const P=places[a][j]
   for(let b=0;b<a;b++){const Q=places[b][j],free=ease((t-max(all[a].go,all[b].go))/1.1),dx=P[0]-Q[0],dv=P[1]-Q[1],dy=(P[2]-Q[2])*1.25,d=hypot(dx,dv,dy)||.01,need=mix(1.3,room,free);if(d>=need)continue;const w=.5*(need-d)/d;P[0]+=dx*w;P[1]+=dv*w;P[2]+=dy*w*.8;Q[0]-=dx*w;Q[1]-=dv*w;Q[2]-=dy*w*.8}
   guideAway(P)}
  function guideAway(P:number[]){const m=begun+pace*t;if(t<0||m>far-20)return;const [x,v,y]=guide(m,0,1.7),dx=P[0]-x,dv=P[1]-v,dy=P[2]-y,d=hypot(dx,dv,dy);if(d<5.8&&d>.1){const w=(5.8-d)/d;P[0]+=dx*w;P[1]+=dv*w;P[2]+=max(0,dy)*w}}}
 places.forEach((out,i)=>out.forEach((P,j)=>{all[i].X[j]=P[0];all[i].V[j]=P[1];all[i].Y[j]=P[2]}))
 both.set(low,all);return all
}
const ipe_=(r:Relief):[number,number]=>{const p:[number,number,number]=[0,0,0];wayOf(r).point(ipe.at,ipe.off,p);return [p[0],p[1]]}
// The way from the tree to where he comes from: that side of the crown they sit on.
const ipe_side=(r:Relief):[number,number]=>{const p:[number,number,number]=[0,0,0],[x,v]=ipe_(r);wayOf(r).point(begun,0,p);const l=hypot(p[0]-x,p[1]-v);return [(p[0]-x)/l,(p[1]-v)/l]}
export type Bird={x:number,v:number,y:number,vx:number,vv:number,vy:number,turn:number,nose:number,roll:number,fly:number,wing:[number,number,number,number],tail:[number,number,number]}
// One bird at a second of the flight, with the picture of its wings.
export function birdAt(o:Flight,t:number):Bird{
 const u=min(many-3.01,max(1,(t-first)/step)),i=floor(u),f=u-i,g=1-f,w=[g*g*g/6,(3*f*f*f-6*f*f+4)/6,(-3*f*f*f+3*f*f+3*f+1)/6,f*f*f/6],d=[-g*g/2,(3*f*f-4*f)/2,(-3*f*f+2*f+1)/2,f*f/2],e=[g,3*f-2,1-3*f,f]
 const sum=(A:Float32Array,c:number[],n:number)=>(A[i-1]*c[0]+A[i]*c[1]+A[i+1]*c[2]+A[i+2]*c[3])/n,x=sum(o.X,w,1),v=sum(o.V,w,1),y=sum(o.Y,w,1),vx=sum(o.X,d,step),vv=sum(o.V,d,step),vy=sum(o.Y,d,step),ax=sum(o.X,e,step*step),av=sum(o.V,e,step*step),ay=sum(o.Y,e,step*step)
 const s=t-o.go,fly=ease(s/.42),V=hypot(vx,vv),speed=max(3,V),home=o.sit
 // To the left positive. A bird leans into a bend until wings and weight agree.
 const across=(vx*av-vv*ax)/speed,lean=Math.atan(across/9.81),roll=-max(-1.05,min(1.05,lean))*ease(s/1.0)
 // Quick strokes when it leaves, slow deep ones on the way, now and then a glide.
 const T=2.3+1.1*o.luck,c=((s/T+o.luck*3)%1+1)%1,glide=ease((s-2.6)/.6)*ease((c-.60)/.10)*ease((1-c)/.10)*ease(1-(vy-.2)/1.6),power=(1-glide),beat=4.15*s-1.15*exp(-max(0,s)/1.1)+o.luck,a=2*PI*beat
 // A quicker way down than up; the hand follows the arm.
 const b=a+.32*sin(a),stroke=cos(b),down=sin(b),raise=.5-.5*sin(b-.45),deep=mix(.58,.70,exp(-max(0,s)/1.2))
 const A=mix(.13+.02*sin(t*3+o.luck*9),.12+deep*stroke,power),B=mix(-.09,.06-.62*raise*raise,power),shut=mix(.05,.50*raise*raise,power),load=mix(.32,.9*down,power)
 return {x,v,y:y-.026*stroke*power*fly,vx,vv,vy,turn:fly>0&&V>.3?atan2(vv,vx):home,fly,roll,nose:mix(.95,atan2(vy,speed)*.72+.05+.010*ay*0,fly),
  wing:[mix(-1.12,A,fly),mix(-.10,B,fly),mix(1,shut,fly),load*fly],tail:[mix(0,.30*down,power)*fly,.10+.85*(1-ease((s-.2)/1.1))*fly+.32*Math.abs(roll),.55*vy/8+.10*sin(a-1.3)*power+.0*V]}
}
function raise({root,r,way,clock,low}:Stage):Moment{
 const all=flights(r,low),since=cue(begun,pace),group=new T.Group();group.name='Macaws';root.add(group)
 const {m:mat,shade}=plumage(),simple=bird(false),forms=low?[simple]:[bird(true),simple],near=low?0:15
 const mesh=forms.map((g0,k)=>{const {g,own,shade:n}=dressed(g0,simple);for(const name of ['wing_','tail_']){const a=new T.InstancedBufferAttribute(new Float32Array(4*all.length),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)}
  const o=new T.InstancedMesh(g,mat,all.length);o.name=k||low?'Macaws afar':'Macaws';o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false;o.customDepthMaterial=shade;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0
  o.onBeforeShadow=()=>g.setDrawRange(own,n);o.onAfterShadow=()=>g.setDrawRange(0,own);o.userData.own=own/3;o.userData.shade=n/3;group.add(o);return o})
 const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YZX'),P=new T.Vector3(),S=new T.Vector3();let t=-9,open=false,warm=3,now=0;const [tx,tv]=ipe_(r)
 const moment:Moment={name:'macaws',from:begun,to:seen[1],at:new T.Vector3(tx,r.height(tx,tv)+9,-tv),level:0,
  step(clock_,s){
   now=clock_;open=way.at>seen[0]&&way.at<seen[1];const real=since(clock_,way);t=(timeOf(real,way)-begun)/pace;if(!open||real<=0){moment.level=0;moment.at.set(tx,r.height(tx,tv)+9,-tv);return}
   // Where the middle of them is, those near to him first.
   let n=0,x=0,y=0,z=0;for(const o of all){const b=birdAt(o,t),w=(.15+b.fly)/(6+hypot(b.x-s[1],b.v-s[2]));n+=w;x+=b.x*w;y+=b.y*w;z-=b.v*w}
   moment.at.set(x/n,y/n,z/n);const d=hypot(x/n-s[1],z/n+s[2]);moment.level=min(1,(.25+.75*ease(real/1.6))*min(1,36/max(36,d)))*ease((seen[1]-way.at)/20)},
  roam(eye){
   if(warm>0)warm--;group.visible=open||warm>0;if(!group.visible)return
   const list=all.map((o,i)=>{const b=birdAt(o,t);return {o,b,i,far:hypot(b.x-eye.x,b.y-eye.y,b.v+eye.z)}}).filter(k=>warm>0||k.far<320).sort((a,b)=>a.far-b.far),count=mesh.map(()=>0)
   list.forEach(({o,b,far},k)=>{
    // On the bough they shift from foot to foot and look about.
    const j=low?0:k<near&&far<48?0:1,c=count[j]++,g=mesh[j].geometry.attributes,sway=(1-b.fly)*.12*sin(now*1.7+o.luck*40);M.compose(P.set(b.x,b.y,-b.v),Q.setFromEuler(E.set(b.roll+sway,b.turn+sway*2,b.nose)),S.setScalar(o.size));mesh[j].setMatrixAt(c,M)
    ;(g.wing_ as T.InstancedBufferAttribute).setXYZW(c,...b.wing);(g.tail_ as T.InstancedBufferAttribute).setXYZW(c,...b.tail,(o.red?0:1)+.98*o.luck)})
   mesh.forEach((o,j)=>{if(warm>0&&!count[j]){o.setMatrixAt(0,M.makeScale(0,0,0));count[j]=1}o.count=count[j];o.visible=count[j]>0;o.instanceMatrix.needsUpdate=true;for(const n of ['wing_','tail_'])o.geometry.attributes[n].needsUpdate=true})
  }}
 void clock;group.visible=false;return moment
}
export const macaws:Plan={
 claim(r,keep,trees){
  // The tree, the sight of it from the bend after the eighth fence, and the air through which they come.
  const [x,v]=ipe_(r),way=wayOf(r),p:[number,number,number]=[0,0,0];keep.push({x,v,r:8})
  trees.push({kind:'pine',x,v,h:ipe.h,name:'giant7',near:true})
  for(let m=742;m<=852;m+=8)for(const o of [-9.5,9.5]){way.point(m,o,p);if(hypot(p[0]-x,p[1]-v)>7)keep.push({x:p[0],v:p[1],r:3.4})}
  for(const m of [744,756])for(const d of [16,26,36]){way.point(m,0,p);const l=hypot(x-p[0],v-p[1]);keep.push({x:p[0]+(x-p[0])/l*d,v:p[1]+(v-p[1])/l*d,r:4})}
 },
 raise
}
