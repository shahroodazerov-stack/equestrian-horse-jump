// How a scene is written down. A line is something said. `see` is something
// you see while it is said, or instead of it. A take is one way to tell the
// scene. Every scene has at least two, so that a third season still sounds new.
export type Line=string|{see:string}
export type Answer={say:string,reply?:Line[]}
export type Take={lines:Line[],answers?:Answer[]}
export type Texts=Record<string,Take[]>
export const see=(see:string):Line=>({see})
export type Lang='en'|'de'
