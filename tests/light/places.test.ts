// Every arena has an hour and a light of its own, and shows that follow each other in the season never look alike.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {trails} from '../../content/country'
import {hours,stops,tracks,visit} from '../../content/circuit'
import {calendar,places} from '../../content/season-plan'
import {moodFor,moods} from '../../web/light/moods'
import {evenings,eveningSpot,lands,spotFor,spotOf,spots} from '../../web/light/places'
import {plateFor,rigFor} from '../../web/photo-sky'
import {illumination} from '../../web/venue/illumination'

const ride=(site:number,evening=false)=>visit(tracks[0],site,0,stops[site].sand,false,evening)
// A hall that was built again has two rows: that of its new self goes by the name of the hall.
assert.equal(Object.keys(spots).length,stops.length+stops.filter(s=>s.was===undefined&&s.hall).length)
// A hall under show lights is told apart by its lamps, not by a row of the camera.
const looks=stops.map((s,site)=>{
 const c=ride(site),spot=spotFor(c)!
 assert.ok(spot&&spot===spotOf(site),s.city+' has a row');assert.equal(plateFor(c),spot.plate)
 if(s.scene!=='hall')assert.ok(existsSync('public/sky/'+spot.plate+'.webp'),s.city+' has its sky')
 // Some evenings have a row, the others the plain one of six o'clock. The dressage court stays as it was.
 if(hours(site).includes('evening')){const e=spotFor(ride(site,true))!;assert.equal(e,evenings[s.place!]??eveningSpot(site));assert.ok(Math.abs(e.sun![0])<151,s.city);if(!evenings[s.place!])assert.ok(e.sun![1]>=26)}
 assert.equal(spotFor({...c,mode:1}),undefined)
 const rig=rigFor(c),mood=moodFor(c)??{balance:[1,1,1],fill:0,contrast:1,colour:1},sun=illumination(c).sun.clone().normalize(),side=Math.atan2(sun.x,-sun.z)*180/Math.PI,high=Math.asin(sun.y)*180/Math.PI
 // Never flat from behind, and never so low that the ring lies in the dark.
 if(!c.night&&rig.sun>2){assert.ok(Math.abs(side)<151,s.city+' has its sun flat from behind: '+side.toFixed());assert.ok(high>9,s.city+' '+high.toFixed())}
 const level=rig.sun*sun.y,light=level+rig.sky,warm=(k:number)=>Math.log2((rig.tint[k]*level+rig.sky*[.86,1,1.25][k])/light*mood.balance[k])
 return {city:s.city,sand:s.sand,night:c.night,row:spot.row,
  // What is left at 160 pixels: warm or cold, hard or soft, where the shadows lie and how long they are, haze, shade.
  v:[(warm(0)-warm(2))*3.2,Math.min(3,2.4*level/light),rig.sun>2?Math.min(3,1/Math.tan(high*Math.PI/180))*Math.sin(side*Math.PI/180)*.55:0,rig.sun>2?Math.min(3,1/Math.tan(high*Math.PI/180))*Math.cos(side*Math.PI/180)*.55:0,Math.min(1.5,rig.haze*400),mood.fill,(mood.contrast-1)*3,mood.colour*2]}
})
export const apart=(a:number,b:number)=>{const x=looks[a],y=looks[b];return Math.hypot(...x.v.map((v,i)=>v-y.v[i]))+(x.sand===y.sand?0:1.2)+(x.night===y.night&&(!x.night||x.row===y.row)?0:2)}
const pairs=new Map<string,number>()
const season=calendar(1)
for(const a of season)for(const b of season)if(a!==b&&b.week-a.week>=0&&b.week-a.week<=1){
 const [x,y]=[places[a.place]?.site,places[b.place]?.site]
 if(x===undefined||y===undefined||x===y||stops[x].hall&&stops[y].hall)continue
 const [i,j]=[Math.min(x,y),Math.max(x,y)];pairs.set(i+' '+j,apart(i,j))
}
const near=[...pairs].sort((a,b)=>a[1]-b[1])
if(process.env.LIST)for(const [k,d] of near.slice(0,+process.env.LIST)){const [i,j]=k.split(' ').map(Number);console.log(d.toFixed(2),looks[i].city,'/',looks[j].city)}
assert.ok(pairs.size>60)
// Every place has the best hour it has, and it is not everywhere the same one. By day at most ten
// of them lie in a low warm sun, and no two of these ten in the same: another sky, or the sun on
// another side, or another colour. The others live from cloud, clear air and wet ground. Who has a
// sun has it from the side, so that a horse has a bright flank and a dark one.
{
 const days=stops.map((_,i)=>i).filter(i=>!ride(i).night&&stops[i].scene!=='glass').map(i=>{const r=rigFor(ride(i)),p=illumination(ride(i)).sun.clone().normalize();return {city:stops[i].city,plate:plateFor(ride(i)),r,high:Math.asin(p.y)*180/Math.PI,side:Math.atan2(p.x,-p.z)*180/Math.PI,red:r.tint[0]/r.tint[2]}})
 const warm=days.filter(d=>d.r.sun>2&&(d.high<25&&d.red>1.25||d.red>1.35)),clear=days.filter(d=>d.r.sun>4.5&&d.red<=1.35&&!warm.includes(d)),cloudy=days.filter(d=>d.r.sun<=4.5&&d.r.sky>=1.4)
 // An evening of its own is for a place whose day already lies in a low sun, or that lives from its last light.
 // A ring that is built after photographs of the real one has the evening of these photographs, whichever it is.
 const drawn=Object.keys(evenings).filter(p=>!stops.some(s=>s.place===p&&s.real));assert.ok(drawn.length<=11,'evenings '+drawn.length)
 // Where the day is told in the afternoon, the evening class comes after it: the plain row once put the sun up again.
 for(const place of ['calgary','stockholm','falsterbo','barcelona','vejer','sydney']){const [day,after]=[spots[place].sun![1],eveningSpot(stops.findIndex(s=>s.place===place))!.sun![1]];assert.ok(after<=day-5,`${place}: the sun stands at ${day} by day and at ${after} in the evening`)}
 assert.ok(warm.length<=10,'warm: '+warm.map(d=>d.city).join(', '))
 for(const a of warm)for(const b of warm)if(a.city<b.city)assert.ok(a.plate!==b.plate||Math.abs(a.side-b.side)>25||Math.abs(a.high-b.high)>4||Math.abs(a.red-b.red)>.12,a.city+' and '+b.city+' have the same evening')
 for(const m of Object.values(moods))assert.ok(Math.max(...m.balance)/Math.min(...m.balance)<1.03,'the camera is balanced')
 assert.ok(new Set(days.map(d=>d.plate)).size>=12,'skies: '+new Set(days.map(d=>d.plate)).size)
 console.log(`By day ${warm.length} warm (${warm.map(d=>d.city).join(', ')}), ${clear.length} clear, ${cloudy.length} cloudy, ${new Set(days.map(d=>d.plate)).size} skies`)
}
for(const [k,d] of near){const [i,j]=k.split(' ').map(Number);assert.ok(d>.1,looks[i].city+' and '+looks[j].city+' follow each other and look alike: '+d.toFixed(2))}
for(const [place,e] of Object.entries(evenings)){const site=stops.findIndex(s=>s.place===place);assert.ok(site>=0&&hours(site).includes('evening'),place+' has an evening class');assert.ok(existsSync('public/sky/'+e.plate+'.webp'));assert.notDeepEqual(rigFor(ride(site,true)),rigFor(ride(site)))}
// Each landscape has its own sky, and the row reaches the ride.
assert.equal(new Set(trails.map(c=>JSON.stringify(rigFor(c)))).size,trails.length)
for(const c of trails){assert.equal(plateFor(c),lands[c.land!].plate);assert.ok(existsSync('public/sky/'+plateFor(c)+'.webp'));assert.ok(Math.abs(Math.asin(illumination(c).sun.clone().normalize().y)*180/Math.PI-lands[c.land!].sun[1])<.01)}
console.log('Places: 32 rows, no two neighbours of the season alike, closest '+near[0][1].toFixed(2))
