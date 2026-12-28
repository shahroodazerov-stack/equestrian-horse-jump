// What was needed only to make a place is a hundred megabytes. The browser clears it away when it likes, and that was
// in the second stride: a stop of up to 70 ms. The desktop program lets the game say when (desktop/main.mjs), and it
// is said once a place stands and nobody rides yet. In a browser there is no such word, and nothing changes.
export const tidy=()=>{(globalThis as {gc?:()=>void}).gc?.()}
