// Which of the things that have come true were shown, as it stands in the save: the first win
// and the numbers of the promises. Imports nothing, so web/career.ts can use it.
export const checkedWays=(x:unknown):string[]|undefined=>{const l=Array.isArray(x)?x.filter((s):s is string=>typeof s==='string'&&/^(win|vow\d{1,9})$/.test(s)).slice(-40):[];return l.length?l:undefined}
