// Hand a file to the player. The desktop build writes it to the pictures or
// videos folder and says where; a browser downloads it.
export async function saveFile(name:string,blob:Blob){
 if(window.desktop)return window.desktop.savePicture(name,await blob.arrayBuffer())
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),4000)
 return name
}
export const stamp=()=>new Date().toISOString().slice(0,19).replace('T',' ').replaceAll(':','.')
