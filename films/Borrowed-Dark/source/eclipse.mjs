// Borrowed Dark. A film in photographed evidence, ink and light.
import {GlobalFonts,createCanvas,loadImage} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {tau,ramp,out,smooth,ease,mix,dot,clamp,line,seeded,label,noise} from './kit.mjs';
const {sin,cos,PI,exp,pow}=Math;
const W=1920,H=960,ink='#0b1112',ivory='#f5e9c7',red='#ed4928',warm='#ffb652',paper='#ebdbb7',darkred='#972d19';
const file=x=>fileURLToPath(new URL(x,import.meta.url));
for(const [name,style] of [['Serif','normal'],['Slant','italic']]){
  if(!GlobalFonts.registerFromPath(file('./node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-'+style+'.woff2'),name))throw Error('Instrument Serif missing');
}
const corona=await loadImage(file('./corona.jpg')),negative=await loadImage(file('./plate.jpg'));
const surface=(w,h,paint)=>{const c=createCanvas(w,h);paint(c.getContext('2d'));return c};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ring(g,x,y,r,c,l=1,a=0,b=tau){
  g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=l;g.stroke()
}
function alpha(g,v,fn){if(v<=0)return;g.save();g.globalAlpha*=clamp(v);fn();g.restore()}
function halo(g,x,y,r,c){
  const light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,c);light.addColorStop(1,c.slice(0,7)+'00');
  rect(g,x-r,y-r,r*2,r*2,light);
}
function small(g,s,x,y,color=ivory,size=25,align='left'){
  label(g,s,x,y,size,color,{face:'Mono',tracking:.065,align});
}
function type(g,s,x,y,size,c=ivory,italic=false,align='left',max=Infinity){
  label(g,s,x,y,size,c,{face:italic?'Slant':'Serif',tracking:0,align,max});
}
function reveal(g,lines,x,y,size,c,a,lead=.98,max=830){
  lines.forEach((s,j)=>{
    const k=out(a,.06+j*.122,.68+j*.122),em=s.startsWith('*');
    if(!k)return;
    g.save();const base=y+j*size*lead;
    g.beginPath();g.rect(0,base-size*.83,W,size*1.09);g.clip();
    type(g,em?s.slice(1):s,x,base+size*1.11*(1-k),size,c,em,'left',max);
    g.restore();
  });
}
function reg(g,x,y,s,c,l=2){
  line(g,x-s,y,x-4,y,c,l);line(g,x+4,y,x+s,y,c,l);
  line(g,x,y-s,x,y-4,c,l);line(g,x,y+4,x,y+s,c,l);
}
function star(g,x,y,r,c,spin=0){
  g.save();g.translate(x,y);g.rotate(spin);g.fillStyle=c;g.beginPath();
  for(let j=0;j<4;j++){g.moveTo(0,0);g.lineTo(-r*.23,-r*.23);g.quadraticCurveTo(-r*.05,-r*.36,0,-r);g.quadraticCurveTo(r*.04,-r*.36,r*.23,-r*.23);g.closePath();g.rotate(PI/2)}
  g.fill();g.restore();
}
function ticks(g,x,y,r,n,c,size,start=-PI,end=PI,phase=0){
  for(let j=0;j<n;j++){
    const a=mix(start,end,j/n)+phase,v=size*(j%10===0?1:j%5===0?.62:.23);
    line(g,x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r+v),y+sin(a)*(r+v),c,j%10===0?2.6:1.2);
  }
}
const rng=seeded(1919);
const grain=noise(2048,1088,63,13);
const dust=Array.from({length:175},()=>[rng()*2020-50,rng()*1020-30,rng()*2.1+.4,rng()*tau]);
const field=surface(W,H,g=>{
  rect(g,0,0,W,H,ink);
  for(let i=0;i<3500;i++)dot(g,rng()*W,rng()*H,rng()**6*1.28+.25,'rgba(243,227,198,'+(.08+rng()*.5)+')');
});
const stock=surface(W,H,g=>{
  rect(g,0,0,W,H,paper);
  for(let i=0;i<85;i++)halo(g,rng()*W,rng()*H,80+rng()*320,rng()>.6?'#9352290e':'#fffada28');
  for(let i=0;i<9000;i++){let x=rng()*W,y=rng()*H;line(g,x,y,x+rng()*9,y+rng()*2,'#57342020',rng()+.3)}
  for(let i=0;i<46;i++)rect(g,rng()*W,0,rng()*2,H,'#5c34210a');
  g.drawImage(noise(W,H,357,29),0,0);
});
const sky=surface(2100,2100,g=>{
  // Radial filaments: long polar plumes crossed by short-scale tangles.
  g.translate(1050,1050);
  const r=372;
  const grad=g.createRadialGradient(0,0,r-16,0,0,1040);
  for(const [stop,c] of [[0,'#fffadc'],[.027,'#ffba5c'],[.057,'#fb632b'],[.19,'#b93417ac'],[.45,'#a51b0b48'],[1,'#68150300']])grad.addColorStop(stop,c);
  rect(g,-1050,-1050,2100,2100,grad);
  for(let i=0;i<16200;i++){
    const theta=rng()*tau;
    const wav=cos(2*theta-1.18)*.35+sin(5*theta)*.16+sin(13*theta-.55)*.10+cos(theta*29)*.048;
    const r2=r+(57+520*(.48+wav))*(.1+rng()**1.8);
    const bend=.11*sin(3*theta)+.04*cos(theta*17);
    g.beginPath();g.moveTo((r-2)*cos(theta),(r-2)*sin(theta));
    g.quadraticCurveTo((r*.4+r2*.6)*cos(theta+bend*.25),(r*.4+r2*.6)*sin(theta+bend*.25),r2*cos(theta+bend),r2*sin(theta+bend));
    g.strokeStyle=rng()<.54?'#ff913415':'#f8521114';g.lineWidth=rng()*1.2+.2;g.stroke();
  }
  for(let i=0;i<4300;i++){
    const a=rng()*tau;
    dot(g,cos(a)*(r+2+rng()*6),sin(a)*(r+2+rng()*6),.5+rng()*2.3,'#fff2b973');
  }
});
function totality(g,x,y,r,t,contact){
  g.save();g.translate(x,y);g.scale(r/372,r/372);
  g.save();g.rotate(.025*t);g.drawImage(sky,-1050,-1050);g.restore();
  for(let i=0;i<110;i++){
    const a=i*2.3999+.006*t,span=.036+.076*(1+sin(i*85));
    const k=sin(a*8+sin(t*.46))*.5+.5,edge=379+(9+32*k)*(1+cos(i*7.72+t*.42));
    g.beginPath();g.moveTo(372*cos(a),372*sin(a));
    g.quadraticCurveTo(edge*cos(a+span/2),edge*sin(a+span/2),372*cos(a+span),372*sin(a+span));g.strokeStyle='#ffc36380';g.lineWidth=1;g.stroke();
  }
  const xm=-46*contact,ym=6*contact;
  dot(g,xm,ym,373,'#090e0f');
  ring(g,xm,ym,372,'#ffdb8f',1.8,-2.2,-.64);
  const angle=-.57-.1*t,X=xm+372*cos(angle),Y=ym+372*sin(angle);
  const v=contact**.6;
  if(v>0){halo(g,X,Y,355*v,'#ff7320d0');halo(g,X,Y,165*v,'#fff0c1');star(g,X,Y,96*v,'#fffbed',angle)}
  g.restore();
}
const tear=Array.from({length:485},(_,i)=>rng()*17+sin(i*.28)*6+cos(i*.12)*6);
function peel(g,k,color){
  if(k<=0)return;
  const y=H+300-k*(H+600);g.beginPath();g.moveTo(-50,1600);
  for(let i=0;i<tear.length;i++)g.lineTo(i*4,y+(i-240)*-.83+tear[i]);
  g.lineTo(2000,1600);g.closePath();
}
function intro(g,s){
  const {t,age:a,left}=s;
  g.drawImage(field,0,0);
  const z=out(a,-.38,2.76),R=mix(1140,348,z)-t*3.6;
  const X=960+480*(1-z),Y=480+440*(1-z);
  totality(g,X,Y,R,t,1-smooth(t,.2,1.6));
  const v=smooth(t,.63,1.37)*smooth(left,.08,.56);
  alpha(g,v,()=>{
    small(g,'2 9    M A Y    1 9 1 9',960,286,ivory,21,'center');
    type(g,'Borrowed',960,474+(1-v)*20,182,ivory,false,'center');
    type(g,'Dark',960,637+(1-v)*20,204,ivory,true,'center');
    star(g,960,709,17,warm,t*.38);
  });
  alpha(g,smooth(t,1.18,2.1),()=>{ticks(g,960,480,435,180,'#ffe7af75',25,-PI,PI,t*.015)});
}
function photo(g,{age:a,left}){
  rect(g,0,0,W,H,'#080909');
  // Preserve the photographed negative and restored image as distinct evidence.
  const z=.722-.042*out(a,0,5),X=960+390*ease(a,0,1.6),Y=480;
  g.drawImage(corona,X-1859*z,Y-1056*z,4000*z,2385*z);
  const shadow=g.createLinearGradient(0,0,1000,0);
  shadow.addColorStop(0,'#070808');shadow.addColorStop(.56,'#070808e6');shadow.addColorStop(1,'#07080800');
  rect(g,0,0,1000,H,shadow);
  const vis=smooth(a,.5,1.22);
  alpha(g,vis,()=>{
    small(g,'29 MAY 1919     /     TOTAL ECLIPSE',118,200,warm,24);
    reveal(g,['For a few minutes,','stars appeared','*beside the Sun.'],116,378,121,ivory,a-.69,1.02,800);
    line(g,120,736,389,736,warm,2);small(g,'RESTORED PHOTOGRAPH',120,796,ivory,22);
  });

}
function plate(g,{age:a,left}){
  g.drawImage(stock,0,0);
  // Pin the negative to its printed border. The hand lens moves independently.
  const onto=out(a,-.08,.94);
  const center=1368+410*(1-onto)-24*a,y=507+32*(1-onto),angle=-.08+.012*a;
  g.save();g.translate(center,y);g.rotate(angle);
  g.shadowColor='#24151283';g.shadowBlur=37;g.shadowOffsetX=14;g.shadowOffsetY=22;
  rect(g,-392,-494,784,987,'#f6f1e0');g.shadowColor='transparent';
  g.drawImage(negative,-350,-450,700,899);g.strokeStyle='#2c251b90';g.lineWidth=1;g.strokeRect(-351,-451,702,901);
  const x=mix(-58,42,out(a,.82,2.66)),Y=mix(65,-110,out(a,.82,2.66))+sin(a*2)*4;
  const r=146*ease(a,.74,1.45);
  if(r>1){
    g.save();g.beginPath();g.arc(x,Y,r,0,tau);g.clip();
    g.translate(x,Y);g.scale(3.5,3.5);g.translate(-x,-Y);g.drawImage(negative,-350,-450,700,899);
    const tint=g.createLinearGradient(x-r,Y-r,x+r,Y+r);
    tint.addColorStop(0,'#fffcd866');tint.addColorStop(.53,'#c1dacf19');tint.addColorStop(1,'#3e6b6380');
    rect(g,-350,-450,700,899,tint);
    for(const [mx,my] of [[55,-123],[29,-97]])ring(g,mx,my,8,darkred,1,-1.4,-1.4+tau*smooth(a,2,2.83));
    g.restore();
    g.save();g.shadowColor='#0007';g.shadowBlur=19;g.shadowOffsetY=12;
    ring(g,x,Y,r+6,ink,16);g.restore();ring(g,x,Y,r+6,'#cfb168',3);
    ticks(g,x,Y,r-13,60,'#4d4d42aa',9,0,tau,a*.06);
  }
  g.restore();
  small(g,'SOBRAL, BRAZIL',118,173,darkred,28);
  line(g,118,218,759,218,ink,1.6);
  reveal(g,['A camera caught','*seven stars','on glass.'],114,388,146,ink,a,1.02,733);
  small(g,'PLATE  I     /     4-INCH LENS',118,823,darkred,24);
  alpha(g,smooth(a,2.37,2.85),()=>{reg(g,820,492,29,darkred);line(g,852,492,1050,391,darkred,1.65)});

}
// Schematic positions. The red radial separation is intentionally enlarged.
const points=[[-213,-134],[-141,-268],[42,-155],[237,-192],[188,82],[64,246],[-180,163]];
function comparative(g,{age:a,left}){
  g.drawImage(field,0,0);
  const overlay=ease(a,2,3.85),z=.96+.014*a;
  const X=1360,Y=476;
  g.save();g.translate(X,Y);g.scale(z,z);g.rotate(-.11+.021*a);
  for(let j=0;j<2;j++){
    g.save();
    let gap=(1-overlay)*(j===0?-93:93);
    g.translate(gap,-gap*.32);g.rotate((j?1:-1)*(1-overlay)*.088);
    const color=j?ivory:'#ff7142';
    rect(g,-309,-350,618,700,j?'#96b1b416':'#ce45211a');
    g.strokeStyle=color;g.lineWidth=1.6;g.strokeRect(-309,-350,618,700);
    for(let k=-6;k<=6;k++){
      line(g,k*45,-350,k*45,350,'#e8e3cd22');line(g,-309,k*45,309,k*45,'#e8e3cd22');
    }
    for(let x of [-281,281])for(let y of [-322,322])reg(g,x,y,12,color,1.2);
    if(j===0){
      dot(g,0,0,83,'#0c1112');ring(g,0,0,84,'#ffa962',2);
      ticks(g,0,0,93,72,'#ff945b8e',17);
    }
    for(const [k,[x,y]] of points.entries()){
      const v=out(a,.07*k+j*.4,.07*k+.65+j*.4);
      const dist=Math.hypot(x,y),dx=j?0:22*x/dist,dy=j?0:22*y/dist;
      dot(g,x+dx,y+dy,6.7*v,color);
      if(j)star(g,x,y,19*v,color);
      else ring(g,x+dx,y+dy,15*v,color,1.6);
    }
    g.restore();
  }
  g.restore();
  small(g,'JULY 1919    /    SOBRAL',110,193,warm);
  reveal(g,['They photographed','the same stars','*at night.'],107,363,119,ivory,a,.995,762);
  alpha(g,smooth(a,.9,1.5),()=>{
    ring(g,127,777,11,'#ff7142',3);small(g,'MAY',155,786,ivory,25);
    star(g,293,777,17,ivory);small(g,'JULY',324,786,ivory,25);
    small(g,'DIAGRAM   /   SHIFT ENLARGED',110,853,'#c9c4b5',22);
  });

}
function mismatch(g,{age:a,left}){
  g.drawImage(stock,0,0);
  const cx=1322,cy=476,spread=out(a,.52,2.53);
  const ang=-.43,r=116*spread,X=r*cos(ang),Y=r*sin(ang);
  g.save();g.translate(cx,cy);
  for(let j=0;j<3;j++)ring(g,0,0,[390,396,420][j],ink,j===2?3:1.5);
  ticks(g,0,0,348,180,ink,34,0,tau,.085*(1-spread));
  g.save();g.beginPath();g.arc(0,0,343,0,tau);g.clip();g.drawImage(field,-940,-480);
  const steps=34;
  g.rotate(ang);
  for(let i=-10;i<=10;i++){
    line(g,i*steps,-360,i*steps,360,'#d4e6e534');line(g,-360,i*steps,360,i*steps,'#d4e6e534');
  }
  for(const j of [-1,1]){
    const c=j<0?ivory:'#ff7142';
    g.save();g.translate(j*r,0);
    line(g,0,-123,0,126,c,1.5);line(g,-68,0,68,0,c,1.5);
    ring(g,0,0,46,c,2);halo(g,0,0,45,c+'83');star(g,0,0,27,c,-ang);g.restore();
  }
  line(g,-r,149,r,149,ivory,2);line(g,-r,139,-r,159,ivory,2);line(g,r,139,r,159,ivory,2);
  g.restore();
  alpha(g,spread,()=>{small(g,'JULY',-X-5,-Y+134,ivory,23,'center');small(g,'MAY',X+5,Y-122,'#ff7142',23,'center')});
  g.restore();
  small(g,'THE COMPARISON',110,224,darkred);
  reveal(g,['The positions','*did not match.'],108,438,147,ink,a,1.08,733);
  line(g,110,709,676,709,darkred,2);small(g,'DIAGRAM   /   SHIFT ENLARGED',110,775,darkred,23);

}
function ray(g,{age:a,left}){
  g.drawImage(field,0,0);
  const cx=960,cy=779,R=304;
  // Smooth thin-lens illustration. Extrapolate the tangent at the observer.
  const path=x=>525-202*(1-(Math.sqrt((x-960)**2+94**2)-94)/(Math.sqrt(775**2+94**2)-94));
  const endSlope=202*775/Math.sqrt(775**2+94**2)/(Math.sqrt(775**2+94**2)-94);
  const projected=x=>525+(x-1735)*endSlope;
  const v=out(a,.2,2.88),p=smooth(a,2.21,3.53);
  const p0=185,p1=1735;
  g.save();g.translate(cx,cy);g.rotate(.03*a);g.scale(.824,.824);g.drawImage(sky,-1050,-1050);g.restore();
  const core=g.createRadialGradient(cx,cy,0,cx,cy,R);core.addColorStop(0,'#8f2110');core.addColorStop(.82,'#ec3711');core.addColorStop(1,'#ffd570');
  dot(g,cx,cy,R+2,core);
  g.save();g.beginPath();g.arc(cx,cy,R,0,tau);g.clip();
  for(let j=0;j<90;j++){
    const y=cy-R+R*2*j/90,dy=(y-cy)/R;
    g.beginPath();g.ellipse(cx,y,Math.sqrt(Math.max(0,1-dy*dy))*R,9+14*cos(dy*2.1),.18,0,tau);g.strokeStyle='#ffd96863';g.lineWidth=1;g.stroke()
  }
  g.restore();
  for(let j=0;j<16;j++){
    g.beginPath();
    for(let k=0;k<=240;k++){
      let h=k/240*v,x=p0+h*1550,y=path(x)+(j-7.5)*6*sin(PI*h);
      if(k===0)g.moveTo(x,y);else g.lineTo(x,y);
    }
    g.strokeStyle=j===8?'#fff5b0':'#f9b6574a';g.lineWidth=j===8?3:1.1;g.stroke();
  }
  const step=ramp(a,.3,2.41),px=p0+1550*step,py=path(px);
  halo(g,px,py,70,'#ffb449bd');star(g,px,py,24,ivory);
  star(g,p0,525,35,ivory);halo(g,p0,525,72,'#fffed567');
  ring(g,p1,525,18,ivory,2);dot(g,p1,525,7,ivory);
  small(g,'STAR',p0,606,ivory,27,'center');small(g,'OBSERVER',p1,606,ivory,27,'center');
  if(p>0){
    const tx=mix(p1,p0,p);
    g.save();g.setLineDash([11,12]);line(g,p1,525,tx,projected(tx),'#ff9e72',2.7);g.restore();
    alpha(g,smooth(p,.88,1),()=>{
      star(g,p0,projected(p0),25,'#ff7548');ring(g,p0,projected(p0),41,'#ff7548',1.7);
      small(g,'APPARENT POSITION',260,projected(p0)+8,'#ffab81',23);
      g.save();g.setLineDash([4,8]);line(g,p0,projected(p0)+58,p0,476,ivory,1.2);g.restore();
    });
  }
  small(g,'SUN',960,754,ink,26,'center');
  small(g,'LIGHT PATH   /   BEND EXAGGERATED',115,886,ivory,22);
  alpha(g,smooth(a,.06,.7),()=>{
    type(g,'The Sun’s gravity',1777,127,99,ivory,false,'right',736);
    type(g,'bent the light.',1777,226,113,ivory,true,'right',716);
  });

}
function numbers(g,{age:a,left}){
  g.drawImage(stock,0,0);
  // A graduated scale. One tick is one hundredth of an arcsecond.
  rect(g,0,0,W,18,red);
  small(g,'DEFLECTION AT THE SUN’S EDGE',110,114,ink,29);
  small(g,'ARCSECONDS',1804,114,ink,29,'right');
  line(g,110,161,1804,161,ink,2);
  const xFor=n=>164+1476*(n-1.4)/.9;
  for(let j=0;j<=90;j++){
    const x=xFor(1.4+j*.01);
    const k=out(a,j*.005,.45+j*.005);
    line(g,x,742,x,742-(j%10===0?70:j%5===0?43:22)*k,ink,j%10===0?2.8:1.6);
    if(j%10===0)small(g,(1.4+j*.01).toFixed(1),x,791,ink,23,'center');
  }
  const m=out(a,.23,1.35),n=out(a,1.44,2.85);
  const x1=xFor(1.4+.35*m),x2=xFor(1.4+.58*n);
  alpha(g,m,()=>{
    type(g,'1.75',110,516,320,ink);type(g,'Einstein’s prediction',121,614,70,ink,true);
    line(g,x1,632,x1,746,ink,5);dot(g,x1,633,10,ink);
  });
  alpha(g,n,()=>{
    type(g,'1.98',914,516,320,darkred);type(g,'Sobral’s estimate',923,614,70,darkred,true);
    type(g,'± 0.12',1407,472,102,darkred);
    small(g,'PROBABLE ERROR',1412,518,darkred,20);
    line(g,x2,645,x2,746,darkred,5);dot(g,x2,644,10,darkred);
    const error=196.8*smooth(a,2.45,3.13);
    line(g,x2-error,648,x2+error,648,darkred,2.3);
    for(const s of [-1,1])line(g,x2+error*s,638,x2+error*s,657,darkred,2.3);
  });
  small(g,'SOBRAL    /    4-INCH LENS    /    1920 REPORT',110,886,ink,23);

}
function ending(g,{age:a,left}){
  g.drawImage(field,0,0);
  const z=out(a,-.15,1.51);
  totality(g,1422,491,mix(362,300,z)+8*sin(a*.92),a*.71,.078+.065*cos(a*2.2));
  const shade=g.createLinearGradient(520,0,1170,0);shade.addColorStop(0,'#0b1112');shade.addColorStop(1,'#0b111200');rect(g,0,0,1170,H,shade);
  reveal(g,['The stars','stayed put.'],109,338,151,ivory,a,.93,800);
  reveal(g,['*Their light','*took a turn.'],108,656,157,'#ff9561',a-1.22,.92,824);
  const u=smooth(a,.7,3.05);
  const xx=1010+730*u,yy=213-105*sin(u*PI);
  star(g,xx,yy,16,'#fff5d4',a*.18);halo(g,xx,yy,38,'#ffdc8290');

}
function credits(g,{age:a,left}){
  rect(g,0,0,W,H,ink);
  const k=out(a,-.25,.74);
  g.save();g.globalAlpha=k;
  small(g,'ASTRA MOTION',108,120,warm,23);line(g,108,163,1810,163,'#e6dbbd88',1.5);
  type(g,'Borrowed',105,365,150,ivory);type(g,'Dark',105,511,169,ivory,true);
  const blocks=[
    [272,'PHOTOGRAPHS     /     29 MAY 1919',[
      'ESO/Landessternwarte Heidelberg-Königstuhl/',
      'F. W. Dyson, A. S. Eddington, & C. Davidson',
      'CC BY 4.0   ·   reframed with AI-authored code',
      'Plate I from the 1920 report, via Wikimedia Commons']],
    [613,'OBSERVATIONS     /     1920',[
      'F. W. Dyson, A. S. Eddington and C. Davidson',
      'Philosophical Transactions A, vol. 220, pp. 291–333',
      'Diagrams exaggerate angles and image shifts.']]
  ];
  for(let [y,cap,arr] of blocks){
    small(g,cap,780,y,warm,22);
    arr.forEach((s,j)=>label(g,s,780,y+69+51*j,34,ivory,{face:'Book',tracking:0,max:1030}));
  }
  ticks(g,266,730,76,60,'#ffb45d99',16,0,tau,a*.16);
  ring(g,266,730,58,red,3);star(g,266+58*cos(a*.68),730+58*sin(a*.68),14,ivory,a);
  g.restore();
}
const shots=[intro,photo,plate,comparative,mismatch,ray,numbers,ending,credits];
export function draw(g,s){
  g.save();g.scale(s.p.width/W,s.p.height/H);
  g.imageSmoothingQuality='high';g.lineJoin='round';
  rect(g,0,0,W,H,ink);shots[s.i](g,s);
  const d=[0,.58,.55,.68,.92,.52,.76,.68,0][s.i];
  if(d && s.left<d){
    const u=smooth(d-s.left,0,d),k=ease(d-s.left,0,d);
    g.save();
    if([1,2,5].includes(s.i)){
      // A deckled edge wipes straight to the next scene without blank interframes.
      const pigment=s.i===5?red:ivory;
      peel(g,u,pigment);g.fillStyle=pigment;g.fill();
      peel(g,u-.014*(1-u),pigment);g.clip();
    }else if(s.i===3 || s.i===6){
      const x=s.i===3?1402-80*k:1120+302*k, y=s.i===3?318+158*k:643-152*k;
      g.beginPath();g.arc(x,y,1800*k,0,tau);g.clip();
    }else if(s.i===4){
      // Enlarge the measuring loupe. Its inner sky opens onto the optical path.
      const x=1322-362*u,y=476+4*u;
      ring(g,x,y,336+910*u,'#d5a04a',16*(1-u));
      g.beginPath();g.arc(x,y,331+910*u,0,tau);g.clip();g.globalAlpha=smooth(u,0,.47);
    }else g.globalAlpha=u;
    const next=s.p.beats[s.i+1];
    shots[s.i+1](g,{...s,i:s.i+1,age:0,t:next.at/s.p.fps,beat:next,left:5});
    g.restore();
  }
  if(s.i!==1&&s.i!==2&&s.i!==8){
    for(const [x,y,r,b] of dust){
      const yy=(y+1020+s.t*(3+r*3))%1020-30;
      dot(g,x+sin(b+s.t*.56)*12,yy,r*.55,'#ffdbaf51');
    }
  }
  g.save();g.globalAlpha=.52;g.drawImage(grain,-(s.f%5)*21,-(s.f%7)*15);g.restore();
  g.restore();
}
