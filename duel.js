/* Carré — Arène 1v1.
   Duel en manches contre un bot (7 paliers, un personnage par palier) ou contre un vrai joueur (partie publique ou salon privé).
   Points comme un duel GeoGuessr : chaque manche rapporte jusqu'à 1000 points (justesse × rapidité) ; celui qui marque le moins
   perd la différence en points de vie (5000 au départ), avec un multiplicateur qui monte à partir de la 4e manche.
   En ligne : connexion directe entre les deux navigateurs (WebRTC) ; PeerJS sert seulement à se trouver (aucun serveur à nous).
   Classement : points façon Elo ; chaque duel en ligne échange les classements connus des deux joueurs. */
(function(){
"use strict";
const HP0=5000, MAXR=15, PFX='carre-arena-v1-', PEERJS='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', ME_COL='#8fb3c4';
const PARTS_D=[['mix','Toutes les parties'],['1','P1 · Photos'],['2','P2 · Questions-réponses'],['3','P3 · Conversations'],['4','P4 · Exposés'],['5','P5 · Phrases'],['6','P6 · Textes'],['7','P7 · Documents']];
const partName=p=>(PARTS_D.find(x=>x[0]===String(p))||PARTS_D[0])[1];
const BOTS=[
 {id:'leo',name:'Léo',ini:'LÉ',role:'Stagiaire',tier:'Bronze',elo:650,acc:.5,spd:[.55,.95],col:'#d39a62',
  hi:"Je révise le TOEIC entre deux photocopies. Sois indulgent !",win:"Ah ! Même moi je peux gagner ?",lose:"Bien joué. Je retourne à mes photocopies."},
 {id:'maya',name:'Maya',ini:'MA',role:'Étudiante Erasmus',tier:'Argent',elo:850,acc:.6,spd:[.45,.85],col:'#b9c6d6',
  hi:"Six mois à Dublin : je comprends tous les accents… presque.",win:"Dublin m'a bien entraînée !",lose:"OK, tu écoutes mieux que moi."},
 {id:'karim',name:'Karim',ini:'KA',role:'Commercial export',tier:'Or',elo:1050,acc:.7,spd:[.38,.75],col:'#f2c230',
  hi:"Je négocie en anglais toute la journée. Le temps, c'est de l'argent.",win:"Affaire conclue. Pour moi.",lose:"Belle négociation. Le contrat est pour toi."},
 {id:'sofia',name:'Sofia',ini:'SO',role:'Assistante de direction',tier:'Platine',elo:1250,acc:.78,spd:[.3,.62],col:'#4fd1c5',
  hi:"Je lis 200 e-mails par jour. La partie 7 ne me fait pas peur.",win:"Classé, archivé, gagné.",lose:"Impressionnant. Je te mets en copie de tous mes e-mails."},
 {id:'james',name:'James',ini:'JA',role:'Manager à Londres',tier:'Diamant',elo:1450,acc:.86,spd:[.24,.52],col:'#7fb2ff',
  hi:"Native speaker, mate. Let's see what you've got.",win:"Cheers, that was fun!",lose:"Brilliant. Proper brilliant."},
 {id:'evans',name:'Dr Evans',ini:'DE',role:'Examinatrice TOEIC',tier:'Maître',elo:1650,acc:.92,spd:[.18,.42],col:'#c99bff',
  hi:"J'ai corrigé dix mille copies. Je connais chaque piège.",win:"Comme prévu. Revois tes pièges.",lose:"Rien à redire. Le jour J ne te fera pas peur."},
 {id:'n990',name:'990',ini:'990',role:'La machine',tier:'Légende',elo:1900,acc:.97,spd:[.1,.28],col:'#ff6b81',
  hi:"SCORE CIBLE : 990. PROBABILITÉ DE VICTOIRE : 97 %.",win:"RÉSULTAT CONFORME AUX PRÉVISIONS.",lose:"ERREUR… ADVERSAIRE SUPÉRIEUR DÉTECTÉ."}];
const TIERS=BOTS.map(b=>b.tier);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.random()*(b-a);
const fmtS=ms=>(Math.round(ms/100)/10).toString().replace('.',',')+' s';
const mult=r=>r<3?1:1+.5*(r-2);
const multTxt=m=>'×'+String(m).replace('.',',');
/* les explications ne contiennent que <b> et <i> : on échappe tout le reste (elles peuvent venir de l'autre joueur) */
const safe=s=>esc(s||'').replace(/&lt;(\/?)(b|i)&gt;/g,'<$1$2>');

/* ---------- Profil, paliers, classement ---------- */
function store(){ let s=LS.get('duel',null); const fresh=!s||!s.me; s=s&&typeof s==='object'?s:{};
  if(!s.me) s.me={id:'p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4),name:'Joueur '+Math.floor(1000+Math.random()*9000),rating:800,w:0,l:0,d:0,n:0};
  s.beat=s.beat||{}; s.board=s.board||{}; s.hist=s.hist||[]; s.part=s.part||'mix'; s.tab=s.tab||'bots';
  if(fresh) LS.set('duel',s); return s; }
const put=s=>LS.set('duel',s);
function palier(s){ let k=-1; BOTS.forEach((b,i)=>{ if(s.beat[b.id]) k=i; }); return k<0?{name:'Aucun',col:ME_COL,i:-1}:{name:BOTS[k].tier,col:BOTS[k].col,i:k}; }
function myProf(s){ const p=palier(s); return {id:s.me.id,name:s.me.name,rating:s.me.rating,w:s.me.w,l:s.me.l,d:s.me.d,n:s.me.n,tier:p.i<0?'':p.name,ts:Date.now()}; }
const tierCol=t=>{ const b=BOTS.find(x=>x.tier===t); return b?b.col:ME_COL; };
const expect=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
const eloDelta=(a,b,res,n)=>Math.round((n<10?40:28)*(res-expect(a,b)));
function cleanProf(p){ if(!p||typeof p!=='object') return null; const id=String(p.id||''); if(!/^p[a-z0-9]{4,23}$/.test(id)) return null;
  const num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0)));
  return {id,name:String(p.name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,18)||'Joueur',rating:num(p.rating,100,4000),w:num(p.w,0,1e5),l:num(p.l,0,1e5),d:num(p.d,0,1e5),n:num(p.n,0,1e5),tier:TIERS.includes(p.tier)?p.tier:'',ts:num(p.ts,0,Date.now()+864e5)}; }
function merge(s,list){ (Array.isArray(list)?list.slice(0,80):[]).forEach(x=>{ const p=cleanProf(x); if(!p||p.id===s.me.id) return; const o=s.board[p.id]; if(!o||(o.ts||0)<p.ts) s.board[p.id]=Object.assign({},o||{},p); });
  const ids=Object.keys(s.board); if(ids.length>300) ids.sort((a,b)=>s.board[a].ts-s.board[b].ts).slice(0,ids.length-300).forEach(k=>delete s.board[k]); }
const boardOut=s=>Object.values(s.board).sort((a,b)=>b.ts-a.ts).slice(0,60).map(cleanProf).filter(Boolean).concat([myProf(s)]);
const initials=n=>String(n||'?').replace(/[^\p{L}\p{N} ]/gu,'').split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase()||'?';
const av=(p,sz)=>`<span class="dav" style="--c:${p.col||tierCol(p.tier)};--s:${sz||44}px" aria-hidden="true">${esc(p.ini||initials(p.name))}</span>`;

