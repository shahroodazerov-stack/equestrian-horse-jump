// A fresh local browser profile with best times: each stands beside its class.
// Verify that switching aid, mount or venue picks the right record.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1120,height:700}})
 p.setDefaultTimeout(90000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const act=key=>p.locator('[data-act="'+key+'"]').first().click()
 await p.goto(process.env.BASE||'http://127.0.0.1:5330/?graphics=gl')
 await p.locator('[data-act=circuit]').waitFor()
 await p.evaluate(()=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('stride_athens')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const tx=request.result.transaction('progress','readwrite')
   tx.objectStore('progress').put({version:2,rides:[],best:{
    'challenge0m0-0-1':153,'challenge0m0-1-0':152.41,'challenge1m0-2-0':155.01,
    'challenge5m0-1-0':40135,'challenge2m3-1-1':141,'challenge3m3-1-1':154
   }},'now')
   tx.oncomplete=()=>{request.result.close();resolve()}
   tx.onerror=()=>reject(tx.error)
  }
 }))
 await p.reload()
 await act('circuit')
 const info=()=>p.locator('[data-act=class3] em').innerText()
 assert.equal(await info(),'152.41')
 await act('city1')
 assert.equal(await info(),'155.01')
 await act('stable');await act('mount3');await act('back')
 assert.equal(await info(),'','A time of another horse')
 await act('city2')
 assert.equal(await info(),'141.00')
 await act('city3')
 assert.equal(await info(),'154.00')
 assert.match(await p.locator('[data-act=class0] em').innerText(),/^€/)
 assert.deepEqual(errors,[])
 console.log('Best times persisted across reload and stayed local to each horse and course')
}finally{await browser.close()}
