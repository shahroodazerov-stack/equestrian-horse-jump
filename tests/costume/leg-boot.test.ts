// The horse wears its boots in the colours of the pair, unless the player has chosen others.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color} from 'three'
import {stock} from '../../content/wardrobe'
import {bootColours} from '../../web/costume/leg-boot'
const first=new Color('#151313'),white=new Color('#f4f3ee')
test('boots in the colour of the saddle cloth, as long as nobody has chosen another',()=>{
 for(const h of stock.horses){
  const cloth=new Color(h.pad),{shell,stripe}=bootColours(new Color(h.guard),cloth,new Color(h.binding)),a=cloth.getHSL({h:0,s:0,l:0}),b=shell.getHSL({h:0,s:0,l:0})
  assert.ok(Math.abs(a.h-b.h)<.03&&b.l<a.l,h.name);assert.ok(stripe.equals(new Color(h.binding)))
  // Every one of them has a bonnet and boots to show.
  assert.equal(h.bonnet,'plain');assert.equal(h.boots,'open')
 }
})
test('a colour of his own stays, and under a white cloth the boots are black',()=>{
 const own=new Color('#3b2417');assert.ok(bootColours(own,new Color('#10382f'),white).shell.equals(own))
 const {shell,stripe}=bootColours(first,white,new Color('#c39a3d'));assert.ok(shell.r<.03&&shell.g<.03&&shell.b<.03);assert.ok(stripe.equals(white))
})
