/* Crunch Claw - the claw-machine dungeon run. Canvas, physics, battle. */
'use strict';
const Run = (function(){
  const R = {}, TAU = Math.PI*2, RS = 1.2;
  let cv, c, vw=360, vh=640, S=1, ox=0, oy=0, dpr=1, W=360, H=640, L={}, sT=0, sB=0;
  let st=null, raf=0, lastTs=0, running=false, paused=false, machineCache=null, spriteCache={};
  const hooks = R.hooks = {};
  R.speed = 1;                       // test hook only
  const keys = {};
  const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
  function mkrng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  R.mkrng = mkrng;

  /* ---------------- layout ---------------- */
  function layout(){
    vw = window.innerWidth; vh = window.innerHeight; dpr = Math.min(window.devicePixelRatio||1, 2.5);
    W = 360; H = clamp(vh/vw*360, 600, 880); S = Math.min(vw/W, vh/H); ox = (vw-W*S)/2; oy = (vh-H*S)/2;
    const probe = document.getElementById('safe');
    const pt = probe ? parseFloat(getComputedStyle(probe).paddingTop)||0 : 0, pb = probe ? parseFloat(getComputedStyle(probe).paddingBottom)||0 : 0;
    sT = pt/S; sB = pb/S;
    cv.width = Math.round(vw*dpr); cv.height = Math.round(vh*dpr); cv.style.width = vw+'px'; cv.style.height = vh+'px';
    const topBar = 40, bottomBar = 56;
    const avail = H - sT - sB - topBar - bottomBar;
    const pitH = clamp(avail*0.42, 250, 340), railArea = 62;
    const stageH = avail - railArea - pitH;
    L.sT=sT; L.topBar=topBar; L.stageT = sT+topBar; L.stageH = stageH;
    L.mTop = L.stageT + stageH; L.railY = L.mTop + 30; L.pitT = L.railY + 32; L.pitB = L.pitT + pitH;
    L.mx = 6; L.mw = W-12; L.px0 = 70; L.px1 = W-14; L.cx0 = 38; L.floorY = L.pitB-6;
    L.barT = L.pitB + 14; L.barH = H - sB - L.barT;
    machineCache = null; spriteCache = {};
  }
  function toV(e){ return { x:(e.clientX-ox)/S, y:(e.clientY-oy)/S }; }
  R.attach = function(canvas){
    cv = canvas; c = cv.getContext('2d'); layout();
    window.addEventListener('resize', ()=>{ layout(); });
    cv.addEventListener('pointerdown', pdown); cv.addEventListener('pointermove', pmove);
    cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup);
    window.addEventListener('keydown', e=>{ if(!st||paused) return; if(e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter'){ e.preventDefault(); if(!keys.drop){ keys.drop=true; tryDrop(); } } if(e.code==='ArrowLeft'||e.code==='KeyA') keys.l=true; if(e.code==='ArrowRight'||e.code==='KeyD') keys.r=true; if(e.code==='KeyP'||e.code==='Escape') R.pauseRequest(); });
    window.addEventListener('keyup', e=>{ if(e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter') keys.drop=false; if(e.code==='ArrowLeft'||e.code==='KeyA') keys.l=false; if(e.code==='ArrowRight'||e.code==='KeyD') keys.r=false; });
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden && st && !paused) R.pauseRequest(); });
  };
  R.relayout = layout;

  /* ---------------- input ---------------- */
  let ptr=null;
  function pdown(e){
    if(!st||paused) return; SFX.init(); const p=toV(e);
    if(p.y < L.stageT && p.x > W-56){ R.pauseRequest(); return; }
    if(p.y < L.stageT) return;
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    ptr = { id:e.pointerId, lx:p.x, startX:p.x, startY:p.y, t:performance.now(), aim: st.claw.state==='idle' && st.phase==='play' };
    if(!ptr.aim) st.ff = true;
  }
  function pmove(e){
    if(!ptr||e.pointerId!==ptr.id||!st) return; const p=toV(e);
    if(ptr.aim && st.claw.state==='idle'){ const dx=p.x-ptr.lx; moveClaw(dx*1.2); }
    ptr.lx=p.x;
  }
  function pup(e){
    if(!ptr||e.pointerId!==ptr.id) return; const wasAim=ptr.aim; ptr=null; if(st) st.ff=false;
    if(wasAim && st && st.claw.state==='idle' && st.phase==='play' && !paused) tryDrop();
  }
  function moveClaw(dx){ const cl=st.claw; const nx=clamp(cl.x+dx, L.px0+14, L.px1-14); if(Math.abs(nx-cl.x)>0.4 && st.t-cl.lastMotor>0.07){ cl.lastMotor=st.t; SFX.motor((nx-L.px0)/(L.px1-L.px0)); } cl.x=nx; }
  R.pauseRequest = function(){ if(!st||paused||st.phase==='end') return; paused=true; if(hooks.pause) hooks.pause(); };
  R.resume = function(){ paused=false; lastTs=0; ptr=null; };
  R.isPaused = ()=>paused;

  /* ---------------- start / stop ---------------- */
  R.start = function(cfg){
    const snap = cfg.resume;
    const sq = cfg.squad.map(s=>({ id:s.id, lvl:s.lvl, def:STAFFI[s.id] }));
    const T = cfg.tech||{}, tl=(k)=>T[k]||0;
    const founderLvl = (sq.find(s=>s.id==='founder')||{}).lvl||0;
    st = {
      cfg, sq, tl, rnd: mkrng(cfg.seed|0), t:0, floor:0, phase:'intro', phaseT:0,
      perks: snap? snap.perks.slice() : [], revived: snap? snap.revived : false,
      maxMorale: 0, morale: 0, shield:0, drops:0, dropsMax:0, enemy:null, items:[], spawnQ:[],
      claw:{ x:L.cx0+60, tipY:0, open:1, state:'idle', t:0, carry:[], lastMotor:0 }, chain:{tag:null,n:0}, lastTags:[],
      buffs:{ pitch:0, enemyDmg:1, hype:false, firstDrop:true }, deployed:{},
      stats: snap? JSON.parse(JSON.stringify(snap.stats)) : { floorsCleared:0, bosses:[], feats:0, tags:{}, bugs:0, monet:0, review:0, cash:0, affinity:0, hurt:0, grabs:0, whiffs:0, maxChain:0, failed:0, heroUses:0, fullStack:0 },
      pops:[], parts:[], projs:[], chuteAnim:[], ticker:null, banner:null, shake:0, flash:0, q:[], ff:false, over:false, firstRun:!!cfg.firstRun,
      hintStep: cfg.firstRun?0:9, aimLabel:null, hitstop:0, dropsUsed:0, struct:buildStructure(cfg.seed|0), qIns:0, stuck:0, resumeMid:(snap&&snap.mid)||null, nextFork:(snap&&(snap.mid?snap.mid.fork:snap.fork))||null, fork:null, sig:'', recoveries:0, nextDrops:0, bonus: snap&&snap.bonus? Object.assign({drops:0,shield:0,grip:0},snap.bonus) : {drops:0,shield:0,grip:0}
    };
    const base = 24 + 4*tl('morale') + 2*founderLvl - (st.perks.includes('overtime')?3:0);
    st.maxMorale = snap? snap.maxMorale : base; st.morale = snap? snap.morale : base;
    beginFloor(snap? snap.floor : 0);
    paused=false; running=true; lastTs=0; SFX.musicStart();
    cancelAnimationFrame(raf); raf=requestAnimationFrame(loop);
  };
  R.stop = function(){ running=false; cancelAnimationFrame(raf); st=null; paused=false; ptr=null; SFX.musicStop(); };
  R.active = ()=>!!st;
  R.state = ()=>st;
  R.abandon = function(){ if(st && st.phase!=='end') endRun(true,'abandon'); };

  /* ---------------- derived stats ---------------- */
  const has = id=>st.perks.includes(id);
  const jam = id=>st.cfg.jam===id;
  function gripPower(){ return 1 + st.bonus.grip - (modId()==='heat'?0.15:0) + 0.12*st.tl('grip') + (has('gloves')?0.25:0) - (jam('slick')?0.3:0); }
  function capacity(){ return 1 + st.tl('cap') + (has('bigclaw')?1:0); }
  function grabR(){ return 26 + (has('magnet')?9:0); }
  function dropsBase(){ return 7 + st.bonus.drops + st.tl('drops') + (has('overtime')?2:0) + (has('crunchmode')?3:0) + (has('junkloan')?2:0) + modDrops() + (st.fork==='risky'?-2:0) + (st.floor<=1?1:0) + ((st.cfg.firstRun&&st.floor<=1)?1:0) - (jam('budget')?2:0); }
  function modId(){ return st.mod?st.mod.id:null; }
  function modDrops(){ return modId()==='crunchweek'?-1:modId()==='heat'?1:0; }
  function staffOf(id){ return st.sq.find(s=>s.id===id); }
  function tagBonus(tag){
    let b=0; st.sq.forEach(s=>{ if(s.def.tag===tag) b += staffTagBonus(s.lvl); });
    if(has('crosstrain')) b*=1.5;
    if(st.cfg.genreTags&&st.cfg.genreTags.includes(tag)) b+= st.cfg.compat===2?0.25:st.cfg.compat===0?0:0.15;
    if(has('focus_'+tag)) b += 0.5;
    return b;
  }

  /* ---------------- floors ---------------- */
  function buildStructure(seed){
    const r=mkrng((seed^0x5bd1e995)|0), tm=STRUCTS[Math.floor(r()*STRUCTS.length)], out=[];
    for(const ch of tm){
      if(ch==='n') out.push({k:'n',mod:(out.length>0&&r()<0.55)?MOD_IDS[Math.floor(r()*MOD_IDS.length)]:null});
      else if(ch==='e') out.push({k:'e',ev:EVENTS[Math.floor(r()*EVENTS.length)].id});
      else if(ch==='m') out.push({k:'b',id:MINIBOSS[Math.floor(r()*MINIBOSS.length)]});
      else if(ch==='M') out.push({k:'b',id:MIDBOSS[Math.floor(r()*MIDBOSS.length)]});
      else out.push({k:'b',id:r()<0.7?'publisher':'investor'});
    }
    return out;
  }
  R.buildStructure = buildStructure;
  function noEnemy(){ return { def:{name:'Between sprints',desc:'',boss:false}, id:'none', kind:'none', boss:false, hp:0, maxHp:1, dmg:0, tempo:99, count:99, frozen:0, armor:0, demand:null, lunge:0, flash:0, dead:0, look:0, intro:'' }; }
  function beginFloor(i){
    const E=st.struct[i];
    if(E.k==='e') runEvent(i,E.ev); else startFloor(i);
  }
  function runEvent(i,evId){
    const ev=EVENTS.find(x=>x.id===evId); st.floor=i; st.enemy=noEnemy();
    st.items.length=0; st.spawnQ.length=0; st.q.length=0; st.projs.length=0; st.chuteAnim.length=0; st.parts.length=0; st.pops.length=0; st.banner=null; st.ticker=null;
    st.claw.state='idle'; st.claw.carry=[]; st.phase='event'; st.phaseT=0; st.shield=0;
    const done=(oi)=>{ if(!st||st.phase!=='event') return; applyEvent(ev.opts[oi].fx); st.stats.floorsCleared++; st.stats.events=(st.stats.events||0)+1; checkpoint(i+1); beginFloor(i+1); };
    if(hooks.pickEvent) hooks.pickEvent(ev, done); else done(0);
  }
  function applyEvent(fx){
    const m=(n)=>{ st.maxMorale+=n; st.morale+=Math.max(0,n); if(st.maxMorale<8) st.maxMorale=8; st.morale=Math.min(st.morale,st.maxMorale); };
    const hurtM=(n)=>{ st.morale=Math.max(1,st.morale-n); };
    const heal=(n)=>{ st.morale=Math.min(st.maxMorale,st.morale+n); };
    const pool=(minR)=>PERKS.filter(p=>!st.perks.includes(p.id)&&p.rar>=minR);
    const givePerk=(minR)=>{ const po=pool(minR); if(po.length){ const p=po[Math.floor(st.rnd()*po.length)]; st.perks.push(p.id); applyPerkNow(p.id); st.eventNote='Perk gained: '+p.name; } };
    switch(fx){
      case 'heal10': heal(10); break; case 'shield6': st.bonus.shield+=6; break; case 'max3': m(3); break;
      case 'perk': givePerk(1); break; case 'drop1m4': st.bonus.drops+=1; hurtM(4); break; case 'heal6max2': m(2); heal(6); break;
      case 'cash400': st.stats.cash+=400; m(-3); break; case 'perkrare': givePerk(2); break; case 'heal8shield4': heal(8); st.bonus.shield+=4; break;
      case 'heal5drop1': heal(5); st.bonus.drops+=1; break; case 'grip': st.bonus.grip+=0.12; m(-2); break; case 'cash250': st.stats.cash+=250; heal(3); break;
      case 'heal12': heal(12); break; case 'max3heal3': m(3); heal(3); break; case 'drop1': st.bonus.drops+=1; break;
    }
  }
  function enemyFor(floor,force){
    const E=st.struct[floor]; let id=force||E.id; if(!id){ const pool=POOLS[floor]; id=pool[Math.floor(st.rnd()*pool.length)]; }
    const d=ENEMIES[id], lvl=st.cfg.level||1;
    let hp = d.hp*(1+0.05*(lvl-1))*(1+0.04*Math.max(0,floor-1)); if(jam('deadline')) hp*=0.75; if(st.mod&&st.mod.id==='crunchweek'&&!d.boss) hp*=0.85; if(has('union')&&d.boss) hp*=0.9; if(st.fork==='elite') hp*=1.5; if(st.cfg.firstRun&&floor<=1) hp*=0.8; if(st.cfg.compat===0&&!d.boss) hp*=1.08;
    hp = Math.round(hp);
    return { def:d, id, kind:d.kind, boss:!!d.boss, hp, maxHp:hp, dmg:d.dmg + floor*0.6, tempo:Math.max(1,d.tempo - (has('crunchmode')?1:0) - (jam('deadline')?1:0)),
      count:0, frozen:0, armor:d.armor||0, demand:null, lunge:0, flash:0, dead:0, look:0, intro:d.intro };
  }
  function startFloor(i){
    st.floor=i; const MM=st.struct[i].mod; st.mod=MM?MODS[MM]:null; const mid=st.resumeMid; st.resumeMid=null; st.fork=st.nextFork||null; st.nextFork=null; const e = st.enemy = enemyFor(i, mid&&mid.eid); e.count = e.tempo; if(modId()==='quiet') e.frozen=1;
    st.shield = 0; st.dropsUsed=0; st.chain={tag:null,n:0}; st.lastTags=[]; st.buffs={ pitch:0, enemyDmg:1, hype:false, firstDrop:true };
    st.deployed={}; st.items.length=0; st.spawnQ.length=0; st.q.length=0; st.projs.length=0; st.chuteAnim.length=0;
    st.dropsMax = st.drops = Math.max(3, dropsBase() + st.nextDrops + (st.floor===FLOORS.length-1?1:0)); st.nextDrops=0; st.pits=0;
    const cl=st.claw; cl.state='idle'; cl.tipY=L.railY+30; cl.open=1; cl.carry=[]; cl.x=clamp(cl.x,L.px0+14,L.px1-14);
    spawnPit();
    if(has('pizza')){ st.morale=Math.min(st.maxMorale,st.morale+4); }
    if(has('dayone')){ st.morale=Math.min(st.maxMorale,st.morale+4); }
    st.shield += 4*st.tl('shield');
    if(has('standup')) st.shield += 12;
    st.shield += st.bonus.shield;
    st.phase='intro'; st.phaseT=0;
    st.banner = { t:0, dur:1.7, l1: e.boss? (st.floor===5?'FINAL BOSS: ':'BOSS: ')+e.def.name.toUpperCase() : 'FLOOR '+(i+1)+': '+FLOOR_NAMES[i].toUpperCase(), l2: (st.cfg.jam && i===0 && JAM_MODS.find(m=>m.id===st.cfg.jam)) ? ('JAM RULE - '+JAM_MODS.find(m=>m.id===st.cfg.jam).name+': '+JAM_MODS.find(m=>m.id===st.cfg.jam).desc) : e.boss? e.intro : (st.mod? e.def.name+' | '+st.mod.n+': '+st.mod.d : (i===0 && st.cfg.compat!==1 ? (st.cfg.compat===2?'GREAT FIT: a Fan Favorite joins every pit, fewer bugs, genre features +25%':'TERRIBLE FIT: more bugs, tougher enemies. Pick better next time.') : e.def.name+' - '+e.def.desc)), col: e.boss?'#ff6b6b':'#ffd24a' };
    if(st.fork) st.banner.l2=(st.fork==='elite'?'ELITE: +50% HP, rare loot, extra perk | ':'RISKY: -2 drops, +$600 on clear | ')+(st.banner.l2||'');
    if(e.boss){ SFX.boss(); st.shake=Math.max(st.shake,10); SFX.vibe([30,40,60]); } else SFX.swoosh();
    if(e.kind==='publisher') setDemand();
    if(mid) applyMid(mid); else snapMid('start');
  }
  function weightedFeature(floor){
    const cfg=st.cfg, G=GENRES.find(g=>g.id===cfg.genre), compat=cfg.compat;
    const pool=[]; let tot=0;
    FEATURES.forEach(f=>{
      if(f.unlock && !st.tl(f.unlock)) return;
      if(jam('open') && f.tag==='MONEY') return;
      let w = f.rar===1?6:f.rar===2?3:0.8+0.35*floor+(st.tl('proc')?0.6:0)+(compat===2?0.8:0);
      if(f.rar===2) w += st.tl('proc')*0.8;
      if(G.tags.includes(f.tag)) w*=2.1;
      pool.push([f,w]); tot+=w;
    });
    let r=st.rnd()*tot; for(const [f,w] of pool){ r-=w; if(r<=0) return f; } return pool[0][0];
  }
  function spawnPit(){
    st.cfg.genreTags=(GENRES.find(g=>g.id===st.cfg.genre)||{tags:[]}).tags;
    const cfg=st.cfg, floor=st.floor, total = 26 + (has('creep')?4:0) + st.tl('proc')*3;
    let bugs = 2 + floor*0.8 + (st.enemy.def.spawnBugs||0);
    bugs *= (cfg.compat===0?1.45: cfg.compat===2?0.75:1); if(jam('bugs')) bugs*=2; if(st.tl('qa')) bugs*=1-0.25*st.tl('qa'); if(has('dayone')) bugs*=0.3;
    bugs = Math.round(bugs);
    const list=[];
    st.sq.forEach(s=>{ list.push({k:'h',id:s.id}); if(jam('heroes')) list.push({k:'h',id:s.id}); });
    for(let i=0;i<bugs;i++){ const r=st.rnd(); list.push({k:'b',id: r<.4?'gnat':r<.75?'beetle':r<.9?'leak':'heisen'}); }
    if(modId()==='bugseason') bugs+=4;
    if(has('junkloan')) bugs+=4;
    if(has('creep')){ for(let c=0;c<2;c++){ const rr=FEATURES.filter(f=>f.rar>=2&&(!f.unlock||st.tl(f.unlock))&&!(jam('open')&&f.tag==='MONEY')); list.push({k:'f',id:rr[Math.floor(st.rnd()*rr.length)].id}); } }
    if(modId()==='coffee'){ for(let c=0;c<3;c++) list.push({k:'f',id:'coffee'}); }
    if(modId()==='crunchweek'||(cfg.compat===2)){ const rr=FEATURES.filter(f=>f.rar>=2&&(!f.unlock||st.tl(f.unlock))&&!(jam('open')&&f.tag==='MONEY')&&(modId()==='crunchweek'||cfg.genreTags.includes(f.tag))); const n=(modId()==='crunchweek'?2:0)+(cfg.compat===2?1:0); for(let c=0;c<n;c++) list.push({k:'f',id:rr[Math.floor(st.rnd()*rr.length)].id}); }
    if(st.fork==='elite'){ const rr=FEATURES.filter(f=>f.rar>=2&&(!f.unlock||st.tl(f.unlock))&&!(jam('open')&&f.tag==='MONEY')); for(let c=0;c<3;c++) list.push({k:'f',id:rr[Math.floor(st.rnd()*rr.length)].id}); }
    if(modId()==='glut'){ const mm=FEATURES.filter(f=>f.tag==='MONEY'&&(!f.unlock||st.tl(f.unlock))); for(let c=0;c<4;c++) list.push({k:'f',id:mm[Math.floor(st.rnd()*mm.length)].id}); }
    if(has('roster')&&st.sq.length){ list.push({k:'h',id:st.sq[Math.floor(st.rnd()*st.sq.length)].id}); }
    while(list.length<total) list.push({k:'f',id:weightedFeature(floor).id});
    // shuffle
    for(let i=list.length-1;i>0;i--){ const j=Math.floor(st.rnd()*(i+1)); [list[i],list[j]]=[list[j],list[i]]; }
    list.forEach((o,i)=>st.spawnQ.push({ t:0.25+i*0.04, o }));
  }
  function makeBody(o,x,y){
    const b={ k:o.k, id:o.id, x:x, y:y, vx:(st.rnd()-.5)*60, vy:0, rot:Math.random()*6, vr:0, held:false, age:0, sq:0 };
    if(o.k==='f'){ const f=FEAT[o.id]; b.def=f; b.r=f.r*RS; b.w=f.w; }
    else if(o.k==='b'){ const g=BUGS[o.id]; b.def=g; b.r=g.r*RS; b.w=g.w; }
    else { const s=staffOf(o.id); b.def=s.def; b.lvl=s.lvl; b.r=23; b.w=1.15; }
    b.m = b.r*b.r; return b;
  }
  function spawnBody(o,x){
    const b=makeBody(o, x==null? L.px0+20+st.rnd()*(L.px1-L.px0-40) : x, L.pitT-16);
    st.items.push(b); return b;
  }
  function pitCount(k){ let n=0; for(const b of st.items) if(!b.held && (!k||b.k===k)) n++; return n; }
  function spawnFeatureDef(fid,x){ return spawnBody({k:'f',id:fid},x); }
  function topUp(){
    let n = 2; if(st.items.length>30) n=0; else if(st.items.length>26) n=1;
    for(let i=0;i<n;i++) spawnBody({k:'f',id:weightedFeature(st.floor).id});
    if(pitCount('f')<6){ for(let i=0;i<3;i++) spawnBody({k:'f',id:weightedFeature(st.floor).id}); }
  }

  /* ---------------- physics ---------------- */
  function physics(dt){
    const items=st.items, G=1000, steps=2, h=dt/steps;
    for(let s=0;s<steps;s++){
      for(const b of items){
        if(b.held) continue; b.vy+=G*h; b.x+=b.vx*h; b.y+=b.vy*h;
        if(b.x-b.r<L.px0){ b.x=L.px0+b.r; b.vx=Math.abs(b.vx)*.3; }
        if(b.x+b.r>L.px1){ b.x=L.px1-b.r; b.vx=-Math.abs(b.vx)*.3; }
        if(b.y+b.r>L.floorY){ b.y=L.floorY-b.r; if(b.vy>120) b.vy=-b.vy*.25; else b.vy=0; b.vx*=.9; }
        b.vr = b.vx/b.r*.6; b.rot += b.vr*h;
      }
      for(let i=0;i<items.length;i++){ const a=items[i]; if(a.held) continue;
        for(let j=i+1;j<items.length;j++){ const b=items[j]; if(b.held) continue;
          const dx=b.x-a.x, dy=b.y-a.y, mn=a.r+b.r-1; if(dx>mn||dx<-mn||dy>mn||dy<-mn) continue;
          const d2=dx*dx+dy*dy; if(d2>=mn*mn||d2<1e-6) continue;
          const d=Math.sqrt(d2), nx=dx/d, ny=dy/d, pen=mn-d, ma=a.m, mb=b.m, tm=ma+mb;
          a.x-=nx*pen*(mb/tm); a.y-=ny*pen*(mb/tm); b.x+=nx*pen*(ma/tm); b.y+=ny*pen*(ma/tm);
          const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
          if(vn<0){ const j2=-(1.18)*vn/(1/ma+1/mb); a.vx-=j2*nx/ma; a.vy-=j2*ny/ma; b.vx+=j2*nx/mb; b.vy+=j2*ny/mb; }
          const damp=.985; a.vx*=damp; b.vx*=damp;
        }
      }
      for(const b of items){ if(b.held) continue; if(Math.abs(b.vx)<7 && Math.abs(b.vy)<14 && b.age>.4){ b.vx*=.6; if(b.vy>0) b.vy*=.6; } }
    }
    for(const b of items){ if(b.def && b.def.grows && !b.held) {} }
  }

  /* ---------------- claw ---------------- */
  const IDLE_TIP = ()=>L.railY+30;
  function tryDrop(){
    const cl=st.claw; if(!st||cl.state!=='idle'||st.phase!=='play'||st.drops<=0) return;
    st.drops--; st.dropsUsed++; cl.state='down'; cl.t=0; cl.dropX=cl.x; SFX.dropStart(); SFX.vibe(8); st.hintStep=Math.max(st.hintStep,2);
    st.ticker=null;
  }
  function tipPoint(){ return { x:st.claw.x, y:st.claw.tipY+24 }; }
  function clawUpdate(dt){
    const cl=st.claw;
    if(cl.state==='idle'){
      if(keys.l) moveClaw(-250*dt); if(keys.r) moveClaw(250*dt);
      cl.tipY=IDLE_TIP(); cl.open=lerp(cl.open,1,Math.min(1,dt*12));
    } else if(cl.state==='down'){
      cl.tipY += 460*dt; const tp=tipPoint(); let hit=false;
      for(const b of st.items){ if(b.held) continue; if(Math.abs(b.x-tp.x)<b.r+7 && tp.y>b.y-b.r*0.78){ hit=true; break; } }
      if(tp.y>=L.floorY-2) hit=true;
      if(hit){ cl.state='closing'; cl.t=0; SFX.close(); }
    } else if(cl.state==='closing'){
      cl.t+=dt; cl.open=Math.max(0,1-cl.t/0.24);
      if(cl.t>=0.26){ finishGrab(); }
    } else if(cl.state==='up'){
      cl.tipY -= 400*dt; cl.t+=dt;
      if(cl.tipY<=IDLE_TIP()){ cl.tipY=IDLE_TIP(); cl.state='travel'; cl.t=0; }
      carryUpdate(dt);
    } else if(cl.state==='travel'){
      cl.t+=dt; const dx=L.cx0-cl.x, mv=360*dt;
      if(Math.abs(dx)<=mv){ cl.x=L.cx0; cl.state='release'; cl.t=0; } else cl.x+=Math.sign(dx)*mv;
      if(cl.carry.length) st.claw.tipY=IDLE_TIP();
      carryUpdate(dt);
    } else if(cl.state==='release'){
      cl.t+=dt; cl.open=Math.min(1,cl.t/0.18); carryUpdate(dt);
      if(!cl.released && cl.t>0.12){ cl.released=true; doRelease(); }
      if(cl.t>0.3){ cl.state='wait'; cl.released=false; }
    }
  }
  function carryUpdate(dt){
    const cl=st.claw; cl.carry.forEach((b,i)=>{
      b.sway=(b.sway||0)+dt; const off=(i-(cl.carry.length-1)/2)*20;
      b.x = cl.x + off + Math.sin(b.sway*7)*1.5; b.y = cl.tipY+26+b.r*0.35+ Math.abs(Math.sin(b.sway*9))*1;
      b.vx=b.vy=0; b.rot += dt*1.5;
      if(b.slipAt!=null && cl.age>=b.slipAt && !b.slipped){ b.slipped=true; slip(b); }
    });
    cl.carry = cl.carry.filter(b=>b.held);
    cl.age += dt;
  }
  function slip(b){
    b.held=false; b.vx=(st.rnd()-.5)*50; b.vy=60; SFX.slip(); SFX.vibe(20); st.claw.slippedAny=true;
    say(SLIP_LINES[Math.floor(Math.random()*SLIP_LINES.length)],'#ffb0b0'); burst(b.x,b.y,'#ffffff',6,80);
    pop(b.x,b.y-14,'SLIP','#ff9a9a',13);
  }
  function finishGrab(){
    const cl=st.claw, tp={x:cl.x,y:cl.tipY+24}, R2=grabR(), cap=capacity()+((has('duck')&&st.buffs.firstDrop)?1:0);
    const cands=st.items.filter(b=>!b.held && Math.hypot(b.x-tp.x,b.y-tp.y) < R2 + b.r*0.45).sort((a,b)=>Math.hypot(a.x-tp.x,a.y-tp.y)-Math.hypot(b.x-tp.x,b.y-tp.y));
    const got=cands.slice(0,cap); st.stats.grabs++;
    if(!got.length){ st.stats.whiffs++; SFX.whiff(); say(WHIFF_LINES[Math.floor(Math.random()*WHIFF_LINES.length)],'#c9d1e0'); cl.carry=[]; cl.state='up'; cl.t=0; cl.age=0; cl.open=0; return; }
    SFX.grab(); SFX.vibe(15);
    const g=gripPower(); st.stats.maxGrab=Math.max(st.stats.maxGrab||0,got.length); got.forEach(b=>{ b.held=true; b.pairBonus = has('pair') && got.length>=2; b.slipped=false; b.sway=Math.random()*3;
      let p = clamp(0.2*b.w/g*b.w - 0.12, 0, 0.75);
      if(has('duck') && st.buffs.firstDrop) p=0; if(st.firstRun && st.floor===0 && st.dropsUsed<=2) p=0;
      b.slipAt = (st.rnd()<p) ? 0.25+st.rnd()*0.9 : null; });
    st.buffs.firstDrop=false; cl.carry=got; cl.state='up'; cl.t=0; cl.age=0; cl.open=0; cl.slippedAny=false;
    st.ticker=null;
  }
  function doRelease(){
    const cl=st.claw, its=cl.carry.splice(0); SFX.release();
    its.forEach(b=>{ b.held=false; const i=st.items.indexOf(b); if(i>=0) st.items.splice(i,1); });
    qpush(0.05,()=>{ its.forEach((b,i)=>{ st.chuteAnim.push({b, t:-i*0.12, dur:0.38}); }); SFX.chute(); });
    its.forEach((b,i)=>{
      qpush(0.5,()=>{ launch(b); });
      qpush(0.38,()=>{ applyItem(b); });
    });
    if(!its.length) qpush(0.05,()=>{});
    qpush(0.3,()=>enemyTick());
    qpush(0.25,()=>endDrop());
    st.phase='resolve';
  }
  function qpush(delay,fn){ st.q.push({t:delay,fn}); }

  /* ---------------- delivery & battle ---------------- */
  function chuteXY(){ return { x:L.cx0, y:L.pitT+64 }; }
  function enemyXY(){ const sz=L.stageH; return { x:W*0.6, y:L.stageT+sz*0.5 }; }
  function moraleXY(){ return { x:150, y:L.sT+20 }; }
  function launch(b){
    const a=chuteXY(), e=enemyXY();
    const tgt = (b.k==='f' && !(b.def.dmg||b.def.perHero||b.def.perChain)) ? moraleXY() : e;
    st.projs.push({ b, x0:a.x, y0:a.y, x1:tgt.x+(Math.random()-.5)*20, y1:tgt.y+(Math.random()-.5)*20, t:0, dur:0.34 });
  }
  function applyItem(b){
    if(!st || st.phase==='end') return;
    if(b.k==='b') squash(b); else if(b.k==='h') heroAbility(b); else deliverFeature(b);
    checkDeath(); checkEnemyDead();
  }
  function say(txt,col){ st.ticker={ txt, col:col||'#e8ecff', t:0, dur:2.6 }; }
  function pop(x,y,txt,col,size,o){ st.pops.push(Object.assign({x,y,txt:String(txt),col:col||'#fff',size:size||16,t:0,dur:0.9,vy:-48},o||{})); }
  function burst(x,y,col,n,sp,o){ o=o||{}; for(let i=0;i<n && st.parts.length<320;i++){ const a=Math.random()*TAU, v=(0.3+Math.random())*sp; st.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),life:0,max:0.4+Math.random()*0.4,col,size:2+Math.random()*3,g:o.g==null?260:o.g}); } }
  function shake(n){ st.shake=Math.max(st.shake,n); }
  function banner(l1,l2,col,dur){ st.banner={ t:0, dur:dur||1.2, l1, l2, col:col||'#ffd24a', small:true }; }

  function squash(b){
    const s=st.stats; s.bugs++; SFX.squash(); SFX.vibe(12);
    const cash = (has('bounty')?40:0)*(jam('bugs')?3:1) + (jam('bugs')?10:0);
    let d = 4 + (has('review')?8:0); const e=enemyXY();
    burst(L.cx0,L.pitT+64,b.def.col,10,140); pop(L.cx0,L.pitT+40,'SQUASH','#9cff7a',14);
    if(cash){ s.cash+=cash; pop(L.cx0+30,L.pitT+60,'+$'+cash,'#7ed957',13); SFX.coin(); }
    if(has('bounty')){ healMorale(2,true); st.shield=Math.min(40,st.shield+2); }
    if(modId()==='bugseason') healMorale(1,true);
    if(b.def.id==='leak'){ d+=Math.round((b.r-13*RS)*1.2); }
    damageEnemy(d,{small:true}); say('Bug squashed. The pit exhales.','#9cff7a');
  }
  function healMorale(n,quiet){ if(n<=0) return; const was=st.morale; st.morale=Math.min(st.maxMorale,st.morale+n); const g=st.morale-was; if(g>0){ const m=moraleXY(); pop(m.x+20,m.y+14,'+'+g,'#7dffa8',15); if(!quiet) SFX.heal(); } }
  function addShield(n){ if(n<=0) return; st.shield=Math.min(40,st.shield+n); const m=moraleXY(); pop(m.x+70,m.y+14,'+'+n+' shield','#7fd1ff',14); SFX.shield(); }

  function deliverFeature(b){
    const f=b.def, s=st.stats; s.feats++; s.tags[f.tag]=(s.tags[f.tag]||0)+1;
    const G=GENRES.find(g=>g.id===st.cfg.genre); if(G.tags.includes(f.tag)) s.affinity++;
    let mult=1, big=false, crit=false;
    // chain
    let chainBonus=0;
    if(f.tag==='UTIL' && has('crosstrain') && st.chain.tag){ st.chain.n++; s.maxChain=Math.max(s.maxChain,st.chain.n); chainBonus=0.3*(st.chain.n-1)*(has('synergy')?1.5:1); SFX.chain(st.chain.n); pop(chuteXY().x+34,chuteXY().y-40,'CHAIN x'+st.chain.n,'#c9d1e0',14); }
    if(f.tag!=='UTIL'){
      if(st.chain.tag===f.tag) st.chain.n++; else { st.chain.tag=f.tag; st.chain.n=1; }
      s.maxChain=Math.max(s.maxChain,st.chain.n);
      chainBonus = 0.3*(st.chain.n-1)*(has('synergy')?1.5:1)*(has('mono')?2:1);
      if(st.chain.n>=2){ SFX.chain(st.chain.n); pop(chuteXY().x+34,chuteXY().y-40,'CHAIN x'+st.chain.n,TAGS[f.tag].c,14); }
      if(has('hype') && st.chain.n>=3 && !st.buffs.hype){ st.buffs.hype=true; st.drops++; pop(L.cx0+40,L.barT-4,'+1 drop','#ffd24a',15); }
      // full stack
      st.lastTags.push(f.tag); if(st.lastTags.length>3) st.lastTags.shift();
      if(!has('mono') && st.lastTags.length===3 && new Set(st.lastTags).size===3){ s.fullStack++; st.lastTags=[]; addShield(6); banner('FULL STACK','three disciplines, one shipping product','#7fd1ff',0.9); }
    }
    mult = 1 + tagBonus(f.tag) + chainBonus;
    if(st.buffs.pitch>0){ mult*=(st.buffs.pitchMult||1.5); st.buffs.pitch--; }
    if(has('glass')) mult*=1.5;
    if(has('allin')) mult*= (st.dropsUsed<=1?3:0.8);
    if(b.pairBonus) mult*=1.6;
    if(jam('budget')) mult*=1.3; if(jam('open')) mult*=1.3;
    const e=st.enemy;
    if(e.kind==='publisher' && e.demand && (f.dmg||f.perHero||f.perChain)){ mult *= (f.tag===e.demand ? (e.def.demandTag?2.5:2) : 0.5); }
    if(has('lucky') && st.rnd()<0.15){ mult*=2; big=true; }
    let dmg = (f.dmg||0) + (f.perHero? f.perHero*Object.keys(st.deployed).length : 0) + (f.perChain? f.perChain*st.chain.n : 0);
    if(has('ethical') && f.monet){ dmg+=20; st.shield=Math.min(40,st.shield+3); }
    if(dmg>0){
      if(f.crit && st.rnd()<f.crit){ dmg*=3; crit=true; }
      dmg = Math.round(dmg*mult);
      if(e.armor) dmg = Math.max(1, dmg-e.armor);
      damageEnemy(dmg,{crit:crit||big, tag:f.tag});
    }
    if(f.shield) addShield(Math.round(f.shield*(1+tagBonus(f.tag)*0.5+chainBonus*0.5)));
    if(f.heal) healMorale(Math.round(f.heal*(1+tagBonus(f.tag)*0.5)));
    if(f.clear){ clearBugs(f.clear,5); }
    if(f.freeze){ e.frozen++; pop(enemyXY().x,enemyXY().y-60,'STALLED','#ffb0ff',16); SFX.shield(); }
    if(f.drops){ st.drops+=f.drops; pop(L.cx0+40,L.barT-4,'+'+f.drops+' drop'+(f.drops>1?'s':''),'#ffd24a',15); SFX.coin(); }
    if(f.morale){ st.morale+=f.morale; const m=moraleXY(); pop(m.x+20,m.y+14,String(f.morale),'#ff7a7a',15); checkDeath(); }
    if(f.cash){ const c2=Math.round(f.cash*(has('ethical')?1.5:1)); s.cash+=c2; pop(chuteXY().x+34,chuteXY().y-12,'+$'+c2,'#7ed957',15); SFX.coin(); }
    if(f.monet) s.monet++;
    if(f.review){ let rv=f.review; if(f.review<0){ if(has('ethical')) rv=0; else if(staffOf('gary')) rv*=0.5; } s.review+=rv; }
    if(f.tag==='UTIL') SFX.coin();
  }
  function clearBugs(n,dmgEach){
    const bugs=st.items.filter(b=>b.k==='b'&&!b.held).sort((a,b)=>b.y-a.y).slice(0,n); let k=0;
    bugs.forEach(b=>{ const i=st.items.indexOf(b); if(i>=0) st.items.splice(i,1); st.stats.bugs++; burst(b.x,b.y,b.def.col,10,120); pop(b.x,b.y-10,'FIXED','#9cff7a',12); k++; if(has('bounty')){ st.stats.cash+=20; } });
    if(k){ SFX.squash(); damageEnemy(dmgEach*k,{small:true}); }
  }
  function damageEnemy(n,o){
    o=o||{}; const e=st.enemy; if(!e||e.hp<=0) return; n=Math.max(0,Math.round(n)); if(!n) return;
    e.hp=Math.max(0,e.hp-n); e.flash=0.18; e.look=(Math.random()<.5?-1:1);
    const p=enemyXY(); const col=o.crit?'#ffb340':'#fff';
    pop(p.x+(Math.random()-.5)*50,p.y-40,n,col,o.crit?30:o.small?16:22,{outline:true});
    burst(p.x,p.y,o.crit?'#ffb340':'#ffe9a0',o.crit?18:9,o.crit?260:170,{up:60});
    shake(o.crit?7:o.small?2:4); SFX.hit(o.crit||n>=20); if(o.crit) SFX.crit(); SFX.vibe(o.crit?[10,20,25]:10);
    st.hitstop = o.crit?0.06:0.025;
  }
  function checkEnemyDead(){
    const e=st.enemy; if(!e||e.hp>0||e.dead>0||st.phase==='clear'||st.phase==='end') return;
    st.q.length=0; floorWin();
  }
  function hurt(n,pierce){
    n=Math.max(1,Math.round(n)); let blocked=0;
    if(has('deniable') && st.rnd()<0.2){ pop(L.cx0+90,L.sT+30,'DENIED','#ffffff',16); say('"I don\'t recall that happening."','#ffffff'); return; }
    if(!pierce && st.shield>0){ blocked=Math.min(st.shield,n); st.shield-=blocked; n-=blocked; if(blocked) pop(150,L.sT+36,'-'+blocked+' blocked','#7fd1ff',13); }
    if(n>0){ st.morale-=n; st.stats.hurt+=n; pop(150,L.sT+30,'-'+n,'#ff5a5a',22,{outline:true}); st.flash=0.3; shake(8); SFX.hurt(); SFX.vibe([40,30,40]); }
    else { SFX.shield(); }
  }
  function checkDeath(){
    if(st.morale>0||st.phase==='end') return;
    if(has('vcs') && !st.revived){ st.revived=true; st.morale=12; banner('REVERTED','Version Control restores a happier time','#7fd1ff',1.4); SFX.heal(); return; }
    st.q.length=0; endRun(true,'morale');
  }
  function bugThreat(){ let t=0; st.items.forEach(b=>{ if(b.k==='b'&&!b.held) t+=0.35; }); return t; }
  function attackDamage(){ const e=st.enemy; let d=e.dmg+bugThreat(); d*=st.buffs.enemyDmg; if(has('union')) d-=2; return Math.max(1,Math.round(d)); }
  function setDemand(){
    const e=st.enemy; if(e.def.demandTag){ e.demand=e.def.demandTag; return; } const tags={}; st.items.forEach(b=>{ if(b.k==='f'&&!b.held&&(b.def.dmg||b.def.perHero||b.def.perChain)) tags[b.def.tag]=(tags[b.def.tag]||0)+1; });
    const ks=Object.keys(tags); if(!ks.length){ e.demand=null; return; }
    let d; let guard=0; do{ d=ks[Math.floor(st.rnd()*ks.length)]; guard++; }while(d===e.demand&&ks.length>1&&guard<8);
    e.demand=d; if(st.phase!=='intro') say(e.def.name+' now demands more '+TAGS[d].n.toUpperCase()+'.',TAGS[d].c);
  }
  function qnow(delay,fn){ st.q.splice(st.qIns++,0,{t:delay,fn}); }   // runs before the rest of the turn, in order
  function enemyTick(){
    const e=st.enemy; if(!e||e.hp<=0||e.kind==='none') return; e.count--;
    if(e.count>0) return;
    if(e.frozen>0){ e.frozen--; e.count=e.tempo; pop(enemyXY().x,enemyXY().y-60,'STALLED','#ffb0ff',16); say('The enemy is stuck in a meeting about the attack.','#ffb0ff'); return; }
    const dmg=attackDamage(); e.lunge=1; shake(3);
    qnow(0.25,()=>{ hurt(dmg,!!e.def.pierce); checkDeath(); });
    if(e.id==='crunch'){ qnow(0.3,()=>{ if(st.drops>1){ st.drops--; pop(L.cx0+40,L.barT-4,'-1 drop','#ff7a7a',15); say('"Crunch eats a day. Nobody noticed. Everybody noticed."','#ff9a9a'); } else say('"Crunch is out of days to eat. This is the good ending."','#ffd24a'); }); }
    if(e.def.regen){ qnow(0.3,()=>{ const g=Math.min(e.def.regen,e.maxHp-e.hp); if(g>0){ e.hp+=g; pop(enemyXY().x,enemyXY().y-62,'+'+g+' HP','#9cff7a',15); } if(e.boss) say(BOSS_TAUNTS[e.id][Math.floor(st.rnd()*3)],'#ff9a9a'); }); }
    if(e.def.spawnBugs){ qnow(0.3,()=>{ for(let i=0;i<e.def.spawnBugs;i++){ const r=st.rnd(); spawnBody({k:'b',id:r<.5?'gnat':r<.8?'beetle':'leak'}); } if(e.id==='scope'){ e.maxHp+=12; e.hp+=12; pop(enemyXY().x,enemyXY().y-62,'+12 HP','#ff9a9a',15); say(BOSS_TAUNTS.scope[Math.floor(st.rnd()*3)],'#ff9a9a'); } else if(e.boss) say(BOSS_TAUNTS[e.id][Math.floor(st.rnd()*3)],'#ff9a9a'); else pop(enemyXY().x,enemyXY().y-60,'+bug','#9cff7a',13); }); }
    else if(e.boss && !e.def.regen && e.id!=='crunch'){ qnow(0.3,()=>say(BOSS_TAUNTS[e.id][Math.floor(st.rnd()*3)],'#ff9a9a')); }
    else if(e.id==='crunch'){ /* eat-a-drop line already says it */ }
    if(e.kind==='publisher') qnow(0.2,()=>setDemand());
    e.count=e.tempo;
  }
  function endDrop(){
    if(!st) return;
    // leak growth, top-up
    st.items.forEach(b=>{ if(b.def && b.def.grows && b.r<27){ b.r+=1.4; b.m=b.r*b.r; } });
    topUp();
    if(st.phase==='end'||st.phase==='clear') return;
    st.buffs.pairHold=false;
    if(st.drops<=0 && st.enemy.hp>0 && !st.claw.carry.length){ floorFail(); return; }
    st.dropsMax=Math.max(st.dropsMax,st.drops); st.phase='play'; st.claw.state='idle'; st.claw.open=1;
    snapMid('play');
  }
  function heroAbility(b){
    const s=staffOf(b.id), ab=s.def.ab, pw=staffPower(s.lvl)*(has('worship')?1.5:1)*(1+0.15*st.tl('hero')), lv=s.lvl, e=st.enemy, ep=enemyXY(), R=Math.round;
    st.deployed[b.id]=true; st.stats.heroUses++; SFX.hero(); SFX.vibe([20,30,20]);
    banner(s.def.name.toUpperCase()+': '+ab.name.toUpperCase()+(lv>1?'  (Lv '+lv+')':''), 'Free drop: heroes do not use one up', s.def.col, 1.1);
    say(s.def.quips[Math.floor(st.rnd()*3)], s.def.col);
    burst(L.cx0,L.pitT+64,s.def.col,16,200);
    st.drops++; st.dropsMax=Math.max(st.dropsMax,st.drops); pop(L.cx0+40,L.barT-4,'FREE DROP','#ffd24a',14);
    const bugsN=()=>st.items.filter(x=>x.k==='b'&&!x.held).length;
    switch(ab.id){
      case 'pitch': { const n=3+(lv>=3?1:0)+(lv>=5?1:0); st.buffs.pitch=n; st.buffs.pitchMult=1.65+0.1*lv; pop(ep.x,ep.y-60,'NEXT '+n+' HITS x'+st.buffs.pitchMult.toFixed(2),'#ffd24a',15); } break;
      case 'refactor': { const n=3+(lv>=3?1:0)+(lv>=5?1:0), per=R(12*pw); if(bugsN()) clearBugs(n,per); else damageEnemy(per,{}); } break;
      case 'reskin': damageEnemy(R(24*pw),{tag:'ART'}); addShield(4); for(let i=0;i<2;i++){ const art=FEATURES.filter(f=>f.tag==='ART'&&(!f.unlock||st.tl(f.unlock))); spawnFeatureDef(art[Math.floor(st.rnd()*art.length)].id); } break;
      case 'bassdrop': addShield(R(14*pw)); shake(10); SFX.bass(); st.items.forEach(x=>{ if(!x.held){ x.vy=-420-st.rnd()*220; x.vx=(st.rnd()-.5)*160; } }); break;
      case 'brainstorm': { const sf=FEATURES.filter(f=>f.tag==='STORY'); for(let i=0;i<3;i++) spawnFeatureDef(sf[Math.floor(st.rnd()*sf.length)].id); healMorale(R(4*pw)); } break;
      case 'feature': { const bugs=st.items.filter(x=>x.k==='b'&&!x.held); bugs.forEach(x=>{ const f=weightedFeature(st.floor); const ni=st.items.indexOf(x); st.items.splice(ni,1,makeBody({k:'f',id:f.id},x.x,x.y)); burst(x.x,x.y,'#ffe45c',8,120); }); if(bugs.length){ pop(L.px0+120,L.pitT+40,bugs.length+' BUGS ARE NOW FEATURES','#ffe45c',14); damageEnemy(R(6*pw)*Math.min(bugs.length,6),{}); } } break;
      case 'reschedule': e.frozen+=(lv>=3?2:1); healMorale(R(6*pw)); pop(ep.x,ep.y-60,'RESCHEDULED','#ffb0ff',16); break;
      case 'cease': st.buffs.enemyDmg*=(lv>=4?0.4:0.5); addShield(R(8*pw)); pop(ep.x,ep.y-60,'ENEMY DMG DOWN','#7ed957',14); break;
      case 'coffeerun': healMorale(R(8*pw)); spawnFeatureDef('coffee'); spawnFeatureDef('coffee'); break;
    }
  }

  /* ---------------- floor results ---------------- */
  function floorWin(){
    const e=st.enemy, s=st.stats; snapMid('win'); st.phase='clear'; st.phaseT=0; e.dead=0.001;
    s.floorsCleared++; if(e.boss) s.bosses.push(e.def.kind);
    st.hitstop=0.12; shake(12); SFX.floorClear(); SFX.vibe([30,40,60]);
    burst(enemyXY().x,enemyXY().y,'#ffd24a',40,320,{up:120}); burst(enemyXY().x,enemyXY().y,'#ffffff',20,240);
    if(has('stretch') && st.drops>=2){ st.nextDrops=Math.min(3,Math.floor(st.drops/2)); healMorale(st.drops*2,true); pop(150,L.sT+36,'+'+st.nextDrops+' drop next floor, +'+(st.drops*2)+' morale','#7dffa8',14); }
    { const hh=Math.round(st.maxMorale*(has('secondwind')?0.4:0.12)); healMorale(hh,true); pop(150,L.sT+52,'+'+hh+' sprint break','#7dffa8',14); }
    banner(e.boss? e.def.name.toUpperCase()+' DEFEATED' : 'FLOOR CLEARED', e.boss? 'The roadmap, briefly, is empty.' : '', '#ffd24a', 1.6);
  }
  function floorFail(){
    const e=st.enemy; snapMid('fail'); st.phase='clear'; st.phaseT=0; st.stats.failed++; e.failed=true;
    const d=Math.round(e.dmg*2+bugThreat()); st.q.length=0;
    banner('MILESTONE MISSED', e.def.name+' ships anyway. It hurts. ('+d+')','#ff6b6b',1.8); SFX.fail(); shake(10);
    const last = st.floor>=FLOORS.length-1;
    if(last || !hooks.pickEvent){ qpush(0.9,()=>{ hurt(d,true); checkDeath(); }); return; }
    st.missPending=true;
    qpush(1.0,()=>{
      const h=Math.max(1,Math.ceil(d/2));
      const ev={ title:'Milestone missed', text:e.def.name+' ships anyway. Choose your damage control.', opts:[
        {l:'Ship it anyway',d:'-'+d+' morale, but it still sells: +$250 run bonus'},
        {l:'Cut scope',d:'-'+h+' morale, but 1 fewer drop next floor'},
        {l:'All-nighter',d:'No morale loss now. -3 max morale, +1 drop next floor'} ]};
      hooks.pickEvent(ev, i=>{ if(!st) return; st.missPending=false;
        if(i===0){ st.stats.cash+=250; hurt(d,true); } else if(i===1){ st.nextDrops-=1; hurt(h,true); } else { st.maxMorale=Math.max(8,st.maxMorale-3); st.morale=Math.min(st.morale,st.maxMorale); st.nextDrops+=1; pop(L.cx0+40,L.barT-4,'+1 drop next floor','#ffd24a',14); }
        st.phaseT=Math.max(st.phaseT,1.6); checkDeath(); });
    });
  }
  function floorDone(){
    // after clear banner
    const e=st.enemy; const last = st.floor>=FLOORS.length-1;
    if(e.failed){ if(last){ endRun(false,'failed'); } else { st.phase='next'; st.phaseT=0; } return; }
    if(last){ endRun(false,'complete'); return; }
    if(st.fork==='risky'){ st.stats.cash+=600; healMorale(8,true); }
    st.phase='pick'; // wait for UI
    const doPick=(n)=>{
      if(!st) return; if(n<=0){ goFork(); return; }
      const opts=perkOptions();
      if(hooks.pickPerk) hooks.pickPerk(opts, id=>{ if(!st) return; if(id==='_heal'){ healMorale(6,true); } else { st.perks.push(id); applyPerkNow(id); } doPick(n-1); });
      else doPick(n-1);
    };
    doPick((st.fork==='elite'?1:0)+(e.boss?2:1));
  }
  function goFork(){
    const nx=st.floor+1;
    if(nx>=1 && !st.cfg.firstRun && st.struct[nx].k==='n' && hooks.pickEvent){
      const ev={ title:'Fork in the roadmap', text:'Management has presented three options and labeled all of them "opportunity."', opts:[
        {l:'Elite floor',d:'Enemy has +50% HP, extra rare features in the pit, and you get an extra perk pick'},
        {l:'Safe sprint',d:'A normal floor, and heal 10 morale first'},
        {l:'Risky floor',d:'-2 drops, but clearing it pays +$600 and heals 8 morale'} ]};
      st.phase='event'; st.phaseT=0;
      hooks.pickEvent(ev, i=>{ if(!st) return; st.nextFork = i===0?'elite':i===2?'risky':null; if(i===1) healMorale(10,true); checkpoint(nx); beginFloor(nx); });
    } else { checkpoint(nx); beginFloor(nx); }
  }
  function applyPerkNow(id){ const cut={overtime:4,glass:8}[id]; if(cut){ st.maxMorale=Math.max(10,st.maxMorale-cut); st.morale=Math.min(st.morale,st.maxMorale); } }
  function perkOptions(){
    const pool=PERKS.filter(p=>!st.perks.includes(p.id)&&!(p.tag==='MULTI'&&!st.tl('net'))); const boss=st.enemy.boss; const out=[];
    const w=p=>(p.rar===1?5:p.rar===2?(boss?5:3):(boss?3:0.8))*((p.tag&&st.sq.some(x=>x.def.tag===p.tag))?2.2:1)*((p.id==='worship'&&st.sq.length>=2)?1.5:1);
    while(out.length<3 && pool.length){ let tot=0; pool.forEach(p=>tot+=w(p)); let r=st.rnd()*tot, pick=pool[0]; for(const p of pool){ r-=w(p); if(r<=0){ pick=p; break; } } out.push(pick); pool.splice(pool.indexOf(pick),1); }
    return out;
  }
  function snapMid(kind){
    if(!st||!hooks.checkpoint||!st.enemy||st.enemy.kind==='none') return;
    const e=st.enemy, m={ eid:e.id, ehp:e.hp, emax:e.maxHp, ecount:e.count, efrozen:e.frozen, edemand:e.demand, drops:st.drops, dropsMax:st.dropsMax, dropsUsed:st.dropsUsed, shield:st.shield,
      chain:Object.assign({},st.chain), lastTags:st.lastTags.slice(), buffs:Object.assign({},st.buffs), deployed:Object.assign({},st.deployed), nextDrops:st.nextDrops, clawX:st.claw.x, kind:kind||'play', fork:st.fork||null };
    if(kind==='play') m.items=st.items.filter(b=>!b.held).map(b=>({k:b.k,id:b.id,x:Math.round(b.x),y:Math.round(b.y)}));
    hooks.checkpoint({ floor:st.floor, bonus:Object.assign({},st.bonus), morale:Math.min(st.morale,st.maxMorale), maxMorale:st.maxMorale, perks:st.perks.slice(), revived:st.revived, stats:JSON.parse(JSON.stringify(st.stats)), mid:m });
  }
  function applyMid(m){
    const e=st.enemy; e.hp=m.ehp; e.maxHp=m.emax; e.count=m.ecount; e.frozen=m.efrozen||0; e.demand=m.edemand||null;
    st.drops=m.drops; st.dropsMax=m.dropsMax; st.dropsUsed=m.dropsUsed; st.shield=m.shield; st.chain=m.chain; st.lastTags=m.lastTags||[]; st.buffs=m.buffs; st.deployed=m.deployed||{}; st.nextDrops=m.nextDrops||0; st.claw.x=clamp(m.clawX||st.claw.x,L.px0+14,L.px1-14);
    if(m.kind==='win'){ e.hp=0; st.phase='play'; floorWin(); return; }
    if(m.kind==='fail'){ st.drops=0; st.phase='play'; floorFail(); return; }
    if(m.items){ st.spawnQ.length=0; st.items.length=0; m.items.forEach(o=>{ const b=makeBody({k:o.k,id:o.id},o.x,o.y); b.vx=0; b.vy=0; b.age=1; st.items.push(b); }); st.phase='play'; st.phaseT=3; st.banner=null; }
  }
  function checkpoint(nextFloor){
    if(hooks.checkpoint) hooks.checkpoint({ floor:nextFloor, fork:st.nextFork||null, bonus:Object.assign({},st.bonus), morale:Math.min(st.morale,st.maxMorale), maxMorale:st.maxMorale, perks:st.perks.slice(), revived:st.revived, stats:JSON.parse(JSON.stringify(st.stats)) });
  }
  function endRun(dead,why){
    if(st.phase==='end') return; st.phase='end'; st.over=true; st.q.length=0;
    const s=st.stats, completed = (why==='complete');
    const res = {
      safety:s.safety||0, recoveries:st.recoveries, completed, why, died: why==='morale', abandoned: why==='abandon', floorsCleared:s.floorsCleared, bosses:s.bosses.slice(), feats:s.feats, tags:Object.assign({},s.tags),
      bugsSquashed:s.bugs, bugsAtEnd:pitCount('b'), moraleFrac:Math.max(0,st.morale)/st.maxMorale, monet:s.monet, reviewAdd:s.review, cash:s.cash, affinity:s.affinity,
      perks:st.perks.slice(), hurt:s.hurt, maxChain:s.maxChain, heroUses:s.heroUses, fullStack:s.fullStack, failed:s.failed, floor:st.floor, jam:st.cfg.jam||null
    };
    if(why==='morale'){ banner('MORALE: ZERO','The team has left the building. Literally.','#ff6b6b',1.8); SFX.fail(); shake(14); }
    st.endAt = st.t + (why==='abandon'?0.1:2.0); st.result = res;
  }

  /* ---------------- main loop ---------------- */
  function loop(ts){
    if(!running) return; raf=requestAnimationFrame(loop);
    if(!lastTs) lastTs=ts; let dt=Math.min(0.05,(ts-lastTs)/1000); lastTs=ts;
    if(paused||!st){ if(st) render(); return; }
    dt*=R.speed*(st.ff?2.4:1);
    let rem=dt; while(rem>0){ const h=Math.min(rem,1/45); update(h); rem-=h; if(!st) return; }
    render();
  }
  R.step = function(dt){ update(dt); };      // test hook
  function update(dt){
    if(st.hitstop>0){ st.hitstop-=dt; dt*=0.15; }
    st.t+=dt; st.phaseT+=dt;
    // spawn queue
    for(let i=st.spawnQ.length-1;i>=0;i--){ const sp=st.spawnQ[i]; sp.t-=dt; if(sp.t<=0){ spawnBody(sp.o); st.spawnQ.splice(i,1); } }
    st.items.forEach(b=>{ b.age+=dt; });
    physics(dt);
    // phases
    if(st.phase==='intro'){ if((st.phaseT>1.5 && st.spawnQ.length===0 && st.items.every(b=>Math.abs(b.vy)<200||b.age<0.3)) || st.phaseT>5){ st.phase='play'; st.claw.state='idle'; if(st.firstRun&&st.floor===0) st.hintStep=Math.max(st.hintStep,0); } }
    clawUpdate(dt);
    // queue
    if(st.q.length){ const q0=st.q[0]; q0.t-=dt; if(q0.t<=0){ st.q.shift(); st.qIns=0; q0.fn(); } }
    watchdog(dt);
    if(!st) return;
    if(st.phase==='clear'){ if(st.enemy.dead>0) st.enemy.dead=Math.min(1,st.enemy.dead+dt*1.3); if(st.phaseT>(st.enemy.failed?2.4:1.9) && !st.q.length && !st.missPending) floorDone(); }
    if(st.phase==='next'){ if(st.phaseT>0.1){ checkpoint(st.floor+1); beginFloor(st.floor+1); } }
    if(st.phase==='end' && st.t>=st.endAt && hooks.end){ const r=st.result, h=hooks.end; st.endAt=1e9; h(r); return; }
    // chute anim
    for(let i=st.chuteAnim.length-1;i>=0;i--){ const a=st.chuteAnim[i]; a.t+=dt; if(a.t>=a.dur) st.chuteAnim.splice(i,1); }
    for(let i=st.projs.length-1;i>=0;i--){ const p=st.projs[i]; p.t+=dt; if(p.t>=p.dur) st.projs.splice(i,1); else if(st.parts.length<300){ const k=p.t/p.dur; const x=lerp(p.x0,p.x1,k), y=lerp(p.y0,p.y1,k)-Math.sin(k*Math.PI)*60; st.parts.push({x,y,vx:0,vy:0,life:0,max:0.25,col:p.b.k==='h'?p.b.def.col:(p.b.k==='f'?TAGS[p.b.def.tag].c:'#9cff7a'),size:3,g:0}); } }
    for(let i=st.pops.length-1;i>=0;i--){ const p=st.pops[i]; p.t+=dt; p.y+=p.vy*dt; p.vy*=0.96; if(p.t>=p.dur) st.pops.splice(i,1); }
    for(let i=st.parts.length-1;i>=0;i--){ const p=st.parts[i]; p.life+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.g*dt; if(p.life>=p.max) st.parts.splice(i,1); }
    if(st.ticker){ st.ticker.t+=dt; if(st.ticker.t>st.ticker.dur) st.ticker=null; }
    if(st.banner){ st.banner.t+=dt; if(st.banner.t>st.banner.dur) st.banner=null; }
    st.shake=Math.max(0,st.shake-dt*40); st.flash=Math.max(0,st.flash-dt);
    const e=st.enemy; if(e){ e.flash=Math.max(0,e.flash-dt); e.lunge=Math.max(0,e.lunge-dt*3.5); e.look*=0.9; }
    // aim label
    if(st.claw.state==='idle') st.aimLabel=aimTarget(); else if(st.claw.state==='down') {} else st.aimLabel=null;
  }
  function watchdog(dt){
    if(st.phase==='end') return; const cl=st.claw, e=st.enemy;
    // 0 drops with a live enemy and nothing in flight always resolves (milestone missed)
    if(st.phase==='play' && cl.state==='idle' && st.drops<=0 && e && e.hp>0 && e.kind!=='none' && !st.q.length && !cl.carry.length){ st.stats.safety=(st.stats.safety||0)+1; floorFail(); return; }
    const waiting = st.missPending || st.phase==='pick' || st.phase==='event' || (st.phase==='play' && cl.state==='idle' && st.drops>0);
    if(waiting){ st.stuck=0; return; }
    const sig=[st.phase,cl.state,st.drops,st.q.length,Math.round(e?e.hp:0),st.items.length,st.floor,st.spawnQ.length].join('|');
    if(sig!==st.sig){ st.sig=sig; st.stuck=0; return; }
    st.stuck+=dt; if(st.stuck<8) return;
    st.stuck=0; st.recoveries++; st.stats.recoveries=st.recoveries;
    if(st.recoveries>=3){ endRun(true,'morale'); return; }
    st.q.length=0; cl.carry.forEach(b=>{ b.held=false; }); cl.carry=[]; cl.state='idle'; cl.open=1; st.chuteAnim.length=0;
    if(st.phase==='clear'||st.phase==='next'){ st.phase='play'; if(e&&e.hp<=0){ floorWin(); return; } }
    if(st.drops<=0 && e && e.hp>0) floorFail(); else { st.phase='play'; endDrop(); }
  }
  function aimTarget(){
    let best=null; for(const b of st.items){ if(b.held) continue; if(Math.abs(b.x-st.claw.x)<b.r+4 && (!best||b.y-b.r<best.y-best.r)) best=b; }
    return best;
  }

  /* ---------------- render ---------------- */
  function sprite(key,r,fn){
    const k=key+'|'+r; let sp=spriteCache[k]; if(sp) return sp;
    const sc=S*dpr, pad=6, size=Math.ceil((r*2+pad*2)*sc); const cc=document.createElement('canvas'); cc.width=cc.height=size; const g=cc.getContext('2d');
    g.scale(sc,sc); fn(g,r+pad,r+pad); sp={cv:cc,off:r+pad}; spriteCache[k]=sp; return sp;
  }
  function drawSprite(sp,x,y,rot){ c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.drawImage(sp.cv,-sp.off,-sp.off,sp.cv.width/(S*dpr),sp.cv.height/(S*dpr)); c.restore(); }
  function drawBody(b,t,o){
    o=o||{};
    if(b.k==='f'){ const f=b.def, sp=sprite('f'+f.id,b.r,(g,x,y)=>Art.capsule(g,x,y,b.r,TAGS[f.tag].c,f.icon,{rim:f.rar===3?'#ffd24a':f.rar===2?'#e8ecff':null})); drawSprite(sp,b.x,b.y,b.rot*0.4);
      if(f.rar===3){ c.globalAlpha=.35+.25*Math.sin(t*5+b.x); c.strokeStyle='#ffd24a'; c.lineWidth=2; c.beginPath(); c.arc(b.x,b.y,b.r+3,0,TAU); c.stroke(); c.globalAlpha=1; } }
    else if(b.k==='b'){ Art.bug(c,b.x,b.y,b.r,t,b.def.id,b.rot*0.15); }
    else { const s=b.def; const sp=sprite('h'+s.id,b.r,(g,x,y)=>Art.hero(g,x,y,b.r,s,0,{})); drawSprite(sp,b.x,b.y,Math.sin(t*3+b.x)*.08); if(b.lvl>1){ c.fillStyle='#10142a'; Art.rr(c,b.x+b.r*.25,b.y+b.r*.45,b.r*.95,b.r*.6,5); c.fill(); txt('L'+b.lvl,b.x+b.r*.72,b.y+b.r*.9,b.r*.5,'#ffd24a','center','900'); } c.globalAlpha=.5+.4*Math.sin(t*5+b.x*.1); c.strokeStyle='#fff'; c.lineWidth=2; c.beginPath(); c.arc(b.x,b.y,b.r+4,0,TAU); c.stroke(); c.globalAlpha=1; }
  }
  function txt(s,x,y,size,col,align,weight,stroke){
    c.font=(weight||'700')+' '+size+'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; c.textAlign=align||'left'; c.textBaseline='alphabetic';
    if(stroke){ c.lineWidth=Math.max(3,size*.22); c.strokeStyle='rgba(8,10,24,.9)'; c.lineJoin='round'; c.strokeText(s,x,y); }
    c.fillStyle=col||'#fff'; c.fillText(s,x,y);
  }
  function wrap(s,maxW,size){
    s=String(s==null?'':s);
    c.font='600 '+size+'px system-ui,sans-serif'; const words=s.split(' '), lines=[]; let cur='';
    words.forEach(w=>{ const t=cur?cur+' '+w:w; if(c.measureText(t).width>maxW&&cur){ lines.push(cur); cur=w; } else cur=t; }); if(cur) lines.push(cur); return lines;
  }
  function render(){
    if(!st) return; const t=st.t;
    c.setTransform(dpr,0,0,dpr,0,0); c.fillStyle='#0c0e20'; c.fillRect(0,0,vw,vh);
    c.save(); c.translate(ox,oy); c.scale(S,S);
    let sx=0,sy=0; if(st.shake>0){ sx=(Math.random()-.5)*st.shake; sy=(Math.random()-.5)*st.shake; }
    c.translate(sx,sy);
    drawStage(t); drawMachine(t); drawBars(t); drawFx(t);
    if(st.flash>0){ c.fillStyle='rgba(255,40,40,'+(st.flash*0.7)+')'; c.fillRect(-20,-20,W+40,H+40); }
    c.restore();
  }
  function stageBG(){
    const g=GENRES.find(x=>x.id===st.cfg.genre); const e=st.enemy;
    const y0=L.stageT, h=L.stageH;
    const grd=c.createLinearGradient(0,y0,0,y0+h); grd.addColorStop(0,e.boss?'#2c1630':'#1a2142'); grd.addColorStop(1,e.boss?'#160c1c':'#101430'); c.fillStyle=grd; c.fillRect(0,y0,W,h);
    // floor line + grid hints
    c.strokeStyle='rgba(255,255,255,.05)'; c.lineWidth=1; for(let i=0;i<10;i++){ const y=y0+h*0.55+i*12; if(y>y0+h) break; c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    c.fillStyle='rgba(255,255,255,.04)'; for(let i=0;i<6;i++){ c.fillRect(20+i*60,y0+16+((i*37)%50),34,8); }
  }
  function drawStage(t){
    const e=st.enemy, y0=L.stageT, h=L.stageH; stageBG();
    // enemy
    if(e.kind==='none'){ txt('Between sprints',W/2,y0+h*0.5,16,'#8a93b5','center','800'); return; }
    const ep=enemyXY(); let sc = clamp(h/175,0.9,1.6)*({publisher:0.82,scope:1.0,crunch:1.1}[e.kind]||1.1);
    Art.enemy(c,e.kind,ep.x,ep.y+4,sc,t,{look:e.look,lunge:e.lunge,flash:e.flash,dead:e.dead>0?e.dead:0});
    // name + hp
    txt(e.def.name,12,y0+17,13,e.boss?'#ff9a9a':'#e8ecff','left','800');
    const bx=12,by=y0+24,bw=W-24,bh=12; c.fillStyle='#0a0c1c'; Art.rr(c,bx,by,bw,bh,6); c.fill();
    const f=clamp(e.hp/e.maxHp,0,1); c.fillStyle=e.boss?'#ff5a5a':'#ff8a3a'; Art.rr(c,bx,by,Math.max(8,bw*f),bh,6); c.fill();
    c.fillStyle='rgba(255,255,255,.25)'; Art.rr(c,bx+2,by+1.5,Math.max(4,bw*f-4),3,2); c.fill();
    txt(Math.ceil(e.hp)+' / '+e.maxHp,bx+bw/2,by+10,10,'#fff','center','800',true);
    // intent
    if(e.hp>0 && st.phase!=='intro'){
      const dmg=attackDamage(), n=e.frozen>0? e.count+1 : e.count;
      const col=n<=1?'#ff6b6b':'#ffd24a';
      c.fillStyle='rgba(8,10,24,.7)'; Art.rr(c,W-132,y0+44,120,34,8); c.fill();
      txt('ATTACKS IN '+n,W-72,y0+57,10,col,'center','800'); txt(dmg+' dmg'+(e.def.pierce?' (pierce)':'')+(e.frozen>0?' · stalled':''),W-72,y0+72,12,'#fff','center','700');
      if(e.kind==='publisher' && e.demand){ c.fillStyle='rgba(8,10,24,.7)'; Art.rr(c,W-132,y0+82,120,26,8); c.fill(); txt('WANTS: '+TAGS[e.demand].n.toUpperCase(),W-72,y0+99,11,TAGS[e.demand].c,'center','800'); }
    }
    // squad column
    const sqx=26; st.sq.forEach((s,i)=>{ const y=y0+62+i*38; const used=st.deployed[s.id];
      c.globalAlpha=used?.45:1; const sp=sprite('hs'+s.id,13,(g,x,yy)=>Art.hero(g,x,yy,13,s.def,0,{})); drawSprite(sp,sqx,y,0);
      c.globalAlpha=1; txt(used?'USED':s.def.ab.name,sqx+18,y+4,9,used?'#7a829c':'#c9d1e0','left','700'); });
    if(st.buffs.pitch>0) txt('PITCH x'+st.buffs.pitch,sqx-14,y0+62+st.sq.length*38+4,10,'#ffd24a','left','800');
    if(st.buffs.enemyDmg<1) txt('LEGAL: DMG HALVED',sqx-14,y0+62+st.sq.length*38+18,9,'#7ed957','left','800');
    // ticker
    if(st.ticker){ const k=st.ticker; const a=clamp(Math.min(k.t/0.15,(k.dur-k.t)/0.4),0,1); c.globalAlpha=a; const lines=wrap(k.txt,320,12).slice(0,2);
      c.fillStyle='rgba(8,10,24,.78)'; Art.rr(c,14,y0+h-8-lines.length*16-6,W-28,lines.length*16+8,8); c.fill();
      lines.forEach((ln,i)=>txt(ln,W/2,y0+h-8-lines.length*16+i*16+8,12,k.col,'center','600')); c.globalAlpha=1; }
    // hint for first run (floor 1 only, first four drops)
    if(st.firstRun && st.floor===0 && !st.ticker){ const used=Math.max(0,st.dropsUsed|0);
      const hs=['Drag anywhere in the machine to move the claw. Let go to drop it.','Grab features (the colored balls) and drop them down the SHIP chute to hurt the enemy.','Heroes and bugs matter too. Every bug left in the pit makes enemy attacks hurt more.','Same-type features in a row build a chain. Chains hit harder.'];
      if(used<4 && hs[used]){ const lines=wrap(hs[used],320,12); c.fillStyle='rgba(8,10,24,.82)'; Art.rr(c,14,y0+h-8-lines.length*16-6,W-28,lines.length*16+8,8); c.fill(); lines.forEach((ln,i)=>txt(ln,W/2,y0+h-8-lines.length*16+i*16+8,12,'#ffe27a','center','700')); } }
  }
  function drawMachine(t){
    if(!machineCache){ const cc=document.createElement('canvas'); cc.width=Math.round(vw*dpr); cc.height=Math.round(vh*dpr); const g=cc.getContext('2d'); g.setTransform(dpr*S,0,0,dpr*S,ox*dpr,oy*dpr); const sv=c; c=g; Art.drawMachine(g,L); c=sv; machineCache=cc; }
    c.drawImage(machineCache,-ox/S,-oy/S,vw/S,vh/S);
    // re-apply transform (we reset it)
    // (restore brought back the scaled transform)
    // ghost line
    const cl=st.claw;
    if(cl.state==='idle' && st.phase==='play'){ c.strokeStyle='rgba(255,210,74,.28)'; c.setLineDash([4,6]); c.lineWidth=2; c.beginPath(); c.moveTo(cl.x,cl.tipY+30); c.lineTo(cl.x,L.floorY); c.stroke(); c.setLineDash([]); }
    // items (clip to pit)
    c.save(); c.beginPath(); c.rect(L.px0-4,L.railY-30,L.px1-L.px0+8,L.pitB-L.railY+34); c.clip();
    const sorted=st.items.filter(b=>!b.held).sort((a,b)=>a.y-b.y);
    sorted.forEach(b=>drawBody(b,t));
    // aim highlight
    if(st.aimLabel){ const b=st.aimLabel; c.strokeStyle='#ffd24a'; c.lineWidth=2.5; c.beginPath(); c.arc(b.x,b.y,b.r+4,0,TAU); c.stroke(); }
    c.restore();
    // claw & carried
    Art.claw(c,cl.x,L.railY,cl.tipY,cl.open,t,cl.state==='up'&&cl.carry.length&&cl.age<0.5);
    cl.carry.forEach(b=>drawBody(b,t));
    // chute items
    st.chuteAnim.forEach(a=>{ if(a.t<0) return; const k=a.t/a.dur, b=a.b; const y=lerp(L.tipY||L.pitT, L.pitT+64, 0)+0; const yy=lerp(L.pitT-8,L.pitT+64,k); c.save(); c.translate(L.cx0,yy); c.scale(1-k*.5,1-k*.5); c.translate(-L.cx0,-yy); drawBody(Object.assign({},b,{x:L.cx0,y:yy,rot:b.rot+k*5}),t); c.restore(); });
    // pit glass glare
    c.fillStyle='rgba(255,255,255,.035)'; c.beginPath(); c.moveTo(L.px0+10,L.pitT+4); c.lineTo(L.px0+60,L.pitT+4); c.lineTo(L.px0+20,L.pitB-10); c.lineTo(L.px0+4,L.pitB-10); c.fill();
    // aim label
    if(st.aimLabel && st.phase==='play'){ const b=st.aimLabel; let lab, col; if(b.k==='f'){ lab=b.def.name; col=TAGS[b.def.tag].c; } else if(b.k==='b'){ lab=b.def.name+' (bug)'; col='#9cff7a'; } else { lab=b.def.name+': '+b.def.ab.name+' (free drop)'; col='#ffd24a'; }
      txt(lab,W/2+30,L.railY-8,11,col,'center','800',true); }
  }
  function drawBars(t){
    // top bar
    c.fillStyle='#0c0f22'; c.fillRect(0,0,W,L.stageT);
    const ty=L.sT; txt('F'+(st.floor+1)+'/'+FLOORS.length,10,ty+18,12,'#ffd24a','left','800'); txt(FLOOR_NAMES[st.floor],10,ty+32,9,'#8a93b5','left','700');
    const mx=74, my=ty+9, mw=190, mh=18; c.fillStyle='#070914'; Art.rr(c,mx,my,mw,mh,9); c.fill();
    const f=clamp(st.morale/st.maxMorale,0,1); c.fillStyle=f<0.3?'#ff4d4d':f<0.6?'#ffb340':'#4ed67a'; if(f>0) Art.rr(c,mx,my,Math.max(10,mw*f),mh,9),c.fill();
    if(st.shield>0){ c.fillStyle='rgba(127,209,255,.85)'; Art.rr(c,mx,my+mh-5,Math.min(mw,mw*st.shield/st.maxMorale),5,2.5); c.fill(); }
    Art.icon(c,'heart',mx+11,my+9,6.5,'#fff'); txt('Morale '+Math.max(0,Math.ceil(st.morale))+'/'+st.maxMorale,mx+mw/2+4,my+13,11,'#fff','center','800',true);
    if(st.shield>0) txt(st.shield,mx+mw+8,my+13,11,'#7fd1ff','left','800');
    // pause
    c.fillStyle='rgba(255,255,255,.1)'; Art.rr(c,W-44,ty+5,34,28,8); c.fill(); c.fillStyle='#e8ecff'; c.fillRect(W-33,ty+12,5,14); c.fillRect(W-24,ty+12,5,14);
    // bottom bar
    const by=L.barT; c.fillStyle='#0c0f22'; c.fillRect(0,by-8,W,H-by+8);
    txt('DROPS',12,by+12,9,'#8a93b5','left','800');
    for(let i=0;i<Math.min(st.dropsMax,16);i++){ const x=16+i*17, y=by+28, on=i<st.drops; c.fillStyle=on?'#ffd24a':'#2a3150'; c.beginPath(); c.arc(x,y,6,0,TAU); c.fill(); if(on){ c.fillStyle='rgba(255,255,255,.5)'; c.beginPath(); c.arc(x-2,y-2,2,0,TAU); c.fill(); } }
    if(st.dropsMax>12) {}
    // chain
    if(st.chain.n>0 && st.chain.tag){ const tg=TAGS[st.chain.tag]; txt('CHAIN',W-12,by+12,9,'#8a93b5','right','800'); txt(tg.n.toUpperCase()+' x'+st.chain.n,W-12,by+30,15,tg.c,'right','800'); }
    else txt('Chain: same type in a row',W-12,by+26,10,'#59627f','right','700');
    // perks row
    if(st.perks.length){ txt('PERKS '+st.perks.length,W/2,by+12,9,'#8a93b5','center','800'); for(let i=0;i<Math.min(st.perks.length,12);i++){ c.fillStyle='#ffd24a'; c.globalAlpha=.85; c.beginPath(); c.arc(W/2-((Math.min(st.perks.length,12)-1)*5)+i*10,by+28,3.2,0,TAU); c.fill(); c.globalAlpha=1; } }
  }
  function drawFx(t){
    // projectiles
    st.projs.forEach(p=>{ const k=p.t/p.dur, x=lerp(p.x0,p.x1,k), y=lerp(p.y0,p.y1,k)-Math.sin(k*Math.PI)*60; const b=p.b; drawBody(Object.assign({},b,{x,y,rot:b.rot+k*8,r:b.r*(1-k*.2)}),t); });
    st.parts.forEach(p=>{ const a=1-p.life/p.max; c.globalAlpha=Math.max(0,a); c.fillStyle=p.col; c.beginPath(); c.arc(p.x,p.y,p.size*a+.5,0,TAU); c.fill(); }); c.globalAlpha=1;
    st.pops.forEach(p=>{ const a=clamp(Math.min(p.t/0.08,(p.dur-p.t)/0.3),0,1); const sc=1+Math.max(0,0.35-p.t)*2; c.globalAlpha=a; c.save(); c.translate(p.x,p.y); c.scale(sc,sc); txt(p.txt,0,0,p.size,p.col,'center','900',true); c.restore(); c.globalAlpha=1; });
    // banner
    const b=st.banner; if(b){ const a=clamp(Math.min(b.t/0.18,(b.dur-b.t)/0.3),0,1); const slide=(1-clamp(b.t/0.22,0,1))*40; c.globalAlpha=a;
      const cy=b.small? L.stageT+L.stageH*0.34 : L.stageT+L.stageH*0.4; c.fillStyle='rgba(6,8,22,.78)'; c.fillRect(0,cy-26,W,b.l2?64:46);
      txt(b.l1,W/2+slide,cy+2,22,b.col,'center','900',true);
      if(b.l2){ const ls=wrap(b.l2,320,11); ls.slice(0,2).forEach((l,i)=>txt(l,W/2,cy+20+i*13,11,'#e8ecff','center','600')); } c.globalAlpha=1; }
  }
  R.layout = ()=>L;
  R.debug = { tryDrop:()=>tryDrop(), setX:(x)=>{ st.claw.x=clamp(x,L.px0+14,L.px1-14); }, aimTarget:()=>aimTarget() };
  return R;
})();
