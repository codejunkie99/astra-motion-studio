import {GlobalFonts, createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';

export const tau=Math.PI*2, mix=(a,b,t)=>a+(b-a)*t;
export const clamp=x=>Math.min(1,Math.max(0,x));
export const ramp=(x,a=0,b=1)=>clamp((x-a)/(b-a));
export const smooth=(x,a=0,b=1)=>{const u=ramp(x,a,b); return u*u*(3-2*u)};
export const out=(x,a=0,b=1)=>1-(1-ramp(x,a,b))**4;
export const ease=(x,a=0,b=1)=>{let u=ramp(x,a,b); return u<.5?8*u**4:1-8*(1-u)**4};
export function seeded(seed=73){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
export function tint(a,b,t){
  const parse=(x,i)=>parseInt(x.slice(i,i+2),16);
  return '#'+[1,3,5].map(i=>Math.round(mix(parse(a,i),parse(b,i),clamp(t))).toString(16).padStart(2,'0')).join('');
}
export function setupFonts(){
  for(const [name,family,wt] of [['Display','inter-tight',700],['Book','inter-tight',500],['Mono','ibm-plex-mono',500]]){
    const file=fileURLToPath(new URL('./node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+wt+'-normal.woff2',import.meta.url));
    if(!GlobalFonts.registerFromPath(file,name))throw Error('Font failed: '+file);
  }
}
export function label(g,str,x,y,px,fill,{face='Display',align='left',tracking=-.05,max=Infinity}={}){
  g.save();
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=fill;
  // Track by grapheme only for the Latin specimen. Use a shaped run for other scripts.
  let chars=tracking && /^[\x20-\x7e]+$/.test(str)?Array.from(str):[str];
  const measure=p=>{g.font=p+'px "'+face+'"';return chars.map(c=>g.measureText(c).width)};
  let widths=measure(px), total=()=>widths.reduce((a,b)=>a+b,0)+(chars.length-1)*px*tracking;
  if(total()>max){px*=max/total();widths=measure(px)}
  const w=total();
  x-=align==='center'?w/2:align==='right'?w:0;
  for(let i=0;i<chars.length;i++){g.fillText(chars[i],x,y);x+=widths[i]+px*tracking}
  g.restore();return w;
}
export function line(g,x,y,X,Y,color,width=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}
export function dot(g,x,y,r,color){
  if(r<=0)return;
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill();
}
export function noise(w,h,seed,contrast=20){
  const c=createCanvas(w,h),g=c.getContext('2d'),p=g.createImageData(w,h),r=seeded(seed);
  for(let i=0;i<p.data.length;i+=4){
    const v=r()<.5?0:255;p.data[i]=p.data[i+1]=p.data[i+2]=v;p.data[i+3]=r()*contrast;
  }
  g.putImageData(p,0,0);return c;
}
export function parseFilm(file){
  return validate(JSON.parse(readFileSync(file,'utf8')));
}
export function validate(p){
  const must=(ok,msg)=>{if(!ok)throw Error(msg)};
  must(typeof p.id==='string' && /^[A-Za-z0-9][\w-]*$/.test(p.id),'Use a simple film id');
  must(typeof p.scene==='string' && /^[\w-]+\.mjs$/.test(p.scene),'Use a local .mjs scene');
  for(const key of ['width','height','frames','fps'])must(Number.isSafeInteger(p[key]) && p[key]>0,'Invalid '+key);
  must(p.width%2===0 && p.height%2===0,'Use even dimensions for 4:2:0');
  must(['score','silent','file'].includes(p.sound),'Sound must be score, silent or file');
  if(p.sound==='file')must(typeof p.audio==='string' && p.audio.length>0,'Missing audio file');
  must(Array.isArray(p.beats) && p.beats[0]?.at===0,'First beat starts at frame 0');
  for(const [i,b] of p.beats.entries()){
    const end=p.beats[i+1]?.at??p.frames;
    must(Number.isInteger(b.at)&&b.at<end&&b.at>=0,'Invalid beat start '+i);
    must(Number.isInteger(b.proof)&&b.proof>=b.at&&b.proof<end,'Proof outside beat '+i);
    must(typeof b.copy==='string' && typeof b.action==='string','Provide copy and action for beat '+i);
  }
  return p;
}
export function moment(p,f){
  if(!Number.isInteger(f)||f<0||f>=p.frames)throw Error('Frame out of range');
  const i=p.beats.findLastIndex(b=>b.at<=f),beat=p.beats[i],end=p.beats[i+1]?.at??p.frames;
  return {p,f,i,t:f/p.fps,beat,u:(f-beat.at)/(end-beat.at),age:(f-beat.at)/p.fps,left:(end-f)/p.fps};
}
export function checkpoints(p){
  const all=[0,p.frames-1];
  for(const b of p.beats)all.push(b.at-1,b.at,b.at+1,b.proof);
  return [...new Set(all)].filter(f=>f>=0 && f<p.frames).sort((a,b)=>a-b);
}
