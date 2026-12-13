import {createCanvas} from '@napi-rs/canvas';
import {mkdirSync,writeFileSync,renameSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {pipeline} from 'node:stream/promises';
import {parseFilm,setupFonts,moment,checkpoints,label} from './kit.mjs';
import {score} from './score.mjs';
const [mode='proof',manifest='film.json',wanted]=process.argv.slice(2);
const file=resolve(manifest),parent=dirname(file),p=parseFilm(file),dir=join(parent,'out',p.id);
const mp4=join(dir,p.id+'.mp4');
const checker=fileURLToPath(new URL('./inspect.py',import.meta.url));
mkdirSync(dir,{recursive:true});
function verify(path){
  execFileSync('python3',[checker,'verify',path,'--plan',file,'--out',dir],{stdio:'inherit'});
}
if(mode==='verify'){verify(mp4);process.exit(0)}
if(!['proof','render','still'].includes(mode))throw Error('Use proof, render, verify or still [manifest.json] [frame].');
setupFonts();
const {draw}=await import(pathToFileURL(join(parent,p.scene)).href);
function paint(f){
  const frame=createCanvas(p.width,p.height),g=frame.getContext('2d');
  g.save();draw(g,moment(p,f));g.restore();return frame;
}
function sheet(name,list,columns,edge){
  const scale=edge/Math.max(p.width,p.height),w=Math.round(p.width*scale),h=Math.round(p.height*scale),gap=14;
  const rows=Math.ceil(list.length/columns),cell=h+33;
  const c=createCanvas((w+gap)*columns+gap,cell*rows+gap),ctx=c.getContext('2d');
  ctx.fillStyle='#252625';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality='high';
  for(const [i,f] of list.entries()){
    const x=gap+i%columns*(w+gap),y=gap+Math.floor(i/columns)*cell;
    ctx.drawImage(paint(f),x,y,w,h);
    label(ctx,'F'+String(f).padStart(4,'0')+'    '+(f/p.fps).toFixed(2)+' s',x,y+h+18,13,'#e7e6dc',{face:'Mono',tracking:0});
  }
  writeFileSync(join(dir,name+'.jpg'),c.toBuffer('image/jpeg',93));
}
if(mode==='proof'){
  const proofs=p.beats.map(b=>b.proof);
  const list=[...new Set([...proofs,...p.beats.map((b,i)=>b.at+Math.floor(((p.beats[i+1]?.at??p.frames)-b.at)*.28))])].sort((a,b)=>a-b);
  sheet('proof',list,p.width>p.height?2:3,p.width>p.height?690:637);
  sheet('joins',checkpoints(p),p.width>p.height?4:5,365);
  writeFileSync(join(dir,'cues.json'),JSON.stringify(p.beats.map((b,i)=>({...b,startSeconds:b.at/p.fps,endSeconds:(p.beats[i+1]?.at??p.frames)/p.fps})),null,2)+'\n');
  console.log('Proofs, joins and cues in '+dir);
}else if(mode==='still'){
  const f=Number(wanted);writeFileSync(join(dir,'frame-'+f+'.png'),paint(f).toBuffer('image/png'));
}else{
  const temp=mkdtempSync(join(dir,'.render-')),tmp=join(temp,p.id+'.mp4');
  try{
    const args=['-nostdin','-nostats','-loglevel','error','-xerror','-f','rawvideo','-pixel_format','rgba','-video_size',p.width+'x'+p.height,'-framerate',String(p.fps),'-i','pipe:0'];
    if(p.sound==='score'){
      const track=join(temp,'score.pcm');score(p,track);
      args.push('-f','s16le','-ar','48000','-ac','2','-i',track);
    }
    if(p.sound==='file'){
      const media=resolve(parent,p.audio);
      if(!existsSync(media))throw Error('Missing audio input');
      const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',media]));
      const tr=info.streams.find(x=>x.codec_type==='audio');
      const duration=Number(tr?.duration??info.format.duration);
      if(!tr||!Number.isFinite(duration)||Math.abs(duration-p.frames/p.fps)>.5/p.fps+.001)throw Error('Mix and picture lengths differ. Retiming requires an editorial decision.');
      args.push('-i',media);
    }
    args.push('-map','0:v:0');
    if(p.sound!=='silent')args.push('-map','1:a:0','-c:a','aac','-b:a','224k','-ar','48000','-ac','2');
    args.push('-map_metadata','-1','-map_chapters','-1','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',tmp);
    const ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});
    const done=once(ff,'close');
    const frames=async function*(){
      for(let f=0;f<p.frames;f++){
        yield paint(f).data();
      }
    };
    const start=Date.now();
    const [,[code]]=await Promise.all([pipeline(frames(),ff.stdin),done]);
    if(code!==0)throw Error('Encoder exited '+code);
    console.log('Encoded '+p.frames+' frames in '+((Date.now()-start)/1000).toFixed(2)+'s');
    verify(tmp);renameSync(tmp,mp4);
    console.log('Saved '+mp4);
  }finally{rmSync(temp,{force:true,recursive:true})}
}
