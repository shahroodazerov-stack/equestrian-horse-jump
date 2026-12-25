// The line about the leg says it once, in plain words. Whoever rides on it does not read it again,
// and whoever has found it hears that. It comes back only for a rider whose legs have gone quiet for
// so long that he must have forgotten them. No page in here.
import {St} from '../../content/ride-events'
const reads=3.2,praises=1.6,right=.55 // seconds, seconds, and how well a leg has to fall
export const forgotten=8,most=3       // seconds without a leg, and how often in a ride at the most
export class Nudge{
 private times=0;private since=-99;private was=0;private last=0;private good=0;private well=-99;private told=false
 // Once a picture. `wants` is whether the page would ask for the leg at this moment.
 look(s:ArrayLike<number>,wants:boolean):'ask'|'well'|undefined{
  const t=s[0]/120,leg=s[St.Leg]
  if(leg>.95&&this.was<=.95){
   // He does it: the line has had its say.
   this.last=t;this.since=Math.min(this.since,t-reads)
   if(s[St.Beat]>right&&this.times&&!this.told&&++this.good>=3){this.told=true;this.well=t}
  }
  this.was=leg
  if(s[19]>=0)return
  if(t-this.well<praises)return 'well'
  if(!wants)return
  if(t-this.since<reads)return 'ask'
  if(this.times<most&&(!this.times||t-Math.max(this.last,this.since)>forgotten)){this.times++;this.since=t;return 'ask'}
 }
}
