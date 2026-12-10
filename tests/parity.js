// Parity recorder (adapted from HOMEBOUND's): plays every area, menu and ending with seeded randomness and scripted
// input, and writes a trace of the game's state and a hash of the screen every few frames.
// Run it before a structural change and after, then compare the two files:
//   node tests/parity.js tests/out/before.json      (on the old code)
//   node tests/parity.js tests/out/after.json       (on the new code)
//   node tests/parity.js --compare tests/out/before.json tests/out/after.json
// Identical traces mean the game plays and looks exactly the same, frame for frame.
const path=require('path'), fs=require('fs');
const GAME='file://'+path.resolve(__dirname,'..','index.html');

if(process.argv[2]==='--compare'){
  const A=JSON.parse(fs.readFileSync(process.argv[3],'utf8')), B=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
  let bad=0;
  for(const k of Object.keys(A)){
    const a=A[k], b=B[k];
    if(!b){ console.log('MISSING', k); bad++; continue; }
    const n=Math.max(a.length,b.length); let first=-1;
    for(let i=0;i<n;i++) if(JSON.stringify(a[i])!==JSON.stringify(b[i])){ first=i; break; }
    if(first<0) console.log('same   ', k, `(${a.length} samples)`);
    else { bad++; console.log('DIFFERS', k, 'at sample', first); console.log('   before', JSON.stringify(a[first])); console.log('   after ', JSON.stringify(b[first])); }
  }
  console.log(bad?`${bad} scenario(s) differ`:'ALL SCENARIOS IDENTICAL'); process.exit(bad?1:0);
}

const OUTFILE=process.argv[2]||path.join(__dirname,'out','parity.json');
fs.mkdirSync(path.dirname(OUTFILE),{recursive:true});
const {chromium}=require('playwright');

// each scenario: a setup run in the page, how many frames to play, and how to steer him.
// Add scenarios as areas and mechanics arrive; keep the old ones so earlier work stays covered.
const S={};
const AREAS=2;
for(let n=0;n<AREAS;n++) S['area'+n]={setup:`beginLevel(${n})`, frames:1800, input:'random'};
for(let n=0;n<AREAS;n++) S['walk'+n]={setup:`beginLevel(${n})`, frames:1500, input:'right'};
for(let n=0;n<AREAS;n++) S['win'+n]={setup:`beginLevel(${n}); for(let i=0;i<30;i++) update(); P.x=LEVEL.exit.x-5; P.y=LEVEL.exit.y-P.h-1; P.vy=0;`, frames:400, input:'none'};
for(let n=0;n<AREAS;n++) S['fall'+n]={setup:`beginLevel(${n}); for(let i=0;i<30;i++) update(); P.y=Math.max(0,P.y-200); P.apexY=P.y;`, frames:400, input:'random'};
S.water={setup:"beginLevel(1); for(let i=0;i<20;i++) update(); P.x=760; P.y=290;", frames:600, input:'random'};
S.crawl={setup:'beginLevel(0); for(let i=0;i<20;i++) update(); P.x=760; P.y=340-P.h;', frames:300, input:'crawl'};
S.hide={setup:'beginLevel(0); for(let i=0;i<20;i++) update(); P.x=1114; P.y=360-P.h;', frames:400, input:'down'};
S.glide={setup:'beginLevel(0); for(let i=0;i<20;i++) update(); P.x=1588; P.y=198-P.h; P.leaveB=198;', frames:300, input:'right'};
S.mural={setup:'beginLevel(0); for(let i=0;i<20;i++) update(); P.x=1900; P.y=300-P.h;', frames:600, input:'right', every:20};
S.air3={setup:'beginLevel(LEVELS.findIndex(l=>l.L===SH4)); for(let t=0;t<700&&LEVEL.open;t++) update();', frames:2400, input:'random'};   // level 4's air (the kit's since the Reef): breathing, the chirp, blacking out
S.air3b={setup:'beginLevel(LEVELS.findIndex(l=>l.L===SH4)); for(let t=0;t<700&&LEVEL.open;t++) update();', frames:2000, input:'right'};
S.title={setup:'mode="title"; titleT=0', frames:200, input:'none'};
S.pass={setup:'openPass(); passSlots=[1,17,8,13,4]', frames:120, input:'none'};
S.pause={setup:'beginLevel(0); for(let i=0;i<20;i++) update(); openPause()', frames:60, input:'none'};
S.replay={setup:'beginLevel(0); for(let i=0;i<30;i++) update(); gameover=true; win=false; overAt=frame;', frames:200, input:'none', after:'reset();'};

