// The body of a scripted rider from version 26 on, where the horse is a body that the aids
// push on. What he wants (so fast, so well gathered, so much of a turn) becomes legs that press
// in the beat of the canter, light or strong, hands that take and give, his own weight, and
// the fold over the fence. Where the game rides an aid for him he leaves it alone.
import {St,type Assists} from '../../content/ride-events'
import type {Controls} from '../../web/sim'
import type {Timing} from './hands'
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x)),fine=(x:number)=>Math.round(x*32)/32
// The leg belongs where the leading foreleg lands: a little past half of the stride.
export const moment=.61
const LEGS=250,HAND=.75
const presses=(ms:number)=>.35+.65*clip(ms/150)
export type Wish={turn:number,speed:number,gather:number,still:boolean} // radians a second, metres a second, 0 to 1, and no leg now
export class Horseman{
 private at=[-1,-1];private long=[0,0];private stride=-1;private folds=0;private landed=9;private err=0;private last=0;private grip=0;private more=0;private wide=false // `wide`: he left the ground in a gallop
 constructor(private help:Assists,private t:Timing,private bell:()=>number){}
 ride(s:Float32Array,m:Controls,q:Wish,pace:number){
  const {help,t,bell}=this,tick=s[0],air=s[19]>=0,gait=s[5],phase=s[7],rate=Math.max(.6,s[10]),gives=s[St.Left]>=0&&s[St.Left]<.45
  const full=.80/(gait>3?Math.max(1,pace/6.4):1),turn=clip(Math.abs(q.turn)/full),side=q.turn<0?-1:1,inner=side>0?1:0
  m[0]=fine(clip(q.turn/full,-1,1));m[2]=m[3]=m[4]=0;m[8]=m[9]=0
  if(help.takeOff)m[1]=fine(q.speed>8.4?clip((q.speed/9.5-1)/.12,-1,1):clip((q.speed/6.1-1)/.2,-1,1))
  else if(!air&&gait>0){
   // Once in a stride (in a trot at each step) he makes up his mind how strong the leg shall be.
   const half=gait===2?.5:1,place=gait===2?.62:gait===1?.8:t.moment??moment,x=((phase-place)/half%1+1)%1,left=(1-x)*half/rate // seconds to the moment
   if(phase<this.last-.4||gait===2&&this.last<.5&&phase>=.5)this.stride=-1
   this.last=phase
   if(this.stride<0){
    // Never a hand without a leg: the slower and the rounder, the more of both.
    const lack=q.speed-pace;this.more=clip(this.more+16*lack,-25,q.speed>7.6?120:60)
    const need=gait<3?150:this.landed<.12?0:clip(84+this.more+LEGS*lack+75*(q.gather-.35)+(help.turn?0:30*turn),pace>q.speed+.7?0:62,200)
    const beside=t.beat*bell()+((t as any).shift??0)
    for(const i of [0,1]){
     let ms=need
     if(turn>.2&&gait>=3&&!help.turn){const bends=clip(need+95*turn,70,200);ms=i===inner?bends:Math.min(need*(1-.35*turn),bends-120*turn)} // what bends him is that the inner leg does more
     this.long[i]=q.still?0:ms<45?0:ms
     const human=(t as any).late;this.at[i]=this.long[i]?tick+Math.max(1,Math.round(120*(human===undefined||gait!==3?left-this.long[i]!/2000+beside:left-.10/rate+human+beside))):-1
    }
    this.stride=1
   }
   for(const i of [0,1])if(this.at[i]>=0&&tick>=this.at[i]){const ms=(tick-this.at[i])/.12;if(ms<this.long[i])m[8+i]=fine(presses(ms));else this.at[i]=-1}
  }
  if(!help.balance){
   // Take and give: closed while the hind feet come under and carry, open before they leave.
   const over=pace-q.speed,want=air||gives?0:clip(.10+.50*q.gather+HAND*over,0,.95)
   const take=phase>.02&&phase<.5&&gait>=3
   this.grip+=clip((take?want:want*.35)-this.grip,-10/120,7/120)
   let l=this.grip,r=this.grip
   if(turn>.12&&!air&&!gives&&!help.turn){
    // The inner rein opens the turn, and the outer one takes over as he comes round.
    // In a gallop he leaves that rein nearly alone: pulled there, the horse runs out over his shoulder.
    const still=clip(1.1*turn-s[32]*side/full),fast=s[5]>3,out=fast?.45*turn:.42*turn*(1-.7*still),inn=fast?.18*turn+.14*still:.20*turn+.55*still;if(inner){r=Math.max(r,inn);l=Math.max(l,out)}else{l=Math.max(l,inn);r=Math.max(r,out)}}
   m[2]=fine(r-l);m[3]=fine((l+r)/2)
   m[4]=air||s[St.Left]>=0&&s[St.Left]<1?0:-.35*clip(q.gather*1.3-.4)
  }
  if(!help.seat){
   if(air){
    if(this.landed>0){this.err=t.fold*bell();this.folds=0}
    this.landed=0;this.folds+=1/120
    m[4]=this.folds<.01+Math.abs(this.err)?0:s[19]<(this.wide?.46:.62)+this.err?.85:0
   }else{this.wide=gait>3;this.landed+=1/120;if(this.landed<.4)m[4]=0;}
  }
  m[4]=fine(m[4])
 }
}
