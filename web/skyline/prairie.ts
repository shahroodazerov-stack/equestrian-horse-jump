// What oil has built on the prairie in fifty years, and the little that stood there before. Each
// good year left a tower, each bad one a car park. None of them exists.
import {luck,part,type P3,type Site,type Skin} from './kit'
import {coolers,eight,fringe,mast,ring} from './roofs'
import {stained,type Look} from './towers'

const {round,floor}=Math
type XZ=[number,number]
const glass=(o:Look,more:Partial<Skin>={}):Skin=>({form:3,wall:0x5d7079,trim:0x71858d,glass:o.glass??0x3a5563,shine:.24,storey:4,bay:1.5,wide:1.42,tall:3,sill:.5,reveal:.04,foot:9,plant:27,blinds:.25,aged:.05,use:0,lit:o.lit??.24,warm:4,power:1,seed:luck(o.seed,7),away:o.away??0,...more})
// ---------------------------------------------------------------- the pair with the caps
// Rose granite and strips of blue glass, corners cut in three steps, a cap of glass that somebody called a hat.
export function capped(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,a=W/2,d=D/2,wall=o.wall??0xa98a7c,Y=H*.86,f=k.skin(glass(o,{form:0,wall,trim:stained(wall,.76),glass:0x2c4250,shine:.16,storey:3.9,bay:3,wide:1.9,tall:2.1,sill:.9,reveal:.18,aged:.25})),g=k.skin(glass(o,{glass:o.glass??0x3d6170}))
 const plan=(q:number):XZ[]=>{const x=a*q,z=d*q,c=2.6*q;return [[-x+2*c,z],[x-2*c,z],[x-2*c,z-c],[x-c,z-c],[x-c,z-2*c],[x,z-2*c],[x,-z+2*c],[x-2*c,-z],[-x+2*c,-z],[-x,-z+2*c],[-x,z-2*c],[-x+c,z-2*c],[-x+c,z-c],[-x+2*c,z-c]]}
 s.tube(plan(1),plan(1),0,Y,f);s.solid(ring(a,d),0,Y,f);s.box(-a*.34,a*.34,d-.4,d+.5,9,Y+4,g);s.box(-a-.5,-a+.4,-d*.34,d*.34,9,Y+4,g)
 // Three set-backs, each with a rail of stone, then the hat.
 let y=Y;for(const [q,h] of [[.86,.045],[.72,.04]] as const){s.tube(plan(q),plan(q),y-1,y+H*h,f);s.lump(-a*q-.3,a*q+.3,d*q-.4,d*q+.3,y+H*h-.8,y+H*h+.5,f,stained(wall,1.12));y+=H*h}
 s.tube(plan(.6),plan(.6),y-1,y+H*.02,g);y+=H*.02;s.tube(plan(.6),plan(.26),y,H,g,part.pane,o.trim??0x9db0a8,.5);s.lump(-a*.26,a*.26,-d*.26,d*.26,H-.6,H+1.4,f,0xc9b98c);if(!low)for(const e of [-1,1])s.lump(e*a*.9-.6,e*a*.9+.6,d*.62,d*.8,Y,Y+2.4,f,0x8d8f8c)
 s.lamp(0,H+2.4,0,0xff2a14,3,1);if(luck(seed,3)<.5)mast(s,0,0,H+1,H*.07,.8,f)
}
// ---------------------------------------------------------------- red granite, sawn off
// Built in the year before the price fell. Its corners are teeth, so that eight directors have two windows each.
export function toothed(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,a=W/2,d=D/2,t=3.4,wall=o.wall??0x8a4a3c,f=k.skin(glass(o,{form:2,wall,trim:stained(wall,.7),glass:0x2a2f33,shine:.14,storey:3.9,bay:1.6,wide:1.5,tall:1.9,sill:1.1,reveal:.12,aged:.3,plant:0}))
 const n=low?2:3,p:XZ[]=[[-a+n*t,d],[a-n*t,d]];for(let i=0;i<n;i++)p.push([a-(n-i)*t,d-(i+1)*t],[a-(n-i-1)*t,d-(i+1)*t]);p.push([a,-d+t],[a-t,-d],[-a+t,-d],[-a,-d+t]);for(let i=n-1;i>=0;i--)p.push([-a+(n-i-1)*t,d-(i+1)*t],[-a+(n-i)*t,d-(i+1)*t])
 s.tube(p,p,0,H*.93,f);s.solid(ring(a,d),0,H*.93,f)
 // The roof is one slope of glass over the last floors.
 const P=(u:number,y:number,w:number)=>s.at(u,y,w),Y=H*.93;s.k.wall([P(-a+n*t,Y,d),P(a-n*t,Y,d),P(a-n*t,H,-d*.2),P(-a+n*t,H,-d*.2)],f,part.pane,0x7d8f92,.35);for(const e of [-1,1]){const q:P3[]=[P(e*(a-n*t),Y,d),P(e*(a-n*t),Y,-d*.2),P(e*(a-n*t),H,-d*.2)];s.k.wall(e>0?q:[q[1],q[0],q[2]],f,part.plain,stained(wall,.95))}
 s.lump(-a+n*t,a-n*t,-d,-d*.2,Y,H-1.4,f,stained(wall,.9));fringe(s,W*.6,D*.4,H-1.6,f,seed,low,'glass');s.lamp(0,H+1,-d*.2,0xff2a14,2.6,1)
}
// ---------------------------------------------------------------- poured concrete
// Ribs from the pavement to the plant room, and a blind head on which the name of the bank has changed four times.
export function ribbed(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,wall=o.wall??0xaaa090,f=k.skin(glass(o,{form:1,wall,trim:stained(wall,.42),glass:0x1f2628,shine:.08,storey:3.7,bay:2.3,wide:1.15,tall:2.2,sill:.8,reveal:.5,foot:10,plant:0,aged:.9,blinds:.4,warm:3.7})),head=k.skin({form:4,wall:stained(wall,.94),storey:5,bay:6,wide:3,tall:3,aged:1,away:o.away??0}),Y=H-9
 s.box(-a,a,-d,d,0,Y,f);s.box(-a-.6,a+.6,-d-.6,d+.6,Y,H,head);if(!low){const n=round(W/4.6);for(let i=0;i<=n;i++){const u=-a+i*W/n;s.lump(u-.35,u+.35,d-.1,d+.8,8,Y,f,stained(wall,1.05))}const m=round(D/4.6);for(let i=0;i<=m;i++){const w=-d+i*D/m;s.lump(-a-.8,-a+.1,w-.35,w+.35,8,Y,f,stained(wall,1.05));s.lump(a-.1,a+.8,w-.35,w+.35,8,Y,f,stained(wall,1.05))}}
 // The sign, and the ghost of the one before it.
 const q=[0xb8352c,0x1f5f8a,0x2f7d5a,0xc78a2a][floor(4*r(3))];s.lump(-a*.62,-a*.62+6,d+.6,d+.9,Y+2,Y+7,head,q);s.lump(-a*.62+7.5,-a*.62+7.5+W*.32,d+.6,d+.8,Y+3.1,Y+5.9,head,stained(wall,.7));coolers(s,a*.1,0,H,low?1:3,head);fringe(s,W,D,H,head,seed,low);if(r(4)<.6)mast(s,a*.4,-d*.3,H,14+10*r(5),.8,head);else s.lamp(a*.7,H+2,0,0xff2a14,2.2,1)
}