/* ---------- Questions venues de l'autre joueur : on ne garde que des champs connus, au bon type ---------- */
function cleanQ(q){ if(!q||typeof q!=='object') return null; const s=v=>typeof v==='string'?v.slice(0,8000):'';
  const o={id:s(q.id).slice(0,60)||'q',part:+q.part,sec:q.sec==='L'?'L':'R',q:s(q.q),opts:(Array.isArray(q.opts)?q.opts:[]).slice(0,4).map(s),ans:Number.isInteger(q.ans)?q.ans:-1,
    expl:s(q.expl),fr:s(q.fr),sk:s(q.sk).slice(0,40)||null,theme:s(q.theme).slice(0,40)||null,trap:s(q.trap).slice(0,80),refer:s(q.refer).slice(0,80),docTitle:s(q.docTitle).slice(0,80)};
  if(Array.isArray(q.otraps)) o.otraps=q.otraps.slice(0,4).map(x=>s(x).slice(0,80));
  if(Number.isInteger(q.blank)) o.blank=q.blank;
  if(typeof q.doc==='string') o.doc=s(q.doc);
  if(Array.isArray(q.docs)) o.docs=q.docs.slice(0,3).map(d=>({label:s(d&&d.label).slice(0,80),text:s(d&&d.text),url:s(d&&d.url).slice(0,120)||undefined,tabs:Array.isArray(d&&d.tabs)?d.tabs.slice(0,6).map(x=>s(x).slice(0,30)):undefined,tab:Number.isInteger(d&&d.tab)?d.tab:0}));
  if(Array.isArray(q.lines)) o.lines=q.lines.slice(0,40).map(l=>[['W','M','N','W2','M2'].includes(l&&l[0])?l[0]:'N',s(l&&l[1]).slice(0,600)]);
  if(q.graph&&Array.isArray(q.graph.rows)) o.graph={title:s(q.graph.title).slice(0,80),kind:s(q.graph.kind).slice(0,30)||undefined,rows:q.graph.rows.slice(0,12).map(r=>(Array.isArray(r)?r:[]).slice(0,6).map(x=>s(x).slice(0,60)))};
  if(typeof q.img==='string'&&/^img\/p1\/[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(q.img)){ o.img=q.img; const c=q.credit||{}; o.credit={author:s(c.author).slice(0,80),license:s(c.license).slice(0,40),page:/^https:\/\/commons\.wikimedia\.org\//.test(c.page||'')?s(c.page):'#'}; }
  if(typeof q.scene==='string'&&Object.prototype.hasOwnProperty.call(SCENES,q.scene)) o.scene=q.scene;
  if(!(o.part>=1&&o.part<=7)||o.opts.length<2||o.ans<0||o.ans>=o.opts.length) return null;
  if(o.part===1&&!o.img&&!o.scene) return null;
  return o; }
function cleanRounds(R){ if(!Array.isArray(R)||!R.length||R.length>MAXR) return null; const out=[];
  for(const g of R){ if(!Array.isArray(g)||!g.length||g.length>5) return null; const c=g.map(cleanQ); if(c.some(x=>!x)) return null; c.forEach(x=>x.gn=c.length); out.push(c); }
  return out; }
const cleanPart=p=>PARTS_D.some(x=>x[0]===String(p))?String(p):'mix';

/* ---------- Règles de manche ---------- */
function limitOf(g){ const p=g[0].part, n=g.length;
  if(p===1) return 12; if(p===2) return 10; if(p===3||p===4) return 10+8*n; if(p===5) return 20; if(p===6) return 20+18*n;
  const w=(g[0].docs?g[0].docs.map(d=>d.text).join(' '):g[0].doc||'').split(/\s+/).length; return Math.round(15+18*n+w/4); }
const capOf=g=>8+4*g.length;   /* dès que l'adversaire a répondu, il te reste au plus ce nombre de secondes */
function scoreOf(g,sub,T){ if(!sub) return {ok:0,pts:0}; const ok=g.filter((q,i)=>sub.picks[i]===q.ans).length; const sp=Math.max(0,1-sub.ms/1000/T);
  return {ok,pts:Math.round(1000*ok/g.length*(.5+.5*sp))}; }

/* ======================================================================
   LOBBY
   ====================================================================== */
let D=null, TICK=0, NET=null, MM=null, STATUS={el:'',html:''};
function open(tab){ if(D&&!D.over) return show('duel'); show('arene'); lobby(tab); }
function lobby(tab){ const s=store(); if(tab&&['bots','online','rank','rules'].includes(tab)&&tab!==s.tab){ s.tab=tab; put(s); }
  const me=s.me, pl=palier(s), W=$('#areneIn'); if(!W) return;
  W.innerHTML=`
  <div class="vhead"><div><span class="crumb"><span>S'entraîner</span><span>›</span><b>Arène 1v1</b></span><h2>L'arène.</h2></div>
    <p class="muted ahint">Réponds juste <b>et</b> vite. À chaque manche, celui qui marque le moins perd des points de vie.</p></div>
  <section class="ame">
    ${av({name:me.name,col:pl.col},56)}
    <label class="aname"><span class="label">Ton pseudo</span><input id="aName" maxlength="18" value="${esc(me.name)}" autocomplete="nickname" spellcheck="false"></label>
    <div class="astat"><span class="label">Palier</span><b class="tierv" style="--c:${pl.col}">${esc(pl.name)}</b></div>
    <div class="astat"><span class="label">Points</span><b class="mono">${me.rating}</b></div>
    <div class="astat"><span class="label">V · D · N</span><b class="mono">${me.w} · ${me.l} · ${me.d}</b></div>
  </section>
  <div class="apick"><span class="label">Partie jouée</span><div class="aparts" role="group" aria-label="Partie jouée">${PARTS_D.map(([k,t])=>`<button class="apc" data-part="${k}" aria-pressed="${s.part===k}">${esc(t)}</button>`).join('')}</div></div>
  <div class="atabs" role="tablist">${[['bots','Contre un bot'],['online','En ligne'],['rank','Classement'],['rules','Règles']].map(([k,t])=>`<button role="tab" data-tab="${k}" aria-selected="${s.tab===k}">${t}</button>`).join('')}</div>
  <div id="aBody">${s.tab==='online'?onlineHTML(s):s.tab==='rank'?rankHTML(s):s.tab==='rules'?rulesHTML():botsHTML(s)}</div>`;
  const nm=$('#aName'); nm.onchange=nm.onblur=()=>{ const v=nm.value.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,18); const s2=store(); if(v&&v!==s2.me.name){ s2.me.name=v; put(s2); toast('Pseudo enregistré'); } nm.value=store().me.name; };
  nm.onkeydown=e=>{ if(e.key==='Enter') nm.blur(); };
  W.querySelectorAll('.apc').forEach(b=>b.onclick=()=>{ if(MM) return toast('Annule la recherche avant de changer de partie.'); const s2=store(); s2.part=b.dataset.part; put(s2); lobby(); });
  W.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>lobby(b.dataset.tab));
  W.querySelectorAll('[data-bot]').forEach(b=>b.onclick=()=>startBot(+b.dataset.bot));
  const pg=$('#pubGo'); if(pg) pg.onclick=()=>searchPublic(store().part);
  const rn=$('#roomNew'); if(rn) rn.onclick=()=>createRoom(store().part);
  const rj=$('#roomJoin'), rc=$('#roomCode'); if(rj){ rc.oninput=()=>{ rc.value=rc.value.toUpperCase().replace(/[^A-Z0-9]/g,''); }; rc.onkeydown=e=>{ if(e.key==='Enter') rj.click(); }; rj.onclick=()=>joinRoom(rc.value); }
  if(STATUS.el) setStatus(STATUS.el,STATUS.html);
}
function botsHTML(s){
  return `<div class="ladder">${BOTS.map((b,i)=>{ const open=i===0||s.beat[BOTS[i-1].id], won=s.beat[b.id];
    return `<button class="botc${open?'':' locked'}${won?' won':''}" data-bot="${i}" style="--c:${b.col}" ${open?'':'disabled'}>
      <span class="bt"><span class="label">Palier ${i+1}</span><span class="tierc">${b.tier}</span></span>
      <span class="bh">${av(b,58)}<span class="bn"><b>${esc(b.name)}</b><small>${esc(b.role)}</small></span></span>
      <span class="lvl" aria-label="Niveau ${i+1} sur 7">${BOTS.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</span>
      <span class="bq">« ${esc(b.hi)} »</span>
      <span class="go">${won?'✓ Battu · rejouer →':open?'Défier →':'Verrouillé · bats '+esc(BOTS[i-1].name)}</span>
    </button>`; }).join('')}</div>
  <p class="muted asmall">Bats le personnage d'un palier pour débloquer le suivant. Chaque duel compte pour tes points de classement.</p>`;
}
function onlineHTML(s){
  return `<div class="aon">
    <div class="apanel"><span class="label">Partie publique</span><h3>Trouver un adversaire</h3>
      <p class="muted">Tu affrontes le premier joueur qui cherche un duel sur <b>${esc(partName(s.part))}</b>.</p>
      <div class="arow"><button class="btn hi" id="pubGo">Rechercher un adversaire</button></div><div class="ast" id="pubSt" aria-live="polite"></div></div>
    <div class="apanel"><span class="label">Salon privé</span><h3>Jouer avec un ami</h3>
      <p class="muted">Crée un salon et envoie le code, ou entre celui de ton ami. La partie choisie est celle de la personne qui crée le salon.</p>
      <div class="arow"><button class="btn" id="roomNew">Créer un salon</button></div>
      <div class="arow"><input id="roomCode" class="acode" placeholder="CODE" maxlength="5" autocomplete="off" spellcheck="false" aria-label="Code du salon"><button class="btn" id="roomJoin">Rejoindre</button></div>
      <div class="ast" id="roomSt" aria-live="polite"></div></div>
  </div>
  <p class="muted asmall">Connexion directe entre vos deux navigateurs. Ton adversaire doit avoir Carré ouvert lui aussi (sur son ordinateur ou en ligne). Il faut une connexion internet.</p>`;
}
function rankHTML(s){
  const me=Object.assign(myProf(s),{me:true,col:palier(s).col});
  const rows=[me,...BOTS.map(b=>({name:b.name,ini:b.ini,rating:b.elo,bot:true,tier:b.tier,col:b.col})),...Object.values(s.board)].sort((a,b)=>b.rating-a.rating);
  const H=s.hist.slice(0,12);
  return `<div class="apanel"><span class="label">Classement</span><div class="tbl"><table class="arank"><thead><tr><th>#</th><th>Joueur</th><th>Palier</th><th>Points</th><th>V · D</th></tr></thead><tbody>
    ${rows.map((r,i)=>`<tr class="${r.me?'me':''}"><td class="mono">${i+1}</td><td><span class="who">${av(r,28)}<span>${esc(r.name)}${r.me?' <span class="tagm">toi</span>':r.bot?' <span class="tagb">bot</span>':r.met?'':' <span class="tagb">classement partagé</span>'}</span></span></td><td>${esc(r.tier||'—')}</td><td class="mono">${r.rating}</td><td class="mono">${r.bot?'—':(r.w||0)+' · '+(r.l||0)}</td></tr>`).join('')}
  </tbody></table></div>
  <p class="muted asmall">Points de classement façon Elo : battre plus fort que toi rapporte beaucoup, perdre contre plus faible coûte cher. Chaque duel en ligne échange vos classements : les joueurs déjà affrontés par ton adversaire apparaissent aussi.</p></div>
  ${H.length?`<div class="apanel"><span class="label">Derniers duels</span><div class="ahist">${H.map(h=>`<div class="hrow2"><span class="tag ${h.res===1?'ok':h.res===0?'ko':''}">${h.res===1?'Victoire':h.res===0?'Défaite':'Égalité'}</span><span>contre <b>${esc(h.op)}</b>${h.bot?'':' · en ligne'}</span><span class="muted">${esc(partName(h.part))}</span><span class="mono ${h.delta>=0?'up':'down'}">${h.delta>=0?'+':''}${h.delta}</span></div>`).join('')}</div></div>`:''}`;
}
function rulesHTML(){
  return `<div class="apanel arules"><span class="label">Comment on gagne</span>
  <ol>
    <li><b>Une manche</b> = une question (parties 1, 2 et 5) ou un audio / un document entier avec toutes ses questions (parties 3, 4, 6 et 7).</li>
    <li><b>Jusqu'à 1000 points par manche</b> : justesse × rapidité. Tout juste tout de suite = 1000 ; tout juste à la dernière seconde = 500 ; faux = 0. Avec plusieurs questions, les points sont proportionnels aux bonnes réponses.</li>
    <li><b>5000 points de vie chacun.</b> À chaque manche, celui qui marque le moins perd la différence.</li>
    <li><b>Les dégâts montent</b> : ×1 pour les manches 1 à 3, puis ×1,5, ×2, ×2,5… Le duel s'arrête quand quelqu'un tombe à 0, ou après ${MAXR} manches (le plus de points de vie gagne).</li>
    <li><b>Dès que ton adversaire a répondu</b>, il te reste au plus 12 secondes (un peu plus pour un document à plusieurs questions).</li>
    <li><b>Écoute</b> : le chrono démarre à la fin de l'audio. En parties 3 et 4, les questions sont affichées : tu peux répondre pendant l'audio.</li>
    <li><b>Une seule question ?</b> Ta réponse part dès le clic. Plusieurs questions : réponds puis valide.</li>
  </ol></div>`;
}
function setStatus(id,html){ STATUS={el:id,html}; const e=document.getElementById(id); if(e) e.innerHTML=html; const c=document.getElementById('mmCancel'); if(c) c.onclick=()=>{ cancelSearch(); setStatus(id,'Recherche annulée.'); }; }

/* ======================================================================
   DUEL
   ====================================================================== */
function startBot(i){ const b=BOTS[i], s=store(); if(!b||(i>0&&!s.beat[BOTS[i-1].id])) return;
  newDuel({kind:'bot',part:s.part,rounds:GEN.duelRounds(s.part,MAXR),bot:b,op:{name:b.name,ini:b.ini,rating:b.elo,tier:b.tier,col:b.col}}); }
function newDuel(o){
  clearTimers(); stopAudio(); const s=store(), pl=palier(s);
  D={kind:o.kind,host:!!o.host,part:o.part,rounds:o.rounds,bot:o.bot||null,op:o.op,r:-1,hp:[HP0,HP0],res:[],over:false,timers:[],again:{me:false,op:false},
     me:{name:s.me.name,rating:s.me.rating,tier:pl.i<0?'':pl.name,col:pl.col}};
  clearInterval(TICK); TICK=setInterval(tick,200);
  show('duel');
  if(D.kind==='bot'||D.host) startRound(0); else { $('#duel').innerHTML=`<div class="gut"><div class="dwrap"><p class="dstat">Connexion à ${esc(D.op.name)}…</p></div></div>`; }
}
const later=(ms,f)=>{ const t=setTimeout(f,ms); if(D) D.timers.push(t); return t; };
function clearTimers(){ if(D){ D.timers.forEach(clearTimeout); D.timers=[]; } }
function startRound(r){
  if(!D||D.over||r>=D.rounds.length) return; clearTimers(); stopAudio();
  const g=D.rounds[r]; Object.assign(D,{r,g,picks:g.map(()=>null),mySub:null,opSub:null,t0:0,deadline:0,capPending:false,T:limitOf(g),phase:'intro',audioDone:g[0].sec!=='L',botT:0,lastStat:''});
  if(D.kind==='net'&&D.host) send({t:'round',r});
  if(D.early&&D.early.r===r) opSubmit(D.early); D.early=null;
  drawRound(); later(r===0?2600:1700,begin);
}
function begin(){ if(!D||D.over) return; const q=D.g[0];
  if(q.sec==='L'){ D.phase='listen'; drawRound(); const lines=scriptFor(q,false), est=lines.reduce((a,l)=>a+l.t.length,0)/12*1000+3000; let done=false;
    const end=()=>{ if(done||!D||D.g[0]!==q||D.phase==='reveal') return; done=true; D.audioDone=true; clock(); };
    speakLines(lines,1,end); later(est+5000,end); }
  else { D.phase='play'; drawRound(); clock(); } }
function clock(){ if(!D||D.t0) return; D.t0=Date.now(); D.deadline=D.t0+D.T*1000; if(D.capPending) D.deadline=Math.min(D.deadline,Date.now()+capOf(D.g)*1000);
  if(D.phase!=='reveal') D.phase=D.mySub?'wait':'play';
  if(D.g[0].part<=2&&!D.mySub) refreshCard(); else updateUI();
  if(D.kind==='bot') botPlan(); }
function botPlan(){ const b=D.bot, g=D.g, pen={1:0,2:.04,3:.04,4:.05,5:.03,6:.05,7:.06}[g[0].part]||0;
  const picks=g.map(q=>{ if(Math.random()<b.acc-pen) return q.ans; const o=q.opts.map((_,i)=>i).filter(i=>i!==q.ans); return o[Math.floor(Math.random()*o.length)]; });
  let ms=D.T*1000*rnd(b.spd[0],b.spd[1]);
  if(D.mySub) ms=Math.min(ms,capOf(g)*1000*rnd(.35,.95));
  D.botPick={picks,at:D.t0+ms}; D.botT=later(ms,()=>opSubmit({r:D.r,picks,ms:Math.round(ms)})); }
function pick(j,k){ if(!D||D.mySub||D.phase==='intro'||D.phase==='reveal') return; const q=D.g[j]; if(!q||k<0||k>=q.opts.length) return;
  if(q.part<=2&&!D.audioDone) return;
  D.picks[j]=k;
  if(D.g.length===1) return submit();
  if(D.g[0].part===6) refreshCard(); else { const box=document.querySelector(`#dCard .qb[data-q="${j}"]`); if(box) box.querySelectorAll('.opt').forEach((o,m)=>o.classList.toggle('sel',m===k)); }
  updateUI(); }
function submit(){ if(!D||D.mySub||D.phase==='intro'||D.phase==='reveal') return;
  const ms=D.t0?Math.max(0,Math.min(D.T*1000,Date.now()-D.t0)):0;
  D.mySub={r:D.r,picks:D.picks.slice(),ms};
  if(D.kind==='net') send({t:'sub',r:D.r,picks:D.mySub.picks,ms});
  else if(D.botPick&&!D.opSub&&D.t0){ /* le bot voit que tu as répondu : il ne lui reste que quelques secondes */
    const capAt=Date.now()+capOf(D.g)*1000*rnd(.35,.95); if(D.botPick.at>capAt){ clearTimeout(D.botT); const ms2=capAt-D.t0; D.botT=later(capAt-Date.now(),()=>opSubmit({r:D.r,picks:D.botPick.picks,ms:Math.round(ms2)})); } }
  if(D.opSub) return reveal();
  D.phase=D.t0?'wait':D.phase; refreshCard(); }
function opSubmit(sub){ if(!D||D.over||!sub) return; if(sub.r!==D.r){ if(sub.r>D.r) D.early=sub; return; } if(D.opSub) return;
  D.opSub=sub;
  if(D.mySub) return reveal();
  if(D.t0) D.deadline=Math.min(D.deadline,Date.now()+capOf(D.g)*1000); else D.capPending=true;
  sound('ok'); updateUI(); }
function tick(){ if(!D||D.over) return;
  if(D.t0&&!D.mySub&&D.phase!=='reveal'&&Date.now()>=D.deadline){ submit(); return; }
  updateUI(); }
function reveal(){ if(!D||D.phase==='reveal') return; clearTimers(); stopAudio(); D.phase='reveal';
  const g=D.g, a=scoreOf(g,D.mySub,D.T), b=scoreOf(g,D.opSub,D.T), m=mult(D.r), dmg=Math.round(Math.abs(a.pts-b.pts)*m), lo=a.pts<b.pts?0:b.pts<a.pts?1:-1;
  const before=D.hp.slice(); if(lo>=0) D.hp[lo]=Math.max(0,D.hp[lo]-dmg);
  D.res.push({a,b,dmg,lo,ms:[D.mySub.ms,D.opSub.ms],n:g.length});
  /* les réponses comptent dans tes statistiques et tes erreurs, comme à l'entraînement */
  g.forEach((q,j)=>{ const ch=D.mySub.picks[j], ok=ch===q.ans;
    try{ logAns({src:'ex',part:q.part,theme:q.theme||null,sk:q.sk||null,trap:ok?q.trap:((q.otraps&&q.otraps[ch])||q.trap),ok,qt:ok?undefined:(q.q||'Photo').slice(0,110),ms:D.mySub.ms}); if(!ok) errAdd(q); else errFix(q); }catch(e){} });
  drawReveal(before,{a,b,dmg,lo,m});
  sound(lo===1?'ok':lo===0?'ko':'ok');
  const end=D.hp[0]<=0||D.hp[1]<=0||D.r>=D.rounds.length-1;
  if(end) later(3200,()=>finishDuel());
  else if(D.kind==='bot'||D.host){ const wait=Math.min(14000,6000+g.length*1500); D.nextAt=Date.now()+wait; later(wait,()=>startRound(D.r+1)); }
}
function finishDuel(forfeit){ if(!D||D.over) return; D.over=true; clearTimers(); stopAudio();
  const res=forfeit==='me'?0:forfeit==='op'?1:D.hp[0]>D.hp[1]?1:D.hp[0]<D.hp[1]?0:.5;
  const s=store(), opR=D.op.rating, before=s.me.rating, delta=eloDelta(D.me.rating,opR,res,s.me.n);
  s.me.rating=Math.max(100,s.me.rating+delta); s.me.n++; if(res===1) s.me.w++; else if(res===0) s.me.l++; else s.me.d++;
  let unlocked=null;
  if(D.kind==='bot'&&res===1&&!s.beat[D.bot.id]){ s.beat[D.bot.id]=Date.now(); const k=BOTS.indexOf(D.bot); unlocked=BOTS[k+1]||'top'; }
  if(D.kind==='net'&&D.op.id){ const o=Object.assign({},s.board[D.op.id]||{},cleanProf(D.op)||{}); o.rating=Math.max(100,D.op.rating+eloDelta(D.op.rating,D.me.rating,1-res,D.op.n||0));
    o.n=(D.op.n||0)+1; if(res===1) o.l=(D.op.l||0)+1; else if(res===0) o.w=(D.op.w||0)+1; else o.d=(D.op.d||0)+1; o.ts=Date.now(); o.met=1; s.board[D.op.id]=o; }
  s.hist.unshift({t:Date.now(),op:D.op.name,bot:D.kind==='bot',part:D.part,res,delta}); s.hist=s.hist.slice(0,30); put(s);
  D.result={res,delta,before,after:s.me.rating,unlocked,forfeit};
  drawEnd();
  const ok=D.res.reduce((x,r)=>x+r.a.ok,0); const xp=ok*5+(res===1?30:0); if(xp) try{ gain(xp,$('#dEndScore')); }catch(e){}
  if(res===1){ try{ confetti(innerWidth/2,innerHeight/3,90); }catch(e){} }
}
function leave(){ if(D&&!D.over){ if(!confirm('Abandonner compte comme une défaite. Quitter le duel ?')) return; if(D.kind==='net') send({t:'quit'}); finishDuel('me'); }
  stopAudio(); clearTimers(); clearInterval(TICK); closeNet(); D=null; open(); }

/* ---------- Affichage du duel ---------- */
function hud(hp){ hp=hp||D.hp; const side=(p,h,cls)=>`<div class="dside ${cls}">${av(p,46)}<div class="dinfo"><b>${esc(p.name)}</b><span class="mono dmeta">${p.rating} pts${p.tier?' · '+esc(p.tier):''}</span>
    <div class="hp" role="meter" aria-valuemin="0" aria-valuemax="${HP0}" aria-valuenow="${h}" aria-label="Points de vie de ${esc(p.name)}"><i style="width:${h/HP0*100}%"></i></div><span class="hpn mono">${h}</span></div></div>`;
  return `<div class="dhud">${side(D.me,hp[0],'me')}<span class="vs" aria-hidden="true">VS</span>${side(D.op,hp[1],'op')}</div>`; }
function cardHTML(rev){ const g=D.g, q=g[0], multi=g.length>1, mine=rev?D.mySub.picks:D.picks; let b='';
  if(multi) b+=`<p class="grp">Questions 1-${g.length} refer to the following ${esc(referOf(q))}.</p>`;
  if(q.sec==='L'){
    if(q.part===1) b+=sceneHTML(q); else if(q.part===2&&!rev) b+=`<p class="stem">Écoute la question, puis les trois réponses.</p>`;
    if(q.graph) b+=graphHTML(q.graph);
    if(!rev) b+=`<div class="audio dau"><span class="eq ${D.phase==='listen'?'on':''}" aria-hidden="true">${'<i></i>'.repeat(7)}</span><span class="note">${D.phase==='intro'?'L\'audio va démarrer…':D.audioDone?'Audio terminé : le chrono tourne.':'Écoute… Le chrono démarre à la fin de l\'audio.'}</span></div>`;
  } else if(q.doc||q.docs){ const fill={}; if(q.part===6) g.forEach((x,j)=>{ const ch=mine[j]; if(ch!=null) fill[x.blank]={t:x.opts[ch],cls:rev?(ch===x.ans?'ok':'ko'):''}; }); b+=docHTML(q,{base:0,fill}); }
  g.forEach((x,j)=>{ const ch=mine[j], oc=rev?D.opSub.picks[j]:null, hide=x.part<=2&&!rev, stem=x.part===6||x.part<=2?'':esc(x.q), lock=rev||!!D.mySub||D.phase==='intro'||(x.part<=2&&!D.audioDone);
    b+=`<div class="qb" data-q="${j}">${multi||x.part>=3?`<p class="stem qn"><span class="num mono">${j+1}.</span>${stem?` <span>${stem}</span>`:''}</p>`:''}
      <div class="opts ${hide?'row':''}">${x.opts.map((o,m)=>{ let c='opt'; if(ch===m) c+=' sel'; if(rev){ if(m===x.ans) c+=' ok'; else if(m===ch) c+=' ko'; }
        return `<button class="${c}" data-j="${j}" data-k="${m}" ${lock?'disabled':''}><span class="bub">${L4[m]}</span>${hide?'':`<span class="ot">${esc(o)}</span>`}${rev&&oc===m?`<span class="opm" title="Réponse de ${esc(D.op.name)}">${av(D.op,24)}</span>`:''}</button>`; }).join('')}</div>
      ${rev?`<div class="expl"><span><b>Réponse ${L4[x.ans]}.</b> ${safe(x.expl)}</span></div>`:''}</div>`; });
  if(rev&&q.sec==='L') b+=`<details class="frt"><summary>Voir le script audio</summary><div class="script">${esc(scriptFor(q).map(p=>(q.part>=3?WHO[p.who]+' : ':'')+p.t).join('\n'))}</div></details>`;
  if(rev&&q.fr&&q.part!==1) b+=`<details class="frt"><summary>Voir la traduction</summary><p>${esc(q.fr)}</p></details>`;
  return b; }
function drawRound(){ const X=$('#duel'), g=D.g, m=mult(D.r), one=g.length===1;
  X.innerHTML=`<div class="xbar gut"><div class="in"><button class="btn sm" id="dQuit">✕ Abandonner</button>
    <span class="dround"><span class="label">Manche ${D.r+1}</span>${m>1?`<b class="dmul" title="Dégâts multipliés">${multTxt(m)}</b>`:''}</span>
    <span class="timer" id="dTimer">—</span></div></div>
  <div class="gut"><div class="dwrap${one?'':' wide'}">
    ${hud()}
    <p class="dstat" id="dStat"></p>
    <div class="qmeta"><span class="qtag">PART ${g[0].part}</span><span class="label">${esc(PARTS[g[0].part].name)} · ${g.length} question${one?'':'s'} · ${D.T} s</span></div>
    <div class="qcard tr-zone" id="dCard">${cardHTML(false)}</div>
    <div class="dact"><span class="kbd">${one?'Ta réponse part dès le clic · touches A B C D':'Réponds puis valide · A B C D · Entrée'}</span>${one?'':'<button class="btn hi" id="dGo" disabled>Valider</button>'}</div>
  </div></div>
  ${D.phase==='intro'?introHTML():''}`;
  bindRound(); updateUI(); }
function introHTML(){ const g=D.g, m=mult(D.r), first=D.r===0;
  return `<div class="dintro" role="status"><div class="dib">
    ${first?`<div class="divs">${av(D.me,64)}<span class="vs">VS</span>${av(D.op,64)}</div>${D.bot?`<p class="dq">${esc(D.bot.name)} : « ${esc(D.bot.hi)} »</p>`:`<p class="dq">${esc(D.op.name)} · ${D.op.rating} pts</p>`}`:''}
    <span class="label">Manche ${D.r+1}${m>1?' · dégâts '+multTxt(m):''}</span><b class="dbig">${esc(PARTS[g[0].part].name)}</b><span class="muted">${g.length} question${g.length>1?'s':''} · ${D.T} s${g[0].sec==='L'?' après l\'audio':''}</span></div></div>`; }
function bindRound(){ const q=$('#dQuit'); if(q) q.onclick=leave;
  document.querySelectorAll('#dCard .opt').forEach(o=>o.onclick=()=>pick(+o.dataset.j,+o.dataset.k));
  const go=$('#dGo'); if(go) go.onclick=submit; }
function refreshCard(){ const c=$('#dCard'); if(!c||D.phase==='reveal') return; const y=window.scrollY; c.innerHTML=cardHTML(false); bindRound(); window.scrollTo(0,y); updateUI(); }
function updateUI(){ if(!D) return; const t=$('#dTimer'), st=$('#dStat'), go=$('#dGo'), op=esc(D.op.name);
  if(t){ if(D.t0&&D.phase!=='reveal'&&!D.mySub){ const left=Math.max(0,D.deadline-Date.now()); t.textContent=Math.ceil(left/1000)+' s'; t.classList.toggle('low',left<6000); }
    else { t.textContent=D.phase==='listen'?'audio':D.mySub&&D.phase!=='reveal'?'envoyé':'—'; t.classList.remove('low'); } }
  if(st&&D.phase!=='reveal'){ let h, hot=false;
    if(D.phase==='intro') h='Prépare-toi…';
    else if(D.mySub) h=D.opSub?'':`Réponse envoyée. ${op} réfléchit…`;
    else if(D.opSub){ hot=true; h=`<b>${op} a répondu.</b> ${D.t0?'Il te reste '+Math.max(0,Math.ceil((D.deadline-Date.now())/1000))+' s.':'Tu auras '+capOf(D.g)+' s après l\'audio.'}`; }
    else h=D.phase==='listen'?`Audio en cours. ${op} écoute aussi.`:`${op} réfléchit…`;
    if(h!==D.lastStat){ st.innerHTML=h; st.classList.toggle('hot',hot); D.lastStat=h; } }
  if(go){ const n=D.picks.filter(x=>x!=null).length; go.disabled=!!D.mySub||n===0||D.phase==='intro'; go.textContent=D.mySub?'Envoyé':n<D.g.length?`Valider (${n}/${D.g.length})`:'Valider'; } }
function drawReveal(before,R){ const X=$('#duel'), g=D.g, n=g.length;
  const side=(who,sc,ms,win)=>`<div class="rs ${win?'win':''}"><span class="label">${who}</span><b class="mono rsc" data-to="${sc.pts}">0</b><small>${sc.ok}/${n} juste${n>1?'s':''} · ${fmtS(ms)}</small></div>`;
  const last=D.hp[0]<=0||D.hp[1]<=0||D.r>=D.rounds.length-1, driver=D.kind==='bot'||D.host;
  X.innerHTML=`<div class="xbar gut"><div class="in"><button class="btn sm" id="dQuit">✕ Abandonner</button>
    <span class="dround"><span class="label">Manche ${D.r+1}</span>${R.m>1?`<b class="dmul">${multTxt(R.m)}</b>`:''}</span><span class="timer">—</span></div></div>
  <div class="gut"><div class="dwrap${n>1?' wide':''}">
    ${hud(before)}
    <div class="drev">${side('Toi',R.a,D.mySub.ms,R.lo===1)}
      <div class="rmid">${R.lo<0?'<b class="eq0">Égalité</b><small>aucun dégât</small>':`<b class="dmg">−${R.dmg}</b><small>pour ${R.lo===0?'toi':esc(D.op.name)}${R.m>1?' ('+multTxt(R.m)+')':''}</small>`}</div>
      ${side(esc(D.op.name),R.b,D.opSub.ms,R.lo===0)}</div>
    <div class="dnext">${last?'<span class="muted">Fin du duel…</span>':driver?`<button class="btn hi" id="dNext">Manche suivante →</button><span class="nbar"><i id="dNbar"></i></span>`:`<span class="muted">La manche suivante démarre bientôt…</span>`}</div>
    <div class="qcard tr-zone" id="dCard">${cardHTML(true)}</div>
  </div></div>`;
  $('#dQuit').onclick=leave;
  const nx=$('#dNext'); if(nx) nx.onclick=()=>startRound(D.r+1);
  X.querySelectorAll('.rsc').forEach(e=>countUp(e,+e.dataset.to,700));
  const d0=D;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(D!==d0||!D) return; X.querySelectorAll('.dhud .hp').forEach((h,k)=>{ h.querySelector('i').style.width=(D.hp[k]/HP0*100)+'%'; h.setAttribute('aria-valuenow',D.hp[k]); h.nextElementSibling.textContent=D.hp[k]; if(D.hp[k]<before[k]) h.closest('.dside').classList.add('hit'); });
    const nb=$('#dNbar'); if(nb&&D.nextAt){ nb.style.transition=`width ${Math.max(0,D.nextAt-Date.now())}ms linear`; nb.style.width='100%'; } }));
  window.scrollTo(0,0); }
