// The grey picture of the vet, worked out and not photographed: a plane of sound
// that goes through tissue, and what comes back of it. A linear probe, so the
// picture is a rectangle, seven centimetres deep. Everything lies in three
// dimensions, and whoever moves the probe cuts it somewhere else.
export type Subject='empty'|'one'|'two'|'heart'|'hearts'|'filly'|'colt'
const W=250,H=280,wide=62,deep=70                 // points of the picture, and millimetres
const {sqrt,exp,sin,cos,max,min,abs,hypot,PI,floor}=Math
const clip=(x:number)=>x<0?0:x>1?1:x,ease=(a:number,b:number,x:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
const N=256
// Speckle: many small echoes on top of each other. Wider than high, because the
// beam is, and never the same twice.
function grain(seed:number){
 let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647,a=new Float32Array(N*N),b=new Float32Array(N*N),out=new Float32Array(N*N)
 for(let i=0;i<a.length;i++){const m=sqrt(-2*Math.log(r()+1e-9)),p=2*PI*r();a[i]=m*cos(p);b[i]=m*sin(p)}
 const soft=(v:Float32Array)=>{const o=new Float32Array(N*N),kx=[.06,.24,.4,.24,.06],ky=[.25,.5,.25];for(let y=0;y<N;y++)for(let x=0;x<N;x++){let t=0;for(let j=0;j<3;j++)for(let i=0;i<5;i++)t+=kx[i]*ky[j]*v[((y+j-1+N)%N)*N+(x+i-2+N)%N];o[y*N+x]=t}return o}
 const p=soft(a),q=soft(b);let sum=0;for(let i=0;i<out.length;i++)sum+=out[i]=hypot(p[i],q[i]);const k=out.length/sum;for(let i=0;i<out.length;i++)out[i]*=k
 return out
}
// Slow clouds for the tissue itself.
function clouds(seed:number){
 let s=seed;const n=32,g=Float32Array.from({length:n*n},()=>(s=(s*16807)%2147483647)/2147483647),at=(x:number,y:number)=>g[((y%n+n)%n)*n+(x%n+n)%n]
 return (x:number,y:number)=>{const i=floor(x),j=floor(y),f=ease(0,1,x-i),h=ease(0,1,y-j);return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-h)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*h}
}
// Distance to a rod from a to b, for backs and legs.
const rod=(x:number,y:number,ax:number,ay:number,bx:number,by:number)=>{const dx=bx-ax,dy=by-ay,u=clip(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return hypot(x-ax-dx*u,y-ay-dy*u)}
export type Spot={at:number,size:number,x:number,y:number}
export type Sonogram=ReturnType<typeof sonogram>
export function sonogram(canvas:HTMLCanvasElement,what:Subject,seed:number){
 canvas.width=W;canvas.height=H
 const pen=canvas.getContext('2d')!,image=pen.createImageData(W,H),px=image.data,g=[grain(seed%99991+7),grain(seed%77777+31),grain(seed%55555+91)],cloud=clouds(seed%31337+5),pick=((seed*48271)%2147483647)/2147483647
 for(let i=3;i<px.length;i+=4)px[i]=255
 // The first ring lies on one side, a second one on the other. `at` is where the
 // probe has to be, from -1 on the left to 1 on the right.
 const side=pick<.5?-1:1,first:Spot={at:side*(.34+.3*pick),size:what==='heart'||what==='hearts'?31:16+Math.round(3*pick),x:wide/2+side*3,y:33},second:Spot={at:-side*(.42+.28*((pick*7)%1)),size:what==='hearts'?27:13+Math.round(3*((pick*5)%1)),x:wide/2-side*4,y:36}
 const foal=what==='filly'||what==='colt',spots:Spot[]=what==='empty'?[]:what==='two'||what==='hearts'?[first,second]:foal?[{at:0,size:58,x:wide/2,y:36}]:[first]
 const reach=foal?70:46                   // millimetres from the left end of the way to the middle
 // How strongly a point sends sound back, from 0 for water to 1 for bone.
 function echo(x:number,y:number,s:number,t:number,beat:number){
  const bend=2.2*sin(x*.11+s*3)+1.4*sin(s*5+1),wy=y+bend*.35
  let e:number
  if(foal){
   // The womb is a lake by now, and somebody swims in it.
   const f=cloud(x*.10+s*3,y*.12+9),wall=hypot((x-31)/36,(y-37)/27)+.05*(cloud(x*.2,y*.2)-.5);e=.40+.24*f
   const z=s*reach*.42,in_=1-ease(.93,1.0,wall);let v=.012
   if(in_>0){
    // It lies on its back in the bend of the lake, all head and belly. What the
    // sound meets head on is bright, and what stands along it is hardly there.
    const sway=.9*sin(t*.9),X=x-30+sway,Y=y-41-.6*sin(t*.7+1),row=1.7*sin(t*1.3),thick=(r:number)=>r*r>z*z?r-sqrt(r*r-z*z):r+abs(z)
    const lumps=1.1*(cloud(x*.34,y*.34+s*2)-.5),form=(X:number,Y:number)=>{
     const trunk=hypot((X+4.5)/1.55,Y-1.5+.018*(X+4)**2)-7.2,rump=hypot(X+14,(Y-.5)*1.1)-4.6,neck=rod(X,Y,5,-1,10,-5.5)-3.4,skull=hypot(X-13.5,Y+7)-4.7,nose=rod(X,Y,14.5,-6,20,-1.6)-(2.7-.05*(X-14)),limbs=min(rod(X,Y,2,-4,5+row,-11.5),rod(X,Y,5+row,-11.5,10+row*1.4,-12.5),rod(X,Y,-12,-3,-9-row,-10),rod(X,Y,-9-row,-10,-3-row*1.5,-12))-1.15
     const soft_=(a:number,b:number,k:number)=>{const h=clip(.5+.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)}
     return min(soft_(soft_(trunk,rump,3),soft_(neck,soft_(skull,nose,2.5),2.5),2.5),limbs+thick(1.15)*.5)+thick(7)*.55+lumps*.8
    },d=form(X,Y),up=clip(.16+.95*abs(form(X,Y+.5)-form(X,Y-.5)))**1.6
    if(d<0){v=.17+.20*cloud(x*.42,y*.42+s*4)+.08*ease(0,-3,d)
     // The back is a string of beads with a shadow under each. Ribs, a skull with
     // a hole for the eye, and in the chest something that never stops.
     const back=Y-(6.1-.030*(X+4)**2);if(X>-17&&X<8&&abs(z)<4)v+=.62*exp(-(back*back)/.55)*ease(-.35,.6,sin(X*2.35+.4*sin(X)))
     if(X>-6&&X<5&&Y<5)v+=.26*ease(.45,1,sin(X*2.0-Y*.30))*exp(-((Y-.5)**2)/16)
     if(hypot((X-1.5)/1.1,Y+.6)<2.0)v=.04+.62*beat
     if(hypot((X+8)/1.5,Y+.2)<1.9)v*=.18
     if(hypot(X-14.4,Y+7.2)<1.15)v=.02;else if(hypot(X-13.5,Y+7)<3.4)v*=.62
    }
    v=max(v,.92*up*exp(-(d*d)/.30)*(.35+.75*cloud(x*.7,y*.7)))
    // Two short strokes like a sign of equality. Behind the cord on a colt, under
    // the tail on a filly, and whoever knows that has no need to ask.
    const [mx,my]=what==='colt'?[-6.2,-5.4]:[-16.6,-4.2],tx=X-mx,ty=Y-my;v=max(v,.95*(exp(-((ty-.62)**2)/.09)+exp(-((ty+.62)**2)/.09))*exp(-(tx*tx)/1.0)*(abs(z)<9?1:0))
    // The skin of the inner water, as thin as breath, and the cord.
    const inner=hypot((X+1)/25,(Y+2)/18)-1;v=max(v,.26*exp(-(inner*inner)/.0007)*up**.2*(.3+.9*cloud(x*.3+2,y*.3)))
    v=max(v,.40*exp(-((X+1.5-1.1*sin(Y*.7))**2)/.5)*ease(-5,-6.5,Y)*ease(-19,-15,Y))
   }
   e=e*(1-in_)+v*in_;e+=.45*exp(-((wall-1)**2)/.0012)
  }else{
   // Gut and fat all round, with bright curls of gas that let nothing through.
   const f=cloud(x*.16+s*2.2,wy*.24+s*1.4+5);e=.16+.30*f*f+.05*cloud(x*.5+3,y*.5)
   const gas=(y-58-3*sin(x*.13+s*4)-4*cloud(x*.12+s*3,2));e+=.55*exp(-(gas*gas)/1.6);if(gas>1)e*=.30+.18*exp(-gas*.2)
   // The womb: a grey round thing in the horns, a long one in the middle.
   const mid=exp(-s*s/.03),cx=wide/2+7*s,cy=34+2.4*sin(s*4+pick*6),rx=15.5+15*mid+1.5*sin(s*9),ry=(what==='heart'||what==='hearts'?19:15)-3.5*mid,q=hypot((x-cx)/rx,(wy-cy)/ry)+.05*(cloud(x*.22,y*.22+s*5)-.5)
   const womb=1-ease(.92,1.02,q);if(womb>0){const fold=.5+.5*cos(7*Math.atan2((wy-cy)/ry,(x-cx)/rx)+2*sin(s*3)),v=.40+.15*cloud(x*.35+s*6,wy*.35)-.05*fold*ease(.3,.8,q)+.22*exp(-((q-.02)**2)/.004)*(1-min(1,spots.length));e=e*(1-womb)+v*womb}
   e+=.20*exp(-((q-1)**2)/.0016)
   for(const o of spots){
    const R=o.size/2,z=(s-o.at)*reach,r2=R*R-z*z;if(r2<=0){continue}
    const r=sqrt(r2),dx=x-o.x,dy=y-o.y,big=o.size>22,n=hypot(dx/(big?1.12:1),dy/(big?.92:1))+(big?1.3*(cloud(x*.13,y*.13)-.5):.25*(cloud(x*.3,y*.3)-.5)),in_=1-ease(r-.45,r+.35,n)
    let v=.008
    // Two short bright lines where the sound meets the ring head on.
    const pole=exp(-((abs(dy)-r)**2)/.20)*exp(-(dx*dx)/(big?26:7));
    if(big){
     // On its floor lies the bean, and across the water runs a thin skin.
     const bx=dx-2.2,by=dy-r*.40,u=hypot(bx/5.4,by/3.3)+.10*(cloud(x*.8,y*.8)-.5),lies=(1-ease(.82,1.05,u))*exp(-z*z/16);v=max(v,(.44+.26*cloud(x*.9+4,y*.9))*lies)
     const skin=dy-r*.36-.9*sin(dx*.35);v=max(v,.50*exp(-(skin*skin)/.16)*(1-.8*lies))
     const h=exp(-((bx-.5)**2+(by+.2)**2)/1.25)*exp(-z*z/7);v=v*(1-h)+h*(.05+1.05*beat)
    }
    e=e*(1-in_)+v*in_+.75*pole*(z*z<r2*.25?1:.3)
    // Water does not weaken the sound. Below it everything is lighter.
    if(dy>r*.6)e*=1+.50*exp(-max(0,dy-r)/16)*ease(r*1.02,r*.72,abs(dx))*ease(r*.6,r*1.02,dy)
    // The coat of the ring, a little lighter than the rest.
    e+=.09*exp(-((n-r-.8)**2)/1.1)
   }
  }
  // Close to the probe lie the walls of the gut, line above line.
  const near=y<7?.55*exp(-((y-1.1)**2)/.5)+.42*exp(-((y-3.3)**2)/.25)+.30*exp(-((y-5.2)**2)/.5):0
  return max(e*ease(2.5,8,y)+near,0)
 }
 let phase=0
 return {
  spots,wide,deep,foal,
  // Where the vet draws his circle, in millimetres.
  sign:(what==='colt'?[23.8,35.6]:[13.4,36.8]) as [number,number],
  // One picture. `s` is where the probe is, -1 to 1, `t` the time in seconds,
  // and `rate` how often the heart beats in a second.
  draw(s:number,t:number,rate=2.5,still=false){
   phase=t*rate%1;const beat=exp(-((phase-.25)**2)/.012)+.45*exp(-((phase-.52)**2)/.010),a=s*5.3,k0=.5+.5*cos(a),k1=1-k0,drift=still?0:floor(t*9)%3,shake=still?0:.35*sin(t*1.25)
   const ox=floor(s*61)&255,oy=floor(s*23)&255
   for(let j=0;j<H;j++){
    const y=j/H*deep,yy=y+shake*y*.02,fade=exp(-max(0,y-20)*.013)*(1+.10*sin(y*.55)*exp(-y*.05))
    for(let i=0;i<W;i++){
     const x=i/W*wide,e=echo(x,yy,s,t,beat),u=((j+oy)&255)*N+((i+ox)&255),w=((j+oy*3+97)&255)*N+((i+ox*2+53)&255),n=k0*g[0][u]+k1*g[1][w]+.18*(g[2][((j*2+drift*83)&255)*N+((i*2+drift*37)&255)]-1)
     // Strong echoes are pressed together, as the machine does it.
     const v=clip(1.24*Math.pow(max(0,e*fade*(.46+.54*n)),.82)-.035)*255+2.5*g[2][w],o=4*(j*W+i)
     px[o]=v*.95;px[o+1]=v*.985;px[o+2]=v
    }
   }
   pen.putImageData(image,0,0)
  }
 }
}
