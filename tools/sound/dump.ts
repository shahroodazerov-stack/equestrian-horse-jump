// Writes takes that the game computes, or shapes from stride.wav, to WAV files,
// so that measure.py can lay them beside real recordings.
//   npx --no-install tsx tools/sound/dump.ts OUTDIR grass sand wood pole cup
// Two files per hoof and take: a hind foot (0) and a fore foot (1).
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fieldAudio} from '../../web/fieldAudio'
import {voice,rate} from '../../web/voices'
import type {Timbre} from '../../web/impacts'

export function wav(pcm:Float32Array,hz:number){
 const b=Buffer.alloc(44+pcm.length*2)
 b.write('RIFF',0);b.writeUInt32LE(36+pcm.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(hz,24);b.writeUInt32LE(hz*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34)
 b.write('data',36);b.writeUInt32LE(pcm.length*2,40)
 for(let i=0;i<pcm.length;i++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,pcm[i]))*32767),44+i*2)
 return b
}
const [out,...kinds]=process.argv.slice(2),bank=fieldAudio(Uint8Array.from(readFileSync('public/sound/stride.wav')).buffer)
mkdirSync(out,{recursive:true})
for(const kind of kinds as Timbre[]){
 const step=['grass','sand','earth'].includes(kind)
 for(let sample=0;sample<(step?8:kind==='breath'?8:6);sample++)for(const limb of step?[0,1]:[0]){
  const pcm=bank({kind,sample,limb,tick:1,level:1,rate:1,pan:0})??voice(kind,sample)
  writeFileSync(`${out}/${kind}-${sample}${step?limb?'f':'h':''}.wav`,wav(pcm,rate))
 }
}
