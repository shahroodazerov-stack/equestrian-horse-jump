// What the guests of a show sit on and at, once each; `stamp` in works.ts puts it up as often as it stands there.
import {paint} from '../surfaces'
import type {stamp} from './works'

type Body_=Parameters<Parameters<typeof stamp>[2]>[0]
export const chairs=(b:Body_)=>{const m=paint('fibre',0x3a2e25),q=paint('canvas',0xe8e2d3);for(const x of [-.22,.22])for(const z of [-.2,.22])b.bar(m,[x,0,z],[x*.95,z<0?.86:.62,z<0?-.26:z],.035,.035);b.slab(m,0,.41,0,.48,.05,.46);b.slab(q,0,.455,.01,.44,.05,.42);for(let i=0;i<4;i++)b.bar(m,[-.22,.52+i*.1,-.225-.008*i],[.22,.52+i*.1,-.225-.008*i],.02,.06);for(const x of [-.23,.23])b.bar(m,[x,.63,-.22],[x,.63,.22],.045,.03)}
// The same chair for the light setting: seat, back in one piece, four legs.
export const plainChairs=(b:Body_)=>{const m=paint('fibre',0x3a2e25);for(const x of [-.22,.22])for(const z of [-.2,.22])b.bar(m,[x,0,z],[x*.95,z<0?.86:.43,z<0?-.26:z],.035,.035,false);b.slab(paint('canvas',0xe8e2d3),0,.44,0,.46,.07,.44);b.slab(m,0,.67,-.235,.42,.30,.02)}
export const table=(b:Body_)=>{const c=paint('canvas',0xf2f1ec);b.turn(c,0,0,[[.80,.02],[.74,.35],[.755,.72],[.76,.74],[0,.745]],16);b.turn(paint('glass',0x7f8c90),.18,.1,[[.03,.745],[.034,.86],[0,.86]],6);b.turn(paint('brick',0x4d7a3e),-.05,-.05,[[.05,.745],[.10,.86],[.13,.98],[0,1.02]],7);b.turn(paint('render',0xf4f2ea),-.36,.22,[[.10,.745],[.12,.755],[0,.755]],8);b.turn(paint('render',0xf4f2ea),.3,-.34,[[.10,.745],[.12,.755],[0,.755]],8)}
