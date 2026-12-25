import {hash,type Course} from '../../web/sim'
// The ground of the rides that are filmed and measured. A study picks its ride by hand and tunes its
// limits to it, so that ride has to stay the same one. This is the ground that such rides were picked
// on, as revision 32 drew it in Node, and it stays when the ground of the game is drawn another way.
export const sampleGround=(c:Course)=>({grip:1,deep:0,seed:hash(c)&0xffff})