(async()=>{
  const b=await chromium.launch();
  const ctxB=await b.newContext({viewport:{width:960,height:600}});
  await ctxB.addInitScript(()=>{
    // nothing runs on its own: no animation frames, and randomness that can be replayed
    window.requestAnimationFrame=()=>0;
    let s=1; window.__seed=n=>{ s=n>>>0||1; };
    Math.random=()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  });
  const out={};
  for(const [name,sc] of Object.entries(S)){
    const p=await ctxB.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e.message)));
    await p.goto(GAME+'?nolog'); await p.waitForTimeout(300);
    const trace=await p.evaluate((sc)=>{
      localStorage.clear(); __seed(12345);
      for(const k in K) K[k]=false;
      let is=777; const irnd=()=>(is=(is*16807)%2147483647)/2147483647;
      const held={};
      eval(sc.setup);
      const r=v=>typeof v==='number'?Math.round(v*1000)/1000:v;
      const hash=()=>{ const d=new Uint32Array(document.getElementById('c').getContext('2d').getImageData(0,0,960,600).data.buffer); let h=2166136261; for(let i=0;i<d.length;i+=3) h=Math.imul(h^d[i],16777619); return (h>>>0).toString(16); };
      const every=sc.every||10, T=[];
      for(let t=0;t<sc.frames;t++){
        if(sc.input==='random'){
          if(t%18===0){ for(const k of ['ArrowLeft','ArrowRight','Space','ArrowDown']) held[k]=false;
            const v=irnd(); if(v<0.45) held.ArrowRight=true; else if(v<0.75) held.ArrowLeft=true;
            if(irnd()<0.35) held.Space=true; if(irnd()<0.12) held.ArrowDown=true; }
          for(const k in K) K[k]=false; Object.assign(K,held);
        } else if(sc.input==='crawl'){ for(const k in K) K[k]=false; K.ArrowRight=true; K.ArrowDown=true; }
        else if(sc.input==='down'){ for(const k in K) K[k]=false; K.ArrowDown=true; }
        else if(sc.input==='right'){ for(const k in K) K[k]=false; K.ArrowRight=true; if(t%40<6) K.Space=true; }
        update();
        if(t%every===0){
          ctx.setTransform(3,0,0,3,0,0); ctx.globalAlpha=1; ctx.setLineDash([]);
          let err=''; try{ draw(); }catch(e){ err=e.message; }
          T.push({t, mode, lv, f:frame, P:[r(P.x),r(P.y),r(P.vx),r(P.vy),P.grnd,P.dir,P.anim,P.inv,P.on,!!P.wet,P.crouch,P.h,!!P.chute], cam:[r(camX),r(camY)],
                  sc:score, go:gameover, win, got:(orbs||[]).filter(o=>o.got).length, toast:toastT>0?toast:'', h:hash(), err});
        }
      }
      if(sc.after){ eval(sc.after); T.push({after:true, P:[r(P.x),r(P.y)], go:gameover}); }
      return T;
    },sc);
    if(errs.length) trace.push({pageerrors:errs.slice(0,3)});
    out[name]=trace; console.log(name, trace.length, errs.length?'ERRORS '+errs[0]:'');
    await p.close();
  }
  fs.writeFileSync(OUTFILE, JSON.stringify(out));
  console.log('wrote', OUTFILE); await b.close();
})();
