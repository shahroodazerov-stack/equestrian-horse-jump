// Small parts that more than one of the real rings needs.
import type {Body,P3} from '../body'
import {lamp} from '../../bulbs'
import type {Face} from '../joinery'
import {lot} from '../lived'
import {P,type Work} from '../parts'
import {paint} from '../surfaces'
import {nation} from './hung'
import type {Stage} from './stage'
import {stamp,type At} from './works'
const {sin,cos,PI,max,round}=Math
// A lamp under a roof: it burns in the evening and is a grey box by day.
export const glow=(s:Stage,k:Work,x:number,y:number,z:number,w:number,h:number,d:number)=>{s.night||s.evening?lamp(k.glass,x,y,z,w,h,d):k.b.slab(paint('fibre',0xdfe2df),x,y,z,w,h,d,'t')}
// A cloth on a pole, blown out to one side.
export function flying(k:Work,team:string,x:number,y0:number,z:number,h:number,wind:readonly [number,number],size=1.55,lean:readonly [number,number]=[0,0]){
 const top:P3=[x+lean[0]*h,y0+h,z+lean[1]*h],w=size;k.b.pipe(P.zinc(),[[x,y0,z],top],.028,k.low?4:6,.018)
 nation(k,team,[top[0]+wind[0]*(w/2+.03),top[1]-.06,top[2]+wind[1]*(w/2+.03)],wind,{upright:false,w,h:w*.62,wind:.20+.12*lot([x,y0,z],2),pole:false})
}
// Rooms behind glass on any face: lounge() of the kit stands along x only.
export function rooms(k:Work,f:Face,u0:number,u1:number,v:number,h:number,o:number,bay:number,frame:number,mullion=.09,pane=0x2c3a42){
 const n=max(1,round((u1-u0)/bay)),d=(u1-u0)/n,m=paint('steel',frame),g=paint('glass',pane)
 for(let i=0;i<n;i++)f.sheet(g,u0+i*d+.03,v+.03,u0+(i+1)*d-.03,v+h-.03,o)
 for(let i=0;i<=n;i++)f.box(m,u0+i*d-mullion/2,u0+i*d+mullion/2,v,v+h,o-.02,o+.08,'ktb');for(const y of [v,v+h-.07])f.box(m,u0,u1,y,y+.07,o-.02,o+.08,'k')
}
// A round table with a white cloth, a folding chair, a parasol.
export const table=(s:Stage,at:readonly At[],top=0xeceae2)=>stamp(s,'Tables',b=>{b.turn(paint('canvas',top),0,0,[[.60,.18],[.62,.72],[.62,.75],[0,.75]],s.low?8:14);b.turn(paint('steel',0x5a5f60),0,0,[[.26,0],[.26,.03],[.04,.05],[.04,.7]],s.low?6:10)},at,{cast:false})
export const chair=(s:Stage,at:readonly At[],c=0xe9e8e2)=>stamp(s,'Chairs',b=>{const m=paint('fibre',c);b.slab(m,0,.45,0,.42,.04,.42,'');b.slab(m,0,.70,-.20,.42,.40,.03,'');for(const u of [-.18,.18])for(const o of [-.18,.18])b.slab(m,u,.22,o,.03,.45,.03,'tb')},at,{cast:false})
export const parasol=(s:Stage,at:readonly At[],r=1.35,n=8)=>stamp(s,'Parasols',b=>{const c=paint('canvas',0xffffff);b.pipe(paint('timber',0xcbb58a),[[0,0,0],[0,2.62,0]],.022,6);for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n,p=(w:number,y:number,q=r):P3=>[q*sin(w),y,q*cos(w)];b.leaf(c,p(a,2.08),p(e,2.08),[0,2.6,0],[0,2.6,0]);b.leaf(c,p(a,1.94),p(e,1.94),p(e,2.08),p(a,2.08))}},at)
// Letters in the seats: twelve rows of eight places, laid over a block of stand. u runs along it, v up, both from 0 to 1.
const glyphs:Record<string,string>={
 R:'11111100 11111110 11000111 11000011 11000111 11111110 11111100 11011100 11001110 11000111 11000011 11000011',
 D:'11111100 11111110 11000111 11000011 11000011 11000011 11000011 11000011 11000011 11000111 11111110 11111100',
 S:'00111110 01111111 11100011 11100000 11110000 01111100 00111110 00001111 00000111 11000111 11111110 01111100'
}
export const lettered=(c:string,u:number,v:number)=>{if(u<0||u>=1||v<0||v>=1)return false;return glyphs[c].split(' ')[Math.floor((1-v)*11.999)][Math.floor(u*8)]==='1'}
export type {Body}
