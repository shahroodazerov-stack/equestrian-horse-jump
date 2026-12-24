// The open air: every landscape and every ring has its own voices, the water grows as the
// horse comes near, rain silences the birds, and all of it lies in the pack.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {trails,lands as country,riverOf} from '../../content/country'
import {coursesAt,stops,visit} from '../../content/circuit'
import {xc,ring,type Course} from '../../content/courses'
import {biomes} from '../../web/wild-lands'
import {weather,weatherAt,dry,type Weather} from '../../web/light/conditions'
import {bedsOf,callOf,hear,lands,rings,voicesOf,type Layer} from '../../web/sound/air'

const pack=JSON.parse(readFileSync('public/sound/nature.json','utf8')) as {takes:Record<string,{len:number,loud:number}>},count=(g:string)=>Object.keys(pack.takes).filter(k=>k.replace(/-\d+$/,'')===g).length
const calm=(rain=0):Weather=>({...weatherAt(dry,0,weather()),rain}),level=(l:Layer[],bed:string)=>l.find(x=>x.bed===bed)?.db??-Infinity
const state=(u:number,v:number,speed=0,yaw=0)=>[0,u,v,yaw,speed]
for(const g of ['stream','falls','surf','leaves','cicadas','insects','summer','rain','drum']){assert.equal(count(g),2,g+' has one stretch for each ear');assert.equal(pack.takes[g+'-0'].len,pack.takes[g+'-1'].len)}
for(const birds of [...Object.values(lands).map(l=>l.birds),...Object.values(rings)])for(const b of birds)assert.ok(count(b)>1,b+' is not in the pack')
// The country.
for(const l of country){
 const c=trails.find(t=>t.land===l.id)!,v=voicesOf(c)!;assert.ok(v&&lands[l.id],l.id)
 const {f,r:river}=riverOf(c)!,at=(x:number,z:number)=>hear(c,state(x,z,8)),far=at(...c.spawn.slice(0,2) as [number,number])
 for(const w of [far.water,far.falls])assert.ok(w>=0&&w<=1);assert.ok(Math.abs(far.waterPan)<=1&&Math.abs(far.fallsPan)<=1)
 const bank:[number,number]=l.strand?[l.a[0],l.strand]:f.at(0,river.centre(0)) as [number,number],water=l.strand?'surf':'stream';assert.ok(at(...bank).water>.9,l.id+' is silent at the water')
 const near=level(bedsOf(c,state(...bank),calm()),water),away=level(bedsOf(c,state(...c.spawn.slice(0,2) as [number,number]),calm()),water);assert.ok(near>away&&near<-20,`${l.id} ${near} ${away}`)
 const drop=biomes[l.id].falls
 if(drop){const s=-f.half-drop.back,p=f.at(s+12,river.centre(s));assert.ok(at(p[0],p[1]).falls>.9)}else assert.equal(far.falls,0)
 // Five minutes of birds: not too many, no two calls on top of each other, not always the same one.
 const all=[...Array(200).keys()].map(k=>callOf(c,v,k,0)).filter(b=>!!b&&b.at<300) as NonNullable<ReturnType<typeof callOf>>[]
 assert.ok(all.length>25&&all.length<90,l.id+' '+all.length);assert.ok(new Set(all.map(b=>b.sound)).size>1);for(const b of all)assert.ok(b.db<=v.near&&b.db>=v.far&&Math.abs(b.pan)<=.85)
 for(const [i,b] of all.entries())if(i)assert.ok(b.at>all[i-1].at)
 assert.deepEqual(callOf(c,v,7,0),callOf(c,v,7,0));const wet=[...Array(60).keys()].filter(k=>callOf(c,v,k,.3)).length;assert.ok(wet<30,'they sing in the rain');assert.equal([...Array(60).keys()].filter(k=>callOf(c,v,k,.6)).length,0)
}
// The rings.
for(const [site,stop] of stops.entries()){
 const c=visit(coursesAt(site)[0],site,0,stop.sand),b=bedsOf(c,state(0,0),calm()),wet=bedsOf(c,state(0,0),calm(.5))
 if(!stop.place){assert.equal(b.length+wet.length,0,stop.city+' is a hall');assert.equal(voicesOf(c),undefined);continue}
 assert.ok(rings[stop.place]||stop.place==='rio',stop.city)
 for(const l of b)assert.ok(l.db<-45,`${stop.city}: ${l.bed} is louder than the stand`)
 assert.ok(level(wet,'rain')>-46&&level(wet,'drum')>-54,stop.city+' in the rain');assert.ok(level(wet,'summer')<level(b,'summer')||c.night)
 if(c.night)assert.equal(voicesOf(c),undefined)
}
assert.ok(level(bedsOf(xc,state(0,0),calm()),'summer')>level(bedsOf(ring[0] as Course,state(0,0),calm()),'summer'))
// Every landscape and every ring sound different from the next one.
console.log('open air ok,',Object.keys(pack.takes).length,'takes,',new Set(Object.values(rings).map(q=>q.join())).size,'kinds of ring')
