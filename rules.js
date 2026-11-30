/* Carré — Les règles de base : une règle, une astuce, des questions infinies du même type, en série */
(function(){
"use strict";
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
function mk(q,correct,wrong,why){ const o=shuf(uniq([correct,...wrong.filter(w=>w!==correct)]).slice(0,4)); return {q,opts:o,ans:o.indexOf(correct),why}; }
const S3=['She','He','My manager','The client','Our team','The company','Tom','Ms. Park','The shop','My brother'];
const SP=['I','You','We','They','The employees','My colleagues','Our clients','The kids'];
// base, 3e pers, -ing, prétérit, participe, complément
const V=[['work','works','working','worked','worked','at the bank'],['play','plays','playing','played','played','tennis'],['watch','watches','watching','watched','watched','the news'],['study','studies','studying','studied','studied','English'],['finish','finishes','finishing','finished','finished','work at six'],['go','goes','going','went','gone','to the gym'],['take','takes','taking','took','taken','the bus'],['write','writes','writing','wrote','written','reports'],['read','reads','reading','read','read','the newspaper'],['buy','buys','buying','bought','bought','fresh bread'],['send','sends','sending','sent','sent','emails'],['drive','drives','driving','drove','driven','to work'],['eat','eats','eating','ate','eaten','lunch at noon'],['meet','meets','meeting','met','met','new clients'],['call','calls','calling','called','called','the office'],['visit','visits','visiting','visited','visited','the factory'],['teach','teaches','teaching','taught','taught','French'],['speak','speaks','speaking','spoke','spoken','to customers'],['sell','sells','selling','sold','sold','used cars'],['make','makes','making','made','made','coffee'],['give','gives','giving','gave','given','presentations'],['choose','chooses','choosing','chose','chosen','the menu'],['bring','brings','bringing','brought','brought','a laptop'],['leave','leaves','leaving','left','left','the office early'],['begin','begins','beginning','began','begun','the meeting'],['forget','forgets','forgetting','forgot','forgotten','the password'],['pay','pays','paying','paid','paid','the bills'],['catch','catches','catching','caught','caught','the train']];
const IRR=V.filter(v=>v[3]!==v[0]+'ed'&&v[3]!==v[0]+'d'&&!/ied$/.test(v[3]));
const PAST_T=['yesterday','last week','two days ago','last Monday','in 2020','last night'];

const RULES=[
 {id:'be',lvl:1,title:'Le verbe être (am / is / are)',theme:'temps',rule:"I am · he, she, it (et tout singulier) is · you, we, they (et tout pluriel) are.",memo:"« I am » est unique. Un seul = is. Plusieurs = are.",ex:[["She is late.","Elle est en retard."],["The files are ready.","Les fichiers sont prêts."]],
  gen:()=>{ const adj=pick(['tired','late','ready','busy','at the office','in a meeting','happy','from Canada','on vacation','very nice']); const t=pick([0,1,2]); const s=t===0?'I':t===1?pick(S3):pick(SP.filter(x=>x!=='I')); const c=t===0?'am':t===1?'is':'are'; return mk(`${s} ___ ${adj}.`,c,['am','is','are','be'],`${s} → ${c}.`); }},
 {id:'s3',lvl:1,title:'Le -s de la 3e personne',theme:'temps',rule:"Au présent simple, on ajoute -s (ou -es) au verbe avec he, she, it et tout sujet singulier.",memo:"« He, she, it : le S s'y met ! »",ex:[["She works in Paris.","Elle travaille à Paris."],["They work in Paris.","Ils travaillent à Paris."]],
  gen:()=>{ const v=pick(V), sing=Math.random()<.5, s=sing?pick(S3):pick(SP); return mk(`${s} ___ ${v[5]} every day.`,sing?v[1]:v[0],[v[0],v[1],v[2],'to '+v[0]],sing?`${s} = il/elle → -s : ${v[1]}.`:`${s} = pluriel ou I/you → pas de -s : ${v[0]}.`); }},
 {id:'do',lvl:1,title:'Questions et négations : do / does',theme:'temps',rule:"Au présent : Do / don't avec I, you, we, they · Does / doesn't avec he, she, it. Après does, le verbe perd son -s.",memo:"Le -s passe sur « does » : She works → Does she work?",ex:[["Does he speak Spanish?","Parle-t-il espagnol ?"],["They don't eat meat.","Ils ne mangent pas de viande."]],
  gen:()=>{ const v=pick(V), t=pick([0,1,2]), sing=Math.random()<.5, s=sing?pick(S3).replace(/^The /,'the ').replace(/^My /,'my ').replace(/^Our /,'our '):pick(SP.filter(x=>x!=='I')).replace(/^The /,'the ').replace(/^My /,'my ').replace(/^Our /,'our ');
   if(t===0) return mk(`___ ${s} ${v[0]} ${v[5]}?`,sing?'Does':'Do',['Do','Does','Is','Are'],sing?`Sujet singulier → Does.`:`Sujet pluriel → Do.`);
   if(t===1){ const S=s.charAt(0).toUpperCase()+s.slice(1); return mk(`${S} ___ ${v[0]} ${v[5]}.`,sing?"doesn't":"don't",["don't","doesn't","isn't","aren't"],sing?`Singulier → doesn't + base.`:`Pluriel → don't + base.`); }
   const s3=pick(S3).replace(/^The /,'the ').replace(/^My /,'my ').replace(/^Our /,'our '); return mk(`Does ${s3} ___ ${v[5]}?`,v[0],[v[0],v[1],v[2],v[3]],`Après does → base verbale, sans -s : ${v[0]}.`); }},
 {id:'aan',lvl:1,title:'a ou an',theme:'articles',rule:"On écrit an devant un SON voyelle, a devant un SON consonne. C'est le son qui compte, pas la lettre.",memo:"an hour (h muet) · a university (« you »).",ex:[["an engineer, an hour","un ingénieur, une heure"],["a uniform, a European firm","un uniforme, une entreprise européenne"]],
  gen:()=>{ const w=pick([['hour','an'],['engineer','an'],['apple','an'],['MBA','an'],['honest answer','an'],['umbrella','an'],['email','an'],['office','an'],['idea','an'],['interview','an'],['SUV','an'],['old car','an'],['university','a'],['European company','a'],['uniform','a'],['one-way ticket','a'],['car','a'],['meeting','a'],['house','a'],['useful tip','a'],['laptop','a'],['job','a'],['hotel','a'],['user guide','a']]); return mk(`I need ___ ${w[0]}.`,w[1],['a','an'],`« ${w[0]} » commence par un son ${w[1]==='an'?'voyelle':'consonne'} → ${w[1]}.`); }},
 {id:'plural',lvl:1,title:'Les pluriels',theme:'quantite',rule:"Pluriel = +s, +es après s/x/ch/sh, consonne+y → -ies, -f → -ves. Quelques irréguliers à connaître par cœur.",memo:"child → children, man → men, person → people, foot → feet.",ex:[["two companies","deux entreprises"],["three people","trois personnes"]],
  gen:()=>{ const n=pick([['child','children',['childs','childrens']],['man','men',['mans','mens']],['woman','women',['womans','womens']],['person','people',['persons','peoples']],['foot','feet',['foots','feets']],['tooth','teeth',['tooths','teeths']],['city','cities',['citys','cityes']],['company','companies',['companys','companyes']],['box','boxes',['boxs','boxies']],['bus','buses',['bus','busies']],['knife','knives',['knifes','knifs']],['shelf','shelves',['shelfs','shelvs']],['watch','watches',['watchs','watchies']],['country','countries',['countrys','countryes']],['day','days',['daies','dayes']]]); return mk(`There are three ___ here.`,n[1],[n[1],n[0],...n[2]],`${n[0]} → ${n[1]}.`); }},
 {id:'past',lvl:1,title:'Le prétérit (passé)',theme:'temps',rule:"Pour une action terminée à un moment précis du passé (yesterday, last…, ago, in 2020) : verbe + ed, ou la 2e colonne des irréguliers.",memo:"Un moment passé précis = prétérit, toujours.",ex:[["I called him yesterday.","Je l'ai appelé hier."],["She left two days ago.","Elle est partie il y a deux jours."]],
  gen:()=>{ const v=pick(V), s=pick([...S3,...SP]), t=pick(PAST_T); return mk(`${s} ___ ${v[5]} ${t}.`,v[3],[v[3],v[0],v[2],v[4]!==v[3]?v[4]:'has '+v[4],'will '+v[0]],`« ${t} » = moment terminé → prétérit : ${v[3]}.`); }},
 {id:'irr',lvl:2,title:'Les participes passés irréguliers',theme:'temps',rule:"Après have/has (et au passif), on met le participe passé : la 3e colonne des verbes irréguliers.",memo:"go-went-GONE, take-took-TAKEN, write-wrote-WRITTEN.",ex:[["She has written the report.","Elle a écrit le rapport."],["We have already eaten.","Nous avons déjà mangé."]],
  gen:()=>{ const v=pick(IRR), s=pick(S3); return mk(`${s} has already ___ ${v[5]}.`,v[4],[v[4],v[3],v[0],v[2],v[0]+'ed'],`have/has + participe : ${v[0]} · ${v[3]} · ${v[4]}.`); }},
 {id:'pp',lvl:2,title:'Present perfect ou prétérit ?',theme:'temps',rule:"since / for / already / yet / ever → present perfect (have + participe). ago / yesterday / last / in 2019 → prétérit.",memo:"Ça dure encore → have. C'est fini et daté → prétérit.",ex:[["I have worked here since 2019.","Je travaille ici depuis 2019."],["I worked there two years ago.","J'y ai travaillé il y a deux ans."]],
  gen:()=>{ const v=pick(V), sing=Math.random()<.5, s=sing?pick(S3):pick(SP), h=sing?'has':'have', perf=Math.random()<.5; const tail=perf?pick(['since 2019','for three years','since January','for a long time']):pick(['two years ago','last year','in 2018','yesterday']);
   return mk(`${s} ___ ${v[5]} ${tail}.`,perf?`${h} ${v[4]}`:v[3],[`${h} ${v[4]}`,v[3],sing?v[1]:v[0],`${sing?'is':'are'} ${v[2]}`],perf?`« ${tail} » → ça dure encore → ${h} ${v[4]}.`:`« ${tail} » → moment terminé → ${v[3]}.`); }},
 {id:'sincefor',lvl:2,title:'since ou for',theme:'prepositions',rule:"since + point de départ (2019, Monday, January) · for + durée (three years, two hours).",memo:"Since = Start (le départ) · For = durée du Film.",ex:[["since 2019","depuis 2019"],["for six months","depuis six mois"]],
  gen:()=>{ const p=Math.random()<.5, x=p?pick(['2019','Monday','January','last summer','the merger','8 A.M.','my birthday']):pick(['three years','two hours','a long time','six months','ten minutes','a week','ages']); return mk(`I have lived here ___ ${x}.`,p?'since':'for',['since','for','ago','during'],p?`« ${x} » = point de départ → since.`:`« ${x} » = durée → for.`); }},
 {id:'future',lvl:2,title:'Le futur et when / as soon as',theme:'temps',rule:"Futur : will + base. MAIS après when, as soon as, before, after, until, if : présent, jamais will.",memo:"Pas de will après when ! « I'll call you when I arrive. »",ex:[["I will help you.","Je t'aiderai."],["Call me when you arrive.","Appelle-moi quand tu arrives."]],
  gen:()=>{ if(Math.random()<.5){ const c=pick(['when','as soon as','before','after','once']), [s,b,s3]=pick([['the client','arrive','arrives'],['she','finish','finishes'],['the results','come in','come in'],['he','land','lands'],['the meeting','end','ends'],['we','get','get'],['you','be ready','are ready']]); const correct=s3; return mk(`I'll call you ${c} ${s} ___.`,correct,[correct,'will '+b,b==='be ready'?'was ready':b+'ed','would '+b],`Après « ${c} », on met le présent : ${correct}.`); }
   const v=pick(V); return mk(`Don't worry, I ___ ${v[5]} tomorrow.`,'will '+v[0],['will '+v[0],'will '+v[1],v[3],'am '+v[0]],`Décision ou futur → will + base : will ${v[0]}.`); }},
 {id:'modal',lvl:1,title:'Modaux + base verbale',theme:'modaux',rule:"Après can, could, must, should, will, would, may, might : la base verbale, sans to, sans -s, sans -ing.",memo:"Modal + verbe tout nu.",ex:[["You must sign here.","Tu dois signer ici."],["She can speak Japanese.","Elle sait parler japonais."]],
  gen:()=>{ const v=pick(V), m=pick(['must','can','should','might','could','will','may']), s=pick([...S3,...SP]); return mk(`${s} ${m} ___ ${v[5]}.`,v[0],[v[0],'to '+v[0],v[1],v[2]],`Après « ${m} » → base : ${v[0]}.`); }},
 {id:'ing',lvl:2,title:'-ing après une préposition (et enjoy, avoid…)',theme:'gerondif',rule:"Après une préposition (in, at, of, about, before, after, without, to de look forward to) et après enjoy, avoid, finish, mind, suggest : verbe en -ing.",memo:"Préposition + verbe = -ing. « I look forward to hearing from you. »",ex:[["She is good at selling.","Elle est douée pour vendre."],["I enjoy working here.","J'aime travailler ici."]],
  gen:()=>{ const v=pick(V), p=pick(['is interested in','is good at','is used to','looks forward to','thought about','left without','is tired of','enjoys','avoids','finished','suggested','apologized for','is responsible for']), s=pick(S3); return mk(`${s} ${p} ___ ${v[5]}.`,v[2],[v[2],v[0],'to '+v[0],v[3]],`Après « ${p.split(' ').pop()} » → -ing : ${v[2]}.`); }},
 {id:'to',lvl:2,title:'to + base après want, decide, hope…',theme:'gerondif',rule:"want, would like, decide, hope, plan, need, agree, refuse, promise, manage, offer + to + base verbale.",memo:"Un projet, une décision → to : « I decided to stay. »",ex:[["We decided to hire him.","Nous avons décidé de l'embaucher."],["I want to leave.","Je veux partir."]],
  gen:()=>{ const v=pick(V), p=pick(['wants','decided','hopes','plans','needs','agreed','refused','promised','managed','would like','offered']), s=pick(S3); return mk(`${s} ${p} ___ ${v[5]}.`,'to '+v[0],['to '+v[0],v[2],v[0],v[1]],`« ${p} » + to + base : to ${v[0]}.`); }},
 {id:'adv',lvl:2,title:'Adjectif ou adverbe (-ly)',theme:'formes',rule:"L'adjectif décrit un nom (a careful driver). L'adverbe décrit un verbe (she drives carefully) : adjectif + ly.",memo:"Un nom → adjectif. Une action → -ly. Exception : good → well.",ex:[["a quick answer","une réponse rapide"],["She answered quickly.","Elle a répondu rapidement."]],
  gen:()=>{ const [a,ad,n,vb]=pick([['careful','carefully','driver','drives'],['quick','quickly','worker','works'],['quiet','quietly','person','speaks'],['clear','clearly','speaker','explains'],['good','well','player','plays'],['polite','politely','assistant','answers'],['slow','slowly','reader','reads'],['efficient','efficiently','manager','works'],['professional','professionally','team','works'],['patient','patiently','teacher','explains']]);
   return Math.random()<.5?mk(`She ${vb} very ___.`,ad,[ad,a,a+'ness',a+'er'],`Décrit l'action (${vb}) → adverbe : ${ad}.`):mk(`He is a very ___ ${n}.`,a,[a,ad,a+'ness',ad+'s'],`Décrit un nom (${n}) → adjectif : ${a}.`); }},
 {id:'comp',lvl:2,title:'Comparatif et superlatif',theme:'comparatif',rule:"Adjectif court : -er than / the -est. Adjectif long : more … than / the most. Irréguliers : good-better-best, bad-worse-worst.",memo:"Court = -er. Long = more. Jamais « more cheaper ».",ex:[["cheaper than","moins cher que"],["the most expensive","le plus cher"]],
  gen:()=>{ const a=pick([['cheap','cheaper','cheapest',1],['fast','faster','fastest',1],['big','bigger','biggest',1],['small','smaller','smallest',1],['busy','busier','busiest',1],['easy','easier','easiest',1],['early','earlier','earliest',1],['good','better','best',1],['bad','worse','worst',1],['expensive','more expensive','most expensive',0],['comfortable','more comfortable','most comfortable',0],['important','more important','most important',0],['reliable','more reliable','most reliable',0],['modern','more modern','most modern',0]]);
   if(Math.random()<.5) return mk(`This hotel is ___ than the other one.`,a[1],[a[1],a[3]?'more '+a[0]:a[0]+'er','the '+a[2],a[0]],`« than » → comparatif : ${a[1]}.`);
   return mk(`It's the ___ hotel in town.`,a[2],[a[2],a[1],a[3]?'most '+a[0]:a[0]+'est',a[0]],`« the … in town » → superlatif : the ${a[2]}.`); }},
 {id:'count',lvl:2,title:'much / many · few / little',theme:'quantite',rule:"Dénombrable (chairs, errors) : many, few, a few, fewer. Indénombrable (money, time, information, advice) : much, little, a little, less.",memo:"Si tu peux compter (1, 2, 3 chaises) → many. Sinon → much.",ex:[["How many people?","Combien de personnes ?"],["How much money?","Combien d'argent ?"]],
  gen:()=>{ const c=Math.random()<.5, n=c?pick(['chairs','errors','employees','emails','tickets','customers','meetings','boxes']):pick(['money','time','information','advice','equipment','furniture','water','traffic','work','luggage']); const t=pick([0,1]);
   if(t===0) return mk(`How ___ ${n} do we have?`,c?'many':'much',['many','much','few','little'],c?`« ${n} » se compte → many.`:`« ${n} » ne se compte pas → much.`);
   return mk(`We only have a ___ ${n} left.`,c?'few':'little',['few','little','many','much'],c?`Dénombrable → a few.`:`Indénombrable → a little.`); }},
 {id:'time',lvl:1,title:'in / on / at (le temps)',theme:'prepositions',rule:"at + heure (at 5 P.M., at noon) · on + jour ou date (on Monday, on May 3) · in + mois, année, saison, moment de la journée (in June, in 2025, in the morning).",memo:"Du plus précis au plus large : AT l'heure, ON le jour, IN le mois.",ex:[["at 9 A.M. on Monday","à 9 h lundi"],["in July","en juillet"]],
  gen:()=>{ const [p,x]=pick([...['5 P.M.','noon','9:30','midnight','the end of the day','night'].map(x=>['at',x]),...['Monday','Friday morning','May 3','the weekend','my birthday','Christmas Day'].map(x=>['on',x]),...['July','2025','the morning','the summer','March','the evening'].map(x=>['in',x])]); return mk(`The meeting is ___ ${x}.`,p,['in','on','at','by'],`« ${x} » → ${p}.`); }},
 {id:'there',lvl:1,title:'there is / there are',theme:'accord',rule:"There is + singulier ou indénombrable · There are + pluriel. Au passé : there was / there were.",memo:"Un seul ou « de l'… » → is. Plusieurs → are.",ex:[["There is a problem.","Il y a un problème."],["There are two printers.","Il y a deux imprimantes."]],
  gen:()=>{ const pl=Math.random()<.5, n=pl?pick(['two printers','some new employees','many cars','three rooms','a lot of emails']):pick(['a problem','some water','a new manager','a lot of traffic','an error']); return mk(`There ___ ${n} on this floor.`,pl?'are':'is',['is','are','have','has'],pl?`Pluriel → there are.`:`Singulier ou indénombrable → there is.`); }},
 {id:'passive',lvl:3,title:'Le passif',theme:'passif',rule:"Le sujet subit l'action : be (au bon temps) + participe passé. Souvent avec by.",memo:"La lettre ne s'écrit pas toute seule : « The letter was written. »",ex:[["The report was sent yesterday.","Le rapport a été envoyé hier."],["English is spoken here.","On parle anglais ici."]],
  gen:()=>{ const v=pick(V.filter(x=>['write','send','make','sell','teach','read','pay','visit','choose','give','bring','take'].includes(x[0]))); const [o,pl]=pick([['the report',0],['the letters',1],['the invoices',1],['the order',0],['the contract',0],['the tickets',1]]); const t=pick(['yesterday','every week','tomorrow']);
   const be=t==='yesterday'?(pl?'were':'was'):t==='tomorrow'?'will be':(pl?'are':'is'); const O=o.charAt(0).toUpperCase()+o.slice(1);
   return mk(`${O} ___ ${t}.`,`${be} ${v[4]}`,[`${be} ${v[4]}`,v[3],`${be} ${v[2]}`,t==='tomorrow'?'will '+v[0]:(pl?'have ':'has ')+v[4]],`${o} subit l'action → passif : ${be} ${v[4]}.`); }},
 {id:'cond',lvl:3,title:'Les conditionnels (if)',theme:'conditionnel',rule:"If + présent → will + base (probable). If + prétérit → would + base (hypothèse). Jamais will ni would juste après if.",memo:"If it rains, I will… · If I had time, I would…",ex:[["If it rains, we will stay home.","S'il pleut, nous resterons à la maison."],["If I had time, I would travel.","Si j'avais le temps, je voyagerais."]],
  gen:()=>{ const [b,s3,past,main1,main2]=pick([['rain','rains','rained','we will stay inside','we would stay inside'],['call','calls','called','I will answer','I would answer'],['go up','goes up','went up','we will buy less','we would buy less'],['arrive','arrives','arrived','we will start','we would start'],['have','has','had','she will travel','she would travel'],['be','is','was','the meeting will be short','the meeting would be short']]);
   const subj=pick(['it','the client','the price','the train','she','the weather']); const t1=Math.random()<.5;
   return t1?mk(`If ${subj} ___, ${main1}.`,s3,[s3,'will '+b,past,'would '+b],`« ${main1.split(' ').slice(1,2)} » = will → if + présent : ${s3}.`):mk(`If ${subj} ___, ${main2}.`,subj==='she'||subj==='it'?past.replace(/^was$/,'was'):past,[past,s3,'will '+b,'would '+b],`« would » → if + prétérit : ${past}.`); }},
 {id:'pron',lvl:1,title:'Les pronoms (me, my, mine)',theme:'pronoms',rule:"Sujet : I, he, she · Complément (après un verbe ou une préposition) : me, him, her · Possessif + nom : my, his · Possessif seul : mine, his, hers.",memo:"« Help ME » · « MY pen » · « It's MINE ».",ex:[["Can you help me?","Peux-tu m'aider ?"],["This pen is mine.","Ce stylo est à moi."]],
  gen:()=>{ const t=pick([0,1,2]); const P=pick([['I','me','my','mine'],['he','him','his','his'],['she','her','her','hers'],['we','us','our','ours'],['they','them','their','theirs']]);
   if(t===0) return mk(`Can you send the file to ___?`,P[1],P.concat(['myself']),`Après une préposition (to) → complément : ${P[1]}.`);
   if(t===1) return mk(`This is ___ new office.`,P[2],P,`Devant un nom → adjectif possessif : ${P[2]}.`);
   return mk(`Is this laptop yours? — No, it's ___.`,P[3],P,`Sans nom après → pronom possessif : ${P[3]}.`); }}
];
const BY=Object.fromEntries(RULES.map(r=>[r.id,r]));
window.RULE_TITLE=id=>BY[id]?BY[id].title:id;
const MASTER=15;
const st=()=>LS.get('rules',{}), saveSt=s=>LS.set('rules',s);
function mastery(id){ const s=st()[id]; return s?Math.min(MASTER,s.best||0):0; }

let D=null; // état de la série
const V_=()=>$('#regles');
window.renderRules=function(){
  D=null; const s=st(), mixBest=LS.get('rulesMix',0), mastered=RULES.filter(r=>mastery(r.id)>=MASTER).length;
  const lvl={1:'Niveau 1 · les fondations',2:'Niveau 2 · le cœur du TOEIC',3:'Niveau 3 · pour viser haut'};
  V_().innerHTML=`<div class="vwrap" style="max-width:1100px">
   <div class="vhead"><div><span class="crumb"><span>Apprendre</span><span>›</span><b>Les règles de base</b></span><h2>Une règle. Une série.</h2></div></div>
   <p class="muted" style="max-width:60ch">Chaque règle tient en une phrase, avec une astuce pour la retenir. Ensuite, des questions du même type tournent en boucle. Ta mission : <b style="color:var(--ink)">${MASTER} bonnes réponses d'affilée</b> pour maîtriser la règle. Une erreur remet la série à zéro et la question revient un peu plus tard.</p>
   <div class="rtop">
     <div class="rkpi"><b class="mono">${mastered}/${RULES.length}</b><span>règles maîtrisées</span><span class="rbar"><i style="width:${mastered/RULES.length*100}%"></i></span></div>
     <button class="rmix" data-act="rule:mix"><span class="label">Défi</span><b>Toutes les règles mélangées</b><span>Record : <b class="mono">${mixBest}</b> d'affilée</span></button>
   </div>
   ${[1,2,3].map(l=>`<h3 class="rlvl">${lvl[l]}</h3><div class="rgrid">${RULES.filter(r=>r.lvl===l).map(r=>{const m=mastery(r.id), x=s[r.id]||{};return `<button class="rtile ${m>=MASTER?'done':''}" data-act="rule:${r.id}"><span class="rt">${esc(r.title)}</span><span class="rr">${esc(r.memo)}</span><span class="rsq" aria-label="${m} sur ${MASTER}">${Array.from({length:MASTER},(_,i)=>`<i class="${i<m?'f':''}"></i>`).join('')}</span><span class="rm mono">${m>=MASTER?'Maîtrisée ✓':`Record ${x.best||0}/${MASTER}`}</span></button>`}).join('')}</div>`).join('')}
  </div>`;
};
window.startRule=function(id){
  show('regles'); const mix=id==='mix';
  D={id,mix,streak:0,n:0,retry:[],cur:null,answered:false,best:mix?LS.get('rulesMix',0):((st()[id]||{}).best||0)};
  nextQ();
};
function pickRule(){ if(!D.mix) return BY[D.id]; const w=RULES.map(r=>({r,w:MASTER+1-mastery(r.id)})); let t=Math.random()*w.reduce((a,b)=>a+b.w,0); for(const x of w){ t-=x.w; if(t<=0) return x.r; } return RULES[0]; }
function nextQ(){
  D.n++; D.answered=false;
  const due=D.retry.findIndex(x=>x.due<=D.n);
  if(due>=0){ D.cur=D.retry.splice(due,1)[0].q; D.cur.again=true; }
  else { let q,tries=0; const r=pickRule(); do{ q=r.gen(); tries++; }while(D.cur&&q.q===D.cur.q&&tries<8); q.rule=r.id; D.cur=q; }
  draw();
}
function draw(fb){
  const r=BY[D.cur.rule], q=D.cur, m=D.mix?null:Math.min(MASTER,D.best);
  V_().innerHTML=`<div class="vwrap" style="max-width:820px">
   <div class="vhead"><div><span class="crumb"><button class="linkb" data-act="rules">Les règles de base</button><span>›</span><b>${D.mix?'Défi mélangé':esc(r.title)}</b></span></div><button class="btn sm" data-act="rules">Toutes les règles</button></div>
   <div class="rhud">
     <div class="rstreak ${fb==='ok'?'bump':''}"><b class="mono" id="rS">${D.streak}</b><span>d'affilée</span></div>
     <div class="rinfo"><span class="label">Record ${D.mix?'défi':'de la règle'}</span><b class="mono">${D.best}</b>${D.mix?'':`<span class="rsq big">${Array.from({length:MASTER},(_,i)=>`<i class="${i<D.streak?'f':i<m?'g':''}"></i>`).join('')}</span><small>${D.best>=MASTER?'Règle maîtrisée. Continue pour battre ton record !':`Encore ${MASTER-D.streak} pour maîtriser la règle`}</small>`}</div>
   </div>
   <details class="rcard" ${D.n<=1||fb==='ko'?'open':''}><summary><span class="label">Rappel${D.mix?' · '+esc(r.title):''}</span></summary>
     <p class="rrule">${esc(r.rule)}</p><p class="rmemo"><b>Astuce</b> ${esc(r.memo)}</p>
     <div class="rex">${r.ex.map(([en,fr])=>`<div><span>${esc(en)}</span><small>${esc(fr)}</small></div>`).join('')}</div></details>
   <div class="qcard tr-zone" id="rq">
     ${D.mix?`<span class="grp">${esc(r.title)}</span>`:''}${q.again?'<span class="grp" style="color:var(--sky)">Elle revient : à toi de jouer</span>':''}
     <p class="rqtext">${esc(q.q).replace('___','<span class="rblank">_____</span>')}</p>
     <div class="opts">${q.opts.map((o,k)=>{let c='opt'; if(fb){ if(k===q.ans) c+=' ok'; else if(k===D.chosen) c+=' ko'; } return `<button class="${c}" data-ro="${k}" ${fb?'disabled':''}><span class="bub">${k+1}</span><span>${esc(o)}</span></button>`}).join('')}</div>
     ${fb==='ko'?`<div class="expl"><span><b>Réponse : ${esc(q.opts[q.ans])}.</b> ${esc(q.why)}</span><span class="muted small">La série repart à zéro. Cette question reviendra dans 3 questions.</span><button class="btn hi" id="rnext" style="align-self:flex-start">Continuer (Entrée)</button></div>`:''}
   </div>
   <p class="kbd">Clavier : 1 à 4 pour répondre · Entrée pour continuer</p>
  </div>`;
  V_().querySelectorAll('[data-ro]').forEach(b=>b.onclick=()=>answer(+b.dataset.ro));
  const nx=$('#rnext'); if(nx){ nx.onclick=nextQ; nx.focus({preventScroll:true}); }
}
function answer(k){
  if(D.answered) return; D.answered=true; D.chosen=k; const q=D.cur, ok=k===q.ans, r=BY[q.rule], s=st(), x=s[r.id]||(s[r.id]={best:0,seen:0,ok:0});
  x.seen++; if(ok) x.ok++;
  logAns({src:'loop',part:5,theme:'rule:'+r.id,ok,trap:ok?null:'Règle : '+r.title,qt:ok?undefined:q.q});
  if(ok){ D.streak++; if(D.streak>D.best){ D.best=D.streak; if(D.mix) LS.set('rulesMix',D.best); }
    if(!D.mix&&D.streak>x.best){ const was=x.best; x.best=D.streak; if(was<MASTER&&x.best>=MASTER){ setTimeout(()=>{confetti(innerWidth/2,innerHeight/3,140);sound('lvl');toast('Règle maîtrisée : '+r.title);},100); } }
    saveSt(s);
    const btn=V_().querySelector(`[data-ro="${k}"]`); btn.classList.add('ok'); V_().querySelectorAll('[data-ro]').forEach(b=>b.disabled=true);
    gain(5,btn); sound('ok');
    if([5,10,20,30,50,75,100].includes(D.streak)){ confetti(innerWidth/2,innerHeight/3,40+D.streak); toast('Série de '+D.streak+' !'); }
    const el=$('#rS'); if(el){ el.textContent=D.streak; el.parentElement.classList.remove('bump'); void el.offsetWidth; el.parentElement.classList.add('bump'); }
    setTimeout(()=>{ if(D&&D.answered&&current==='regles') nextQ(); },reduce?300:650);
  } else { saveSt(s); D.streak=0; D.retry.push({q:Object.assign({},q),due:D.n+3}); sound('ko'); draw('ko'); const c=$('#rq'); if(c){ c.classList.add('shake'); } }
}
document.addEventListener('keydown',e=>{
  if(current!=='regles'||!D||e.target.matches('input,textarea,select')) return;
  if(!D.answered&&/^[1-4]$/.test(e.key)){ const k=+e.key-1; if(k<D.cur.opts.length) answer(k); return; }
  if(D.answered&&e.key==='Enter'&&$('#rnext')){ e.preventDefault(); nextQ(); }
});
window.RULES_LIST=RULES; window.RULE_MASTER=MASTER; window.ruleMastery=mastery;
})();
