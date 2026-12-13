// A stereo instrument with a shared pulse, asymmetric echoes and five downbeats.
import {tau,seeded,clamp} from './kit.mjs';
import {writeFileSync} from 'node:fs';
const sr=48000;
export function score(p,file){
  const seconds=p.frames/p.fps,len=Math.round(sr*seconds),mix=new Float32Array(len*2),rnd=seeded(170);
  const hz=n=>440*2**((n-69)/12);
  function voice(start,duration,pan,gain,fn){
    const offset=Math.round(sr*start),n=Math.min(Math.round(duration*sr),len-offset);
    const L=Math.sqrt((1-pan)*.5),R=Math.sqrt((1+pan)*.5);
    for(let k=Math.max(0,-offset);k<n;k++){
      const t=k/sr,v=fn(t,k/n)*gain*clamp(k/108)*clamp((n-1-k)/940);
      mix[(offset+k)*2]+=v*L;mix[(offset+k)*2+1]+=v*R;
    }
  }
  function pluck(at,n,pan=0,g=.24,d=1){
    const f=hz(n)*tau;
    voice(at,2.8*d,pan,g,(t,u)=>{
      const phase=f*t+.9*Math.sin(f*2.012*t)*Math.exp(-8*t);
      return (Math.sin(phase)+.23*Math.sin(f*2*t)*Math.exp(-3*t)+.15*Math.sin(f*3.009*t))*Math.exp(-5*u);
    });
  }
  function swell(at,dur,g,pan){
    let l=0,slow=0;
    voice(at,dur,pan,g,(t,u)=>{
      const r=rnd()*2-1;l+=.17*(r-l);slow+=.035*(r-slow);
      return (l-slow)*Math.sin(Math.PI*u)**3;
    });
  }
  function bass(at,n,level){
    const f=hz(n)*tau;
    voice(at,2.1,0,level,(t,u)=>Math.exp(-3.7*u)*(Math.sin(f*t+2.4*(1-Math.exp(-72*t)))+.31*Math.sin(f*2*t)));
  }
  const notes=[[50,57,64,69,73],[45,52,59,64,69],[47,54,61,66,69],[43,50,57,62,66],[50,57,64,66,69]];
  for(const [i,b] of p.beats.entries()){
    const at=b.at/p.fps,d=((p.beats[i+1]?.at??p.frames)-b.at)/p.fps,ns=notes[i%5];
    bass(at,ns[0]-12,.39);
    for(const [j,n] of ns.entries()){
      const f=hz(n)*tau;
      voice(at,d+.64,.68*Math.sin(j*2.1),.074,(t,u)=>
        (Math.sin(f*t)+.51*Math.sin(f*t*1.0021))*Math.sin(Math.PI*u)**.7);
    }
    const final=i===p.beats.length-1;
    const arp=[[2,3,4],[1,2,3,4,3],[4,3,2,4,1],[3,1,2],[1,2,4,3]][i%5];
    for(const [k,n] of arp.entries()){
      const when=at+(final?.36:.02)+k*(final?.127:.5);
      if(when<at+d)pluck(when,ns[n]+(k===0?12:0),Math.sin(k*3+i)*.5,.23,final?1.16:.77);
    }
    if(i>0)swell(at-.51,.84,.25,.26);
    if(!final && i>0){
      for(let k=0;k<d-.4;k+=.5){
        voice(at+k+.24,.074,Math.sin(k*3)*.7,.075,t=>(rnd()-.5)*Math.exp(-55*t));
        if(k%1===0)voice(at+k,.33,0,.29,t=>Math.sin(tau*(53*t+1.96*(1-Math.exp(-26*t))))*Math.exp(-15*t));
      }
    }
    if(i===1)for(let j=0;j<22;j++){
      const f=970+j*58;
      voice(at-.28+.043*j,.098,-.64+j*.057,.052,t=>Math.sin(f*t*tau)*Math.exp(-44*t));
    }
  }
  // Print a short cross-channel delay and a clean tail.
  let peak=0;
  for(let j=0;j<len;j++)for(let c=0;c<2;c++){
    const k=j*2+c,d=Math.round(sr*(c?.375:.25));
    if(j>d)mix[k]+=.195*mix[(j-d)*2+1-c];
    mix[k]=Math.tanh(1.92*mix[k])*clamp((len-1-j)/(sr*.47));
    peak=Math.max(peak,Math.abs(mix[k]));
  }
  const pcm=Buffer.alloc(len*4);
  for(let i=0;i<mix.length;i++)pcm.writeInt16LE(Math.round(18400*mix[i]/Math.max(peak,.01)),i*2);
  writeFileSync(file,pcm);
}
