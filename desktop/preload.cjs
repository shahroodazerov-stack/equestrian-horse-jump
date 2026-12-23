// The few things the page may ask of the computer. See web/awards.ts for the
// type of this object.
const {contextBridge,ipcRenderer}=require('electron')
const version=process.argv.find(a=>a.startsWith('--stride-version='))?.slice(17)??''
contextBridge.exposeInMainWorld('desktop',{
 platform:process.platform,version,
 unlock:id=>ipcRenderer.send('unlock',id),
 quit:()=>ipcRenderer.send('quit'),
 fullscreen:on=>ipcRenderer.send('fullscreen',on),
 savePicture:(name,data)=>ipcRenderer.invoke('picture',name,data),
 store:(key,text)=>ipcRenderer.invoke('store',key,text),
 load:key=>ipcRenderer.invoke('load',key)
})
