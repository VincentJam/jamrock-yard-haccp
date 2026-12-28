"use strict";
// Jamrock Yard HACCP : version anglaise (par personne), QR code allergènes, écran Contrôle sanitaire,
// heures prévues vs pointées, factures fournisseurs lues dans Gmail

// ====================== 1. VERSION ANGLAISE ======================
const LANG9={
 key:()=>"jy-lang-"+(S.me?S.me.id:"x"),
 get(){try{return localStorage.getItem(this.key())||localStorage.getItem("jy-lang")||"fr"}catch(e){return"fr"}},
 set(v){try{localStorage.setItem(this.key(),v);localStorage.setItem("jy-lang",v)}catch(e){}},
 en(){return this.get()==="en"}
};
const DAY9={lundi:"Monday",mardi:"Tuesday",mercredi:"Wednesday",jeudi:"Thursday",vendredi:"Friday",samedi:"Saturday",dimanche:"Sunday"};
const DAB9={lun:"Mon",mar:"Tue",mer:"Wed",jeu:"Thu",ven:"Fri",sam:"Sat",dim:"Sun"};
const MON9={"janv.":"Jan","févr.":"Feb",mars:"Mar","avr.":"Apr",mai:"May",juin:"Jun","juil.":"Jul","août":"Aug","sept.":"Sep","oct.":"Oct","nov.":"Nov","déc.":"Dec",
 janvier:"January",février:"February",avril:"April",juillet:"July",septembre:"September",octobre:"October",novembre:"November",décembre:"December"};
