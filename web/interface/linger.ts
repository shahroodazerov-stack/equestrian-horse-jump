// The line that names an aid stays long enough to be read, and does not come for a blink. A horse
// that falls out of the canter for a tenth of a second needs no line, and one that has come
// cannot go again before anybody has read it. No page in here.
const comes=.2,stays=.9
export class Linger{
 private shown='';private since=-99;private wish='';private from=0;private last=0
 // What the page shows of what it would say now. `t` in seconds of the ride. Over a fence nothing is
 // left standing that was meant for the strides before it.
 look(words:string,t:number,over=false):string{
  if(t<this.last){this.shown='';this.since=-99;this.wish='';this.from=t}
  this.last=t
  if(over&&!words){this.shown=this.wish='';this.since=-99;this.from=t;return ''}
  if(words!==this.wish){this.wish=words;this.from=t}
  if(words===this.shown)return words
  // At the very beginning he waits for it, so it is there at once.
  if(t-this.since>=stays&&(!words||t<1||t-this.from>=comes)){this.shown=words;this.since=words?t:-99}
  return this.shown
 }
}
