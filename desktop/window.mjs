// Where the window was, as long as that place is still on a screen.
const least=[960,540]
export function place(state,screens){
 const area=screens[0]?.workArea??{x:0,y:0,width:1280,height:720}
 const first={width:Math.max(least[0],Math.min(1600,Math.round(area.width*.8))),height:Math.max(least[1],Math.min(900,Math.round(area.height*.8))),fullscreen:true,maximised:false}
 if(!state||![state.width,state.height].every(Number.isFinite))return first
 const size={width:Math.max(least[0],Math.round(state.width)),height:Math.max(least[1],Math.round(state.height)),fullscreen:state.fullscreen!==false,maximised:!!state.maximised}
 if(![state.x,state.y].every(Number.isFinite))return size
 // At least a part of the title bar has to be in reach.
 const seen=screens.some(({workArea:a})=>state.x+size.width>a.x+120&&state.x<a.x+a.width-120&&state.y>=a.y-8&&state.y<a.y+a.height-60)
 return seen?{...size,x:Math.round(state.x),y:Math.round(state.y)}:size
}
export const smallest=least
