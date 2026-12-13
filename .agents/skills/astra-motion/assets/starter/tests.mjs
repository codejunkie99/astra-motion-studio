import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {createHash} from 'node:crypto';
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';
import {validate,parseFilm,moment,checkpoints,setupFonts} from './kit.mjs';
import {score} from './score.mjs';
import {draw as orbit} from './orbit.mjs';
import {draw as print} from './press.mjs';

const main=parseFilm('film.json'),side=parseFilm('study.json');
const hash=b=>createHash('sha256').update(b).digest('hex');
setupFonts();
test('frame ranges, handles and endpoint',()=>{
  const f=main.beats[1].at;
  assert.equal(moment(main,f-1).i,0);
  assert.equal(moment(main,f).i,1);
  assert.equal(moment(main,f).u,0);
  assert.throws(()=>moment(main,main.frames));
  const points=checkpoints(main);
  for(const n of [0,f-1,f,f+1,main.frames-1])assert(points.includes(n));
});
test('reject broken timelines and output names',()=>{
  for(const change of [{fps:0},{width:319},{id:'../../x'},{scene:'/tmp/code.mjs'},{beats:[]},
    {beats:[{...main.beats[0],proof:main.frames}]},{beats:[main.beats[0],main.beats[0]]}]){
    assert.throws(()=>validate({...main,...change}));
  }
});
for(const [p,draw] of [[main,orbit],[side,print]]){
  test(p.id+' is seekable, deterministic and changes over time',()=>{
    function frame(f){
      const c=createCanvas(p.width/3,p.height/3),g=c.getContext('2d');g.scale(1/3,1/3);
      draw(g,moment(p,f));return hash(c.data());
    }
    const a=frame(p.beats[1].proof),b=frame(0);
    assert.notEqual(a,b);
    assert.equal(a,frame(p.beats[1].proof));
  });
}
function scratch(fn){
  const d=mkdtempSync(join(tmpdir(),'motion-test-'));
  try{fn(d)}finally{rmSync(d,{recursive:true,force:true})}
}
test('sample-accurate stereo length, repeatability, active signal and tail',()=>scratch(d=>{
  const path=join(d,'short.pcm'),p={...main,frames:60,beats:main.beats.slice(0,1)};
  score(p,path);const a=readFileSync(path);score(p,path);
  assert.equal(a.length,2*48000*4);assert.equal(hash(a),hash(readFileSync(path)));
  assert(a.some(v=>v));assert.equal(a.readInt16LE(a.length-2),0);
}));
test('reject a long external track before encoding',()=>scratch(d=>{
  const wav=join(d,'tone.wav');
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=duration=1',wav]);
  // Keep the manifest next to the real scene module.
  const file=join(d,'brief.json');
  writeFileSync(file,JSON.stringify({...main,audio:wav,sound:'file',scene:'demo.mjs'}));
  writeFileSync(join(d,'demo.mjs'),'export function draw(){}');
  const result=spawnSync(process.execPath,['render.mjs','render',file],{encoding:'utf8'});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/Mix and picture lengths differ/);
}));
test('reject an actual static export even when dimensions and codec match',()=>scratch(d=>{
  const still=join(d,'still.mp4'),plan=join(d,'brief.json');
  writeFileSync(plan,JSON.stringify({...main,width:160,height:90,frames:30,sound:'silent',beats:[{...main.beats[0],proof:8}]}));
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=black:size=160x90:rate=30:duration=1','-c:v','libx264','-movflags','+faststart',still]);
  const result=spawnSync('python3',['inspect.py','verify',still,'--out',d,'--plan',plan],{encoding:'utf8'});
  assert.notEqual(result.status,0);assert.match(result.stderr,/picture_changes/);
}));
