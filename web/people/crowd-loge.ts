// The guests of the boxes and those who wait on them. Whoever has a table at the ring
// has dressed for it: blazers, dark knits, cashmere and one camel coat, nobody in a
// hoodie. They sit closer together than the stand does and turn to one another, for
// half of them have come for the company. The waiters go on standing when all others
// jump to their feet, because of what is on the tray.
import type {Person} from '../crowd'
import type {Guest} from './crowd-parties'

const {floor}=Math
// Black, midnight blue and charcoal, then white, ivory and camel, and rarely a deep red.
const dark=[0x15161a,0x181f31,0x1b1c20,0x202b41,0x2a2e35,0x181f31],light=[0xcdc6b7,0xc9c6bd,0x94785a,0xb0a794,0x9db3c8],deep=[0x431c26,0x233d2f,0x382d27,0x5e6773]
const coats=[0xa08058,0x94785a,0xcdc6b7,0x15161a,0x181f31,0xa08058],suits=[0xc9c2b2,0x431c26,0x181f31,0x15161a,0x5e6773]
// Which of the public may come (the sheets of tools/assets/people/crowd.py), and how often. Five have been dressed for
// this alone. They have a figure and no card, so the number is that of whoever stands in for them far away.
type Look={who:number,often:number,figure?:string,dyes?:number[]}
const seated:Look[]=[{who:14,figure:'loge0',often:2.2},{who:15,figure:'loge1',often:2.2},{who:23,figure:'loge2',often:2.2,dyes:coats},{who:6,figure:'loge3',often:1.5,dyes:[0x2a2e35]},{who:16,figure:'loge4',often:1.5,dyes:suits},
 {who:14,often:1.2},{who:15,often:1.5},{who:7,often:.9},{who:10,often:.4},{who:12,often:.9},{who:13,often:.8},{who:17,often:.5},{who:20,often:.4},{who:27,often:.8},{who:39,often:.9}]
// With three to choose from, five men in one black suit stood along a terrace of Monaco.
const standing:Look[]=[{who:2,often:1.1},{who:3,often:1.3},{who:6,often:1},{who:12,often:1.3},{who:13,often:1.2},{who:1,often:.8}]
export const looks={seated,standing}
// At lunch on the coast nobody has a dark jacket on: white and pale blue shirts, linen, a rose dress, sand, now and then a navy polo
// (Monaco 0183, Pampelonne 0110).
const noon=[0xe4e2dc,0xd9dde0,0xb9cbdb,0xdcd3c0,0xe4e2dc,0xcfb9ae,0xc9c1b0,0xe0dfda,0x9fb4c8,0xc58f8c,0x2a3754,0xb8a888]
export const lunching=new Set(['monaco','ramatuelle','cascais','barcelona','vejer'])
export const logeCloth=(l:Look,r:number,q:number,lunch=false)=>{const of=lunch&&r<.90?noon:l.dyes??(r<.60?dark:r<.85?light:deep);return of[floor(q*of.length)]}
// In the stand of a place where people dress up the same five sit among the others, instead of every second one whose
// card they have.
const finer:Record<number,[string,number]>={6:['loge3',1],14:['loge0',.55],15:['loge1',.55],16:['loge4',1],23:['loge2',.6]}
export const dressedUp=(who:number,r:number)=>{const f=finer[who];return f&&r<f[1]?f[0]:undefined}
// How they have settled at the table: over their glass, back with crossed legs, or turned to whoever sits beside them.
export const settledAt=(q:number):[number,number]=>q<.34?[1,3]:q<.62?[2,1]:q<.86?[3,2]:[0,3]
// A waiter is staff and has no card: with Performance a man in a dark suit stands there.
export const waiterOf=(p:Person):Guest=>({...p,sheet:'standing',cloth:0xcfccc3,mirror:false,tilt:0,packed:0,sky:1,job:'waits',figure:'job8',who:2,follow:.35+.4*(p.phase*3.3%1)})
