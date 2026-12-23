import type {Course} from '../../content/courses'
// Ground that is neither grass, sand nor track. No course has either today.
// When one does, answer here for the place of the hoof and nothing else has to
// change: web/impacts.ts asks for every contact, and the takes are in the pack.
export const bridge=(_c:Course,_u:number,_v:number)=>false
export const road=(_c:Course,_u:number,_v:number)=>false
