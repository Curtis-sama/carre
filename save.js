/* Carré — sauvegarde de la progression.
   1. Tout ce que le site garde dans le navigateur (clés ovale.* et toeic.*) est recopié dans un fichier
      sur l'ordinateur quand le site tourne avec le serveur local (node tools/serve.mjs) :
      sauvegarde/progression.json. Au lancement, si ce fichier est plus récent que le navigateur
      (autre navigateur, données effacées…), il est rechargé.
   2. Sauvegarde manuelle : un fichier .json à télécharger, puis à restaurer ailleurs (autre appareil, site en ligne).
   Sans serveur local (GitHub Pages), seul le point 2 s'applique : serve.mjs ajoute <meta name="carre-save" content="local">,
   sans elle la page n'appelle jamais api/progress. */
(function(){
"use strict";
const PRE=/^(ovale\.|toeic\.)/, STAMP='carre.stamp', API='api/progress';
const ls=window.localStorage;
const setRaw=Storage.prototype.setItem, rmRaw=Storage.prototype.removeItem;
const bootStamp=+ls.getItem(STAMP)||0;   // état du navigateur avant que le site n'écrive quoi que ce soit
let ready=false, serverOk=null, timer=0, applying=false;
const beforeSave=[];

function snapshot(){ beforeSave.forEach(f=>{ try{ f(); }catch(e){} });
  const data={}; for(let i=0;i<ls.length;i++){ const k=ls.key(i); if(PRE.test(k)) data[k]=ls.getItem(k); }
  return {app:'carre',v:1,stamp:+ls.getItem(STAMP)||Date.now(),savedAt:Date.now(),data}; }
function touched(k){ if(applying||!PRE.test(k)) return; setRaw.call(ls,STAMP,String(Date.now())); schedule(); }
Storage.prototype.setItem=function(k,v){ setRaw.call(this,k,v); if(this===ls) touched(k); };
Storage.prototype.removeItem=function(k){ rmRaw.call(this,k); if(this===ls) touched(k); };

function schedule(){ if(!ready||serverOk===false) return; clearTimeout(timer); timer=setTimeout(push,1500); }
async function push(){ if(serverOk===false) return;
  try{ const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(snapshot())}); serverOk=r.ok; }catch(e){ serverOk=false; } }
window.addEventListener('pagehide',()=>{ if(serverOk&&navigator.sendBeacon) navigator.sendBeacon(API,new Blob([JSON.stringify(snapshot())],{type:'application/json'})); });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&serverOk) push(); });

function apply(snap){
  applying=true;
  const keep=new Set(Object.keys(snap.data));
  for(let i=ls.length-1;i>=0;i--){ const k=ls.key(i); if(PRE.test(k)&&!keep.has(k)) rmRaw.call(ls,k); }
  Object.entries(snap.data).forEach(([k,v])=>setRaw.call(ls,k,v));
  setRaw.call(ls,STAMP,String(snap.stamp||Date.now()));
  applying=false;
}
const valid=s=>s&&typeof s==='object'&&s.data&&typeof s.data==='object'&&Object.keys(s.data).every(k=>PRE.test(k)&&typeof s.data[k]==='string');

async function init(){
  if(!document.querySelector('meta[name="carre-save"][content="local"]')){ serverOk=false; return; }
  try{
    const r=await fetch(API,{cache:'no-store'});
    if(!r.ok){ serverOk=false; return; }
    serverOk=true;
    const srv=await r.json();
    if(valid(srv)&&(srv.stamp||0)>bootStamp&&!sessionStorage.getItem('carre.restored')){
      sessionStorage.setItem('carre.restored','1'); apply(srv); location.reload(); return;
    }
    sessionStorage.removeItem('carre.restored');
    ready=true; push();
  }catch(e){ serverOk=false; }
}
init();

window.CARRE_SAVE={
  beforeSave,
  status:()=>serverOk,
  exportFile(){
    const blob=new Blob([JSON.stringify(snapshot())],{type:'application/json'}), a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download='carre-progression-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  },
  importFile(){
    const inp=document.createElement('input'); inp.type='file'; inp.accept='application/json,.json';
    inp.onchange=()=>{ const f=inp.files[0]; if(!f) return; const rd=new FileReader();
      rd.onload=()=>{ let s; try{ s=JSON.parse(rd.result); }catch(e){ alert('Ce fichier n\'est pas une sauvegarde Carré.'); return; }
        if(!valid(s)){ alert('Ce fichier n\'est pas une sauvegarde Carré.'); return; }
        s.stamp=Date.now(); apply(s); ready=true; push().finally(()=>location.reload()); };
      rd.readAsText(f); };
    inp.click();
  }
};
})();
