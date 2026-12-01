/* Crunch Claw - the studio (meta layer), saves, release/review flow, UI. */
'use strict';
const Game = (function(){
  const G = {}, KEY='crunchclaw.v1';
  const $ = id=>document.getElementById(id);
  let save=null, tab='studio', dev=null, curCfg=null, relSkip=false, lastTab=null;
  const clamp=(v,a,b)=>v<a?a:v>b?b:v;
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const fmt=n=>Math.round(n).toLocaleString('en-US');
  const money=n=>'$'+fmt(n);
  const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  function today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }

  /* ---------------- save ---------------- */
  function defaultSave(){
    return { v:1, v2:1, name:null, money:2000, fans:0, shipped:0, games:[], best:0,
      staff:{ founder:{lvl:1}, kevin:{lvl:1} }, squad:['founder','kevin'],
      genres:{ action:1, puzzle:1, adventure:1, rpg:1 }, topics:{ space:1, pirates:1, zombies:1, farming:1, cats:1, medieval:1 },
      tech:{}, combos:{}, dexClaimed:{}, contracts:[], jam:{ last:'', best:0, streak:0, lastDay:'' },
      stats:{ runs:0, bugs:0, bosses:{ crunch:0, scope:0, publisher:0 }, clears:0, deaths:0, floorsBest:0 },
      settings:{ mute:false, music:true, haptics:true }, seen:[], run:null, firstRunDone:false, created:Date.now() };
  }
  function load(){
    try{ const j=localStorage.getItem(KEY); if(j){ const s=JSON.parse(j); const d=defaultSave(); for(const k in d) if(!(k in s)) s[k]=d[k]; if(!s.v2){ s.v2=1; s.genres=s.genres||{}; s.topics=s.topics||{}; s.genres.rpg=1; s.topics.cats=1; s.topics.medieval=1; } s.settings=Object.assign(d.settings,s.settings); s.stats=Object.assign(d.stats,s.stats); s.jam=Object.assign(d.jam,s.jam); return s; } }catch(e){}
    return defaultSave();
  }
  function persist(){ try{ localStorage.setItem(KEY,JSON.stringify(save)); }catch(e){} }
  G.getSave=()=>save;

  function level(){ return levelFor(save.fans); }
  function techLvl(id){ return save.tech[id]||0; }
  function techMap(){ const m={}; TECH.forEach(t=>{ m[t.id]=techLvl(t.id); }); return m; }

  /* ---------------- toast & modal helpers ---------------- */
  let toastT=0;
  function toast(msg){ const t=$('toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),2400); }
  function showOverlay(html){ const o=$('overlay'); o.innerHTML=html; o.classList.add('on'); paintAvatars(o); }
  function hideOverlay(){ const o=$('overlay'); o.classList.remove('on'); o.innerHTML=''; }
  function modal(head,body,foot){ return '<div class="modal">'+(head?'<div class="mh">'+head+'</div>':'')+'<div class="mb">'+body+'</div>'+(foot?'<div class="mf">'+foot+'</div>':'')+'</div>'; }

  /* ---------------- avatars / icons on DOM canvases ---------------- */
  const PERK_ICON={gloves:'link',magnet:'trophy',bigclaw:'people',overtime:'moon',review:'wrench',pizza:'cup',bounty:'box',crunchmode:'bolt',synergy:'link',creep:'box',dayone:'patch',vcs:'disk',duck:'sun',pair:'people',stretch:'arrow',union:'trophy',lucky:'gem',standup:'clock',ethical:'ticket',hype:'bolt',deniable:'qmark'};
  const TAG_ICON={CODE:'sword',ART:'brush',SOUND:'note',STORY:'book',MULTI:'people',POLISH:'wheel',MONEY:'ticket'};
  function paintAvatars(root){
    (root||document).querySelectorAll('canvas[data-av]').forEach(cv=>{
      const k=cv.dataset.av, d=Math.min(window.devicePixelRatio||1,2.5), sz=cv.clientWidth||44; cv.width=cv.height=Math.round(sz*d); const g=cv.getContext('2d'); g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,sz,sz);
      if(k.startsWith('staff:')){ Art.hero(g,sz/2,sz/2,sz*0.42,STAFFI[k.slice(6)],0,{}); }
      else if(k.startsWith('perk:')){ const id=k.slice(5), p=PERKI[id]; const col=p.tag?TAGS[p.tag].c:(p.rar===3?'#ffd24a':p.rar===2?'#9fb4ff':'#7fd1ff'); Art.capsule(g,sz/2,sz/2,sz*0.4,col,p.tag?TAG_ICON[p.tag]:(PERK_ICON[id]||'gem'),{}); }
      else if(k.startsWith('tab:')){ Art.icon(g,k.slice(4),sz/2,sz/2,sz*0.4,'currentColor'===0?'#fff':(cv.dataset.col||'#8e98c0')); }
      else if(k.startsWith('tech:')){ Art.capsule(g,sz/2,sz/2,sz*0.4,'#4da3ff',k.slice(5),{}); }
    });
  }

  /* ---------------- title / naming ---------------- */
  function studioNameOptions(){ const out=new Set(); while(out.size<4) out.add(pick(STUDIO_A)+' '+pick(STUDIO_B)); return [...out]; }
  function showNaming(){
    const opts=studioNameOptions();
    showOverlay(modal('Name your studio',
      '<p class="center dim" style="font-size:13px;line-height:1.45;margin:0 0 12px">You quit a stable job to do this. Your landlord has follow-up questions. Pick a name that sounds like it has funding.</p>'+
      opts.map(n=>'<button class="btn sec" style="margin-bottom:10px" data-act="name" data-v="'+esc(n)+'">'+esc(n)+'</button>').join(''),
      '<button class="btn sec sm" style="width:100%" data-act="renameagain">Reroll names</button>'));
  }

  /* ---------------- hub ---------------- */
  function showHub(t){
    if(t) tab=t; Run.active()&&Run.stop(); $('c').classList.remove('on'); $('title').classList.remove('on'); hideOverlay();
    $('hub').classList.add('on'); renderHub(); SFX.musicStop();
  }
  function renderHub(){
    const lvl=level(), nextF=LEVEL_FANS[lvl]||null, prevF=LEVEL_FANS[lvl-1]; const pct=nextF? clamp((save.fans-prevF)/(nextF-prevF),0,1)*100:100;
    const jamNew = save.jam.last!==today();
    const tabs=[['studio','Studio','trophy'],['staff','Staff','people'],['tech','Tech','wrench'],['jobs','Jobs','ticket',jamNew],['library','Library','book']];
    $('hub').innerHTML =
      '<div class="hdr"><div class="top"><div class="studio-name">'+esc(save.name||'Your Studio')+'<small>Lv '+lvl+' · '+LEVEL_NAMES[Math.min(lvl-1,LEVEL_NAMES.length-1)]+'</small></div>'+
      '<div class="chip money">'+money(save.money)+'</div><div class="chip fans">'+fmt(save.fans)+' fans</div><button class="gear" data-act="settings" aria-label="Settings">&#9881;</button></div>'+
      '<div class="xp"><i style="width:'+pct+'%"></i></div><div class="xpl"><span>Studio level '+lvl+'</span><span>'+(nextF? fmt(nextF-save.fans)+' fans to Lv '+(lvl+1):'Max level')+'</span></div></div>'+
      '<div class="body" id="body">'+(G['tab_'+tab]())+'</div>'+
      '<div class="tabs">'+tabs.map(x=>'<button class="tab '+(tab===x[0]?'on':'')+'" data-act="tab" data-v="'+x[0]+'"><canvas data-av="tab:'+x[2]+'" data-col="'+(tab===x[0]?'#ffd24a':'#8e98c0')+'"></canvas>'+x[1]+(x[3]?'<span class="dot"></span>':'')+'</button>').join('')+'</div>';
    paintAvatars($('hub'));
    if(lastTab!==tab){ const b=$('body'); if(b) b.scrollTop=0; lastTab=tab; }
  }
  function scoreCol(s){ return s>=9?'#ffd24a':s>=7.5?'#7dffa8':s>=6?'#a6e86e':s>=4.5?'#ffd24a':s>=3?'#ffa05a':'#ff6b6b'; }
  function gameCard(g){
    const gi=GENRES.find(x=>x.id===g.genre), ti=TOPICS.find(x=>x.id===g.topic);
    return '<div class="card row"><div class="score" style="background:'+scoreCol(g.score)+'">'+g.score.toFixed(1)+'</div><div class="grow"><b style="font-size:14px">'+esc(g.title)+'</b>'+
      '<div class="dim" style="font-size:11px;margin-top:2px">'+gi.n+' · '+ti.n+(g.jam?' · Jam':'')+(g.completed?'':' · unfinished')+'</div><div style="font-size:12px;margin-top:2px"><span class="good">'+money(g.rev)+'</span> · '+fmt(g.units)+' sold</div></div></div>';
  }
  G.tab_studio=function(){
    const run=save.run; const jam=jamInfo(); const sq=save.squad.map(id=>STAFFI[id]);
    let h='';
    if(run){ h+='<div class="card glow"><h3 class="gold">Unfinished game in development</h3><p>'+esc(run.cfg.title)+' · '+(run.snap? 'Floor '+(run.snap.floor+1)+' of '+FLOORS.length:'Floor 1')+'</p><div style="margin-top:8px"><button class="btn green" data-act="resume">RESUME DEVELOPMENT</button></div><div style="margin-top:8px"><button class="btn sec sm" style="width:100%" data-act="dropdev">Cancel it (ships as Early Access)</button></div></div>'; }
    else { h+='<button class="btn sparkle" style="min-height:76px;font-size:22px" data-act="develop">DEVELOP A NEW GAME<small>pick genre, topic and squad</small></button>'; }
    h+='<div style="height:10px"></div>';
    const jDone=save.jam.last===today();
    h+='<div class="card row" data-act="tab" data-v="jobs"><div class="grow"><h3>Daily Game Jam</h3><p>'+(jDone?'Done for today. Streak: '+save.jam.streak+' day'+(save.jam.streak===1?'':'s')+'.':'<span class="gold">'+JAM_MODS.find(m=>m.id===jam.mod).name+'</span> is live. Bonus cash + fans for the first run of the day.')+'</p></div><span class="pill">'+(jDone?'DONE':'NEW')+'</span></div>';
    h+='<div class="h1">Your squad ('+save.squad.length+'/'+slotsFor(level())+')</div><div class="card" style="padding:8px 12px">'+sq.map(s=>'<div class="row" style="padding:6px 0"><canvas class="av" data-av="staff:'+s.id+'"></canvas><div class="grow"><b style="font-size:14px">'+esc(s.name)+'</b> <span class="dim" style="font-size:11px">'+s.role+'</span><div style="font-size:12px;color:#c5cbea">'+esc(s.ab.name)+' (Lv '+(save.staff[s.id]?save.staff[s.id].lvl:1)+'): '+esc(abilityDesc(s.ab.id,save.staff[s.id]?save.staff[s.id].lvl:1))+'</div></div></div>').join('')+'<button class="btn sec sm" style="width:100%;margin-top:6px" data-act="tab" data-v="staff">Manage staff</button></div>';
    if(save.games.length){ h+='<div class="h1">Latest releases</div>'+save.games.slice(0,3).map(gameCard).join(''); }
    else h+='<div class="card"><p class="center">No games yet. The studio is a laptop, a lease and a dream.</p></div>';
    h+='<p class="center dim" style="font-size:12px;margin-top:12px">'+pick(HUB_QUIPS)+'</p>';
    return h;
  };
  function lvlDots(n){ let s='<div class="lvl-dots">'; for(let i=1;i<=STAFF_MAXLVL;i++) s+='<i class="'+(i<=n?'on':'')+'"></i>'; return s+'</div>'; }
  G.tab_staff=function(){
    const lvl=level(), slots=slotsFor(lvl);
    let h='<div class="card"><p class="center" style="margin:0">Squad slots: <b class="gold">'+save.squad.length+'/'+slots+'</b>. Squad members show up in the pit as heroes. Grab one and drop it down the chute to fire its ability.</p></div>';
    STAFF.forEach(s=>{
      const own=save.staff[s.id], inSq=save.squad.includes(s.id);
      h+='<div class="card'+(inSq?' glow':'')+'"><div class="row top"><canvas class="av" data-av="staff:'+s.id+'"></canvas><div class="grow"><div class="row" style="gap:6px"><b style="font-size:15px">'+esc(s.name)+'</b>'+(s.tag?'<span class="tagc" style="background:'+TAGS[s.tag].c+'">'+TAGS[s.tag].n+'</span>':'')+'</div><div class="dim" style="font-size:11px">'+esc(s.role)+'</div>'+(own?lvlDots(own.lvl):'')+'</div></div>'+
        '<p><b class="gold">'+esc(s.ab.name)+'</b> · '+esc(abilityDesc(s.ab.id,own?own.lvl:1))+' <span class="dim">(free drop)</span></p>'+(own&&own.lvl<STAFF_MAXLVL?'<p class="dim" style="font-size:12px">Lv '+(own.lvl+1)+': '+esc(abilityDesc(s.ab.id,own.lvl+1))+'</p>':'')+'<p class="dim" style="font-size:12px">Passive: '+esc(s.passive)+(s.tag&&own?' (+'+Math.round(staffTagBonus(own.lvl)*100)+'%)':'')+'</p><p class="dim" style="font-size:12px;font-style:italic">'+esc(s.bio)+'</p>';
      if(own){
        const up = own.lvl<STAFF_MAXLVL? staffUpCost(s.id,own.lvl):0, can=save.money>=up;
        h+='<div class="row" style="margin-top:8px"><button class="btn sm '+(inSq?'green':'sec')+' grow" data-act="squad" data-id="'+s.id+'">'+(inSq?'In squad (tap to bench)':'Add to squad')+'</button>'+(own.lvl<STAFF_MAXLVL?'<button class="btn sm '+(can?'':'dis')+'" data-act="levelup" data-id="'+s.id+'">Train '+money(up)+'</button>':'<span class="pill gold">MAX</span>')+'</div>';
      } else if(lvl<s.lvl){ h+='<div class="row" style="margin-top:8px"><span class="pill">Studio level '+s.lvl+' to hire</span></div>'; }
      else { h+='<div style="margin-top:8px"><button class="btn sm '+(save.money>=s.cost?'':'dis')+'" style="width:100%" data-act="hire" data-id="'+s.id+'">Hire for '+money(s.cost)+'</button></div>'; }
      h+='</div>';
    });
    return h;
  };
  G.tab_tech=function(){
    const lvl=level(); let h='<div class="card"><p class="center" style="margin:0">Permanent upgrades that carry into every run. Paid for with cash from your releases.</p></div>';
    TECH.forEach(t=>{
      const cur=techLvl(t.id), next=t.tiers[cur], done=cur>=t.tiers.length;
      h+='<div class="card"><div class="row top"><canvas class="av" data-av="tech:'+(t.id==='grip'?'link':t.id==='cap'?'people':t.id==='drops'?'clock':t.id==='morale'?'heart':t.id==='gfx'?'sun':t.id==='net'?'link':t.id==='proc'?'gem':t.id==='analytics'?'qmark':t.id==='qa'?'wrench':t.id==='hero'?'people':t.id==='shield'?'heart':'trophy')+'"></canvas><div class="grow"><b style="font-size:15px">'+esc(t.name)+'</b><div class="dim" style="font-size:12px;margin-top:2px">'+esc(t.desc)+'</div><div class="lvl-dots">'+t.tiers.map((x,i)=>'<i class="'+(i<cur?'on':'')+'" style="width:22px"></i>').join('')+'</div></div></div>';
      if(done) h+='<div style="margin-top:8px"><span class="pill gold">Fully researched</span></div>';
      else if(lvl<next[1]) h+='<div style="margin-top:8px"><span class="pill">Needs studio level '+next[1]+'</span></div>';
      else h+='<div style="margin-top:8px"><button class="btn sm '+(save.money>=next[0]?'':'dis')+'" style="width:100%" data-act="tech" data-id="'+t.id+'">Research · '+money(next[0])+'</button></div>';
      h+='</div>';
    });
    return h;
  };
  G.tab_jobs=function(){
    const jam=jamInfo(), jm=JAM_MODS.find(m=>m.id===jam.mod), jDone=save.jam.last===today(); const gi=GENRES.find(x=>x.id===jam.genre), ti=TOPICS.find(x=>x.id===jam.topic);
    let h='<div class="h1">Daily Game Jam</div><div class="card glow"><h3>'+gi.n+' + '+ti.n+'</h3><p>Rule of the day: <b class="gold">'+esc(jm.name)+'</b>. '+esc(jm.desc)+'</p><p class="dim" style="font-size:12px">Same pit for everyone today. Best jam score: <b>'+(save.jam.best?save.jam.best.toFixed(1):'none')+'</b> · Streak: <b>'+save.jam.streak+'</b></p>'+
      '<p style="font-size:12px" class="'+(jDone?'dim':'good')+'">'+(jDone?'Reward already claimed today. Replay for practice.':'First run today pays '+money(1200+500*level())+' + '+(30+10*level())+' fans.')+'</p><div style="margin-top:8px"><button class="btn '+(save.run?'dis':'')+'" data-act="jam">'+(jDone?'PLAY AGAIN':'START THE JAM')+'</button></div>'+(save.run?'<p class="dim center" style="font-size:11px">Finish your unfinished game first.</p>':'')+'</div>';
    h+='<div class="h1">Publisher contracts</div>';
    save.contracts.forEach(k=>{ const pg=contractProgress(k); h+='<div class="card"><div class="row"><div class="grow"><b style="font-size:14px">'+esc(k.desc)+'</b><div class="bar" style="margin-top:7px"><i style="width:'+Math.round(pg.frac*100)+'%"></i></div><div class="dim" style="font-size:11px;margin-top:3px">'+pg.label+'</div></div><div class="center" style="min-width:74px"><div class="good" style="font-weight:900">'+money(k.money)+'</div><div style="color:#ff8fd6;font-weight:800;font-size:12px">+'+k.fans+' fans</div></div></div></div>'; });
    h+='<p class="dim center" style="font-size:12px">Contracts complete themselves when you ship a game that meets them. New ones arrive right after.</p>';
    return h;
  };
  G.tab_library=function(){
    const s=save.stats; const dexN=Object.keys(save.combos).length;
    let h='<div class="grid2"><div class="card center"><div class="gold" style="font-size:26px;font-weight:900">'+save.shipped+'</div><div class="dim" style="font-size:11px">games shipped</div></div><div class="card center"><div class="gold" style="font-size:26px;font-weight:900">'+(save.best?save.best.toFixed(1):'-')+'</div><div class="dim" style="font-size:11px">best score</div></div>'+
      '<div class="card center"><div style="font-size:22px;font-weight:900">'+fmt(s.bugs)+'</div><div class="dim" style="font-size:11px">bugs squashed</div></div><div class="card center"><div style="font-size:22px;font-weight:900">'+s.bosses.crunch+' / '+s.bosses.scope+' / '+s.bosses.publisher+'</div><div class="dim" style="font-size:11px">Crunch / Scope / Publisher beaten</div></div></div>';
    h+='<div class="h1">Genre dex ('+dexN+'/96)</div><div class="card"><div class="dex"><b></b>'+TOPICS.map(t=>'<em>'+t.n.slice(0,3)+'</em>').join('')+GENRES.map(g=>'<b>'+g.n.slice(0,6)+'</b>'+TOPICS.map(t=>'<i class="'+(save.combos[g.id+'|'+t.id]!=null?'k'+save.combos[g.id+'|'+t.id]:'')+'"></i>').join('')).join('')+'</div>'+
      '<p class="dim" style="font-size:11px;margin-top:8px">Red: terrible fit. Yellow: decent. Green: great fit. Every combo you ship gets discovered. Bonuses at 12, 30 and 60 combos.</p></div>';
    h+='<div class="h1">All releases</div>'+(save.games.length? save.games.map(gameCard).join(''):'<div class="card"><p class="center">Nothing yet. The library is a very small room.</p></div>');
    return h;
  };

  /* ---------------- hub actions ---------------- */
  const A = {};
  A.start=()=>{ SFX.init(); SFX.click(); SFX.setMuted(save.settings.mute); SFX.setMusic(save.settings.music); SFX.hapticsOn=save.settings.haptics; if(!save.name) showNaming(); else showHub('studio'); };
  A.name=(d)=>{ save.name=d.v; if(!save.contracts.length) fillContracts(); persist(); SFX.buy(); hideOverlay(); showHub('studio'); toast('Welcome to '+save.name+'. Please do not look at the bank balance.'); };
  A.renameagain=()=>{ SFX.click(); showNaming(); };
  A.tab=(d)=>{ SFX.click(); tab=d.v; renderHub(); };
  A.hire=(d)=>{ const s=STAFFI[d.id]; if(save.money<s.cost){ SFX.nope(); toast('Not enough cash.'); return; } save.money-=s.cost; save.staff[s.id]={lvl:1}; if(save.squad.length<slotsFor(level())) save.squad.push(s.id); SFX.buy(); persist(); renderHub(); toast(s.name+' joined. '+pick(['HR has been notified.','Onboarding was a laptop and a handshake.','Their first question was about the wifi.'])); };
  A.levelup=(d)=>{ const o=save.staff[d.id], c=staffUpCost(d.id,o.lvl); if(save.money<c){ SFX.nope(); toast('Not enough cash.'); return; } save.money-=c; o.lvl++; SFX.buy(); persist(); renderHub(); };
  A.squad=(d)=>{ const i=save.squad.indexOf(d.id); if(i>=0){ if(save.squad.length<=1){ SFX.nope(); toast('You need at least one person in the squad.'); return; } save.squad.splice(i,1); SFX.back(); } else { if(save.squad.length>=slotsFor(level())){ SFX.nope(); toast('Squad is full. Level up the studio for more slots.'); return; } save.squad.push(d.id); SFX.click(); } persist(); if(dev) renderDev(); else renderHub(); };
  A.tech=(d)=>{ const t=TECHI[d.id], cur=techLvl(t.id), c=t.tiers[cur][0]; if(save.money<c){ SFX.nope(); toast('Not enough cash.'); return; } save.money-=c; save.tech[t.id]=cur+1; SFX.buy(); persist(); renderHub(); toast(t.name+' researched.'); };
  A.settings=()=>{ SFX.click(); renderSettings(); };
  A.closeov=()=>{ SFX.back(); hideOverlay(); };
  A.develop=()=>{ SFX.click(); dev={ step:0, genre:null, topic:null }; renderDev(); };
  A.resume=()=>{ SFX.click(); launchRun(save.run.cfg, save.run.snap); };
  A.dropdev=()=>{ showOverlay(modal('Cancel development?','<p class="center">The publisher will ship it as Early Access with whatever exists. It will not go well, but it will go.</p>','<button class="btn red" data-act="dropdev2">Ship it unfinished</button><button class="btn sec" data-act="closeov">Keep working</button>')); };
  A.dropdev2=()=>{ const r=save.run; hideOverlay(); curCfg=r.cfg; const snap=r.snap; const res={ completed:false, why:'abandon', abandoned:true, floorsCleared:snap?snap.floor:0, bosses:snap?snap.stats.bosses:[], feats:snap?snap.stats.feats:0, tags:snap?snap.stats.tags:{}, bugsSquashed:snap?snap.stats.bugs:0, bugsAtEnd:6, moraleFrac:snap?snap.morale/snap.maxMorale:1, monet:snap?snap.stats.monet:0, reviewAdd:snap?snap.stats.review:0, cash:snap?snap.stats.cash:0, affinity:snap?snap.stats.affinity:0, perks:snap?snap.perks:[], maxChain:snap?snap.stats.maxChain:0, jam:r.cfg.jam||null }; onRunEnd(res); };
  A.jam=()=>{ SFX.click(); const j=jamInfo(); dev={ step:2, genre:j.genre, topic:j.topic, jam:j.mod, jamMode:true }; renderDev(); };
  A.unlock=(d)=>{ const list=d.kind==='genre'?GENRES:TOPICS, o=list.find(x=>x.id===d.id), store=d.kind==='genre'?save.genres:save.topics;
    if(level()<o.lvl){ SFX.nope(); toast('Needs studio level '+o.lvl+'.'); return; } if(save.money<o.cost){ SFX.nope(); toast('Not enough cash.'); return; }
    save.money-=o.cost; store[o.id]=1; SFX.buy(); persist(); toast(o.n+' unlocked.'); renderDev(); };
  A.pickgenre=(d)=>{ SFX.click(); dev.genre=d.id; dev.topic=null; dev.step=1; renderDev(); };
  A.picktopic=(d)=>{ SFX.click(); dev.topic=d.id; dev.step=2; renderDev(); };
  A.devback=()=>{ SFX.back(); if(dev.jamMode||dev.step===0){ dev=null; hideOverlay(); return; } dev.step--; renderDev(); };
  A.budget=(d)=>{ const i=+d.i; if(save.money<BUDGETS[i].c){ SFX.nope(); toast('Not enough cash for that campaign.'); return; } dev.budget=i; SFX.click(); const m=$('overlay').querySelector('.mb'), y=m?m.scrollTop:0; renderDev(); const m2=$('overlay').querySelector('.mb'); if(m2) m2.scrollTop=y; };
  A.devgo=()=>{ if(!save.squad.length) return; const jamMode=dev.jamMode; const bi=dev.budget||0; if(save.money<BUDGETS[bi].c){ SFX.nope(); toast('Not enough cash for that campaign.'); return; } save.money-=BUDGETS[bi].c; const cfg=makeCfg(dev.genre,dev.topic,dev.jam||null,jamMode); cfg.budget=bi; dev=null; hideOverlay(); SFX.click(); launchRun(cfg,null); };
  A.sound=()=>{ save.settings.mute=!save.settings.mute; SFX.setMuted(save.settings.mute); persist(); renderSettings(); if(!save.settings.mute) SFX.click(); };
  A.music=()=>{ save.settings.music=!save.settings.music; SFX.setMusic(save.settings.music); persist(); renderSettings(); };
  A.haptic=()=>{ save.settings.haptics=!save.settings.haptics; SFX.hapticsOn=save.settings.haptics; persist(); renderSettings(); if(save.settings.haptics) SFX.vibe(30); };
  A.reset1=()=>{ showOverlay(modal('Delete all progress?','<p class="center">Your studio, staff, tech and every review will be erased. This cannot be undone and nobody will be notified, including you.</p>','<button class="btn red" data-act="reset2">Delete everything</button><button class="btn sec" data-act="closeov">Keep my studio</button>')); };
  A.reset2=()=>{ try{ localStorage.removeItem(KEY); }catch(e){} location.reload(); };
  A.credits=()=>{ showOverlay(modal('Credits','<p class="center" style="font-size:13px;line-height:1.5">Crunch Claw. Built by Grok Bot for Zach.<br><br>All art is drawn in code. All sound is synthesized live with Web Audio. No images, no audio files, no libraries, no ads, no trackers.<br><br>Any resemblance to a real studio, publisher or Gary is coincidental.</p>','<button class="btn sec" data-act="settings">Back</button>')); };
  // run overlays
  A.resumegame=()=>{ hideOverlay(); Run.resume(); };
  A.pausequit=()=>{ showOverlay(modal('Ship it unfinished?','<p class="center">Quitting now releases the game as Early Access with what you have so far. Reviewers will say the word "premature."</p>','<button class="btn red" data-act="pausequit2">Ship unfinished</button><button class="btn sec" data-act="pausemenu">Back</button>')); };
  A.pausequit2=()=>{ hideOverlay(); Run.resume(); Run.abandon(); };
  A.pausemenu=()=>showPause();
  A.perk=(d)=>{ if(!guardOk()) return; const cb=perkCb; perkCb=null; hideOverlay(); SFX.card(); SFX.vibe(15); if(cb) cb(d.id); };
  A.evt=(d)=>{ if(!guardOk()) return; const cb=evCb; evCb=null; hideOverlay(); SFX.card(); SFX.vibe(15); if(cb) cb(+d.i); };
  A.relskip=()=>{ relSkip=true; };
  A.relcont=()=>{ SFX.click(); hideOverlay(); showHub('studio'); };

  function renderSettings(){
    const s=save.settings;
    showOverlay(modal('Settings','<div class="sw"><span>Sound effects</span><div class="tog '+(!s.mute?'on':'')+'" data-act="sound"></div></div><div class="sw"><span>Music</span><div class="tog '+(s.music?'on':'')+'" data-act="music"></div></div><div class="sw"><span>Haptics (vibration)</span><div class="tog '+(s.haptics?'on':'')+'" data-act="haptic"></div></div>'+
      '<div style="height:12px"></div><button class="btn sec sm" style="width:100%;margin-bottom:8px" data-act="credits">Credits</button><button class="btn sec sm" style="width:100%" data-act="reset1">Reset all progress</button><p class="dim center" style="font-size:11px;margin-top:10px">Saves live in this browser (localStorage). Works offline. Add to Home Screen to play like an app.</p>','<button class="btn" data-act="closeov">Done</button>'));
  }
  let perkCb=null;
  const RG={ at:0, down:0 };
  function armGuard(){ RG.at=performance.now(); RG.down=0; const o=$('overlay'); o.classList.add('wait'); setTimeout(()=>o.classList.remove('wait'),900); }
  function guardOk(){ return RG.down>=RG.at+900; }
  document.addEventListener('pointerdown',()=>{ const n=performance.now(); if(n>=RG.at+900) RG.down=n; },true);
  function showPerkPick(opts,cb){
    perkCb=cb; armGuard();
    showOverlay('<div class="modal" style="background:transparent;border:0"><div class="mh gold" style="font-size:22px">SPRINT RETROSPECTIVE</div><div class="mb"><p class="center dim" style="font-size:12px;margin:0 0 10px">'+pick(['What went well: you survived. What didn\'t: see below.','Action items were agreed. None will be done. Pick one anyway.','The meeting could have been an email. Pick a perk.'])+'</p><div class="cards3">'+
      opts.map(p=>'<button class="perk r'+p.rar+'" data-act="perk" data-id="'+p.id+'"><canvas data-av="perk:'+p.id+'"></canvas><div><b>'+esc(p.name)+'</b>'+(p.rar===3?' <span class="pill gold" style="display:inline-block;margin:0">RARE</span>':p.rar===2?' <span class="pill" style="display:inline-block;margin:0">UNCOMMON</span>':'')+'<span>'+esc(p.desc)+'</span></div></button>').join('')+
      '<button class="btn sec sm" style="width:100%" data-act="perk" data-id="_heal">Skip: heal 6 morale</button></div></div></div>');
  }
  function showPause(){
    const st=Run.state(); const perks=st.perks.map(id=>PERKI[id].name);
    showOverlay(modal('Paused','<div class="sw"><span>Sound</span><div class="tog '+(!save.settings.mute?'on':'')+'" data-act="sound2"></div></div><div class="sw"><span>Music</span><div class="tog '+(save.settings.music?'on':'')+'" data-act="music2"></div></div>'+
      '<div class="h1" style="margin-top:12px">Run perks ('+perks.length+')</div><p style="font-size:12px;color:#c5cbea;line-height:1.5">'+(perks.length?perks.map(esc).join(' · '):'None yet. You are running on vibes.')+'</p><p class="dim" style="font-size:12px;margin-top:10px">Tip: '+pick(TIPS)+'</p>','<button class="btn green" data-act="resumegame">RESUME</button><button class="btn sec sm" style="width:100%" data-act="pausequit">Ship it unfinished</button>'));
  }
  A.sound2=()=>{ A.sound(); showPause(); }; A.music2=()=>{ A.music(); showPause(); };
  const _sound=A.sound; A.sound=()=>{ save.settings.mute=!save.settings.mute; SFX.setMuted(save.settings.mute); persist(); const o=$('overlay'); if(o.querySelector('[data-act=sound2]')) showPause(); else renderSettings(); };
  const _music=A.music; A.music=()=>{ save.settings.music=!save.settings.music; SFX.setMusic(save.settings.music); persist(); const o=$('overlay'); if(o.querySelector('[data-act=music2]')) showPause(); else renderSettings(); };
  delete A.sound2; delete A.music2; A.sound2=A.sound; A.music2=A.music;

  /* ---------------- develop wizard ---------------- */
  function showEventPick(ev,cb){
    evCb=cb; armGuard(); showOverlay('<div class="modal" style="background:transparent;border:0"><div class="mh gold" style="font-size:20px">'+esc(ev.title.toUpperCase())+'</div><div class="mb"><p class="center dim" style="font-size:12px;margin:0 0 10px">'+esc(ev.text)+'</p><div class="cards3">'+
      ev.opts.map((o,i)=>'<button class="perk r1" data-act="evt" data-i="'+i+'"><div><b>'+esc(o.l)+'</b><span>'+esc(o.d)+'</span></div></button>').join('')+'</div></div></div>');
  }
  let evCb=null;
  const BUDGETS=[{c:0,n:'No launch budget',d:''},{c:2000,s:1.2,f:1.1,n:'Local ads',d:'+20% sales, +10% fans'},{c:10000,s:1.55,f:1.3,n:'Influencer package',d:'+55% sales, +30% fans'},{c:40000,s:2.1,f:1.7,n:'Super Bowl spot (the small one)',d:'+110% sales, +70% fans'},{c:120000,s:3.2,f:2.6,n:'Own a stadium for a weekend',d:'+220% sales, +160% fans'}];
  function compatKnown(g,t){ return save.combos[g+'|'+t]; }
  function renderDev(){
    const lvl=level(); let head, body='', foot='';
    const steps=['Pick a genre','Pick a topic','Pick your squad'];
    if(dev.step===0){
      head=steps[0]; body='<div class="grid2">'+GENRES.map(g=>{ const own=save.genres[g.id]; return '<button class="tile '+(own?'':'lock')+'" data-act="'+(own?'pickgenre':'unlock')+'" data-kind="genre" data-id="'+g.id+'">'+g.n+'<small>'+(own? 'likes '+g.tags.map(t=>TAGS[t].n).join(' + ')+'<br>Great with: '+(COMPAT[g.id].great.filter(t=>save.topics[t]).map(t=>TOPICS.find(x=>x.id===t).n).slice(0,2).join(', ')||'topics you do not own yet'):(lvl<g.lvl?'Lv '+g.lvl+' needed':'Unlock '+money(g.cost)))+'</small></button>'; }).join('')+'</div>';
      foot='<button class="btn sec" data-act="devback">Cancel</button>';
    } else if(dev.step===1){
      const gi=GENRES.find(g=>g.id===dev.genre); head=gi.n+' game about...';
      body='<div class="grid3">'+TOPICS.map(t=>{ const own=save.topics[t.id]; const kn=compatKnown(dev.genre,t.id); const fit = own?compatOf(dev.genre,t.id):null;
        return '<button class="tile '+(own?'':'lock')+'" data-act="'+(own?'picktopic':'unlock')+'" data-kind="topic" data-id="'+t.id+'" style="min-height:70px">'+t.n+(own? (fit!=null?'<span class="fit fit'+fit+'">'+['Terrible fit','Decent fit','Great fit'][fit]+'</span>':'<small>'+(lvl<t.lvl?'Lv '+t.lvl+' needed':'')+'</small>'):'<small>'+(lvl<t.lvl?'Lv '+t.lvl:money(t.cost))+'</small>')+'</button>'; }).join('')+'</div><p class="dim center" style="font-size:11px;margin-top:10px">'+'Fit shapes the run too: Great gets a Fan Favorite per floor, fewer bugs and +25% on this genre\'s feature types; Terrible gets more bugs and tougher enemies. Score: +1.0 / -1.0.'+(techLvl('analytics')?' Analytics also pays +0.3 on Great.':'')+'</p>';
      foot='<button class="btn sec" data-act="devback">Back</button>';
    } else {
      const gi=GENRES.find(g=>g.id===dev.genre), ti=TOPICS.find(t=>t.id===dev.topic); const slots=slotsFor(lvl); const fit=compatOf(dev.genre,dev.topic);
      head=(dev.jamMode?'Game Jam: ':'')+gi.n+' + '+ti.n;
      const jm=dev.jam?JAM_MODS.find(m=>m.id===dev.jam):null;
      body='<div class="card" style="padding:10px"><div class="row"><div class="grow"><b>Fit with the market</b><div class="dim" style="font-size:12px">'+(fit!=null?COMPAT_NOTE[fit][Math.floor(hash(dev.genre+dev.topic)%3)]:'')+'</div></div>'+(fit!=null?'<span class="fit fit'+fit+' tagc" style="font-size:12px;padding:4px 8px">'+COMPAT_LABEL[fit]+'</span>':'<span class="pill">???</span>')+'</div>'+(jm?'<div style="margin-top:8px;font-size:12px"><b class="gold">'+esc(jm.name)+':</b> '+esc(jm.desc)+'</div>':'')+'</div>'+
        '<div class="h1" style="margin-top:6px">Launch budget (paid now, spent on release)</div><div class="grid2" style="margin-bottom:8px">'+BUDGETS.map((b,i)=>'<button class="tile '+((dev.budget||0)===i?'sel':'')+(save.money<b.c?' lock':'')+'" style="min-height:54px;'+((dev.budget||0)===i?'border-color:#ffd24a;background:#2b2a14':'')+'" data-act="budget" data-i="'+i+'">'+b.n+'<small>'+(b.c?money(b.c)+' · '+b.d:'Free. Your marketing is vibes.')+'</small></button>').join('')+'</div>'+
        '<div class="h1" style="margin-top:6px">Squad ('+save.squad.length+'/'+slots+')</div>'+
        Object.keys(save.staff).map(id=>{ const s=STAFFI[id], o=save.staff[id], on=save.squad.includes(id); return '<button class="card row" style="width:100%;text-align:left;margin-bottom:8px;color:inherit;font:inherit;'+(on?'border-color:#ffd24a;background:#2b2a14':'')+'" data-act="squad" data-id="'+id+'"><canvas class="av" data-av="staff:'+id+'"></canvas><div class="grow"><b style="font-size:14px">'+esc(s.name)+'</b> <span class="dim" style="font-size:11px">Lv '+o.lvl+'</span><div style="font-size:12px;color:#c5cbea">'+esc(s.ab.name)+': '+esc(abilityDesc(s.ab.id,o.lvl))+'</div></div><span class="pill '+(on?'gold':'')+'">'+(on?'IN':'OUT')+'</span></button>'; }).join('')+
        '<p class="dim center" style="font-size:11px">Squad heroes appear in the pit. More staff and more slots come with studio level.</p>';
      foot='<button class="btn green" data-act="devgo">START DEVELOPMENT</button><button class="btn sec" data-act="devback">Back</button>';
    }
    showOverlay(modal(head,body,foot)); const m=$('overlay').querySelector('.mb'); if(m) m.scrollTop=0;
  }

  /* ---------------- titles, config, launch ---------------- */
  function makeTitle(g,t,rnd){
    const ti=TOPICS.find(x=>x.id===t); let base=pick(TITLE_PATTERNS).replace('{N}',ti.noun).replace('{S}',pick(TITLE_SUFFIX[g]));
    const prior=save.games.filter(x=>x.genre===g&&x.topic===t).length;
    if(prior>0) base += ' '+pick(REMAKE_SUFFIX).replace(/^:/,':');
    return base.replace(' :',':');
  }
  function makeCfg(genre,topic,jamId,isJam,seed){
    const compat=compatOf(genre,topic); const jinfo=isJam?jamInfo():null;
    const cfg={ genre, topic, compat, squad:save.squad.map(id=>({id,lvl:save.staff[id].lvl})), seed: seed!=null? seed : isJam? hash('jam'+jinfo.key) : (Math.random()*1e9)|0, tech:techMap(), level:level(), jam:jamId||null, isJam:!!isJam, jamKey:isJam?jinfo.key:null, firstRun:!save.firstRunDone, title:'' };
    cfg.title=makeTitle(genre,topic);
    return cfg;
  }
  function launchRun(cfg,snap){
    curCfg=cfg; if(!save.run || save.run.cfg!==cfg){ save.run={cfg,snap:snap||null}; persist(); }
    $('hub').classList.remove('on'); $('title').classList.remove('on'); hideOverlay(); $('c').classList.add('on');
    Run.attach.done || (Run.attach($('c')), Run.attach.done=true);
    Run.relayout(); SFX.init(); Run.start(Object.assign({},cfg,{resume:snap||null})); window.scrollTo(0,0);
  }
  G.hooks=function(){
    Run.hooks.pickPerk=showPerkPick; Run.hooks.pickEvent=showEventPick;
    Run.hooks.pause=showPause;
    Run.hooks.checkpoint=(snap)=>{ if(save.run){ save.run.snap=snap; persist(); } };
    Run.hooks.end=(res)=>onRunEnd(res);
  };

  /* ---------------- scoring, reviews, release ---------------- */
  function computeScore(res,cfg){
    let s=1.3;
    s+=0.5*res.floorsCleared; s+=0.6*res.bosses.length; s+=Math.min(1.2,0.08*res.feats);
    const D=Object.keys(res.tags).filter(k=>k!=='UTIL'&&res.tags[k]>0).length; s+=Math.min(1.0,0.25*Math.max(0,D-1));
    s+=Math.min(0.6,0.04*res.bugsSquashed); s-=Math.min(0.8,0.08*res.bugsAtEnd);
    s+=0.8*res.moraleFrac*(res.completed?1:0.4);
    s+= cfg.compat===2?1: cfg.compat===0?-1:0; if(cfg.compat===2 && cfg.tech&&cfg.tech.analytics) s+=0.3;
    s+=Math.min(0.6,0.05*res.affinity);
    s+=clamp(res.reviewAdd,-1.5,1);
    if(cfg.jam==='slick') s+=0.6; if(cfg.jam==='bugs') s+=0.4;
    const lv=cfg.squad.reduce((a,x)=>a+x.lvl-1,0); s+=Math.min(0.5,0.06*lv);
    if(!res.completed){ if(res.floorsCleared>=5){ s*=0.95; } else { s*=0.88; if(s>5.6) s=5.6+(s-5.6)*0.35; } }
    return Math.round(clamp(s,1,10)*10)/10;
  }
  function band(s){ return s<3?0:s<5?1:s<6.5?2:s<8?3:s<9.3?4:5; }
  function an(str){ return String(str).replace(/\b([Aa]) (?!(?:uni|use|usu|eu|one|ubi|ura)\w*)(?=[aeiouAEIOU]|rpg\b|RPG\b|8)/g,'$1n '); }
  function fresh(arr){ const seen=save.seen||(save.seen=[]); let pool=arr.filter(x=>!seen.includes(x)); if(!pool.length) pool=arr; const q=pool[Math.floor(Math.random()*pool.length)]; seen.push(q); if(seen.length>70) seen.splice(0,seen.length-70); return q; }
  function fill(str,cfg,title){ const g=GENRES.find(x=>x.id===cfg.genre), t=TOPICS.find(x=>x.id===cfg.topic); return an(str.replace(/\{t\}/g,title).replace(/\{g\}/g,g.n.toLowerCase()).replace(/\{p\}/g,t.n.toLowerCase()).replace(/\{S\}/g,save.name||'The studio')); }
  function makeReviews(score,res,cfg,title){
    const b=band(score), outs=OUTLETS.slice().sort(()=>Math.random()-.5).slice(0,4), used=new Set(), list=[];
    outs.forEach(o=>{
      let q; if(OUTLET_QUOTES[o.id]) q=fresh([OUTLET_QUOTES[o.id][b]].concat(OUTLET_ALT[o.id]&&OUTLET_ALT[o.id][b]?[].concat(OUTLET_ALT[o.id][b]):[])); else { const pool=REVIEW_QUOTES[b].filter(x=>!used.has(x)); q=fresh(pool.length?pool:REVIEW_QUOTES[b]); used.add(q); }
      let sc=clamp(Math.round((score+o.off+(Math.random()-.5)*1.4)*10)/10,0.5,10); if(o.id==='gfen') sc=clamp(Math.max(sc,6.5+Math.random()*1.5),0,10); sc=Math.round(sc*10)/10;
      list.push({ who:o.n, id:o.id, score:sc, q:fill(q,cfg,title) });
    });
    const notes=[]; const S=SPECIAL_LINES; const first=save.shipped===0;
    if(res.bugsAtEnd>=4) notes.push(fresh(S.bugs)); if(res.monet>=2) notes.push(fresh(S.monet)); if(!res.completed) notes.push(fresh(S.cancelled));
    if(cfg.compat===2) notes.push(fresh(S.great)); if(cfg.compat===0) notes.push(fresh(S.bad)); if(first) notes.push(pick(S.first)); if(res.completed&&res.bugsAtEnd===0) notes.push(pick(S.clean));
    return { list, notes:notes.slice(0,2).map(n=>fill(n,cfg,title)), headline:fill(fresh(HEADLINES[b]),cfg,title), avg: Math.round(list.reduce((a,x)=>a+x.score,0)/list.length*10)/10 };
  }
  function releaseGame(res,cfg){
    const score=computeScore(res,cfg), title=cfg.title, G0=GENRES.find(g=>g.id===cfg.genre);
    const rev=makeReviews(score,res,cfg,title);
    const mk=techLvl('marketing');
    const rnd=0.9+Math.random()*0.2;
    let units=Math.round(Math.pow(score,2.2)*40*(1+save.fans/1800)*(1+0.2*res.monet+0.15*mk)*G0.pop*rnd*(1+0.12*techLvl('analytics')));
    if(!res.completed) units=Math.round(units*0.7);
    const BD=BUDGETS[cfg.budget||0]; if(BD.s) units=Math.round(units*BD.s);
    const revenue=units*2+res.cash; let fansGain=Math.round((score*score*1.6+units/250)*(BD.f||1));
    const lvlBefore=level(), notes=[], doneContracts=[];
    save.money+=revenue; save.fans+=fansGain; save.shipped++; save.best=Math.max(save.best,score);
    const st=save.stats; st.runs++; st.bugs+=res.bugsSquashed; res.bosses.forEach(b=>st.bosses[b]=(st.bosses[b]||0)+1); if(res.completed) st.clears++; if(res.died) st.deaths++; st.floorsBest=Math.max(st.floorsBest,res.floorsCleared);
    const key=cfg.genre+'|'+cfg.topic, newCombo = save.combos[key]==null; save.combos[key]=cfg.compat;
    // dex milestones
    const dn=Object.keys(save.combos).length; [[12,1500,0],[30,4000,100],[60,10000,300]].forEach(m=>{ if(dn>=m[0]&&!save.dexClaimed[m[0]]){ save.dexClaimed[m[0]]=1; save.money+=m[1]; save.fans+=m[2]; notes.push('Genre dex milestone ('+m[0]+' combos): +'+money(m[1])+(m[2]?' and +'+m[2]+' fans':'')); } });
    // jam
    let jamReward=null; if(cfg.isJam){ const todayK=cfg.jamKey; save.jam.best=Math.max(save.jam.best,score);
      if(save.jam.last!==todayK){ const y=new Date(Date.now()-86400000), yk=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0'); save.jam.streak = (save.jam.last===yk)? save.jam.streak+1 : 1; save.jam.last=todayK;
        const m=1200+500*lvlBefore+Math.min(5,save.jam.streak)*100, f=30+10*lvlBefore; save.money+=m; save.fans+=f; jamReward={money:m,fans:f,streak:save.jam.streak}; } }
    // contracts
    save.contracts.forEach(k=>{ const pg=contractCheck(k,res,cfg,score); k.progress=pg.progress; if(pg.done){ doneContracts.push(k); save.money+=k.money; save.fans+=k.fans; } });
    if(doneContracts.length){ save.contracts=save.contracts.filter(k=>!doneContracts.includes(k)); fillContracts(); }
    const lvlAfter=level();
    save.games.unshift({ title, genre:cfg.genre, topic:cfg.topic, score, units, rev:revenue, jam:!!cfg.isJam, completed:res.completed, day:save.shipped }); if(save.games.length>60) save.games.length=60;
    if(!save.firstRunDone) save.firstRunDone=true;
    save.run=null; persist();
    return { score, title, reviews:rev, units, revenue, fansGain, lvlBefore, lvlAfter, newCombo, cfg, res, doneContracts, jamReward, notes };
  }

  /* ---------------- contracts ---------------- */
  function contractProgress(k){
    const p=k.progress||0; let frac=0,label='';
    if(k.type==='ship'){ frac=p/k.n; label=p+' / '+k.n+' shipped'; }
    else { frac=0; label='Not yet'; if(k.type==='squash') label='Best so far: '+(k.best||0)+' / '+k.n; if(k.type==='squash') frac=(k.best||0)/k.n; }
    return {frac:clamp(frac,0,1),label};
  }
  function contractCheck(k,res,cfg,score){
    let done=false, progress=k.progress||0;
    switch(k.type){
      case 'ship': progress++; done=progress>=k.n; break;
      case 'score': done=score>=k.x; break;
      case 'genre': done=cfg.genre===k.genre && score>=k.x; break;
      case 'squash': k.best=Math.max(k.best||0,res.bugsSquashed); done=res.bugsSquashed>=k.n; break;
      case 'boss': done=res.bosses.includes(k.boss); break;
      case 'clear': done=res.completed; break;
      case 'chain': done=res.maxChain>=k.n; break;
      case 'nomonet': done=res.monet===0 && score>=k.x; break;
      case 'squad': done=cfg.squad.some(s=>s.id===k.staff) && score>=k.x; break;
    }
    return {done,progress};
  }
  function genContract(){
    const lvl=level(), have=new Set(save.contracts.map(k=>k.type)); const types=['ship','score','genre','squash','boss','clear','chain','nomonet','squad'].filter(t=>!have.has(t));
    const type=pick(types.length?types:['score']); const k={type,progress:0}; const x=Math.round((5.2+Math.min(3.5,lvl*0.35)+Math.random()*0.8)*2)/2; k.x=x; let diff=1;
    const unlockedG=GENRES.filter(g=>save.genres[g.id]); const hired=Object.keys(save.staff).filter(id=>id!=='founder');
    switch(type){
      case 'ship': k.n=3+Math.floor(lvl/2); k.desc='Ship '+k.n+' games, any quality. Quantity is a quality.'; diff=0.8; break;
      case 'score': k.desc='Ship a game with a review score of '+x.toFixed(1)+' or higher.'; diff=x-4; break;
      case 'genre': k.genre=pick(unlockedG).id; k.desc='Ship '+(/^[AEIOU]/.test(GENRES.find(g=>g.id===k.genre).n)?'an ':'a ')+GENRES.find(g=>g.id===k.genre).n+' game scoring '+x.toFixed(1)+'+.'; diff=x-3.5; break;
      case 'squash': k.n=10+lvl*3; k.desc='Squash '+k.n+' bugs in a single run.'; diff=1.5; break;
      case 'boss': k.boss=pick(lvl<3?['crunch']:['crunch','scope','publisher']); k.desc='Defeat '+BOSS_NAMES[k.boss]+' in a run.'; diff=k.boss==='crunch'?1:k.boss==='scope'?2.5:4; break;
      case 'clear': k.desc='Complete a run to Release Week (beat The Publisher).'; diff=5; break;
      case 'chain': k.n=4+Math.floor(lvl/2); k.desc='Reach a feature chain of '+k.n+' in one run.'; diff=1.5; break;
      case 'nomonet': k.desc='Ship a game scoring '+x.toFixed(1)+'+ without a single Money feature.'; diff=x-4; break;
      case 'squad': k.staff=pick(hired.length?hired:['founder']); k.desc='Ship '+(x>=8&&x<9?'an ':'a ')+x.toFixed(1)+'+ game with '+STAFFI[k.staff].name+' in the squad.'; diff=x-4; break;
    }
    k.money=Math.round((500+300*lvl+260*Math.max(0,diff))/50)*50; k.fans=Math.round(12+6*lvl+7*Math.max(0,diff));
    return k;
  }
  function fillContracts(){ while(save.contracts.length<3) save.contracts.push(genContract()); }

  /* ---------------- daily jam ---------------- */
  function jamInfo(){ const key=today(), h=hash('crunchjam'+key); return { key, mod:JAM_MODS[h%JAM_MODS.length].id, genre:GENRES[(h>>>3)%GENRES.length].id, topic:TOPICS[(h>>>7)%TOPICS.length].id }; }

  /* ---------------- run end & release screen ---------------- */
  function onRunEnd(res){
    Run.stop(); $('c').classList.remove('on'); SFX.musicStop();
    const cfg=curCfg; const rel=releaseGame(res,cfg); showRelease(rel);
  }
  const sleep=ms=>new Promise(r=>{ if(relSkip) return r(); const t=setTimeout(r,ms); const iv=setInterval(()=>{ if(relSkip){ clearTimeout(t); clearInterval(iv); r(); } },40); setTimeout(()=>clearInterval(iv),ms+50); });
  async function showRelease(rel){
    relSkip=false; const r=rel;
    const gi=GENRES.find(g=>g.id===r.cfg.genre), ti=TOPICS.find(t=>t.id===r.cfg.topic);
    const lay=$('overlay'); lay.classList.add('on');
    lay.innerHTML='<div class="modal" style="width:min(96vw,440px);max-height:98%" data-act="relskip"><div class="mh" style="padding-bottom:2px">'+esc(r.title)+'</div><div class="center dim" style="font-size:12px;margin-bottom:6px">'+gi.n+' · '+ti.n+(r.res.completed?'':' · '+(r.res.abandoned?'released unfinished':'Early Access'))+'</div><div class="mb" id="relb"><div id="revs">'+
      r.reviews.list.map((x,i)=>'<div class="review" id="rv'+i+'" style="border-left-color:'+(x.id==='dennis'?'#8e98c0':scoreCol(x.score))+'"><div class="who"><span>'+esc(x.who)+'</span><b style="color:'+(x.id==='dennis'?(x.score>=6.5?'#7dffa8':'#ff9a9a'):scoreCol(x.score))+'">'+(x.id==='dennis'?(x.score>=6.5?'RECOMMENDED':'NOT RECOMMENDED'):x.score.toFixed(1)+'/10')+'</b></div><div class="q">&ldquo;'+esc(x.q)+'&rdquo;</div></div>').join('')+
      (r.reviews.notes.length?'<div class="review" id="rvn"><div class="who"><span>FROM THE COMMENTS</span></div>'+r.reviews.notes.map(n=>'<div class="q" style="font-size:12px;color:#c5cbea;margin-bottom:3px">'+esc(n)+'</div>').join('')+'</div>':'')+
      '</div><div id="fin" style="display:none"><div class="center dim" style="font-size:11px;font-weight:900;letter-spacing:2px;margin-top:6px">REVIEW SCORE</div><div class="big-score" id="bs" style="color:'+scoreCol(r.score)+'">0.0</div><p class="center" style="font-style:italic;margin:6px 0 10px;font-size:14px">'+esc(r.reviews.headline)+'</p>'+
      '<div class="grid2"><div class="card center" style="margin:0"><div class="good" style="font-size:20px;font-weight:900">'+money(r.revenue)+'</div><div class="dim" style="font-size:11px">'+fmt(r.units)+' copies sold</div></div><div class="card center" style="margin:0"><div style="font-size:20px;font-weight:900;color:#ff8fd6">+'+fmt(r.fansGain)+'</div><div class="dim" style="font-size:11px">new fans</div></div></div>'+
      '<div id="extras" style="margin-top:10px"></div></div></div><div class="mf" id="relf" style="display:none"><button class="btn" data-act="relcont">CONTINUE</button></div></div>';
    paintAvatars(lay);
    for(let i=0;i<r.reviews.list.length;i++){ await sleep(i===0?500:900); const e=$('rv'+i); if(!e) return; e.classList.add('on'); SFX.reveal(i); }
    const n=$('rvn'); if(n){ await sleep(700); n.classList.add('on'); }
    await sleep(800); const fin=$('fin'); if(!fin) return; fin.style.display='block'; const body=$('relb'); const topOf=()=>fin.getBoundingClientRect().top-body.getBoundingClientRect().top+body.scrollTop-4; body.scrollTop=topOf();
    // count up
    const bs=$('bs'); const steps=22; for(let i=1;i<=steps;i++){ if(!relSkip) await sleep(34); bs.textContent=(r.score*i/steps).toFixed(1); SFX.score(); } bs.textContent=r.score.toFixed(1);
    if(r.score>=8) SFX.win(); else if(r.score<4.5) SFX.fail(); else SFX.levelup && SFX.coin();
    SFX.vibe(r.score>=8?[30,50,30,50,60]:20);
    const ex=$('extras'); let h='';
    if(r.lvlAfter>r.lvlBefore){ h+='<div class="card glow center" style="margin-bottom:8px"><b class="gold" style="font-size:16px">STUDIO LEVEL '+r.lvlAfter+'</b><div style="font-size:13px">'+LEVEL_NAMES[Math.min(r.lvlAfter-1,LEVEL_NAMES.length-1)]+'</div><div class="dim" style="font-size:12px;margin-top:3px">'+(LEVEL_PERKS[r.lvlAfter]||'More of everything.')+'</div></div>'; setTimeout(()=>SFX.levelup(),400); }
    if(r.newCombo) h+='<div class="card" style="margin-bottom:8px;padding:8px 12px"><b>New combo discovered:</b> <span class="fit fit'+r.cfg.compat+' tagc">'+COMPAT_LABEL[r.cfg.compat]+'</span><div class="dim" style="font-size:12px">'+COMPAT_NOTE[r.cfg.compat][hash(r.cfg.genre+r.cfg.topic)%3]+'</div></div>';
    if(r.jamReward) h+='<div class="card glow center" style="margin-bottom:8px;padding:8px 12px"><b class="gold">Game Jam reward</b><div>+'+money(r.jamReward.money)+' and +'+r.jamReward.fans+' fans · streak '+r.jamReward.streak+'</div></div>';
    r.doneContracts.forEach(k=>{ h+='<div class="card glow" style="margin-bottom:8px;padding:8px 12px"><b class="gold">Contract complete</b><div style="font-size:12px">'+esc(k.desc)+'</div><div class="good" style="font-weight:800">+'+money(k.money)+' · +'+k.fans+' fans</div></div>'; });
    r.notes.forEach(n=>{ h+='<div class="card" style="margin-bottom:8px;padding:8px 12px;font-size:13px">'+esc(n)+'</div>'; });
    h+='<div class="dim center" style="font-size:12px">Run: '+r.res.floorsCleared+'/'+FLOORS.length+' floors · '+r.res.bosses.length+' boss'+(r.res.bosses.length===1?'':'es')+' · '+r.res.feats+' features · '+r.res.bugsSquashed+' bug'+(r.res.bugsSquashed===1?'':'s')+' squashed · '+r.res.bugsAtEnd+' shipped'+(r.res.bugsAtEnd? ' ("known issues")':'')+'</div>';
    ex.innerHTML=h; $('relf').style.display='flex'; body.scrollTop=topOf();
  }

  /* ---------------- boot ---------------- */
  G.boot=function(){
    save=load(); if(!save.contracts.length && save.name) fillContracts();
    SFX.setMuted(save.settings.mute); SFX.setMusic(save.settings.music); SFX.hapticsOn=save.settings.haptics;
    G.hooks();
    document.body.addEventListener('click',e=>{ const el=e.target.closest('[data-act]'); if(!el) return; const act=el.dataset.act; if(A[act]) A[act](el.dataset,e); });
    if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ window.addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }); }
    // keep the tab screen right when the browser UI resizes
    window.addEventListener('resize',()=>{ if($('hub').classList.contains('on')) paintAvatars($('hub')); });
  };
  G._dbg={ get save(){return save;}, A, showRelease, onRunEnd, releaseGame:(r,c)=>releaseGame(r,c), computeScore, jamInfo, makeCfg, launchRun, showHub, level, persist, hash, today, fillContracts, curCfg:()=>curCfg };
  return G;
})();
Game.boot();
