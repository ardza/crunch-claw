/* Crunch Claw - all art is drawn in code. No image files. */
'use strict';
const Art = (function(){
  const A = {};
  const TAU = Math.PI*2;
  function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  A.rr = rr;
  function shade(hex,k){ // k -1..1
    const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255;
    if(k<0){ r*=1+k; g*=1+k; b*=1+k; } else { r+=(255-r)*k; g+=(255-g)*k; b+=(255-b)*k; }
    return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')';
  }
  A.shade = shade;

  /* ---- icons: drawn in a unit space (radius 1), white ---- */
  const I = {
    sword(c){ c.beginPath(); c.moveTo(-.55,.55); c.lineTo(.5,-.5); c.stroke(); c.beginPath(); c.moveTo(-.55,.05); c.lineTo(-.05,.55); c.stroke(); c.beginPath(); c.moveTo(.15,-.7);c.lineTo(.7,-.7);c.lineTo(.7,-.15);c.closePath(); c.fill(); },
    bolt(c){ c.beginPath(); c.moveTo(.15,-.8); c.lineTo(-.45,.1); c.lineTo(-.02,.1); c.lineTo(-.15,.8); c.lineTo(.45,-.15); c.lineTo(.03,-.15); c.closePath(); c.fill(); },
    wrench(c){ c.beginPath(); c.moveTo(-.55,.55); c.lineTo(.2,-.2); c.stroke(); c.beginPath(); c.arc(.32,-.32,.34,0,TAU); c.fill(); c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.arc(.4,-.4,.14,0,TAU); c.fill(); },
    skull(c){ c.beginPath(); c.arc(0,-.12,.55,0,TAU); c.fill(); c.fillRect(-.3,.2,.6,.45); c.fillStyle='rgba(0,0,0,.55)'; c.beginPath(); c.arc(-.22,-.12,.15,0,TAU); c.arc(.22,-.12,.15,0,TAU); c.fill(); c.fillRect(-.04,.1,.08,.14); },
    brush(c){ c.beginPath(); c.moveTo(-.5,.5); c.lineTo(.45,-.45); c.stroke(); c.beginPath(); c.arc(-.5,.5,.28,0,TAU); c.fill(); },
    gem(c){ c.beginPath(); c.moveTo(-.65,-.2); c.lineTo(-.35,-.65); c.lineTo(.35,-.65); c.lineTo(.65,-.2); c.lineTo(0,.7); c.closePath(); c.fill(); c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=.08; c.beginPath(); c.moveTo(-.65,-.2); c.lineTo(.65,-.2); c.moveTo(-.2,-.2); c.lineTo(0,.7); c.moveTo(.2,-.2); c.lineTo(0,.7); c.stroke(); },
    frame(c){ c.lineWidth=.2; c.strokeRect(-.55,-.45,1.1,.9); c.beginPath(); c.moveTo(-.4,.3); c.lineTo(-.1,-.05); c.lineTo(.1,.15); c.lineTo(.25,-.05); c.lineTo(.4,.3); c.closePath(); c.fill(); },
    sun(c){ c.beginPath(); c.arc(0,0,.34,0,TAU); c.fill(); for(let i=0;i<8;i++){ const a=i*TAU/8; c.beginPath(); c.moveTo(Math.cos(a)*.52,Math.sin(a)*.52); c.lineTo(Math.cos(a)*.8,Math.sin(a)*.8); c.stroke(); } },
    note(c){ c.beginPath(); c.ellipse(-.25,.42,.3,.22,-.3,0,TAU); c.fill(); c.beginPath(); c.moveTo(.0,.38); c.lineTo(.0,-.6); c.lineTo(.5,-.35); c.stroke(); },
    mic(c){ rr(c,-.22,-.65,.44,.8,.22); c.fill(); c.beginPath(); c.arc(0,.05,.42,0.1,Math.PI-.1); c.stroke(); c.beginPath(); c.moveTo(0,.47); c.lineTo(0,.7); c.stroke(); },
    horn(c){ c.beginPath(); c.moveTo(-.6,-.2); c.lineTo(-.1,-.2); c.lineTo(.5,-.65); c.lineTo(.5,.65); c.lineTo(-.1,.2); c.lineTo(-.6,.2); c.closePath(); c.fill(); },
    qmark(c){ c.lineWidth=.2; c.beginPath(); c.arc(0,-.28,.3,Math.PI*1.1,Math.PI*2.55); c.lineTo(0,.2); c.stroke(); c.beginPath(); c.arc(0,.58,.1,0,TAU); c.fill(); },
    book(c){ rr(c,-.5,-.6,1,1.2,.08); c.fill(); c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=.1; c.beginPath(); c.moveTo(-.25,-.2); c.lineTo(.3,-.2); c.moveTo(-.25,.05); c.lineTo(.3,.05); c.moveTo(-.25,.3); c.lineTo(.1,.3); c.stroke(); },
    heart(c){ c.beginPath(); c.moveTo(0,.65); c.bezierCurveTo(-.9,.05,-.6,-.6,0,-.2); c.bezierCurveTo(.6,-.6,.9,.05,0,.65); c.fill(); },
    people(c){ c.beginPath(); c.arc(-.3,-.25,.2,0,TAU); c.arc(.3,-.25,.2,0,TAU); c.fill(); rr(c,-.58,0,.55,.5,.2); c.fill(); rr(c,.03,0,.55,.5,.2); c.fill(); },
    trophy(c){ c.beginPath(); c.moveTo(-.4,-.6); c.lineTo(.4,-.6); c.lineTo(.3,.0); c.quadraticCurveTo(0,.3,-.3,.0); c.closePath(); c.fill(); c.fillRect(-.06,.2,.12,.28); c.fillRect(-.28,.46,.56,.14); c.lineWidth=.12; c.beginPath(); c.arc(-.42,-.3,.2,Math.PI*.5,Math.PI*1.5); c.arc(.42,-.3,.2,Math.PI*1.5,Math.PI*.5); c.stroke(); },
    link(c){ c.lineWidth=.2; rr(c,-.65,-.28,.7,.56,.28); c.stroke(); rr(c,-.05,-.28,.7,.56,.28); c.stroke(); },
    arrow(c){ c.beginPath(); c.moveTo(-.6,-.18); c.lineTo(.1,-.18); c.lineTo(.1,-.55); c.lineTo(.65,0); c.lineTo(.1,.55); c.lineTo(.1,.18); c.lineTo(-.6,.18); c.closePath(); c.fill(); },
    disk(c){ rr(c,-.55,-.55,1.1,1.1,.12); c.fill(); c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(-.3,-.55,.6,.34); c.fillRect(-.32,.1,.64,.45); },
    wheel(c){ c.lineWidth=.14; c.beginPath(); c.arc(0,0,.55,0,TAU); c.stroke(); c.beginPath(); c.arc(0,-.2,.12,0,TAU); c.fill(); c.beginPath(); c.moveTo(-.32,-.05); c.lineTo(.32,-.05); c.moveTo(0,-.05); c.lineTo(0,.2); c.lineTo(-.2,.45); c.moveTo(0,.2); c.lineTo(.2,.45); c.stroke(); },
    patch(c){ c.save(); c.rotate(-.5); rr(c,-.6,-.28,1.2,.56,.14); c.fill(); c.fillStyle='rgba(0,0,0,.35)'; for(let i=-1;i<=1;i++){ c.beginPath(); c.arc(i*.3,-.07,.05,0,TAU); c.arc(i*.3,.1,.05,0,TAU); c.fill(); } c.restore(); },
    box(c){ rr(c,-.55,-.35,1.1,.9,.08); c.fill(); c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(-.07,-.35,.14,.9); c.fillStyle='#fff'; c.beginPath(); c.arc(-.18,-.5,.18,0,TAU); c.arc(.18,-.5,.18,0,TAU); c.fill(); },
    ticket(c){ c.beginPath(); c.moveTo(-.6,-.35); c.lineTo(.6,-.35); c.lineTo(.6,-.1); c.arc(.6,0,.1,-Math.PI/2,Math.PI/2,true); c.lineTo(.6,.35); c.lineTo(-.6,.35); c.lineTo(-.6,.1); c.arc(-.6,0,.1,Math.PI/2,-Math.PI/2,true); c.closePath(); c.fill(); c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(.1,-.28,.08,.56); },
    shoe(c){ c.lineWidth=.22; c.beginPath(); c.arc(0,.05,.45,Math.PI*.15,Math.PI*.85,true); c.stroke(); c.fillRect(-.55,-.2,.2,.4); c.fillRect(.35,-.2,.2,.4); },
    cup(c){ rr(c,-.45,-.35,.8,.8,.14); c.fill(); c.lineWidth=.14; c.beginPath(); c.arc(.4,.05,.22,-Math.PI/2,Math.PI/2); c.stroke(); c.lineWidth=.08; c.beginPath(); c.moveTo(-.2,-.5); c.quadraticCurveTo(-.1,-.65,-.2,-.78); c.moveTo(.1,-.5); c.quadraticCurveTo(.2,-.65,.1,-.78); c.stroke(); },
    can(c){ rr(c,-.32,-.62,.64,1.24,.12); c.fill(); c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(.1,-.35); c.lineTo(-.12,.05); c.lineTo(.02,.05); c.lineTo(-.1,.4); c.lineTo(.16,-.05); c.lineTo(.02,-.05); c.closePath(); c.fill(); },
    clock(c){ c.lineWidth=.16; c.beginPath(); c.arc(0,0,.58,0,TAU); c.stroke(); c.beginPath(); c.moveTo(0,-.35); c.lineTo(0,0); c.lineTo(.28,.15); c.stroke(); },
    moon(c){ c.beginPath(); c.arc(0,0,.62,Math.PI*.2,Math.PI*1.8); c.arc(.3,-.1,.5,Math.PI*1.65,Math.PI*.35,true); c.fill(); }
  };
  function drawIcon(c,name,x,y,s,col){
    c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=col||'#fff'; c.strokeStyle=col||'#fff'; c.lineWidth=.2; c.lineCap='round'; c.lineJoin='round';
    (I[name]||I.qmark)(c); c.restore();
  }
  A.icon = drawIcon; A.iconNames = Object.keys(I);

  /* ---- capsule ball ---- */
  A.capsule = function(c,x,y,r,col,icon,o){
    o=o||{};
    c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot);
    c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(1,r*.92,r*.9,r*.28,0,0,TAU); c.fill();
    const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05); g.addColorStop(0,shade(col,.55)); g.addColorStop(.55,col); g.addColorStop(1,shade(col,-.45));
    c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill();
    c.lineWidth=Math.max(1.5,r*.1); c.strokeStyle=o.rim||shade(col,-.6); c.stroke();
    // seam
    c.strokeStyle='rgba(0,0,0,.18)'; c.lineWidth=1; c.beginPath(); c.moveTo(-r,0); c.lineTo(r,0); c.stroke();
    if(icon) drawIcon(c,icon,0,0,r*.58,'#fff');
    c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r*.4,-r*.45,r*.22,r*.12,-.7,0,TAU); c.fill();
    if(o.glow){ c.globalAlpha=.5+.3*Math.sin(o.t*6); c.strokeStyle=o.glow; c.lineWidth=2.5; c.beginPath(); c.arc(0,0,r+3,0,TAU); c.stroke(); }
    c.restore();
  };

  /* ---- bugs ---- */
  A.bug = function(c,x,y,r,t,type,rot){
    const B=BUGS[type]||BUGS.beetle; let col=B.col;
    c.save(); c.translate(x,y); c.rotate((rot||0)+Math.sin(t*5+x)*.08);
    if(B.flicker) c.globalAlpha=.45+.55*Math.abs(Math.sin(t*3+x));
    c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(1,r*.9,r*.9,r*.26,0,0,TAU); c.fill();
    // legs
    c.strokeStyle=shade(col,-.5); c.lineWidth=Math.max(1.5,r*.12); c.lineCap='round';
    for(let i=-1;i<=1;i++){ const w=Math.sin(t*14+i*2)*r*.15; c.beginPath(); c.moveTo(-r*.6,i*r*.42); c.lineTo(-r*1.15,i*r*.6+w); c.moveTo(r*.6,i*r*.42); c.lineTo(r*1.15,i*r*.6-w); c.stroke(); }
    // antennae
    c.beginPath(); c.moveTo(-r*.25,-r*.8); c.lineTo(-r*.55,-r*1.3+Math.sin(t*8)*2); c.moveTo(r*.25,-r*.8); c.lineTo(r*.55,-r*1.3-Math.sin(t*8)*2); c.stroke();
    const g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r*1.1); g.addColorStop(0,shade(col,.45)); g.addColorStop(.6,col); g.addColorStop(1,shade(col,-.45));
    c.fillStyle=g; c.beginPath(); c.ellipse(0,0,r*.85,r*.98,0,0,TAU); c.fill();
    c.strokeStyle=shade(col,-.6); c.lineWidth=1.5; c.stroke();
    if(type==='beetle'){ c.strokeStyle='rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(0,-r*.3); c.lineTo(0,r*.95); c.stroke(); }
    if(type==='leak'){ c.fillStyle='rgba(255,255,255,.25)'; c.beginPath(); c.arc(r*.2,r*.3,r*.25,0,TAU); c.arc(-r*.3,r*.45,r*.15,0,TAU); c.fill(); }
    // eyes
    c.fillStyle='#fff'; c.beginPath(); c.arc(-r*.3,-r*.32,r*.26,0,TAU); c.arc(r*.3,-r*.32,r*.26,0,TAU); c.fill();
    c.fillStyle='#111'; const ex=Math.sin(t*2+x)*r*.06; c.beginPath(); c.arc(-r*.3+ex,-r*.28,r*.12,0,TAU); c.arc(r*.3+ex,-r*.28,r*.12,0,TAU); c.fill();
    c.strokeStyle='#111'; c.lineWidth=1.3; c.beginPath(); c.moveTo(-r*.55,-r*.62); c.lineTo(-r*.1,-r*.5); c.moveTo(r*.55,-r*.62); c.lineTo(r*.1,-r*.5); c.stroke();
    c.restore();
  };

  /* ---- heroes (staff) ---- */
  A.hero = function(c,x,y,r,st,t,o){
    o=o||{}; const L=st.look, ring='#ffd24a';
    c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot*.5);
    c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(1,r*.95,r*.9,r*.28,0,0,TAU); c.fill();
    // ball background
    const g=c.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r*1.1); g.addColorStop(0,shade(st.col,.5)); g.addColorStop(1,shade(st.col,-.5));
    c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill();
    c.save(); c.beginPath(); c.arc(0,0,r-1,0,TAU); c.clip();
    // shirt
    c.fillStyle=L.shirt; c.beginPath(); c.ellipse(0,r*.95,r*.8,r*.5,0,0,TAU); c.fill();
    if(L.acc==='tie'){ c.fillStyle='#c03030'; c.beginPath(); c.moveTo(-r*.08,r*.5); c.lineTo(r*.08,r*.5); c.lineTo(r*.14,r*.95); c.lineTo(0,r*1.05); c.lineTo(-r*.14,r*.95); c.fill(); }
    if(L.acc==='suit'){ c.fillStyle='#223'; c.beginPath(); c.moveTo(-r*.8,r*.95); c.lineTo(-r*.5,r*.5); c.lineTo(0,r*.9); c.lineTo(r*.5,r*.5); c.lineTo(r*.8,r*.95); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.moveTo(-r*.2,r*.55); c.lineTo(0,r*.9); c.lineTo(r*.2,r*.55); c.fill(); }
    if(L.acc==='scarf'){ c.fillStyle='#e05a7a'; c.fillRect(-r*.5,r*.42,r,r*.2); }
    if(L.acc==='lanyard'){ c.strokeStyle='#e03030'; c.lineWidth=2; c.beginPath(); c.moveTo(-r*.3,r*.45); c.lineTo(0,r*.9); c.lineTo(r*.3,r*.45); c.stroke(); c.fillStyle='#fff'; c.fillRect(-r*.1,r*.85,r*.2,r*.22); }
    // hair back
    c.fillStyle=L.hair; c.beginPath(); c.arc(0,-r*.1,r*.62,0,TAU); c.fill();
    // face
    c.fillStyle=L.skin; c.beginPath(); c.ellipse(0,r*.05,r*.5,r*.55,0,0,TAU); c.fill();
    // hair top
    c.fillStyle=L.hair; c.beginPath(); c.ellipse(0,-r*.38,r*.56,r*.3,0,Math.PI,TAU); c.fill();
    // eyes
    const bl=(Math.floor(t*0.8+x)%5===0)?0.2:1;
    c.fillStyle='#111'; c.beginPath(); c.ellipse(-r*.2,r*.02,r*.07,r*.09*bl,0,0,TAU); c.ellipse(r*.2,r*.02,r*.07,r*.09*bl,0,0,TAU); c.fill();
    c.strokeStyle='#7a3a2a'; c.lineWidth=1.4; c.beginPath(); c.arc(0,r*.22,r*.14,.15,Math.PI-.15); c.stroke();
    if(L.acc==='glasses'){ c.strokeStyle='#111'; c.lineWidth=1.4; c.strokeRect(-r*.34,-r*.1,r*.28,r*.22); c.strokeRect(r*.06,-r*.1,r*.28,r*.22); c.beginPath(); c.moveTo(-r*.06,0); c.lineTo(r*.06,0); c.stroke(); }
    if(L.acc==='beret'){ c.fillStyle='#222'; c.beginPath(); c.ellipse(-r*.05,-r*.55,r*.5,r*.22,-.15,0,TAU); c.fill(); c.beginPath(); c.arc(-r*.05,-r*.78,r*.07,0,TAU); c.fill(); }
    if(L.acc==='phones'){ c.strokeStyle='#222'; c.lineWidth=2.5; c.beginPath(); c.arc(0,-r*.1,r*.58,Math.PI*1.05,Math.PI*1.95); c.stroke(); c.fillStyle='#222'; c.fillRect(-r*.66,-r*.1,r*.18,r*.3); c.fillRect(r*.48,-r*.1,r*.18,r*.3); }
    if(L.acc==='mug'){ c.fillStyle='#fff'; c.fillRect(r*.35,r*.55,r*.3,r*.3); }
    if(L.acc==='clip'){ c.fillStyle='#fff'; c.fillRect(-r*.7,r*.5,r*.35,r*.42); c.fillStyle='#333'; c.fillRect(-r*.64,r*.58,r*.23,r*.04); c.fillRect(-r*.64,r*.68,r*.23,r*.04); }
    c.restore();
    c.lineWidth=Math.max(2,r*.13); c.strokeStyle=o.used?'#555':ring; c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke();
    c.fillStyle='rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-r*.5,-r*.55,r*.18,r*.1,-.7,0,TAU); c.fill();
    if(o.glow){ c.globalAlpha=.4+.4*Math.sin(t*5); c.strokeStyle='#fff'; c.lineWidth=2; c.beginPath(); c.arc(0,0,r+3.5,0,TAU); c.stroke(); }
    c.restore();
  };

  /* ---- claw ---- */
  A.claw = function(c,x,railY,tipY,open,t,grip){
    // cable
    c.strokeStyle='#8a93aa'; c.lineWidth=3; c.beginPath(); c.moveTo(x,railY); c.lineTo(x,tipY-14); c.stroke();
    c.strokeStyle='#c8cfe0'; c.lineWidth=1; c.beginPath(); c.moveTo(x-1,railY); c.lineTo(x-1,tipY-14); c.stroke();
    // carriage on rail
    c.fillStyle='#2a3350'; rr(c,x-15,railY-8,30,16,5); c.fill(); c.strokeStyle='#5d6a95'; c.lineWidth=1.5; c.stroke();
    c.fillStyle='#ff5a5a'; c.beginPath(); c.arc(x,railY,3,0,TAU); c.fill();
    // hub
    c.fillStyle='#dfe5f5'; rr(c,x-11,tipY-16,22,12,4); c.fill(); c.strokeStyle='#59647f'; c.lineWidth=1.5; c.stroke();
    // prongs
    const spread=0.25+open*0.6, sh=grip?Math.sin(t*60)*0.04:0;
    for(let s=-1;s<=1;s+=2){
      c.save(); c.translate(x+s*8,tipY-8); c.rotate(s*(spread+sh));
      c.strokeStyle='#e8ecf8'; c.lineWidth=5; c.lineCap='round'; c.beginPath(); c.moveTo(0,0); c.lineTo(0,14); c.lineTo(-s*(7-open*5),26-open*2); c.stroke();
      c.strokeStyle='#8c96b3'; c.lineWidth=1.5; c.stroke();
      c.restore();
    }
  };

  /* ---- enemies: drawn centered at (x,y), s scale (1 ~ 100px) ---- */
  function eyes(c,x,y,sep,r,t,angry,look){
    c.fillStyle='#fff'; c.beginPath(); c.arc(x-sep,y,r,0,TAU); c.arc(x+sep,y,r,0,TAU); c.fill();
    c.fillStyle='#111'; const lx=(look||0)*r*.4; c.beginPath(); c.arc(x-sep+lx,y+r*.1,r*.5,0,TAU); c.arc(x+sep+lx,y+r*.1,r*.5,0,TAU); c.fill();
    if(angry){ c.strokeStyle='#111'; c.lineWidth=r*.5; c.lineCap='round'; c.beginPath(); c.moveTo(x-sep-r*1.1,y-r*1.4); c.lineTo(x-sep+r*.9,y-r*.8); c.moveTo(x+sep+r*1.1,y-r*1.4); c.lineTo(x+sep-r*.9,y-r*.8); c.stroke(); }
  }
  const E = {
    ticket(c,t,a){ c.rotate(Math.sin(t*2)*.05); c.fillStyle='#ffe66b'; c.strokeStyle='#b89a1e'; c.lineWidth=3; c.beginPath(); c.moveTo(-42,-44); c.lineTo(44,-44); c.lineTo(44,30); c.lineTo(18,48); c.lineTo(-42,48); c.closePath(); c.fill(); c.stroke();
      c.fillStyle='#d4b53a'; c.beginPath(); c.moveTo(44,30); c.lineTo(18,48); c.lineTo(18,30); c.closePath(); c.fill();
      c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=2; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(-30,22+i*0); c.lineTo(-30+40+i*5,22); } 
      eyes(c,0,-14,15,8,t,true,a.look); c.fillStyle='#111'; c.beginPath(); c.moveTo(-18,14); for(let i=0;i<=6;i++) c.lineTo(-18+i*6,14+(i%2?7:0)); c.lineTo(18,14); c.closePath(); c.fill(); c.fillStyle='#fff'; for(let i=0;i<3;i++) c.fillRect(-12+i*12,14,5,4);
      c.fillStyle='#b8392b'; c.font='bold 11px system-ui'; c.textAlign='center'; c.fillText('P0',-30,-30); },
    merge(c,t,a){ const hb=Math.sin(t*3)*4;
      for(let s=-1;s<=1;s+=2){ c.save(); c.translate(s*24,-4+hb*s); c.fillStyle=s<0?'#ff7a59':'#59a8ff'; c.strokeStyle='#222'; c.lineWidth=3; c.beginPath(); c.arc(0,0,30,0,TAU); c.fill(); c.stroke(); eyes(c,0,-4,9,6,t,true,-s); c.fillStyle='#222'; c.font='bold 16px monospace'; c.textAlign='center'; c.fillText(s<0?'<<<':'>>>',0,22); c.restore(); }
      c.strokeStyle='#222'; c.lineWidth=3; c.beginPath(); c.moveTo(-8,30); c.lineTo(8,30); c.stroke(); },
    legacy(c,t,a){ c.fillStyle='#c9b98b'; c.strokeStyle='#6d5f3a'; c.lineWidth=3; rr(c,-36,-46,72,94,18); c.fill(); c.stroke();
      c.strokeStyle='#e8dfc0'; c.lineWidth=7; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(-36,-30+i*17); c.quadraticCurveTo(0,-22+i*17+Math.sin(t*2+i)*3,36,-34+i*17); c.stroke(); }
      eyes(c,0,-24,12,8,t,false,a.look); c.fillStyle='#111'; c.fillRect(-12,0,24,5); c.fillStyle='#6d5f3a'; c.font='bold 11px monospace'; c.textAlign='center'; c.fillText('1998',0,38); },
    spaghetti(c,t,a){ c.strokeStyle='#f1d27a'; c.lineWidth=7; c.lineCap='round'; for(let i=0;i<9;i++){ c.beginPath(); const sx=-34+i*8.5; c.moveTo(sx,44); c.bezierCurveTo(sx-20+Math.sin(t*2+i)*10,10,sx+25,-10+Math.cos(t*2+i)*8,sx-8+Math.sin(t+i)*14,-44); c.stroke(); }
      c.fillStyle='#d9503a'; c.beginPath(); c.arc(0,-6,26,0,TAU); c.fill(); eyes(c,0,-12,10,7,t,true,a.look); c.fillStyle='#111'; c.fillRect(-9,6,18,4); },
    freeze(c,t,a){ c.fillStyle='#9fe3ff'; c.strokeStyle='#3a8fb3'; c.lineWidth=3; c.beginPath(); c.moveTo(0,-50); c.lineTo(34,-14); c.lineTo(22,42); c.lineTo(-22,42); c.lineTo(-34,-14); c.closePath(); c.fill(); c.stroke();
      c.fillStyle='rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(-8,-40); c.lineTo(8,-40); c.lineTo(0,-10); c.closePath(); c.fill(); eyes(c,0,-8,11,7,t,true,a.look);
      c.fillStyle='#fff'; c.strokeStyle='#222'; c.lineWidth=2; c.fillRect(-18,14,36,12); c.strokeRect(-18,14,36,12); c.fillStyle='#222'; c.font='bold 9px system-ui'; c.textAlign='center'; c.fillText('FREEZE',0,23); },
    meeting(c,t,a){ c.fillStyle='#fff'; c.strokeStyle='#d33'; c.lineWidth=3; rr(c,-40,-40,80,84,8); c.fill(); c.stroke(); c.fillStyle='#d33'; c.fillRect(-40,-40,80,20); c.fillStyle='#fff'; c.font='bold 11px system-ui'; c.textAlign='center'; c.fillText('INVITE',0,-25);
      c.fillStyle='#333'; c.font='bold 13px system-ui'; c.fillText('14:00',0,2); eyes(c,0,-4,12,6,t,false,a.look); c.fillStyle='#d33'; c.fillRect(-14,20,28,5); c.strokeStyle='#999'; c.lineWidth=2; c.beginPath(); c.arc(0,34,6,0,TAU); c.stroke(); },
    crunch(c,t,a){ const p=Math.sin(t*4)*3; c.fillStyle='#3a2b57'; c.strokeStyle='#150f26'; c.lineWidth=4; c.beginPath(); c.arc(0,4+p,50,0,TAU); c.fill(); c.stroke();
      // clock face eyes (bloodshot)
      for(let s=-1;s<=1;s+=2){ c.fillStyle='#fff'; c.beginPath(); c.arc(s*20,-6+p,15,0,TAU); c.fill(); c.strokeStyle='#d33'; c.lineWidth=1.2; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(s*20+Math.cos(i)*15,-6+p+Math.sin(i)*15); c.lineTo(s*20+Math.cos(i)*7,-6+p+Math.sin(i)*7); c.stroke(); } c.strokeStyle='#111'; c.lineWidth=2; c.beginPath(); c.moveTo(s*20,-6+p); c.lineTo(s*20+Math.cos(t*3*s)*9,-6+p+Math.sin(t*3*s)*9); c.stroke(); }
      c.fillStyle='#111'; c.beginPath(); c.moveTo(-26,26+p); for(let i=0;i<=8;i++) c.lineTo(-26+i*6.5,26+p+(i%2?10:0)); c.lineTo(26,26+p); c.closePath(); c.fill();
      // coffee mug hand
      c.fillStyle='#e8e8e8'; rr(c,36,18+p,22,22,4); c.fill(); c.strokeStyle='#999'; c.lineWidth=2; c.stroke(); c.fillStyle='#5a3a1a'; c.fillRect(38,21+p,18,5);
      c.strokeStyle='rgba(255,255,255,.5)'; c.lineWidth=2; c.beginPath(); c.moveTo(42,12+p); c.quadraticCurveTo(46,5+p,42,-2+p); c.stroke(); },
    scope(c,t,a){ const g=1+Math.sin(t*2)*.05; c.save(); c.scale(g,g); c.fillStyle='#5ad69c'; c.strokeStyle='#14684a'; c.lineWidth=4;
      for(let i=0;i<6;i++){ const an=i*TAU/6+t*.5; c.beginPath(); c.moveTo(Math.cos(an)*30,Math.sin(an)*30); c.quadraticCurveTo(Math.cos(an+.5)*60,Math.sin(an+.5)*60,Math.cos(an)*68+Math.sin(t*3+i)*6,Math.sin(an)*68); c.lineWidth=10; c.strokeStyle='#5ad69c'; c.stroke(); }
      c.strokeStyle='#14684a'; c.lineWidth=4; c.beginPath(); c.arc(0,0,40,0,TAU); c.fillStyle='#5ad69c'; c.fill(); c.stroke();
      eyes(c,0,-8,14,9,t,false,a.look); c.fillStyle='#14684a'; c.font='bold 22px system-ui'; c.textAlign='center'; c.fillText('+',-24,34); c.fillText('+',0,40); c.fillText('+',24,34); c.restore(); },
    publisher(c,t,a){ const p=Math.sin(t*1.5)*2; // suit + top hat + dollar sign
      c.fillStyle='#22273a'; c.strokeStyle='#0c0f1a'; c.lineWidth=4; c.beginPath(); c.moveTo(-50,56); c.lineTo(-38,10+p); c.lineTo(38,10+p); c.lineTo(50,56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle='#fff'; c.beginPath(); c.moveTo(-12,12+p); c.lineTo(0,50); c.lineTo(12,12+p); c.fill(); c.fillStyle='#c0b030'; c.beginPath(); c.moveTo(-5,16+p); c.lineTo(5,16+p); c.lineTo(7,44); c.lineTo(0,52); c.lineTo(-7,44); c.fill();
      c.fillStyle='#f0c8a0'; c.strokeStyle='#8a5a3a'; c.beginPath(); c.arc(0,-14+p,30,0,TAU); c.fill(); c.stroke();
      c.fillStyle='#111'; c.fillRect(-40,-40+p,80,7); c.fillStyle='#16192b'; rr(c,-24,-86+p,48,50,4); c.fill(); c.fillStyle='#c0b030'; c.fillRect(-24,-48+p,48,8);
      c.fillStyle='#c0b030'; c.font='bold 16px system-ui'; c.textAlign='center'; c.fillText('$',0,-60+p);
      c.fillStyle='#fff'; c.beginPath(); c.arc(-11,-18+p,7,0,TAU); c.arc(11,-18+p,7,0,TAU); c.fill(); c.fillStyle='#111'; const lx=(a.look||0)*2; c.beginPath(); c.arc(-11+lx,-17+p,3,0,TAU); c.arc(11+lx,-17+p,3,0,TAU); c.fill();
      c.strokeStyle='#111'; c.lineWidth=3; c.beginPath(); c.moveTo(-20,-30+p); c.lineTo(-5,-26+p); c.moveTo(20,-30+p); c.lineTo(5,-26+p); c.stroke();
      c.strokeStyle='#111'; c.lineWidth=2; c.beginPath(); c.arc(0,0+p,10,Math.PI*1.15,Math.PI*1.85); c.stroke();
      c.strokeStyle='#2a2a2a'; c.lineWidth=3; c.beginPath(); c.moveTo(-14,-2+p); c.lineTo(14,-2+p); c.stroke(); }
  };
  A.enemy = function(c,kind,x,y,s,t,st){
    st=st||{}; c.save(); c.translate(x,y);
    // hit flash / lunge / death
    const lunge=st.lunge||0; c.translate(0,lunge*28); c.scale(s*(1+lunge*.1),s*(1-lunge*.06));
    if(st.dead) { c.globalAlpha=Math.max(0,1-st.dead); c.rotate(st.dead*.6); c.scale(1-st.dead*.3,1-st.dead*.3); }
    c.fillStyle='rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0,52,40,9,0,0,TAU); c.fill();
    c.lineJoin='round';
    (E[kind]||E.ticket)(c,t,st);
    if(st.flash>0){ c.globalCompositeOperation='source-atop'; c.fillStyle='rgba(255,255,255,'+Math.min(.85,st.flash*3)+')'; c.fillRect(-110,-110,220,220); }
    c.restore();
  };
  A.enemyKinds = Object.keys(E);

  /* ---- pit / machine backdrop (cached by caller) ---- */
  A.drawMachine = function(c,L,genreCol){
    // cabinet
    c.fillStyle='#1b2038'; rr(c,L.mx-4,L.railY-26,L.mw+8,L.pitB-L.railY+34,14); c.fill();
    c.strokeStyle='#3a4572'; c.lineWidth=3; c.stroke();
    // marquee
    const mg=c.createLinearGradient(L.mx,L.railY-24,L.mx+L.mw,L.railY-24); mg.addColorStop(0,'#ff4d6d'); mg.addColorStop(.5,'#ffd24a'); mg.addColorStop(1,'#4da3ff');
    c.fillStyle=mg; rr(c,L.mx+6,L.railY-22,L.mw-12,5,2.5); c.fill();
    // rail
    c.fillStyle='#303a60'; rr(c,L.mx+8,L.railY-3,L.mw-16,6,3); c.fill();
    // pit back
    const pg=c.createLinearGradient(0,L.pitT,0,L.pitB); pg.addColorStop(0,'#232a4a'); pg.addColorStop(1,'#141830');
    c.fillStyle=pg; rr(c,L.px0-3,L.pitT,L.px1-L.px0+6,L.pitB-L.pitT+2,8); c.fill();
    c.strokeStyle='rgba(120,140,220,.08)'; c.lineWidth=1;
    for(let x=L.px0;x<L.px1;x+=24){ c.beginPath(); c.moveTo(x,L.pitT); c.lineTo(x,L.pitB); c.stroke(); }
    for(let y=L.pitT;y<L.pitB;y+=24){ c.beginPath(); c.moveTo(L.px0,y); c.lineTo(L.px1,y); c.stroke(); }
    // floor strip
    c.fillStyle='#0d1022'; c.fillRect(L.px0-3,L.pitB-5,L.px1-L.px0+6,6);
    // chute tube
    c.fillStyle='#10142a'; rr(c,L.cx0-26,L.pitT-28,52,L.pitB-L.pitT+30,10); c.fill();
    c.strokeStyle='#4a5aa0'; c.lineWidth=2.5; c.stroke();
    c.fillStyle='rgba(255,210,74,.12)'; c.fillRect(L.cx0-22,L.pitT+20,44,L.pitB-L.pitT-30);
    c.fillStyle='#ffd24a'; c.font='bold 9px system-ui'; c.textAlign='center'; c.fillText('SHIP',L.cx0,L.pitT+14);
    for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(L.cx0-8,L.pitT+36+i*20); c.lineTo(L.cx0,L.pitT+46+i*20); c.lineTo(L.cx0+8,L.pitT+36+i*20); c.strokeStyle='rgba(255,210,74,.35)'; c.lineWidth=2.5; c.stroke(); }
  };
  return A;
})();
