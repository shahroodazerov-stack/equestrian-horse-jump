// From the last lesson into the first class. The lessons end on seven fences of
// up to one metre with the line on the ground. A Grand Prix is twenty of 1.40 m without
// it: a beginner of the tests never gets round. So the first class is a small
// one, and the line stays in the ring until three courses have been ridden clear
// at a show. Nothing here knows the page.
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course} from '../../content/courses'
import {field} from '../show.ts'
import type {Disk} from '../vault'
// London: sand, twelve efforts, no water.
const site=9,tall=110
export const firstClass=():Course=>visit(raised(coursesAt(site)[2],tall),site,0,stops[site].sand)
export const isFirstClass=(c:Course)=>c.id===firstClass().id&&c.circuit?.site===site
// A class of twelve. The best of the list do not start in one as small as this.
// Who falls where is drawn from the number at the end, as in every class. This
// one was picked, because it lets a round with one rail be placed fourth.
export const starters=(level:number,season=19)=>field(firstClass(),0,season,undefined,level).slice(-11)
export const atShow=(c:Course)=>!c.home&&!!(c.circuit||c.entry)&&(c.mode===0||c.mode===3)
// Clear rounds at a show, each course once. A best result keeps ten thousand for
// each fault, and its name begins with that of the course.
const shows=/^(masters|gp|bars)\d/
export const clears=(disk:Pick<Disk,'best'>)=>new Set(Object.entries(disk.best).filter(([k,v])=>shows.test(k)&&v>=0&&v<10000).map(([k])=>k.slice(0,k.indexOf('-')))).size
export const enough=3
export const neverAtShow=(disk:Pick<Disk,'rides'|'best'>)=>!disk.rides.some(r=>atShow(r.c))&&!Object.keys(disk.best).some(k=>shows.test(k))
// `help` as in the settings: whoever has chosen Expert rides without the line.
export const lineLies=(c:Course,disk:Pick<Disk,'best'>,cfg:{cues:boolean,help:number})=>atShow(c)&&cfg.cues&&cfg.help<2&&clears(disk)<enough
