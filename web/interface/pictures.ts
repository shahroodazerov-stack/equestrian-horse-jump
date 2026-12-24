// Where the horse stands in the pictures of the places, as a share of their
// width. A page takes the left of the window, so each picture is cut to what is
// left with the horse in the middle: --hx in web/style.css.
const at=[.72,.3,.33,.33,.32,.28,.33,.3,.28,.64,.38,.36,.38,.64,.34,.36,.36,.68,.64,.62,.66,.67,.64,.65,.36,.6,.62,.38,.66,.62,.62,.35]
const others:Record<string,number>={night:.7,'land-autumn':.46,'land-blossom':.45,'land-jungle':.42,'land-lavender':.46}
export const horseAt=(name:string)=>at[+name]??others[name]??.5
