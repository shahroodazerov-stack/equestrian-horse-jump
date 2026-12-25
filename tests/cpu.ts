// Milliseconds that this test itself has kept the processor busy. A clock on the wall also counts
// the time in which other tests had their turn, and then a quick piece of work looks slow.
export const busy=()=>{const {user,system}=process.cpuUsage();return (user+system)/1000}
// The best of a few goes, for work of less than a few milliseconds: the first ones still warm up.
export const quickest=(work:()=>unknown,goes=5)=>Math.min(...Array.from({length:goes},()=>{const from=busy();work();return busy()-from}))
