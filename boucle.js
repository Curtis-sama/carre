(() => {
"use strict";
const $ = s => document.querySelector(s);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k, d) { try { const v = localStorage.getItem("toeic." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("toeic." + k, JSON.stringify(v)); } catch {} }
};

/* ---------- Données pour les générateurs ---------- */
// [base, 3e pers., prétérit, participe, -ing, complément]
const V = [
  ["work","works","worked","worked","working","for the same firm"],
  ["manage","manages","managed","managed","managing","the Lyon branch"],
  ["sell","sells","sold","sold","selling","more than 2,000 units"],
  ["lead","leads","led","led","leading","the sales team"],
  ["write","writes","wrote","written","writing","three reports"],
  ["build","builds","built","built","building","a new warehouse"],
  ["hire","hires","hired","hired","hiring","five new engineers"],
  ["complete","completes","completed","completed","completing","the safety training"],
  ["send","sends","sent","sent","sending","the invoices"],
  ["meet","meets","met","met","meeting","the new suppliers"],
  ["open","opens","opened","opened","opening","two new stores"],
  ["sign","signs","signed","signed","signing","the contract"],
  ["review","reviews","reviewed","reviewed","reviewing","the budget"],
  ["launch","launches","launched","launched","launching","the new product line"],
  ["receive","receives","received","received","receiving","the shipment"],
  ["teach","teaches","taught","taught","teaching","the new interns"],
  ["choose","chooses","chose","chosen","choosing","a new logo"],
  ["buy","buys","bought","bought","buying","new laptops"],
  ["make","makes","made","made","making","several changes"],
  ["take","takes","took","taken","taking","the decision"],
  ["give","gives","gave","given","giving","a presentation"],
  ["find","finds","found","found","finding","a solution"]
];
// [sujet, accord] — "s" = 3e personne du singulier
const S = [["Ms. Tanaka","s"],["Mr. Dubois","s"],["our company","s"],["the team","s"],["the director","s"],["we","p"],["they","p"],["the managers","p"],["I","p"]];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const have = a => a === "s" ? "has" : "have";
const be = (a, s) => a === "s" ? "is" : (s === "I" ? "am" : "are");
const pres = (v, a) => a === "s" ? v[1] : v[0];
const sincePts = ["2019","last spring","January","the merger","the beginning of the year","2021","last summer"];
const durations = ["six years","three months","a long time","two weeks","over a decade","ten days"];
const agoN = [["two","years"],["three","months"],["ten","days"],["a few","weeks"],["five","years"]];
const pastEv = ["the CEO arrived","the auditors came","the meeting started","the client called back","the storm hit","the doors opened"];
const futEv = ["the client arrives tomorrow","the inspectors come next week","the conference begins","you read this email","the new manager starts"];
const futPts = ["By next March","By the end of the year","By 2030","By Friday","By the time the audit starts"];


const BANK = [
  ["vocab","Please ___ the attached form and return it by Friday.",["complete","finish","end","close"],0,"On « complete a form » (remplir un formulaire). Finish/end ne s'emploient pas avec un formulaire."],
  ["vocab","The company will ___ its profits in new equipment.",["invest","spend","pay","buy"],0,"On <b>invest</b> money <b>in</b> something. La préposition <mark>in</mark> appelle invest."],
  ["vocab","Could you ___ me your pen for a moment?",["lend","borrow","rent","give back"],0,"<b>lend</b> = prêter (donner à quelqu'un). <b>borrow</b> = emprunter (prendre). « Lend me » = prête-moi."],
  ["vocab","Prices have ___ sharply since January.",["risen","raised","arisen","rose"],0,"<b>rise / rose / risen</b> = monter (tout seul, sans complément). <b>raise</b> = augmenter quelque chose (raise prices). Après have : participe <i>risen</i>."],
  ["vocab","The manager ___ the prices last month.",["raised","rose","risen","arose"],0,"Il y a un complément (the prices) → <b>raise</b> (augmenter quelque chose). Prétérit : raised."],
  ["vocab","The new law will ___ small businesses.",["affect","effect","effective","affection"],0,"<b>affect</b> = verbe (avoir un effet sur). <b>effect</b> = nom (un effet). Après will → verbe."],
  ["vocab","We finally reached an agreement ___ two weeks of talks.",["after","since","during","for"],0,"<b>after</b> + durée/événement terminé = après. « After two weeks of talks »."],
  ["vocab","The report is due ___ Friday at the latest.",["by","until","since","from"],0,"<b>by</b> = au plus tard (date limite). <b>until</b> = jusqu'à (une action qui dure). « at the latest » confirme by."],
  ["vocab","The office will be closed ___ Monday.",["until","by","since","at"],0,"<b>until</b> = jusqu'à : l'état « fermé » dure jusqu'à lundi. By = au plus tard."],
  ["vocab","She ___ works late, about once a month.",["occasionally","eventually","actually","currently"],0,"<b>occasionally</b> = de temps en temps. Faux amis : <b>eventually</b> = finalement, <b>actually</b> = en fait, <b>currently</b> = actuellement."],
  ["vocab","After months of negotiation, they ___ signed the deal.",["eventually","possibly","actually","lately"],0,"<b>eventually</b> = finalement (faux ami : pas « éventuellement »)."],
  ["vocab","Applicants must have at least three years of relevant ___.",["experience","experiment","expertise in","experienced"],0,"<b>experience</b> = expérience professionnelle. <b>experiment</b> = expérience scientifique."],
  ["vocab","All employees must ___ the safety rules.",["comply with","comply","agree","obey to"],0,"<b>comply with</b> = se conformer à. On dit « obey the rules » sans to."],
  ["vocab","The meeting has been ___ until next Tuesday.",["postponed","cancelled","delayed of","advanced"],0,"<b>postpone</b> = reporter à plus tard. « until next Tuesday » indique un report."],
  ["vocab","Please do not hesitate to ___ us if you have any questions.",["contact","contact to","contact with","talk us"],0,"<b>contact</b> + complément direct, sans préposition. Phrase typique des e-mails du TOEIC."],
  ["relatifs","The candidate ___ we interviewed yesterday has accepted the offer.",["whom","which","whose","what"],0,"Personne + complément du verbe (we interviewed <i>him</i>) → <b>whom</b> (ou who, that). Which = choses. Whose = possession."],
  ["relatifs","The supplier ___ prices are the lowest will win the contract.",["whose","who","which","whom"],0,"<b>whose</b> + nom = dont le/la (possession) : le fournisseur <i>dont</i> les prix…"],
  ["relatifs","This is the software ___ helped us cut costs.",["that","who","whose","what"],0,"Chose sujet du verbe helped → <b>that</b> ou which. Who = personnes."],
  ["relatifs","___ you need is a reliable assistant.",["What","Which","That","Whose"],0,"<b>What</b> = ce que / ce dont, en début de phrase sans antécédent."],
  ["quantite","There are very ___ errors in your report.",["few","little","much","less"],0,"<b>few</b> + pluriel dénombrable (errors). <b>little</b> + indénombrable (time, money)."],
  ["quantite","We have very ___ time before the deadline.",["little","few","many","several"],0,"<b>time</b> est indénombrable → <b>little</b>. Few/many/several + pluriel."],
  ["quantite","___ employee receives a badge on the first day.",["Each","All","Both","Several"],0,"<b>each / every</b> + nom <b>singulier</b> (employee). All/both/several + pluriel."],
  ["quantite","How ___ money do we have left in the budget?",["much","many","few","a lot"],0,"money est indénombrable → <b>how much</b>. How many + pluriel."],
  ["quantite","___ of the two candidates was qualified.",["Neither","None","Nobody","No"],0,"<b>neither of the two</b> = aucun des deux. None of = aucun (plus de deux)."],
  ["comparatif","This printer is ___ than the old one.",["faster","more fast","fastest","the faster"],0,"Adjectif court (fast) : <b>-er + than</b>. Adjectif long : more + adj + than."],
  ["comparatif","It is the ___ efficient system we have ever used.",["most","more","much","very"],0,"<b>the most</b> + adjectif long = superlatif. « ever used » confirme le superlatif."],
  ["comparatif","The new model is ___ expensive as the previous one.",["as","more","so","than"],0,"Comparaison d'égalité : <b>as</b> + adjectif + <b>as</b>."],
  ["comparatif","Sales were ___ better this year than last year.",["much","very","more","most"],0,"Pour renforcer un comparatif : <b>much / far</b> better. « very better » est faux."],
  ["modaux","Visitors ___ wear a badge at all times.",["must","can","might","would"],0,"Obligation (règlement) → <b>must</b>. « at all times » = tout le temps."],
  ["modaux","You ___ bring your laptop; we will provide one.",["don't have to","mustn't","can't","shouldn't to"],0,"<b>don't have to</b> = pas obligé. <b>mustn't</b> = interdit. Ici on fournit un ordinateur, donc pas nécessaire."],
  ["modaux","The package ___ arrive tomorrow, but it is not certain.",["might","must","has to","will surely"],0,"Possibilité incertaine → <b>might / may / could</b>."],
  ["modaux","You ___ have called before coming; the office was closed.",["should","must","can","would"],0,"Reproche sur le passé : <b>should have</b> + participe (tu aurais dû)."],
  ["temps","She ___ for the company since she graduated.",["has worked","works","worked","is working"],0,"<mark>since</mark> → present perfect : has worked."],
  ["temps","I ___ to the new manager yesterday.",["spoke","have spoken","speak","had spoke"],0,"<mark>yesterday</mark> → prétérit : spoke (speak / spoke / spoken)."],
  ["temps","Look! The technicians ___ the server right now.",["are repairing","repair","repaired","have repaired"],0,"<mark>right now</mark> / Look! → présent continu : are repairing."],
  ["temps","The train ___ at 8:15 every morning.",["leaves","is leaving","left","will have left"],0,"Horaire régulier (<mark>every morning</mark>) → présent simple : leaves."],
  ["temps","While she ___ the report, the power went out.",["was writing","wrote","writes","has written"],0,"<mark>While</mark> + action en cours interrompue dans le passé → prétérit continu : was writing."],
  ["temps","Have you finished the presentation ___?",["yet","already","since","ago"],0,"<b>yet</b> en fin de question ou de négation (déjà ? / pas encore). <b>already</b> dans une affirmation."],
  ["temps","We have ___ sent the invoice, so you should receive it soon.",["already","yet","ever","since"],0,"<b>already</b> = déjà, dans une phrase affirmative, entre have et le participe."],
  ["temps","He ___ in Paris before he moved to London.",["had lived","has lived","lives","will live"],0,"Antériorité dans le passé (<mark>before he moved</mark>) → past perfect : had lived."],
  ["temps","Don't worry, I ___ you with the boxes.",["will help","help","helped","am helped"],0,"Décision prise sur le moment, offre d'aide → <b>will</b> + base."],
  ["temps","Look at those dark clouds. It ___ rain.",["is going to","will have","was going","goes to"],0,"Prévision basée sur un indice visible → <b>be going to</b>."],
  ["gerondif","I look forward to ___ from you soon.",["hearing","hear","heard","be hearing"],0,"<mark>look forward to</mark> + <b>-ing</b> (to est une préposition). Formule classique des lettres."],
  ["gerondif","He is used to ___ long hours.",["working","work","worked","have worked"],0,"<mark>be used to</mark> + -ing = avoir l'habitude de. <b>used to + base</b> = « avant, je faisais » (I used to smoke)."],
  ["gerondif","We stopped ___ coffee to save money.",["buying","to buy","buy","bought"],0,"<b>stop + -ing</b> = arrêter de faire. <b>stop + to</b> = s'arrêter pour faire (stop to buy coffee)."],
  ["gerondif","Don't forget ___ the door when you leave.",["to lock","locking","lock","locked"],0,"<b>forget to</b> = oublier de faire (action future). Forget + -ing = oublier avoir fait."],
  ["gerondif","The manager made us ___ the report again.",["rewrite","to rewrite","rewriting","rewritten"],0,"<b>make / let + quelqu'un + base verbale</b> (sans to)."],
  ["passif","The new bridge ___ next year.",["will be built","will build","is building","builds"],0,"Le pont ne construit pas, il est construit → passif futur : will be + participe."],
  ["passif","The results ___ at the moment.",["are being analyzed","are analyzing","analyze","have analyzed"],0,"Passif + en ce moment → be <b>being</b> + participe."],
  ["passif","Thousands of cars ___ in this factory every year.",["are produced","produce","are producing","have produce"],0,"Sujet qui subit (cars), habitude (every year) → passif présent : are produced."],
  ["prepositions","She is responsible ___ customer service.",["for","of","to","about"],0,"<b>responsible for</b>. À connaître : interested in, good at, afraid of, depend on, aware of."],
  ["prepositions","The decision depends ___ the budget.",["on","of","from","about"],0,"<b>depend on</b> (et rely on, focus on, insist on)."],
  ["prepositions","Our office is located ___ the third floor.",["on","in","at","to"],0,"<b>on</b> the floor (étage). <b>in</b> a building / a city. <b>at</b> an address."],
  ["prepositions","The package was delivered ___ the reception desk.",["to","at","in","on"],0,"<b>deliver to</b> (destination). « at the reception » marche avec be/leave, pas avec deliver ici."],
  ["prepositions","Prices vary ___ 10 and 50 euros.",["between","among","from","in"],0,"<b>between X and Y</b>. Among = parmi (plus de deux, sans « and »)."],
  ["connecteurs","The product is cheap. ___, it is very reliable.",["Moreover","However","Although","Despite"],0,"On ajoute un argument positif → <b>Moreover / Furthermore / In addition</b>. However = pourtant (opposition)."],
  ["connecteurs","The flight was cancelled ___ the storm.",["because of","because","although","despite"],0,"<b>because of</b> + nom (the storm). <b>because</b> + sujet + verbe."],
  ["connecteurs","Please arrive early ___ you can find a seat.",["so that","so as","in order","because of"],0,"<b>so that</b> + sujet + verbe = afin que. <b>in order to</b> + verbe."],
  ["connecteurs","___ the manager nor the assistant was informed.",["Neither","Either","Both","Not"],0,"<b>neither … nor</b> = ni … ni. <b>either … or</b> = soit … soit."],
  ["connecteurs","Send the file today ___ the client will cancel the order.",["otherwise","unless","whereas","instead"],0,"<b>otherwise</b> = sinon. Unless = à moins que (+ sujet + verbe, en début de condition)."],
  ["conditionnel","We will not ship the order ___ we receive payment.",["unless","if","whether","otherwise"],0,"<b>unless</b> = sauf si / à moins que (= if … not). Pas de will après unless."],
  ["formes","The ___ of the new manager was announced this morning.",["appointment","appoint","appointed","appointing"],0,"Après <mark>the</mark>, avant <mark>of</mark> → nom en -ment : appointment."],
  ["formes","Please read the instructions ___ before you start.",["carefully","careful","care","caring"],0,"Le mot complète le verbe read → adverbe : carefully."],
  ["formes","Our sales team is highly ___.",["motivated","motivation","motivate","motivating"],0,"Après be + adverbe (highly) → adjectif. Une personne est <b>motivated</b> (elle ressent). Motivating = qui motive."],
  ["formes","The movie was very ___; I almost fell asleep.",["boring","bored","bore","boredom"],0,"Une chose qui ennuie → <b>-ing</b> (boring). Une personne qui s'ennuie → <b>-ed</b> (bored)."],
  ["formes","Ms. Lee will ___ the team during the director's absence.",["supervise","supervisor","supervision","supervisory"],0,"Après <mark>will</mark> → verbe à la base : supervise."],
  ["articles","She is ___ engineer at a large firm.",["an","a","the","—"],0,"<b>an</b> devant un son voyelle (an engineer, an hour). <b>a</b> devant un son consonne (a university, a European)."],
  ["articles","He plays ___ piano very well.",["the","a","an","—"],0,"Instruments de musique : <b>the</b> (play the piano). Sports : sans article (play tennis)."]
];


const BANK_EN = [
"We « complete » (fill in) a form. Finish/end are not used with a form.",
"You « invest » money « in » something. The preposition « in » points to invest.",
"« lend » = give for a while. « borrow » = take for a while. « Lend me » = give me.",
"« rise / rose / risen » = go up (no object). After « have »: past participle « risen ».",
"There is an object (the prices) → « raise » (increase something). Past: raised.",
"« affect » is the verb, « effect » is the noun. After « will » → a verb.",
"« after » + a finished period or event.",
"« by » = no later than (deadline). « at the latest » confirms it.",
"« until » = up to that moment: the office stays closed until Monday.",
"« occasionally » = from time to time. Careful: eventually = in the end, actually = in fact, currently = now.",
"« eventually » = in the end, after a long time.",
"« experience » = work experience. « experiment » = a scientific test.",
"« comply with » = follow (rules). We say « obey the rules », without « to ».",
"« postpone » = move to a later date. « until next Tuesday » shows a delay.",
"« contact » takes a direct object, with no preposition.",
"A person who is the object of « interviewed » → whom (or who/that).",
"« whose » + noun = possession: the supplier's prices.",
"A thing that is the subject of « helped » → that / which.",
"« What » = the thing that, at the start of a sentence.",
"« few » + plural countable noun (errors). « little » + uncountable.",
"« time » is uncountable → little.",
"« each / every » + singular noun (employee).",
"« money » is uncountable → how much.",
"« neither of the two » = not one and not the other.",
"Short adjective (fast) → -er + than.",
"« the most » + long adjective = superlative. « ever used » confirms it.",
"Equality: as + adjective + as.",
"To stress a comparative: much / far better (never « very better »).",
"Obligation from a rule → must.",
"« don't have to » = not necessary. « mustn't » = not allowed.",
"Uncertain possibility → might / may / could.",
"Criticism about the past → should have + past participle.",
"« since » → present perfect: has worked.",
"« yesterday » → past simple: spoke.",
"« right now » / « Look! » → present continuous: are repairing.",
"Regular timetable (every morning) → present simple: leaves.",
"« While » + interrupted action in the past → past continuous.",
"« yet » goes at the end of questions and negatives.",
"« already » in positive sentences, between have and the participle.",
"Earlier past action (before he moved) → past perfect: had lived.",
"Offer or decision made on the spot → will + base.",
"Prediction based on present evidence → be going to.",
"« look forward to » + -ing (to is a preposition).",
"« be used to » + -ing = be accustomed to. « used to » + base = past habit.",
"« stop + -ing » = quit. « stop + to » = stop in order to.",
"« forget to » = not remember to do something in the future.",
"make / let + person + base verb (no « to »).",
"The bridge is built by someone → future passive: will be built.",
"Passive + in progress now → are being + past participle.",
"Things that undergo the action + habit → present passive: are produced.",
"« responsible for ». Also: interested in, depend on, aware of.",
"« depend on » (also rely on, focus on, insist on).",
"« on » a floor. « in » a building or city. « at » an address.",
"« deliver to » a destination.",
"« between X and Y ». « among » = in a group (no « and »).",
"Adding a positive point → Moreover / Furthermore. However = contrast.",
"« because of » + noun. « because » + subject + verb.",
"« so that » + subject + verb = in order that.",
"« neither … nor » = not … and not.",
"« otherwise » = if not, or else.",
"« unless » = if … not. No « will » after unless.",
"After « the » and before « of » → noun ending in -ment: appointment.",
"The word describes how you read → adverb: carefully.",
"After « be » + adverb → adjective. People feel « motivated ».",
"Something that causes boredom → -ing (boring). A person feels bored.",
"After « will » → base verb: supervise.",
"« an » before a vowel sound (an engineer, an hour).",
"Musical instruments take « the » (play the piano)."
];

/* ===================== CONTENU ===================== */

/* Glossaire anglais → français (sert aux mots entre parenthèses du niveau 2, à la liste du niveau 1 et au mode Vocabulaire) */
const GLOSS_RAW = `look forward to=avoir hâte de|comply with=se conformer à|in charge of=responsable de|due to=en raison de|according to=selon|in order to=afin de|as soon as=dès que|by the time=au moment où|in spite of=malgré|free of charge=gratuitement|out of stock=en rupture de stock|at the latest=au plus tard|on behalf of=au nom de|take place=avoir lieu|carry out=réaliser, effectuer|set up=mettre en place|deal with=traiter, gérer|fill out=remplir (un formulaire)|turn down=refuser|call off=annuler|put off=reporter|cover letter=lettre de motivation|business trip=voyage d'affaires|customer service=service client|human resources=ressources humaines|board of directors=conseil d'administration|
shipment=livraison, envoi|shipping=expédition|delivery=livraison|invoice=facture|receipt=reçu, ticket|order=commande|supplier=fournisseur|vendor=vendeur, fournisseur|customer=client|client=client|purchase=achat|refund=remboursement|discount=réduction|fee=frais|budget=budget|expense=dépense|expenses=frais|revenue=chiffre d'affaires|profit=bénéfice|profits=bénéfices|sales=ventes|growth=croissance|increase=augmenter, hausse|decrease=diminuer, baisse|rise=monter, hausse|raise=augmenter (qqch)|decline=déclin, refuser|merger=fusion|branch=succursale, agence|headquarters=siège social|warehouse=entrepôt|factory=usine|plant=usine|equipment=matériel|inventory=stock, inventaire|stock=stock|item=article|items=articles|product=produit|goods=marchandises|price=prix|quote=devis|estimate=estimation, devis|contract=contrat|agreement=accord|deal=affaire, accord|deadline=date limite|schedule=planning, programmer|appointment=rendez-vous, nomination|meeting=réunion|conference=conférence|agenda=ordre du jour|minutes=compte rendu|report=rapport|survey=enquête, sondage|feedback=retour, avis|proposal=proposition|request=demande|requirement=exigence|policy=règlement, politique|procedure=procédure|staff=personnel|employee=salarié|employees=salariés|employer=employeur|manager=responsable|director=directeur|CEO=PDG|colleague=collègue|applicant=candidat|applicants=candidats|candidate=candidat|position=poste|vacancy=poste vacant|résumé=CV|interview=entretien|hire=embaucher|recruit=recruter|promotion=promotion|salary=salaire|wage=salaire|benefits=avantages sociaux|training=formation|skills=compétences|experience=expérience|qualified=qualifié|responsibilities=responsabilités|duties=tâches|retire=prendre sa retraite|resign=démissionner|launch=lancer, lancement|campaign=campagne|advertisement=publicité|brochure=brochure|market=marché|competitor=concurrent|competitive=compétitif|reliable=fiable|efficient=efficace|available=disponible|unavailable=indisponible|currently=actuellement|recently=récemment|previously=auparavant|temporarily=temporairement|immediately=immédiatement|approximately=environ|unfortunately=malheureusement|however=cependant|therefore=donc|moreover=de plus|although=bien que|despite=malgré|unless=à moins que|whereas=tandis que|eventually=finalement|actually=en fait|regarding=concernant|attach=joindre|attached=ci-joint|enclosed=ci-joint|forward=transférer|reply=répondre|confirm=confirmer|cancel=annuler|postpone=reporter|delay=retard, retarder|delayed=retardé|apologize=s'excuser|inconvenience=désagrément|convenient=pratique|appreciate=apprécier, être reconnaissant|assist=aider|assistance=aide|inquiry=demande de renseignements|complaint=réclamation|issue=problème, numéro|repair=réparer, réparation|maintenance=entretien, maintenance|renovation=rénovation|facility=installation, locaux|facilities=installations|premises=locaux|floor=étage|reception=accueil|lobby=hall d'entrée|parking lot=parking|commute=trajet domicile-travail|located=situé|relocate=déménager, muter|expand=s'agrandir|investment=investissement|invest=investir|commitment=engagement|construction=construction|local=local|region=région|announce=annoncer|announcement=annonce|notice=avis, préavis|reminder=rappel|remind=rappeler|update=mettre à jour, mise à jour|upgrade=améliorer, mise à niveau|install=installer|software=logiciel|device=appareil|account=compte|password=mot de passe|online=en ligne|website=site web|advisor=conseiller|professional=professionnel|patron=usager, client|patrons=usagers|resume=reprendre|closure=fermeture|late fee=pénalité de retard|due=dû, à rendre|regular=habituel|hours=horaires|assemble=monter, assembler|technician=technicien|remaining=restant|ergonomic=ergonomique|sign=signer|signed=signé|reduced=réduit|valid=valable|membership=adhésion|member=membre|join=rejoindre, adhérer|submit=soumettre, envoyer|submitted=soumis|scan=scanner|accept=accepter|accepted=accepté|session=séance|crowded=bondé|reasonable=raisonnable|ingredients=ingrédients|nearby=à proximité|terrace=terrasse|owner=propriétaire|favorite=préféré|receptionist=réceptionniste|fluent=courant (langue)|greet=accueillir|reservation=réservation|interested=intéressé|ideal=idéal|preferred=préféré, souhaité|advisors=conseillers|specially=spécialement|entirely=entièrement|busy=occupé|factory=usine|visit=visiter|review=examiner, avis|presentation=présentation|afraid=désolé (I'm afraid)|then=alors, d'ici là|production=production|create=créer|jobs=emplois|hire=embaucher|mostly=surtout|workers=ouvriers|plans=prévoit`;
const GLOSS = (() => {
  const m = new Map();
  GLOSS_RAW.replace(/\n/g, "").split("|").forEach(p => { const i = p.indexOf("="); if (i > 0) { const k = p.slice(0, i).trim(); if (k && !m.has(k.toLowerCase())) m.set(k.toLowerCase(), p.slice(i + 1).trim()); } });
  return m;
})();
// Mots trop simples pour être annotés au niveau 2
window.OVALE_GLOSS = GLOSS;
const SIMPLE = new Set(["client","budget","local","region","product","price","conference","report","online","website","professional","ideal","interested","reservation","presentation","visit","production","construction","create","favorite","terrace","ingredients","regular","session","scan","install","accept","confirm","cancel","campaign","brochure","market","promotion","experience","candidate","position","contract","procedure","director","manager","jobs","hours","then","plans","sign","order","stock"]);

/* ---------- Questions de cours (règles) ---------- */
// [thème, {fr:[question, choix...], en:[question, choix...]}, index bonne réponse, explication fr, explication en]
const RULES = [
 ["temps", ["Après « since », quel temps utilise-t-on le plus souvent ?","Present perfect","Prétérit","Présent simple","Futur"], ["After « since », which tense is usually used?","Present perfect","Past simple","Present simple","Future"], 0, "since + point de départ → present perfect (have/has + participe) : I have worked here since 2020.", "since + starting point → present perfect: I have worked here since 2020."],
 ["temps", ["Avec « ago », quel temps faut-il ?","Prétérit","Present perfect","Past perfect","Présent continu"], ["Which tense goes with « ago »?","Past simple","Present perfect","Past perfect","Present continuous"], 0, "ago = moment terminé dans le passé → prétérit : She left two years ago.", "ago = finished time in the past → past simple: She left two years ago."],
 ["temps", ["« By the time » + verbe au prétérit : quel temps dans l'autre partie ?","Past perfect (had + participe)","Future perfect","Présent simple","Present perfect"], ["« By the time » + past simple: which tense in the main clause?","Past perfect (had + past participle)","Future perfect","Present simple","Present perfect"], 0, "By the time he arrived, the meeting had started : l'action était déjà finie.", "By the time he arrived, the meeting had started: the action was already finished."],
 ["temps", ["« By next year » ou « by the time » + présent : quel temps ?","Future perfect (will have + participe)","Past perfect","Prétérit","Présent continu"], ["« By next year » or « by the time » + present: which tense?","Future perfect (will have + past participle)","Past perfect","Past simple","Present continuous"], 0, "By next year, we will have opened ten stores : ce sera déjà fait à cette date.", "By next year, we will have opened ten stores: it will be done by then."],
 ["temps", ["Après « as soon as », « when », « before » pour parler du futur, on met :","Le présent","will + base","would + base","Le futur continu"], ["After « as soon as », « when », « before » about the future, use:","The present tense","will + base","would + base","Future continuous"], 0, "Call me as soon as you arrive (jamais « will arrive »).", "Call me as soon as you arrive (never « will arrive »)."],
 ["temps", ["« for » s'utilise avec :","Une durée","Un point de départ","Une date précise passée","Une heure"], ["« for » is used with:","A duration","A starting point","A specific past date","A time of day"], 0, "for + durée (for six years), since + point de départ (since 2019).", "for + duration (for six years), since + starting point (since 2019)."],
 ["temps", ["Quel mot va avec le présent continu ?","currently","yesterday","ago","since"], ["Which word goes with the present continuous?","currently","yesterday","ago","since"], 0, "currently, now, at the moment → be + -ing : We are currently hiring.", "currently, now, at the moment → be + -ing: We are currently hiring."],
 ["temps", ["Où se place « yet » ?","En fin de question ou de négation","Entre have et le participe dans une affirmation","En début de phrase","Après since"], ["Where does « yet » go?","At the end of a question or negative sentence","Between have and the participle in a positive sentence","At the start of the sentence","After since"], 0, "Have you finished yet? / I haven't finished yet. Dans une affirmation : already.", "Have you finished yet? / I haven't finished yet. In a positive sentence: already."],
 ["temps", ["« While » + action en cours dans le passé demande :","Le prétérit continu (was/were + -ing)","Le present perfect","Le futur","Le past perfect"], ["« While » + an action in progress in the past needs:","Past continuous (was/were + -ing)","Present perfect","Future","Past perfect"], 0, "While I was driving, she called.", "While I was driving, she called."],
 ["temps", ["Quelle forme pour une décision prise sur le moment ?","will + base","be going to","présent simple","present perfect"], ["Which form for a decision made at the moment of speaking?","will + base","be going to","present simple","present perfect"], 0, "The phone is ringing. I'll get it! Be going to = projet déjà décidé.", "The phone is ringing. I'll get it! Be going to = a plan already decided."],
 ["conditionnel", ["If + présent, … ?","will + base","would + base","would have + participe","had + participe"], ["If + present, …?","will + base","would + base","would have + past participle","had + past participle"], 0, "Type 1 : If it rains, we will cancel.", "Type 1: If it rains, we will cancel."],
 ["conditionnel", ["If + prétérit, … ?","would + base","will + base","would have + participe","présent"], ["If + past simple, …?","would + base","will + base","would have + past participle","present"], 0, "Type 2 : If I had time, I would help.", "Type 2: If I had time, I would help."],
 ["conditionnel", ["If + had + participe, … ?","would have + participe","would + base","will + base","had + participe"], ["If + had + past participle, …?","would have + past participle","would + base","will + base","had + past participle"], 0, "Type 3 : If we had known, we would have called.", "Type 3: If we had known, we would have called."],
 ["conditionnel", ["« Unless » signifie :","Si … ne … pas (à moins que)","Même si","Parce que","Bien que"], ["« Unless » means:","If … not","Even if","Because","Although"], 0, "Unless you pay, we won't ship = If you don't pay…", "Unless you pay, we won't ship = If you don't pay…"],
 ["conditionnel", ["« Should you need help, call us » équivaut à :","If you need help, call us","You should need help","You must call us","Call us if you should help"], ["« Should you need help, call us » means:","If you need help, call us","You should need help","You must call us","Call us if you should help"], 0, "Inversion formelle très TOEIC : Should + sujet + base = If + sujet + présent.", "Formal inversion, very common in the TOEIC: Should + subject + base = If + subject + present."],
 ["formes", ["Entre « the » et « of », il faut :","Un nom","Un adjectif","Un adverbe","Un verbe"], ["Between « the » and « of », you need:","A noun","An adjective","An adverb","A verb"], 0, "the success of the project.", "the success of the project."],
 ["formes", ["Pour compléter un verbe (He works ___), il faut :","Un adverbe","Un adjectif","Un nom","Un article"], ["To modify a verb (He works ___), you need:","An adverb","An adjective","A noun","An article"], 0, "He works efficiently (-ly).", "He works efficiently (-ly)."],
 ["formes", ["Après « be » (The results are ___), on met en général :","Un adjectif","Un adverbe","Un verbe à la base","Une préposition"], ["After « be » (The results are ___), you usually put:","An adjective","An adverb","A base verb","A preposition"], 0, "The results are impressive.", "The results are impressive."],
 ["formes", ["Quelle terminaison est typique d'un nom ?","-tion","-ful","-ly","-ive"], ["Which ending is typical of a noun?","-tion","-ful","-ly","-ive"], 0, "Nom : -tion, -ment, -ity, -ness, -ance. Adjectif : -ful, -ive, -able. Adverbe : -ly.", "Noun: -tion, -ment, -ity, -ness, -ance. Adjective: -ful, -ive, -able. Adverb: -ly."],
 ["formes", ["Une personne qui s'ennuie est :","bored","boring","bore","boredom"], ["A person who feels no interest is:","bored","boring","bore","boredom"], 0, "-ed = ce qu'on ressent (bored). -ing = ce qui provoque (a boring film).", "-ed = how you feel (bored). -ing = what causes it (a boring film)."],
 ["gerondif", ["Après « look forward to », on met :","Le verbe en -ing","to + base","La base seule","Le participe passé"], ["After « look forward to », use:","The -ing form","to + base","The base form","The past participle"], 0, "I look forward to hearing from you : « to » est une préposition.", "I look forward to hearing from you: « to » is a preposition."],
 ["gerondif", ["Quel verbe est suivi de -ing ?","avoid","decide","hope","refuse"], ["Which verb is followed by -ing?","avoid","decide","hope","refuse"], 0, "avoid, enjoy, consider, suggest, finish + -ing. decide, hope, refuse + to.", "avoid, enjoy, consider, suggest, finish + -ing. decide, hope, refuse + to."],
 ["gerondif", ["Quel verbe est suivi de « to + base » ?","agree","enjoy","suggest","mind"], ["Which verb is followed by « to + base »?","agree","enjoy","suggest","mind"], 0, "agree, decide, plan, promise, manage, afford + to.", "agree, decide, plan, promise, manage, afford + to."],
 ["gerondif", ["« stop smoking » veut dire :","Arrêter de fumer","S'arrêter pour fumer","Commencer à fumer","Fumer encore"], ["« stop smoking » means:","Quit smoking","Stop in order to smoke","Start smoking","Keep smoking"], 0, "stop + -ing = arrêter de. stop + to = s'arrêter pour.", "stop + -ing = quit. stop + to = stop in order to."],
 ["connecteurs", ["Après « despite », on met :","Un nom ou un verbe en -ing","Sujet + verbe","to + base","Une virgule"], ["After « despite », you put:","A noun or an -ing form","Subject + verb","to + base","A comma"], 0, "Despite the rain / despite being late. Although + sujet + verbe.", "Despite the rain / despite being late. Although + subject + verb."],
 ["connecteurs", ["Après « although », on met :","Sujet + verbe","Un nom seul","Un verbe en -ing seul","to + base"], ["After « although », you put:","Subject + verb","A noun only","An -ing form only","to + base"], 0, "Although it rained, we went out.", "Although it rained, we went out."],
 ["connecteurs", ["Quel connecteur exprime une conséquence ?","Therefore","However","Although","Despite"], ["Which connector expresses a consequence?","Therefore","However","Although","Despite"], 0, "Therefore / As a result / Consequently = donc.", "Therefore / As a result / Consequently = so."],
 ["connecteurs", ["« because of » est suivi de :","Un nom","Sujet + verbe","to + base","Une virgule"], ["« because of » is followed by:","A noun","Subject + verb","to + base","A comma"], 0, "because of the storm. because + sujet + verbe : because it rained.", "because of the storm. because + subject + verb: because it rained."],
 ["prepositions", ["On dit « ___ Monday » :","on","in","at","by"], ["We say « ___ Monday »:","on","in","at","by"], 0, "on + jour ou date. in + mois/année. at + heure.", "on + day or date. in + month/year. at + time."],
 ["prepositions", ["« by Friday » signifie :","Au plus tard vendredi","Jusqu'à vendredi","Depuis vendredi","Pendant vendredi"], ["« by Friday » means:","No later than Friday","Until Friday","Since Friday","During Friday"], 0, "by = date limite. until = ça dure jusqu'à.", "by = deadline. until = it lasts up to that time."],
 ["prepositions", ["Quelle préposition après « responsible » ?","for","of","to","in"], ["Which preposition after « responsible »?","for","of","to","in"], 0, "responsible for, interested in, depend on, comply with.", "responsible for, interested in, depend on, comply with."],
 ["passif", ["Le passif se forme avec :","be + participe passé","have + participe passé","be + -ing","will + base"], ["The passive is formed with:","be + past participle","have + past participle","be + -ing","will + base"], 0, "The report was written by Ms. Kim.", "The report was written by Ms. Kim."],
 ["modaux", ["« You don't have to come » veut dire :","Tu n'es pas obligé de venir","Tu ne dois pas venir (interdit)","Tu ne peux pas venir","Tu viendras"], ["« You don't have to come » means:","It is not necessary to come","You are not allowed to come","You are unable to come","You will come"], 0, "don't have to = pas obligé. mustn't = interdit.", "don't have to = not necessary. mustn't = not allowed."],
 ["modaux", ["Après un modal (must, can, should), on met :","La base verbale sans to","to + base","Le verbe en -ing","Le participe passé"], ["After a modal (must, can, should), use:","The base form without to","to + base","The -ing form","The past participle"], 0, "You must sign here.", "You must sign here."],
 ["quantite", ["« few » s'utilise avec :","Un nom pluriel dénombrable","Un nom indénombrable","Un nom singulier","Un verbe"], ["« few » is used with:","A plural countable noun","An uncountable noun","A singular noun","A verb"], 0, "few errors, little time.", "few errors, little time."],
 ["quantite", ["« each » est suivi de :","Un nom singulier","Un nom pluriel","Un nom indénombrable","of seulement"], ["« each » is followed by:","A singular noun","A plural noun","An uncountable noun","of only"], 0, "each employee / every employee.", "each employee / every employee."],
 ["relatifs", ["« whose » sert à exprimer :","La possession (dont le/la)","Un lieu","Un moment","Une chose sujet"], ["« whose » expresses:","Possession","A place","A time","A thing as subject"], 0, "The supplier whose prices are the lowest.", "The supplier whose prices are the lowest."],
 ["methode", ["Partie 5 : les 4 réponses sont 4 formes du même mot. Que fais-tu ?","Je regarde juste avant et après le trou","Je lis tout le texte","Je traduis toute la phrase","Je choisis la plus longue"], ["Part 5: the 4 options are forms of the same word. What do you do?","Look just before and after the blank","Read the whole text","Translate the whole sentence","Choose the longest one"], 0, "C'est une question de grammaire : la place du trou suffit. Gain de temps énorme.", "It's a grammar question: the position of the blank is enough. Big time saver."],
 ["methode", ["Partie 7 : par quoi commencer ?","Lire les questions, puis chercher dans le texte","Lire tout le texte deux fois","Répondre au hasard","Commencer par la dernière question"], ["Part 7: where should you start?","Read the questions, then scan the text","Read the whole text twice","Answer randomly","Start with the last question"], 0, "Lis d'abord les questions pour savoir quoi chercher (dates, noms, chiffres).", "Read the questions first so you know what to look for (dates, names, numbers)."],
 ["methode", ["Combien de temps viser par question de partie 5 ?","Environ 20 secondes","2 minutes","5 minutes","Le temps qu'il faut"], ["How much time per Part 5 question?","About 20 seconds","2 minutes","5 minutes","As long as needed"], 0, "Garde du temps pour la partie 7, la plus longue (54 questions).", "Save time for Part 7, the longest part (54 questions)."]
];

/* ---------- Partie 6 : textes à trous ---------- */
// Chaque texte : titre, texte avec [1]..[4], traduction fr, puis 4 questions [choix, bonne, expl fr, expl en]
const P6 = [
 { title: "E-mail · Commande en retard",
   text: "Dear Ms. Carter,\nThank you for your order of May 3. Unfortunately, the items you requested are [1] out of stock. We expect to receive a new [2] from our supplier next week. [3] We apologize for any [4] this may cause.\nBest regards,\nTom Hill, Customer Service",
   fr: "Chère Madame Carter, merci pour votre commande du 3 mai. Malheureusement, les articles demandés sont actuellement en rupture de stock. Nous attendons une nouvelle livraison de notre fournisseur la semaine prochaine. Votre commande sera envoyée dès son arrivée. Nous vous prions de nous excuser pour le désagrément. Cordialement, Tom Hill, service client.",
   q: [[["currently","recently","lately","previously"],0,"« are … out of stock » : situation présente → currently (actuellement).","« are … out of stock » describes the present → currently."],
       [["shipment","shipping","shipped","ship"],0,"Après « a new », il faut un nom dénombrable : a new shipment (une livraison).","After « a new », you need a countable noun: a new shipment."],
       [["Your order will be sent as soon as it arrives.","Our store opens at 9 a.m.","Thank you for applying for the position.","The invoice has already been paid in full."],0,"Insertion de phrase : elle doit suivre la logique (livraison attendue → commande envoyée dès l'arrivée).","Sentence insertion: it must follow the logic (shipment expected → order sent when it arrives)."],
       [["inconvenience","inconvenient","inconveniently","inconvenienced"],0,"« any + ___ » → nom : any inconvenience (désagrément). Formule classique des excuses.","« any + ___ » → noun: any inconvenience. A classic apology phrase."]] },
 { title: "Note de service · Travaux",
   text: "To: All staff\nFrom: Facilities\nSubject: Renovation of the third floor\nRenovation work on the third floor will begin on Monday, June 10. During this time, employees [1] on that floor will temporarily move to the fifth floor. The work is expected to [2] about three weeks. [3], the main kitchen will remain open. Please [4] all personal items from your desks by Friday.",
   fr: "À : tout le personnel. De : services généraux. Objet : rénovation du 3ᵉ étage. Les travaux commenceront lundi 10 juin. Pendant ce temps, les salariés qui travaillent à cet étage s'installeront temporairement au 5ᵉ. Les travaux devraient durer environ trois semaines. Cependant, la cuisine principale restera ouverte. Merci de retirer vos affaires personnelles de vos bureaux d'ici vendredi.",
   q: [[["working","work","worked","works"],0,"« employees working on that floor » = les salariés qui travaillent (relative réduite en -ing).","« employees working on that floor » = employees who work there (reduced relative clause)."],
       [["last","take place","spend","stay"],0,"« last + durée » = durer. Take place = avoir lieu (pas de durée après).","« last + duration » = continue for. Take place = happen."],
       [["However","Therefore","Because","Despite"],0,"Opposition : il y a des travaux, MAIS la cuisine reste ouverte → However + virgule.","Contrast: there is work, BUT the kitchen stays open → However + comma."],
       [["remove","removal","removed","removing"],0,"Après « Please », verbe à la base (impératif) : Please remove.","After « Please », use the base verb (imperative): Please remove."]] },
 { title: "Offre d'emploi · Réceptionniste",
   text: "Greenfield Hotels is looking for an experienced receptionist to join our team in Nice. The ideal candidate [1] fluent in English and French. [2] include greeting guests, handling reservations and answering phone calls. [3] Interested applicants should send a résumé and a cover letter [4] June 30.",
   fr: "Greenfield Hotels recherche un(e) réceptionniste expérimenté(e) pour rejoindre son équipe à Nice. Le/la candidat(e) idéal(e) parle couramment anglais et français. Les missions comprennent l'accueil des clients, la gestion des réservations et la réponse au téléphone. Une expérience en hôtellerie est souhaitée. Les personnes intéressées doivent envoyer un CV et une lettre de motivation au plus tard le 30 juin.",
   q: [[["is","are","be","being"],0,"Sujet singulier « The ideal candidate » → is.","Singular subject « The ideal candidate » → is."],
       [["Responsibilities","Responsible","Responsibly","Respond"],0,"Sujet du verbe « include » → nom pluriel : Responsibilities (missions).","Subject of « include » → plural noun: Responsibilities."],
       [["Previous experience in a hotel is preferred.","The hotel was built in 1920 by a famous architect.","Thank you for your recent stay.","The restaurant is closed on Mondays."],0,"Dans une offre d'emploi, après les missions vient le profil recherché.","In a job ad, the required profile comes after the duties."],
       [["by","until","since","during"],0,"Date limite → by (au plus tard).","Deadline → by."]] },
 { title: "Avis aux clients · Banque",
   text: "Starting next month, Northbank customers will be able to open an account [1] online. The new service is [2] designed for busy professionals. [3] you have any questions, our advisors are available seven days a week. [4]",
   fr: "Dès le mois prochain, les clients de Northbank pourront ouvrir un compte entièrement en ligne. Ce nouveau service est spécialement conçu pour les professionnels très occupés. Si vous avez des questions, nos conseillers sont disponibles 7 jours sur 7. Rendez-vous sur notre site pour en savoir plus.",
   q: [[["entirely","entire","entirety","entires"],0,"Le mot modifie « online » (comment on ouvre le compte) → adverbe : entirely.","The word modifies « online » → adverb: entirely."],
       [["specially","special","specialty","specialize"],0,"Entre « is » et le participe « designed » → adverbe : specially.","Between « is » and the participle « designed » → adverb: specially."],
       [["If","Unless","Although","Despite"],0,"Condition logique : si vous avez des questions → If.","Logical condition: if you have questions → If."],
       [["Visit our website to learn more.","The branch was renovated last year.","Your application has been rejected.","Our printers are out of order."],0,"Une annonce se termine souvent par une invitation à agir.","An announcement often ends with a call to action."]] },
 { title: "E-mail · Report de réunion",
   text: "Hi Daniel,\nI'm afraid I have to [1] our meeting on Thursday. A client has asked me to visit their factory that day. Would Friday morning be [2] for you? I [3] the presentation by then, so we could also review it together. [4]\nThanks,\nLaura",
   fr: "Bonjour Daniel, je suis désolée mais je dois reporter notre réunion de jeudi. Un client m'a demandé de visiter son usine ce jour-là. Vendredi matin vous conviendrait-il ? J'aurai terminé la présentation d'ici là, nous pourrions donc la relire ensemble. Dites-moi ce qui vous arrange le mieux. Merci, Laura",
   q: [[["postpone","advance","attend","remind"],0,"Elle n'est pas libre jeudi et propose vendredi → postpone (reporter).","She is busy on Thursday and suggests Friday → postpone."],
       [["convenient","convenience","conveniently","convene"],0,"Après « be » → adjectif : convenient (pratique, qui convient).","After « be » → adjective: convenient."],
       [["will have finished","had finished","have finished","finish"],0,"« by then » (d'ici là, dans le futur) → future perfect : will have finished.","« by then » (future deadline) → future perfect: will have finished."],
       [["Let me know what works best for you.","The factory produces 500 cars a day.","Our company was founded in 1980.","I was very happy with your work last year."],0,"Fin d'e-mail qui propose un créneau → on demande la réponse.","An email suggesting a time ends by asking for a reply."]] },
 { title: "Article · Nouvelle usine",
   text: "Maxwell Foods announced yesterday that it [1] a new production plant in Lille. The plant, which will open next spring, is expected to create 300 jobs. \"This investment shows our [2] to the region,\" said CEO Anna Park. Construction [3] by a local company. [4]",
   fr: "Maxwell Foods a annoncé hier qu'elle construirait une nouvelle usine à Lille. L'usine, qui ouvrira au printemps prochain, devrait créer 300 emplois. « Cet investissement montre notre engagement envers la région », a déclaré la PDG Anna Park. La construction sera réalisée par une entreprise locale. L'entreprise prévoit de recruter la plupart des ouvriers sur place.",
   q: [[["would build","builds","building","has been built"],0,"Discours rapporté au passé (« announced that ») + futur → would build.","Reported speech in the past (« announced that ») + future → would build."],
       [["commitment","commit","committed","committing"],0,"Après « our » → nom : our commitment (notre engagement). « commitment to » = engagement envers.","After « our » → noun: our commitment to."],
       [["will be carried out","will carry out","carries out","carrying out"],0,"La construction est réalisée « by a local company » → passif futur.","Construction is done « by a local company » → future passive."],
       [["The company plans to hire most workers locally.","Lille is the capital of France.","The CEO enjoys cooking at home.","Cereal prices rose last year."],0,"La phrase doit rester sur le sujet : les emplois et la région.","The sentence must stay on topic: jobs and the region."]] }
];

/* ---------- Partie 7 : lecture ---------- */
// Chaque document : titre, texte, traduction, questions [en, fr, choix, bonne, expl fr, expl en]
const P7 = [
 { title: "Avis · Bibliothèque",
   text: "RIVERSIDE LIBRARY — HOLIDAY HOURS\nThe library will close at 3 p.m. on December 24 and will remain closed on December 25 and 26. Regular hours resume on December 27. Books due during the closure may be returned on December 27 without a late fee. Online services remain available at all times.",
   fr: "BIBLIOTHÈQUE RIVERSIDE — HORAIRES DES FÊTES. La bibliothèque fermera à 15 h le 24 décembre et restera fermée les 25 et 26. Les horaires habituels reprennent le 27. Les livres à rendre pendant la fermeture pourront être rendus le 27 sans pénalité. Les services en ligne restent disponibles en permanence.",
   q: [["What is the purpose of the notice?","Quel est le but de cet avis ?",["To announce a schedule change","To advertise a new book","To hire new staff","To announce a fee increase"],0,"Tout le texte parle des horaires pendant les fêtes.","The whole notice is about holiday opening hours."],
       ["When can patrons return books due on December 25 without a fee?","Quand peut-on rendre sans pénalité un livre à rendre le 25 ?",["On December 27","On December 24 after 3 p.m.","On December 26","Only online"],0,"« may be returned on December 27 without a late fee ».","« may be returned on December 27 without a late fee »."],
       ["What is NOT affected by the closure?","Qu'est-ce qui n'est PAS touché par la fermeture ?",["Online services","Book returns","Opening hours","Visits to the library"],0,"« Online services remain available at all times ». Attention aux questions avec NOT.","« Online services remain available at all times ». Watch out for NOT questions."]] },
 { title: "E-mail · Confirmation de commande",
   text: "From: orders@officeplus.com\nTo: k.martin@lumen.fr\nSubject: Order #4471\nDear Mr. Martin,\nThank you for your order of 20 ergonomic chairs. Because of the size of your order, delivery will take place in two parts: 12 chairs on March 4 and the remaining 8 on March 11. A technician will assemble the chairs free of charge. If you need to change the delivery address, please reply to this email at least 48 hours before delivery.",
   fr: "Cher Monsieur Martin, merci pour votre commande de 20 chaises ergonomiques. En raison de la taille de la commande, la livraison se fera en deux fois : 12 chaises le 4 mars et les 8 restantes le 11 mars. Un technicien montera les chaises gratuitement. Pour changer l'adresse de livraison, répondez à cet e-mail au moins 48 heures avant la livraison.",
   q: [["How many chairs will be delivered on March 11?","Combien de chaises seront livrées le 11 mars ?",["8","12","20","4"],0,"« the remaining 8 on March 11 ».","« the remaining 8 on March 11 »."],
       ["What is offered at no cost?","Qu'est-ce qui est offert gratuitement ?",["Assembly of the chairs","Extra chairs","Express delivery","A discount on the next order"],0,"« free of charge » = gratuitement : le montage (assemble).","« free of charge » refers to assembling the chairs."],
       ["What should Mr. Martin do to change the address?","Que doit faire M. Martin pour changer l'adresse ?",["Reply to the email at least 48 hours before delivery","Call the technician","Visit the store","Cancel the order"],0,"« please reply to this email at least 48 hours before delivery ».","« please reply to this email at least 48 hours before delivery »."]] },
 { title: "Messagerie · Contrat",
   text: "Sam Lee (9:12): Are you still at the client's office?\nNina Cho (9:14): Yes, the meeting started late.\nSam Lee (9:15): No problem. Can you bring the signed contract back with you?\nNina Cho (9:16): Will do. I should be back by 11.\nSam Lee (9:16): Great, the director wants to see it before lunch.",
   fr: "Sam Lee (9 h 12) : Tu es toujours chez le client ? Nina Cho (9 h 14) : Oui, la réunion a commencé en retard. Sam Lee (9 h 15) : Pas de souci. Tu peux rapporter le contrat signé ? Nina Cho (9 h 16) : Je m'en occupe. Je devrais être rentrée vers 11 h. Sam Lee (9 h 16) : Super, le directeur veut le voir avant le déjeuner.",
   q: [["Where is Ms. Cho?","Où est Mme Cho ?",["At a client's office","At the airport","At home","In the director's office"],0,"« Are you still at the client's office? » — « Yes ».","« Are you still at the client's office? » — « Yes »."],
       ["At 9:16, what does Ms. Cho mean when she writes « Will do »?","À 9 h 16, que veut dire Mme Cho par « Will do » ?",["She will bring the contract","She will sign the contract","She will call the director","She will leave at 11"],0,"« Will do » répond à la demande juste avant : rapporter le contrat. Question typique « what does X mean ».","« Will do » answers the request just before: bring the contract back."],
       ["What does the director want?","Que veut le directeur ?",["To see the contract before lunch","To meet the client","To cancel the meeting","To have lunch with Ms. Cho"],0,"« the director wants to see it before lunch ».","« the director wants to see it before lunch »."]] },
 { title: "Publicité · Soldes",
   text: "SUMMER SALE at Brightline Electronics!\nFrom July 1 to July 15, save 20% on all laptops and 30% on headphones. Members of our Bright Club receive an extra 5% discount. Not a member yet? Join for free in store or on our website. Offer not valid on items already reduced.",
   fr: "SOLDES D'ÉTÉ chez Brightline Electronics ! Du 1er au 15 juillet, −20 % sur tous les ordinateurs portables et −30 % sur les casques. Les membres du Bright Club ont 5 % de réduction en plus. Pas encore membre ? Inscription gratuite en magasin ou sur notre site. Offre non valable sur les articles déjà soldés.",
   q: [["What discount does a non-member get on headphones?","Quelle réduction a un non-membre sur les casques ?",["30%","20%","35%","5%"],0,"30 % sur les casques ; les 5 % en plus sont réservés aux membres.","30% on headphones; the extra 5% is only for members."],
       ["How can customers join the Bright Club?","Comment adhérer au Bright Club ?",["For free, in store or online","By paying a yearly fee","By buying a laptop","Only by phone"],0,"« Join for free in store or on our website ».","« Join for free in store or on our website »."],
       ["What is true about the offer?","Qu'est-ce qui est vrai à propos de l'offre ?",["It does not apply to items already reduced","It lasts all summer","It is only available online","It gives 20% off every product"],0,"« Offer not valid on items already reduced ». Elle ne dure que du 1er au 15 juillet.","« Offer not valid on items already reduced ». It only runs July 1–15."]] },
 { title: "Note de service · Notes de frais",
   text: "MEMO\nTo: All employees\nFrom: Human Resources\nRe: Travel expenses\nStarting May 1, all travel expenses must be submitted through the new online system within 14 days of returning from a trip. Paper forms will no longer be accepted. Receipts must be scanned and attached. Employees who need help with the system can attend a short training session on April 25 or 28.",
   fr: "NOTE. À : tous les salariés. De : ressources humaines. Objet : frais de déplacement. À partir du 1er mai, tous les frais de déplacement doivent être déclarés dans le nouveau système en ligne, dans les 14 jours suivant le retour. Les formulaires papier ne seront plus acceptés. Les reçus doivent être scannés et joints. Les salariés qui ont besoin d'aide peuvent suivre une courte formation le 25 ou le 28 avril.",
   q: [["Why was the memo written?","Pourquoi cette note a-t-elle été écrite ?",["To announce a new procedure for expenses","To announce a business trip","To introduce new staff","To cancel a training session"],0,"Le sujet (« Re: Travel expenses ») et le texte annoncent une nouvelle procédure.","The subject line and text announce a new procedure."],
       ["What is the deadline for submitting expenses?","Quel est le délai pour déclarer ses frais ?",["14 days after returning from a trip","May 1","April 25","One month after the trip"],0,"« within 14 days of returning from a trip ».","« within 14 days of returning from a trip »."],
       ["What will no longer be accepted?","Qu'est-ce qui ne sera plus accepté ?",["Paper forms","Scanned receipts","Online submissions","Training requests"],0,"« Paper forms will no longer be accepted ».","« Paper forms will no longer be accepted »."]] },
 { title: "Article · Nouveau café",
   text: "Café Nova, which opened last month on Rue Victor-Hugo, has quickly become a favorite of local office workers. Its lunch menu changes every day and uses ingredients from nearby farms. Prices are reasonable, although the café can be crowded between noon and 1 p.m. Owner Lucas Petit plans to add an outdoor terrace in the spring.",
   fr: "Le Café Nova, ouvert le mois dernier rue Victor-Hugo, est vite devenu le préféré des employés de bureau du quartier. Son menu du midi change chaque jour et utilise des produits de fermes voisines. Les prix sont raisonnables, même si le café peut être bondé entre midi et 13 h. Le propriétaire, Lucas Petit, prévoit d'ajouter une terrasse au printemps.",
   q: [["What is mentioned about the lunch menu?","Que dit-on du menu du midi ?",["It changes every day","It is very expensive","It is only vegetarian","It is the same every week"],0,"« Its lunch menu changes every day ».","« Its lunch menu changes every day »."],
       ["What is a drawback of the café?","Quel est l'inconvénient du café ?",["It is crowded at lunchtime","It is far from offices","The food is not fresh","It closes early"],0,"« although the café can be crowded between noon and 1 p.m. » : although introduit le point négatif.","« although … crowded between noon and 1 p.m. »: although introduces the negative point."],
       ["What does the owner plan to do?","Que prévoit le propriétaire ?",["Add an outdoor terrace","Open a second café","Raise prices","Change the menu less often"],0,"« plans to add an outdoor terrace in the spring ».","« plans to add an outdoor terrace in the spring »."]] }
];

/* ===================== MOTEUR ===================== */
function E(fr, en) { return { fr, en }; }
function Q(mode, theme, q, choices, answerIdx, expl, trigger, extra) {
  const correct = choices[answerIdx];
  const opts = extra && extra.keepOrder ? choices.slice() : shuffle(choices);
  return Object.assign({ mode, theme, q, choices: opts, answer: opts.indexOf(correct), expl, trigger }, extra || {});
}

/* ---------- Générateurs Partie 5 ---------- */
const G = {
  since() {
    const v = pick(V), [s, a] = pick(S), useSince = Math.random() < .55;
    const tail = useSince ? `since ${pick(sincePts)}` : `for ${pick(durations)}`, trig = useSince ? "since" : "for";
    return Q("p5", "temps", `${cap(s)} ___ ${v[5]} ${tail}.`, [`${have(a)} ${v[3]}`, pres(v, a), v[2], `${be(a, s)} ${v[4]}`], 0,
      E(`<mark>${trig}</mark> + ${useSince ? "point de départ" : "durée"} = action commencée dans le passé qui dure encore → <b>present perfect</b> : have/has + participe (<i>${v[3]}</i>). Le prétérit (<i>${v[2]}</i>) est impossible ici.`,
        `<mark>${trig}</mark> + ${useSince ? "starting point" : "duration"} = an action that started in the past and continues → <b>present perfect</b>: have/has + past participle (<i>${v[3]}</i>).`), trig);
  },
  ago() {
    const v = pick(V), [s, a] = pick(S), [n, u] = pick(agoN);
    return Q("p5", "temps", `${cap(s)} ___ ${v[5]} ${n} ${u} ago.`, [v[2], `${have(a)} ${v[3]}`, `will ${v[0]}`, `had ${v[3]}`], 0,
      E(`<mark>ago</mark> = moment terminé du passé → <b>prétérit</b> (<i>${v[2]}</i>). Jamais de present perfect avec ago, yesterday, last…`,
        `<mark>ago</mark> = finished time in the past → <b>past simple</b> (<i>${v[2]}</i>). Never present perfect with ago, yesterday, last…`), "ago");
  },
  byPast() {
    const v = pick(V), [s, a] = pick(S), e = pick(pastEv);
    return Q("p5", "temps", `By the time ${e}, ${s} ___ ${v[5]}.`, [`had ${v[3]}`, `${have(a)} ${v[3]}`, `will have ${v[3]}`, pres(v, a)], 0,
      E(`<mark>By the time</mark> + prétérit : l'action était déjà finie avant un autre moment passé → <b>past perfect</b> (<i>had ${v[3]}</i>). Mémo : « c'était <b>déjà</b> fait ».`,
        `<mark>By the time</mark> + past simple: the action was already finished before another past moment → <b>past perfect</b> (<i>had ${v[3]}</i>).`), "By the time");
  },
  byFuture() {
    const v = pick(V), [s] = pick(S), useClause = Math.random() < .5, start = useClause ? `By the time ${pick(futEv)}` : pick(futPts);
    return Q("p5", "temps", `${start}, ${s} ___ ${v[5]}.`, [`will have ${v[3]}`, `had ${v[3]}`, `have ${v[3]}`, v[2]], 0,
      E(`<mark>${useClause ? "By the time + présent" : start}</mark> = date limite dans le futur → <b>future perfect</b> : will have + participe (<i>will have ${v[3]}</i>).`,
        `<mark>${useClause ? "By the time + present" : start}</mark> = a future deadline → <b>future perfect</b>: will have + past participle (<i>will have ${v[3]}</i>).`), "By");
  },
  timeClause() {
    const v = pick(V), [s, a] = pick(S), c = pick(["as soon as", "when", "once", "before", "after"]);
    const main = pick(["We will let you know", "The manager will call you", "I will send you the details", "Please inform the staff"]);
    return Q("p5", "temps", `${main} ${c} ${s} ___ ${v[5]}.`, [pres(v, a), `will ${v[0]}`, `would ${v[0]}`, v[4]], 0,
      E(`Après <mark>${c}</mark>, on parle du futur avec le <b>présent</b> : <i>${pres(v, a)}</i>. Jamais « will » juste après ces mots.`,
        `After <mark>${c}</mark>, use the <b>present tense</b> for the future: <i>${pres(v, a)}</i>. Never « will » right after these words.`), c);
  },
  cond() {
    const v = pick(V), [s, a] = pick(S), t = pick([1, 2, 3]);
    if (t === 1) return Q("p5", "conditionnel", `If ${s} ___ ${v[5]}, the results will improve.`, [pres(v, a), `will ${v[0]}`, `would ${v[0]}`, `had ${v[3]}`], 0,
      E(`Type 1 : <mark>If</mark> + <b>présent</b>, … will + base. « will improve » → condition au présent : <i>${pres(v, a)}</i>.`, `Type 1: <mark>If</mark> + <b>present</b>, … will + base. « will improve » → <i>${pres(v, a)}</i>.`), "If");
    if (t === 2) return Q("p5", "conditionnel", `If ${s} ___ ${v[5]}, we would save a lot of time.`, [v[2], pres(v, a), `will ${v[0]}`, `have ${v[3]}`], 0,
      E(`Type 2 : <mark>If</mark> + <b>prétérit</b>, … would + base. « would save » → <i>${v[2]}</i>.`, `Type 2: <mark>If</mark> + <b>past simple</b>, … would + base. « would save » → <i>${v[2]}</i>.`), "If");
    return Q("p5", "conditionnel", `If ${s} ___ ${v[5]} earlier, we would have avoided the delay.`, [`had ${v[3]}`, v[2], `would ${v[0]}`, `${have(a)} ${v[3]}`], 0,
      E(`Type 3 (regret) : <mark>If</mark> + <b>had + participe</b>, … would have + participe → <i>had ${v[3]}</i>.`, `Type 3 (regret): <mark>If</mark> + <b>had + past participle</b>, … would have + past participle → <i>had ${v[3]}</i>.`), "If");
  },
  sinceFor() {
    const [s, a] = pick(S), isPoint = Math.random() < .5, x = isPoint ? pick(sincePts) : pick(durations);
    return Q("p5", "prepositions", `${cap(s)} ${have(a)} lived in Lyon ___ ${x}.`, ["since", "for", "ago", "during"], isPoint ? 0 : 1,
      isPoint ? E(`<b>since</b> + point de départ (<i>${x}</i>).`, `<b>since</b> + starting point (<i>${x}</i>).`)
              : E(`<b>for</b> + durée (<i>${x}</i>). Mémo : <b>F</b>or = durée du <b>F</b>ilm, <b>S</b>ince = <b>S</b>tart.`, `<b>for</b> + duration (<i>${x}</i>).`), isPoint ? "since" : "for");
  },
  inOnAt() {
    const sets = [["in", ["May", "2027", "the morning", "the summer", "March 2027"]], ["on", ["Monday", "June 3rd", "Friday morning", "the first day of the month"]], ["at", ["9 a.m.", "noon", "the end of the day", "midnight"]]];
    const [ans, list] = pick(sets), x = pick(list);
    const start = pick(["The store opens", "The new policy takes effect", "The webinar starts", "The shipment will arrive"]);
    return Q("p5", "prepositions", `${start} ___ ${x}.`, ["in", "on", "at", "during"], ["in", "on", "at"].indexOf(ans),
      E(`<b>at</b> + heure · <b>on</b> + jour ou date · <b>in</b> + mois, année, saison, partie de journée. Ici : <b>${ans}</b> ${x}.`, `<b>at</b> + time · <b>on</b> + day or date · <b>in</b> + month, year, season, part of the day. Here: <b>${ans}</b> ${x}.`), "");
  },
  gerund() {
    const ing = ["enjoyed", "avoided", "considered", "suggested", "finished", "recommended", "postponed"];
    const inf = ["decided", "agreed", "planned", "hoped", "refused", "offered", "promised", "managed", "failed"];
    const acts = [["hire", "hiring", "two new assistants"], ["postpone", "postponing", "the launch"], ["review", "reviewing", "the budget"], ["open", "opening", "a new branch"], ["reduce", "reducing", "costs"], ["sign", "signing", "the contract"], ["move", "moving", "to a bigger office"]];
    const [s] = pick(S), useIng = Math.random() < .5, verb = useIng ? pick(ing) : pick(inf), [b, g, o] = pick(acts);
    return Q("p5", "gerondif", `${cap(s)} ${verb} ___ ${o}.`, [`to ${b}`, g, b, `${b}ed`.replace("eed", "ed")], useIng ? 1 : 0,
      useIng ? E(`<mark>${verb}</mark> → verbe + <b>-ing</b> : <i>${verb} ${g}</i>. À connaître : enjoy, avoid, consider, suggest, finish, recommend, postpone, mind, keep.`, `<mark>${verb}</mark> → verb + <b>-ing</b>: <i>${verb} ${g}</i>. Learn: enjoy, avoid, consider, suggest, finish, recommend, postpone.`)
             : E(`<mark>${verb}</mark> → verbe + <b>to + base</b> : <i>${verb} to ${b}</i>. À connaître : decide, agree, plan, hope, refuse, offer, promise, manage, fail.`, `<mark>${verb}</mark> → verb + <b>to + base</b>: <i>${verb} to ${b}</i>. Learn: decide, agree, plan, hope, refuse, offer, promise, manage.`), verb);
  },
  connector() {
    const P = [["the heavy rain", "it rained heavily", "the outdoor event was a success"], ["the high price", "the price was high", "the product sold well"], ["the delay", "the train was late", "everyone arrived on time"], ["his lack of experience", "he had little experience", "he got the job"], ["the budget cuts", "the budget was cut", "the project was completed"]];
    const [noun, clause, result] = pick(P), useNoun = Math.random() < .5;
    return Q("p5", "connecteurs", `___ ${useNoun ? noun : clause}, ${result}.`, ["Despite", "Although", "Because", "However"], useNoun ? 0 : 1,
      useNoun ? E(`<b>Despite</b> + <b>nom</b> ou -ing : <i>despite ${noun}</i>. « Although » demande sujet + verbe.`, `<b>Despite</b> + <b>noun</b> or -ing: <i>despite ${noun}</i>. « Although » needs subject + verb.`)
              : E(`<b>Although</b> + <b>sujet + verbe</b> : <i>although ${clause}</i>. « Despite » serait suivi d'un nom.`, `<b>Although</b> + <b>subject + verb</b>: <i>although ${clause}</i>. « Despite » would need a noun.`), "");
  },
  wordForm() {
    const F = [["success","successful","successfully","succeed"],["reliability","reliable","reliably","rely"],["competition","competitive","competitively","compete"],
      ["creation","creative","creatively","create"],["attention","attentive","attentively","attend"],["satisfaction","satisfactory","satisfactorily","satisfy"],
      ["extension","extensive","extensively","extend"],["production","productive","productively","produce"],["decision","decisive","decisively","decide"],
      ["impression","impressive","impressively","impress"],["innovation","innovative","innovatively","innovate"],["persuasion","persuasive","persuasively","persuade"],
      ["attraction","attractive","attractively","attract"],["efficiency","efficient","efficiently","efficiencies"]];
    const f = pick(F), slot = pick(["noun", "adj", "adv", "advpp"]);
    const T = {
      noun: [`The ___ of the new strategy surprised the board.`, 0, `Entre <mark>the</mark> et <mark>of</mark> → <b>nom</b> : <i>${f[0]}</i>.`, `Between <mark>the</mark> and <mark>of</mark> → <b>noun</b>: <i>${f[0]}</i>.`],
      adj: [`The consultant proposed a very ___ approach.`, 1, `Entre <mark>a very</mark> et le nom → <b>adjectif</b> : <i>${f[1]}</i>.`, `Between <mark>a very</mark> and the noun → <b>adjective</b>: <i>${f[1]}</i>.`],
      adv: [`The staff handled the request ___.`, 2, `Le mot complète le verbe <i>handled</i> → <b>adverbe</b> : <i>${f[2]}</i>.`, `The word modifies the verb <i>handled</i> → <b>adverb</b>: <i>${f[2]}</i>.`],
      advpp: [`The documents were ___ reviewed by the legal department.`, 2, `Entre <mark>were</mark> et le participe → <b>adverbe</b> : <i>${f[2]}</i>.`, `Between <mark>were</mark> and the participle → <b>adverb</b>: <i>${f[2]}</i>.`]
    }[slot];
    return Q("p5", "formes", T[0], [f[0], f[1], f[2], f[3]], T[1],
      E(T[2] + " Terminaisons : nom (-tion, -ity, -ness, -ment), adjectif (-ful, -ive, -able, -al), adverbe (-ly).", T[3] + " Endings: noun (-tion, -ity, -ness, -ment), adjective (-ful, -ive, -able, -al), adverb (-ly)."), "");
  },
  passive() {
    const PV = V.filter(x => ["write","build","hire","complete","send","open","sign","review","launch","receive","choose","buy","make"].includes(x[0]));
    const v = pick(PV), when = pick(["yesterday", "last week", "in 2022"]), obj = v[5];
    const plural = /s$/.test(obj.split(" ").pop()), was = plural ? "were" : "was";
    return Q("p5", "passif", `${cap(obj)} ___ by the team ${when}.`, [`${was} ${v[3]}`, v[2], `${was} ${v[4]}`, `${plural ? "have" : "has"} ${v[0]}`], 0,
      E(`Le sujet <i>${obj}</i> <b>subit</b> l'action (« <mark>by</mark> the team ») → <b>passif</b> : be + participe → <i>${was} ${v[3]}</i>.`, `The subject <i>${obj}</i> <b>receives</b> the action (« <mark>by</mark> the team ») → <b>passive</b>: be + past participle → <i>${was} ${v[3]}</i>.`), "by");
  }
};
const GEN_BY_THEME = { temps: ["since","ago","byPast","byFuture","timeClause"], conditionnel: ["cond"], prepositions: ["sinceFor","inOnAt"], gerondif: ["gerund"], connecteurs: ["connector"], formes: ["wordForm"], passif: ["passive"] };

/* ---------- Fabrique de questions par mode ---------- */
function makeP5(theme) {
  const names = theme === "all" ? Object.values(GEN_BY_THEME).flat() : (GEN_BY_THEME[theme] || []);
  const gens = names.map(n => G[n]).concat(theme === "all" ? Object.values(GEN2).flat() : (GEN2[theme] || []));
  const bank = BANK.map((b, i) => ({ t: b[0], f: () => Q("p5", b[0], b[1], b[2], b[3], E(b[4], BANK_EN[i] || b[4]), "") }))
    .concat(BANK2.map(b => ({ t: b[0], f: () => Q("p5", b[0], b[1], [b[2], b[3], b[4], b[5]], 0, E(b[6], b[7]), "") })))
    .filter(x => theme === "all" || x.t === theme);
  if (gens.length && (!bank.length || Math.random() < .55)) return pick(gens)();
  return pick(bank).f();
}
const FR_WORDS = /[éèàùçêîôâ]|\b(de|le|la|les|un|une|pas|avec|avant|après|sans|pour|seulement|toujours|jamais|pareil|au|du|des|et|ou|sinon|très|plus|moins|on|rien|qui|que|même|soit|ni|si)\b/i;
function makeRule() {
  const lvl3 = level === 3;
  const pool2 = RULES2.filter(r => !lvl3 || !r.slice(3, 7).some(c => FR_WORDS.test(c)));
  if (Math.random() < pool2.length / (pool2.length + RULES.length)) {
    const r = pick(pool2), order = shuffle([0, 1, 2, 3]), ch = order.map(k => r[3 + k]);
    return { mode: "regles", theme: r[0], rule: true, qfr: r[1], qen: r[2], choicesFr: ch, choicesEn: ch, answer: order.indexOf(0), expl: E(r[7], r[8]), trigger: "", get choices() { return this.choicesEn; } };
  }
  return makeRule1();
}
function makeRule1() {
  const r = pick(RULES);
  const fr = r[1], en = r[2], order = shuffle([0, 1, 2, 3]);
  return { mode: "regles", theme: r[0], rule: true, qfr: fr[0], qen: en[0], choicesFr: order.map(k => fr[k + 1]), choicesEn: order.map(k => en[k + 1]), answer: order.indexOf(r[3]), expl: E(r[4], r[5]), trigger: "",
           get choices() { return this.choicesEn; } };
}
let p6State = null;
function makeP6() {
  if (!p6State || p6State.k >= 4) p6State = { doc: pick(P6), k: 0 };
  const { doc, k } = p6State; p6State.k++;
  const [choices, ans, efr, een] = doc.q[k];
  return Q("p6", "partie6", `Blank [${k + 1}]`, choices, ans, E(efr, een), "", { doc, blank: k + 1, step: `${k + 1}/4` });
}
let p7State = null;
function makeP7() {
  if (!p7State || p7State.k >= p7State.doc.q.length) p7State = { doc: pick(P7), k: 0 };
  const { doc, k } = p7State; p7State.k++;
  const [qen, qfr, choices, ans, efr, een] = doc.q[k];
  return Q("p7", "partie7", qen, choices, ans, E(efr, een), "", { doc, qfr, step: `${k + 1}/${doc.q.length}` });
}
function makeVocab(level) {
  const entries = [...GLOSS.entries()].filter(([k]) => !SIMPLE.has(k));
  const [word, fr] = pick(entries);
  const others = shuffle(entries.filter(([k, v]) => v !== fr && k !== word)).slice(0, 3);
  if (level === 3) {
    return Q("vocab", "vocab", `« ${fr} »`, [word, ...others.map(o => o[0])], 0,
      E(`<b>${word}</b> = ${fr}.`, `<b>${word}</b> means « ${fr} » in French.`), "", { vocabReverse: true });
  }
  return Q("vocab", "vocab", word, [fr, ...others.map(o => o[1])], 0, E(`<b>${word}</b> = ${fr}.`, `<b>${word}</b> = ${fr}.`), "");
}

/* ---------- Annotation des mots (glossaire) ---------- */
const GLOSS_KEYS = [...GLOSS.keys()].sort((a, b) => b.length - a.length);
const GLOSS_RE = GLOSS_KEYS.map(k => [k, new RegExp("\\b(" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(s|es|ed|d|ing)?\\b", "i")]);
function escH(s) { return String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]); }
// Renvoie {html, words}: html avec les gloses entre parenthèses (si inline), words = liste [mot, traduction]
function annotate(text, inline) {
  let html = escH(text);
  const words = [], used = new Set();
  const marks = [];
  for (const [k, re] of GLOSS_RE) {
    if (SIMPLE.has(k) || used.has(k)) continue;
    const m = html.match(re);
    if (!m) continue;
    // ne pas annoter l'intérieur d'une annotation déjà posée
    const idx = m.index;
    if (marks.some(([a, b]) => idx < b && idx + m[0].length > a)) continue;
    used.add(k); words.push([m[0], GLOSS.get(k)]);
    if (inline) {
      const rep = `${m[0]} <span class="gl">(${escH(GLOSS.get(k))})</span>`;
      html = html.slice(0, idx) + rep + html.slice(idx + m[0].length);
      marks.forEach(mk => { if (mk[0] > idx) { mk[0] += rep.length - m[0].length; mk[1] += rep.length - m[0].length; } });
      marks.push([idx, idx + rep.length]);
    } else marks.push([idx, idx + m[0].length]);
  }
  return { html, words };
}

/* Verbes irréguliers : base prétérit participe | sens (les variantes séparées par /) */
const IRR_RAW = `arise arose arisen|survenir
awake awoke awoken|se réveiller
be was/were been|être
bear bore borne|supporter, porter
beat beat beaten|battre
become became become|devenir
begin began begun|commencer
bend bent bent|plier
bet bet bet|parier
bid bid bid|faire une offre (enchère)
bind bound bound|lier
bite bit bitten|mordre
bleed bled bled|saigner
blow blew blown|souffler
break broke broken|casser
breed bred bred|élever (animaux)
bring brought brought|apporter
broadcast broadcast broadcast|diffuser
build built built|construire
burn burnt/burned burnt/burned|brûler
burst burst burst|éclater
buy bought bought|acheter
cast cast cast|jeter, distribuer (rôles)
catch caught caught|attraper
choose chose chosen|choisir
cling clung clung|s'accrocher
come came come|venir
cost cost cost|coûter
creep crept crept|ramper
cut cut cut|couper
deal dealt dealt|traiter, gérer
dig dug dug|creuser
do did done|faire
draw drew drawn|dessiner, tirer
dream dreamt/dreamed dreamt/dreamed|rêver
drink drank drunk|boire
drive drove driven|conduire
dwell dwelt dwelt|demeurer
eat ate eaten|manger
fall fell fallen|tomber
feed fed fed|nourrir
feel felt felt|ressentir
fight fought fought|combattre
find found found|trouver
flee fled fled|fuir
fling flung flung|lancer
fly flew flown|voler (en avion)
forbid forbade forbidden|interdire
forecast forecast forecast|prévoir
foresee foresaw foreseen|prévoir
forget forgot forgotten|oublier
forgive forgave forgiven|pardonner
freeze froze frozen|geler
get got got/gotten|obtenir, devenir
give gave given|donner
go went gone|aller
grind ground ground|moudre
grow grew grown|grandir, croître
hang hung hung|accrocher, pendre
have had had|avoir
hear heard heard|entendre
hide hid hidden|cacher
hit hit hit|frapper
hold held held|tenir, organiser
hurt hurt hurt|blesser
keep kept kept|garder
kneel knelt knelt|s'agenouiller
know knew known|savoir, connaître
lay laid laid|poser, étendre
lead led led|mener, diriger
lean leant/leaned leant/leaned|s'appuyer
leap leapt/leaped leapt/leaped|sauter
learn learnt/learned learnt/learned|apprendre
leave left left|partir, laisser
lend lent lent|prêter
let let let|laisser, permettre
lie lay lain|être allongé
light lit lit|allumer
lose lost lost|perdre
make made made|faire, fabriquer
mean meant meant|signifier, vouloir dire
meet met met|rencontrer
mislead misled misled|induire en erreur
mistake mistook mistaken|se tromper
misunderstand misunderstood misunderstood|mal comprendre
overcome overcame overcome|surmonter
overdo overdid overdone|exagérer
overtake overtook overtaken|dépasser
oversee oversaw overseen|superviser
overthrow overthrew overthrown|renverser
pay paid paid|payer
prove proved proven/proved|prouver
put put put|mettre
quit quit quit|quitter, arrêter
read read read|lire
rid rid rid|débarrasser
ride rode ridden|monter (à cheval, vélo)
ring rang rung|sonner
rise rose risen|monter, s'élever
run ran run|courir, diriger
say said said|dire
see saw seen|voir
seek sought sought|chercher
sell sold sold|vendre
send sent sent|envoyer
set set set|fixer, poser
sew sewed sewn|coudre
shake shook shaken|secouer
shed shed shed|perdre, verser
shine shone shone|briller
shoot shot shot|tirer, tourner (un film)
show showed shown|montrer
shrink shrank shrunk|rétrécir
shut shut shut|fermer
sing sang sung|chanter
sink sank sunk|couler
sit sat sat|être assis
sleep slept slept|dormir
slide slid slid|glisser
sling slung slung|lancer
slit slit slit|fendre
smell smelt/smelled smelt/smelled|sentir
speak spoke spoken|parler
speed sped sped|aller vite
spell spelt/spelled spelt/spelled|épeler
spend spent spent|dépenser, passer (du temps)
spill spilt/spilled spilt/spilled|renverser
spin spun spun|tourner
spit spat spat|cracher
split split split|diviser
spoil spoilt/spoiled spoilt/spoiled|gâcher
spread spread spread|répandre
spring sprang sprung|bondir
stand stood stood|être debout
steal stole stolen|voler (dérober)
stick stuck stuck|coller
sting stung stung|piquer
stink stank stunk|puer
strike struck struck|frapper
strive strove striven|s'efforcer
swear swore sworn|jurer
sweep swept swept|balayer
swell swelled swollen|gonfler
swim swam swum|nager
swing swung swung|balancer
take took taken|prendre
teach taught taught|enseigner
tear tore torn|déchirer
tell told told|dire, raconter
think thought thought|penser
throw threw thrown|jeter
thrust thrust thrust|pousser
tread trod trodden|marcher sur
undergo underwent undergone|subir
understand understood understood|comprendre
undertake undertook undertaken|entreprendre
undo undid undone|défaire
upset upset upset|contrarier
wake woke woken|se réveiller
wear wore worn|porter (vêtement)
weave wove woven|tisser
weep wept wept|pleurer
win won won|gagner
wind wound wound|enrouler
withdraw withdrew withdrawn|retirer
withhold withheld withheld|retenir
withstand withstood withstood|résister à
write wrote written|écrire`;
const IRR_LIST = IRR_RAW.split("\n").map(l => { const [forms, fr] = l.split("|"); const [b, p, pp] = forms.split(" "); return { b, p, pp, fr }; });

function makeIrr(level) {
  const v = pick(IRR_LIST), which = pick(["p", "pp", "fr"]);
  const first = s => s.split("/")[0];
  const wrongForms = [v.b + (v.b.endsWith("e") ? "d" : "ed"), v.b, first(which === "p" ? v.pp : v.p)];
  if (which === "fr") {
    const others = shuffle(IRR_LIST.filter(o => o.b !== v.b)).slice(0, 3).map(o => o.b);
    return Q("irr", "irreguliers", level === 3 ? `Which verb means « ${v.fr} »?` : `Quel verbe veut dire « ${v.fr} » ?`, [v.b, ...others], 0,
      E(`<b>${v.b}</b> · ${v.p} · ${v.pp} = ${v.fr}.`, `<b>${v.b}</b> · ${v.p} · ${v.pp} = « ${v.fr} » in French.`), "", { rawPrompt: true });
  }
  const label = which === "p" ? ["Prétérit", "Past simple"] : ["Participe passé", "Past participle"];
  const right = first(v[which]);
  let wrong = [...new Set(wrongForms.filter(w => w !== right && !v[which].split("/").includes(w)))];
  // compléter avec des formes d'un autre verbe si besoin
  while (wrong.length < 3) { const o = pick(IRR_LIST); const w = first(o[which]); if (w !== right && !wrong.includes(w)) wrong.push(w); }
  wrong = wrong.slice(0, 3);
  const prompt = level === 1 ? `${label[0]} de « to ${v.b} » (${v.fr}) ?` : level === 2 ? `${label[1]} of « to ${v.b} »? <div class="sub">${label[0]} de « to ${v.b} » (${v.fr})</div>` : `${label[1]} of « to ${v.b} »?`;
  const ex = which === "p" ? `Yesterday, she ${right}…` : `She has ${right}… / It was ${right}…`;
  return Q("irr", "irreguliers", prompt, [right, ...wrong], 0,
    E(`<b>${v.b} · ${v.p} · ${v.pp}</b> (${v.fr}). Le ${label[0].toLowerCase()} sert ${which === "p" ? "au prétérit" : "au present perfect, au past perfect et au passif"} : <i>${ex}</i>`,
      `<b>${v.b} · ${v.p} · ${v.pp}</b>. The ${label[1].toLowerCase()} is used ${which === "p" ? "for the past simple" : "for perfect tenses and the passive"}: <i>${ex}</i>`), "", { rawPrompt: true });
}

/* Banque partie 5 n°2 — format : thème|phrase|bonne|faux1|faux2|faux3|explication fr|explication en */
const BANK2_RAW = `
correlatifs|___ the manager or her assistant will answer your call.|Either|Neither|Both|Whether|either … or = soit … soit (l'un ou l'autre).|either … or = one or the other.
correlatifs|___ the manager nor her assistant was available.|Neither|Either|Both|Not|neither … nor = ni … ni. Le verbe s'accorde avec le sujet le plus proche (assistant → was).|neither … nor = not one and not the other. The verb agrees with the nearest subject.
correlatifs|___ the CEO and the CFO attended the meeting.|Both|Either|Neither|Whether|both … and = les deux (verbe au pluriel).|both … and = the two of them (plural verb).
correlatifs|The new phone is not only faster ___ cheaper.|but also|and also|or|nor|not only … but also = non seulement … mais aussi.|not only … but also = in addition.
correlatifs|We have not decided ___ to renew the contract or not.|whether|either|if or|neither|whether … or not = si … ou non. « whether » marche aussi devant to + verbe.|whether … or not = if … or not; whether can come before to + verb.
correlatifs|You can pay ___ by card or by bank transfer.|either|neither|both|whether|either by card or by transfer = soit par carte, soit par virement.|either … or presents two options.
correlatifs|Neither of the two printers ___ working.|is|are|were|be|neither of + pluriel → verbe au singulier en anglais soigné (is).|neither of + plural noun → singular verb in formal English.
correlatifs|I don't like this design. — I don't ___.|either|neither|too|also|Pour reprendre une négation : « I don't either » (moi non plus) ou « Neither do I ».|To agree with a negative: « I don't either » or « Neither do I ».
correlatifs|She speaks English, and ___ does her colleague.|so|neither|either|too|Accord affirmatif : « so does he » (lui aussi). Négatif : « neither does he ».|Positive agreement: « so does he ». Negative: « neither does he ».
accord|The number of applicants ___ increased this year.|has|have|are|were|« The number of » = le nombre (singulier) → has.|« The number of » is singular → has.
accord|A number of employees ___ asked for remote work.|have|has|is|was|« A number of » = plusieurs (pluriel) → have.|« A number of » means several → plural verb.
accord|Each of the candidates ___ a short test.|takes|take|are taking|have taken|each of + pluriel → verbe au singulier (takes).|each of + plural noun → singular verb.
accord|Everyone in the office ___ invited to the party.|is|are|were|have been|everyone, everybody, nobody, someone → singulier.|everyone, nobody, someone take a singular verb.
accord|The news ___ better than expected.|was|were|are|have been|« news » est indénombrable et singulier malgré le -s.|« news » is uncountable and singular.
accord|One of our suppliers ___ raised its prices.|has|have|are|were|one of the + pluriel → verbe au singulier (one).|one of + plural noun → singular verb (agrees with one).
accord|The equipment ___ been delivered.|has|have|are|were|equipment, furniture, information, advice, luggage : indénombrables → singulier.|equipment, furniture, information, advice are uncountable → singular.
accord|The manager, as well as his assistants, ___ at the meeting.|was|were|are|have been|« as well as » n'ajoute pas au sujet : the manager → was.|« as well as » does not change the subject: the manager → was.
accord|There ___ several reasons for the delay.|are|is|was|has|there are + pluriel (several reasons).|there are + plural noun.
accord|Twenty dollars ___ a fair price for this book.|is|are|were|have been|Une somme d'argent est vue comme un tout → singulier.|An amount of money is treated as singular.
pronoms|The director prepared the report by ___.|himself|him|his|he|by + pronom réfléchi = tout seul (by himself).|by + reflexive pronoun = alone (by himself).
pronoms|The two companies help ___ by sharing data.|each other|themselves|theirs|them|each other / one another = l'un l'autre (réciproque).|each other = reciprocal action.
pronoms|This office is ours, and that one is ___.|theirs|their|them|they|Pronom possessif sans nom après : mine, yours, his, hers, ours, theirs.|Possessive pronoun with no noun after: theirs.
pronoms|The company changed ___ logo last year.|its|it's|their's|it|its = son/sa (possessif). it's = it is.|its = possessive. it's = it is.
pronoms|___ is responsible for the error has not been decided.|Who|Whom|Whose|Which|Sujet du verbe « is » → who.|Subject of « is » → who.
pronoms|Please send the files to Ms. Park or ___.|me|I|myself|mine|Après une préposition (to) → pronom complément : me.|After a preposition → object pronoun: me.
pronoms|The CEO ___ will present the results.|herself|her|hers|she's|Pronom réfléchi d'insistance : la PDG elle-même.|Emphatic reflexive: the CEO herself.
relatifs|The town ___ the factory is located has grown quickly.|where|which|who|whose|Lieu → where (= in which).|Place → where (= in which).
relatifs|The day ___ the store opened was very busy.|when|where|which|who|Moment → when.|Time → when.
relatifs|The reason ___ he resigned is unclear.|why|which|what|whose|the reason why = la raison pour laquelle.|the reason why.
relatifs|Mr. Lee, ___ joined us in May, speaks four languages.|who|that|which|whom|Relative non déterminative (entre virgules) : jamais « that » → who.|Non-defining clause (with commas): never « that » → who.
relatifs|The colleague with ___ I share an office is on leave.|whom|who|which|that|Après une préposition : whom (personnes) ou which (choses), jamais that.|After a preposition: whom (people) or which (things), never that.
relatifs|The project, ___ started in 2023, is almost finished.|which|that|what|who|Chose + virgules → which.|Thing in a non-defining clause → which.
relatifs|___ wants to join the trip should sign up by Friday.|Whoever|Whatever|Whichever|Who's|whoever = quiconque, toute personne qui.|whoever = any person who.
relatifs|You can choose ___ option suits you best.|whichever|whoever|whatever it|which one|whichever + nom = n'importe lequel (parmi un choix).|whichever + noun = any one of a limited set.
discours|She ___ me that the meeting was cancelled.|told|said|spoke|talked|tell + personne (told me). say sans personne (she said that…).|tell + person; say + (that) without a person.
discours|He said that he ___ the report the day before.|had finished|has finished|finishes|will finish|Discours indirect au passé : le prétérit recule au past perfect.|Reported speech in the past: past simple → past perfect.
discours|She asked me where the conference room ___.|was|is it|was it|it is|Question indirecte : ordre sujet + verbe (where the room was), pas d'inversion.|Indirect question: subject + verb order, no inversion.
discours|Could you tell me what time the train ___?|leaves|does leave|does it leave|leaving|Question indirecte après « Could you tell me » : pas de do/does, ordre normal.|Indirect question: no do/does, normal word order.
discours|The manager asked ___ we had received the invoice.|if|that|what|whether or|ask if / whether = demander si.|ask if / whether.
discours|He promised that he ___ call back later.|would|will|has|is|Discours indirect au passé : will → would.|Reported speech: will → would.
inversion|___ had the meeting started when the fire alarm rang.|Hardly|Never|Rarely|Seldom|Hardly … when = à peine … que (avec inversion).|Hardly … when = no sooner … than (with inversion).
inversion|Not only ___ the deadline, but they also cut costs.|did they meet|they met|they did meet|met they|Not only en tête → inversion avec auxiliaire : did they meet.|Not only at the start → inversion: did they meet.
inversion|Never ___ such a successful product launch.|have we seen|we have seen|we saw|saw we|Négation en tête (never, rarely, seldom) → inversion : have we seen.|Negative adverb first → inversion: have we seen.
inversion|___ you require further information, please contact us.|Should|Would|Had|Were|Should + sujet + base = If you require (style formel).|Should + subject + base = If you require.
inversion|___ we known about the strike, we would have changed our plans.|Had|Have|Should|Were|Had + sujet + participe = If we had known (conditionnel 3).|Had + subject + participle = If we had known.
inversion|No sooner had he arrived ___ the phone rang.|than|when|then|that|No sooner … than = à peine … que.|No sooner … than.
subjonctif|The committee recommends that each employee ___ the training.|complete|completes|completed|will complete|Après recommend / suggest / insist / require that : base verbale (subjonctif), même avec « he/she ».|After recommend / suggest / require that → base form (subjunctive).
subjonctif|It is essential that the report ___ submitted on time.|be|is|was|will be|It is essential / vital / important that + base : be.|It is essential that + base form: be.
subjonctif|I wish I ___ more time to finish the project.|had|have|will have|would have|wish + prétérit = regret sur le présent (j'aimerais avoir).|wish + past simple = regret about the present.
subjonctif|I wish I ___ the offer last year.|had accepted|accepted|accept|would accept|wish + past perfect = regret sur le passé.|wish + past perfect = regret about the past.
subjonctif|It's time we ___ a decision.|made|make|will make|have made|It's (high) time + prétérit = il est temps que.|It's time + past simple.
subjonctif|I'd rather you ___ the files by email.|sent|send|will send|to send|would rather + quelqu'un + prétérit.|would rather + person + past simple.
causatif|We had the printer ___ yesterday.|repaired|repair|repairing|to repair|have something + participe = faire faire (par quelqu'un d'autre).|have something done = arrange for someone to do it.
causatif|The manager had his assistant ___ the hotel.|book|booked|to book|booking|have + quelqu'un + base = faire faire à quelqu'un.|have + person + base form.
causatif|She got her colleague ___ the slides.|to check|check|checked|checking|get + quelqu'un + to + base.|get + person + to + base.
causatif|They let the staff ___ early on Friday.|leave|to leave|leaving|left|let + quelqu'un + base (sans to).|let + person + base (no to).
causatif|The new software allows users ___ files faster.|to share|share|sharing|shared|allow / enable / encourage / ask + quelqu'un + to + base.|allow + person + to + base.
modaux|He ___ have left already; his coat is gone.|must|can't|should|would|Déduction sur le passé, quasi certaine : must have + participe.|Strong deduction about the past: must have + participle.
modaux|She ___ have sent the email; her computer was off.|can't|must|should|would|Impossibilité dans le passé : can't / couldn't have + participe.|Impossible in the past: can't have + participle.
modaux|You ___ better check the figures before the meeting.|had|would|should|have|had better + base = ferais mieux de.|had better + base = should.
modaux|Staff ___ to wear badges at all times.|are supposed|suppose|are supposing|supposed|be supposed to = être censé.|be supposed to = be expected to.
modaux|You ___ finish today; Friday is fine.|needn't|mustn't|can't|shouldn't to|needn't = pas besoin. mustn't = interdit.|needn't = not necessary.
modaux|When I was young, I ___ swim every day.|would|will|was|use|would + base = habitude passée (comme used to).|would + base = past habit.
modaux|I'd rather ___ by train than by plane.|travel|to travel|travelling|travelled|would rather + base (+ than).|would rather + base form.
modaux|We ___ able to deliver the order next week.|will be|can|could be|are be|can n'a pas de futur : will be able to.|can has no future form: will be able to.
gerondif|The manager is considering ___ two new assistants.|hiring|to hire|hire|hired|consider + -ing.|consider + -ing.
gerondif|Would you mind ___ the window?|closing|to close|close|closed|mind + -ing.|mind + -ing.
gerondif|She is interested in ___ the marketing team.|joining|to join|join|joined|Après une préposition (in, at, of, about, without, before…) → -ing.|After a preposition → -ing.
gerondif|It is worth ___ the museum.|visiting|to visit|visit|visited|It's worth + -ing (ça vaut la peine de).|It's worth + -ing.
gerondif|There is no point ___ about it now.|worrying|to worry|worry|worried|There's no point (in) + -ing.|There's no point + -ing.
gerondif|They can't help ___ when they see the ad.|laughing|to laugh|laugh|laughed|can't help + -ing = ne pas pouvoir s'empêcher de.|can't help + -ing.
gerondif|I tried ___ the window, but it was stuck.|to open|opening|open|opened|try to = essayer de (faire un effort). try -ing = tester un moyen.|try to = make an effort; try -ing = experiment.
gerondif|I regret ___ you that your application was unsuccessful.|to inform|informing|inform|informed|regret to + verbe d'annonce = avoir le regret de. regret -ing = regretter d'avoir fait.|regret to inform = be sorry to announce.
gerondif|I remember ___ the contract, but I can't find it.|signing|to sign|sign|signed|remember -ing = se souvenir d'avoir fait.|remember -ing = recall a past action.
gerondif|Please remember ___ the lights before leaving.|to turn off|turning off|turn off|turned off|remember to = penser à faire.|remember to = not forget to do.
gerondif|After the break, the speaker went on ___ about sales.|talking|to talk|talk|talked|go on -ing = continuer la même chose. go on to = passer à autre chose.|go on -ing = continue the same thing.
gerondif|We are committed to ___ quality products.|providing|provide|provided|have provided|be committed to + -ing (to est une préposition).|be committed to + -ing.
gerondif|She objected to ___ on weekends.|working|work|worked|works|object to + -ing.|object to + -ing.
gerondif|The plan is too complicated ___.|to explain|explaining|explain|for explain|too + adjectif + to + base = trop … pour.|too + adjective + to + base.
gerondif|The room isn't big ___ for the whole team.|enough|too|so|such|adjectif + enough (après l'adjectif) = assez.|adjective + enough.
gerondif|We had ___ time to finish.|enough|too|so|very|enough + nom (avant le nom) = assez de.|enough + noun.
comparatif|The meeting was ___ interesting that nobody left.|so|such|too|very|so + adjectif + that = si … que.|so + adjective + that.
comparatif|It was ___ a long meeting that we missed lunch.|such|so|too|very|such (a) + adjectif + nom + that = un(e) tel(le) … que.|such (a) + adjective + noun + that.
comparatif|The more you practice, ___ you get.|the better|the best|better|more good|the + comparatif, the + comparatif = plus …, plus ….|the + comparative, the + comparative.
comparatif|This model costs twice ___ the old one.|as much as|more than|as many as|so much as|twice / three times as much as = deux fois plus que.|twice as much as.
comparatif|This is by far the ___ option.|cheapest|cheaper|more cheap|most cheap|by far + superlatif.|by far + superlative.
comparatif|Of the two proposals, the second is the ___.|better|best|good|more good|Entre deux éléments, l'anglais soigné utilise le comparatif : the better.|Between two items, formal English uses the comparative.
comparatif|Sales were ___ than expected.|worse|worst|more bad|badder|bad / worse / the worst (irrégulier).|bad / worse / worst.
comparatif|The new office is ___ from the station than the old one.|farther|farer|more far|farthest|far / farther (further) / the farthest.|far / farther / farthest.
comparatif|This printer is ___ expensive than that one.|less|fewer|least|lower|less + adjectif = moins … que.|less + adjective + than.
comparatif|Our results are ___ as good as last year's.|almost|most|mostly|more|almost as … as = presque aussi … que. mostly = surtout.|almost as … as.
adverbes|She works very ___.|hard|hardly|hardy|harder than|hard = dur (adverbe identique à l'adjectif). hardly = à peine !|hard = with effort. hardly = barely.
adverbes|We ___ have time to eat lunch.|hardly|hard|harder|hardest|hardly = à peine (sens négatif).|hardly = almost not.
adverbes|Have you seen Mr. Cole ___?|lately|late|later|latest|lately = récemment. late = en retard / tard.|lately = recently.
adverbes|The project is ___ finished.|nearly|near|nearby|nearest|nearly = presque. near = près.|nearly = almost.
adverbes|She is a ___ respected engineer.|highly|high|higher|height|highly = très (highly recommended). high = haut.|highly = very much.
adverbes|He speaks English very ___.|well|good|best|goodly|good = adjectif, well = adverbe.|good is an adjective, well is an adverb.
adverbes|She ___ arrives late.|rarely|rare|rarity|rarer|Adverbe de fréquence avant le verbe principal (après be).|Frequency adverb before the main verb.
adverbes|The results were ___ better than expected.|considerably|considerable|consider|consideration|Adverbe devant un comparatif : considerably / significantly better.|Adverb before a comparative.
adjectifs|The presentation was very ___.|interesting|interested|interest|interestingly|Une chose qui suscite l'intérêt → -ing.|Thing that causes interest → -ing.
adjectifs|The customers were ___ with the service.|satisfied|satisfying|satisfy|satisfaction|Personnes qui ressentent → -ed (satisfied with).|People feeling it → -ed.
adjectifs|We were ___ by the poor results.|disappointed|disappointing|disappoint|disappointment|Ce qu'on ressent → -ed + by.|Feeling → -ed.
adjectifs|It was a ___ day for the whole team.|tiring|tired|tire|tiredness|Une journée qui fatigue → tiring.|A day that makes you tired → tiring.
adjectifs|We need a ___ meeting room.|larger|more large|largest|large more|large → larger (comparatif court).|large → larger.
adjectifs|They organized a ___ workshop.|two-day|two-days|two days|two day's|Adjectif composé avec nombre : pas de -s (a two-day workshop, a five-star hotel).|Compound adjective with a number: no -s.
adjectifs|The software is easy ___.|to use|using|use|for use|adjectif + to + base (easy to use, difficult to read).|adjective + to + base.
adjectifs|She is capable ___ leading the team.|of|to|for|at|capable of + -ing. Aussi : aware of, afraid of, proud of.|capable of + -ing.
adjectifs|The store is ___ to the station.|close|closed|closing|closely|close to = proche de.|close to = near.
articles|___ unemployment rate fell last month.|The|A|An|—|The + nom précisé (le taux de chômage).|The + specific noun.
articles|He has ___ MBA from a top school.|an|a|the|—|an devant un son voyelle : an MBA (« èm »), an hour. a devant un son consonne : a university.|an before a vowel sound: an MBA.
articles|___ information you sent was very useful.|The|An|A|Many|information est indénombrable : jamais « an information ». Ici précisé → the.|information is uncountable: never « an information ».
articles|She works as ___ accountant.|an|a|the|—|Métier : a / an + nom (an accountant).|Job: a / an + noun.
quantite|Could you give me ___ advice?|some|an|many|a few|advice est indénombrable → some advice (jamais an advice, advices).|advice is uncountable → some advice.
quantite|There are ___ chairs left; please hurry.|a few|a little|little|much|a few = quelques (sens positif). few = peu (négatif).|a few = some; few = not many.
quantite|We still have ___ money in the budget.|a little|a few|few|many|a little = un peu de (positif), indénombrable.|a little = some (uncountable).
quantite|___ of the employees agreed with the change.|Most|Most of|Almost|The most|most of + the/my… + nom ; most + nom sans the (most employees).|most of the + noun; most + noun without the.
quantite|___ employees attended the training.|Most|Most of|Almost|Mostly|most + nom sans article = la plupart des.|most + noun = the majority.
quantite|There were ___ people than expected.|fewer|less|little|least|fewer + pluriel dénombrable. less + indénombrable.|fewer + countable plural; less + uncountable.
quantite|___ of my colleagues speak Spanish; they all studied in Madrid.|All|Every|Each|Any|all of + pluriel = tous. every ne s'emploie pas avec of.|all of + plural; every is never followed by of.
quantite|There isn't ___ coffee left.|any|some|no|none|Phrase négative ou question → any.|Negative or question → any.
quantite|___ of the solutions worked, so we called an expert.|None|No|Nothing|Neither of three|none of = aucun (parmi plus de deux).|none of = not one (of more than two).
quantite|We hired ___ new staff this year.|several|much|a little|every|several + pluriel = plusieurs.|several + plural.
quantite|Hundreds ___ visitors came to the fair.|of|—|from|with|hundreds of (sans nombre précis). Mais « two hundred visitors » (sans -s ni of).|hundreds of; but two hundred visitors.
prepositions|The store is open ___ 9 a.m. to 6 p.m.|from|since|at|by|from … to = de … à.|from … to.
prepositions|Please reply ___ five working days.|within|during|since|until|within = dans un délai de.|within = inside a time limit.
prepositions|The museum is open ___ the year.|throughout|through|during all|along|throughout = tout au long de.|throughout = during the whole.
prepositions|___ to the meeting, please read the agenda.|Prior|Before|Previous|Ahead|prior to = avant (formel).|prior to = before.
prepositions|The bank is ___ the post office and the pharmacy.|between|among|across|through|between deux éléments.|between two things.
prepositions|We drove ___ the tunnel.|through|across|along|over|through = à travers (un volume : tunnel, forêt).|through = inside from one end to the other.
prepositions|He walked ___ the street to the café.|across|through|along|over|across = d'un côté à l'autre (surface).|across = from one side to the other.
prepositions|___ the CEO, three directors attended.|Besides|Beside|Except|Between|besides = en plus de. beside = à côté de.|besides = in addition to. beside = next to.
prepositions|Everyone came ___ Mr. Lopez, who was ill.|except|besides|beside|without of|except = sauf.|except = apart from.
prepositions|She is good ___ negotiating.|at|in|on|for|good at, bad at.|good at.
prepositions|He apologized ___ the delay.|for|of|about|to|apologize for something, to someone.|apologize for.
prepositions|We are looking forward ___ your visit.|to|for|at|of|look forward to.|look forward to.
adverbes|The price includes breakfast. Lunch is charged ___.|separately|separate|separation|separated|Adverbe après « is charged » (verbe passif).|Adverb after the passive verb.
prepositions|She was promoted ___ sales manager.|to|at|for|as|be promoted to + poste.|promoted to a position.
prepositions|The decision was made ___ behalf of the board.|on|in|at|by|on behalf of = au nom de.|on behalf of.
prepositions|He is in charge ___ the project.|of|for|with|about|in charge of.|in charge of.
prepositions|We succeeded ___ reducing costs.|in|to|at|on|succeed in + -ing.|succeed in + -ing.
prepositions|The meeting has been rescheduled ___ Thursday.|for|at|until|since|reschedule / postpone for + date (ou to).|reschedule for a date.
connecteurs|The shop was closed; ___, we went home.|therefore|however|although|despite|therefore = donc (conséquence).|therefore = as a result.
connecteurs|___ his experience, he did not get the job.|In spite of|Although|Even though|However|in spite of + nom = malgré.|in spite of + noun.
connecteurs|She stayed late ___ she could finish the report.|so that|in order to|so as|because of|so that + sujet + verbe = pour que.|so that + clause.
connecteurs|He left early ___ miss the traffic.|so as not to|so that not|in order not|for not|so as not to / in order not to + base = pour ne pas.|so as not to + base.
connecteurs|Take an umbrella ___ it rains.|in case|unless|whereas|so that|in case = au cas où (précaution).|in case = as a precaution.
connecteurs|You can borrow my car ___ you drive carefully.|as long as|unless|whereas|in case|as long as / provided that = à condition que.|as long as = on condition that.
connecteurs|Sales rose in Europe, ___ they fell in Asia.|whereas|so|unless|therefore|whereas / while = tandis que (contraste).|whereas = in contrast.
connecteurs|___ the bad weather, the event was cancelled.|Due to|Because|Although|Despite|due to / owing to + nom = en raison de.|due to + noun.
connecteurs|___ you finish, send me the file.|Once|Until|Unless|Whereas|once = une fois que (+ présent pour le futur).|once = as soon as.
connecteurs|We will wait ___ the manager arrives.|until|by|during|while|until + proposition = jusqu'à ce que.|until + clause.
connecteurs|___ it is expensive, the course is worth it.|Even though|Despite|In spite|However|even though = même si (fait réel) + sujet + verbe.|even though + clause.
connecteurs|We will go ahead ___ the board approves or not.|whether|if|unless|either|whether … or not = que … ou non.|whether … or not.
connecteurs|The software is cheap and, ___, easy to use.|moreover|however|otherwise|whereas|moreover = de plus.|moreover = in addition.
connecteurs|Prices rose sharply. ___, demand stayed high.|Nevertheless|Therefore|Moreover|Because|nevertheless = néanmoins (opposition).|nevertheless = however.
connecteurs|___ to the brochure, the hotel has a pool.|According|Regarding|Due|Thanks|according to = selon.|according to.
temps|I ___ here for three years by next June.|will have worked|will work|have worked|had worked|by next June + durée → future perfect : will have worked.|by + future time → future perfect.
temps|She ___ for two hours when the client finally arrived.|had been waiting|has been waiting|was waited|waits|Durée avant un moment passé → past perfect continu.|Duration up to a past moment → past perfect continuous.
temps|I ___ this book for a week and I'm only on page 50.|have been reading|read|had read|am reading since|Action qui dure jusqu'à maintenant (for a week) → present perfect continu.|Ongoing action up to now → present perfect continuous.
temps|At 10 a.m. tomorrow, I ___ the presentation.|will be giving|will give|give|gave|À un moment précis du futur, action en cours → futur continu.|In progress at a future moment → future continuous.
temps|I ___ in London when I was a student.|used to live|use to live|am used to living|was used to live|used to + base = habitude passée terminée.|used to + base = past habit.
temps|She is getting used to ___ in English.|working|work|worked|works|get used to + -ing = s'habituer à.|get used to + -ing.
temps|This is the first time I ___ to Japan.|have been|went|am|was going|This is the first time + present perfect.|This is the first time + present perfect.
temps|How long ___ the company?|have you worked for|do you work for|did you work|are you working|How long … ? (durée jusqu'à maintenant) → present perfect.|How long … up to now → present perfect.
temps|He ___ the report yet.|hasn't finished|didn't finish|doesn't finish|isn't finishing|yet en fin de phrase négative → present perfect.|yet → present perfect.
temps|I ___ the CEO at the conference last week.|met|have met|had met|meet|last week → prétérit.|last week → past simple.
temps|The conference ___ place every year in Paris.|takes|is taking|took|has taken|Habitude (every year) → présent simple.|Regular event → present simple.
temps|I ___ you as soon as I get the results.|will call|call|would call|called|Proposition principale au futur, subordonnée (as soon as) au présent.|Main clause in the future, time clause in the present.
temps|She ___ the company in 2015 and still works there.|joined|has joined|had joined|joins|Date précise (in 2015) → prétérit, même si la situation continue.|Specific date → past simple.
temps|By the end of the week, the team ___ all the interviews.|will have conducted|has conducted|conducted|is conducting|By the end of … (futur) → future perfect.|By the end of (future) → future perfect.
passif|The new policy ___ next month.|will be introduced|will introduce|is introducing|introduces|Sujet qui subit + futur → will be + participe.|Future passive.
passif|The contract ___ yet.|hasn't been signed|hasn't signed|didn't sign|isn't signing|Passif au present perfect : has been + participe.|Present perfect passive.
passif|All visitors must ___ at the front desk.|be registered|register by|to register|registering|Modal + passif : must be + participe.|Modal passive: must be + participle.
passif|The CEO is said ___ the company next year.|to be leaving|that he leaves|leaving|leave|be said / thought / believed to + base = on dit que.|be said to + base.
passif|The meeting room is ___ cleaned right now.|being|been|be|to be|Passif progressif : is being cleaned.|Passive continuous: is being cleaned.
passif|The documents need ___ before Friday.|to be signed|to sign|signing them|be signed|need to be + participe (ou need + -ing).|need to be + participle.
passif|My bag got ___ at the airport.|stolen|stole|steal|stealing|get + participe = passif familier.|get + participle = informal passive.
vocab|Please ___ me to call the supplier tomorrow.|remind|remember|recall|memorize|remind someone to = rappeler à quelqu'un. remember = se souvenir.|remind someone to.
vocab|The company ___ a profit of two million euros.|made|did|took|had|make a profit / a decision / an effort / a mistake.|make a profit.
vocab|She ___ business with clients in Asia.|does|makes|takes|has|do business / a job / research / your best.|do business.
vocab|Can I ___ a look at the report?|take|make|do|get|take a look / a break / a seat / part in.|take a look.
vocab|He ___ his job to start his own company.|quit|stopped of|left from|resigned from his|quit / leave a job ; resign from a position.|quit a job.
vocab|The thieves ___ the bank last night.|robbed|stole|took off|thieved|rob a place or a person ; steal an object.|rob a place; steal an object.
vocab|She ___ $500 a week.|earns|wins|gains|gets paid of|earn money (by working). win a prize.|earn money.
vocab|Please ___ the documents on my desk.|lay|lie|lain|laid down|lay (poser) + objet. lie (être allongé) sans objet.|lay + object; lie without object.
vocab|We need a more ___ solution; this one costs too much.|economical|economic|economy|economics|economical = économique, pas cher. economic = de l'économie.|economical = not expensive.
vocab|The personnel department handles ___ files.|personnel|personal|personally|person|personnel = le personnel (RH). personal = personnel, privé.|personnel = staff; personal = private.
vocab|Please ___ the meeting; it's important.|attend|assist|go|participate|attend a meeting = assister à. assist = aider.|attend = be present at.
vocab|We had to ___ the event because of the strike.|cancel|delete|remove|abolish|cancel an event / an order.|cancel an event.
vocab|The firm ___ 200 people.|employs|works|hires of|engages for|employ = employer (avoir comme salariés).|employ = have as workers.
vocab|Please fill ___ the form.|out|up|on|of|fill out / fill in a form = remplir.|fill out a form.
vocab|The flight was ___ because of fog.|delayed|late|postponed for|retarded|be delayed = être retardé.|be delayed.
vocab|The CEO will ___ the new strategy tomorrow.|unveil|unveil of|discover|uncover of|unveil = dévoiler (présenter officiellement).|unveil = present publicly.
vocab|We are seeking a candidate with strong communication ___.|skills|abilities of|competents|knowledges|skills = compétences. knowledge est indénombrable (jamais knowledges).|skills = abilities.
vocab|Your ___ will be processed within 48 hours.|application|appliance|applicant|apply|application = candidature, demande. appliance = appareil ménager.|application = request.
vocab|The ___ for this job is 32,000 euros a year.|salary|wage|fee|fare|salary = salaire annuel. fare = prix d'un billet. fee = frais.|salary = yearly pay.
vocab|The train ___ is 25 euros.|fare|fee|fair|price of|fare = prix du transport. fair = foire, salon.|fare = ticket price.
vocab|We will exhibit our products at the trade ___.|fair|fare|fee|feast|trade fair = salon professionnel.|trade fair = exhibition.
vocab|All the money was ___ to charity.|donated|given back|refunded|contributed of|donate = faire un don.|donate = give to charity.
`;
const BANK2 = BANK2_RAW.trim().split("\n").map(l => l.split("|")).filter(p => p.length === 8);

/* Questions de cours n°2 — format : thème|question fr|question en|bonne|faux1|faux2|faux3|explication fr|explication en */
const RULES2_RAW = `
correlatifs|« either … or » veut dire :|« either … or » means:|soit … soit|ni … ni|à la fois … et|non seulement … mais aussi|either A or B = l'un ou l'autre.|either A or B = one or the other.
correlatifs|« neither … nor » veut dire :|« neither … nor » means:|ni … ni|soit … soit|les deux|si … ou non|Neither John nor Ann came.|Neither John nor Ann came.
correlatifs|Avec « neither A nor B », le verbe s'accorde avec :|With « neither A nor B », the verb agrees with:|B (le plus proche)|A|toujours le pluriel|toujours le singulier|Neither the manager nor the assistants were there.|Neither the manager nor the assistants were there.
correlatifs|« both A and B » prend un verbe :|« both A and B » takes a verb in the:|pluriel|singulier|au choix|au passif|Both Tom and Lisa are late.|Both Tom and Lisa are late.
correlatifs|« Moi non plus » (I don't like it.) se dit :|« Me neither » after « I don't like it » is:|I don't either / Neither do I|I don't too|So do I|I do neither|either en fin de phrase négative, ou Neither + auxiliaire + sujet.|either at the end of a negative, or Neither + auxiliary + subject.
correlatifs|« Moi aussi » (I like it.) se dit :|« Me too » after « I like it » is:|So do I / I do too|Neither do I|I do either|So I do|so + auxiliaire + sujet, ou too.|so + auxiliary + subject, or too.
correlatifs|« whether … or not » veut dire :|« whether … or not » means:|que … ou non / si … ou non|ni … ni|ou bien|même si|I don't know whether he'll come or not.|I don't know whether he'll come or not.
correlatifs|« not only … but also » : si « Not only » est en début de phrase :|If « Not only » starts the sentence:|on inverse sujet et auxiliaire|rien ne change|on met un nom|on met -ing|Not only did they win, but they also…|Not only did they win, but they also…
accord|« The number of » + pluriel prend un verbe au :|« The number of » + plural takes a:|singulier|pluriel|futur|passif|The number of visitors is rising.|The number of visitors is rising.
accord|« A number of » + pluriel prend un verbe au :|« A number of » + plural takes a:|pluriel|singulier|prétérit|infinitif|A number of visitors are waiting.|A number of visitors are waiting.
accord|« everyone, everybody, nobody » prennent un verbe au :|« everyone, nobody » take a:|singulier|pluriel|au choix|passif|Everyone is here.|Everyone is here.
accord|« news, information, advice, equipment » sont :|« news, information, advice, equipment » are:|indénombrables (singulier)|pluriels|dénombrables|des verbes|The news is good. Some advice.|The news is good. Some advice.
accord|« One of the managers ___ » :|« One of the managers ___ »:|is|are|were all|have|one of + pluriel → verbe au singulier.|one of + plural → singular verb.
accord|« police, people, staff » (en général) prennent :|« police, people » usually take:|un verbe au pluriel|un verbe au singulier|un article an|-s|The police are investigating. People are…|The police are investigating.
pronoms|« its » ou « it's » pour « son logo » (the company … logo) ?|« its » or « it's » for possession?|its|it's|its'|it is|its = possessif. it's = it is / it has.|its = possessive; it's = it is.
pronoms|« by himself » veut dire :|« by himself » means:|tout seul|lui-même (insistance seulement)|par lui|avec lui|by + réfléchi = seul, sans aide.|by + reflexive = alone.
pronoms|« each other » exprime :|« each other » expresses:|la réciprocité (l'un l'autre)|la possession|le réfléchi seul|la quantité|They help each other.|They help each other.
pronoms|Le pronom possessif de « they » est :|The possessive pronoun for « they » is:|theirs|their|them|their's|mine, yours, his, hers, ours, theirs (jamais d'apostrophe).|Possessive pronouns never take an apostrophe.
pronoms|« who's » veut dire :|« who's » means:|who is / who has|whose|whom|which is|whose = à qui / dont. who's = who is.|who's = who is; whose = possession.
relatifs|Dans une relative entre virgules (non déterminative), on n'utilise jamais :|In a non-defining clause (with commas), never use:|that|who|which|whose|Paris, which is…, Mr. Lee, who…|Paris, which… / Mr. Lee, who…
relatifs|Après une préposition (with, to, for…), on utilise :|After a preposition, use:|whom / which|that|who|what|the person with whom… the tool with which…|with whom / with which.
relatifs|« where » remplace :|« where » replaces:|in which (un lieu)|who|whose|when|the city where = the city in which.|the city where = in which.
relatifs|« whatever » veut dire :|« whatever » means:|quoi que ce soit / tout ce que|qui que ce soit|où que|quand que|Take whatever you need.|Take whatever you need.
relatifs|« whoever » veut dire :|« whoever » means:|quiconque, toute personne qui|tout ce que|n'importe où|à qui|Whoever arrives first opens the office.|Whoever arrives first opens the office.
relatifs|On peut supprimer le pronom relatif quand il est :|You can omit the relative pronoun when it is:|complément (the report I wrote)|sujet|après une virgule|whose|The report (that) I wrote. Pas quand il est sujet.|The report (that) I wrote; not when it is the subject.
discours|« tell » s'emploie :|« tell » is used:|avec une personne (tell me)|sans personne|avec « to » obligatoire|seulement au passé|tell someone something. say something (to someone).|tell + person; say (to someone).
discours|Au discours indirect au passé, « will » devient :|In reported speech (past), « will » becomes:|would|will|shall|was|He said he would call.|He said he would call.
discours|Au discours indirect au passé, le présent devient :|In reported speech (past), the present becomes:|le prétérit|le futur|le present perfect|reste au présent|« I am tired » → He said he was tired.|« I am tired » → He said he was tired.
discours|Question indirecte : « Do you know where … ? »|Indirect question: « Do you know where … ? »|where the bank is|where is the bank|where does the bank|where the bank does|Pas d'inversion ni de do dans une question indirecte.|No inversion and no do in an indirect question.
discours|Un « question tag » après « He is late » :|Question tag after « He is late »:|isn't he?|is he?|doesn't he?|didn't he?|Affirmatif → tag négatif, même auxiliaire.|Positive sentence → negative tag.
inversion|Après « Never / Rarely / Seldom » en début de phrase :|After « Never / Rarely / Seldom » at the start:|inversion auxiliaire + sujet|rien|-ing|to + base|Rarely have we seen such results.|Rarely have we seen such results.
inversion|« Hardly … when » et « No sooner … than » veulent dire :|« Hardly … when / No sooner … than » mean:|à peine … que|non seulement … mais|ni … ni|plus … plus|No sooner had I arrived than it rained.|As soon as I arrived, it rained.
inversion|« Were I you » équivaut à :|« Were I you » means:|If I were you|I was you|If you were me|When I was you|Inversion formelle du conditionnel 2.|Formal inversion of type 2.
subjonctif|Après « suggest / recommend / insist / require that », le verbe est :|After « suggest / recommend that », the verb is:|à la base (sans -s)|au futur|au prétérit|en -ing|I suggest that he call the client.|I suggest that he call the client.
subjonctif|« I wish I had more time » exprime :|« I wish I had more time » expresses:|un regret sur le présent|un regret sur le passé|un ordre|un futur|wish + prétérit = présent. wish + had + participe = passé.|wish + past = present regret.
subjonctif|« If only I had known! » exprime :|« If only I had known! » expresses:|un regret sur le passé|un souhait futur|un conseil|une habitude|If only = si seulement.|If only = I wish.
subjonctif|« It's time we left » : après « It's time », on met :|After « It's time we… », use:|le prétérit|le présent|le futur|-ing|It's time we went.|It's time we went.
subjonctif|« I'd rather you didn't smoke » : après « would rather + personne », on met :|After « would rather + person », use:|le prétérit|la base|to + base|-ing|I'd rather you stayed.|I'd rather you stayed.
causatif|« I had my car repaired » veut dire :|« I had my car repaired » means:|J'ai fait réparer ma voiture|J'ai réparé ma voiture|Ma voiture était réparée avant|Je dois réparer ma voiture|have + objet + participe = faire faire.|have something done = someone did it for me.
causatif|« make » + quelqu'un + :|« make » + person + :|base verbale (make him wait)|to + base|-ing|participe|make / let + base. Au passif : He was made to wait.|make / let + base form.
causatif|« get » + quelqu'un + :|« get » + person + :|to + base (get him to sign)|base seule|-ing|participe|get someone to do = convaincre de faire.|get someone to do.
causatif|« allow, advise, encourage, ask, require » + quelqu'un + :|« allow, ask, require » + person + :|to + base|base seule|-ing|that|They allowed us to leave.|They allowed us to leave.
modaux|« must have done » exprime :|« must have done » expresses:|une déduction quasi certaine sur le passé|une obligation passée|un reproche|une impossibilité|He must have forgotten.|He must have forgotten.
modaux|« can't have done » exprime :|« can't have done » expresses:|une impossibilité dans le passé|une capacité passée|une permission|une obligation|She can't have seen it.|She can't have seen it.
modaux|« may have / might have done » exprime :|« might have done » expresses:|une possibilité dans le passé|une certitude|un ordre|une habitude|He might have missed the train.|He might have missed the train.
modaux|« needn't » veut dire :|« needn't » means:|pas besoin de|interdit|impossible|obligatoire|You needn't come = you don't have to.|You needn't come.
modaux|« had better » + :|« had better » + :|base verbale (sans to)|to + base|-ing|participe|You'd better hurry.|You'd better hurry.
modaux|« be supposed to » veut dire :|« be supposed to » means:|être censé|supposer|être obligé par la loi|avoir l'habitude|The train is supposed to arrive at 5.|The train is supposed to arrive at 5.
modaux|Le futur de « can » est :|The future of « can » is:|will be able to|will can|can will|shall can|can n'a pas de futur.|can has no future form.
modaux|« would » peut exprimer une habitude passée :|« would » can express a past habit:|Vrai (When I was young, I would…)|Faux|Seulement au futur|Seulement au conditionnel|would = used to pour des actions répétées (pas pour des états).|would = used to for repeated actions.
gerondif|« try to do » / « try doing » :|« try to do » vs « try doing »:|faire un effort / tester un moyen|c'est pareil|tester / faire un effort|réussir / échouer|Try to relax. Try restarting the computer.|Try to relax. Try restarting the computer.
gerondif|« regret to inform you » veut dire :|« regret to inform you » means:|avoir le regret d'annoncer|regretter d'avoir informé|refuser d'informer|oublier d'informer|regret to + annonce. regret -ing = regretter le passé.|regret to = be sorry to announce.
gerondif|« go on doing » / « go on to do » :|« go on doing » vs « go on to do »:|continuer / passer ensuite à|c'est pareil|partir / rester|commencer / finir|He went on talking. He went on to discuss prices.|continue / move on to.
gerondif|« It's worth » + :|« It's worth » + :|-ing|to + base|base|participe|It's worth visiting.|It's worth visiting.
gerondif|« can't help » + :|« can't help » + :|-ing (ne pas pouvoir s'empêcher)|to + base|base|participe|I can't help laughing.|I can't help laughing.
gerondif|« too » + adjectif + :|« too » + adjective + :|to + base|-ing|that|for -ing|too heavy to carry.|too heavy to carry.
gerondif|« enough » se place :|Where does « enough » go?|après l'adjectif, avant le nom|toujours avant|toujours après|en fin de phrase seulement|big enough / enough money.|after an adjective, before a noun.
gerondif|« be used to » / « used to » :|« be used to » vs « used to »:|avoir l'habitude de (+ -ing) / avant je… (+ base)|c'est pareil|habitude future / passée|utiliser / avoir utilisé|I'm used to working late. I used to smoke.|be used to + -ing; used to + base.
gerondif|« need » au sens passif (Le toit a besoin d'être réparé) :|Passive meaning of « need »:|needs repairing / needs to be repaired|needs repair it|needs to repairing|need be repair|The roof needs repairing.|The roof needs repairing.
gerondif|Après « suggest », on ne dit jamais :|After « suggest », never say:|suggest him to go|suggest going|suggest that he go|suggest that he should go|suggest + -ing ou that + sujet + base.|suggest + -ing or that + clause.
comparatif|« so » ou « such » devant un adjectif seul ?|« so » or « such » before an adjective alone?|so|such|such a|so a|so + adjectif ; such (a) + adjectif + nom.|so + adjective; such (a) + adjective + noun.
comparatif|« The more … the more » veut dire :|« The more … the more » means:|plus … plus|le plus … le plus|moins … moins|autant … autant|The sooner, the better.|The sooner, the better.
comparatif|Comparatif de « good » :|Comparative of « good »:|better|gooder|more good|best|good / better / best.|good / better / best.
comparatif|Comparatif de « bad » :|Comparative of « bad »:|worse|badder|worst|more bad|bad / worse / worst.|bad / worse / worst.
comparatif|« far » a deux comparatifs :|« far » has two comparatives:|farther / further|farer / furthest|more far / most far|fartherest|further = aussi « supplémentaire » (further information).|further also means « additional ».
comparatif|Pour renforcer un comparatif, on ne dit pas :|To intensify a comparative, you can't use:|very|much|far|a lot|much / far / a lot / even better ; jamais « very better ».|much / far better; never « very better ».
comparatif|« twice as … as » veut dire :|« twice as … as » means:|deux fois plus … que|deux fois moins|aussi … que|plus … que|twice as expensive as.|twice as expensive as.
comparatif|Adjectifs de 2 syllabes en -y (busy, easy) :|Two-syllable adjectives ending in -y:|-ier / -iest|more / most|-yer / -yest|-er sans changement|busy → busier → the busiest.|busy → busier → busiest.
adverbes|« hardly » veut dire :|« hardly » means:|à peine|durement|difficile|dur|hard = dur ; hardly = à peine (sens négatif).|hardly = almost not.
adverbes|« lately » veut dire :|« lately » means:|récemment|tard|en retard|plus tard|late = tard ; lately = récemment.|lately = recently.
adverbes|« nearly » veut dire :|« nearly » means:|presque|près|proche|à côté|near = près ; nearly = presque.|nearly = almost.
adverbes|« highly » veut dire :|« highly » means:|très, hautement|haut|en hauteur|plus haut|highly recommended.|highly = very.
adverbes|L'adverbe de « good » est :|The adverb of « good » is:|well|goodly|good|better|He plays well.|He plays well.
adverbes|Place de « always, often, never » :|Position of « always, often, never »:|avant le verbe principal, après be|en fin de phrase|avant le sujet|après le complément|She always arrives early. He is never late.|before the main verb, after be.
adverbes|« fast, hard, late, early » comme adverbes :|« fast, hard, late, early » as adverbs:|ne prennent pas -ly|prennent -ly|n'existent pas|se mettent au pluriel|He works hard. She drives fast.|They don't take -ly.
adjectifs|« a two-hour meeting » : pourquoi pas de -s à hour ?|Why no -s in « a two-hour meeting »?|un adjectif composé ne prend pas de pluriel|c'est une faute|hour est indénombrable|on l'enlève toujours|a five-star hotel, a ten-dollar bill.|Compound adjectives are never plural.
adjectifs|Personne qui ressent : -ed ou -ing ?|A person who feels it: -ed or -ing?|-ed (interested)|-ing (interesting)|les deux|aucun|I'm interested. It's interesting.|I'm interested. It's interesting.
adjectifs|Ordre des adjectifs :|Adjective order:|opinion, taille, âge, couleur, origine, matière|couleur, taille, opinion|au hasard|matière, opinion, taille|a nice small old red Italian leather bag.|opinion, size, age, color, origin, material.
articles|« an » se met devant :|« an » goes before:|un son voyelle (an hour, an MBA)|une lettre voyelle (an university)|toutes les consonnes|les pluriels|a university (« you »), an hour (h muet).|Sound, not spelling.
articles|On met « the » :|We use « the »:|devant un nom précis ou unique|devant tous les noms|jamais devant un superlatif|devant les noms au sens général|the CEO, the best, the sun. Sens général : Life is hard.|specific or unique nouns.
articles|Instruments et sports :|Instruments and sports:|play the piano / play tennis|play piano / play the tennis|the pour les deux|rien pour les deux|Instruments : the. Sports : rien.|Instruments: the; sports: no article.
quantite|« a few » / « few » :|« a few » vs « few »:|quelques (positif) / peu (négatif)|c'est pareil|peu / beaucoup|un seul / aucun|I have a few friends (bien). Few people came (dommage).|a few = some; few = not many.
quantite|« a little » s'utilise avec :|« a little » is used with:|un indénombrable|un pluriel|un singulier dénombrable|un verbe seul|a little time, a little money.|uncountable nouns.
quantite|« fewer » / « less » :|« fewer » vs « less »:|dénombrable / indénombrable|indénombrable / dénombrable|pareil|plus / moins|fewer cars, less traffic.|fewer + countable, less + uncountable.
quantite|« most » ou « most of » devant « the employees » ?|« most » or « most of » before « the employees »?|most of|most|the most|almost|most of the employees ; most employees.|most of the + noun; most + noun.
quantite|« every » peut être suivi de « of » :|Can « every » be followed by « of »?|Non (every one of / each of)|Oui|Seulement au pluriel|Seulement avec all|each of the… / every one of the…|No: each of / every one of.
quantite|« none of » s'utilise :|« none of » is used:|pour plus de deux (aucun)|pour deux|devant un nom sans the|comme verbe|None of the five solutions worked. Pour deux : neither.|For more than two; for two: neither.
quantite|« two hundred » ou « two hundreds » visitors ?|« two hundred » or « two hundreds »?|two hundred|two hundreds|two hundreds of|two hundred of|Nombre précis : pas de -s. hundreds of = des centaines de.|Exact number: no -s.
quantite|Le pluriel de « advice » est :|The plural of « advice » is:|pas de pluriel (some advice / pieces of advice)|advices|advicies|an advices|Comme information, equipment, furniture, luggage.|Uncountable.
prepositions|« within » veut dire :|« within » means:|dans un délai de|pendant|depuis|jusqu'à|within 30 days.|within 30 days = before 30 days pass.
prepositions|« throughout » veut dire :|« throughout » means:|tout au long de / partout dans|à travers seulement|pendant une partie|après|throughout the year, throughout the country.|during the whole / everywhere in.
prepositions|« prior to » veut dire :|« prior to » means:|avant|après|pendant|à cause de|prior to the meeting = before.|prior to = before.
prepositions|« besides » / « beside » :|« besides » vs « beside »:|en plus de / à côté de|à côté de / en plus de|pareil|sauf / avec|Besides the CEO… / beside the door.|besides = in addition to; beside = next to.
prepositions|« between » / « among » :|« between » vs « among »:|entre deux / parmi plusieurs|parmi / entre|pareil|au-dessus / au-dessous|between A and B ; among the guests.|between two; among a group.
prepositions|« across » / « through » :|« across » vs « through »:|d'un côté à l'autre / à travers un volume|à travers / d'un côté à l'autre|pareil|le long de / au-dessus|across the street ; through the tunnel.|across a surface; through a space.
prepositions|« from … to » / « since » :|« from … to » vs « since »:|de … à (période) / depuis (point de départ)|depuis / de … à|pareil|pendant / jusqu'à|open from 9 to 5 ; since 2019.|from 9 to 5; since 2019.
prepositions|« in time » / « on time » :|« in time » vs « on time »:|à temps (assez tôt) / à l'heure (pile)|à l'heure / à temps|pareil|en retard / en avance|We arrived in time for the start ; the train left on time.|in time = early enough; on time = punctual.
prepositions|« at the end » / « in the end » :|« at the end » vs « in the end »:|à la fin (de qqch) / finalement|finalement / à la fin|pareil|au début / à la fin|at the end of the day ; in the end, we agreed.|at the end of = final point; in the end = finally.
connecteurs|« due to / owing to / because of » + :|« due to / because of » + :|un nom|sujet + verbe|to + base|une virgule|due to the strike.|due to + noun.
connecteurs|« so that » / « in order to » :|« so that » vs « in order to »:|+ sujet + verbe / + base|+ base / + sujet + verbe|pareil|+ -ing / + nom|so that we can…; in order to save…|so that + clause; in order to + base.
connecteurs|« in case » veut dire :|« in case » means:|au cas où (précaution)|si|à condition que|à moins que|Take a coat in case it gets cold.|as a precaution.
connecteurs|« provided that / as long as » veulent dire :|« provided that / as long as » mean:|à condition que|au cas où|bien que|tandis que|You can go provided that you finish.|on condition that.
connecteurs|« whereas / while » (contraste) veulent dire :|« whereas / while » (contrast) mean:|tandis que|parce que|donc|jusqu'à ce que|Sales rose here, whereas they fell there.|in contrast.
connecteurs|« even if » / « even though » :|« even if » vs « even though »:|même si (hypothèse) / même si (fait réel)|pareil|bien que / à cause de|si / donc|Even if it rains, we'll go. Even though it rained, we went.|hypothetical vs real fact.
connecteurs|« however » se place :|Where does « however » go?|en début de phrase + virgule (ou entre virgules)|devant un nom|après although|jamais en début|However, the price rose.|However, + clause.
connecteurs|« otherwise » veut dire :|« otherwise » means:|sinon|cependant|de plus|donc|Hurry, otherwise we'll miss the train.|or else.
connecteurs|« once » (conjonction) veut dire :|« once » (conjunction) means:|une fois que|une fois (seulement)|un jour|jamais|Once you finish, call me.|as soon as.
connecteurs|« thanks to » s'utilise pour :|« thanks to » is used for:|une cause positive|une cause négative|une opposition|une condition|Thanks to the new system, we saved time.|a positive cause.
vocab|« make » ou « do » : … a decision, a mistake, a profit, an effort|« make » or « do »: … a decision, a mistake, a profit|make|do|take|have|make = créer, produire. do = activité, travail (do business, do research, do your best).|make = create; do = activity.
vocab|« do » ou « make » : … business, research, a favor, your best|« do » or « make »: … business, research, a favor|do|make|take|get|do business, do research, do someone a favor.|do business, do research.
vocab|« take » : … a break, a seat, part in, place|« take »: … a break, a seat, part in, place|take|make|do|have|take part in = participer à ; take place = avoir lieu.|take part in, take place.
vocab|« rise » ou « raise » avec un complément (… prices) ?|« rise » or « raise » with an object (… prices)?|raise|rise|arise|rose|raise + complément. rise sans complément (prices rose).|raise + object; rise without object.
vocab|« lie » ou « lay » avec un complément (… the files on the desk) ?|« lie » or « lay » with an object?|lay|lie|lied|lain|lay / laid / laid + objet. lie / lay / lain = être allongé.|lay + object; lie without.
vocab|« remember » / « remind » :|« remember » vs « remind »:|se souvenir / rappeler à quelqu'un|rappeler / se souvenir|pareil|oublier / penser|Remind me to call him.|remind someone to do.
vocab|« earn » / « win » :|« earn » vs « win »:|gagner (en travaillant) / gagner (un prix, un match)|pareil|perdre / gagner|dépenser / gagner|earn a salary ; win a contest.|earn money; win a prize.
vocab|« rob » / « steal » :|« rob » vs « steal »:|voler un lieu/une personne / voler un objet|pareil|emprunter / prêter|acheter / vendre|They robbed the bank and stole $5,000.|rob a place; steal a thing.
vocab|« bring » / « take » :|« bring » vs « take »:|apporter (vers ici) / emporter (vers là-bas)|pareil|prendre / donner|acheter / vendre|Bring me the file. Take this to the client.|bring here; take there.
vocab|« job » / « work » :|« job » vs « work »:|dénombrable (a job) / indénombrable (work)|pareil|indénombrable / dénombrable|un métier / un loisir|I have a job ; I have a lot of work (jamais « a work »).|a job; work (uncountable).
vocab|« historic » / « historical » :|« historic » vs « historical »:|important dans l'histoire / qui concerne l'histoire|pareil|ancien / moderne|faux / vrai|a historic day ; historical documents.|historic = important; historical = about history.
vocab|« sensible » en anglais veut dire :|« sensible » in English means:|raisonnable|sensible (émotif)|sensitive|sensuel|sensible = raisonnable ; sensitive = sensible.|sensible = reasonable.
vocab|« ancient » / « former » :|« ancient » vs « former »:|très vieux (antique) / ancien (précédent)|pareil|futur / passé|récent / vieux|ancient Rome ; my former boss.|ancient = very old; former = previous.
vocab|« achieve » veut dire :|« achieve » means:|réussir, atteindre|achever, finir|acheter|archiver|achieve a goal = atteindre un objectif. Finir = finish, complete.|achieve = succeed in reaching.
vocab|« pass an exam » veut dire :|« pass an exam » means:|réussir un examen|passer un examen|rater un examen|préparer un examen|take an exam = passer ; pass = réussir.|pass = succeed; take = sit.
vocab|« resume » (verbe) veut dire :|« resume » (verb) means:|reprendre|résumer|démissionner|consommer|résumer = summarize. Un CV = a résumé.|resume = continue after a pause.
vocab|« eventually » veut dire :|« eventually » means:|finalement|éventuellement|immédiatement|rarement|possibly = éventuellement.|eventually = in the end.
vocab|« actually » veut dire :|« actually » means:|en fait|actuellement|activement|exactement|currently = actuellement.|actually = in fact.
temps|Les 12 temps de l'anglais combinent :|The 12 English tenses combine:|passé/présent/futur × simple/continu/parfait/parfait continu|seulement présent et passé|3 temps et 2 modes|4 temps et 3 aspects|Ex. : future perfect continuous = will have been working.|time × aspect.
temps|Les verbes d'état (know, believe, own, need) :|State verbs (know, believe, own):|ne se mettent pas à la forme continue|se mettent toujours en -ing|n'ont pas de passé|sont irréguliers|I know (jamais I am knowing).|Not used in continuous forms.
temps|« This is the first time » + :|« This is the first time » + :|present perfect|présent simple|prétérit|futur|This is the first time I have been here.|This is the first time I have been here.
temps|« How long » + action qui dure encore :|« How long » + ongoing action:|present perfect (continu)|présent simple|prétérit|futur|How long have you worked here?|How long have you worked here?
temps|Futur continu (will be + -ing) :|Future continuous (will be + -ing):|action en cours à un moment futur|action finie avant le futur|habitude passée|ordre|This time tomorrow I'll be flying.|This time tomorrow I'll be flying.
temps|Past perfect continu (had been + -ing) :|Past perfect continuous:|durée avant un moment passé|action future|habitude présente|action en cours maintenant|She had been waiting for an hour when he arrived.|duration up to a past moment.
passif|Passif au present perfect :|Present perfect passive:|has been + participe|has being + participe|is been + participe|has be + participe|The order has been shipped.|has been + participle.
passif|Passif avec un modal :|Modal passive:|must be + participe|must been + participe|must to be + participe|must being + participe|It must be signed.|must be + participle.
passif|Passif en cours :|Passive in progress:|is being + participe|is been + participe|is be + participe|has being + participe|The room is being cleaned.|is being + participle.
passif|« He is said to be rich » veut dire :|« He is said to be rich » means:|On dit qu'il est riche|Il dit qu'il est riche|Il a été riche|Il sera riche|be said / believed / expected to + base.|People say he is rich.
`;
const RULES2 = RULES2_RAW.trim().split("\n").map(l => l.split("|")).filter(p => p.length === 9);

/* ===== Générateurs supplémentaires (variété infinie) ===== */
const ADJ = [ // base, comparatif, superlatif, court ?
  ["good","better","best",1],["bad","worse","worst",1],["far","farther","farthest",1],["cheap","cheaper","cheapest",1],["fast","faster","fastest",1],
  ["large","larger","largest",1],["high","higher","highest",1],["low","lower","lowest",1],["busy","busier","busiest",1],["easy","easier","easiest",1],
  ["early","earlier","earliest",1],["big","bigger","biggest",1],["expensive","more expensive","most expensive",0],["reliable","more reliable","most reliable",0],
  ["efficient","more efficient","most efficient",0],["convenient","more convenient","most convenient",0],["popular","more popular","most popular",0],
  ["profitable","more profitable","most profitable",0],["important","more important","most important",0],["successful","more successful","most successful",0]];
const NOUNS_C = ["employees","errors","applicants","chairs","customers","options","complaints","suppliers","meetings","seats"];
const NOUNS_U = ["information","advice","equipment","money","time","furniture","feedback","luggage","research","traffic","work","software"];
const PEOPLE = [["Mr. Kim","himself","him","his"],["Ms. Rossi","herself","her","hers"],["the interns","themselves","them","theirs"],["we","ourselves","us","ours"],["I","myself","me","mine"]];
const FEEL = [["interest","interested","interesting"],["bore","bored","boring"],["excite","excited","exciting"],["disappoint","disappointed","disappointing"],["satisfy","satisfied","satisfying"],["confuse","confused","confusing"],["surprise","surprised","surprising"],["tire","tired","tiring"],["amaze","amazed","amazing"],["encourage","encouraged","encouraging"],["frustrate","frustrated","frustrating"],["embarrass","embarrassed","embarrassing"]];
const DEP = [ // phrase avec ___, préposition, autres
  ["The final price depends ___ the quantity ordered.","on"],["You can rely ___ our team.","on"],["She applied ___ the position last week.","for"],
  ["All products must comply ___ EU standards.","with"],["Who is responsible ___ the budget?","for"],["Are you aware ___ the new policy?","of"],
  ["He is familiar ___ this software.","with"],["The firm specializes ___ online marketing.","in"],["The team consists ___ five engineers.","of"],
  ["Everyone is invited to participate ___ the survey.","in"],["We plan to invest ___ new machines.","in"],["Let's focus ___ the main issues.","on"],
  ["The client insisted ___ meeting in person.","on"],["The board approved ___ the new budget.","of"],["Small firms will benefit ___ the tax cut.","from"],
  ["The merger resulted ___ 200 job losses.","in"],["Exports account ___ 40% of our sales.","for"],["Our team deals ___ customer complaints.","with"],
  ["I agree ___ you on this point.","with"],["We congratulate you ___ your promotion.","on"],["Several customers complained ___ the delay.","about"],
  ["Who will pay ___ the repairs?","for"],["She is proud ___ her team.","of"],["We are short ___ staff this week.","of"],["The manual is available ___ request.","on"],
  ["Prices are subject ___ change.","to"],["Access is limited ___ employees.","to"],["The report is due ___ Friday.","by"],["He reported ___ the director.","to"],
  ["This offer is valid ___ new customers only.","for"],["She has been ___ business for ten years.","in"],["The goods are ___ stock.","in"],["Please arrive ___ time.","on"],
  ["The package is ___ its way.","on"],["Sales increased ___ 15%.","by"],["The rate rose ___ 2% to 3%.","from"]];
const ALL_PREPS = ["on","for","with","in","of","from","about","to","by","at"];
const NEG = [["possible","im"],["legal","il"],["regular","ir"],["responsible","ir"],["patient","im"],["polite","im"],["honest","dis"],["satisfied","dis"],["available","un"],["likely","un"],["efficient","in"],["accurate","in"],["appropriate","in"],["convenient","in"],["employed","un"],["legible","il"],["relevant","ir"],["mature","im"],["agree","dis"],["understand","mis"],["advantage","dis"],["necessary","un"],["expected","un"],["complete","in"],["formal","in"],["reliable","un"],["approve","dis"],["connect","dis"],["lead","mis"],["direct","in"]];
const OBJ_TO = ["allowed","asked","encouraged","advised","reminded","invited","required","expected","persuaded","told"];
const CAUS = [["repair","repaired","car"],["clean","cleaned","carpets"],["check","checked","accounts"],["paint","painted","office"],["translate","translated","website"],["print","printed","brochures"],["install","installed","new software"],["service","serviced","printer"]];

function gComparative() {
  const a = pick(ADJ), noun = pick(["results","prices","sales figures","new model","service","location"]);
  if (Math.random() < .5) {
    const wrong = a[3] ? ["more " + a[0], a[2], a[0]] : [a[0] + "er", a[2], a[0]];
    return Q("p5", "comparatif", `This year's ${noun} ${/s$/.test(noun) ? "are" : "is"} ___ than last year's.`, [a[1], ...wrong.map((w, i) => i === 1 ? "the " + w.replace(/^most /, "most ") : w)], 0,
      E(`<mark>than</mark> → comparatif. ${a[3] ? "Adjectif court : -er" : "Adjectif long : more + adjectif"}${["good","bad","far"].includes(a[0]) ? " (irrégulier !)" : ""} → <i>${a[1]}</i>.`,
        `<mark>than</mark> → comparative. ${a[3] ? "Short adjective: -er" : "Long adjective: more + adjective"} → <i>${a[1]}</i>.`), "than");
  }
  return Q("p5", "comparatif", `It is the ___ ${pick(["offer","supplier","option","location","quarter","product"])} we have ever had.`, [a[2], a[1], a[0], a[3] ? "most " + a[0] : a[0] + "est"], 0,
    E(`<mark>the … ever</mark> → superlatif : <i>the ${a[2]}</i>.`, `<mark>the … ever</mark> → superlative: <i>the ${a[2]}</i>.`), "ever");
}
function gQuantity() {
  const t = pick([1, 2, 3, 4]);
  if (t === 1) { const c = Math.random() < .5, n = c ? pick(NOUNS_C) : pick(NOUNS_U);
    return Q("p5", "quantite", `We don't have ___ ${n} left.`, c ? ["many", "much", "a little", "less"] : ["much", "many", "a few", "fewer"], 0,
      E(c ? `<i>${n}</i> est dénombrable (pluriel) → <b>many</b>.` : `<i>${n}</i> est indénombrable → <b>much</b>.`, c ? `<i>${n}</i> is countable → <b>many</b>.` : `<i>${n}</i> is uncountable → <b>much</b>.`), ""); }
  if (t === 2) { const c = Math.random() < .5, n = c ? pick(NOUNS_C) : pick(NOUNS_U);
    return Q("p5", "quantite", `There were ___ ${n} than last month.`, c ? ["fewer", "less", "little", "few"] : ["less", "fewer", "few", "many"], 0,
      E(c ? `Comparatif + dénombrable → <b>fewer</b>.` : `Comparatif + indénombrable → <b>less</b>.`, c ? `Comparative + countable → <b>fewer</b>.` : `Comparative + uncountable → <b>less</b>.`), "than"); }
  if (t === 3) { const c = Math.random() < .5, n = c ? pick(NOUNS_C) : pick(NOUNS_U);
    return Q("p5", "quantite", `How ___ ${n} do we need for the event?`, ["many", "much", "few", "little"], c ? 0 : 1,
      E(c ? `How many + dénombrable.` : `How much + indénombrable (${n}).`, c ? `How many + countable.` : `How much + uncountable.`), ""); }
  const c = Math.random() < .5, n = c ? pick(NOUNS_C) : pick(NOUNS_U);
  return Q("p5", "quantite", `Don't worry, we still have a ___ ${n}.`, c ? ["few", "little", "lot", "many"] : ["little", "few", "lot", "much"], 0,
    E(c ? `a few + dénombrable = quelques (sens positif).` : `a little + indénombrable = un peu de (sens positif).`, c ? `a few + countable = some.` : `a little + uncountable = some.`), "");
}
function gCorrelative() {
  const P = ["the manager","her assistant","the CEO","the CFO","Mr. Silva","Ms. Chen","the sales team","the legal department"];
  const [A, B] = shuffle(P).slice(0, 2), t = pick([1, 2, 3, 4]);
  if (t === 1) return Q("p5", "correlatifs", `___ ${A} or ${B} will present the results.`, ["Either", "Neither", "Both", "Whether"], 0, E(`<b>either … or</b> = l'un ou l'autre.`, `<b>either … or</b> = one or the other.`), "or");
  if (t === 2) return Q("p5", "correlatifs", `___ ${A} nor ${B} was informed.`, ["Neither", "Either", "Both", "Not"], 0, E(`<b>neither … nor</b> = ni l'un ni l'autre.`, `<b>neither … nor</b> = not one and not the other.`), "nor");
  if (t === 3) return Q("p5", "correlatifs", `Both ${A} ___ ${B} approved the plan.`, ["and", "or", "nor", "but"], 0, E(`<b>both … and</b>.`, `<b>both … and</b>.`), "Both");
  return Q("p5", "correlatifs", `Not only ${A} but ___ ${B} attended.`, ["also", "too", "and", "either"], 0, E(`<b>not only … but also</b>.`, `<b>not only … but also</b>.`), "Not only");
}
function gEach() {
  const n = pick(["employee","applicant","participant","room","department","customer"]), d = pick(["Each","Every"]);
  return Q("p5", "accord", `${d} ${n} ___ access to the online portal.`, ["has", "have", "are having", "having"], 0,
    E(`<mark>${d}</mark> + nom singulier → verbe au singulier : <b>has</b>.`, `<mark>${d}</mark> + singular noun → singular verb: <b>has</b>.`), d);
}
function gReflexive() {
  const [s, refl, obj, poss] = pick(PEOPLE), other = pick(PEOPLE.filter(p => p[1] !== refl))[1];
  const verb = s === "I" || s === "we" ? "completed" : "completed";
  return Q("p5", "pronoms", `${cap(s)} ${verb} the whole project by ___.`, [refl, obj, poss, other], 0,
    E(`<mark>by</mark> + pronom réfléchi = tout seul : <i>${s} → ${refl}</i>.`, `<mark>by</mark> + reflexive pronoun = alone: <i>${refl}</i>.`), "by");
}
function gFeel() {
  const NOUN = { interest: "interest", bore: "boredom", excite: "excitement", disappoint: "disappointment", satisfy: "satisfaction", confuse: "confusion", surprise: "surprise", tire: "tiredness", amaze: "amazement", encourage: "encouragement", frustrate: "frustration", embarrass: "embarrassment" };
  const f = pick(FEEL), opts = [f[1], f[2], NOUN[f[0]], f[2] + "ly"];
  if (f[0] !== "tire" && Math.random() < .5) return Q("p5", "adjectifs", `The ${pick(["employees","clients","investors","participants"])} were ___ by the news.`, opts, 0,
    E(`Des personnes qui <b>ressentent</b> → <b>-ed</b> : <i>${f[1]}</i>.`, `People who <b>feel</b> it → <b>-ed</b>: <i>${f[1]}</i>.`), "by");
  return Q("p5", "adjectifs", `The ${pick(["presentation","results","new policy","training session","trip"])} ${pick(["was","seemed"])} very ___.`, opts, 1,
    E(`Une chose qui <b>provoque</b> le sentiment → <b>-ing</b> : <i>${f[2]}</i>.`, `A thing that <b>causes</b> the feeling → <b>-ing</b>: <i>${f[2]}</i>.`), "");
}
function gTooEnough() {
  const t = pick([1, 2, 3, 4]), adj = pick(["small","busy","late","expensive","short","noisy"]);
  if (t === 1) return Q("p5", "comparatif", `The room is ___ ${adj} for the conference.`, ["too", "enough", "such", "so much"], 0, E(`<b>too</b> + adjectif = trop.`, `<b>too</b> + adjective = more than acceptable.`), "");
  if (t === 2) return Q("p5", "comparatif", `The budget is not large ___ for this project.`, ["enough", "too", "so", "such"], 0, E(`adjectif + <b>enough</b> = assez.`, `adjective + <b>enough</b>.`), "");
  if (t === 3) return Q("p5", "comparatif", `It was ___ a ${adj} day that we stayed late.`, ["such", "so", "too", "very"], 0, E(`<b>such a</b> + adjectif + nom + that.`, `<b>such a</b> + adjective + noun + that.`), "that");
  return Q("p5", "comparatif", `The trip was ___ ${adj} that we cancelled it.`, ["so", "such", "too", "enough"], 0, E(`<b>so</b> + adjectif + that.`, `<b>so</b> + adjective + that.`), "that");
}
function gDeduction() {
  const v = pick(V), [s] = pick(S.filter(x => x[0] !== "I")), sure = Math.random() < .5;
  return Q("p5", "modaux", `${cap(s)} ___ have ${v[3]} ${v[5]}; ${sure ? "everything is ready" : "nobody was in the office"}.`, sure ? ["must", "can't", "should", "would"] : ["can't", "must", "should", "will"], 0,
    E(sure ? `Déduction certaine sur le passé → <b>must have</b> + participe.` : `Impossibilité dans le passé → <b>can't have</b> + participe.`, sure ? `Strong deduction about the past → <b>must have</b> + participle.` : `Impossible in the past → <b>can't have</b> + participle.`), "have");
}
function gCausative() {
  const [b, pp, o] = pick(CAUS), w = pick(["yesterday","last week","this morning"]);
  return Q("p5", "causatif", `We had our ${o} ___ ${w}.`, [pp, b, b + "ing", "to " + b], 0,
    E(`<b>have</b> + chose + <b>participe</b> = faire faire par quelqu'un : <i>had our ${o} ${pp}</i>.`, `<b>have</b> + object + <b>past participle</b> = arrange for someone to do it.`), "had");
}
function gObjTo() {
  const v = pick(OBJ_TO), [b, g, o] = pick([["submit","submitting","their reports"],["attend","attending","the training"],["use","using","the new system"],["update","updating","their passwords"],["arrive","arriving","early"]]);
  if (Math.random() < .25) return Q("p5", "causatif", `The manager let the staff ___ ${o}.`, [b, "to " + b, g, b + "ed"], 0, E(`<b>let / make</b> + quelqu'un + base (sans to).`, `<b>let / make</b> + person + base form.`), "let");
  return Q("p5", "gerondif", `The manager ${v} the staff ___ ${o}.`, ["to " + b, b, g, b + "ed"], 0, E(`<mark>${v}</mark> + quelqu'un + <b>to + base</b>.`, `<mark>${v}</mark> + person + <b>to + base</b>.`), v);
}
function gPrepIng() {
  const P = [["is interested in"],["is responsible for"],["is capable of"],["looks forward to"],["is committed to"],["is used to"],["left without"],["apologized for"],["thought about"],["succeeded in"]];
  const [p] = pick(P), [b, g, o] = pick([["hire","hiring","new staff"],["organize","organizing","the event"],["meet","meeting","the clients"],["lead","leading","the project"],["reduce","reducing","costs"],["say","saying","goodbye"]]);
  const [s] = pick(S.filter(x => x[1] === "s"));
  return Q("p5", "gerondif", `${cap(s)} ${p} ___ ${o}.`, [g, b, "to " + b, b + (b.endsWith("e") ? "d" : "ed")], 0,
    E(`Après une préposition (<mark>${p.split(" ").pop()}</mark>) → <b>-ing</b>. Attention : « to » de look forward to / committed to / used to est une préposition.`, `After a preposition (<mark>${p.split(" ").pop()}</mark>) → <b>-ing</b>.`), p.split(" ").pop());
}
function gDepPrep() {
  const [s, ans] = pick(DEP), wrong = shuffle(ALL_PREPS.filter(p => p !== ans)).slice(0, 3);
  return Q("p5", "prepositions", s, [ans, ...wrong], 0, E(`Préposition fixe : <b>${s.replace("___", ans)}</b>. À apprendre par cœur avec le mot qui précède.`, `Fixed preposition: <b>${s.replace("___", ans)}</b>.`), "");
}
function gNegPrefix() {
  const [w, p] = pick(NEG), others = shuffle(["un","in","im","dis","ir","il","mis"].filter(x => x !== p)).slice(0, 3);
  return Q("p5", "formes", `Contraire de « ${w} » / Opposite of « ${w} »`, [p + w, ...others.map(o => o + w)], 0,
    E(`<b>${p}${w}</b>. Règles : <b>im-</b> devant p/m (impossible), <b>il-</b> devant l (illegal), <b>ir-</b> devant r (irregular), sinon souvent <b>un-</b> ou <b>in-</b> ; <b>dis-</b> pour beaucoup de verbes (disagree), <b>mis-</b> = mal (misunderstand).`,
      `<b>${p}${w}</b>. im- before p/m, il- before l, ir- before r; otherwise often un- or in-; dis- for many verbs; mis- = wrongly.`), "", { rawPrompt: true });
}
function gRelative() {
  const t = pick([1, 2, 3, 4, 5]);
  const R = {
    1: ["The engineer ___ designed the app is from Lyon.", "who", ["which","whose","where"], "Personne sujet → who (ou that).", "Person, subject → who."],
    2: ["The report ___ you requested is attached.", "which", ["who","whose","where"], "Chose → which (ou that).", "Thing → which."],
    3: ["The client ___ order was delayed called again.", "whose", ["who","which","whom"], "Possession (son/sa commande) → whose + nom.", "Possession → whose + noun."],
    4: ["This is the hotel ___ the conference will take place.", "where", ["which","when","who"], "Lieu → where.", "Place → where."],
    5: ["I remember the day ___ we signed the deal.", "when", ["where","which","who"], "Moment → when.", "Time → when."]
  }[t];
  return Q("p5", "relatifs", R[0], [R[1], ...R[2]], 0, E(R[3], R[4]), "");
}
function gSayTell() {
  const [s] = pick(S.filter(x => x[1] === "s")), tell = Math.random() < .5;
  return Q("p5", "discours", tell ? `${cap(s)} ___ us that the office would close early.` : `${cap(s)} ___ that the office would close early.`, tell ? ["told", "said", "spoke", "talked"] : ["said", "told", "spoke", "talked"], 0,
    E(tell ? `<b>tell</b> + personne (told us).` : `<b>say</b> sans personne (said that…). On dit « say to someone », jamais « say someone ».`, tell ? `<b>tell</b> + person.` : `<b>say</b> without a person.`), tell ? "us" : "");
}
function gWish() {
  const past = Math.random() < .5, v = pick(V);
  return past ? Q("p5", "subjonctif", `I wish we ___ ${v[5]} last year.`, [`had ${v[3]}`, v[2], `have ${v[3]}`, `would ${v[0]}`], 0, E(`wish + regret sur le <b>passé</b> → past perfect : had ${v[3]}.`, `wish about the <b>past</b> → past perfect.`), "wish")
              : Q("p5", "subjonctif", `I wish I ___ more time for this project.`, ["had", "have", "will have", "having"], 0, E(`wish + regret sur le <b>présent</b> → prétérit : had.`, `wish about the <b>present</b> → past simple.`), "wish");
}
function gPassiveTenses() {
  const PV = V.filter(x => ["write","build","hire","complete","send","open","sign","review","launch","receive","choose","buy","make"].includes(x[0]));
  const v = pick(PV), obj = v[5], pl = /s$/.test(obj.split(" ").pop()), t = pick([1, 2, 3]);
  if (t === 1) return Q("p5", "passif", `${cap(obj)} ${pl ? "have" : "has"} just ___ .`.replace(" .", "."), [`been ${v[3]}`, v[3], `being ${v[3]}`, `be ${v[3]}`], 0, E(`Passif au present perfect : have/has <b>been</b> + participe.`, `Present perfect passive: have/has <b>been</b> + participle.`), "just");
  if (t === 2) return Q("p5", "passif", `${cap(obj)} must ___ before Friday.`, [`be ${v[3]}`, v[3], `been ${v[3]}`, `${v[4]}`], 0, E(`Modal + passif : must <b>be</b> + participe.`, `Modal passive: must <b>be</b> + participle.`), "must");
  return Q("p5", "passif", `${cap(obj)} ${pl ? "are" : "is"} currently ___ .`.replace(" .", "."), [`being ${v[3]}`, `been ${v[3]}`, v[3], `be ${v[3]}`], 0, E(`Passif en cours : is/are <b>being</b> + participe.`, `Passive in progress: is/are <b>being</b> + participle.`), "currently");
}
function gArticle() {
  const W = [["hour","an"],["MBA","an"],["honest answer","an"],["engineer","an"],["X-ray","an"],["SUV","an"],["university","a"],["European company","a"],["uniform","a"],["one-year contract","a"],["useful tool","a"],["hotel","a"]];
  const [w, art] = pick(W);
  return Q("p5", "articles", `She needed ___ ${w}.`, [art, art === "an" ? "a" : "an", "—", "few"], 0,
    E(`On choisit selon le <b>son</b>, pas la lettre : <i>${art} ${w}</i>. an + son voyelle (an hour, an MBA, an honest), a + son consonne (a university « you », a European, a one-year).`, `Choose by <b>sound</b>, not spelling: <i>${art} ${w}</i>.`), "");
}
function gUsedTo() {
  const t = pick([1, 2, 3]);
  if (t === 1) return Q("p5", "temps", `I used to ___ by bus, but now I drive.`, ["go", "going", "went", "goes"], 0, E(`<b>used to + base</b> = habitude passée terminée.`, `<b>used to + base</b> = past habit.`), "used to");
  if (t === 2) return Q("p5", "temps", `She is used to ___ long hours.`, ["working", "work", "worked", "works"], 0, E(`<b>be used to + -ing</b> = avoir l'habitude de.`, `<b>be used to + -ing</b> = be accustomed to.`), "is used to");
  return Q("p5", "temps", `You will soon get used to ___ in an open space.`, ["working", "work", "worked", "be working"], 0, E(`<b>get used to + -ing</b> = s'habituer à.`, `<b>get used to + -ing</b> = become accustomed to.`), "get used to");
}
function gTag() {
  const T = [["The meeting starts at 9, ___?","doesn't it",["isn't it","don't it","won't it"]],["You have sent the file, ___?","haven't you",["didn't you","don't you","aren't you"]],["She can't come tomorrow, ___?","can she",["can't she","does she","will she"]],["They were late again, ___?","weren't they",["didn't they","wasn't they","aren't they"]],["Let's start, ___?","shall we",["will we","don't we","let's we"]],["He won't sign, ___?","will he",["won't he","does he","is he"]]];
  const [s, a, w] = pick(T);
  return Q("p5", "discours", s, [a, ...w], 0, E(`Question tag : même auxiliaire, sens inverse (affirmatif → tag négatif). <i>${a}</i>. Let's → shall we.`, `Question tags reverse the auxiliary: <i>${a}</i>.`), "");
}
const GEN2 = { comparatif: [gComparative, gTooEnough], quantite: [gQuantity], correlatifs: [gCorrelative], accord: [gEach], pronoms: [gReflexive], adjectifs: [gFeel], modaux: [gDeduction], causatif: [gCausative, gObjTo], gerondif: [gPrepIng, gObjTo], prepositions: [gDepPrep], formes: [gNegPrefix], relatifs: [gRelative], discours: [gSayTell, gTag], subjonctif: [gWish], passif: [gPassiveTenses], articles: [gArticle], temps: [gUsedTo] };

const LESSONS2 = [
 ["Les 12 temps en un tableau", `<div class="tablewrap"><table><thead><tr><th></th><th>Simple</th><th>Continu (be + -ing)</th><th>Parfait (have + participe)</th><th>Parfait continu</th></tr></thead><tbody>
 <tr><td>Présent</td><td>I work</td><td>I am working</td><td>I have worked</td><td>I have been working</td></tr>
 <tr><td>Passé</td><td>I worked</td><td>I was working</td><td>I had worked</td><td>I had been working</td></tr>
 <tr><td>Futur</td><td>I will work</td><td>I will be working</td><td>I will have worked</td><td>I will have been working</td></tr></tbody></table></div>
 <p><b>Simple</b> = fait, habitude. <b>Continu</b> = en cours. <b>Parfait</b> = déjà fait avant un moment. <b>Parfait continu</b> = durée jusqu'à un moment.</p>
 <div class="tip"><b>Verbes d'état</b> (jamais en -ing) : know, believe, understand, own, belong, need, want, prefer, seem, contain, consist, cost, mean. On dit <i>I know</i>, <i>it costs</i>, jamais « I'm knowing ».</div>`],
 ["used to, be used to, get used to, would", `<div class="tablewrap"><table><thead><tr><th>Forme</th><th>Sens</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>used to + base</td><td>Habitude passée terminée (avant je…)</td><td>I <b>used to smoke</b>.</td></tr>
 <tr><td>didn't use to + base</td><td>Négatif (sans -d)</td><td>I <b>didn't use to</b> drink coffee.</td></tr>
 <tr><td>be used to + -ing</td><td>Avoir l'habitude de</td><td>I'm <b>used to working</b> late.</td></tr>
 <tr><td>get used to + -ing</td><td>S'habituer à</td><td>You'll <b>get used to living</b> here.</td></tr>
 <tr><td>would + base</td><td>Action répétée dans le passé (pas un état)</td><td>Every summer we <b>would go</b> to Nice.</td></tr></tbody></table></div>`],
 ["either, neither, both, not only, whether", `<div class="tablewrap"><table><thead><tr><th>Structure</th><th>Sens</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>either A or B</td><td>soit A soit B</td><td><b>Either</b> Tom <b>or</b> Ann will call.</td></tr>
 <tr><td>neither A nor B</td><td>ni A ni B</td><td><b>Neither</b> Tom <b>nor</b> Ann called.</td></tr>
 <tr><td>both A and B</td><td>A et B (pluriel)</td><td><b>Both</b> Tom <b>and</b> Ann are here.</td></tr>
 <tr><td>not only A but also B</td><td>non seulement… mais aussi</td><td>It is <b>not only</b> fast <b>but also</b> cheap.</td></tr>
 <tr><td>whether A or B / or not</td><td>que… ou / si… ou non</td><td>I don't know <b>whether</b> he'll come <b>or not</b>.</td></tr>
 <tr><td>either (fin de phrase négative)</td><td>non plus</td><td>I don't like it <b>either</b>.</td></tr>
 <tr><td>neither / so + auxiliaire + sujet</td><td>moi non plus / moi aussi</td><td><b>Neither do I</b>. <b>So do I</b>.</td></tr>
 <tr><td>either of / neither of + pluriel</td><td>l'un ou l'autre / aucun des deux</td><td><b>Neither of</b> the offers <b>is</b> good.</td></tr></tbody></table></div>
 <div class="tip"><b>Accords :</b> avec <i>either… or</i> et <i>neither… nor</i>, le verbe s'accorde avec le sujet le plus proche : <i>Neither the boss nor the employees <b>were</b> told.</i> Avec <i>both… and</i> : toujours pluriel. Si « Not only » commence la phrase → inversion : <i>Not only <b>did</b> they win…</i></div>`],
 ["Accord sujet-verbe : les pièges", `<ul>
 <li><b>each / every / everyone / nobody / somebody</b> → singulier : <i>Every employee <b>has</b>…</i></li>
 <li><b>each of / one of / neither of</b> + pluriel → singulier : <i>One of the files <b>is</b> missing.</i></li>
 <li><b>the number of</b> → singulier ; <b>a number of</b> (= plusieurs) → pluriel.</li>
 <li>Indénombrables en -s : <b>news, economics, politics</b> → singulier. <i>The news <b>is</b> good.</i></li>
 <li><b>information, advice, equipment, furniture, luggage, research, feedback, software</b> → singulier, jamais de -s, jamais « an ».</li>
 <li><b>police, people, staff</b> (souvent) → pluriel.</li>
 <li>Somme, durée, distance → singulier : <i>Ten euros <b>is</b> enough. Two hours <b>is</b> a long time.</i></li>
 <li><b>as well as, along with, together with, in addition to</b> n'ajoutent pas au sujet : <i>The CEO, as well as her team, <b>is</b> here.</i></li>
 <li><b>there is</b> + singulier, <b>there are</b> + pluriel.</li></ul>`],
 ["Pronoms : personnels, possessifs, réfléchis", `<div class="tablewrap"><table><thead><tr><th>Sujet</th><th>Complément</th><th>Adjectif possessif</th><th>Pronom possessif</th><th>Réfléchi</th></tr></thead><tbody>
 <tr><td>I</td><td>me</td><td>my</td><td>mine</td><td>myself</td></tr><tr><td>you</td><td>you</td><td>your</td><td>yours</td><td>yourself / yourselves</td></tr>
 <tr><td>he</td><td>him</td><td>his</td><td>his</td><td>himself</td></tr><tr><td>she</td><td>her</td><td>her</td><td>hers</td><td>herself</td></tr>
 <tr><td>it</td><td>it</td><td>its</td><td>—</td><td>itself</td></tr><tr><td>we</td><td>us</td><td>our</td><td>ours</td><td>ourselves</td></tr><tr><td>they</td><td>them</td><td>their</td><td>theirs</td><td>themselves</td></tr></tbody></table></div>
 <div class="tip"><b>Pièges :</b> <i>its</i> (possessif) ≠ <i>it's</i> (it is). <i>whose</i> ≠ <i>who's</i> (who is). Pas d'apostrophe dans <i>yours, hers, ours, theirs</i>. <b>by + réfléchi</b> = tout seul. <b>each other / one another</b> = l'un l'autre. Après une préposition → complément : <i>between you and <b>me</b></i>.</div>`],
 ["Discours indirect, questions indirectes, question tags", `<p><b>say</b> (sans personne) / <b>tell</b> + personne : <i>She said (that)… / She told me (that)…</i></p>
 <div class="tablewrap"><table><thead><tr><th>Direct</th><th>Indirect (au passé)</th></tr></thead><tbody>
 <tr><td>présent (I am)</td><td>prétérit (he was)</td></tr><tr><td>prétérit / present perfect</td><td>past perfect (had done)</td></tr>
 <tr><td>will / can / may</td><td>would / could / might</td></tr><tr><td>today, tomorrow, here</td><td>that day, the next day, there</td></tr></tbody></table></div>
 <p><b>Questions indirectes</b> : ordre sujet + verbe, pas de do : <i>Can you tell me where the station <b>is</b>?</i> · <i>He asked <b>if / whether</b> I was ready.</i></p>
 <p><b>Question tags</b> : même auxiliaire, sens inverse. <i>You're new, <b>aren't you</b>? · She can't come, <b>can she</b>? · Let's go, <b>shall we</b>? · I'm late, <b>aren't I</b>?</i></p>`],
 ["Inversions (style formel)", `<ul>
 <li>Adverbes négatifs en tête : <b>Never, Rarely, Seldom, Hardly, Not only, No sooner, Under no circumstances, Only then</b> → auxiliaire + sujet : <i>Rarely <b>have we</b> seen…</i></li>
 <li><b>Hardly … when / No sooner … than</b> = à peine… que : <i>No sooner had he left than it rained.</i></li>
 <li>Conditionnel sans if : <b>Should</b> you need help (= If you need) · <b>Were</b> I you (= If I were you) · <b>Had</b> we known (= If we had known).</li>
 <li>Après <b>so / neither / nor</b> : <i>So do I. Neither can she.</i></li></ul>`],
 ["Subjonctif, wish, it's time, would rather", `<ul>
 <li><b>suggest / recommend / insist / require / request / demand that</b> + sujet + <b>base</b> (sans -s) : <i>We recommend that he <b>sign</b> now.</i></li>
 <li><b>It is essential / important / vital / necessary that</b> + base : <i>It is essential that it <b>be</b> ready.</i></li>
 <li><b>wish / if only</b> + prétérit = regret présent (<i>I wish I <b>had</b> a car</i>) ; + had + participe = regret passé (<i>I wish I <b>had known</b></i>) ; + would = agacement (<i>I wish he <b>would</b> stop</i>).</li>
 <li><b>It's (high) time</b> + prétérit : <i>It's time we <b>left</b>.</i></li>
 <li><b>would rather</b> + base (pour soi) : <i>I'd rather <b>stay</b></i> ; + personne + prétérit : <i>I'd rather you <b>stayed</b>.</i></li>
 <li><b>If I were</b> (pour toutes les personnes) au conditionnel 2.</li></ul>`],
 ["Faire faire : have, get, make, let", `<div class="tablewrap"><table><thead><tr><th>Structure</th><th>Sens</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>have + chose + participe</td><td>faire faire (service)</td><td>I <b>had</b> my car <b>repaired</b>.</td></tr>
 <tr><td>get + chose + participe</td><td>idem (familier)</td><td>We <b>got</b> the office <b>painted</b>.</td></tr>
 <tr><td>have + personne + base</td><td>demander à qqn de</td><td>I'll <b>have</b> Tom <b>call</b> you.</td></tr>
 <tr><td>get + personne + to + base</td><td>convaincre qqn de</td><td>I <b>got</b> him <b>to sign</b>.</td></tr>
 <tr><td>make + personne + base</td><td>obliger</td><td>They <b>made</b> us <b>wait</b>.</td></tr>
 <tr><td>let + personne + base</td><td>laisser, permettre</td><td><b>Let</b> me <b>help</b>.</td></tr></tbody></table></div>
 <p><b>Verbe + personne + to + base</b> : allow, ask, advise, encourage, enable, expect, invite, permit, persuade, remind, require, tell, want, warn. <i>They asked us <b>to wait</b>.</i></p>`],
 ["Modaux avancés (déduction, nécessité)", `<div class="tablewrap"><table><thead><tr><th>Forme</th><th>Sens</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>must have + participe</td><td>déduction sûre (passé)</td><td>He <b>must have left</b>.</td></tr>
 <tr><td>can't / couldn't have + participe</td><td>impossible (passé)</td><td>She <b>can't have seen</b> it.</td></tr>
 <tr><td>may / might / could have + participe</td><td>possible (passé)</td><td>It <b>might have been</b> lost.</td></tr>
 <tr><td>should have + participe</td><td>reproche</td><td>You <b>should have told</b> me.</td></tr>
 <tr><td>needn't have + participe</td><td>c'était inutile</td><td>You <b>needn't have come</b>.</td></tr>
 <tr><td>had better + base</td><td>ferais mieux de</td><td>You<b>'d better hurry</b>.</td></tr>
 <tr><td>be supposed to</td><td>être censé</td><td>It's <b>supposed to</b> start at 9.</td></tr>
 <tr><td>be able to / manage to</td><td>pouvoir (tous les temps)</td><td>We <b>will be able to</b> help.</td></tr>
 <tr><td>be allowed to</td><td>avoir le droit</td><td>You <b>are not allowed to</b> park here.</td></tr></tbody></table></div>`],
 ["Adjectifs : -ed/-ing, composés, ordre, too, enough, so, such", `<ul>
 <li><b>-ed</b> = ce qu'on ressent (bored, interested, satisfied) ; <b>-ing</b> = ce qui provoque (boring, interesting, satisfying).</li>
 <li>Adjectifs composés avec un nombre : <b>pas de -s</b> : <i>a two-day meeting, a ten-minute break, a five-star hotel</i>.</li>
 <li>Ordre : opinion → taille → âge → forme → couleur → origine → matière → nom : <i>a beautiful large old round red Italian wooden table</i>.</li>
 <li><b>too</b> + adjectif (+ to) = trop ; adjectif + <b>enough</b> / <b>enough</b> + nom = assez.</li>
 <li><b>so</b> + adjectif (+ that) ; <b>such (a)</b> + adjectif + nom (+ that).</li>
 <li>Adjectif + <b>to</b> + base : easy to use, difficult to read, eager to help. Adjectif + préposition : capable of, aware of, responsible for, familiar with, interested in, good at.</li></ul>`],
 ["Adverbes pièges", `<div class="tablewrap"><table><thead><tr><th>Mot</th><th>Sens</th><th>Piège</th><th>Sens</th></tr></thead><tbody>
 <tr><td>hard</td><td>dur, durement</td><td>hardly</td><td>à peine</td></tr><tr><td>late</td><td>tard</td><td>lately</td><td>récemment</td></tr>
 <tr><td>near</td><td>près</td><td>nearly</td><td>presque</td></tr><tr><td>high</td><td>haut</td><td>highly</td><td>très (highly recommended)</td></tr>
 <tr><td>close</td><td>près</td><td>closely</td><td>attentivement</td></tr><tr><td>short</td><td>court</td><td>shortly</td><td>bientôt</td></tr>
 <tr><td>most</td><td>le plus</td><td>mostly</td><td>surtout</td></tr><tr><td>good (adj.)</td><td>bon</td><td>well (adv.)</td><td>bien</td></tr></tbody></table></div>
 <p>Ne prennent pas -ly : <b>fast, hard, late, early, daily, weekly, monthly</b>. Adjectifs en -ly (pas des adverbes) : <b>friendly, lovely, costly, likely, timely</b>.</p>
 <p>Place : adverbes de fréquence (always, usually, often, sometimes, rarely, never) <b>avant le verbe principal, après be</b>.</p>`],
 ["Prépositions fixes à connaître par cœur", `<div class="tablewrap"><table><thead><tr><th>Préposition</th><th>Avec…</th></tr></thead><tbody>
 <tr><td>on</td><td>depend on, rely on, focus on, insist on, comment on, congratulate on, based on, on time, on behalf of, on request, on schedule</td></tr>
 <tr><td>for</td><td>apply for, responsible for, pay for, account for, apologize for, wait for, ask for, thank for, eligible for, for sale</td></tr>
 <tr><td>with</td><td>comply with, deal with, familiar with, agree with (someone), satisfied with, provide someone with, compare with</td></tr>
 <tr><td>in</td><td>interested in, invest in, participate in, specialize in, succeed in, result in, involved in, increase in (a rise), in charge of</td></tr>
 <tr><td>of</td><td>aware of, capable of, consist of, approve of, proud of, afraid of, in favor of, take care of, short of, ahead of</td></tr>
 <tr><td>to</td><td>look forward to, object to, contribute to, respond to, refer to, subject to, according to, due to, committed to, similar to, prior to</td></tr>
 <tr><td>from</td><td>benefit from, differ from, prevent from, protect from, apart from</td></tr>
 <tr><td>about</td><td>complain about, worry about, think about, know about, inquire about</td></tr>
 <tr><td>at</td><td>good at, aim at, arrive at (un lieu précis), at least, at the latest, at short notice</td></tr>
 <tr><td>by</td><td>increase by (de combien), by mistake, by hand, by the end of, by far</td></tr></tbody></table></div>
 <div class="tip"><b>increase / rise by</b> 10 % = de 10 % (l'écart) ; <b>from</b> 5 % <b>to</b> 7 % = de… à. <b>an increase in</b> sales = une hausse des ventes.</div>`],
 ["Préfixes négatifs et formation des mots", `<ul>
 <li><b>im-</b> devant p, m : impossible, impatient, immature. <b>il-</b> devant l : illegal, illegible. <b>ir-</b> devant r : irregular, irrelevant, irresponsible.</li>
 <li><b>in-</b> : inefficient, inaccurate, inappropriate, inconvenient, incomplete. <b>un-</b> : unavailable, unlikely, unemployed, unnecessary, unexpected, unreliable.</li>
 <li><b>dis-</b> : dishonest, dissatisfied, disagree, disapprove, disadvantage, disconnect. <b>mis-</b> (= mal) : misunderstand, mislead, misplace. <b>re-</b> = à nouveau. <b>over- / under-</b> = trop / pas assez (overpriced, underestimate). <b>pre- / post-</b> = avant / après.</li>
 <li>Suffixes : nom (-tion, -ment, -ity, -ness, -ance/-ence, -er/-or/-ee = personne), adjectif (-ful, -less, -ous, -ive, -able/-ible, -al, -ic, -ent/-ant), verbe (-ize, -ify, -en), adverbe (-ly).</li>
 <li><b>-er / -ee</b> : employer (qui emploie) / employee (employé), trainer / trainee, interviewer / interviewee.</li></ul>`],
 ["Collocations : make, do, take, have, say, tell", `<div class="tablewrap"><table><thead><tr><th>Verbe</th><th>Avec…</th></tr></thead><tbody>
 <tr><td>make</td><td>a decision, a mistake, a profit, a loss, an effort, a call, an appointment, a reservation, a complaint, progress, money, an offer, a change, sure</td></tr>
 <tr><td>do</td><td>business, research, a job, work, your best, a favor, the shopping, damage, an exercise, harm</td></tr>
 <tr><td>take</td><td>a break, a seat, a look, part in, place, notes, action, care of, a course, an exam, advantage of, responsibility</td></tr>
 <tr><td>have</td><td>a meeting, lunch, a look, a good time, a problem, a word with</td></tr>
 <tr><td>say</td><td>something, hello, goodbye, yes/no, sorry (say to someone)</td></tr>
 <tr><td>tell</td><td>someone, the truth, a lie, a story, the difference, the time</td></tr>
 <tr><td>speak / talk</td><td>speak a language, speak to / with ; talk about, talk to</td></tr></tbody></table></div>`],
 ["Faux amis et mots confondus (suite)", `<div class="tablewrap"><table><thead><tr><th>Mot</th><th>Sens</th><th>Mot</th><th>Sens</th></tr></thead><tbody>
 <tr><td>remember</td><td>se souvenir</td><td>remind</td><td>rappeler à qqn</td></tr><tr><td>earn</td><td>gagner (salaire)</td><td>win</td><td>gagner (prix)</td></tr>
 <tr><td>rob</td><td>voler un lieu/qqn</td><td>steal</td><td>voler un objet</td></tr><tr><td>bring</td><td>apporter</td><td>take</td><td>emporter</td></tr>
 <tr><td>lie (lay, lain)</td><td>être allongé</td><td>lay (laid, laid)</td><td>poser</td></tr><tr><td>job</td><td>un emploi (dénombrable)</td><td>work</td><td>le travail (indénombrable)</td></tr>
 <tr><td>historic</td><td>marquant</td><td>historical</td><td>historique (lié à l'histoire)</td></tr><tr><td>ancient</td><td>antique</td><td>former</td><td>ancien (précédent)</td></tr>
 <tr><td>achieve</td><td>atteindre</td><td>finish / complete</td><td>achever</td></tr><tr><td>pass an exam</td><td>réussir</td><td>take an exam</td><td>passer</td></tr>
 <tr><td>resume</td><td>reprendre</td><td>summarize</td><td>résumer</td></tr><tr><td>salary</td><td>salaire</td><td>fare / fee</td><td>prix du billet / frais</td></tr>
 <tr><td>application</td><td>candidature, appli</td><td>appliance</td><td>appareil ménager</td></tr><tr><td>attend</td><td>assister à</td><td>assist</td><td>aider</td></tr>
 <tr><td>control</td><td>maîtriser</td><td>check / inspect</td><td>contrôler (vérifier)</td></tr><tr><td>chance</td><td>hasard, occasion</td><td>luck</td><td>chance (bonne fortune)</td></tr>
 <tr><td>formation (fr)</td><td>training</td><td>coin</td><td>pièce (de monnaie)</td></tr><tr><td>agenda</td><td>ordre du jour</td><td>diary / planner</td><td>agenda</td></tr></tbody></table></div>`]
];

/* ===================== INTERFACE DU QUIZ ===================== */
const MODES = [["all","Marathon"],["regles","Règles"],["p5","Partie 5"],["p6","Partie 6"],["p7","Partie 7"],["vocab","Vocabulaire"],["irr","Verbes irréguliers"]];
const MODE_HELP = {
  all: "Tout mélangé : règles, parties 5, 6 et 7, vocabulaire.",
  regles: "Questions de cours sur les règles du TOEIC.",
  p5: "Phrases à compléter (grammaire et vocabulaire), comme la partie 5.",
  p6: "Un texte avec 4 trous, dont une phrase à insérer, comme la partie 6.",
  p7: "Un document à lire et ses questions, comme la partie 7.",
  vocab: "Le vocabulaire professionnel du TOEIC.",
  irr: "Les 177 verbes irréguliers : prétérit, participe passé et sens."
};
const THEMES = [["all","Tout"],["temps","Les temps"],["conditionnel","Conditionnel"],["formes","Formes de mots"],["prepositions","Prépositions"],["gerondif","-ing ou to"],["connecteurs","Connecteurs"],["passif","Passif"],["relatifs","Relatifs"],["quantite","Quantités"],["comparatif","Comparatifs"],["modaux","Modaux"],["correlatifs","Either / neither / both"],["accord","Accord sujet-verbe"],["pronoms","Pronoms"],["discours","Discours indirect"],["inversion","Inversions"],["subjonctif","Wish / subjonctif"],["causatif","Faire faire"],["adverbes","Adverbes"],["adjectifs","Adjectifs"],["articles","Articles"],["vocab","Vocabulaire"]];
const THEME_LABEL = Object.assign(Object.fromEntries(THEMES), { methode: "Méthode", partie6: "Partie 6", partie7: "Partie 7", irreguliers: "Verbes irréguliers" });
const MODE_LABEL = Object.fromEntries(MODES);

let level = store.get("level", 1);
let mode = store.get("mode", "all");
let theme = store.get("theme", "all");
if (!MODE_LABEL[mode]) mode = "all";
if (!THEME_LABEL[theme]) theme = "all";
let streak = store.get("streak", 0), bests = store.get("bests", {}), stats = store.get("stats", { ok: 0, n: 0 });
let cur = null, answered = false, chosen = -1, lastKey = "";

function build() {
  const m = mode === "all" ? pick(["regles", "regles", "p5", "p5", "p5", "p5", "p6", "p7", "vocab", "irr"]) : mode;
  if (m !== "p6") p6State = mode === "p6" ? p6State : null;
  if (m !== "p7") p7State = mode === "p7" ? p7State : null;
  if (m === "regles") return makeRule();
  if (m === "p6") return makeP6();
  if (m === "p7") return makeP7();
  if (m === "vocab") return makeVocab(level);
  if (m === "irr") return makeIrr(level);
  return makeP5(theme);
}
function nextQuestion() {
  for (let i = 0; i < 15; i++) { const q = build(); const key = (q.qen || q.q) + (q.blank || ""); if (key !== lastKey) { lastKey = key; return q; } }
  return build();
}

const T = { // libellés d'interface selon le niveau
  next: ["Question suivante", "Next question", "Next question"], more: ["Explique-moi encore", "Explain more", "Explain more"],
  good: ["Juste", "Correct", "Correct"], bad: ["Raté · bonne réponse :", "Wrong · correct answer:", "Wrong · correct answer:"],
  record: ["Nouveau record !", "New record!", "New record!"], reset: ["Série remise à zéro.", "Streak reset.", "Streak reset."],
  words: ["Mots utiles", "Useful words", ""], trans: ["Traduction", "Translation", ""]
};
const tr = k => T[k][level - 1];

function textBlock(text, frText, closed) {
  // Texte anglais selon le niveau : 1 = anglais + traduction complète, 2 = gloses entre parenthèses, 3 = brut
  if (level === 3) return `<div class="doc">${escH(text)}</div>`;
  if (level === 2) return `<div class="doc">${annotate(text, true).html}</div>`;
  const { html, words } = annotate(text, false);
  return `<div class="doc">${html}</div>` + (frText ? `<details class="fr"${closed ? "" : " open"}><summary>${tr("trans")}</summary><p>${escH(frText)}</p></details>` : "") + wordList(words);
}
function wordList(words) {
  if (!words.length || level !== 1) return "";
  return `<div class="words"><b>${tr("words")} :</b> ${words.map(([w, f]) => `<span><i>${escH(w)}</i> = ${escH(f)}</span>`).join(" · ")}</div>`;
}
function sentence(text, trigger, show) {
  let raw = text;
  let res = level === 2 ? annotate(raw, true) : annotate(raw, false);
  let h = res.html.replace("___", '<span class="blank" aria-label="trou">&nbsp;</span>');
  if (show && trigger) {
    const re = new RegExp("\\b(" + trigger.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")\\b", "i");
    h = h.replace(re, "<mark>$1</mark>");
  }
  return { html: h, words: res.words };
}

function draw() {
  const showHint = $("#hints").checked || answered;
  let prompt = "", below = "", choices = cur.choices;
  if (cur.rawPrompt) {
    prompt = cur.q;
  } else if (cur.rule) {
    if (level === 1) { prompt = escH(cur.qfr); choices = cur.choicesFr; }
    else if (level === 2) { prompt = escH(cur.qen) + `<div class="sub">${escH(cur.qfr)}</div>`; choices = cur.choicesEn.map((c, i) => c + " — " + cur.choicesFr[i]); }
    else { prompt = escH(cur.qen); choices = cur.choicesEn; }
  } else if (cur.mode === "p6") {
    const shown = cur.doc.text.replace(/\[(\d)\]/g, (m, n) => +n === cur.blank ? "⟦" + n + "⟧" : (+n < cur.blank ? cur.doc.q[n - 1][0][cur.doc.q[n - 1][1]] : "____ (" + n + ")"));
    below = textBlock(shown, cur.doc.fr, true).replace("⟦" + cur.blank + "⟧", `<span class="blank cur">${cur.blank}</span>`);
    prompt = level === 3 ? `Choose the best option for blank ${cur.blank}.` : level === 2 ? `Choose the best option for blank ${cur.blank}.<div class="sub">Choisis la bonne réponse pour le trou ${cur.blank}.</div>` : `Choisis la bonne réponse pour le trou ${cur.blank}.`;
  } else if (cur.mode === "p7") {
    below = textBlock(cur.doc.text, cur.doc.fr);
    const s = level === 2 ? annotate(cur.q, true).html : escH(cur.q);
    prompt = s + (level === 1 ? `<div class="sub">${escH(cur.qfr)}</div>` : "");
  } else if (cur.mode === "vocab") {
    prompt = cur.vocabReverse ? `What is the English for ${escH(cur.q)}?` : (level === 1 ? `Que veut dire <b>${escH(cur.q)}</b> ?` : `What does <b>${escH(cur.q)}</b> mean? <div class="sub">Que veut dire ce mot ?</div>`);
  } else {
    const s = sentence(cur.q, cur.trigger, showHint);
    prompt = s.html; below = level === 1 ? wordList(s.words) : "";
  }
  const label = cur.mode === "irr" ? "Verbes irréguliers" : cur.mode === "regles" ? "Règles" : cur.mode === "p5" ? "Partie 5 · " + (THEME_LABEL[cur.theme] || cur.theme) : cur.mode === "p6" ? "Partie 6 · " + cur.doc.title : cur.mode === "p7" ? "Partie 7 · " + cur.doc.title : "Vocabulaire";
  const passageFirst = cur.mode === "p6" || cur.mode === "p7";
  $("#qcard").innerHTML = `
    <div class="qmeta"><span>${escH(label)}</span><span>${cur.step || ""}</span></div>
    ${passageFirst ? below : ""}
    <div class="qtext">${prompt}</div>
    ${passageFirst ? "" : below}
    <div class="choices">${choices.map((c, i) => `<button class="choice" data-i="${i}"><span class="k">${"ABCD"[i]}</span><span>${level === 2 && !cur.rule && cur.mode !== "vocab" && cur.mode !== "irr" ? annotate(c, true).html : escH(c)}</span></button>`).join("")}</div>
    <div id="fb"></div>`;
  $("#qcard").querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
}

function bestKey() { return mode; }
function updateScores() {
  $("#sStreak").textContent = streak;
  $("#sBest").textContent = bests[bestKey()] || 0;
  $("#sBestLabel").textContent = "Record · " + MODE_LABEL[mode];
  $("#sRate").textContent = stats.n ? Math.round(100 * stats.ok / stats.n) + " %" : "–";
}

function explHTML() {
  if (level === 1) return `<p>${cur.expl.fr}</p>`;
  if (level === 2) return `<p>${cur.expl.en}</p><p class="sub">${cur.expl.fr}</p>`;
  return `<p>${cur.expl.en}</p>`;
}

function answer(i) {
  if (answered) return;
  answered = true; chosen = i;
  const ok = i === cur.answer;
  stats.n++; if (ok) stats.ok++;
  let newRecord = false;
  if (ok) { streak++; if (streak > (bests[bestKey()] || 0)) { bests[bestKey()] = streak; newRecord = true; } } else streak = 0;
  store.set("streak", streak); store.set("bests", bests); store.set("stats", stats);
  updateScores();
  showFeedback(i, ok, newRecord);
}
function showFeedback(i, ok, newRecord) {
  draw();
  const btns = $("#qcard").querySelectorAll(".choice");
  btns.forEach((b, k) => { b.disabled = true; if (k === cur.answer) b.classList.add("good"); else if (k === i) b.classList.add("bad"); });
  const shown = btns[cur.answer].textContent.slice(1).trim();
  $("#fb").innerHTML = `<div class="feedback ${ok ? "good" : "bad"}">
      <div class="verdict">${ok ? tr("good") + (newRecord && streak > 1 ? " · " + tr("record") : "") : tr("bad") + " " + escH(shown)}</div>
      ${explHTML()}
      ${ok ? "" : `<p class="record">${tr("reset")} Record : ${bests[bestKey()] || 0}.</p>`}
      <div class="ai" id="aiOut" hidden></div>
    </div>
    <div class="actions">
      <button class="btn" id="nextBtn">${tr("next")}</button>
      <button class="btn ghost" id="aiBtn" hidden>${tr("more")}</button>
    </div>`;
  $("#nextBtn").addEventListener("click", newQ);
  $("#nextBtn").focus({ preventScroll: true });
  setupAI(shown, i);
}

let sampleFn = null;
async function initAI() { try { sampleFn = await window.claude?.use?.("sample"); } catch { sampleFn = null; } }
function setupAI(correct, chosenIdx) {
  if (!sampleFn) return;
  const btn = $("#aiBtn"); btn.hidden = false;
  btn.addEventListener("click", async () => {
    btn.disabled = true;
    const out = $("#aiOut"); out.hidden = false; out.textContent = level === 1 ? "Je réfléchis…" : "Thinking…";
    const lang = level === 1 ? "Réponds en français simple." : level === 2 ? "Answer in simple English, and add the French translation in brackets after each difficult word." : "Answer in simple English only.";
    const ctx = cur.doc ? `Text:\n${cur.doc.text}\n` : "";
    const btnsText = [...$("#qcard").querySelectorAll(".choice")].map(b => b.textContent.slice(1).trim());
    const prompt = `You are an English teacher preparing a French-speaking learner for the TOEIC. ${lang} Maximum 7 sentences, no headings, no markdown.
${ctx}Question: ${cur.rule ? cur.qen : cur.q}
Options: ${btnsText.join(" / ")}
Correct answer: ${correct}
Learner's answer: ${btnsText[chosenIdx]}
Explain why the correct answer is right and why each other option is wrong, name the key word or clue to spot, give a memory trick, then one more short example.`;
    try {
      const r = await sampleFn(prompt, { modelTier: "quick", onText: ({ text }) => { out.textContent = text; } });
      out.textContent = r.text;
    } catch (e) {
      out.textContent = e && e.code === "rate_limited" ? "Trop de demandes d'un coup. Réessaie dans un moment." : "L'explication n'a pas pu être chargée.";
      if (e && e.code === "not_granted") btn.hidden = true;
    }
  }, { once: true });
}

function newQ() { answered = false; chosen = -1; cur = nextQuestion(); draw(); }

function drawChips() {
  $("#modes").innerHTML = MODES.map(([k, l]) => `<button class="chip big" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join("");
  $("#modes").querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { mode = c.dataset.k; store.set("mode", mode); p6State = null; p7State = null; drawChips(); updateScores(); newQ(); }));
  $("#modeHelp").textContent = MODE_HELP[mode];
  $("#chips").hidden = mode !== "p5";
  $("#chips").innerHTML = THEMES.map(([k, l]) => `<button class="chip" data-k="${k}" aria-pressed="${k === theme}">${l}</button>`).join("");
  $("#chips").querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { theme = c.dataset.k; store.set("theme", theme); drawChips(); newQ(); }));
}
function drawLevels() {
  document.querySelectorAll(".lv").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.lv === level)));
  $("#levelHelp").textContent = ["Niveau 1 : tout est traduit et expliqué en français.", "Niveau 2 : en anglais, avec la traduction des mots difficiles entre parenthèses.", "Niveau 3 : 100 % anglais, comme le jour de l'examen."][level - 1];
}
document.querySelectorAll(".lv").forEach(b => b.addEventListener("click", () => { level = +b.dataset.lv; store.set("level", level); drawLevels(); if (cur && (cur.mode === "vocab" || cur.mode === "irr" || cur.rule) && !answered) newQ(); else if (answered) showFeedback(chosen, chosen === cur.answer, false); else draw(); }));

document.addEventListener("keydown", e => {
  if (document.getElementById("boucle")?.hidden) return;
  if (location.hash && location.hash !== "#quiz") return;
  if (e.target.matches("input,textarea,summary")) return;
  if (!answered && /^[1-4]$/.test(e.key)) answer(+e.key - 1);
  else if (answered && e.key === "Enter" && document.activeElement?.id !== "aiBtn") { e.preventDefault(); newQ(); }
});
$("#hints").checked = store.get("hints", false);
$("#hints").addEventListener("change", () => { store.set("hints", $("#hints").checked); if (!answered) draw(); });

/* ---------- Leçons ---------- */
const L = [
 ["Le TOEIC en bref", `<p>Le TOEIC Listening & Reading dure 2 heures, 200 questions à choix multiples, noté de <b>10 à 990</b> (495 à l'oral, 495 à l'écrit).</p>
 <div class="tablewrap"><table><thead><tr><th>Partie</th><th>Ce que c'est</th><th>Questions</th></tr></thead><tbody>
 <tr><td>1</td><td>Photos : choisir la phrase qui décrit l'image</td><td>6</td></tr>
 <tr><td>2</td><td>Question / réponse à l'oral</td><td>25</td></tr>
 <tr><td>3</td><td>Conversations</td><td>39</td></tr>
 <tr><td>4</td><td>Exposés (annonces, messages)</td><td>30</td></tr>
 <tr><td>5</td><td>Phrases à compléter (grammaire, vocabulaire)</td><td>30</td></tr>
 <tr><td>6</td><td>Textes à compléter</td><td>16</td></tr>
 <tr><td>7</td><td>Lecture et compréhension</td><td>54</td></tr></tbody></table></div>
 <div class="tip"><b>Stratégie :</b> les parties 5 et 6 se font vite si tu connais les règles de ce site. Vise moins de 20 secondes par question de partie 5 pour garder du temps pour la partie 7.</div>`],
 ["Présent simple et présent continu", `<p><b>Présent simple</b> : habitudes, vérités, horaires. À la 3ᵉ personne du singulier, on ajoute <b>-s</b>.</p>
 <div class="ex">The shop <b>opens</b> at 9 a.m. every day.<em>La boutique ouvre à 9 h tous les jours.</em></div>
 <p><b>Présent continu</b> (be + -ing) : action en cours maintenant, ou temporaire.</p>
 <div class="ex">We <b>are currently updating</b> our website.<em>Nous mettons actuellement à jour notre site.</em></div>
 <div class="tip"><b>Mots déclencheurs :</b> every day, usually, always, often → présent simple. Now, currently, at the moment, this week, Look! → présent continu. Les verbes d'état (know, need, want, believe, own) restent au présent simple : <i>I know</i>, jamais « I am knowing ».</div>`],
 ["Prétérit (passé simple / passé composé)", `<p>Action <b>terminée</b> à un moment précis du passé. Verbes réguliers : <b>-ed</b>. Irréguliers : 2ᵉ colonne (go → went).</p>
 <div class="ex">We <b>launched</b> the product <mark>last year</mark>.<em>Nous avons lancé le produit l'an dernier.</em></div>
 <div class="tip"><b>Mots déclencheurs :</b> ago, yesterday, last week/month/year, in 2019, when I was young. Attention : le français « j'ai fait » se traduit souvent par un prétérit en anglais.</div>
 <p><b>Prétérit continu</b> (was/were + -ing) : action en cours dans le passé, souvent interrompue.</p>
 <div class="ex"><mark>While</mark> she <b>was presenting</b>, the projector broke.<em>Pendant qu'elle présentait, le projecteur est tombé en panne.</em></div>`],
 ["Present perfect", `<p>Forme : <b>have/has + participe passé</b>. Il fait le lien entre le passé et le présent.</p>
 <h3>1. Action commencée dans le passé qui continue (since / for)</h3>
 <div class="ex">She <b>has worked</b> here <mark>since</mark> 2020 / <mark>for</mark> five years.<em>Elle travaille ici depuis 2020 / depuis cinq ans.</em></div>
 <div class="tip"><b>Piège n°1 des francophones :</b> « je travaille ici <i>depuis</i> » se dit avec le present perfect, jamais avec le présent : <i>I have worked here since…</i> Mémo : <b>since = Start</b> (point de départ), <b>for = durée</b> (for five years).</div>
 <h3>2. Expérience, bilan, sans date précise</h3>
 <div class="ex">Have you <mark>ever</mark> <b>been</b> to Japan? · We <b>have</b> <mark>already</mark> <b>sent</b> the invoice. · I <b>haven't</b> finished <mark>yet</mark>.</div>
 <p>Mots déclencheurs : ever, never, already, yet, just, so far, recently, lately, this week (pas finie).</p>
 <h3>Present perfect continu</h3>
 <p><b>have/has been + -ing</b> : insiste sur la durée d'une action qui continue.</p>
 <div class="ex">They <b>have been waiting</b> for two hours.<em>Ils attendent depuis deux heures.</em></div>`],
 ["Past perfect et « by the time »", `<p>Forme : <b>had + participe passé</b>. C'est le « passé du passé » : une action déjà finie <b>avant</b> un autre moment passé.</p>
 <div class="ex"><mark>By the time</mark> we <b>arrived</b>, the train <b>had left</b>.<em>Quand nous sommes arrivés, le train était déjà parti.</em></div>
 <div class="tip"><b>Mémo « by the time » :</b> regarde le verbe juste après.
 <br>• by the time + <b>prétérit</b> (arrived) → <b>had + participe</b> (past perfect).
 <br>• by the time + <b>présent</b> (arrives) → <b>will have + participe</b> (future perfect).
 <br>Dans les deux cas, l'idée est « ce sera / c'était <b>déjà</b> fait ».</div>
 <p>Autres déclencheurs : before, after, already (dans un récit au passé), « He said that he <b>had</b>… ».</p>`],
 ["Le futur sous toutes ses formes", `<div class="tablewrap"><table><thead><tr><th>Forme</th><th>Quand</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>will + base</td><td>Décision sur le moment, promesse, prédiction</td><td>I <b>will call</b> you back.</td></tr>
 <tr><td>be going to + base</td><td>Projet déjà décidé, prévision avec un indice</td><td>We <b>are going to open</b> a store in Nice.</td></tr>
 <tr><td>présent continu</td><td>Rendez-vous organisé</td><td>I <b>am meeting</b> the client tomorrow.</td></tr>
 <tr><td>présent simple</td><td>Horaires, programmes</td><td>The flight <b>leaves</b> at 6.</td></tr>
 <tr><td>will have + participe</td><td>Sera terminé avant une date (future perfect)</td><td><mark>By 2030</mark>, we <b>will have doubled</b> sales.</td></tr>
 <tr><td>will be + -ing</td><td>Sera en cours à un moment futur</td><td>This time tomorrow, I <b>will be flying</b> to Rome.</td></tr></tbody></table></div>
 <div class="tip"><b>Règle d'or :</b> après <i>when, as soon as, before, after, until, once, while, if, unless</i>, le futur se met au <b>présent</b> : <i>I will call you <mark>when</mark> I <b>arrive</b></i> (jamais « when I will arrive »).</div>`],
 ["Les conditionnels (if)", `<div class="tablewrap"><table><thead><tr><th>Type</th><th>Condition</th><th>Résultat</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>0 · vérité</td><td>if + présent</td><td>présent</td><td>If you heat ice, it melts.</td></tr>
 <tr><td>1 · probable</td><td>if + présent</td><td>will + base</td><td>If it rains, we <b>will cancel</b>.</td></tr>
 <tr><td>2 · hypothèse</td><td>if + prétérit</td><td>would + base</td><td>If I <b>had</b> more time, I <b>would travel</b>.</td></tr>
 <tr><td>3 · regret (passé)</td><td>if + had + participe</td><td>would have + participe</td><td>If we <b>had known</b>, we <b>would have come</b>.</td></tr></tbody></table></div>
 <div class="tip"><b>Mémo :</b> jamais de « would » ni de « will » juste après <i>if</i>. Avec <i>to be</i> au type 2, on dit <b>If I were you</b> (même avec I/he/she). <b>Unless</b> = if… not. <b>Provided that / as long as</b> = à condition que.</div>
 <p>Inversion très TOEIC : <i><b>Should</b> you need help, call us</i> (= if you need) · <i><b>Had</b> we known…</i> (= if we had known).</p>`],
 ["Le passif", `<p>Forme : <b>be (au bon temps) + participe passé</b>. Le sujet subit l'action. L'agent est introduit par <b>by</b>.</p>
 <div class="ex">The report <b>was written</b> <mark>by</mark> Ms. Kim. · The offices <b>are cleaned</b> every night. · The bridge <b>will be built</b> next year. · The results <b>are being analyzed</b>. · The contract <b>has been signed</b>.</div>
 <div class="tip"><b>Astuce TOEIC :</b> si le sujet est une chose (the report, the shipment) et qu'il y a « by » ou pas de complément après le trou, pense passif.</div>`],
 ["Les modaux", `<div class="tablewrap"><table><thead><tr><th>Modal</th><th>Sens</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>must</td><td>obligation forte, déduction</td><td>Visitors <b>must</b> sign in.</td></tr>
 <tr><td>mustn't</td><td>interdiction</td><td>You <b>mustn't</b> smoke here.</td></tr>
 <tr><td>don't have to</td><td>pas obligé</td><td>You <b>don't have to</b> come.</td></tr>
 <tr><td>should</td><td>conseil</td><td>You <b>should</b> check the figures.</td></tr>
 <tr><td>should have + participe</td><td>reproche (aurait dû)</td><td>You <b>should have called</b>.</td></tr>
 <tr><td>may / might / could</td><td>possibilité</td><td>It <b>might</b> rain.</td></tr>
 <tr><td>can / be able to</td><td>capacité</td><td>She <b>can</b> speak three languages.</td></tr>
 <tr><td>would you mind + -ing</td><td>demande polie</td><td><b>Would you mind closing</b> the door?</td></tr></tbody></table></div>
 <p>Après un modal : <b>base verbale sans to</b> (must <i>go</i>, can <i>speak</i>). Exception : ought to, have to.</p>`],
 ["Gérondif (-ing) ou infinitif (to)", `<p><b>+ -ing</b> : enjoy, avoid, consider, suggest, recommend, finish, mind, keep, postpone, deny, risk, look forward to, be used to, object to, after/before/without + -ing.</p>
 <p><b>+ to</b> : decide, agree, plan, hope, want, need, expect, refuse, offer, promise, manage, fail, afford, would like, tend, seem.</p>
 <div class="tip"><b>Mémo :</b> « to » préposition (look forward <b>to</b>, be used <b>to</b>, object <b>to</b>, contribute <b>to</b>, be committed <b>to</b>) → toujours <b>-ing</b>. Test : si tu peux mettre un nom après (I look forward to <i>the meeting</i>), alors c'est -ing.</div>
 <p>Changent de sens : <b>stop doing</b> (arrêter de) / <b>stop to do</b> (s'arrêter pour) · <b>remember doing</b> (se souvenir d'avoir fait) / <b>remember to do</b> (penser à faire) · <b>forget</b> pareil.</p>
 <p><b>make / let / have + quelqu'un + base</b> : The boss <i>made us redo</i> it.</p>`],
 ["Formes des mots (nom, adjectif, adverbe)", `<p>Au TOEIC, une question sur trois de la partie 5 te donne 4 formes du même mot. Regarde la place du trou :</p>
 <div class="tablewrap"><table><thead><tr><th>Place</th><th>Il faut</th><th>Exemple</th></tr></thead><tbody>
 <tr><td>the / a / his + ___ + of / verbe</td><td>Nom</td><td>the <b>success</b> of…</td></tr>
 <tr><td>a / very / the + ___ + nom</td><td>Adjectif</td><td>a <b>reliable</b> supplier</td></tr>
 <tr><td>be / seem / become + ___</td><td>Adjectif</td><td>The results are <b>impressive</b>.</td></tr>
 <tr><td>verbe (+ complément) + ___</td><td>Adverbe</td><td>He spoke <b>clearly</b>.</td></tr>
 <tr><td>be + ___ + participe</td><td>Adverbe</td><td>It was <b>carefully</b> checked.</td></tr>
 <tr><td>___ + adjectif</td><td>Adverbe</td><td><b>extremely</b> busy</td></tr>
 <tr><td>will / can / to + ___</td><td>Verbe à la base</td><td>to <b>expand</b></td></tr></tbody></table></div>
 <div class="tip"><b>Terminaisons :</b> Nom : -tion, -sion, -ment, -ity, -ness, -ance, -ence, -er/-or (personne). Adjectif : -ful, -ous, -ive, -able, -ible, -al, -ent, -ant, -ic. Adverbe : -ly. Verbe : -ize, -ify, -en.<br><b>-ed / -ing :</b> une personne est <i>interested, bored, satisfied</i> (elle ressent) ; une chose est <i>interesting, boring, satisfying</i> (elle provoque).</div>`],
 ["Prépositions de temps et de lieu", `<p><b>at</b> + heure (at 5 p.m., at noon, at night) · <b>on</b> + jour / date (on Monday, on May 3rd) · <b>in</b> + mois, année, saison, partie de journée (in June, in 2027, in the morning).</p>
 <p><b>by</b> = au plus tard (submit it by Friday) · <b>until</b> = jusqu'à, ça dure (open until 8) · <b>during</b> + nom (during the meeting) · <b>for</b> + durée · <b>since</b> + point de départ · <b>within</b> = dans un délai de (within 30 days).</p>
 <p>Lieu : <b>at</b> an address / the reception · <b>in</b> a city / a building / a room · <b>on</b> a floor / a street / the table.</p>
 <div class="tip"><b>Couples verbe + préposition fréquents :</b> depend on, rely on, focus on, apply for, responsible for, interested in, invest in, participate in, comply with, deal with, familiar with, aware of, in charge of, according to, due to, refer to.</div>`],
 ["Connecteurs logiques", `<div class="tablewrap"><table><thead><tr><th>Idée</th><th>+ nom / -ing</th><th>+ sujet + verbe</th><th>En début de phrase</th></tr></thead><tbody>
 <tr><td>Opposition</td><td>despite, in spite of</td><td>although, even though, whereas</td><td>However, Nevertheless</td></tr>
 <tr><td>Cause</td><td>because of, due to, owing to</td><td>because, since, as</td><td>—</td></tr>
 <tr><td>Conséquence</td><td>—</td><td>so</td><td>Therefore, As a result, Consequently</td></tr>
 <tr><td>But</td><td>in order to + base</td><td>so that</td><td>—</td></tr>
 <tr><td>Ajout</td><td>in addition to, besides</td><td>—</td><td>Moreover, Furthermore, In addition</td></tr></tbody></table></div>
 <div class="tip"><b>Méthode :</b> regarde ce qui suit le trou. Un nom → despite / because of / due to. Un sujet + verbe → although / because. Une virgule après → However / Therefore.</div>`],
 ["Pronoms relatifs", `<p><b>who</b> (personne sujet) · <b>whom</b> (personne complément, formel) · <b>which</b> (chose) · <b>that</b> (personne ou chose, sans virgule) · <b>whose</b> + nom (dont, possession) · <b>where</b> (lieu) · <b>when</b> (temps) · <b>what</b> (ce que, sans antécédent).</p>
 <div class="ex">The supplier <b>whose</b> prices are lowest… · The office <b>where</b> I work… · <b>What</b> we need is time.</div>`],
 ["Quantités, comparatifs, articles", `<p><b>Dénombrable</b> (errors, employees) : many, few, a few, fewer, a number of. <b>Indénombrable</b> (time, money, information, equipment, advice, furniture) : much, little, a little, less, an amount of.</p>
 <p><b>each / every</b> + singulier · <b>all / both / several</b> + pluriel · <b>neither of</b> (aucun des deux) · <b>none of</b> (aucun).</p>
 <p>Comparatif : court <b>-er than</b> (faster), long <b>more … than</b> (more reliable), irréguliers <b>good/better/best, bad/worse/worst</b>. Superlatif : <b>the -est / the most</b>. Égalité : <b>as … as</b>. Renforcer : <b>much / far</b> better.</p>
 <p>Articles : <b>an</b> devant un son voyelle (an hour, an MBA) ; pas d'article devant les noms au sens général (Money is important).</p>`],
 ["Faux amis et mots qui se ressemblent", `<div class="tablewrap"><table><thead><tr><th>Mot</th><th>Sens réel</th><th>À ne pas confondre</th></tr></thead><tbody>
 <tr><td>actually</td><td>en fait</td><td>actuellement = currently</td></tr>
 <tr><td>eventually</td><td>finalement</td><td>éventuellement = possibly</td></tr>
 <tr><td>library</td><td>bibliothèque</td><td>librairie = bookshop</td></tr>
 <tr><td>to assist</td><td>aider</td><td>assister à = to attend</td></tr>
 <tr><td>sensible</td><td>raisonnable</td><td>sensible = sensitive</td></tr>
 <tr><td>lend / borrow</td><td>prêter / emprunter</td><td></td></tr>
 <tr><td>rise / raise</td><td>monter / augmenter qqch</td><td></td></tr>
 <tr><td>affect / effect</td><td>verbe / nom</td><td></td></tr>
 <tr><td>economic / economical</td><td>de l'économie / économe</td><td></td></tr>
 <tr><td>personal / personnel</td><td>personnel (privé) / le personnel</td><td></td></tr></tbody></table></div>`]
];
L.push(...LESSONS2);
$("#lessons").innerHTML = `<div class="toc">${L.map((l, i) => `<a href="#lesson-${i}" data-open="${i}">${l[0]}</a>`).join("")}</div>` +
  L.map((l, i) => `<details class="lesson" id="lesson-${i}"><summary>${l[0]}</summary>${l[1]}</details>`).join("");
$("#lessons").querySelectorAll("[data-open]").forEach(a => a.addEventListener("click", e => {
  e.preventDefault(); const d = $("#lesson-" + a.dataset.open); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" });
}));

/* ---------- Verbes irréguliers ---------- */
const IRR = "be was/were been être|become became become devenir|begin began begun commencer|bring brought brought apporter|build built built construire|buy bought bought acheter|catch caught caught attraper|choose chose chosen choisir|come came come venir|cost cost cost coûter|cut cut cut couper|deal dealt dealt traiter|do did done faire|draw drew drawn dessiner, tirer|drink drank drunk boire|drive drove driven conduire|eat ate eaten manger|fall fell fallen tomber|feel felt felt ressentir|find found found trouver|fly flew flown voler (avion)|forget forgot forgotten oublier|get got got(ten) obtenir|give gave given donner|go went gone aller|grow grew grown grandir, croître|have had had avoir|hear heard heard entendre|hold held held tenir|keep kept kept garder|know knew known savoir|lead led led diriger|leave left left partir, laisser|lend lent lent prêter|let let let laisser|lose lost lost perdre|make made made faire, fabriquer|mean meant meant signifier|meet met met rencontrer|pay paid paid payer|put put put mettre|read read read lire|ring rang rung sonner|rise rose risen monter|run ran run courir, diriger|say said said dire|see saw seen voir|seek sought sought chercher|sell sold sold vendre|send sent sent envoyer|set set set fixer|shut shut shut fermer|sing sang sung chanter|sit sat sat s'asseoir|speak spoke spoken parler|spend spent spent dépenser, passer|stand stood stood être debout|take took taken prendre|teach taught taught enseigner|tell told told raconter, dire|think thought thought penser|understand understood understood comprendre|wear wore worn porter (vêtement)|win won won gagner|write wrote written écrire";
$("#irr tbody").innerHTML = IRR_LIST.map(v => `<tr><td>${v.b}</td><td>${v.p}</td><td>${v.pp}</td><td>${v.fr}</td></tr>`).join("");


/* ---------- Navigation ---------- */
const VIEWS = ["quiz", "memo", "lecons", "verbes"];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "quiz";
  VIEWS.forEach(x => { $("#view-" + x).hidden = x !== v; });
  document.querySelectorAll("nav.tabs button").forEach(a => a.setAttribute("aria-current", a.dataset.view === v ? "page" : "false"));
}
document.querySelectorAll("nav.tabs button").forEach(b => b.addEventListener("click", () => { location.hash = "#" + b.dataset.view; }));
window.addEventListener("hashchange", route);


window.OVALE_P5 = (t) => makeP5(t && t !== "regles" && t !== "irr" ? t : "all"); window.OVALE_THEME_LABEL = THEME_LABEL;
route(); drawLevels(); drawChips(); updateScores(); newQ(); initAI();
})();
