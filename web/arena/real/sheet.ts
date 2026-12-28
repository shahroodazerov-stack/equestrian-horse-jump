// A sheet with everything that is printed on the fences of a show: in eighths of its side, y upwards as
// web/arena/fences-paint.ts has it. Every picture is painted in pixels from its upper left corner.
type C=CanvasRenderingContext2D
export type Cell=[number,number,number,number,(c:C,r:()=>number,w:number,h:number)=>void]
export const page=(x:number,y:number,w:number,h:number,H:number,fn:(c:C,W:number,H:number)=>void):Cell=>[x,y,w,h,c=>{const W=H*w/h;c.transform(1/W,0,0,-(h<w?1:h/w)/H,0,h<w?1:h/w);fn(c,W,H)}]
export const field=(c:C,w:number,h:number,k:string)=>{c.fillStyle=k;c.fillRect(-1,-1,w+2,h+2)}
// The strip for the cups on every wing: a hole each five centimetres.
export const strip=(x:number,y:number):Cell=>page(x,y,.1,3.4,1700,(c,w,h)=>{field(c,w,h,'#eeece5');c.fillStyle='#26282b';for(let y=24;y<h;y+=50){c.beginPath();c.arc(w/2,y,w*.22,0,7);c.fill()}})
