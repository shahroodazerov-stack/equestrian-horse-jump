// How a scene is written down. A line is something said. `see` is something
// you see while it is said, or instead of it. A take is one way to tell the
// scene. Every scene has at least two, so that a third season still sounds new.
export type Line=string|{see:string}
export type Answer={say:string,reply?:Line[]}
export type Take={lines:Line[],answers?:Answer[]}
export type Texts=Record<string,Take[]>
export const see=(see:string):Line=>({see})
export type Lang='en'|'de'
// What stands in Tomek's notebook for one kind of day. `back` is a line that
// can only be written if another one stands in the same book already: it names
// that line by its kind and its number.
export type Note=Line|{after:string,line:Line}
export type Notes=Record<string,Note[]>
export const back=(after:string,line:Line):Note=>({after,line})
