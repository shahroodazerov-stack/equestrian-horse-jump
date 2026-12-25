// Courses of today with the plan they had before, for the rides that are saved on them. Whoever
// changes the plan of a course, its fences or the way behind its last one, and leaves it its name,
// writes the old plan down here. tests/riding/saved-courses.test.ts says when that is needed.
import {designs} from './designs'
import {draw,type Drawn} from './drawn'
import type {Course} from './courses'

const old:readonly {id:string,home?:number,plan:unknown}[]=[
 // Geneva, before its courses had room behind the finish in the smaller hall.
 {id:'gp108s',home:undefined,plan:{"at":[[-19.99,-29.71,0],[0.12,-8.46,77.687],[16.13,4,29.923],[-6.75,14.99,226.066],[-13.55,-24.96,154.794],[20.18,-34.65,8.47],[7.58,3.76,349.884]],"turns":[[12.19,1,1],[11.01,-1,-1],[13.2,1,1],[10.99,1,1],[11.54,1,1],[11.03,1,1],[12.13,1,-1]]}},
 {id:'gp108m',home:undefined,plan:{"at":[[-19.95,-21.01,0],[3.2,-11.45,149.48],[-3.12,-34.22,347.85],[-14.05,-10.87,320.025],[4.88,-0.24,141.49],[-5.97,-13.54,336.11],[7.55,13.55,140.36],[2.33,-19.86,251.14],[-11.17,-34.93,208.033]],"turns":[[38.39,1,1],[10.05,1,-1],[10,-1,-1],[29.9,1,1],[10.1,-1,-1],[10,-1,-1],[10,-1,-1],[11.02,-1,-1],[13.37,1,-1]]}},
 {id:'challenge108',home:11,plan:{"at":[[-20,-21.54,0],[6.08,13.11,117.937],[16.12,-7.09,185],[-7.89,-1.09,0.237],[11.65,-0.31,188.471],[-14.12,-15.98,356.887],[-1.15,-12.28,206.479],[-3.99,-32.94,171.658],[19.45,-31.5,4.569],[3.33,20.25,290.342]],"turns":[[13.2,1,1],[11.04,-1,-1],[12.47,-1,1],[11.11,-1,-1],[10.83,-1,1],[10.56,1,-1],[10,-1,-1],[18.1,1,1],[10.55,-1,1],[11.48,1,1]]}},
 {id:'masters108s',home:11,plan:{"at":[[-20.09,-21,0],[7.17,-10.07,155.954],[-3.3,-35.73,348.991],[-0.37,-11.46,22.718],[-15.19,-14.89,174.626],[10.6,-29.3,17.61],[1.89,19.97,286.536]],"turns":[[11.92,1,1],[10.82,-1,-1],[10.47,-1,-1],[24.8,-1,1],[10,1,1],[10.61,-1,1],[12.03,-1,1]]}}]
const lists=new Map<number,Course[]>()
export function drawnBefore(site:number):readonly Course[]{
 let list=lists.get(site)
 if(!list)lists.set(site,list=old.flatMap(q=>{const d=designs[site]?.find(e=>e.id===q.id),c=d&&draw({...d,home:q.home},q.plan as Drawn);return c?[c]:[]}))
 return list
}