function drawEnd(){ const X=$('#duel'), R=D.result, res=R.res, ok=D.res.reduce((x,r)=>x+r.a.ok,0), tot=D.res.reduce((x,r)=>x+r.n,0), avg=D.res.length?D.res.reduce((x,r)=>x+r.ms[0],0)/D.res.length:0;
  const title=res===1?'Victoire':res===0?'Défaite':'Égalité', why=R.forfeit==='op'?`${esc(D.op.name)} a quitté le duel.`:R.forfeit==='me'?'Tu as abandonné.':'';
  const quote=D.bot?(res===1?D.bot.lose:D.bot.win):'';
  const nextBot=R.unlocked&&R.unlocked!=='top'?R.unlocked:null;
  X.innerHTML=`<div class="xbar gut"><div class="in"><button class="btn sm" id="dBack">← Arène</button><span class="label">Fin du duel</span><span></span></div></div>
  <div class="gut"><div class="dwrap">
    <div class="dend ${res===1?'win':res===0?'lose':''}">
      <span class="label">${D.kind==='bot'?'Contre '+esc(D.op.name)+' · palier '+esc(D.op.tier):'En ligne contre '+esc(D.op.name)} · ${esc(partName(D.part))}</span>
      <h2 id="dEndScore">${title}</h2>
      ${why?`<p class="muted">${why}</p>`:''}
      ${quote?`<p class="dq">${esc(D.op.name)} : « ${esc(quote)} »</p>`:''}
      ${hud()}
      <div class="split">
        <div class="apanel"><span class="label">Points de classement</span><b>${R.after}</b><span class="mono ${R.delta>=0?'up':'down'}">${R.delta>=0?'+':''}${R.delta} (avant : ${R.before})</span></div>
        <div class="apanel"><span class="label">Bonnes réponses</span><b>${ok}/${tot}</b><span class="muted">${D.res.length} manche${D.res.length>1?'s':''}</span></div>
        <div class="apanel"><span class="label">Temps moyen</span><b>${fmtS(avg)}</b><span class="muted">par manche</span></div>
      </div>
      ${nextBot?`<p class="dunlock">Palier <b>${esc(nextBot.tier)}</b> débloqué : ${esc(nextBot.name)} t'attend.</p>`:R.unlocked==='top'?'<p class="dunlock">Tu as battu les 7 paliers. Légende !</p>':''}
      <div class="ctas">
        ${D.kind==='bot'?`<button class="btn ${nextBot?'':'hi'}" id="dAgain">Revanche</button>${nextBot?`<button class="btn hi" id="dNextBot">Défier ${esc(nextBot.name)} →</button>`:''}`:`<button class="btn hi" id="dAgain" ${NET?'':'disabled'}>${NET?'Revanche':'Adversaire parti'}</button>`}
        <button class="btn" id="dBack2">Retour à l'arène</button>
      </div>
      <p class="muted asmall" id="dAgainSt"></p>
    </div>
  </div></div>`;
  const back=()=>{ clearInterval(TICK); closeNet(); D=null; open(); };
  $('#dBack').onclick=back; $('#dBack2').onclick=back;
  const ag=$('#dAgain'); if(ag) ag.onclick=()=>{ if(D.kind==='bot') return startBot(BOTS.indexOf(D.bot)); if(!NET) return; D.again.me=true; ag.disabled=true; ag.textContent='Revanche demandée…'; send({t:'again'}); maybeRematch(); };
  const nb=$('#dNextBot'); if(nb) nb.onclick=()=>startBot(BOTS.indexOf(nextBot));
  window.scrollTo(0,0); }
document.addEventListener('keydown',e=>{ if(current!=='duel'||!D||D.over||D.phase==='reveal'||D.phase==='intro') return; if(e.target.matches('input,textarea,select,summary')) return;
  const k=L4.indexOf(e.key.toUpperCase()); if(k>=0){ const j=D.picks.findIndex(x=>x==null); pick(j<0?D.picks.length-1:j,k); e.preventDefault(); return; }
  if(e.key==='Enter'){ const go=$('#dGo'); if(go&&!go.disabled){ e.preventDefault(); submit(); } } });

/* ======================================================================
   EN LIGNE (PeerJS : mise en relation ; ensuite les deux navigateurs se parlent directement)
   ====================================================================== */
let PJ=null;
function loadPeer(){ if(window.Peer) return Promise.resolve(); if(!PJ) PJ=new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=PEERJS; s.crossOrigin='anonymous';
  s.onload=()=>window.Peer?res():rej({type:'load'}); s.onerror=()=>{ PJ=null; s.remove(); rej({type:'load'}); }; document.head.appendChild(s); }); return PJ; }
function mkPeer(id){ return new Promise((res,rej)=>{ let ok=false; const p=id?new Peer(id,{debug:0}):new Peer({debug:0});
  const to=setTimeout(()=>{ if(ok) return; try{p.destroy()}catch(e){} rej({type:'timeout'}); },12000);
  p.on('open',()=>{ ok=true; clearTimeout(to); res(p); });
  p.on('error',e=>{ if(ok) return; clearTimeout(to); try{p.destroy()}catch(_){} rej(e||{}); });
  p.on('disconnected',()=>{ if(ok&&!p.destroyed&&MM&&MM.peers.includes(p)) try{p.reconnect()}catch(e){} }); }); }
const errTxt=e=>e&&e.type==='browser-incompatible'?'Ton navigateur ne permet pas le jeu en ligne (WebRTC).':e&&e.type==='load'?'Impossible de charger le module en ligne : vérifie ta connexion internet.':'Impossible de joindre le service de mise en relation. Vérifie ta connexion internet et réessaie.';
/* un « invité » frappe chez un « hôte » ; l'hôte répond welcome (libre) ou busy */
function tryJoin(gp,target,part,ms){ return new Promise(res=>{ let done=false, c;
  const fin=v=>{ if(done) return; done=true; clearTimeout(to); gp.off('error',onErr); if(c){ c.off('data',onData); if(!v) try{c.close()}catch(e){} } res(v); };
  const onErr=e=>{ if(e&&e.type==='peer-unavailable') fin(null); };
  const onData=m=>{ if(m&&m.t==='welcome') fin(c); else if(m&&m.t==='busy') fin(null); };
  const to=setTimeout(()=>fin(null),ms||6000);
  gp.on('error',onErr);
  try{ c=gp.connect(target,{reliable:true}); }catch(e){ return fin(null); }
  c.on('open',()=>{ try{ c.send({t:'knock',v:1,part}); }catch(e){ fin(null); } });
  c.on('data',onData); c.on('close',()=>fin(null)); }); }
function acceptGuest(c,hp){ const onData=m=>{ if(!m||m.t!=='knock') return; c.off('data',onData);
    if(!MM||!MM.alive||m.v!==1||(!MM.room&&String(m.part)!==String(MM.part))){ try{ c.send({t:'busy'}); }catch(e){} setTimeout(()=>{ try{c.close()}catch(e){} },500); return; }
    try{ c.send({t:'welcome'}); }catch(e){ return; } matched(c,true,hp); };
  c.on('data',onData); }
function cancelSearch(){ if(!MM) return; MM.alive=false; MM.peers.forEach(p=>{ try{p.destroy()}catch(e){} }); MM=null; }
async function searchPublic(part){ if(MM||NET) return; cancelSearch();
  const mm=MM={alive:true,peers:[],part:String(part),room:false,st:'pubSt'};
  setStatus('pubSt',`<span class="spin" aria-hidden="true"></span>Recherche d'un adversaire sur ${esc(partName(part))}… <button class="linkb" id="mmCancel">Annuler</button>`);
  try{ await loadPeer(); const gp=await mkPeer(); if(!mm.alive) return gp.destroy(); mm.peers.push(gp);
    const slot=k=>PFX+'pub-'+mm.part+'-'+k; let hostP=null, mine=-1;
    while(mm.alive){
      for(let k=0;k<6&&mm.alive;k++){ if(k===mine) continue; const c=await tryJoin(gp,slot(k),mm.part,5000); if(c&&mm.alive) return matched(c,false,gp); if(c) try{c.close()}catch(e){} }
      if(!hostP) for(let k=0;k<6&&!hostP&&mm.alive;k++){ try{ hostP=await mkPeer(slot(k)); mine=k; if(!mm.alive){ hostP.destroy(); return; } mm.peers.push(hostP); hostP.on('connection',c=>acceptGuest(c,hostP)); }
        catch(e){ if(!e||e.type!=='unavailable-id') throw e; } }
      await sleep(5000+Math.random()*6000);
    }
  }catch(e){ if(mm.alive){ cancelSearch(); setStatus('pubSt',esc(errTxt(e))); } } }
const CODEABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
async function createRoom(part){ if(MM||NET) return; const mm=MM={alive:true,peers:[],part:String(part),room:true,st:'roomSt'};
  setStatus('roomSt',`<span class="spin" aria-hidden="true"></span>Création du salon…`);
  try{ await loadPeer(); let hp=null, code='';
    for(let t=0;t<5&&!hp&&mm.alive;t++){ code=[...Array(5)].map(()=>CODEABC[Math.floor(Math.random()*CODEABC.length)]).join('');
      try{ hp=await mkPeer(PFX+'room-'+code); }catch(e){ if(!e||e.type!=='unavailable-id') throw e; } }
    if(!mm.alive){ if(hp) hp.destroy(); return; } if(!hp) throw {type:'server'};
    mm.peers.push(hp); hp.on('connection',c=>acceptGuest(c,hp));
    setStatus('roomSt',`<div class="aroom"><span class="label">Code du salon</span><b class="mono">${code}</b><span class="muted">Envoie ce code à ton ami · ${esc(partName(part))}</span></div><span class="spin" aria-hidden="true"></span>En attente de ton ami… <button class="linkb" id="mmCancel">Fermer le salon</button>`);
  }catch(e){ if(mm.alive){ cancelSearch(); setStatus('roomSt',esc(errTxt(e))); } } }
