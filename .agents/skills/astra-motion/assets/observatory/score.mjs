// Original score. Every attack and silence lives on the picture clock.
import {tau,clamp,seeded,smooth} from './kit.mjs';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const {sin,cos,exp,PI}=Math;
export function score(p,file){
  const sr=48000,S=p.frames/p.fps,N=Math.round(S*sr),data=new Float32Array(2*N),r=seeded(85);
  function play(at,dur,gain,pan,body){
    const start=Math.round(at*sr),n=Math.min(Math.round(dur*sr),N-start);
    const l=gain*Math.sqrt((1-pan)*.5),right=gain*Math.sqrt((1+pan)*.5);
    for(let j=Math.max(0,-start);j<n;j++){
      const t=j/sr,u=j/n,k=(start+j)*2;
      const v=body(t,u)*clamp(t/.002)*clamp((n-1-j)/680);
      data[k]+=l*v;data[k+1]+=right*v;
    }
  }
  const freq=n=>440*2**((n-69)/12);
  function glass(at,n,amp=.14,pan=0,length=3.9){
    const w=tau*freq(n);
    play(at,length,amp,pan,(t,u)=>(sin(w*t)+.45*sin(w*t*2.002)*exp(-3*t)+.25*sin(w*t*3.994)*exp(-8*t)+.21*sin(w*t*1.005))*exp(-5*u));
  }
  function bass(at,n,amp=.2,duration=3.75){
    const w=tau*freq(n);
    play(at,duration,amp,0,(t,u)=>(sin(w*t+1.4*(1-exp(-t*35)))+.29*sin(2*w*t)+.11*sin(3*w*t))*exp(-3.9*u));
  }
  function bow(at,duration,n,amp,pan){
    const w=tau*freq(n);
    play(at,duration,amp,pan,(t,u)=>{
      const b=w*t+.11*sin(tau*t*4.16)+.09*sin(t*3.04);
      return (sin(b)+.62*sin(b*1.0031)+.24*sin(2*b)+.18*sin(3.001*b)+.09*sin(6*b))*sin(PI*u)**1.38;
    });
  }
  function brush(at,duration,gain,pan,shade=.16){
    let a=0,b=0;
    play(at,duration,gain,pan,(t,u)=>{
      const v=2*r()-1;a+=shade*(v-a);b+=.018*(v-b);
      return (a-b)*sin(PI*u)**2*(.64+.36*sin(59*t+4*sin(43*t))**2);
    });
  }
  function click(at,gain=.23,pan=0,hz=904){
    play(at,.119,gain,pan,t=>exp(-95*t)*(sin(t*tau*hz)+.82*(r()*2-1)+.72*sin(t*tau*hz*.43)));
  }
  // Quiet mechanical bed and the viola-like harmonic field.
  brush(-1,24,.037,-.6,.08);brush(18,28,.04,.6,.07);
  const chords=[
    [0,6,[38,45,52,65]],[3.2,6.8,[34,41,57,60]],[8.6,6.3,[31,43,50,58]],
    [13.2,6.1,[36,48,55,62]],[19.95,4.1,[33,52,58]],
    [22.9,8.3,[38,45,53,64]],[28,7.7,[34,46,53,57,60]],[33.7,7.8,[38,45,52,57,64]],[38.25,5.7,[38,50,57]]
  ];
  for(const [at,length,notes] of chords){
    notes.forEach((n,i)=>bow(at+i*.076,length-i*.15,n,.094-i*.011,(i%2?1:-1)*(.17+.125*i)));
  }
  bass(0,26,.26,4.8);brush(0,1.8,.22,-.16,.094);
  glass(.73,69,.125,-.48);glass(1.23,76,.073,.46);glass(2.48,65,.082,.1);
  for(const a of [4.25,9.25,14.25,19.25,29.25]){
    brush(a-.48,.64,.28,-.33,.126);
    click(a,.36,-.15,528);click(a+.054,.28,.23,1160);click(a+.138,.13,.05,312);
    bass(a,38,.145,1.55);
  }
  glass(4.38,62,.139,.41);glass(6.83,69,.089,-.31);
  brush(8.63,1.02,.25,.53,.46);
  for(let i=0;i<7;i++)click(9.84+i*.225,.11,-.7+i*.199,720+i*89);
  glass(10.65,72,.116,.4);glass(11.48,77,.102,.5);brush(13.63,.75,.16,.45,.44);
  for(const [i,n] of [55,60,62,64,67,69,74].entries()){
    glass(14.4+i*.242,n,.121,-.6+i*.18,2.7);
  }
  click(17.94,.27,.38,1480);bass(17.97,31,.24,1.29);
  // Audible gap before comparator contact.
  for(let i=0;i<N;i++){
    const t=i/sr,g=1-.988*smooth(t,18.34,18.76)*(1-smooth(t,19.24,19.26));
    data[2*i]*=g;data[2*i+1]*=g;
  }
  glass(19.88,72,.133,-.56);glass(20.49,73,.12,.56);
  brush(22.58,1.27,.26,.4,.069);bass(23.25,26,.34,5.2);
  for(let i=0;i<11;i++){
    const a=i/10;glass(23.56+2.04*a,[62,65,69,72,74,76,77,76,74,72,69][i],.048,-.76+1.52*a,1.68);
  }
  play(23.53,2.08,.085,.1,(t,u)=>sin(tau*245*t+51*sin(PI*u))*sin(PI*u)**2);
  glass(26.72,81,.075,-.64);brush(28.66,.79,.25,-.11,.33);
  for(let j=0;j<26;j++)click(29.25+j*.039,.058,.13,556+19*j);
  glass(29.7,65,.14,-.38);glass(31.17,69,.14,.38);
  brush(33.84,.96,.21,.33,.084);bass(34.5,26,.29,4.35);
  glass(34.74,69,.13,-.48);glass(35.24,76,.081,.46);glass(36.48,65,.079,.1);
  glass(39.08,62,.115,-.35,4.77);glass(39.57,69,.073,.31,4.1);
  let peak=0;
  const echoes=[.193,.327,.544,.712].map(x=>Math.round(sr*x)*2);
  for(let i=0;i<N;i++){
    for(let c=0;c<2;c++){
      const j=i*2+c,d1=echoes[c],d2=echoes[2+c];
      if(i*2>d1)data[j]+=.195*data[2*i-d1+1-c];
      if(i*2>d2)data[j]+=.11*data[j-d2];
      data[j]=Math.tanh(1.74*data[j])*clamp((N-i-1)/sr/1.36);
      peak=Math.max(peak,Math.abs(data[j]));
    }
  }
  // Measure the uncompressed print and leave conservative headroom for AAC.
  const floats=Buffer.from(data.buffer);
  const stats=spawnSync('ffmpeg',['-nostdin','-hide_banner','-nostats','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],{input:floats,stdio:['pipe','pipe','pipe']});
  const pcm=Buffer.alloc(N*4);
  if(stats.status!==0)throw Error('Mix measurement failed');
  const last=stats.stderr.toString().match(/I:\s*(-?[0-9.]+) LUFS/g)?.at(-1);
  const lufs=Number(last?.match(/-?[0-9.]+/)[0]);
  if(!Number.isFinite(lufs))throw Error('No integrated level');
  const gain=Math.min(.784/peak,10**((-15.3-lufs)/20));
  console.log('Pre-master',lufs,'LUFS, gain',gain.toFixed(3));
  for(let i=0;i<data.length;i++)pcm.writeInt16LE(Math.round(32767*gain*data[i]),i*2);
  writeFileSync(file,pcm);
}
