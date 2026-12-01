/* Crunch Claw - synthesized WebAudio. No audio files. */
'use strict';
const SFX = (function(){
  let ctx=null, master=null, sfxG=null, musG=null, muted=false, musicOn=true, musTimer=null, step=0, musicRunning=false, lastNoise=null;
  const S = {};
  function init(){
    if(ctx) { if(ctx.state==='suspended') ctx.resume(); return; }
    const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
    try{
      ctx=new AC(); master=ctx.createGain(); master.gain.value=muted?0:0.8; master.connect(ctx.destination);
      sfxG=ctx.createGain(); sfxG.gain.value=0.9; sfxG.connect(master);
      musG=ctx.createGain(); musG.gain.value=0.16; musG.connect(master);
      const len=ctx.sampleRate*0.5, b=ctx.createBuffer(1,len,ctx.sampleRate), d=b.getChannelData(0);
      for(let i=0;i<len;i++) d[i]=Math.random()*2-1; lastNoise=b;
    }catch(e){ ctx=null; }
  }
  function tone(f,dur,type,vol,opt){
    if(!ctx||muted) return; opt=opt||{};
    const t=ctx.currentTime+(opt.delay||0), o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type||'square'; o.frequency.setValueAtTime(f,t);
    if(opt.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,opt.slide),t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.2,t+0.008);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(opt.dest||sfxG); o.start(t); o.stop(t+dur+0.03);
  }
  function noise(dur,vol,fq,opt){
    if(!ctx||muted||!lastNoise) return; opt=opt||{};
    const t=ctx.currentTime+(opt.delay||0), s=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain();
    s.buffer=lastNoise; f.type=opt.type||'lowpass'; f.frequency.setValueAtTime(fq||1200,t);
    if(opt.slide) f.frequency.exponentialRampToValueAtTime(opt.slide,t+dur);
    g.gain.setValueAtTime(vol||0.2,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f); f.connect(g); g.connect(sfxG); s.start(t); s.stop(t+dur+0.03);
  }
  S.init=init;
  S.tick=()=>tone(900,0.04,'square',0.06);
  S.click=()=>{tone(520,0.06,'square',0.12);tone(780,0.07,'square',0.1,{delay:0.045});};
  S.back=()=>tone(380,0.09,'square',0.1,{slide:260});
  S.motor=(k)=>tone(95+k*40,0.07,'sawtooth',0.035);
  S.dropStart=()=>{tone(300,0.35,'sawtooth',0.1,{slide:140});};
  S.close=()=>{noise(0.12,0.18,2500,{type:'bandpass'});tone(160,0.1,'square',0.12,{slide:90});};
  S.grab=()=>{tone(660,0.07,'square',0.14);tone(990,0.09,'square',0.12,{delay:0.06});};
  S.whiff=()=>{tone(330,0.25,'triangle',0.16,{slide:160});};
  S.slip=()=>{tone(520,0.3,'triangle',0.16,{slide:110});noise(0.1,0.1,3000,{type:'highpass',delay:0.05});};
  S.release=()=>{tone(240,0.08,'square',0.1);};
  S.chute=()=>{tone(700,0.25,'sine',0.14,{slide:200});};
  S.hit=(big)=>{noise(0.18,big?0.3:0.2,big?900:1500);tone(big?150:210,0.14,'square',big?0.2:0.14,{slide:70});};
  S.crit=()=>{tone(880,0.07,'square',0.16);tone(1320,0.07,'square',0.16,{delay:0.06});tone(1760,0.14,'square',0.14,{delay:0.12});};
  S.squash=()=>{noise(0.1,0.22,700);tone(300,0.12,'square',0.14,{slide:90});};
  S.shield=()=>{tone(520,0.12,'triangle',0.16);tone(780,0.16,'triangle',0.14,{delay:0.08});};
  S.heal=()=>{[523,659,784].forEach((f,i)=>tone(f,0.12,'sine',0.14,{delay:i*0.07}));};
  S.coin=()=>{tone(1318,0.06,'square',0.1);tone(1760,0.14,'square',0.1,{delay:0.05});};
  S.hurt=()=>{noise(0.3,0.32,500);tone(110,0.3,'sawtooth',0.2,{slide:45});};
  S.chain=(n)=>{const b=520*Math.pow(1.122,Math.min(n,8)*1.5);tone(b,0.09,'square',0.12);tone(b*1.5,0.12,'square',0.1,{delay:0.07});};
  S.hero=()=>{[392,494,587,784].forEach((f,i)=>tone(f,0.12,'square',0.14,{delay:i*0.06}));};
  S.boss=()=>{tone(110,0.6,'sawtooth',0.22,{slide:55});tone(165,0.6,'sawtooth',0.14,{slide:80,delay:0.1});noise(0.5,0.18,400,{delay:0.05});};
  S.floorClear=()=>{[523,659,784,1047].forEach((f,i)=>tone(f,0.2,'square',0.13,{delay:i*0.1}));};
  S.card=()=>{tone(600,0.08,'triangle',0.14);tone(900,0.14,'triangle',0.12,{delay:0.06});};
  S.fail=()=>{[392,330,262,196].forEach((f,i)=>tone(f,0.28,'sawtooth',0.14,{delay:i*0.16}));};
  S.win=()=>{[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,0.22,'square',0.12,{delay:i*0.09}));};
  S.reveal=(k)=>{tone(300+k*80,0.12,'square',0.12);};
  S.score=()=>{tone(1000+Math.random()*200,0.03,'square',0.05);};
  S.buy=()=>{tone(784,0.08,'square',0.12);tone(1047,0.08,'square',0.12,{delay:0.08});tone(1568,0.18,'square',0.1,{delay:0.16});};
  S.nope=()=>{tone(180,0.15,'square',0.14);tone(140,0.2,'square',0.14,{delay:0.12});};
  S.levelup=()=>{[392,523,659,784,1047].forEach((f,i)=>tone(f,0.16,'square',0.13,{delay:i*0.09}));};
  S.swoosh=()=>{noise(0.25,0.12,400,{type:'bandpass',slide:3000});};
  S.bass=()=>{tone(90,0.5,'sine',0.3,{slide:35});noise(0.4,0.2,300);};

  // gentle generative loop: bass + arpeggio, A minor-ish
  const BASS=[110,110,87.3,98], ARP=[[0,3,7,12],[0,3,7,10],[-4,0,3,7],[-2,2,5,9]];
  function musStep(){
    if(!ctx||muted||!musicOn||!musicRunning) return;
    const bar=Math.floor(step/8)%4, i=step%8, base=220;
    if(i%4===0) tone(BASS[bar],0.4,'triangle',0.5,{dest:musG});
    if(i%2===0){ const n=ARP[bar][(i/2)%4]; tone(base*Math.pow(2,n/12),0.16,'square',0.22,{dest:musG}); }
    else if(Math.random()<0.4){ const n=ARP[bar][Math.floor(Math.random()*4)]+12; tone(base*Math.pow(2,n/12),0.12,'square',0.08,{dest:musG}); }
    if(i===4) noise(0.05,0.08,6000,{type:'highpass'});
    step++;
  }
  S.musicStart=function(){ if(!ctx) return; musicRunning=true; if(!musTimer) musTimer=setInterval(musStep,190); };
  S.musicStop=function(){ musicRunning=false; };
  S.setMuted=function(m){ muted=m; if(master) master.gain.value=m?0:0.8; };
  S.isMuted=()=>muted;
  S.setMusic=function(on){ musicOn=on; };
  S.vibe=function(p){ if(S.hapticsOn!==false && navigator.vibrate){ try{navigator.vibrate(p);}catch(e){} } };
  S.hapticsOn=true;
  return S;
})();
