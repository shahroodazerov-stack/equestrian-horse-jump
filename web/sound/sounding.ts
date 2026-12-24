// Everything that sounds or is about to. A source says by itself when it has
// ended, but on a machine whose audio runs behind that can be minutes later, and
// whole rounds of them would wait there. So the end of a ride does not ask: the
// sources fade, leave the desk by the clock on the wall, and are forgotten.
const computed=(a:BaseAudioContext)=>'startRendering' in a
// Whether a sound that starts now would be heard. A mix that is computed says
// "suspended" while its sounds are laid out.
export const awake=(a:BaseAudioContext)=>a.state==='running'||computed(a)
type Source=[src:AudioScheduledSourceNode,rest:readonly AudioNode[]]
const off=([src,rest]:Source)=>{src.onended=null;src.disconnect();for(const n of rest)n.disconnect()}
// Silent in `seconds`, then gone, with what it ran through.
export function release(a:BaseAudioContext,list:Source[],seconds:number,after?:()=>void){
 for(const [src] of list)try{src.stop(a.currentTime+seconds)}catch{}
 // The mix that is computed has no clock on the wall, and ends each one in order.
 if(computed(a))return
 for(const [src] of list)src.onended=null
 const away=()=>{list.forEach(off);after?.()}
 if(a.state==='running')setTimeout(away,seconds*1000+80);else away()
}
export class Sounding{
 private all=new Map<Source[0],Source[1]>()
 constructor(private a:BaseAudioContext){}
 get size(){return this.all.size}
 // `rest` is what belongs to this source alone and goes with it.
 keep(src:Source[0],...rest:AudioNode[]){this.all.set(src,rest);src.onended=()=>{this.all.delete(src);off([src,rest])}}
 end(seconds:number,after?:()=>void){const list=[...this.all];this.all.clear();release(this.a,list,seconds,after)}
}
