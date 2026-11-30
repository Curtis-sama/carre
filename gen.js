/* Carré — générateurs de questions TOEIC (contenu original, combinaisons quasi infinies) */
(function(){
"use strict";
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pickN=(a,n,ex=[])=>shuf(a.filter(x=>!ex.includes(x))).slice(0,n);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
let UID=0; const uid=p=>p+'-'+Date.now().toString(36)+'-'+(UID++);
const L4='ABCD';
/* mélange les options et renvoie {opts,ans,otraps} ; opts[0] = bonne réponse */
function mix(correct,wrong,traps){ const items=[{t:correct,tr:null}].concat(wrong.map((w,i)=>({t:w,tr:traps?traps[i]:null}))); const s=shuf(items); return {opts:s.map(x=>x.t),ans:s.findIndex(x=>x.t===correct),otraps:s.map(x=>x.tr)}; }
/* options dans l'ordre donné (ex. positions [1] à [4]) */
function keepOrder(correct,wrong,traps){ const items=[{t:correct,tr:null}].concat(wrong.map((w,i)=>({t:w,tr:traps?traps[i]:null}))).sort((a,b)=>a.t.localeCompare(b.t)); return {opts:items.map(x=>x.t),ans:items.findIndex(x=>x.t===correct),otraps:items.map(x=>x.tr)}; }

/* ---------- Rotation : on sert d'abord ce qui a été vu le moins récemment (mémorisé sur l'appareil) ---------- */
const SEEN=(()=>{ try{ return JSON.parse(localStorage.getItem('ovale.seen'))||{}; }catch(e){ return {}; } })();
let seenT=0;
function markSeen(k){ SEEN[k]=Date.now()+(seenT++); const ks=Object.keys(SEEN); if(ks.length>700) ks.sort((a,b)=>SEEN[a]-SEEN[b]).slice(0,ks.length-600).forEach(x=>delete SEEN[x]); clearTimeout(markSeen.t); markSeen.t=setTimeout(()=>{ try{ localStorage.setItem('ovale.seen',JSON.stringify(SEEN)); }catch(e){} },300); }
function fresh(list,key){ if(!list.length) return null; const c=shuf(list).sort((a,b)=>(SEEN[key(a)]||0)-(SEEN[key(b)]||0)); const x=c[0]; markSeen(key(x)); return x; }
const BANK=()=>window.CARRE_BANK||{p1:[],p2:[],p3:[],p4:[],p6:[],p7:[],credits:{}};
/* variables {day} et {day*} (= une autre valeur que celle tirée) */
const subst=(s,v)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m);
function bindVars(vars){ const v={}; Object.keys(vars||{}).forEach(k=>v[k]=pick(vars[k])); return v; }
function substChoices(c,vars,v){ const pools={}; return c.map(x=>x.replace(/\{(\w+)(\*?)\}/g,(m,k,star)=>{ if(!(k in v)) return m; if(!star) return v[k]; if(!pools[k]) pools[k]=shuf((vars[k]||[]).filter(y=>y!==v[k])); return pools[k].shift()||v[k]; })); }

/* ---------- Compétences : l'unité du diagnostic et du parcours ---------- */
const SK={
 'p1-personnes':{part:1,label:'Photos avec des personnes',trap:'Bon mot, mauvaise action',tip:"Avant l'audio, regarde 5 secondes : qui, que fait-il, quels objets. Le verbe entendu doit correspondre <b>exactement</b> au geste visible. Pièges : bon objet mais mauvais verbe, objet absent, mot qui sonne pareil (copy / coffee, walk / work)."},
 'p1-objets':{part:1,label:"Photos d'objets et de lieux",trap:'Passif : état ou action',tip:"Personne sur la photo : toute phrase avec un humain qui agit est fausse. <b>has/have been + participe</b> ou <b>is parked / are stacked</b> décrivent un état. <b>is being + participe</b> veut dire que quelqu'un est en train de le faire : presque toujours faux sans personne."},
 'p2-wh':{part:2,label:'Questions en Wh- (when, where, who, why, how)',trap:'Mauvais type de réponse',tip:"Retiens le mot interrogatif : When → un moment, Where → un lieu, Who → une personne, Why → une raison, How long / often / much → durée, fréquence, prix. Une réponse en <b>Yes/No</b> est toujours fausse."},
 'p2-fermees':{part:2,label:'Questions fermées, négatives et tags',trap:'Réponse indirecte',tip:"La bonne réponse ne dit pas toujours Yes/No : elle donne souvent l'information directement (« It was moved to Monday »). Méfie-toi des réponses qui répètent un mot de la question."},
 'p2-propositions':{part:2,label:'Offres, demandes et suggestions',trap:'Mot à double sens',tip:"Would you like…, Could you…, Why don't we…, Let's… : on attend une acceptation (Sure, Good idea), un refus poli ou une condition. « Why don't we » n'appelle jamais « Because »."},
 'p2-choix':{part:2,label:'Questions à choix (A or B)',trap:'Question à choix',tip:"La réponse choisit A, B, les deux, aucun, ou propose autre chose (« Either is fine »). Jamais Yes/No."},
 'p2-affirmations':{part:2,label:'Réagir à une affirmation',trap:'Piège sonore',tip:"Pas de question : la bonne réponse réagit logiquement (accord, solution, question en retour). Élimine celles qui répètent un mot ou un son de la phrase."},
 'p2-indirect':{part:2,label:'Réponses indirectes',trap:'Réponse indirecte',tip:"« I'm not sure », « Let me check », « Ask Tom », « Didn't you get the email? », « It's been cancelled » : ces réponses ne répondent pas directement mais sont souvent les bonnes."},
 'p3-sujet':{part:3,label:"Sujet d'une conversation",trap:'Idée générale',tip:"La réponse est dans les deux premières répliques (« I'm calling about… »). Lis la question avant l'audio."},
 'p3-detail':{part:3,label:"Détails d'une conversation",trap:'Détail précis',tip:"Lis les 3 questions avant l'audio et repère le mot-clé. La bonne réponse est souvent une <b>reformulation</b> : signed up = registered, free = at no charge, desks = furniture."},
 'p3-deduction':{part:3,label:'Déduction et intention (conversation)',trap:'Déduction',tip:"« Who most likely is the man? », « Why does the woman say “…”? » : cherche le vocabulaire du métier ou du lieu, et ce que la phrase veut dire dans la situation, pas son sens littéral."},
 'p3-suite':{part:3,label:'Ce qui va se passer ensuite (conversation)',trap:'Action suivante',tip:"« What will the man do next? » : la réponse est à la fin, introduite par I'll…, Let me…, I'm going to…"},
 'p3-graphique':{part:3,label:'Conversation + graphique',trap:'Graphique',tip:"Regarde le tableau avant l'audio. La réponse n'est jamais dite telle quelle : il faut croiser ce qu'on entend (10 personnes + vidéo) avec le tableau (salle Cedar)."},
 'p4-sujet':{part:4,label:"Sujet d'un exposé",trap:'Idée générale',tip:"Annonce, message vocal, publicité : le but est donné au début (« I'm calling to remind you… », « Attention, shoppers »)."},
 'p4-detail':{part:4,label:"Détails d'un exposé",trap:'Détail précis',tip:"Lis les questions avant. Note les chiffres, jours et lieux. Préfère la reformulation à la réponse qui répète un mot entendu."},
 'p4-deduction':{part:4,label:'Déduction et intention (exposé)',trap:'Déduction',tip:"Qui parle ? À qui ? Où ? Les indices sont dans le vocabulaire (guide, shoppers, passengers)."},
 'p4-suite':{part:4,label:'Ce qui va se passer ensuite (exposé)',trap:'Action suivante',tip:"La dernière phrase annonce souvent la suite : « After her talk, she'll… », « Please sign up… »."},
 'p4-graphique':{part:4,label:'Exposé + graphique',trap:'Graphique',tip:"Croise l'audio et le document : la réponse est dans le tableau, l'audio dit seulement où regarder."},
 'p6-grammaire':{part:6,label:'Grammaire dans un texte',trap:'Grammaire en contexte',tip:"Même méthode qu'en partie 5 (place du trou), mais le <b>temps</b> dépend du texte entier : une réunion « next week » demande du futur."},
 'p6-vocab':{part:6,label:'Vocabulaire dans un texte',trap:'Vocabulaire en contexte',tip:"Lis la phrase d'avant et d'après : le sens vient du contexte."},
 'p6-connecteur':{part:6,label:'Connecteurs entre deux phrases',trap:'Connecteur',tip:"However (opposition), Therefore (conséquence), In addition (ajout), Afterward (chronologie) : quel lien entre la phrase d'avant et celle d'après ?"},
 'p6-phrase':{part:6,label:'Choisir la phrase à insérer',trap:'Insertion de phrase',tip:"La phrase doit s'enchaîner avec ce qui précède ET ce qui suit. Repère les pronoms (it, they, this) qui renvoient à la phrase d'avant. Une phrase hors sujet s'élimine tout de suite."},
 'p7-sujet':{part:7,label:"But et sujet d'un document",trap:'Idée générale',tip:"Titre, objet du mail, premières lignes."},
 'p7-detail':{part:7,label:'Retrouver une information',trap:'Détail précis',tip:"Lis la question, scanne le texte pour le mot-clé (date, nom, chiffre), puis lis la phrase autour."},
 'p7-deduction':{part:7,label:'Déduire (suggested, most likely)',trap:'Déduction',tip:"La réponse n'est pas écrite mot pour mot mais découle du texte : « this time » → la fois d'avant, c'était faux."},
 'p7-not':{part:7,label:'Questions NOT / vrai-faux',trap:'Question NOT',tip:"Coche dans le texte les 3 réponses présentes : il reste la bonne."},
 'p7-synonyme':{part:7,label:'Synonymes et reformulations',trap:'Vocabulaire en contexte',tip:"Remplace le mot par chaque option dans la phrase : le sens doit rester le même dans CE contexte. La bonne réponse dit rarement les mêmes mots que le texte (work from home → remote work)."},
 'p7-intention':{part:7,label:'Intention (« what does X mean »)',trap:'Intention',tip:"Lis les messages juste avant et juste après la phrase citée : « Will do », « I'm on it » répondent à la demande précédente."},
 'p7-insertion':{part:7,label:'Insérer une phrase dans un texte',trap:'Insertion de phrase',tip:"Cherche ce que la phrase reprend (this approach, also, however) : elle se place juste après l'idée qu'elle reprend."},
 'p7-multi':{part:7,label:'Croiser deux documents',trap:'Croiser deux documents',tip:"Une ou deux questions demandent de combiner : un prix d'un document + une réduction de l'autre, une date + un délai."}
};
const skLabel=k=>SK[k]?SK[k].label:/^p5:/.test(k)?'Grammaire · '+((window.OVALE_THEME_LABEL&&window.OVALE_THEME_LABEL[k.slice(3)])||k.slice(3)):k;
const skPart=k=>SK[k]?SK[k].part:/^p5:/.test(k)?5:0;
/* compétence d'une question générée par un modèle (sans étiquette) */
function skOf(part,q,correct,ex){
  if(part===6){ if(/^[A-Z].{24,}\.$/.test(correct)) return 'p6-phrase'; if(/^(while|however|therefore|in addition|moreover|afterward|instead|otherwise|as a result)$/i.test(correct)) return 'p6-connecteur'; if(/→|base verbale|Passif|participe|Futur|futur|comparatif|nom|adjectif|adverbe/.test(ex)) return 'p6-grammaire'; return 'p6-vocab'; }
  if(part===7){ if(/NOT/.test(q)) return 'p7-not'; if(/closest in meaning/.test(q)) return 'p7-synonyme'; if(/mean when/.test(q)) return 'p7-intention'; if(/purpose|Why was|written/.test(q)) return 'p7-sujet'; if(/suggested|indicated|most likely|true/.test(q)) return 'p7-deduction'; return 'p7-detail'; }
  const P='p'+part+'-';
  if(/mainly|purpose|main topic|being advertised|Why is the (wo)?man calling/.test(q)) return P+'sujet';
  if(/most likely|Where is the announcement/.test(q)) return P+'deduction';
  if(/will .* do|What will happen|next/.test(q)) return P+'suite';
  return P+'detail';
}

/* ---------- Pools ---------- */
const MEN=['Daniel','Kevin','Mark','Tom','Ravi','Luis','Sam','Peter','Hiro','Omar','Jonas','Victor'];
const WOMEN=['Emma','Sarah','Laura','Mei','Anna','Julia','Nora','Priya','Grace','Sofia','Hannah','Lena'];
const LAST=['Chen','Park','Garcia','Miller','Lopez','Brown','Kim','Novak','Silva','Dubois','Tanaka','Okafor','Rossi','Patel'];
const CO=['Brightline','Norwood Supplies','Apex Logistics','Greenleaf Foods','Harbor Tech','Summit Office','Bluewave Media','Kestrel Hotels','Orion Consulting','Maple Bank','Vista Printing','Crestline Motors'];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November'];
const TIMES=['9 A.M.','9:30','10 A.M.','11:15','noon','1 P.M.','2:30','3 P.M.','4:30'];
const ITEMS=['printer cartridges','office chairs','laptops','brochures','staff uniforms','computer monitors','name badges','desk lamps','safety helmets','paper towels'];
const REASONS=['a problem at the warehouse','bad weather','a shortage of materials','an error in the shipping address','a strike at the port','unusually high demand','a system failure'];
const EVENTS=['a trade show','the board meeting','a client presentation','the training workshop','the product launch','the annual conference'];
const PLACES=['the conference room on the third floor','the main lobby','the Riverside Hotel','our downtown office','the community center','the training room'];
const CITIES=['Chicago','Toronto','Boston','Denver','Seattle','Atlanta','Dallas','Miami','Vancouver','Phoenix'];
const PRODUCTS=['wireless headphones','coffee machines','running shoes','smartphones','office printers','kitchen blenders','electric bicycles','tablet computers'];
const DEPTS=['accounting','human resources','marketing','the IT department','customer service','sales','the legal department','shipping'];
const num=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const person=()=>{const w=Math.random()<.5;return {g:w?'W':'M',first:pick(w?WOMEN:MEN),last:pick(LAST),title:w?'Ms.':'Mr.'}};
const other=(arr,v)=>pick(arr.filter(x=>x!==v));

/* ---------- PART 1 : photos (SVG) ---------- */
const SC={
parking:`<svg viewBox="0 0 400 250" role="img" aria-label="Photo"><rect width="400" height="250" fill="#cfe0ea"/><rect y="70" width="400" height="60" fill="#9aa7b0"/><rect x="30" y="40" width="140" height="90" fill="#b7c2c9"/><rect x="190" y="25" width="180" height="105" fill="#aeb9c0"/>${[0,1,2,3,4,5].map(i=>`<rect x="${40+i*20}" y="55" width="10" height="12" fill="#e8eef2"/><rect x="${205+i*26}" y="40" width="14" height="16" fill="#e8eef2"/>`).join('')}<rect y="130" width="400" height="120" fill="#6f7a82"/>${[0,1,2,3,4,5].map(i=>`<rect x="${20+i*66}" y="150" width="4" height="80" fill="#f2f2f2"/>`).join('')}${[['#c0392b',30],['#2e6fd6',96],['#e5b33a',228],['#3b8f5a',294]].map(([c,x])=>`<rect x="${x}" y="165" width="56" height="34" rx="8" fill="${c}"/><rect x="${x+8}" y="158" width="40" height="16" rx="5" fill="#2c3e50"/><circle cx="${x+12}" cy="201" r="7" fill="#1d1d1d"/><circle cx="${x+44}" cy="201" r="7" fill="#1d1d1d"/>`).join('')}</svg>`,
plants:`<svg viewBox="0 0 400 250" role="img" aria-label="Photo"><rect width="400" height="250" fill="#f1e7d8"/><rect x="40" y="30" width="200" height="120" fill="#bfe0f2" stroke="#8d7b62" stroke-width="6"/><rect x="40" y="150" width="210" height="12" fill="#8d7b62"/>${[70,120,170,215].map((x,i)=>`<rect x="${x-14}" y="124" width="28" height="26" fill="#c46b3c"/><circle cx="${x}" cy="112" r="16" fill="${['#3c9a5a','#59b36e','#2f7f48','#4aa564'][i]}"/>`).join('')}<circle cx="320" cy="70" r="17" fill="#c58c63"/><path d="M306 64 q14 -22 30 0 z" fill="#3a2a1e"/><rect x="304" y="88" width="34" height="72" rx="11" fill="#d35d6e"/><path d="M306 104 L262 118" stroke="#d35d6e" stroke-width="11" stroke-linecap="round"/><rect x="236" y="108" width="34" height="24" rx="4" fill="#5a7fa8"/><path d="M238 112 l-24 -8" stroke="#5a7fa8" stroke-width="5"/><path d="M214 104 q-4 8 -2 16 M208 106 q-5 9 -3 18" stroke="#7fc4ef" stroke-width="2" fill="none"/><rect x="308" y="158" width="11" height="60" fill="#3d3b52"/><rect x="323" y="158" width="11" height="60" fill="#3d3b52"/><rect y="218" width="400" height="32" fill="#c9b79c"/></svg>`,
restaurant:`<svg viewBox="0 0 400 250" role="img" aria-label="Photo"><rect width="400" height="250" fill="#efe3cf"/><rect y="180" width="400" height="70" fill="#a4774f"/><rect x="20" y="20" width="360" height="40" fill="#d9c3a2"/>${[50,160,270].map(x=>`<rect x="${x}" y="130" width="90" height="8" fill="#6b4a2e"/><rect x="${x+40}" y="138" width="10" height="50" fill="#5a3d25"/><g fill="#8b5e3c"><rect x="${x+6}" y="98" width="30" height="5"/><rect x="${x+8}" y="74" width="4" height="26"/><rect x="${x+30}" y="74" width="4" height="26"/><rect x="${x+8}" y="103" width="4" height="27"/><rect x="${x+30}" y="103" width="4" height="27"/><rect x="${x+54}" y="98" width="30" height="5"/><rect x="${x+56}" y="74" width="4" height="26"/><rect x="${x+78}" y="74" width="4" height="26"/><rect x="${x+56}" y="103" width="4" height="27"/><rect x="${x+78}" y="103" width="4" height="27"/></g>`).join('')}</svg>`,
ladder:`<svg viewBox="0 0 400 250" role="img" aria-label="Photo"><rect width="400" height="250" fill="#e4e9ee"/><rect y="215" width="400" height="35" fill="#b9a58a"/><rect x="0" y="0" width="400" height="14" fill="#cfd6dc"/><rect x="215" y="14" width="40" height="10" fill="#9aa3aa"/><circle cx="235" cy="30" r="10" fill="#fff6c9" stroke="#c9b65a"/><g stroke="#c47f2c" stroke-width="6"><line x1="170" y1="215" x2="200" y2="95"/><line x1="230" y1="215" x2="210" y2="95"/></g><g stroke="#c47f2c" stroke-width="4">${[0,1,2,3,4].map(i=>`<line x1="${175+i*6}" y1="${195-i*24}" x2="${226-i*4}" y2="${195-i*24}"/>`).join('')}</g><circle cx="212" cy="58" r="13" fill="#8d5a3b"/><rect x="200" y="72" width="26" height="48" rx="8" fill="#2f6f9f"/><path d="M224 80 L236 44" stroke="#2f6f9f" stroke-width="8" stroke-linecap="round"/><rect x="200" y="118" width="10" height="34" fill="#34495e"/><rect x="214" y="118" width="10" height="34" fill="#34495e"/></svg>`
};
const P1BANK=[
 {scene:'office',opts:['The man is erasing the board.','The man is writing on a board.','The people are leaving the room.','A laptop is being repaired.'],ans:1,trap:'Bon mot, mauvaise action',fr:"A. L’homme efface le tableau. B. L’homme écrit sur un tableau. C. Les gens quittent la salle. D. Un ordinateur est en train d'être réparé.",expl:"L’homme tient un marqueur levé vers le tableau : il <b>écrit</b>. (A) : bon objet, mauvaise action."},
 {scene:'warehouse',opts:['A worker is lifting a box.','The shelves are being assembled.','Boxes have been stacked on shelves.','A truck is parked outside.'],ans:2,trap:'Passif : état ou action',fr:"A. Un ouvrier soulève un carton. B. Les étagères sont en train d'être montées. C. Des cartons ont été empilés sur des étagères. D. Un camion est garé dehors.",expl:"Personne sur la photo : toute phrase avec un sujet humain est fausse. <b>have been stacked</b> décrit un état."},
 {scene:'parking',opts:['A man is washing his car.','Some cars are parked in a row.','The parking lot is completely empty.','Vehicles are being repaired in a garage.'],ans:1,trap:'Personne absente',fr:"A. Un homme lave sa voiture. B. Des voitures sont garées en rang. C. Le parking est complètement vide. D. Des véhicules sont réparés dans un garage.",expl:"Aucune personne visible, donc (A) est faux. Les voitures sont <b>alignées</b> : parked in a row."},
 {scene:'plants',opts:['She is planting a tree outside.','She is closing the window.','She is watering some plants.','Some flowers are being sold.'],ans:2,trap:'Bon mot, mauvaise action',fr:"A. Elle plante un arbre dehors. B. Elle ferme la fenêtre. C. Elle arrose des plantes. D. Des fleurs sont vendues.",expl:"Elle tient un arrosoir au-dessus des pots : <b>watering</b>. (B) mentionne la fenêtre, visible mais pas l’action."},
 {scene:'restaurant',opts:['Customers are eating a meal.','Chairs have been placed on the tables.','A waiter is setting the tables.','The tables are being carried outside.'],ans:1,trap:'Passif : état ou action',fr:"A. Des clients mangent. B. Des chaises ont été posées sur les tables. C. Un serveur dresse les tables. D. Les tables sont transportées dehors.",expl:"Salle vide, chaises retournées sur les tables : <b>have been placed</b> (état). Aucune personne, donc (A) et (C) sont faux."},
 {scene:'ladder',opts:['A man is painting a wall.','A man is standing on a ladder.','A ladder is lying on the floor.','Some lights are being installed outdoors.'],ans:1,trap:'Bon mot, mauvaise action',fr:"A. Un homme peint un mur. B. Un homme est debout sur une échelle. C. Une échelle est posée au sol. D. Des lampes sont installées dehors.",expl:"L’homme est <b>sur l'échelle</b> et tend le bras vers la lampe. (C) : l'échelle est debout, pas couchée. (D) : on est à l’intérieur."}
];

/* ---------- PART 2 : questions-réponses ---------- */
const A2={
 when:["By the end of the week.","Next Tuesday morning.","Not until March.","Sometime after lunch.","In about two hours.","At three o’clock.","Right after the meeting.","On the fifteenth."],
 where:["In the supply closet.","On the second floor.","Next to the front desk.","At the main branch downtown.","In conference room B.","Down the hall, on your left.","At the hotel near the airport."],
 who:["Ms. Patel from accounting.","The new sales manager.","I think it was Daniel.","Someone from the IT department.","Our regional director.","The team in Chicago."],
 why:["Because the flight was canceled.","The client asked for more time.","To reduce shipping costs.","Because of the heavy rain.","The system was being updated.","We were short of staff."],
 howlong:["About forty minutes.","Only a couple of days.","Nearly three years.","Less than an hour."],
 howmuch:["Around two hundred dollars.","It’s free for members.","About fifty euros each.","Less than last year."],
 howoften:["Twice a month.","Every Monday morning.","Once a year.","Whenever we get new staff."],
 how:["By express mail.","I took the train.","Through the online form.","With a credit card."],
 yn:["I haven’t had a chance to check.","Let me ask my manager.","I’m not sure, but Maria might know.","I’ll find out and let you know.","Actually, it was postponed.","I was about to ask you the same thing."],
 offer:["Sure, I’d be happy to.","That’s a great idea.","Thanks, but I can manage.","Of course, just give me a minute.","Sorry, I’m busy right now."]
};
const T2={when:'When → une réponse de <b>temps</b>.',where:'Where → un <b>lieu</b>.',who:'Who → une <b>personne</b> ou un service.',why:'Why → une <b>raison</b> (because, to…).',howlong:'How long → une <b>durée</b>.',howmuch:'How much → un <b>prix</b> ou une quantité.',howoften:'How often → une <b>fréquence</b>.',how:'How → un <b>moyen</b> ou une manière.',yn:'Question fermée : la bonne réponse est souvent <b>indirecte</b> (« je vais vérifier », « demande à… »).',offer:'Demande ou proposition → on <b>accepte ou refuse</b> poliment.'};
const P2=[
 ['when','When does the training session start?','The train leaves from platform four.'],['when','When will the new printer be delivered?','It prints in color.'],['when','When is the budget report due?','Yes, I reported it.'],['when','When did you move to this department?','I moved the boxes yesterday.'],['when','When are the interviews scheduled?','He’s a great interviewer.'],['when','When can we expect the test results?','The test was difficult.'],['when','When does the store close on Sundays?','The store is close to the station.'],['when','When is Mr. Kim coming back from Seoul?','Come back anytime.'],['when','When should I submit my travel receipts?','The trip was great.'],['when','When was the last safety inspection?','The inspector is very strict.'],
 ['where','Where should I put these files?','I filed a complaint.'],['where','Where is the nearest post office?','I posted it online.'],['where','Where will the awards dinner be held?','He held the door for me.'],['where','Where did you park the company van?','The park is beautiful in spring.'],['where','Where can I find extra paper for the copier?','The coffee is in the kitchen.'],['where','Where’s the new marketing manager’s office?','She manages it well.'],['where','Where are we meeting the clients?','Nice to meet you.'],['where','Where did you buy that projector?','Bye, see you tomorrow.'],['where','Where is the conference this year?','We conferred with the lawyer.'],['where','Where do I sign the contract?','There’s a sign on the door.'],
 ['who','Who’s in charge of the hiring process?','There’s no charge for parking.'],['who','Who approved this purchase order?','The order arrived late.'],['who','Who will lead the workshop tomorrow?','The lead pipes were replaced.'],['who','Who should I contact about my paycheck?','Please check the contact list.'],['who','Who left the lights on in the meeting room?','Turn left at the corner.'],['who','Who’s presenting the sales figures?','It’s a nice present.'],['who','Who designed the new logo?','It was designed for children.'],['who','Who has the key to the storage room?','The key point is the price.'],
 ['why','Why was the shipment delayed?','Please ship it today.'],['why','Why is the elevator out of service?','The service was excellent.'],['why','Why did Ms. Lopez leave early?','She leaves on Friday.'],['why','Why are the prices higher this month?','The price tag is missing.'],['why','Why hasn’t the invoice been paid?','The pay is good there.'],['why','Why was the meeting moved to Thursday?','I moved last year.'],['why','Why is the road closed?','The clothes are on sale.'],['why','Why did you change suppliers?','Keep the change.'],
 ['howlong','How long will the renovation take?','It’s a long road.'],['howlong','How long have you worked here?','I work out every day.'],['howlong','How long is the flight to Denver?','The flight attendant was kind.'],['howmuch','How much does the conference fee cost?','The fee is waived for... no, it’s a coffee.'],['howmuch','How much paper should I order?','In alphabetical order.'],['howmuch','How much is a ticket to the museum?','I took a ticket at the entrance.'],['howoften','How often do you visit the factory?','The factory is in Ohio.'],['howoften','How often is the newsletter sent out?','It was sent to the wrong address.'],['how','How did you get to the airport?','The airport is huge.'],['how','How should I pay the deposit?','Deposit it in the bank.'],['how','How can I register for the seminar?','The cash register is broken.'],
 ['yn','Have you reviewed the contract yet?','The view from here is great.'],['yn','Is the printer on the second floor working?','I work on the second floor.'],['yn','Did the clients sign the agreement?','I agree with you.'],['yn','Will the director attend the meeting?','The meeting was long.'],['yn',"Aren’t you going to the conference?","It’s a conference call."],['yn','Has the order been shipped?','The ship arrived at the port.'],['yn','Do you know if the café is open?','Open the window, please.'],['yn',"Haven’t you submitted your expenses?","It’s too expensive."],['yn','Is Mr. Chen still on vacation?','The vacation was relaxing.'],['yn','Should we hire more staff for the summer?','Higher than last year.'],
 ['offer','Would you like me to book a table for lunch?','I read that book last year.'],['offer','Could you help me carry these boxes?','The boxes are in the car.'],['offer',"Why don’t we take a short break?","It’s broken."],['offer','Can you send me the updated schedule?','I sent it last week.'],['offer','Would you mind closing the window?','The store is closing soon.'],['offer','Shall I call a taxi for you?','He called yesterday.'],['offer','Could you review my presentation before Friday?','The review was positive.'],['offer',"Let’s order some pizza for the team.","In order of importance."]
];
const CHOICE2=[
 ['Would you prefer a window or an aisle seat?','A window seat, please.','The window is open.','Yes, I would.'],
 ['Should we meet today or tomorrow?','Tomorrow works better for me.','We met last week.','Yes, let\'s meet.'],
 ['Do you want the report printed or emailed?','Email is fine.','The printer is new.','Yes, I want it.'],
 ['Is the workshop in the morning or the afternoon?','It starts at two.','Good morning.','Yes, it is.'],
 ['Are you taking the bus or driving?','I\'m driving today.','The bus driver was late.','Yes, I am.'],
 ['Would you like tea or coffee?','Coffee, please.','The coffee machine is broken.','Yes, I like it.']
];
const ALLTYPES=Object.keys(A2);
const TYPE_SK={when:'p2-wh',where:'p2-wh',who:'p2-wh',why:'p2-wh',howlong:'p2-wh',howmuch:'p2-wh',howoften:'p2-wh',how:'p2-wh',yn:'p2-indirect',offer:'p2-propositions'};
function genP2t(want){
  if(want==='p2-choix'||(!want&&Math.random()<.1)){ const c=pick(CHOICE2); const m=mix(c[1],[c[2],c[3]],['Piège sonore','Oui/Non à une question à choix']);
    return {part:2,sec:'L',q:c[0],...m,trap:'Question à choix',sk:'p2-choix',expl:`Question à choix (A <b>or</b> B) : on choisit une option, jamais « Yes ». La bonne réponse : « ${c[1]} ».`}; }
  const pool=want?P2.filter(x=>TYPE_SK[x[0]]===want):P2;
  const [type,q,echo]=pick(pool.length?pool:P2), correct=pick(A2[type]);
  const wrongType=type==='yn'?pick(A2[pick(['when','where','who'])]):(Math.random()<.5&&type!=='offer'?pick(['Yes, it is.','No, I didn\'t.','Yes, I did.']):pick(A2[pick(ALLTYPES.filter(t=>t!==type&&t!=='yn'&&t!=='offer'))]));
  const wt=/^(Yes|No),/.test(wrongType)?'Oui/Non après un mot en WH-':'Mauvais type de réponse';
  const m=mix(correct,[echo,wrongType],['Piège sonore',wt]);
  const ie=m.otraps.indexOf('Piège sonore');
  return {part:2,sec:'L',q,...m,trap:type==='yn'?'Réponse indirecte':'Piège sonore',sk:TYPE_SK[type],expl:`${T2[type]} (${L4[ie]}) est un piège sonore : il reprend un mot ou un son de la question. La bonne réponse : « ${correct} ».`};
}
/* Partie 2 : banque écrite à la main (plusieurs bonnes réponses possibles, pièges tirés au hasard) */
const STOP2=['what','when','where','with','this','that','your','have','will','would','there','they','from','about','does','should','could'];
function trapP2(q,w){ const qw=q.toLowerCase().match(/[a-z']{4,}/g)||[], ww=w.toLowerCase().match(/[a-z']{4,}/g)||[];
  if(ww.some(x=>qw.includes(x)&&!STOP2.includes(x))) return 'Piège sonore';
  if(/^(yes|no)\b/i.test(w)&&/^(who|what|when|where|why|how|which|whose)/i.test(q)) return 'Oui/Non après un mot en WH-';
  return 'Mauvais type de réponse'; }
function genP2b(want){
  const B=BANK(); const list=B.p2.map((x,i)=>[x,i]).filter(([x])=>!want||x.s===want); if(!list.length) return null;
  const [x,i]=fresh(list,([,i])=>'p2:'+i), ok=pick(x.ok), ko=pickN(x.ko,2), tr=ko.map(w=>trapP2(x.q,w));
  const m=mix(ok,ko,tr), notes=ko.map((w,k)=>tr[k]==='Piège sonore'?`« ${w} » reprend un mot de la question.`:tr[k]==='Oui/Non après un mot en WH-'?`« ${w} » répond par Yes/No à une question ouverte.`:'').filter(Boolean);
  return {part:2,sec:'L',q:x.q,...m,trap:SK[x.s].trap,sk:x.s,fr:x.fr,expl:`${SK[x.s].tip} ${notes.join(' ')} La bonne réponse : « ${ok} ».`};
}
function genP2(want){ const B=BANK(); if(B.p2.length&&(want?B.p2.some(x=>x.s===want):Math.random()<.6)){ const q=genP2b(want); if(q) return q; } return genP2t(want); }

/* ---------- PART 3 : conversations ---------- */
const P3T=[
 ()=>{ const w=person(),m=person(); const it=pick(ITEMS), rs=pick(REASONS), ev=pick(EVENTS), d=pick(DAYS);
  return {lines:[['W',`Hello, this is ${pick(WOMEN)} from ${pick(CO)}. I’m calling about the ${it} we ordered two weeks ago. They still haven’t arrived.`],['M',`Let me check... I’m sorry, the shipment was delayed because of ${rs}. It should reach you by next ${d}.`],['W',`That’s a problem. We need them for ${ev} this ${other(DAYS,d)}.`],['M',`I understand. I can send part of the order by express delivery at no extra charge, so you’ll have enough in time.`]],
  qs:[['Why is the woman calling?','To ask about a late order',['To cancel a subscription','To schedule an interview','To complain about a bill'],'Elle appelle à propos des articles commandés « qui ne sont pas arrivés » : une commande en retard.'],
      ['What caused the delay?',cap(rs),pickN(REASONS,3,[rs]).map(cap),`« the shipment was delayed because of ${rs} ».`],
      ['What does the man offer to do?','Send some items by express delivery',['Give a full refund','Visit the woman\'s office','Replace the items with another product'],'« I can send part of the order by express delivery at no extra charge ».']]}; },
 ()=>{ const d1=pick(DAYS), d2=other(DAYS,d1), t=pick(TIMES), ev=pick(EVENTS);
  return {lines:[['M',`${pick(WOMEN)}, are we still meeting on ${d1} to prepare for ${ev}?`],['W',`Actually, I need to move it. I just found out I have to fly to ${pick(CITIES)} that day to meet a supplier.`],['M',`No problem. How about ${d2} at ${t}? The conference room should be free.`],['W',`${d2} works. I’ll send everyone an updated invitation this afternoon.`]],
  qs:[['What are the speakers mainly discussing?','Rescheduling a meeting',['Hiring a new supplier','Booking a flight','Renovating a conference room'],'Tout le dialogue porte sur le déplacement de la réunion.'],
      ['Why is the woman unavailable?','She has to travel for work',['She is on vacation','She is feeling sick','She has a job interview'],'« I have to fly to … to meet a supplier » = voyage professionnel. Le TOEIC paraphrase.'],
      ['What will the woman do this afternoon?','Send an updated invitation',['Call the supplier','Reserve a hotel','Print the agenda'],'« I\'ll send everyone an updated invitation this afternoon ».']]}; },
 ()=>{ const n=num(4,12), t=pick(['7 P.M.','7:30','8 P.M.','6:30']), d=pick(DAYS);
  return {lines:[['M',`Good afternoon, ${pick(['Bella Cucina','The Harbor Grill','Maple Bistro','Sakura House'])}. How can I help you?`],['W',`Hi, I’d like to reserve a table for ${n} people this ${d} at ${t}. It’s for a team dinner.`],['M',`I’m afraid the main room is fully booked then, but our private room upstairs is available. There’s a minimum charge of three hundred dollars.`],['W',`That should be fine. Could you also prepare a vegetarian option for two of our guests?`]],
  qs:[['Where does the man most likely work?','At a restaurant',['At a hotel front desk','At a travel agency','At a catering school'],'« reserve a table », « team dinner » : un restaurant.'],
      ['What problem does the man mention?','The main room is not available',['The kitchen is closed','The prices have increased','The chef is on vacation'],'« the main room is fully booked ».'],
      ['What does the woman request?','A special meal option',['A discount','A later time','Free parking'],'« prepare a vegetarian option » = une option de repas spéciale.']]}; },
 ()=>{ const fl=pick(['third','fourth','fifth','second']);
  return {lines:[['W',`${pick(MEN)}, the printer on the ${fl} floor keeps jamming. I’ve got forty copies of the contract to print before noon.`],['M',`The technician is coming tomorrow, so it won’t be fixed today. But you can send your files to the printer in the marketing department.`],['W',`Do I need a special code to use it?`],['M',`Yes, it’s your employee number. I’ll email you the instructions right now.`]],
  qs:[['What is the woman\'s problem?','A printer is not working properly',['She lost a contract','Her computer is too slow','She missed a deadline'],'« the printer … keeps jamming ».'],
      ['When will the technician come?','Tomorrow',['This afternoon','Before noon','Next week'],'« The technician is coming tomorrow ».'],
      ['What will the man send the woman?','Some instructions',['A new password','A contract','A repair invoice'],'« I\'ll email you the instructions right now ».']]}; },
 ()=>{ const d=pick(DAYS), t=pick(TIMES), pos=pick(['sales associate','project manager','accountant','graphic designer','receptionist']);
  return {lines:[['W',`Hello, Mr. ${pick(LAST)}? This is ${pick(WOMEN)} from ${pick(CO)}. We received your application for the ${pos} position and we’d like to invite you for an interview.`],['M',`That’s great news! When would that be?`],['W',`Would ${d} at ${t} work for you? You’ll meet our department manager and do a short skills test.`],['M',`Yes, that’s perfect. Should I bring anything?`],['W',`Please bring a copy of your references and a photo ID.`]],
  qs:[['Why is the woman calling?','To schedule a job interview',['To confirm a delivery','To offer a discount','To cancel an appointment'],'« we\'d like to invite you for an interview ».'],
      ['What will the man do during his visit?','Take a skills test',['Sign a contract','Give a presentation','Tour the factory'],'« You\'ll meet our department manager and do a short skills test ».'],
      ['What does the woman ask the man to bring?','References and identification',['A laptop','His university diploma','A list of questions'],'« a copy of your references and a photo ID ».']]}; },
 ()=>{ const pr=pick(PRODUCTS);
  return {lines:[['M',`Excuse me, I bought these ${pr} here last week, but one of them stopped working after two days.`],['W',`I’m sorry to hear that. Do you have your receipt?`],['M',`Yes, here it is. I’d like to exchange it for a new one.`],['W',`Unfortunately, that model is out of stock. I can give you a refund, or you can choose a newer model and just pay the difference.`]],
  qs:[['Where most likely are the speakers?','In a store',['In a factory','In a bank','At a repair workshop'],'Achat, ticket de caisse, échange : un magasin.'],
      ['What does the woman ask for?','A receipt',['A credit card','A product number','A phone number'],'« Do you have your receipt? »'],
      ['What problem does the woman mention?','A product is not available',['A warranty has expired','The store is closing','The man paid too little'],'« that model is out of stock » = indisponible.']]}; },
 ()=>{ const n=num(60,180), v=pick(['the Riverside Hotel','the Grand Pavilion','a rooftop venue downtown']);
  return {lines:[['W',`We need to choose a venue for the company anniversary party. We’re expecting about ${n} guests.`],['M',`I visited ${v} yesterday. It’s big enough, and they include catering in the price.`],['W',`Sounds good, but is it easy to get to? Many employees take public transportation.`],['M',`It’s right next to a subway station. I’ll ask them to send us a formal quote by Friday.`]],
  qs:[['What are the speakers planning?','A company celebration',['A product launch','A training course','A business trip'],'« the company anniversary party ».'],
      ['What is the woman concerned about?','Access to the location',['The size of the room','The cost of food','The date of the event'],'« is it easy to get to? » = l\'accès.'],
      ['What will the man ask the venue to do?','Send a price estimate',['Reduce the price','Provide a shuttle bus','Change the menu'],'« send us a formal quote » = un devis.']]}; },
 ()=>{ const c=pick(CITIES), h=num(2,5);
  return {lines:[['M',`Hi, my flight to ${c} was canceled because of the storm. I have an important meeting there tomorrow morning.`],['W',`I’m sorry, sir. The next available flight leaves at 6 A.M. tomorrow. Would you like me to book you on it?`],['M',`Yes, please. And will the airline cover a hotel room for tonight?`],['W',`Yes, here’s a voucher for the airport hotel. A shuttle leaves from door ${h} every twenty minutes.`]],
  qs:[['Why was the flight canceled?','Because of bad weather',['Because of a technical problem','Because of a strike','Because it was overbooked'],'« canceled because of the storm ».'],
      ['When will the man travel?','Early tomorrow morning',['Tonight','In three days','Next week'],'« The next available flight leaves at 6 A.M. tomorrow ».'],
      ['What does the woman give the man?','A hotel voucher',['A meal coupon','A refund','A seat upgrade'],'« here\'s a voucher for the airport hotel ».']]}; },
 ()=>{ const d=pick(DAYS), r=pick(['quarterly sales report','budget proposal','market analysis','customer survey summary']);
  return {lines:[['W',`${pick(MEN)}, the ${r} is due ${d}, but I’m still waiting for the figures from the ${pick(['Boston','Lyon','Madrid','Tokyo'])} office.`],['M',`They told me there was a problem with their accounting software. Why don’t you ask the director for an extension?`],['W',`Good idea. I’ll explain the situation in an email.`],['M',`And I can help you with the charts once the figures arrive.`]],
  qs:[['What is the woman working on?','A document with a deadline',['A job advertisement','A travel plan','A product design'],'Elle travaille sur un document à rendre (« is due ») : ici le '+r+'.'],
      ['What does the man suggest?','Requesting more time',['Hiring an accountant','Changing the software','Calling the other office'],'« ask the director for an extension » = demander plus de temps.'],
      ['What does the man offer to help with?','Preparing some charts',['Writing an email','Fixing the software','Meeting the director'],'« I can help you with the charts ».']]}; },
 ()=>{ const fl=pick(['fourth','sixth','ninth','second']), d=pick(DAYS);
  return {lines:[['M',`Have you heard? Our team is moving to the ${fl} floor next ${d}.`],['W',`Yes, I saw the email. Do you know if we’ll have assigned desks?`],['M',`No, it will be an open-plan office with shared desks, but each person gets a personal locker.`],['W',`I’d better start packing my files, then. The movers are coming on ${other(DAYS,d)}, right?`]],
  qs:[['What are the speakers discussing?','An office move',['A new hiring policy','A building renovation contract','A team trip'],'« Our team is moving to the … floor ».'],
      ['What will each employee receive?','A personal locker',['A new computer','An assigned desk','A parking space'],'« each person gets a personal locker ». Les bureaux sont partagés.'],
      ['What does the woman say she will do?','Pack her files',['Call the movers','Read an email','Choose a desk'],'« I\'d better start packing my files ».']]}; }
];
function genGroup(part,tpl){
  const g=tpl(), gid=uid('g'+part);
  return g.qs.map(([q,correct,wrong,ex],i)=>{ const m=mix(correct,wrong); return {part,sec:part<=4?'L':'R',group:gid,gi:i+1,gn:g.qs.length,lines:g.lines,doc:g.doc,docfr:g.docfr,docTitle:g.title,q,...m,trap:i===0?'Idée générale':/(\'|«).*(»|\')/.test(ex)?'Détail précis':'Paraphrase',sk:skOf(part,q,correct,ex),expl:ex}; });
}

/* ---------- PART 4 : exposés ---------- */
const P4T=[
 ()=>{ const s=pick(['Brightview Dental','City Auto Repair','Parkside Eye Clinic','Elm Street Vet']), d=pick(DAYS), t=pick(TIMES);
  return {lines:[['N',`Hello, this is a message for ${pick(['Mr.','Ms.'])} ${pick(LAST)} from ${s}. I’m calling to remind you about your appointment this ${d} at ${t}. Please arrive fifteen minutes early to fill out a short form. If you need to reschedule, call us at least twenty-four hours in advance. Also, please note that our parking lot is being repaved, so you’ll need to park on the street.`]],
  qs:[['What is the purpose of the message?','To confirm an appointment',['To offer a new service','To request a payment','To announce a closure'],'« I\'m calling to remind you about your appointment ».'],
      ['What is the listener asked to do?','Arrive early',['Bring a payment','Call back today','Send a form by email'],'« Please arrive fifteen minutes early ».'],
      ['What does the speaker say about the parking lot?','It is under construction',['It is free on weekends','It is full','It has moved'],'« our parking lot is being repaved » = en travaux.']]}; },
 ()=>{ const p=num(2,5)*10, it=pick(['winter coats','kitchen appliances','garden furniture','school supplies','running shoes']);
  return {lines:[['N',`Attention, shoppers. For the next two hours only, all ${it} are ${p} percent off. Just take your items to any register. And don’t forget: members of our rewards program get free delivery on purchases over one hundred dollars. You can sign up today at the customer service desk near the main entrance.`]],
  qs:[['Where is the announcement being made?','In a store',['In an airport','At a conference','On a train'],'« Attention, shoppers ».'],
      ['How long will the discount last?','Two hours',['All day','One week','Until closing time on Friday'],'« For the next two hours only ».'],
      ['Where can listeners join the rewards program?','At the customer service desk',['Online only','At any register','At the main exit'],'« sign up today at the customer service desk ».']]}; },
 ()=>{ const g=num(10,48), g2=g+num(2,9), c=pick(CITIES);
  return {lines:[['N',`Good afternoon. This is an announcement for passengers on flight ${num(100,899)} to ${c}. Your departure gate has changed from gate ${g} to gate ${g2}. The flight is now scheduled to leave thirty minutes later than planned because of a delay in cleaning the aircraft. Boarding will begin at four fifteen. Passengers needing assistance may board first.`]],
  qs:[['Where is the announcement being made?','At an airport',['At a train station','In a hotel','On a bus'],'Vol, porte d\'embarquement : un aéroport.'],
      ['What has changed?','The departure gate',['The destination','The airline','The ticket price'],`« gate has changed from gate ${g} to gate ${g2} ».`],
      ['Why is the flight late?','The plane needs cleaning',['There is bad weather','A pilot is missing','There is a technical problem'],'« because of a delay in cleaning the aircraft ».']]}; },
 ()=>{ const y=num(1850,1950);
  return {lines:[['N',`Welcome to the ${pick(['Harbor','Westfield','Lakeview','Old Mill'])} Museum tour. I’m ${pick(WOMEN)}, and I’ll be your guide today. This building was originally a textile factory, built in ${y}. Our tour will last about an hour. Please don’t take photos in the main gallery, as the paintings are very sensitive to light. At the end, you’re welcome to visit the gift shop, where tour participants get ten percent off.`]],
  qs:[['Who most likely is the speaker?','A tour guide',['A factory worker','An artist','A shop owner'],'« I\'ll be your guide today ».'],
      ['What was the building used for in the past?','Manufacturing',['Housing','Education','Banking'],'« originally a textile factory » = fabrication.'],
      ['What are listeners asked not to do?','Take photographs',['Touch the walls','Eat in the gallery','Leave the group'],'« Please don\'t take photos in the main gallery ».']]}; },
 ()=>{ const r=pick(['Highway 9','Route 50','the Main Street bridge','the coastal road']);
  return {lines:[['N',`And now for the traffic report. Drivers heading downtown should expect delays on ${r} this morning because of road repairs. Two lanes are closed until noon. We recommend taking Park Avenue instead. Also, remember that the city marathon takes place this Sunday, so several streets in the center will be closed from 7 A.M. to 2 P.M.`]],
  qs:[['What is causing delays this morning?','Road repairs',['An accident','A parade','Bad weather'],'« because of road repairs ».'],
      ['What does the speaker recommend?','Using a different route',['Taking the train','Leaving after noon','Working from home'],'« We recommend taking Park Avenue instead » = autre itinéraire.'],
      ['What will happen on Sunday?','A sports event',['A concert','A street market','A bridge opening'],'« the city marathon » = un événement sportif.']]}; },
 ()=>{ const d=pick(MONTHS);
  return {lines:[['N',`Thank you all for coming. Before we start, I have an announcement. Starting in ${d}, employees will be able to work from home two days a week. To make this possible, everyone will receive a new laptop. The IT team will hold short training sessions next week to explain how to connect to our network securely. Please sign up for a session on the company website.`]],
  qs:[['What is the main topic of the talk?','A new work policy',['A new product','A company merger','A holiday schedule'],'Le télétravail deux jours par semaine : une nouvelle politique.'],
      ['What will employees receive?','A computer',['A bonus','A phone','An office key'],'« everyone will receive a new laptop » = un ordinateur.'],
      ['What are listeners asked to do?','Register for a training session',['Return their old equipment','Choose their remote days','Contact their manager'],'« Please sign up for a session ».']]}; },
 ()=>{ const pr=pick(PRODUCTS);
  return {lines:[['N',`Are you looking for reliable ${pr}? At ${pick(CO)}, we’ve been helping customers for over twenty years. This month only, every purchase comes with a free two-year warranty. Visit our new showroom on ${pick(['Oak Street','Harbor Road','Fifth Avenue','King Street'])}, or order online and get delivery within forty-eight hours.`]],
  qs:[['What is being advertised?','A business selling '+pr,['A repair service','A training course','A job opening'],'Publicité pour une entreprise qui vend des '+pr+'.'],
      ['What is offered this month?','A free warranty',['Free installation','A discount on delivery','A gift card'],'« every purchase comes with a free two-year warranty ».'],
      ['How quickly are online orders delivered?','Within two days',['The same day','Within a week','Within a month'],'« within forty-eight hours » = deux jours. Paraphrase typique.']]}; },
 ()=>{ const n=pick(WOMEN), t=pick(['digital marketing','time management','customer service','public speaking','data analysis']);
  return {lines:[['N',`Good morning, everyone, and welcome to today’s workshop on ${t}. Our first speaker is ${n} ${pick(LAST)}, who has twenty years of experience in the field. After her talk, we’ll break into small groups for practical exercises. Lunch will be served at noon in the cafeteria on the ground floor. Please remember to complete the feedback form before you leave.`]],
  qs:[['What is the purpose of the talk?','To introduce a workshop',['To announce a promotion','To present a product','To explain a new policy'],'« welcome to today\'s workshop ».'],
      ['What will participants do after the first talk?','Work in groups',['Have lunch','Take a test','Watch a video'],'« we\'ll break into small groups for practical exercises ».'],
      ['What are listeners asked to do before leaving?','Fill out a form',['Return their badges','Pay a fee','Sign a contract'],'« complete the feedback form » = remplir un formulaire.']]}; }
];

/* ---------- PART 6 : textes à compléter ---------- */
const P6T=[
 ()=>{ const p=person(), d=pick(DAYS);
  return {title:'E-mail',doc:`To: All staff\nFrom: ${p.first} ${p.last}, Office Manager\nSubject: Kitchen cleaning\n\nPlease note that the staff kitchen will be closed this ${d} [1] it is deep-cleaned. During this time, coffee and water will be available in the main lobby. [2] Please remove all personal food from the refrigerator by ${other(DAYS,d)} afternoon. Any items left behind will be [3]. Thank you for your [4].`,
  qs:[[['while','during','despite','because of'],0,'Il faut une conjonction suivie d\'une proposition (it is deep-cleaned) : <b>while</b>. During + nom.'],
      [['We apologize for any inconvenience.','The kitchen was built last year.','Our new chef starts on Monday.','Lunch prices will increase.'],0,'Insertion : après une fermeture, on s\'excuse de la gêne.'],
      [['discarded','discard','discarding','discards'],0,'Passif : will be + participe passé → <b>discarded</b>.'],
      [['cooperation','cooperate','cooperative','cooperatively'],0,'Après « your » → un nom : <b>cooperation</b>.']]}; },
 ()=>{ const p=person(), pos=pick(['marketing assistant','sales representative','office coordinator','junior accountant']);
  return {title:'Offre d\'emploi',doc:`${pick(CO)} is looking for a ${pos} to join our growing team. The successful candidate [1] responsible for supporting the department manager. Applicants should have at least two years of [2] experience. [3] Interested candidates should send their résumé to ${p.first.toLowerCase()}.${p.last.toLowerCase()}@mail.com [4] ${pick(MONTHS)} 30.`,
  qs:[[['will be','was','being','have been'],0,'Futur : le candidat retenu <b>sera</b> responsable → will be.'],
      [['relevant','relevance','relevantly','relevancy'],0,'Avant le nom experience → un adjectif : <b>relevant</b>.'],
      [['Fluency in Spanish is a plus.','Our office was renovated in May.','Thank you for your recent order.','The manager is on vacation.'],0,'Une offre d\'emploi enchaîne avec les compétences souhaitées.'],
      [['by','until','since','during'],0,'Date limite → <b>by</b>.']]}; },
 ()=>{ const p=person(), it=pick(ITEMS);
  return {title:'Lettre client',doc:`Dear ${p.title} ${p.last},\n\nThank you for your recent order of ${it}. Unfortunately, one item is [1] out of stock. We expect to receive more units within ten days. [2] If you prefer, we can [3] the rest of your order immediately and send the missing item later at no additional cost. Please let us know your [4] by replying to this email.\n\nCustomer Service, ${pick(CO)}`,
  qs:[[['currently','recently','previously','lately'],0,'« is … out of stock » : situation présente → <b>currently</b>.'],
      [['We apologize for this delay.','Your account has been closed.','Our store opens at 9 A.M.','The warehouse is very large.'],0,'Après l\'annonce d\'un retard, on s\'excuse.'],
      [['ship','shipping','shipment','shipped'],0,'Après « can » → base verbale : <b>ship</b>.'],
      [['preference','prefer','preferable','preferably'],0,'Après « your » → nom : <b>preference</b>.']]}; },
 ()=>{ const d=pick(MONTHS);
  return {title:'Article',doc:`${pick(CO)} announced yesterday that it [1] a new distribution center in ${pick(CITIES)} next ${d}. The facility is expected to create more than 200 jobs. "This investment shows our [2] to the region," said the company’s director. [3], the company plans to hire most workers locally. Construction will be [4] by a local firm.`,
  qs:[[['will open','opened','has opened','opening'],0,'« next … » → futur : <b>will open</b>.'],
      [['commitment','commit','committed','committing'],0,'Après « our » → nom : <b>commitment</b>.'],
      [['In addition','However','Otherwise','Instead'],0,'On ajoute une information positive : <b>In addition</b>.'],
      [['carried out','carrying out','carry out','carries out'],0,'Passif : will be + participe → <b>carried out</b>.']]}; },
 ()=>{ const p=person();
  return {title:'Note de service',doc:`MEMO\nTo: Sales team\nFrom: ${p.first} ${p.last}\n\nAs you know, our quarterly results were [1] than expected. To improve our performance, we will hold a two-day training session on negotiation skills. Attendance is [2] for all team members. [3] The session will take place in the main conference room. Please confirm your attendance [4] Friday.`,
  qs:[[['lower','low','lowest','lowly'],0,'« than » → comparatif : <b>lower</b>.'],
      [['mandatory','mandate','mandatorily','mandates'],0,'Après « is » → adjectif : <b>mandatory</b> (obligatoire).'],
      [['Lunch will be provided on both days.','Our sales were excellent last year.','The office will close early today.','Please submit your expenses.'],0,'L\'info insérée doit concerner la formation.'],
      [['by','since','during','until'],0,'Date limite → <b>by</b> Friday.']]}; },
 ()=>{ const p=person();
  return {title:'E-mail',doc:`Dear ${p.title} ${p.last},\n\nI am writing to [1] our meeting on Thursday. Unfortunately, I have to travel to ${pick(CITIES)} that day. Would Friday morning be [2] for you? By then, I [3] the draft of the proposal, so we could review it together. [4]\n\nBest regards,\n${pick(WOMEN)} ${pick(LAST)}`,
  qs:[[['postpone','attend','advance','remind'],0,'Elle n\'est pas disponible et propose un autre jour → <b>postpone</b> (reporter).'],
      [['convenient','convenience','conveniently','convene'],0,'Après « be » → adjectif : <b>convenient</b>.'],
      [['will have finished','had finished','finish','have finished'],0,'« By then » (futur) → futur antérieur : <b>will have finished</b>.'],
      [['Please let me know what works best for you.','I enjoyed my trip to Japan.','Our company was founded in 1990.','The proposal was rejected last year.'],0,'Fin d\'e-mail qui propose un créneau → on demande une réponse.']]}; }
];
function genP6(){ const g=pick(P6T)(), gid=uid('g6');
  return g.qs.map(([opts,ans,ex],i)=>{ const m=mix(opts[ans],opts.filter((_,k)=>k!==ans)); const sk=skOf(6,'',opts[ans],ex); return {part:6,sec:'R',group:gid,gi:i+1,gn:4,doc:g.doc,docTitle:g.title,blank:i+1,q:`Blank [${i+1}]`,...m,trap:SK[sk].trap,sk,theme:null,expl:ex}; }); }

/* ---------- PART 7 : lecture ---------- */
const P7T=[
 ()=>{ const d1=num(2,20), mo=pick(MONTHS), lib=pick(['Riverside','Oakwood','Central','Harbor']);
  return {title:'Avis',doc:`${lib.toUpperCase()} PUBLIC LIBRARY — NOTICE\n\nThe library will be closed from ${mo} ${d1} to ${mo} ${d1+3} for the installation of new computers. Books due during the closure may be returned on ${mo} ${d1+4} without a late fee. The online catalog and e-book service will remain available. We thank our patrons for their patience.`,
  qs:[['What is the purpose of the notice?','To announce a temporary closure',['To advertise new books','To recruit volunteers','To announce higher fees'],'Le texte annonce une fermeture de quelques jours.'],
      ['Why will the library close?','To install equipment',['For a holiday','For cleaning','Because of a strike'],'« for the installation of new computers ».'],
      ['What will NOT be affected by the closure?','The online services',['Book returns','Opening hours','Computer access in the building'],'« The online catalog and e-book service will remain available ». Attention aux questions NOT.']]}; },
 ()=>{ const p=person(), n=num(10,40), it=pick(ITEMS), d=num(3,25), mo=pick(MONTHS);
  return {title:'E-mail',doc:`From: orders@${pick(['officeplus','supplyhub','deskpro'])}.com\nTo: ${p.first.toLowerCase()}.${p.last.toLowerCase()}@mail.com\nSubject: Order confirmation\n\nDear ${p.title} ${p.last},\n\nThank you for your order of ${n} ${it}. Because of the size of your order, it will be delivered in two parts: half on ${mo} ${d} and the rest one week later. Delivery is free of charge. If you need to change the delivery address, please reply to this email at least 48 hours before the first delivery.`,
  qs:[['How will the order be delivered?','In two shipments',['All at once','By the customer\'s own truck','Over three months'],'« delivered in two parts ».'],
      ['What is mentioned about delivery?','It costs nothing',['It is fast','It requires a signature','It is only on weekdays'],'« Delivery is free of charge » = gratuit. Paraphrase.'],
      [`The word "parts" in line 3 is closest in meaning to`,'portions',['roles','pieces of a machine','regions'],'Ici « parts » = deux portions de la commande. Question de vocabulaire en contexte.']]}; },
 ()=>{ const a=pick(MEN), b=pick(WOMEN), t1=num(1,4);
  return {title:'Messagerie',doc:`${a} (9:0${t1}): Are you still at the client’s office?\n${b} (9:0${t1+2}): Yes, the meeting started late.\n${a} (9:0${t1+3}): No problem. Can you bring the signed contract back with you?\n${b} (9:0${t1+4}): Will do. I should be back by 11.\n${a} (9:0${t1+5}): Great, the director wants to see it before lunch.`,
  qs:[[`Where is ${b}?`,'At a client\'s office',['At the airport','At home','In the director\'s office'],'« Are you still at the client\'s office? » — « Yes ».'],
      [`What does ${b} mean when she writes "Will do"?`,'She will bring the contract',['She will sign the contract','She will call the director','She will leave at 11'],'« Will do » répond à la demande juste avant.'],
      ['What does the director want?','To see a document before lunch',['To meet the client','To cancel a meeting','To have lunch with the team'],'« the director wants to see it before lunch ».']]}; },
 ()=>{ const p=num(2,5)*10, pr=pick(PRODUCTS), sh=pick(CO);
  return {title:'Publicité',doc:`SUMMER SALE at ${sh}!\n\nFrom July 1 to July 15, save ${p}% on all ${pr}. Members of our Bright Club receive an extra 5% discount. Not a member yet? Join for free in store or on our website. Offer not valid on items already reduced.`,
  qs:[['What discount does a non-member get?',`${p}%`,[`${p+5}%`,'5%',`${p*2}%`],`${p} % pour tous ; les 5 % en plus sont réservés aux membres.`],
      ['How can customers join the club?','For free, in store or online',['By paying a yearly fee','By buying two items','Only by phone'],'« Join for free in store or on our website ».'],
      ['What is true about the offer?','It excludes items already on sale',['It lasts all summer','It is only online','It applies to every store product'],'« Offer not valid on items already reduced ».']]}; },
 ()=>{ const n=pick(['Café Nova','The Green Spoon','Luna Bakery','Harvest Kitchen']), o=person();
  return {title:'Article',doc:`${n}, which opened last month on ${pick(['Victor Street','Main Avenue','Harbor Road'])}, has quickly become a favorite of local office workers. Its lunch menu changes every day and uses ingredients from nearby farms. Prices are reasonable, although the café can be crowded between noon and 1 P.M. Owner ${o.first} ${o.last} plans to add an outdoor terrace in the spring.`,
  qs:[['What is mentioned about the lunch menu?','It changes daily',['It is expensive','It is vegetarian only','It never changes'],'« Its lunch menu changes every day ».'],
      ['What is a drawback of the café?','It can be very busy',['It is far from offices','The food is not fresh','It closes early'],'« although the café can be crowded » : although introduit le point négatif.'],
      ['What does the owner plan to do?','Expand the seating outside',['Open a second café','Raise prices','Hire a new chef'],'« add an outdoor terrace » = des places dehors.']]}; },
 ()=>{ const s=pick(['Monday','Tuesday']), p=person();
  return {title:'Programme',doc:`ANNUAL SALES CONFERENCE — ${pick(CITIES)}\n\n${s}\n8:30  Registration and breakfast (Lobby)\n9:30  Opening speech — ${p.first} ${p.last}, CEO\n11:00 Workshop: Closing deals online (Room A)\n12:30 Lunch (Garden Restaurant)\n2:00  Panel discussion: Trends in retail (Main Hall)\n4:00  Awards ceremony (Main Hall)\n\nNote: The workshop is limited to 40 participants. Register at the front desk.`,
  qs:[['Where will lunch be served?','In the Garden Restaurant',['In the Lobby','In Room A','In the Main Hall'],'« 12:30 Lunch (Garden Restaurant) ».'],
      ['What is indicated about the workshop?','The number of places is limited',['It is in the Main Hall','It takes place after lunch','It is led by the CEO'],'« limited to 40 participants ».'],
      ['What will happen at 4:00?','A ceremony',['A speech by the CEO','A meal','A registration'],'« Awards ceremony ».']]}; },
 ()=>{ const p=person(), d=num(5,28), mo=pick(MONTHS);
  return {title:'Note de service',doc:`MEMO\nTo: All employees\nFrom: ${p.first} ${p.last}, Human Resources\nRe: Travel expenses\n\nStarting ${mo} ${d}, all travel expenses must be submitted through the new online system within 14 days of returning from a trip. Paper forms will no longer be accepted. Receipts must be scanned and attached. Employees who need help with the system can attend a short training session next week.`,
  qs:[['Why was the memo written?','To announce a new procedure',['To announce a trip','To introduce a new employee','To cancel a training session'],'Nouveau système pour les frais : une nouvelle procédure.'],
      ['What is the deadline for submitting expenses?','Two weeks after a trip',['One month after a trip','Before the trip','At the end of the year'],'« within 14 days of returning » = deux semaines. Paraphrase.'],
      ['What will no longer be accepted?','Paper forms',['Scanned receipts','Online submissions','Training requests'],'« Paper forms will no longer be accepted ».'],
      ['What are employees who need help invited to do?','Attend a session',['Call the IT desk','Read a manual','Contact their manager'],'« can attend a short training session ».']]}; }
];
function genDocGroup(part,T){ const g=pick(T)(), gid=uid('g'+part);
  return g.qs.map(([q,correct,wrong,ex],i)=>{ const m=mix(correct,wrong); return {part,sec:'R',group:gid,gi:i+1,gn:g.qs.length,doc:g.doc,docTitle:g.title,q,...m,trap:/NOT/.test(q)?'Question NOT':/closest in meaning|mean when/.test(q)?'Vocabulaire en contexte':/Paraphrase|=/.test(ex)?'Paraphrase':i===0?'Idée générale':'Détail précis',sk:skOf(part,q,correct,ex),expl:ex}; }); }

/* ---------- Parties 3, 4, 6, 7 : banque écrite à la main (variables qui changent les réponses) ---------- */
/* documents d'un groupe : liste explicite (docs) ou texte coupé sur une ligne de tirets (anciens doubles) */
function docsOf(g){ if(g.docs) return g.docs; if(g.text&&/\n—{6,}\n/.test(g.text)) return g.text.split(/\n—{6,}\n/).map(t=>({label:'',text:t})); return null; }
const nDocs=g=>{ const d=docsOf(g); return d?d.length:1; };
function bankGroup(part,g){
  const v=bindVars(g.vars), gid=uid('g'+part)+'b';
  const lines=part===3?g.lines.map(([sp,t])=>[sp,subst(t,v)]):part===4?[['N',subst(g.text,v)]]:undefined;
  const D=part>=6?docsOf(g):null, docs=D?D.map(d=>({label:d.label||'',text:subst(d.text,v)})):undefined;
  const doc=part>=6?(docs?docs.map(d=>(d.label?d.label+'\n':'')+d.text).join('\n\n'):subst(g.text,v)):undefined;
  const title=part===7?String(g.title).split(' · ')[0]:part===6?String(g.title).split(' · ')[0]:part===4?g.kind:undefined;
  return g.q.map((x,i)=>{ const c=substChoices(x.c,g.vars||{},v), a=x.a||0, correct=c[a], wrong=c.filter((_,k)=>k!==a);
    const m=x.keep?keepOrder(correct,wrong):mix(correct,wrong), k=x.k?subst(x.k,v):'';
    const expl=(x.e?subst(x.e,v):'')+(k?` <i>Indice : « ${k} »</i>`:'');
    return {part,sec:part<=4?'L':'R',group:gid,gi:i+1,gn:g.q.length,lines,doc,docs,refer:g.refer,docTitle:title,graph:g.doc||undefined,blank:part===6?i+1:undefined,
      q:part===6?`Blank [${i+1}]`:subst(x.q,v),...m,trap:SK[x.s]?SK[x.s].trap:'Détail précis',sk:x.s,fr:g.fr?subst(g.fr,v):undefined,key:x.k?subst(x.k,v):'',expl};
  });
}
/* Sources d'un groupe : modèles générés + banque, choisies par rotation */
const TPL={3:()=>P3T,4:()=>P4T,6:()=>P6T,7:()=>P7T};
/* kind : 'single' (un document), 'double', 'triple', 'hard' (format examen difficile) */
function groupSources(part,want,kind){
  const B=BANK()['p'+part]||[];
  const tpl=(kind&&kind!=='single'?[]:TPL[part]()).map((fn,i)=>({key:'p'+part+'t'+i,make:()=>part===6?genP6With(fn):part===7?genDocGroup(7,[fn]):genGroup(part,fn)}));
  const [kd,sz]=String(kind||'').split(':'); /* 'hard:3' = document difficile à 3 questions exactement */
  const fit=g=>(!want||g.q.some(x=>x.s===want))&&(!kind||(kd==='single'?nDocs(g)===1:kd==='double'?nDocs(g)===2:kd==='triple'?nDocs(g)===3:!!g.hard&&nDocs(g)===1&&(!sz||g.q.length===+sz||(+sz===2&&g.q.length===3))));
  const bank=B.filter(fit).map(g=>({key:'p'+part+'b'+(g.id||g.title),make:()=>bankGroup(part,g)}));
  return want?bank.concat(tpl):tpl.concat(bank);
}
function genP6With(fn){ const g=fn(), gid=uid('g6');
  return g.qs.map(([opts,ans,ex],i)=>{ const m=mix(opts[ans],opts.filter((_,k)=>k!==ans)); const sk=skOf(6,'',opts[ans],ex); return {part:6,sec:'R',group:gid,gi:i+1,gn:4,doc:g.doc,docTitle:g.title,blank:i+1,q:`Blank [${i+1}]`,...m,trap:SK[sk].trap,sk,theme:null,expl:ex}; }); }
/* used : documents déjà pris dans ce test ou cette série (jamais deux fois le même) */
function genGroupFresh(part,want,kind,used){
  const free=l=>used?l.filter(x=>!used.has(x.key)):l;
  let src=free(groupSources(part,want,kind));
  if(!src.length&&/^hard:/.test(kind||'')) src=free(groupSources(part,want,'hard'));
  if(!src.length&&/^hard/.test(kind||'')) src=free(groupSources(part,want,'single'));
  if(!src.length) src=free(groupSources(part,want));
  if(!src.length){ src=groupSources(part,want,kind); if(!src.length) src=groupSources(part,want); }
  for(let t=0;t<12;t++){ const s=fresh(src,x=>x.key), g=s.make(); g.key=s.key; if(!want||g.some(q=>q.sk===want)) return g; }
  const s=fresh(src,x=>x.key), g=s.make(); g.key=s.key; return g;
}

/* ---------- Partie 1 : vraies photos (Wikimedia Commons) ---------- */
function trapP1(st,s){ if(/\b(is|are) being\b/.test(st)) return 'Passif : état ou action'; if(s==='p1-objets'&&/\b(man|woman|men|women|people|worker|workers|someone|customers|passengers|he|she|they|a person|chef|waiter)\b/i.test(st)) return 'Personne absente'; return 'Bon mot, mauvaise action'; }
function genP1(want){
  const B=BANK(), list=B.p1.filter(x=>!want||x.s===want);
  if(!list.length){ const x=pick(P1BANK); return Object.assign({part:1,sec:'L',sk:'p1-personnes'},x); }
  const it=fresh(list,x=>'p1:'+x.id), ok=pick(it.ok), ko=pickN(it.ko,3), m=mix(ok,ko,ko.map(k=>trapP1(k,it.s)));
  return {part:1,sec:'L',img:'img/p1/'+it.id+'.jpg',credit:B.credits[it.id]||null,alt:it.fr,...m,trap:SK[it.s].trap,sk:it.s,
    fr:it.fr,expl:`Sur la photo : ${it.fr} La seule phrase exacte : « ${ok} ».`};
}

/* ---------- PART 5 (via le moteur de la boucle) ---------- */
const P5FALL=[['All employees must ------- their badges at all times.',['wear','wears','wearing','to wear'],'modaux','Après un modal : base verbale.'],['The new software is ------- easier to use.',['much','very','more','most'],'comparatif','Renforcer un comparatif : much.'],['Applications must be submitted ------- March 15.',['by','until','within','since'],'prepositions','Date limite : by.']];
function genP5(theme){
  if(typeof window.OVALE_P5==='function'){ const x=window.OVALE_P5(theme); return {part:5,sec:'R',q:x.q.replace('___','-------'),opts:x.choices,ans:x.answer,theme:x.theme,sk:'p5:'+x.theme,trap:'Grammaire : '+(window.OVALE_THEME_LABEL&&window.OVALE_THEME_LABEL[x.theme]||x.theme),expl:x.expl.fr}; }
  const f=pick(P5FALL), m=mix(f[1][0],f[1].slice(1)); return {part:5,sec:'R',q:f[0],...m,theme:f[2],sk:'p5:'+f[2],trap:'Grammaire',expl:f[3]};
}

/* ---------- Assemblage d’un test ---------- */
/* tailles des documents simples de la partie 7 (test complet : 2,2,2,2,3,3,3,4,4,4) */
function p7sizes(n){ if(n===29) return [2,2,2,2,3,3,3,4,4,4];
  const out=[], cyc=[3,2,4,2,3,4]; let r=n, k=0;
  while(r>=2){ let s=Math.min(cyc[k++%cyc.length],r); if(r-s===1) s=s>2?s-1:s+1; out.push(s); r-=s; }
  return out.sort((a,b)=>a-b); }
function build(spec){
  const out=[], used=new Set();
  const add=(arr)=>{ if(arr.key) used.add(arr.key); arr.forEach(q=>{ q.id=q.id||uid('q'); out.push(q); }); };
  if(spec[1]) for(let i=0;i<spec[1];i++) add([genP1()]);
  if(spec[2]) for(let i=0;i<spec[2];i++) add([genP2()]);
  /* groupes : on prend des documents entiers, le dernier peut être raccourci pour tomber juste */
  /* on cherche un document qui tient dans les questions restantes ; on ne coupe qu'en dernier recours */
  const groups=(part,n,kind)=>{ let c=0; while(c<n){ let g, t=0; do{ g=genGroupFresh(part,null,typeof kind==='function'?kind():kind,used); }while((g.length>n-c||n-c-g.length===1)&&++t<12);
    if(g.length>n-c&&n-c<2) break; /* plutôt qu'un document amputé à une seule question */
    let take=Math.min(g.length,n-c); /* ne jamais laisser 1 seule question à la fin */
    if(n-c-take===1){ if(take>2) take--; else if(g.length>take) take++; }
    const key=g.key; g=g.slice(0,take); g.key=key; g.forEach(q=>q.gn=g.length); add(g); c+=g.length; } };
  /* partie 6 : textes au format examen en priorité */
  const hardFirst=()=>Math.random()<.75?'hard':null;
  if(spec[3]) groups(3,spec[3]);
  if(spec[4]) groups(4,spec[4]);
  if(spec[5]) for(let i=0;i<spec[5];i++) add([genP5()]);
  if(spec[6]) groups(6,spec[6],hardFirst);
  /* partie 7 comme au TOEIC : documents simples d'abord, puis doubles et triples (5 questions chacun).
     Test complet : 29 questions sur documents simples, 2 doubles, 3 triples. */
  if(spec[7]){ const n=spec[7], sets=Math.round(n*25/54/5), single=n-sets*5;
    /* documents simples comme au livret : 4 × 2, 3 × 3, 3 × 4 questions (29), du plus court au plus long */
    if(single>0){ let c=0;
      for(const z of p7sizes(single)){ if(single-c<2) break; const k=Math.min(z,single-c); let g=genGroupFresh(7,null,'hard:'+k,used);
        if(g.length>k){ const key=g.key; g=g.slice(0,k); g.key=key; } if(single-c-g.length===1) continue;
        g.forEach(q=>q.gn=g.length); add(g); c+=g.length; }
      if(single-c>=2) groups(7,single-c,()=>'hard'); }
    const kinds=sets>=5?['double','double','triple','triple','triple']:[...Array(sets)].map((_,i)=>i%2?'double':'triple');
    kinds.sort((x,y)=>x===y?0:x==='double'?-1:1).forEach(k=>{ const g=genGroupFresh(7,null,k,used); g.forEach(q=>q.gn=g.length); add(g); }); }
  return out;
}
/* Entraînement ciblé : n questions (au moins) qui travaillent une compétence */
function bySkill(sk,n){
  const out=[], part=skPart(sk), used=new Set(), add=arr=>{ if(arr.key) used.add(arr.key); arr.forEach(q=>{ q.id=q.id||uid('q'); out.push(q); }); };
  let guard=0;
  while(out.length<n&&guard++<60){
    if(part===1) add([genP1(sk)]);
    else if(part===2) add([genP2(sk)]);
    else if(part===5) add([genP5(sk.slice(3))]);
    else if(part) add(genGroupFresh(part,sk,undefined,used));
    else break;
  }
  return out;
}
/* Arène 1v1 : n manches ; une manche = une question (P1, P2, P5) ou un document/audio entier avec ses questions.
   part = 1…7 ou 'mix' (les parties tournent). Partie 7 : documents simples de 2 à 4 questions (les doubles/triples sont trop longs pour un duel). */
function duelRounds(part,n){
  const used=new Set(), R=[], P=part==='mix'?0:+part, order=[5,2,7,1,6,3,5,4,7,2];
  for(let i=0;i<n;i++){ const p=P||order[i%order.length]; let g;
    if(p===1) g=[genP1()]; else if(p===2) g=[genP2()]; else if(p===5) g=[genP5()];
    else if(p===7){ g=genGroupFresh(7,null,'hard:'+[2,3,2,4,3][i%5],used); if(g.length>4){ const key=g.key; g=g.slice(0,4); g.key=key; } }
    else g=genGroupFresh(p,null,p===6&&Math.random()<.75?'hard':undefined,used);
    if(g.key) used.add(g.key);
    g.forEach(q=>{ q.id=q.id||uid('q'); q.gn=g.length; });
    R.push(JSON.parse(JSON.stringify(g))); }
  return R;
}
const B0=BANK();
window.GEN={build,bySkill,duelRounds,SK,skLabel,skPart,SC,genP2,count:{p1:B0.p1.length||P1BANK.length,p2:P2.length*6+CHOICE2.length+B0.p2.length,p3:P3T.length+B0.p3.length,p4:P4T.length+B0.p4.length,p6:P6T.length+B0.p6.length,p7:P7T.length+B0.p7.length}};
})();
