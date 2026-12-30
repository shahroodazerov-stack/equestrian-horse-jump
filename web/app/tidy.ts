// What was needed only to make a place is a hundred megabytes. The browser clears it away when it likes, and that was
// in the second stride: a stop of up to 70 ms. The desktop program lets the game say when (desktop/main.mjs), and it
// is said once a place stands and nobody rides yet. In a browser there is no such word, and nothing changes.
let owed=false,timer:ReturnType<typeof setTimeout>|undefined
const runLater=()=>{timer=undefined;if(owed)tidy()}
export const tidy=()=>{owed=false;if(timer!==undefined){clearTimeout(timer);timer=undefined}(globalThis as {gc?:()=>void}).gc?.()}
// The shapes of a place are on the card by now and what script held of them is free, some hundred megabytes more. That is
// cleared away where nobody rides: behind the page of a pause, or before the same course is ridden again.
export const lighter=()=>{owed=true}
export const tidyLater=()=>{if(owed&&timer===undefined)timer=setTimeout(runLater,80)}
export const tidyNow=()=>{if(owed)tidy()}
