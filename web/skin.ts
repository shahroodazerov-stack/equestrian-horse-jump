function fade(lo:number,hi:number,x:number){
 const t=Math.min(1,Math.max(0,(x-lo)/(hi-lo)))
 return t*t*(3-2*t)
}

export const cervical=(x:number,y:number)=>fade(-.06,.55,.70*(x-.575)+.71*(y-1.46))*fade(1.18,1.38,y)
