// The sounds of the menus, from public/sound/menu.flac. How loud each is before the
// bus, over the 400 ms in which an ear adds up something so short. At the
// loudspeaker they come out 7 dB higher, at -35 to -37.5 LUFS.
export const touches={slide:-44.9,press:-42.4,page:-43.4,paper:-43.8,back:-44.9} as const
export type Touch=keyof typeof touches
// Two of the same kind closer together than this are one, in seconds: a mouse that
// runs down a list draws the plate along and does not saw.
export const rest=.07
// Never the one before.
export const other=(last:number,count:number,dice:number)=>last<0?Math.floor(dice*count):(last+1+Math.floor(dice*(count-1)))%count