async function joinRoom(code){ code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length!==5) return setStatus('roomSt','Le code fait 5 caractères.');
  if(MM||NET) return; const mm=MM={alive:true,peers:[],part:store().part,room:true,st:'roomSt'};
  setStatus('roomSt',`<span class="spin" aria-hidden="true"></span>Connexion au salon ${esc(code)}… <button class="linkb" id="mmCancel">Annuler</button>`);
  try{ await loadPeer(); const gp=await mkPeer(); if(!mm.alive) return gp.destroy(); mm.peers.push(gp);
    const c=await tryJoin(gp,PFX+'room-'+code,mm.part,9000);
    if(!mm.alive) return; if(c) return matched(c,false,gp);
    cancelSearch(); setStatus('roomSt','Salon introuvable ou déjà en partie. Vérifie le code.');
  }catch(e){ if(mm.alive){ cancelSearch(); setStatus('roomSt',esc(errTxt(e))); } } }
function matched(c,host,owner){ const mm=MM; if(!mm||!mm.alive){ try{c.close()}catch(e){} return; } mm.alive=false;
  mm.peers.forEach(p=>{ if(p!==owner) try{p.destroy()}catch(e){} }); MM=null;
  if(host) try{ owner.disconnect(); }catch(e){}   /* libère l'adresse publique : le salon ne reçoit plus personne, la partie continue */
  NET={conn:c,host,peer:owner,part:mm.part,last:Date.now(),op:null};
  c.on('data',m=>{ if(NET&&NET.conn===c){ NET.last=Date.now(); onNet(m); } });
  c.on('close',()=>netLost(c)); c.on('error',()=>netLost(c));
  NET.hb=setInterval(()=>{ if(!NET||NET.conn!==c) return; send({t:'ping'}); if(Date.now()-NET.last>15000) netLost(c); },3000);
  const s=store(); send({t:'hello',v:1,prof:myProf(s),board:boardOut(s)});
  setStatus(mm.st,'Adversaire trouvé ! Connexion…'); }
