// The takes of one recording, each on a scale of its own and packed (engine/sound), on another core. The page took over a second
// for it in the first seconds after the start, when everything else is still on its way as well.
import {engine} from '../engine/engine'
import {packSound,type Packed} from '../engine/sound'
// The power of two that holds the loudest: what 1.0 becomes in whole numbers of 16 bits is 32768 of it.
export function scaleOf(pcm:Float32Array){
 let low=0,high=0,s=2**-14
 for(let i=0;i<pcm.length;i++){const v=pcm[i];if(v<low)low=v;else if(v>high)high=v}
 while(-low>s||high*32768>s*32767)s*=2
 return s
}
// takes: where each begins and how many samples it has. quiet: see packSound.
export function packThere({pcm,takes,quiet}:{pcm:Float32Array,takes:readonly(readonly[from:number,count:number])[],quiet:number}):Packed[]{
 const e=engine();if(!e)throw Error('No engine')
 return takes.map(([from,n])=>{const p=pcm.subarray(from,from+n);return packSound(e,p,32768/scaleOf(p),quiet)})
}
