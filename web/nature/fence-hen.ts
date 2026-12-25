// Who lives in the hen house: she has heard a horse, and puts her head out of the window to see who comes. One skin from
// the breast to the crown, so that nothing of her is stuck on but what is stuck on a hen: comb, beak, wattles and eyes.
import {L,type C,type P} from '../wild-houses'
import {H,form,solidOf} from './crafted'
import type {Bench} from './fence-bench'
const {sin,cos,PI,abs,floor,min,max}=Math
const ease=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// Brown, a pale one with a pencilled neck, black, and red.
const coats:C[]=[[.235,.082,.026],[.60,.565,.49],[.020,.017,.016],[.150,.040,.017]],flesh:C=[.46,.028,.022]
// From below: height, half her width, half her depth, how far out of the window, and how much of the head's turn.
const rows=[[0,.070,.050,-.016,0],[.028,.099,.082,-.004,0],[.068,.109,.103,.008,.04],[.108,.103,.104,.016,.10],[.145,.087,.088,.024,.22],[.178,.062,.065,.034,.42],[.212,.039,.043,.048,.7],[.245,.030,.033,.060,.9],[.264,.0275,.034,.066,1],[.282,.0260,.0350,.068,1],[.298,.0215,.0305,.066,1],[.308,.0125,.0190,.063,1],[.311,0,0,.062,1]] as const
const at=(v:number)=>{const q=max(0,min(.9999,v))*(rows.length-1),i=floor(q),t=q-i,g=(j:number)=>rows[max(0,min(rows.length-1,j))];return [0,1,2,3,4].map(j=>{const a=g(i-1)[j],b=g(i)[j],c=g(i+1)[j],d=g(i+2)[j];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))})}
// x and y are the middle of the sill, z the dark of the window; `turn` is where she looks, 0 straight at the rider.
export function hen(b:Bench,x:number,y:number,z:number,turn:number,which:number,S=1){
 const {k}=b,coat=coats[which%4]
 // A point as she would name it: across, up, out along the beak; w is how much of the turn it takes part in.
 const put=(a:number,h:number,o:number,w:number,out:number):P=>{const t=turn*w;return [x+S*(a*cos(t)+o*sin(t)),y+S*h,z+S*(out-a*sin(t)+o*cos(t))]}
 const part=(nu:number,nv:number,f:(u:number,v:number)=>[number,number,number,number,number],l:number,t:C|((u:number,v:number)=>C))=>{const from=k.p.length/3;form(k,nu,nv,(u,v)=>put(...f(u,v)),l,t);const s=solidOf(k),e=S||1
  // Told once more without the turn, for the feathers and the skin about the eye.
  for(let i=from;i<k.p.length/3;i++){const X=(k.p[i*3]-x)/e,Y=(k.p[i*3+1]-y)/e,Z=(k.p[i*3+2]-z)/e;let w=1,out=.066;if(l===H.plume){let q=0;while(q<rows.length-2&&rows[q+1][0]<Y)q++;const n=max(0,min(1,(Y-rows[q][0])/(rows[q+1][0]-rows[q][0])));out=rows[q][3]+n*(rows[q+1][3]-rows[q][3]);w=rows[q][4]+n*(rows[q+1][4]-rows[q][4])}const c=cos(turn*w),d=sin(turn*w),o=Z-out;s[i*3]=X*c-o*d;s[i*3+1]=Y;s[i*3+2]=X*d+o*c}}
 part(20,20,(u,v)=>{const [h,W,D,out,w]=at(v),A=-2*PI*u,c=cos(A),front=sin(A),
  // Her wings lie closed along her sides, with a fold where they meet the breast; the neck is ruffled a little.
  wing=ease(.62,.80,abs(c))*ease(.0,.035,h)*ease(.150,.105,h),ruff=ease(.13,.17,h)*ease(.25,.22,h)*(.030*sin(A*7+h*60)+.022*sin(A*4-h*110)),breast=.05*ease(.35,1,front)*ease(.02,.06,h)*ease(.15,.10,h),lie=1+.075*wing+ruff+breast;return [W*lie*c,h,D*lie*front,w,out]},H.plume,coat)
 const [,,,out]=rows[9]
 // The comb: five points, the middle one highest, a little limp towards the back.
 part(6,22,(u,v)=>{const A=-2*PI*u,o=.034-.066*v,crown=.3115-abs(o-.002)**1.6*2.6,tip=.007+.019*sin(PI*min(1,v*1.04))**.6*(.42+.58*abs(sin(PI*(v*5+.02)))**.8),q=.5+.5*sin(A),lean=.004*sin(v*7+which)*q*q;return [.0042*cos(A)*(1-.62*q)+lean,crown-.007+(tip+.007)*q,o-.003*q,1,out]},H.horn,(u)=>{const q=.80+.30*(.5-.5*sin(2*PI*u));return [flesh[0]*q,flesh[1]*q,flesh[2]*q]})
 // The beak, hooked at its end, darker along the ridge.
 part(8,5,(u,v)=>{const A=-2*PI*u,q=(1-v)**.72;return [.0088*q*cos(A),.2765+.0085*q*sin(A)-.007*v*v,.030+.030*v,1,out]},H.horn,(u,v)=>{const e=.72+.4*v;return which===2?[.13*e,.105*e,.075*e]:[.50*e,.31*e,.115*e]})
 for(const s of [-1,1]){
  part(7,6,(u,v)=>{const A=-2*PI*u,q=sin(PI*(1-v))**.7*(1.15-.45*v);return [s*(.0085+.002*sin(PI*v))+.0036*q*cos(A),.2360+.036*v,.0295+.0098*q*sin(A),1,out]},H.horn,flesh)
  part(8,3,(u,v)=>{const A=-2*PI*u*s,q=cos(v*PI/2);return [s*(.0238+.0034*sin(v*PI/2)),.2865+.0052*q*sin(A),.0185+.0056*q*cos(A),1,out]},H.glass,(_,v)=>v<.5?[.42,.15,.018]:[.008,.006,.005])
 }
}
// Straw on the sill, and what hangs over it.
export function litter(b:Bench,x:number,y:number,z:number,W:number,n:number){
 const {k,r}=b;for(let i=0;i<n;i++){const X=x+W*(2*r()-1),a=2.4*(r()-.5),l=.05+.08*r(),drop=r()<.4?.05+.04*r():.012*r(),o=.012+.030*r(),e=.0016+.0014*r(),q=.7+.6*r(),t:C=[.50*q,.36*q,.135*q],A:P=[X,y+.004+.012*r(),z],B:P=[X+l*sin(a),y+.010-drop,z+o+l*.35];k.tri([A[0]-e,A[1],A[2]],[A[0]+e,A[1],A[2]],B,L.plain,t);k.tri([A[0],A[1]+e,A[2]],[A[0],A[1]-e,A[2]],B,L.plain,t)}
}
