// One try over the line of the next show in a few words, for the ring and for the page.
import {tr} from '../../../content/text'
import type {Try} from './weeks'
export const sayTry=(t:Try)=>{const n=t.strides.filter(k=>k>0).join(tr` and `);return t.stop?tr`Stopped`:t.rail?n?tr`${n} strides, a rail`:tr`A rail`:n?tr`${n} strides, clear`:tr`Clear`}
