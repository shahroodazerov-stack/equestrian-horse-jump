// The ground stays a step darker than everything white that stands on it, in every arena by
// day. Worked out from the paint of the sand, the light of the place and the film, so that
// nobody lifts it again by opening the lens, by lighter sand or by more sun.
import assert from 'node:assert/strict'
import {stops,tracks,visit} from '../../content/circuit'
import {foot} from '../../web/light/contact'
import {cloudShade,cloudsOf,shows,wayOf} from '../../web/light/clouds'
import {ringOf,toneOf} from '../../tools/light/ground-tone'

const say:string[]=[]
for(const place of ['calgary','glass','monaco','miami','newyork','mexico','barcelona']){
 // On Miami Beach the ring is laid on the beach itself: ground coral and shell, nearly half of the light comes back. On the pictures
 // of April 2026 (sun from the side, white rails in them) it measures 88 to 91 where the rails measure 97.
 const t=toneOf(ringOf(place)),coral=place==='miami'
 assert.ok(t.sun>=58&&t.sun<=(coral?89:84),`${place}: sand in the sun has a lightness of ${t.sun.toFixed(0)}, photographs of shows 62 to 83`)
 assert.ok(t.white-t.sun>=(coral?7:12),`${place}: a white rail is only ${(t.white-t.sun).toFixed(0)} lighter than the sand`)
 assert.ok(t.white>=86,`${place}: white is grey, ${t.white.toFixed(0)}`)
 assert.ok(t.albedo>.18&&t.albedo<(coral?.48:.40),`${place}: dry quartz gives back a third, damp a fifth, and this ${t.albedo.toFixed(2)}`)
 say.push(place+' '+t.sun.toFixed(0))
}
// The others within a wider band, under a grey sky too.
for(const [site,s] of stops.entries()){const c=visit(tracks[0],site,0,true);if(c.night)continue;const t=toneOf(c);assert.ok(t.sun>56&&t.sun<(site===20?89.5:86),`${s.city} ${t.sun.toFixed(0)}`)}

// Where clouds go over a ring one sees it: at some moment of the round a fifth of it at least
// lies in the shade and a fifth in the sun. He himself starts in the sun.
for(const [site,s] of stops.entries()){
 const c=visit(tracks[0],site,0,s.sand),k=s.scene==='hall'||s.scene==='crescent'?undefined:cloudsOf(c);if(!k)continue
 const lit=(t:number,x:number,z:number)=>(cloudShade(k,t,x,z)-1+k.depth)/k.depth,way=wayOf(c);let split=0
 for(let t=0;t<=80;t+=5){let n=0;for(let x=-42;x<=42;x+=12)for(let z=-56;z<=56;z+=14)n+=lit(t,x,z)/72;if(n>.2&&n<.8)split++}
 // With small clouds a long way apart, as over Rome, Chantilly and La Baule in the photographs, the ring may lie in the sun all the time.
 if(k.cover>=.2)assert.ok(split>=7,`${s.city}: the ring is half in the sun at ${split} of 17 moments`)
 assert.ok(lit(0,way[0][1],way[0][2])>.7,s.city+' begins in the shade of a cloud')
 assert.ok(Number.isFinite(shows(k,way)))
}
// The seam under a planter is darker than the sand beside it, and not a black line.
assert.ok(foot.dark>.3&&foot.dark<.7&&foot.from<foot.to)
console.log('Ground: '+say.join(', '))
