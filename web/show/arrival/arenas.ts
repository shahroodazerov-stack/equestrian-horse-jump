// What each show ground is known for, by its city. The best thing comes first: it stands
// behind the first fence that one sees, and the second one has a picture of its own.
import type {Known} from './known'
export const arenas:Record<string,readonly Known[]>={
 Paris:[
  {what:'the golden staircase with the red carpet',at:[0,5,-69],tall:13,half:15},
  {what:'the glass roof, and the clock below it',at:[0,15,-72],tall:26,half:22,move:'tilt'}]
}
