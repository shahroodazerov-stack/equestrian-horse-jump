// What somebody wants to do when a part of the build is finished and the next has not begun (squeeze.ts).
// It stands on its own because the builder and the painters both need it, and each other.
let does=()=>{}
export const setBetween=(f:()=>void)=>{does=f}
export const between=()=>does()
