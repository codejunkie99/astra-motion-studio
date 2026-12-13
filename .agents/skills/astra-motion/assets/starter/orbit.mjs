// A single family of projected rings. All positions are directly seekable.
import {tau, mix, smooth, ease, ramp, out, tint, dot, line, label, noise} from './kit.mjs';

const cos=Math.cos, sin=Math.sin, pi=Math.PI, N=48;
let stock;
function ring(g,x,y,rx,ry,rot,color,w,a=0,b=tau){
  g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot,a,b);
  g.lineWidth=w;g.strokeStyle=color;g.stroke();
}
function word(g,beat,x,y,size,fill,age,left,align='left',max=780){
  const lines=beat.copy.split('\n');
  for(const [n,s] of lines.entries()){
    const k=out(age,n*.08,.55+n*.08),v=1-smooth(left,0,.22);
    const yy=y+size*.86*(n-(lines.length-1)*.5);
    g.save();
    g.beginPath();g.rect(0,yy-size*.82,1920,size*1.04);g.clip();
    label(g,s,x,yy+size*((1-k)*1.07-v*1.08),size,fill,{align,max,tracking:-.055});
    g.restore();
  }
}
function cross(g,x,y,v,c){
  line(g,x-v,y,x+v,y,c,1.6);line(g,x,y-v,x,y+v,c,1.6);
}
function stamp(g,x,y,r,color,t){
  g.save();g.translate(x,y);g.rotate(t);
  for(let i=0;i<12;i++){
    g.rotate(tau/12);
    g.beginPath();g.moveTo(r*.32,-r*.12);
    g.bezierCurveTo(r*.46,-r*.37,r*.81,-r*.35,r,-r*.16);
    g.lineTo(r*.92,r*.12);g.quadraticCurveTo(r*.68,-r*.09,r*.32,0);
    g.closePath();g.fillStyle=color;g.fill();
  }g.restore();
}
export function draw(g,{p,t,i,beat,age,left}){
  if(p.beats.length!==5)throw Error('orbit.mjs needs five beats. Replace the scene for a different structure.');
  const {paper,ink,accent,light}=p.palette;
  const a=p.beats.map(b=>b.at/p.fps),[zero,fan,twist,halo,lock]=a;
  const turn=ease(t,fan-.31,fan+.72), curl=ease(t,twist-.49,twist+.93);
  const open=ease(t,halo-.66,halo+.66), shrink=ease(t,lock-.52,lock+.72);
  const black=t>=twist && t<lock;
  const bg=black?ink:paper,fg=black?paper:ink;
  g.save();g.scale(p.width/1920,p.height/1080);g.fillStyle=bg;g.fillRect(0,0,1920,1080);
  g.lineCap='round';g.lineJoin='round';
  // Registration dial and the tracer that sets its radius.
  const x0=1345,y0=540,r0=331;
  if(t<fan+.62){
    g.save();g.globalAlpha=1-smooth(t,fan-.43,fan+.12);
    const sweep=out(t,-.12,1.65);
    for(let j=0;j<120;j++){
      const theta=j*tau/120-pi/2,r=r0+60,v=j%10===0?35:j%5===0?18:8;
      if(j/120>sweep)break;
      line(g,x0+r*cos(theta),y0+r*sin(theta),x0+(r+v)*cos(theta),y0+(r+v)*sin(theta),j%10===0?ink:'#938e84',j%10===0?3:1.7);
    }
    cross(g,x0,y0,14,ink);
    const ang=-pi*.5+tau*(.09+1.08*smooth(t,-.22,1.91)+t*.088);
    line(g,x0+31*cos(ang),y0+31*sin(ang),x0+r0*cos(ang),y0+r0*sin(ang),accent,2.4);
    const start=Math.max(-pi/2,ang-tau);
    ring(g,x0,y0,r0,r0,0,ink,11,start,ang);
    dot(g,x0+r0*cos(ang),y0+r0*sin(ang),41,paper);
    dot(g,x0+r0*cos(ang),y0+r0*sin(ang),33,accent);
    g.restore();
  }
  if(t>fan-.43 && shrink<1){
    const intro=out(t,fan-.43,fan+.8);
    const swing=sin((t-fan)*2.45-1.4);
    const radius=340+45*cos((t-halo)*3.05);
    const orbit=mix(223,radius+226,open);
    const theta0=.52*(t-twist)+.3;
    // The circular sections slide along a bent spine, then close into a wreath.
    for(let j=0;j<N;j++){
      const h=j/(N-1),q=out(t,fan-.42+h*.78,fan+.14+h*.78);
      if(q<=0)continue;
      const factor=mix(1,q,1-curl),theta=theta0+tau*j/N;
      let x=mix(x0,1063+566*h,turn),y=y0+turn*(86*swing*(2*h-1)+sin(pi*1.75*h+t*2.6)*63);
      let rx=mix(r0,154+55*cos(h*3.8+t*2.2),turn),ry=mix(r0,354+41*sin(t*3.8+3*h),turn);
      let rot=turn*(.32*swing+sin(t*2.2+4*h)*.31);
      let X=mix(1350,960,open),Y=540;
      const bloat=(1-open)*53*cos(3*theta+t*1.22)+open*30*sin(4*theta+t*1.22);
      const rad=orbit+bloat;
      let A=theta+.32*sin(t*1.2+3*theta)*(1-open);
      const tx=X+rad*cos(A)*(1+open*.14),ty=Y+rad*sin(A)*(1-open*.23);
      const rrx=mix(218+41*sin(theta*3+t*2.6),147+34*cos(t*2+theta*5),open);
      const rry=mix(113+74*cos(theta*2+t*1.7),268+55*sin(3*theta+t*2.6),open);
      const tr=A+.7*sin(theta*2+t*1.65)+t*.48*(1-open)+open*.44;
      x=mix(x,tx,curl);y=mix(y,ty,curl);
      rx=mix(rx,rrx,curl);ry=mix(ry,rry,curl);rot=mix(rot,tr,curl);
      x=mix(x,345+68*cos(theta),shrink);y=mix(y,540+68*sin(theta),shrink);
      rx=mix(rx,45,shrink);ry=mix(ry,21,shrink);rot=mix(rot,theta-.25,shrink);
      g.save();
      g.globalAlpha=factor*intro*(1-smooth(shrink,.86,1));
      const heat=.5+.5*cos(theta*2-t*1.6);
      let color=black?tint(accent,light,heat**2):mixColor(h,ink,accent);
      color=tint(color,accent,shrink);
      ring(g,x,y,rx,ry,rot,color,mix(4.4,5.2,curl));
      g.restore();
    }
  }
  if(i<3){
    const fontsize=[249,205,239][i];
    word(g,beat,116,617,fontsize,fg,age+(i===0?.30:0),left,'left',735);
  }else if(i===3){
    word(g,beat,960,598,161,paper,age-.21,left-.16,'center',679);
  }else{
    const end=out(age,.32,1.04);
    g.save();g.globalAlpha=smooth(shrink,.75,1);
    stamp(g,345,540,116,accent,(1-end)*-1.24);g.restore();
    word(g,beat,505,611,205,ink,age-.38,8,'left',1245);
  }
  stock??=noise(1920,1080,73,9);g.drawImage(stock,0,0);g.restore();
}
function mixColor(h,ink,accent){
  return h>.72?accent:ink;
}
