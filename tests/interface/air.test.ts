// The photograph behind a page is printed for the weather and the hour of the ride.
// Run: npx tsx tests/interface/air.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,hours,stops,visit} from '../../content/circuit'
import {airOf,isWide,lateAlready} from '../../web/interface/pictures'
import {rows} from '../../tools/shoot/menu-rows.mjs'
import {dry} from '../../web/light/conditions'
const at=(site:number,floodlit=false,evening=false)=>visit(coursesAt(site)[0],site,0,stops[site].sand,floodlit,evening)
ok.equal(airOf(at(1)),'');ok.equal(airOf(at(1,false,true)),'late');ok.equal(airOf(at(4,true)),'floodlit')
// A place that was photographed in the last light needs no other print for its evening.
for(const site of lateAlready)ok.equal(airOf(at(site,false,true)),isWide(String(site))||!stops[site].place||!hours(site).includes('day')?'':'late')
ok.deepEqual(lateAlready,rows.filter(r=>/^\d+$/.test(r.name)&&r.evening).map(r=>+r.name),'The list is that of the photographs')
ok.equal(airOf(at(0,true)),'','Athens has a photograph taken at night');ok.equal(airOf(at(7)),'','Doha was taken at night');ok.equal(airOf(at(5)),'','A hall has no evening')
const wet=(rain:number,more={})=>({...at(1,false,true),conditions:{...dry,rain,wet:.6,...more}})
ok.equal(airOf(wet(.5)),'rainy','Rain comes before the hour');ok.equal(airOf(wet(0)),'late','After the rain the sky is clear again')
const css=readFileSync('web/interface/stage.css','utf8');for(const k of ['rainy','late','floodlit'])ok.ok(css.includes(`.${k} .ground{filter:`),k)
console.log('One photograph of each place, in four kinds of light')