function send(m){ if(NET) try{ NET.conn.send(m); }catch(e){} }
function hostStart(){ if(!NET||!NET.host||!NET.op) return; const raw=GEN.duelRounds(NET.part,MAXR), rounds=cleanRounds(JSON.parse(JSON.stringify(raw)));
  if(!rounds) return; send({t:'start',part:NET.part,rounds}); newDuel({kind:'net',host:true,part:NET.part,rounds,op:opObj()}); }
const opObj=()=>Object.assign({},NET.op,{col:tierCol(NET.op.tier)});
function onNet(m){ if(!m||typeof m!=='object'||!NET) return;
  if(m.t==='hello'){ const p=cleanProf(m.prof); if(!p||m.v!==1){ toast('Version de Carré différente : mettez le site à jour tous les deux.'); return closeNet(); }
    const s=store(); merge(s,m.board); s.board[p.id]=Object.assign({},s.board[p.id]||{},p); put(s); NET.op=p;
    if(NET.host) hostStart(); return; }
  if(m.t==='start'){ if(NET.host) return; const rounds=cleanRounds(m.rounds); if(!rounds||!NET.op){ toast('Partie reçue invalide.'); return closeNet(); }
    NET.part=cleanPart(m.part); newDuel({kind:'net',host:false,part:NET.part,rounds,op:opObj()}); startRound(0); return; }
  if(!D||D.kind!=='net') return;
  if(m.t==='round'){ if(!NET.host&&!D.over&&Number.isInteger(m.r)&&m.r>D.r&&m.r<D.rounds.length) startRound(m.r); return; }
  if(m.t==='sub'){ if(!Number.isInteger(m.r)||!D.rounds[m.r]) return; const g=D.rounds[m.r], T=limitOf(g);
    const picks=g.map((q,i)=>{ const v=Array.isArray(m.picks)?m.picks[i]:null; return Number.isInteger(v)&&v>=0&&v<q.opts.length?v:null; });
    opSubmit({r:m.r,picks,ms:Math.max(0,Math.min(T*1000,Math.round(+m.ms||0)))}); return; }
  if(m.t==='quit'){ if(!D.over){ toast(D.op.name+' a abandonné : victoire !'); finishDuel('op'); } return; }
  if(m.t==='again'){ if(D.over){ D.again.op=true; const st=$('#dAgainSt'); if(st&&!D.again.me) st.textContent=D.op.name+' veut une revanche !'; maybeRematch(); } return; } }
function maybeRematch(){ if(D&&D.over&&D.again.me&&D.again.op&&NET&&NET.host) hostStart(); }
function netLost(c){ if(!NET||NET.conn!==c) return; clearInterval(NET.hb); const peer=NET.peer; NET=null; try{peer.destroy()}catch(e){}
  if(D&&D.kind==='net'&&!D.over){ toast('Ton adversaire s\'est déconnecté : victoire par forfait.'); finishDuel('op'); }
  else if(D&&D.over){ const ag=$('#dAgain'); if(ag&&D.kind==='net'){ ag.disabled=true; ag.textContent='Adversaire parti'; } }
  else if(current==='arene') setStatus(STATUS.el||'pubSt','La connexion a été perdue.'); }
function closeNet(){ cancelSearch(); if(!NET) return; const n=NET; NET=null; clearInterval(n.hb); try{ n.conn.close(); }catch(e){} setTimeout(()=>{ try{ n.peer.destroy(); }catch(e){} },300); }
window.addEventListener('pagehide',()=>{ if(NET&&D&&!D.over) send({t:'quit'}); });

window.DUEL={open,lobby,BOTS,_state:()=>D,_net:()=>NET,_finish:finishDuel};
})();