const pl9=(n,w)=>`${n} ${w}${Number(n)>1?"s":""}`;
const EN9={
 // accueil, pointage
 "ARRIVÉE":"CLOCK IN","DÉPART":"CLOCK OUT","ARRIVÉE / DÉPART":"CLOCK IN / OUT","Clock in · avec ton code employé":"with your employee code","Clock in / out · avec ton code employé":"with your employee code",
 "DAILY CHECK":"DAILY CHECK","PRÉPA / DLC":"PREP / USE-BY","LIVRAISON":"DELIVERY","COMMANDER":"ORDER",
 "Fermé aujourd'hui":"Closed today","Préparation, étiquette, photo":"Prep, label, photo","Rien d'attendu aujourd'hui":"Nothing expected today","Passer une commande":"Place an order",
 "Active les notifications pour recevoir les rappels → Plus":"Turn on notifications to get reminders → More","Plus : allergènes, procédures, notifications ›":"More: allergens, procedures, notifications ›",
 "Accueil":"Home","Suivi gérant":"Manager view","Qui es-tu ?":"Who are you?","← Changer de personne":"← Someone else","Tape ton code employé":"Enter your employee code",
 "Vérification…":"Checking…","Le check du jour n'est pas fini":"Daily check not finished","Faire le check maintenant":"Do it now","Pointer mon départ quand même":"Clock out anyway",
 "Annuler":"Cancel","Code incorrect · Wrong code":"Wrong code","Pas de réseau, réessaie · No network":"No network, try again","Erreur, réessaie · Error, try again":"Error, try again",
 "Trop d'essais : attends quelques minutes · Too many tries":"Too many tries: wait a few minutes","Pas de réseau : le pointage a besoin d'internet":"No network: clocking in needs internet",
 "Pas de réseau":"No network","Connexion impossible, réessaie":"Cannot sign in, try again","Contrôle sanitaire":"Health inspection","Langue":"Language",
 // prépa
 "Prépa / DLC":"Prep / use-by","Touche ce que tu viens de préparer, d'ouvrir ou de décongeler":"Tap what you just prepared, opened or thawed","Autre produit · Other":"Other product",
 "← Prépa / DLC":"← Prep / use-by","Écris sur l'étiquette · Write on the label":"Write on the label","tes initiales":"your initials","Prendre la photo":"Take the photo","Reprendre":"Retake",
 "Enregistrer · Save":"Save","Prends d'abord la photo":"Take the photo first","Prends d'abord la photo de l'étiquette":"Take a photo of the label first",
 "Photo de l'étiquette sur le bac (obligatoire)":"Photo of the label on the container (required)","Photo de l'étiquette sur le bac (facultatif)":"Photo of the label on the container (optional)",
 "En stock":"In stock","Classé par DLC · touche « Utilisé » ou « Jeté » quand le bac est fini":"Sorted by use-by date · tap “Used” or “Thrown away” when the container is finished",
 "Utilisé":"Used","Jeté":"Thrown away","Rien en stock pour l'instant.":"Nothing in stock yet.","Produit marqué jeté":"Marked as thrown away","Produit marqué utilisé":"Marked as used",
 "Préparation maison":"Homemade prep","Produit ouvert":"Opened product","Décongelé":"Thawed","Poulet jerk mariné":"Marinated jerk chicken","Poulet jerk cuit":"Cooked jerk chicken","Sauce jerk maison":"Homemade jerk sauce",
 "Procédure":"Procedure",
 // livraison / réception
 "Livraison":"Delivery","Delivery · contrôle à l'arrivée du livreur":"Check when the driver arrives","Contrôler la livraison":"Check the delivery","Aujourd'hui":"Today","En retard":"Late",
 "Aucune livraison attendue aujourd'hui. Chaque commande passée dans l'appli arrive ici toute seule, prête à contrôler.":"No delivery expected today. Every order placed in the app shows up here, ready to check.",
 "À venir":"Coming up","Arrivée en avance":"Arrived early","Livraison sans commande":"Delivery without an order","Livraison sans commande (FoodFlow, autre)":"Delivery without an order (FoodFlow, other)",
 "← Réception":"← Delivery","Produits reçus":"Items received","Décoche ce qui n'est pas arrivé, corrige la quantité si besoin":"Untick what didn't arrive, fix the quantity if needed",
 "Type":"Type","Température à cœur ou entre deux colis":"Core temperature or between two boxes","Emballages intacts et propres":"Packaging intact and clean","DLC / DDM correctes":"Use-by / best-before dates OK",
 "Étiquetage et estampille sanitaire présents":"Labels and health mark present","Action (refus, avoir, produit isolé…)":"Action (refused, credit note, item set aside…)",
 "Photo du bon de livraison ou des étiquettes":"Photo of the delivery note or labels","Ajouter une photo":"Add a photo","Conforme":"Compliant","Non conforme":"Not compliant",
 "Valider la réception":"Confirm delivery","Enregistrer la réception":"Save delivery","Dernières réceptions":"Recent deliveries","Aucune réception enregistrée.":"No deliveries recorded.",
 "Fournisseur":"Supplier","Produits livrés":"Items delivered","Frais (0 à +4 °C)":"Chilled (0 to +4 °C)","Surgelé (≤ −18 °C)":"Frozen (≤ −18 °C)","Sec / épicerie":"Dry goods",
 "Température non conforme pour du frais (max +4 °C).":"Temperature not OK for chilled goods (max +4 °C).","Température non conforme pour du surgelé (max −18 °C).":"Temperature not OK for frozen goods (max −18 °C).",
 "Indique la température relevée":"Enter the measured temperature","Indique l'action prise pour la non-conformité":"Enter the action taken","Réception enregistrée":"Delivery saved",
 "ex. carton refusé au livreur":"e.g. box refused","ex. steaks hachés, salades, pains":"e.g. burger patties, salad, buns","ex. Metro":"e.g. Metro",
 // commandes
 "Commandes":"Orders","Envoyées par mail au fournisseur":"Sent to the supplier by email","Dernières commandes":"Recent orders","Aucune commande pour l'instant.":"No orders yet.",
 "← Fournisseurs":"← Suppliers","Livraison souhaitée":"Delivery date","Autre produit":"Other product","Produit":"Product","Qté":"Qty","Unité":"Unit","Remarque pour le fournisseur":"Note for the supplier",
 "Vérifier et envoyer":"Review and send","Envoyer la commande":"Send the order","Modifier":"Edit","Ouvrir dans ma messagerie":"Open in my email app","Pré-remplir avec les quantités habituelles":"Pre-fill usual quantities",
 "En cours d'envoi":"Sending","Envoyée":"Sent","Envoyée (messagerie)":"Sent (email app)","Non envoyée":"Not sent","Reçue":"Received","Reçue (manquants)":"Received (missing items)","Confirmée":"Confirmed","Sans réponse":"No reply","À voir":"To check",
 "La commande n'est pas partie":"The order was not sent","Réessayer":"Retry","Réessayer l'envoi":"Retry sending","Fermer":"Close","Recommander pareil":"Order the same again","Réceptionner":"Receive",
 "Attention : heure limite dépassée":"Warning: order deadline passed","Confirmer la commande quand même":"Send the order anyway","Pas encore de réponse du fournisseur.":"No reply from the supplier yet.",
 "Tu peux changer la date de livraison, ou confirmer l'envoi quand même.":"You can change the delivery date, or send it anyway.","au plus tôt":"as soon as possible","Moins":"Less","Plus":"More",
 "Pas encore de produits pour ce fournisseur.":"No products for this supplier yet.","Le gérant ajoute les fournisseurs.":"The manager adds suppliers.","Toujours en échec":"Still failing",
 // check du jour
 "Checklists":"Checklists","Checklist du jour":"Daily checklist","Responsable":"In charge","pas désigné":"not assigned","Toutes les tâches":"All tasks","Fait":"Done","À faire":"To do","Écart":"Deviation",
 "PHOTO":"PHOTO","C'est fait":"Done","Plus tard":"Later","Valider":"Confirm","Valider les températures":"Save temperatures","Valider le nettoyage":"Save cleaning","Retour à l'accueil":"Back to home",
 "D'après le planning, pas de service aujourd'hui : rien à faire.":"No service today according to the schedule: nothing to do.","Hors norme : qu'as-tu fait ?":"Out of range: what did you do?",
 "Lis chaque thermomètre et tape la valeur. Les congélateurs ont déjà le signe moins.":"Read each thermometer and type the value. Freezers already have the minus sign.",
 "Coche ce qui est fait. Les tâches de la semaine ou du mois ne sont pas cochées d'office : coche-les seulement si tu les as faites.":"Tick what's done. Weekly and monthly tasks aren't ticked by default: tick them only if you did them.",
 "Températures des frigos":"Fridge temperatures","DLC : jeter ce qui est dépassé":"Use-by: throw away what's past","Sonde à cœur : poulet jerk":"Core probe: jerk chicken","Huile de friture":"Frying oil","Nettoyage":"Cleaning",
 "Test du thermomètre (1 fois par mois)":"Thermometer test (once a month)","Restes filmés et étiquetés":"Leftovers wrapped and labelled",
 "Sur une cuisson du jour : plante la sonde au cœur du morceau le plus épais. Au moins +75 °C.":"On today's cooking: push the probe into the thickest piece. At least +75 °C.",
 "Remplis un verre de glaçons et d'un peu d'eau froide. Plonge la sonde 2 minutes et tape la valeur : elle doit afficher 0 °C (entre −1 et +1). C'est la preuve, demandée en contrôle, que le thermomètre mesure juste.":"Fill a glass with ice and a little cold water. Leave the probe in for 2 minutes and type the value: it should read 0 °C (between −1 and +1). Inspectors ask for this proof that the thermometer is accurate.",
 "Hors norme.":"Out of range.","Qu'as-tu fait ?":"What did you do?","← Corriger la valeur":"← Fix the value","← Retour":"← Back","Attendu":"Expected","une fois que c'est propre.":"once it's clean.",
 "Cuisson prolongée, puis re-sondé : c'est bon":"Cooked longer, probed again: OK","Produit jeté":"Product thrown away","Autre (voir commentaire)":"Other (see comment)","Réchauffé à +63 °C ou plus":"Reheated to +63 °C or more",
 "Thermomètre réglé, puis revérifié":"Thermometer adjusted, then checked again","Thermomètre remplacé":"Thermometer replaced","Porte refermée, nouveau contrôle dans 1 h":"Door closed, check again in 1 h",
 "Produits transférés dans un autre équipement":"Products moved to another unit","Produits jetés":"Products thrown away","Réglage du thermostat":"Thermostat adjusted","Technicien appelé":"Technician called",
 "Aucun produit à DLC dépassée dans l'appli. Jette quand même tout bac sans étiquette ou à date passée.":"No past use-by products in the app. Still throw away any unlabelled or out-of-date container.",
 "Composés polaires (%)":"Polar compounds (%)","si tu as le testeur":"if you have the tester","Réutiliser":"Reuse","Filtrage":"Filter","Changement d'huile":"Oil change",
 "Plan de travail":"Worktop","Sol":"Floor","Plonge":"Sink area","Four":"Oven","Évacuation eau":"Drains","Intérieur des frigos et joints":"Inside fridges and seals","Filtres de hotte":"Hood filters",
 "Congélateurs (bacs et joints)":"Freezers (bins and seals)","Murs, plafonds et luminaires":"Walls, ceilings and lights","Réserve sèche et étagères":"Dry store and shelves","Bac à graisse":"Grease trap",
 "Quotidien":"Daily","Hebdomadaire":"Weekly","Tous les 14 jours":"Every 14 days","Mensuel":"Monthly","hebdomadaire":"weekly","mensuel":"monthly","tous les 14 jours":"every 14 days",
 "Écart enregistré":"Deviation saved","Photo ajoutée":"Photo added","Envoi de la photo…":"Uploading photo…","Échec de l'envoi de la photo":"Photo upload failed","Températures enregistrées":"Temperatures saved",
 "Nettoyage enregistré":"Cleaning saved","Coche au moins une tâche faite":"Tick at least one task","Tape la température lue":"Type the temperature",
 // écran cuisine
 "Touche l'écran pour faire une tâche":"Tap the screen to do a task","Touche l'écran pour revenir à l'appli":"Tap the screen to go back to the app","Tout est fait":"All done","Terminé":"Done",
 "Responsable pas désigné":"Nobody in charge","Chargement de l'écran cuisine…":"Loading kitchen screen…","Écran cuisine":"Kitchen screen",
 // plus, divers
 "Tous les modules":"All modules","Allergènes":"Allergens","Les 14 allergènes par plat":"The 14 allergens per dish","Traçabilité & DLC":"Traceability & use-by","Réception":"Delivery","Non-conformités":"Deviations",
 "Notifications sur cet appareil":"Notifications on this device","Activer les notifications":"Turn on notifications","Activées":"On","Désactivées":"Off","Envoyer un test":"Send a test","Désactiver":"Turn off",
 "Rappels : températures et nettoyage pas faits, DLC du jour, heure limite de commande.":"Reminders: temperatures and cleaning not done, today's use-by dates, order deadline.",
 "Pas de connexion : réessaie quand le réseau revient.":"No connection: try again when the network is back.","Ton compte ne permet pas cette action.":"Your account can't do this.","Échec de l'enregistrement, réessaie.":"Saving failed, try again.",
 "Préparations du jour, étiquette, photo":"Today's preps, label, photo","· Cancel":"",
 "Si un inspecteur arrive":"If an inspector arrives","Reste calme et poli, propose-lui de s'installer, et préviens le gérant. Montre-lui cet écran : tout ce qu'il demande habituellement est ici. Le dossier PDF reprend les 3 derniers mois de registres.":"Stay calm and polite, offer them a seat, and call the manager. Show them this screen: everything they usually ask for is here. The PDF file covers the last 3 months of records.",
 "Préparer le dossier PDF (3 derniers mois)":"Prepare the PDF file (last 3 months)","Registres des 30 derniers jours":"Records for the last 30 days","relevés de température":"temperature readings","hors norme, avec action notée":"out of range, with action recorded",
 "tâches de nettoyage faites":"cleaning tasks done","livraisons contrôlées":"deliveries checked","produits tracés (DLC)":"products tracked (use-by)","contrôles d'huile":"oil checks","checks du jour faits":"daily checks done","écarts encore ouverts":"deviations still open",
 "Documents à présenter":"Documents to show","Manquant":"Missing","expiré":"expired","Allergènes et origine des viandes":"Allergens and meat origin","Voir":"View","Équipements froids surveillés":"Monitored cold units","Plan de nettoyage":"Cleaning plan","Écarts ouverts":"Open deviations",
 "Plan de Maîtrise Sanitaire (PMS)":"Food safety plan (PMS)","Attestation formation hygiène (14 h)":"Food hygiene training certificate (14 h)","Déclaration d'activité DDPP (Cerfa 13984)":"Business declaration to the health authority (Cerfa 13984)",
 "Lutte contre les nuisibles (contrat + rapports)":"Pest control (contract + reports)","Chargement…":"Loading…","date d'ouverture pas encore réglée":"opening date not set yet","Le check du jour, une tâche par écran":"Daily check, one task per screen","Contrôle des livraisons":"Delivery checks"
};
const EN9R=[
 [/(\d{1,2}) h (\d{2})/g,"$1:$2"],
 [/\b(lun|mar|mer|jeu|ven|sam|dim)\. (\d{1,2}) (janv\.|févr\.|mars|avr\.|mai|juin|juil\.|août|sept\.|oct\.|nov\.|déc\.)/g,(m,a,d,mo)=>`${DAB9[a]} ${d} ${MON9[mo]}`],
 [/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) (\d{1,2}) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/gi,(m,a,d,mo)=>`${DAY9[a.toLowerCase()]} ${d} ${MON9[mo.toLowerCase()]||mo}`],
 [/(\d+) tâches? à faire · avant /g,(m,n)=>`${pl9(n,"task")} left · before `],[/(\d+) tâches? à faire/g,(m,n)=>`${pl9(n,"task")} to do`],
 [/^Fait à (.+) · bravo$/,"Done at $1 · well done"],[/^Fait · bravo$/,"Done · well done"],[/ · EN RETARD/g," · LATE"],[/^EN RETARD$/,"LATE"],
 [/(\d+) produits? à jeter \(DLC dépassée\)/g,(m,n)=>`${pl9(n,"item")} to throw away (past use-by)`],[/(\d+) à utiliser aujourd'hui/g,"$1 to use today"],
 [/(\d+) préparations? aujourd'hui/g,(m,n)=>`${pl9(n,"prep")} today`],[/ · attendue aujourd'hui/g," · expected today"],[/ · en retard/g," · late"],
 [/^Prochaine : (.+) (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/,(m,a,d)=>`Next: ${a} ${DAY9[d]}`],
 [/(\d+) commandes? pas parties?/g,(m,n)=>`${pl9(n,"order")} not sent`],[/^Problème signalé : /,"Problem reported: "],[/ avant (\d{1,2}):(\d{2})/g," before $1:$2"],
 [/^Clock out · arrivé à (.+)$/,"since $1"],[/^Il reste (\d+) tâches?\. Tu peux le faire maintenant avant de partir\.$/,(m,n)=>`${pl9(n,"task")} left. You can do it now before you leave.`],
 [/^(Arrivée|Départ) enregistrée? à (.+)$/,(m,a,t)=>`${a==="Arrivée"?"Clocked in":"Clocked out"} at ${t}`],[/^Bonjour (.+) !$/,"Hi $1!"],[/^Bonne fin de service (.+) !$/,"Have a good one, $1!"],
 [/^(.+) enregistré · DLC (.+)$/,"$1 saved · use-by $2"],[/^Commande envoyée à (.+?)( · à contrôler dans Livraison à l'arrivée)?$/,(m,a,b)=>`Order sent to ${a}${b?" · check it in Delivery when it arrives":""}`],
 [/^Commande envoyée$/,"Order sent"],[/^Envoyer à (.+) \?$/,"Send to $1?"],[/^À : /,"To: "],[/^Copie : /,"Cc: "],[/^De : /,"From: "],[/^Livraison au plus tôt/,"Delivery as soon as possible"],[/^Livraison /,"Delivery "],[/ · au moins /g," · at least "],
 [/(\d+) produits? pré-remplis? d'après (\d+) commandes?( du même jour)?\. Ajuste si besoin\./,(m,a,b,c)=>`${pl9(a,"item")} pre-filled from ${pl9(b,"order")}${c?" on the same weekday":""}. Adjust if needed.`],
 [/ prend les commandes jusqu'à (.+) la veille de la livraison\. Pour une livraison (.+), l'heure limite est passée : le fournisseur risque de ne pas prendre la commande en compte\./,(m,h,d)=>` takes orders until ${h} the day before delivery. For a delivery on ${d}, the deadline has passed: the supplier may not process the order.`],
 [/(\d+) produits? · dernière commande /g,(m,n)=>`${pl9(n,"item")} · last order `],[/^(\d+) produits?$/,(m,n)=>pl9(n,"item")],[/(\d+) produits? · commandé /g,(m,n)=>`${pl9(n,"item")} · ordered `],[/ · prévue? /g," · due "],[/^prévue /,"due "],
 [/(\d+) lignes?/g,(m,n)=>pl9(n,"line")],[/ · livraison /g," · delivery "],[/^commandé : (.+)$/,"ordered: $1"],[/^Commande du (.+)$/,"Order of $1"],
 [/^Checklist du jour · à finir avant (.+)$/,"Daily checklist · finish before $1"],[/^Checklist du jour · /,"Daily checklist · "],[/à finir before /g,"finish before "],[/(\d+) sur (\d+) à relever/g,"$1 of $2 to record"],[/ °C à /g," °C to "],[/^(Préparation maison|Produit ouvert|Décongelé)( · |$)/,(m,a,b)=>EN9[a]+b],[/^(\d+) sur (\d+)$/,"$1 of $2"],[/^(\d+) sur (\d+) à relever$/,"$1 of $2 to record"],[/ · encore (\d+) tâches?$/,(m,n)=>` · ${pl9(n,"task")} left`],
 [/^(.+) : terminé$/,(m,a)=>`${a==="Checklist du jour"?"Daily checklist":a}: done`],[/^Fini à (.+?)( · (\d+) min de retard)?$/,(m,t,x,n)=>`Finished at ${t}${n?` · ${n} min late`:""}`],
 [/^Ensuite : (.+) \(avant (.+)\)$/,"Next: $1 (before $2)"],[/^Relevé à (.+) par (.+)$/,"Recorded at $1 by $2"],[/^(.+) hors norme : choisis ce que tu as fait$/,"$1 out of range: choose what you did"],
 [/^Valeur illisible pour (.+)$/,"Unreadable value for $1"],[/^Il manque : (.+)$/,"Missing: $1"],[/^Températures enregistrées · (\d+) écarts?$/,(m,n)=>`Temperatures saved · ${pl9(n,"deviation")}`],
 [/^Prends la photo : (.+)$/,"Take the photo: $1"],[/^Photo manquante : (.+)$/,"Missing photo: $1"],[/^Enregistré · (\d+) tâches? pas faites? : la checklist reste rouge$/,(m,n)=>`Saved · ${pl9(n,"task")} not done: the checklist stays red`],
 [/^Lis le thermomètre et tape la valeur\. Normal :$/,"Read the thermometer and type the value. Normal:"],[/\bau moins /g,"at least "],[/\bau plus /g,"at most "],[/^entre (.+) et (.+)$/,"between $1 and $2"],
 [/^(.+) : fait$/,"$1: done"],[/^(.+) : (.+) enregistré$/,"$1: $2 saved"],[/^(.+) \((hebdomadaire|mensuel|tous les 14 jours)\)$/,(m,a,f)=>`${EN9[a]||a} (${EN9[f]})`],
 [/^EN RETARD · limite (.+)$/,"LATE · deadline $1"],[/^avant (.+)$/,"before $1"],[/^Responsable : /,"In charge: "],[/(\d+) produits? à DLC dépassée : à jeter maintenant/,(m,n)=>`${pl9(n,"item")} past use-by: throw away now`],
 [/^(\d+) produits? à jeter maintenant$/,(m,n)=>`${pl9(n,"item")} to throw away now`],[/^\(DLC dépassée\) : jette-les? puis touche « Jeté » en bas\.$/,"(past use-by): throw away, then tap “Thrown away” below."],
 [/^Fait le (.+) · DLC$/,"Made on $1 · use-by"],[/(\d+) plats? à la carte/g,(m,n)=>`${pl9(n,"dish")} on the menu`],[/(\d+) sans origine de viande/g,"$1 without meat origin"],[/ · (\d+) non conformes/g," · $1 not compliant"],[/ · (\d+) jetés/g," · $1 thrown away"],[/ · (\d+) en retard/g," · $1 late"],[/^(.+) · photo$/,(m,a)=>`${EN9[a]||a} · photo`],[/^Lot (.+) · tes initiales$/,"Batch $1 · your initials"],[/ · DLC (\d)/g," · use-by $1"],[/^DLC (\d)/,"Use-by $1"],[/ \(dépassée\)/g," (past)"],[/ \(aujourd'hui\)/g," (today)"],[/ · lot /g," · batch "],
 [/^Livraison attendue$/,"Expected delivery"],[/^Réception (.+)$/,"Delivery $1"]
];
function tr9s(t){
 const core=String(t).trim();if(!core)return t;
 let r=EN9[core];
 if(r==null){r=core;for(const [re,rep] of EN9R)r=r.replace(re,rep);if(r===core)return t}
 return String(t).replace(core,r);
}
function tr9(root){
 if(!root||!LANG9.en())return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const ns=[];while(w.nextNode())ns.push(w.currentNode);
 for(const n of ns){const v=n.nodeValue;if(!/[A-Za-zÀ-ÿ]/.test(v))continue;const t=tr9s(v);if(t!==v)n.nodeValue=t}
 root.querySelectorAll("[placeholder],[aria-label],option").forEach(el=>{
  if(el.tagName==="OPTION"){const v=el.textContent,t=tr9s(v);if(t!==v)el.textContent=t;return}
  for(const a of ["placeholder","aria-label"]){const v=el.getAttribute(a);if(v){const t=tr9s(v);if(t!==v)el.setAttribute(a,t)}}});
}
const _render9=render;
render=function(){
 _render9();
 document.body.classList.toggle("en9",LANG9.en());
 document.documentElement.lang=LANG9.en()?"en":"fr";
 tr9($("#view"));tr9($("#tabs"));tr9($("#todayLbl"));
};
const _openSheet9=openSheet;
openSheet=function(h){_openSheet9(h);tr9($("#sheet"))};
const _toast9=toast;
toast=function(m){_toast9(LANG9.en()?tr9s(String(m)):m)};
function langSwitch9(){const en=LANG9.en();return`<div class="lang9" role="group" aria-label="Langue"><button data-act="lang9" data-v="fr" aria-pressed="${!en}">FR</button><button data-act="lang9" data-v="en" aria-pressed="${en}">EN</button></div>`}
ACTS.lang9=function(b){LANG9.set(b.dataset.v);render()};

// ====================== styles communs ======================
(function(){const st=document.createElement("style");st.textContent=`
body.en9 .t8t small,body.en9 .en8{display:none}
.lang9{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;align-self:center}
.lang9 button{border:0;background:transparent;font:inherit;font-weight:700;padding:8px 16px;cursor:pointer;color:var(--muted)}
.lang9 button[aria-pressed="true"]{background:var(--accent);color:var(--accent-fg)}
.foot9{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ctl9{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:var(--fg);text-decoration:none;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.qr9{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.qr9 .qrbox{width:150px;height:150px;background:#fff;border-radius:10px;padding:6px}.qr9 .qrbox svg{width:100%;height:100%}
#print9{display:none}
@media print{body.print9>*:not(#print9){display:none!important}body.print9 #print9{display:flex!important}}
#print9{flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:30px;text-align:center;font-family:Arial,sans-serif;color:#000;min-height:95vh}
#print9 h1{font-size:44px;margin:0}#print9 p{font-size:20px;margin:0}#print9 .qrp{width:360px;height:360px}#print9 .qrp svg{width:100%;height:100%}
.k9{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.k9 div{background:var(--sunk);border-radius:12px;padding:12px}.k9 b{display:block;font-family:var(--font-d);font-size:26px}.k9 span{font-size:13px;color:var(--muted)}
.k9 .bad{background:var(--bad-bg)}.k9 .bad b{color:var(--bad)}
.alert9{display:inline-block;font-size:12px;font-weight:700;color:var(--bad);background:var(--bad-bg);border-radius:6px;padding:1px 6px;margin:2px 4px 0 0}
.prv9{font-size:12.5px;color:var(--muted)}
.pl9 input{width:100%;min-width:0;padding:8px 6px;font-size:13px}
.pl9{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.pl9 label{font-size:11px;color:var(--muted);display:flex;flex-direction:column;gap:2px}
.f9 input{width:100px;padding:6px 8px}.f9 select{max-width:220px}
`;document.head.appendChild(st)})();

// ====================== accueil : contrôle + langue ======================
const _acc9=VIEWS.accueil;
VIEWS.accueil=()=>{
 const h=_acc9();if(!S.ready)return h;
 const foot=`<div class="foot9"><a class="ctl9" href="#controle">${ico("alert",18)} Contrôle sanitaire</a>${langSwitch9()}</div>`;
 if(h.includes('<a class="more8"'))return h.replace('<a class="more8"',foot+'<a class="more8"');
 if(h.includes('<h3 class="sec8">'))return h.replace('<h3 class="sec8">',foot+'<h3 class="sec8">');
 return h+foot;
};
const _plus9=VIEWS.plus;
VIEWS.plus=()=>`<div class="foot9"><span class="sub">Langue · Language</span>${langSwitch9()}</div>`+_plus9();

// ====================== 2. QR CODE ALLERGÈNES ======================
const ALLERG_URL9=location.origin+location.pathname.replace(/[^/]*$/,"")+"allergenes.html";
S.qr9=null;
async function qrSvg9(){
 if(S.qr9)return S.qr9;
 try{await loadScript("vendor/qrcode.js");const qr=window.qrcode(0,"M");qr.addData(ALLERG_URL9);qr.make();S.qr9=qr.createSvgTag({cellSize:8,margin:2,scalable:true});queueRender()}catch(e){console.warn("qr",e)}
 return S.qr9;
}
const _allerg9=VIEWS.allergenes;
VIEWS.allergenes=()=>{
 const h=_allerg9();if(!S.ready)return h;
 if(!S.qr9)qrSvg9();
 const card=`<section class="card"><h3>QR code pour le comptoir</h3>
 <div class="qr9"><div class="qrbox">${S.qr9||""}</div><div style="flex:1;min-width:200px"><p class="sub mt0">Les clients scannent et voient les allergènes de chaque plat (et l'origine des viandes), en français ou en anglais. La page se met à jour toute seule quand tu modifies un plat.</p>
 <div class="btns"><button class="btn primary" data-act="qr9Print" ${S.qr9?"":"disabled"}>Imprimer l'affiche</button><a class="btn" href="${esc(ALLERG_URL9)}" target="_blank" rel="noopener">Voir la page</a></div></div></div>
 ${S.plats.length?"":`<div class="banner">Aucun plat saisi : la page sera vide tant que la carte n'est pas remplie ci-dessous.</div>`}</section>`;
 const i=h.indexOf('<section class="card');return i>=0?h.slice(0,i)+card+h.slice(i):card+h;
};
ACTS.qr9Print=function(){
 if(!S.qr9)return;
 let p=$("#print9");if(!p){p=document.createElement("div");p.id="print9";document.body.appendChild(p)}
 p.innerHTML=`<h1>Allergènes · Allergens</h1><p>Scannez pour voir les allergènes de chaque plat<br><i>Scan to see the allergens in each dish</i></p><div class="qrp">${S.qr9}</div>
 <p style="font-size:14px">${esc(ALLERG_URL9)}</p><p style="font-size:16px">Une question ? Demandez à notre équipe · <i>Any question? Ask our team</i></p><p style="font-size:22px;font-weight:bold">${esc(cfg().nom||"Jamrock Yard")}</p>`;
 document.body.classList.add("print9");
 const off=()=>{document.body.classList.remove("print9");window.removeEventListener("afterprint",off)};
 window.addEventListener("afterprint",off);setTimeout(()=>{window.print();setTimeout(off,1500)},50);
};

// ====================== 3. CONTRÔLE SANITAIRE ======================
MODS.push({id:"controle",t:"Contrôle sanitaire",i:"alert",d:"Tout ce qu'un inspecteur demande, sur un écran"});
S.ctl9=null;
async function ctlLoad9(){
 const k=S.today,from=addDays(k,-29),deb=cfg().debut||"";S.ctl9={busy:true};
 const g=(t,cols)=>q(S.sb.from(t).select(cols).gte("date",from).lte("date",k).limit(5000)).catch(e=>{if(isNet(e))throw e;return null});
 try{
  const [temps,nett,recep,prods,huile,refr,chk]=await Promise.all([g("temp_releves","conforme"),g("nettoyage","fait"),g("receptions","conforme"),g("produits","statut"),g("huile","id"),g("refroidissements","id"),g("checklist","date,statut,retard")]);
  let jours=0,ok=0,late=0;const c=ctxS();
  for(let d=deb&&deb>from?deb:from;deb&&d<=k;d=addDays(d,1)){const L=listsFor(Object.assign({},c,{k:d}));if(!L.length)continue;if(d===k)continue;jours++;const f=(chk||[]).filter(r=>r.date===d&&r.statut==="fin");if(!f.length)continue;if(f.some(r=>!(r.retard>0)))ok++;else late++}
  S.ctl9={at:Date.now(),from,deb,temps,nett,recep,prods,huile,refr,jours,ok,late};
 }catch(e){S.ctl9={err:isNet(e)?"Pas de connexion":"Chargement impossible"}}
 render();
}
VIEWS.controle=()=>{
 if(!S.ready)return loading();
 const C=S.ctl9;if(!C||(C.at&&Date.now()-C.at>300000)){if(!C||!C.busy)setTimeout(ctlLoad9,0)}
 const c=cfg(),k=S.today;
 const n=a=>a?a.length:"–",nb=(a,f)=>a?a.filter(f).length:0;
 const docs=DOC_CATS.map(cat=>{const ds=S.docs.filter(d=>d.cat===cat.id);if(!ds.length&&!cat.req)return"";
  return`<div class="row"><span class="stripe ${ds.length?"ok":"bad"}"></span><div class="grow"><div class="t">${esc(cat.nom)}</div>${ds.length?ds.map(d=>`<button class="linkbtn" data-act="openDoc" data-id="${esc(d.id)}">${esc(d.nom)}</button>${d.expire&&diffDays(d.expire,k)<0?' <span class="alert9">expiré</span>':""}`).join("<br>"):`<div class="s" style="color:var(--bad)">Manquant</div>`}</div></div>`}).join("");
 const ncOpen=S.nc.filter(x=>!x.closed);
 const missOrig=S.plats.filter(p=>!String(p.origine||"").trim()).length;
 const kp=C&&C.at?`<div class="k9">
  <div><b>${n(C.temps)}</b><span>relevés de température</span></div><div class="${nb(C.temps,r=>!r.conforme)?"bad":""}"><b>${nb(C.temps,r=>!r.conforme)}</b><span>hors norme, avec action notée</span></div>
  <div><b>${nb(C.nett,r=>r.fait)}</b><span>tâches de nettoyage faites</span></div><div><b>${n(C.recep)}</b><span>livraisons contrôlées${nb(C.recep,r=>!r.conforme)?` · ${nb(C.recep,r=>!r.conforme)} non conformes`:""}</span></div>
  <div><b>${n(C.prods)}</b><span>produits tracés (DLC)${nb(C.prods,r=>r.statut==="jete")?` · ${nb(C.prods,r=>r.statut==="jete")} jetés`:""}</span></div><div><b>${n(C.huile)}</b><span>contrôles d'huile</span></div>
  ${C.deb?`<div class="${C.jours&&C.ok+C.late<C.jours?"bad":""}"><b>${C.ok+C.late}/${C.jours}</b><span>checks du jour faits${C.late?` · ${C.late} en retard`:""}</span></div>`:`<div><b>–</b><span>checks du jour faits</span><span class="sub"> · date d'ouverture pas encore réglée</span></div>`}<div class="${ncOpen.length?"bad":""}"><b>${ncOpen.length}</b><span>écarts encore ouverts</span></div></div>`
  :C&&C.err?`<div class="banner bad">${esc(C.err)}</div>`:`<p class="empty mt0">Chargement…</p>`;
 return`<div class="head"><div><h2>Contrôle sanitaire</h2><div class="sub">${esc(c.nom||"Jamrock Yard")} · Jamstreet, 16 rue de Paradis, 75010 Paris</div></div></div>
 <section class="card"><h3>Si un inspecteur arrive</h3><p class="mt0">Reste calme et poli, propose-lui de s'installer, et préviens le gérant. Montre-lui cet écran : tout ce qu'il demande habituellement est ici. Le dossier PDF reprend les 3 derniers mois de registres.</p>
  <button class="btn primary block" data-act="dossierDDPP" ${RO()}>Préparer le dossier PDF (3 derniers mois)</button></section>
 <section class="card"><h3>Registres des 30 derniers jours</h3>${kp}</section>
 <section class="card flat"><div class="row"><h3>Documents à présenter</h3></div>${docs}</section>
 <section class="card flat"><div class="row"><div class="grow"><h3>Allergènes et origine des viandes</h3><div class="s">${S.plats.length} plat${S.plats.length>1?"s":""} à la carte${missOrig?` · <b style="color:var(--bad)">${missOrig} sans origine de viande</b>`:""}</div></div><a class="btn small" href="#allergenes">Voir</a></div></section>
 <section class="card flat"><div class="row"><h3>Équipements froids surveillés</h3></div>${c.equipements.map(e=>`<div class="row"><div class="grow"><div class="t">${esc(e.nom)}</div><div class="s">${esc(fmtT(e.min))} à ${esc(fmtT(e.max))}</div></div></div>`).join("")}</section>
 <section class="card flat"><div class="row"><h3>Plan de nettoyage</h3></div>${c.nettoyage.map(t=>`<div class="row"><div class="grow"><div class="t">${esc(t.nom)}</div><div class="s">${esc(FREQ[t.freq]||t.freq)}${t.photo?" · photo":""}</div></div></div>`).join("")}</section>
 ${ncOpen.length?`<section class="card flat"><div class="row"><h3>Écarts ouverts</h3></div>${ncOpen.slice(0,15).map(x=>`<div class="row"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(x.description)}</div><div class="s">${esc(frDate(x.date))} · ${esc(x.module||"")}${x.action?` · ${esc(x.action)}`:""}</div></div></div>`).join("")}</section>`:""}`;
};

// ====================== 4. HEURES PRÉVUES vs POINTÉES ======================
DEF.prevu={};DEF.limites={jour:11,amplitude:13,repos:11,semaine:48};
const _full9=full6;
full6=function(c){_full9(c);if(!c.prevu||typeof c.prevu!=="object")c.prevu={};c.limites=Object.assign(clone(DEF.limites),c.limites||{});if(!c.facturesFrom||typeof c.facturesFrom!=="object")c.facturesFrom={};return c};
full6(S.cfg);
const WD9=[1,2,3,4,5,6,0],WDN9={1:"Lun",2:"Mar",3:"Mer",4:"Jeu",5:"Ven",6:"Sam",0:"Dim"};
function parsePl9(s){ // "10:00-15:30, 18:00-23:30" -> [[600,930],[1080,1410]] ; null si invalide
 const t=String(s||"").trim();if(!t)return[];
 const out=[];for(const part of t.split(/[,;]+/)){const m=/^\s*(\d{1,2})[:h](\d{2})?\s*[-–à]\s*(\d{1,2})[:h](\d{2})?\s*$/i.exec(part);if(!m)return null;
  const a=Number(m[1])*60+Number(m[2]||0);let b=Number(m[3])*60+Number(m[4]||0);if(a>=1440||b>1440)return null;if(b<=a)b+=1440;out.push([a,b])}
 return out;
}
const minTxt9=m=>`${pad(Math.floor((m%1440)/60))}:${pad(m%60)}`;
function prevuDay9(uid,d){const C=cfg(),p=(C.prevu||{})[uid]||{};const r=parsePl9(p[String(kdate(d).getDay())]);return r||[]}
function heuresWeek9(){
 const H=S.h8,from=H.from,to=addDays(from,6),L=cfg().limites,per=h8Periods(H.rows||[]);
 const users=new Set([...Object.keys(per),...Object.keys(cfg().prevu||{}).filter(u=>WD9.some(w=>parsePl9((cfg().prevu[u]||{})[w])?.length))]);
 const res=[];
 for(const u of users){
  const P=(per[u]||[]).filter(p=>p.a||p.b);
  const days={};let tot=0,prev=0,flags=0;
  for(let d=from;d<=to;d=addDays(d,1)){
   const ps=P.filter(p=>lk8((p.a||p.b).ts)===d),pv=prevuDay9(u,d);
   const ms=ps.reduce((s,p)=>s+(p.a&&p.b?Date.parse(p.b.ts)-Date.parse(p.a.ts):0),0),pm=pv.reduce((s,x)=>s+(x[1]-x[0]),0)*60000;
   if(!ps.length&&!pv.length)continue;
   const al=[];
   if(ms>L.jour*3600e3)al.push(`plus de ${L.jour} h`);
   const ins=ps.filter(p=>p.a).map(p=>Date.parse(p.a.ts)),outs=ps.filter(p=>p.b).map(p=>Date.parse(p.b.ts));
   if(ins.length&&outs.length&&Math.max(...outs)-Math.min(...ins)>L.amplitude*3600e3)al.push(`amplitude ${fmtDur8(Math.max(...outs)-Math.min(...ins))}`);
   if(ins.length){const before=P.filter(p=>p.b&&Date.parse(p.b.ts)<Math.min(...ins)).map(p=>Date.parse(p.b.ts));
    if(before.length){const rest=Math.min(...ins)-Math.max(...before);const prevDay=lk8(Math.max(...before));if(prevDay!==d&&rest<L.repos*3600e3)al.push(`repos ${fmtDur8(rest)}`)}}
   if(pv.length&&!ps.length&&d<S.today)al.push("absent ?");
   ps.forEach(p=>{if(p.flag==="depart"||p.flag==="arrivee")flags++});
   flags+=al.length;tot+=ms;prev+=pm;days[d]={ps,pv,ms,pm,al};
  }
  if(Object.keys(days).length)res.push({u,name:S.names[u]||"?",days,tot,prev,flags,over:tot>L.semaine*3600e3});
 }
 return res.sort((a,b)=>a.name.localeCompare(b.name,"fr"));
}
const dsg9=ms=>(ms<0?"−":"+")+fmtDur8(Math.abs(ms));
VIEWS.heures=()=>{
 if(!S.ready)return loading();
 const H=S.h8;if(!H.from)H.from=weekStart(S.today);
 if(H.rows===null){setTimeout(h8Load,0);return`<div class="head"><h2>Heures</h2></div>`+loading()}
 const W=heuresWeek9(),to=addDays(H.from,6),L=cfg().limites;
 const cards=W.map(w=>`<section class="card flat"><div class="row"><div class="grow"><h3>${esc(w.name)}</h3><div class="s">prévu ${fmtDur8(w.prev)} · écart ${dsg9(w.tot-w.prev)}${w.over?` · <b style="color:var(--bad)">plus de ${L.semaine} h sur la semaine</b>`:""}${w.flags?` · <span style="color:var(--bad)">${w.flags} point${w.flags>1?"s":""} à vérifier</span>`:""}</div></div><b style="font-size:18px">${fmtDur8(w.tot)}</b></div>
  ${Object.keys(w.days).sort().map(d=>{const x=w.days[d];return`<div class="h8d"><div class="grow"><div class="t" style="font-weight:600">${esc(frDate(d))}</div><div class="s">${x.ps.length?x.ps.map(tm8).join("<br>"):"Pas de pointage"}</div>
   ${x.pv.length?`<div class="prv9">prévu ${x.pv.map(p=>minTxt9(p[0])+" → "+minTxt9(p[1])).join(" · ")} (${fmtDur8(x.pm)})</div>`:""}${x.al.map(a=>`<span class="alert9">${esc(a)}</span>`).join("")}</div><b>${fmtDur8(x.ms)}</b></div>`}).join("")}</section>`).join("");
 return`<div class="head"><div><h2>Heures</h2><div class="sub">Semaine du ${esc(frDay(H.from).slice(0,5))} au ${esc(frDay(to).slice(0,5))}</div></div></div>
 <div class="btns"><button class="btn small" data-act="h8Wk" data-v="-7">← Semaine d'avant</button>${H.from!==weekStart(S.today)?`<button class="btn small" data-act="h8Wk" data-v="0">Cette semaine</button><button class="btn small" data-act="h8Wk" data-v="7">Semaine d'après →</button>`:""}</div>
 ${H.err?`<div class="banner bad">${esc(H.err)}</div>`:""}
 ${cards||`<section class="card"><p class="mt0 sub">Aucun pointage ni horaire prévu cette semaine.</p></section>`}
 <section class="card"><p class="mt0 sub">Pointé = heures réelles (code employé, heure du serveur). Prévu = horaires réglés dans Réglages → Horaires prévus de l'équipe. Alertes : plus de ${L.jour} h dans la journée, amplitude de plus de ${L.amplitude} h, moins de ${L.repos} h de repos entre deux journées, plus de ${L.semaine} h dans la semaine. Les corrections sont marquées d'une *.</p>
 <div class="btns"><button class="btn" data-act="h8Fix">Ajouter un pointage oublié</button><button class="btn" data-act="h8Csv" ${W.length?"":"disabled"}>Exporter la semaine (Excel)</button>${S.isAdmin?'<a class="btn" href="#reglages">Horaires prévus</a>':""}</div></section>`;
};
ACTS.h8Csv=function(){
 const W=heuresWeek9(),R=[["Personne","Jour","Arrivée","Départ","Durée","Prévu","Alertes","Remarque"]];
 for(const w of W){for(const d of Object.keys(w.days).sort()){const x=w.days[d];const pv=x.pv.map(p=>minTxt9(p[0])+"-"+minTxt9(p[1])).join(" / ");
   if(!x.ps.length)R.push([w.name,frDay(d),"","","",pv,x.al.join(" ; "),""]);
   x.ps.forEach((p,i)=>R.push([w.name,frDay(d),p.a?hm(p.a.ts):"",p.b?hm(p.b.ts):"",p.a&&p.b?fmtDur8(Date.parse(p.b.ts)-Date.parse(p.a.ts)):"",i?"":pv,i?"":x.al.join(" ; "),[p.flag==="depart"?"départ non pointé":p.flag==="arrivee"?"arrivée non pointée":p.flag==="encours"?"en cours":"",[p.a,p.b].filter(r=>r&&r.source==="correction").map(r=>"corrigé : "+r.note).join(" / ")].filter(Boolean).join(" ; ")]))}
  R.push([w.name,"Total semaine","","",fmtDur8(w.tot),fmtDur8(w.prev),w.over?`plus de ${cfg().limites.semaine} h`:"",""])}
 const csv="\ufeff"+R.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";")).join("\r\n");
 download(`heures-${S.h8.from}.csv`,new Blob([csv],{type:"text/csv;charset=utf-8"}));
};
function prevuSection9(c){
 const ppl=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
 return`<section class="card"><h3>Horaires prévus de l'équipe</h3><p class="sub mt0">Pour comparer avec les heures pointées. Une ou deux plages par jour, par exemple « 10:00-15:30, 18:00-23:30 ». Laisse vide les jours de repos.</p>
 ${ppl.map(p=>`<div style="border-top:1px solid var(--line);padding-top:8px"><b>${esc(p.display_name)}</b><div class="pl9">${WD9.map(w=>`<label>${WDN9[w]}<input id="pv-${esc(p.id)}-${w}" type="text" data-cfg="prevu.${esc(p.id)}.${w}" value="${esc(((c.prevu||{})[p.id]||{})[w]||"")}" placeholder="—" aria-label="${esc(p.display_name)} ${WDN9[w]}"></label>`).join("")}</div></div>`).join("")}
 </section><section class="card"><h3>Limites de durée du travail</h3><p class="sub mt0">Valeurs de la convention Hôtels, cafés, restaurants pour un cuisinier : 11 h par jour, amplitude de 13 h, 11 h de repos entre deux journées, 48 h par semaine. En restauration rapide, la convention prévoit 10 h par jour. À valider avec ton cabinet de paie.</p>
 <div class="grid2">${[["jour","Heures max par jour"],["amplitude","Amplitude max (h)"],["repos","Repos min entre deux jours (h)"],["semaine","Heures max par semaine"]].map(([k,t])=>`<label class="f">${t}<input id="lim-${k}" type="text" inputmode="decimal" data-cfg="limites.${k}" value="${esc(c.limites[k])}"></label>`).join("")}</div></section>`;
}
const _regl9=VIEWS.reglages;
VIEWS.reglages=()=>{const h=_regl9();if(!S.isAdmin||!S.cfgDraft)return h;const c=full6(S.cfgDraft);
 return h.replace('<button class="btn primary block" data-act="saveCfg"',prevuSection9(c)+'<button class="btn primary block" data-act="saveCfg"')};
const _save9=ACTS.saveCfg;
ACTS.saveCfg=async function(b){
 const c=S.cfgDraft;
 if(c){
  for(const u in c.prevu||{})for(const w in c.prevu[u]){if(parsePl9(c.prevu[u][w])===null){toast(`Horaire illisible (${S.names[u]||""} ${WDN9[w]||""}) : écris par exemple 10:00-15:30`);return}}
  for(const k of ["jour","amplitude","repos","semaine"]){const v=parseNum(c.limites&&c.limites[k]);if(isNaN(v)||v<=0){toast("Vérifie les limites de durée du travail");return}c.limites[k]=v}
 }
 return _save9(b);
};

// ====================== 5. FACTURES FOURNISSEURS ======================
MODS.push({id:"factures",t:"Factures fournisseurs",i:"folder",d:"Lues dans ta boîte mail, comparées aux commandes",admin:true});
S.f9={mois:null,rows:null,cmds:null,busy:false,err:null};
const ym9=k=>k.slice(0,7),nextYm9=m=>{const [y,mo]=m.split("-").map(Number);return mo===12?`${y+1}-01`:`${y}-${pad(mo+1)}`},prevYm9=m=>{const [y,mo]=m.split("-").map(Number);return mo===1?`${y-1}-12`:`${y}-${pad(mo-1)}`};
const eur9=v=>v==null||v===""||isNaN(Number(v))?"–":Number(v).toLocaleString("fr-FR",{style:"currency",currency:"EUR"});
async function fLoad9(){
 const F=S.f9;F.busy=true;F.err=null;
 const a=F.mois+"-01",z=nextYm9(F.mois)+"-01";
 try{
  const [rows,cmds]=await Promise.all([q(S.sb.from("factures").select("*").gte("date_ref",a).lt("date_ref",z).order("date_ref",{ascending:false}).limit(1000)),
   q(S.sb.from("commandes").select("fournisseur_id,fournisseur_nom,date,total_ht,statut").gte("date",a).lt("date",z).limit(2000))]);
  F.rows=rows;F.cmds=cmds.filter(c=>c.statut!=="erreur"&&c.statut!=="a_envoyer");
 }catch(e){F.err=isNet(e)?"Pas de connexion.":"Lecture impossible (la table des factures est-elle créée ?)";F.rows=[];F.cmds=[]}
 F.busy=false;render();
}
function fNom9(r){if(r.fournisseur_nom)return r.fournisseur_nom;const f=S.fourn.find(x=>x.id===r.fournisseur_id);return f?f.nom:""}
VIEWS.factures=()=>{
 if(!S.ready)return loading();
 const F=S.f9;if(!F.mois)F.mois=ym9(S.today);
 if(F.rows===null){if(!F.busy)setTimeout(fLoad9,0);return`<div class="head"><h2>Factures fournisseurs</h2></div>`+loading()}
 const rows=F.rows.filter(r=>r.statut!=="ignoree");
 const sum={};const g=n=>sum[n]=sum[n]||{n:0,ht:0,ttc:0,cmd:0,nc:0,miss:0};
 rows.forEach(r=>{const o=g(fNom9(r)||"Fournisseur inconnu");o.n++;if(r.montant_ht!=null)o.ht+=Number(r.montant_ht);else o.miss++;if(r.montant_ttc!=null)o.ttc+=Number(r.montant_ttc)});
 F.cmds.forEach(c=>{const o=g(c.fournisseur_nom);o.nc++;if(c.total_ht)o.cmd+=Number(c.total_ht)});
 const label=new Date(F.mois+"-15").toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
 const fsel=r=>`<select data-f9="fourn" data-id="${esc(r.id)}" aria-label="Fournisseur"><option value="">${r.fournisseur_nom||r.fournisseur_id?"":"— À attribuer —"}</option>${S.fourn.map(f=>`<option value="${esc(f.id)}" ${r.fournisseur_id===f.id?"selected":""}>${esc(f.nom)}</option>`).join("")}${[...new Set(F.rows.map(x=>x.fournisseur_nom).filter(n=>n&&!S.fourn.some(f=>f.nom===n)))].map(n=>`<option value="nom:${esc(n)}" ${!r.fournisseur_id&&r.fournisseur_nom===n?"selected":""}>${esc(n)}</option>`).join("")}<option value="autre">Autre (saisir le nom)…</option></select>`;
 return`<div class="head"><div><h2>Factures fournisseurs</h2><div class="sub">${esc(label)} · lues dans ta boîte mail chaque matin</div></div></div>
 <div class="btns"><button class="btn small" data-act="f9Mois" data-v="-1">← Mois d'avant</button>${F.mois!==ym9(S.today)?'<button class="btn small" data-act="f9Mois" data-v="1">Mois d\'après →</button>':""}<button class="btn small primary" data-act="f9Sync" ${RO()}>Récupérer les factures maintenant</button></div>
 ${F.err?`<div class="banner bad">${esc(F.err)}</div>`:""}
 <section class="card flat"><div class="row"><h3>Par fournisseur</h3></div>${Object.keys(sum).length?Object.keys(sum).sort((a,b)=>a.localeCompare(b,"fr")).map(n=>{const o=sum[n],d=o.ht-o.cmd;return`<div class="row"><div class="grow"><div class="t">${esc(n)}</div><div class="s">${o.n} facture${o.n>1?"s":""} · ${eur9(o.ht)} HT${o.ttc?` · ${eur9(o.ttc)} TTC`:""}${o.miss?` · <b style="color:var(--warn)">${o.miss} sans montant</b>`:""}<br>${o.nc} commande${o.nc>1?"s":""} dans l'appli · ${eur9(o.cmd)} HT estimé${o.nc&&o.n?` · écart ${d>=0?"+":""}${eur9(d)}`:""}</div></div></div>`}).join(""):`<div class="row"><span class="empty">Aucune facture ni commande ce mois-ci.</span></div>`}</section>
 <section class="card flat"><div class="row"><h3>Factures</h3></div>${F.rows.length?F.rows.map(r=>`<div class="row f9" style="flex-wrap:wrap;opacity:${r.statut==="ignoree"?".5":"1"}"><span class="stripe ${r.statut==="ok"?"ok":r.statut==="ignoree"?"":"warn"}"></span><div class="grow" style="min-width:220px"><div class="t">${esc(fNom9(r)||"Expéditeur : "+r.expediteur)}${r.numero?` · n° ${esc(r.numero)}`:""}</div>
  <div class="s">${esc(frDate(r.date_ref))} · ${esc(r.fichier||"facture.pdf")}${r.sujet?` · « ${esc(r.sujet.slice(0,60))} »`:""}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;align-items:center">${r.fournisseur_id||r.fournisseur_nom?"":fsel(r)}<label class="sub">HT <input type="text" inputmode="decimal" data-f9="ht" data-id="${esc(r.id)}" value="${r.montant_ht==null?"":String(r.montant_ht).replace(".",",")}"></label><label class="sub">TTC <input type="text" inputmode="decimal" data-f9="ttc" data-id="${esc(r.id)}" value="${r.montant_ttc==null?"":String(r.montant_ttc).replace(".",",")}"></label></div></div>
  <div class="btns" style="flex:none"><button class="btn small" data-act="f9Open" data-id="${esc(r.id)}">PDF</button>${r.statut==="ok"?"":`<button class="btn small" data-act="f9St" data-id="${esc(r.id)}" data-v="ok">Vérifiée</button>`}${r.statut==="ignoree"?`<button class="btn small" data-act="f9St" data-id="${esc(r.id)}" data-v="a_verifier">Rétablir</button>`:`<button class="btn small" data-act="f9St" data-id="${esc(r.id)}" data-v="ignoree">Ignorer</button>`}${r.fournisseur_id||r.fournisseur_nom?`<button class="btn small" data-act="f9Re" data-id="${esc(r.id)}">Fournisseur</button>`:""}</div></div>`).join(""):`<div class="row"><span class="empty">Aucune facture ce mois-ci. Elles arrivent toutes seules chaque matin, ou avec le bouton « Récupérer les factures maintenant ».</span></div>`}</section>
 <section class="card"><p class="mt0 sub">L'appli lit les mails reçus avec une pièce jointe PDF venant de tes fournisseurs (ou contenant « facture » / « invoice »), range le PDF et lit le total quand elle le trouve. Vérifie le montant, puis touche « Vérifiée ». Les commandes passées dans l'appli sont un montant estimé, d'après les prix du catalogue.</p></section>`;
};
async function fUpd9(id,patch){const {error}=await S.sb.from("factures").update(patch).eq("id",id);if(error)throw error;const r=S.f9.rows.find(x=>x.id===id);if(r)Object.assign(r,patch)}
async function fLearn9(r,map){try{const c=clone(cfg());c.facturesFrom=Object.assign({},c.facturesFrom||{});c.facturesFrom[String(r.expediteur||"").toLowerCase()]=map;const {error}=await S.sb.from("settings").upsert({id:1,data:c});if(!error)setCfg(c)}catch(e){}}
async function fAssign9(id,v){
 const r=S.f9.rows.find(x=>x.id===id);if(!r)return;let patch;
 if(v==="autre"){const n=(prompt("Nom du fournisseur (ex. FoodFlow)")||"").trim();if(!n){render();return}patch={fournisseur_id:null,fournisseur_nom:n}}
 else if(v.startsWith("nom:"))patch={fournisseur_id:null,fournisseur_nom:v.slice(4)};
 else if(v){const f=S.fourn.find(x=>x.id===v);patch={fournisseur_id:v,fournisseur_nom:f?f.nom:""}}
 else patch={fournisseur_id:null,fournisseur_nom:""};
 try{await fUpd9(id,patch);if(r.expediteur&&(patch.fournisseur_id||patch.fournisseur_nom))await fLearn9(r,{id:patch.fournisseur_id,nom:patch.fournisseur_nom});toast("Fournisseur enregistré : les prochaines factures de cette adresse seront rangées toutes seules")}catch(e){toast(errMsg(e))}
 render();
}
document.addEventListener("change",async e=>{
 const t=e.target;if(!t.dataset||!t.dataset.f9)return;const id=t.dataset.id;
 if(t.dataset.f9==="fourn")return fAssign9(id,t.value);
 const v=String(t.value).trim()===""?null:parseNum(t.value);if(v!==null&&isNaN(v)){toast("Montant illisible");return}
 try{await fUpd9(id,t.dataset.f9==="ht"?{montant_ht:v}:{montant_ttc:v});toast("Montant enregistré");render()}catch(x){toast(errMsg(x))}
});
Object.assign(ACTS,{
 f9Mois(b){const F=S.f9;F.mois=Number(b.dataset.v)<0?prevYm9(F.mois):nextYm9(F.mois);F.rows=null;render()},
 async f9Sync(b){await busy(b,async()=>{try{const {data,error}=await S.sb.functions.invoke("factures",{body:{action:"sync"}});
   if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(x){}throw new Error(m)}
   if(data&&data.error)throw new Error(data.error);
   toast(data.added?`${data.added} nouvelle${data.added>1?"s":""} facture${data.added>1?"s":""}`:"Aucune nouvelle facture");S.f9.rows=null}
  catch(e){toast(isNet(e)?"Pas de connexion":"Récupération impossible : "+(e.message||e))}})},
 async f9Open(b){const r=S.f9.rows.find(x=>x.id===b.dataset.id);if(!r||!r.path)return;const w=window.open("","_blank");
  try{const {data,error}=await S.sb.storage.from("factures").createSignedUrl(r.path,600);if(error)throw error;if(w)w.location=data.signedUrl;else location.href=data.signedUrl}catch(e){if(w)w.close();toast("Ouverture impossible")}},
 async f9St(b){try{await fUpd9(b.dataset.id,{statut:b.dataset.v});render()}catch(e){toast(errMsg(e))}},
 f9Re(b){const r=S.f9.rows.find(x=>x.id===b.dataset.id);if(!r)return;r._edit=true;fUpd9(r.id,{fournisseur_id:null,fournisseur_nom:""}).then(render).catch(e=>toast(errMsg(e)))}
});
