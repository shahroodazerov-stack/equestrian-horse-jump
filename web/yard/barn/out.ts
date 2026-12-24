// The field behind the yard, with the ones who are out in it. What a page needs
// to know about it stands here first, so that the page and the field can be
// built at the same time.
import type * as T from 'three'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'
import type {Build,Temper} from '../loose'
import type {Hour} from './hour'
import type {Models} from './stage'

// `build` is the shape of its age, `body` the shape it was born to have. A foal
// under seven months stays with its mother, `dam` is her id.
export type Grazer={id:number,look:Horse,who:Temper,build?:Readonly<Build>,body?:Readonly<Frame>,dam?:number,trust:number,old?:boolean}
export type OutSay='free'|'bucks'|'rolls'|'grazes'|'comes'|'stays'|'plays'|'drinks'|'greets'
export type Out={
 look:(id:number)=>void                          // you walk over to that one, the picture follows
 call:()=>void                                   // hold out a hand. It comes, or it lifts its head and goes on eating
 state:{at:number|undefined,near:number,phase:string}
 tick:(dt:number,width:number,height:number,calm:boolean)=>void
 draw:(width:number,height:number)=>void
 ready:()=>Promise<void>
 dispose:()=>void
}
export type OutWish={herd:Grazer[],first?:number,free?:number,hour:Hour,week:number,seed:number,still?:boolean,say?:(k:OutSay,id:number)=>void,hears?:(k:'hoof'|'blow'|'tear'|'nicker',loud:number,pan:number)=>void}
export type OutOf=(r:T.WebGLRenderer,models:Models,idle:Float32Array,quality:{low:boolean,rich:boolean,software:boolean},wish:OutWish)=>Promise<Out>
// Not there yet: the page shows its photograph as long as this is empty.
export const out:OutOf|undefined=undefined
