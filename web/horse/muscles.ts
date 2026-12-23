// What the muscles of the horse do at this moment, for whoever draws its skin.
// work is written by the pose once a frame and read by the coat (web/hide.ts): for
// each group a number from 0, slack, to 1, as hard as it gets, left and right.
// shake is how far soft flesh lags behind the bones just now, in metres.
export const groups=[
 'shoulder',   // over and before the shoulder blade: draws the foreleg forward
 'triceps',    // behind the point of the shoulder: holds the foreleg that stands
 'breast',     // pectorals: brings the foreleg under and across
 'neck',       // the long muscles from withers to poll, left and right of the crest
 'loin',       // behind the saddle: lifts the forehand at the canter and before a jump
 'croup',      // gluteals: the push
 'thigh',      // before the stifle: brings the hind leg forward and straightens it
 'ham'         // behind, from the buttock to the gaskin: draws the ground backwards
] as const
export type Group=typeof groups[number]
// Two for each group, then the shakes.
export const at=(g:Group,right:boolean)=>2*groups.indexOf(g)+ +right
export const shakes=['bellyUp','bellySide','quartersLeft','quartersRight','armLeft','armRight','throat','breast'] as const
export type Shake=typeof shakes[number]
export const shakeAt=(k:Shake)=>2*groups.length+shakes.indexOf(k)
export const size=2*groups.length+shakes.length // 24
export const slack=()=>new Float32Array(size)
