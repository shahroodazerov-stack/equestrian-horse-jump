// Where the horse stands in the pictures of the places, as a share of their
// width. A page takes the left of the window, so each picture is cut to what is
// left with the horse in the middle: --hx in web/style.css.
const at=[.72,.3,.33,.33,.32,.28,.33,.3,.28,.64,.38,.36,.38,.64,.34,.36,.36,.68,.64,.62,.66,.67,.64,.65,.36,.6,.62,.38,.66,.62,.62,.35]
const others:Record<string,number>={night:.7,'../home-wide':.64,'land-autumn':.46,'land-blossom':.45,'land-jungle':.42,'land-lavender':.46}
export const horseAt=(name:string)=>at[+name]??others[name]??.5
// Where the pair stands in a picture that was taken after the finish.
const paired=.74
// A picture that came with the game has somebody else in the saddle. Behind the evening of a
// win, an arrival or a farewell only the light and the colours of the place may be seen of it.
export const groundClass=(src:string)=>/^\.\/venues\/(?!gate-)/.test(src)?'ground stranger':'ground'
// A page with a column at the left moves the picture on until the horse stands right
// of it. What comes in behind it at the left lies under the shade: the same picture
// once more, mirrored, so that no edge shows. It goes into black before a second horse
// could be seen in it.
export function groundOf(name:string,to=0,own?:string){
 if(own)return `<img class="${groundClass(own)}" alt="" style="--hx:${paired}" src="${own}">`
 const src=`./venues/${name}.webp`,x=horseAt(name),by=Math.max(0,Math.min(.34,to-x))
 return by<.03?`<img class="ground" alt="" style="--hx:${x}" src="${src}">`:`<img class="ground" alt="" style="--hx:${x};translate:${(by*100).toFixed(1)}% 0" src="${src}"><img class="ground" alt="" aria-hidden="true" style="--hx:${1-x};--by:${(by*100).toFixed(1)}%;translate:${(by*100-100+.05).toFixed(2)}% 0;transform:scaleX(-1)" src="${src}">`
}
