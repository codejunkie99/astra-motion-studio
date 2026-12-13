// A printed demonstration of y = sin(angle). Time runs left to right on the chart.
import {tau, mix, smooth, out, line, dot, label, noise, seeded} from './kit.mjs';
import {createCanvas} from '@napi-rs/canvas';
let surface,grain;
function arc(g,x,y,r,start,stop,color,w){
  g.beginPath();g.arc(x,y,r,start,stop);g.strokeStyle=color;g.lineWidth=w;g.stroke();
}
function paperGround(p){
  const c=createCanvas(1080,1920),g=c.getContext('2d'),random=seeded(43);
  const shade=g.createRadialGradient(460,720,100,660,930,1280);
  shade.addColorStop(0,'#fff3ce');shade.addColorStop(1,p.palette.paper);
  g.fillStyle=shade;g.fillRect(0,0,1080,1920);
  for(let i=0;i<3300;i++){
    let x=random()*1080,y=random()*1920;
    line(g,x,y,x+random()*13,y+random()*5,'rgba(77,47,27,0.09)',.7+random()*.7);
  }
  for(let j=0;j<2;j++){
    g.strokeStyle=p.palette.ink;g.lineWidth=j===0?2:1;g.strokeRect(45+j*9,45+j*9,990-18*j,1830-18*j);
  }
  for(let x of [45,1035])for(let y of [45,1875]){
    line(g,x-14,y,x+14,y,p.palette.ink,1.5);line(g,x,y-14,x,y+14,p.palette.ink,1.5);
  }
  return c;
}
function small(g,s,x,y,color,size=27,align='left'){
  label(g,s,x,y,size,color,{face:'Mono',tracking:.035,align});
}
export function draw(g,{t,i,age,left,beat,p}){
  const {ink,accent}=p.palette;
  g.save();g.scale(p.width/1080,p.height/1920);
  surface??=paperGround(p);g.drawImage(surface,0,0);
  const k=smooth(t,2.3,3.95), theta=t*tau/4;
  const cx=540,cy=mix(955,700,k),r=mix(356,228,k),x=cx+r*Math.cos(theta),y=cy-r*Math.sin(theta);
  const fine='rgba(21,42,48,.28)';
  small(g,'PLATE   01',110,149,ink);small(g,'TRIGONOMETRY',970,149,ink,27,'right');
  line(g,108,186,972,186,ink,2);
  g.save();
  g.globalAlpha=out(age+(i===0?.55:0),0,.38)*(i===2?1:smooth(left,0,.26));
  label(g,beat.copy,540,342+33*(1-out(age,0,.34)),112,ink,{max:865,align:'center',tracking:-.042});
  g.restore();
  arc(g,cx,cy,r+48,0,tau,ink,1.6);
  for(let j=0;j<120;j++){
    const a=j*tau/120,R=r+12,V=j%10===0?29:j%5===0?19:9;
    line(g,cx+R*Math.cos(a),cy+R*Math.sin(a),cx+(R+V)*Math.cos(a),cy+(R+V)*Math.sin(a),ink,j%10===0?3:1.3);
  }
  line(g,cx-r-78,cy,cx+r+78,cy,ink,1.5);line(g,cx,cy-r-68,cx,cy+r+68,ink,1.5);
  arc(g,cx,cy,r,0,tau,ink,4);
  g.save();g.globalAlpha=.14;g.fillStyle=accent;g.beginPath();
  g.moveTo(cx,cy);g.lineTo(x,y);g.lineTo(x,cy);g.closePath();g.fill();g.restore();
  line(g,cx,cy,x,y,ink,5);
  line(g,x,cy,x,y,accent,6);
  dot(g,cx,cy,9,ink);dot(g,x,y,21,accent);dot(g,x,y,6,'#fff3ce');
  const leftEdge=132,span=816,base=1352,amp=208;
  if(k>0){
    g.save();g.globalAlpha=smooth(k,.4,1);
    for(let a=0;a<=24;a++){
      const v=leftEdge+span*a/24;
      line(g,v,base-amp-35,v,base+amp+35,fine,a%6===0?2:.85);
    }
    for(let a=-7;a<=7;a++)line(g,leftEdge,base+a*amp/6,948,base+a*amp/6,fine,a%6===0?2:.85);
    line(g,leftEdge,base,948,base,ink,2);
    for(let j=0;j<5;j++)small(g,['0','90','180','270','360'][j],leftEdge+span*j/4,base+amp+80,ink,24,'center');
    // Draw one whole turn. Subsequent revolutions only move the cursor.
    const progress=Math.min(1,Math.max(0,(t-4)/4));
    const pos=leftEdge+span*(t>8?(t%4)/4:progress);
    const height=base-amp*Math.sin(theta);
    g.save();g.globalAlpha*=smooth(t,3.97,4.12);g.setLineDash([8,9]);
    const pivot=Math.max(cx+r+75,x+16);
    line(g,x+19,y,pivot,y,accent,2.6);line(g,pivot,y,pivot,1040,accent,2.6);
    line(g,pivot,1040,pos,1040,accent,2.6);line(g,pos,1040,pos,height,accent,2.6);
    g.restore();
    g.beginPath();
    for(let j=0;j<=480;j++){
      const u=progress*j/480;
      const xx=leftEdge+span*u,yy=base-amp*Math.sin(tau*u);
      if(j===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);
    }
    g.strokeStyle=accent;g.lineWidth=7;g.stroke();
    if(t>=4){dot(g,pos,height,15,accent);dot(g,pos,height,4.5,'#fff3ce')}g.restore();
  }
  if(k<1){
    g.save();g.globalAlpha=1-smooth(t,2.3,2.95);
    small(g,'ONE TURN   /   360 DEGREES',540,1560,accent,32,'center');g.restore();
  }
  line(g,108,1710,972,1710,ink,2);
  small(g,'FIG. 1',110,1793,ink);small(g,'ASTRA MOTION',970,1793,ink,27,'right');
  grain??=noise(1080,1920,14,34);g.drawImage(grain,0,0);
  g.restore();
}
