"use strict";
// Jamrock Yard HACCP : confirmation fournisseur, suggestion de commande, dossier de contrôle, procédures, archives

const CONFIRM_URL=t=>`https://vincentjam.github.io/jamrock-yard-haccp/confirm.html?t=${t}`;
const fmtTs=ts=>ts?new Date(ts).toLocaleString("fr-FR",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"";

// ---------- confirmation fournisseur ----------
function confirmPill(c){
 if(c.statut==="recue"||c.statut==="recue_partielle"||c.statut==="erreur")return null;
 if(c.confirm_statut==="confirmee")return["Confirmée","ok"];
 if(c.confirm_statut==="probleme")return["Problème signalé","bad"];
 if(c.statut==="envoyee"&&c.sent_at&&Date.now()-Date.parse(c.sent_at)>4*3600e3)return["Sans réponse","warn"];
 return null;
}
const _cmdView5=VIEWS.commandes;
VIEWS.commandes=()=>{
 let h=_cmdView5();
 if(S.cmdSup||S.cmdAdmin)return h;
 for(const c of S.cmds){const p=confirmPill(c);if(!p)continue;
  const i=h.indexOf(`data-act="cmdDetail" data-id="${c.id}"`);if(i<0)continue;
  const j=h.indexOf('<span class="pill',i),k=h.indexOf("</span></button>",j);if(j<0||k<0)continue;
  h=h.slice(0,j)+`<span class="pill ${p[1]}">${esc(p[0])}`+h.slice(k)}
 return h;
};
const _cmdDetail5=ACTS.cmdDetail;
ACTS.cmdDetail=function(b){
 _cmdDetail5(b);
 const c=S.cmds.find(x=>x.id===b.dataset.id);if(!c)return;
 const p=$("#sheet .sheet-in > p");if(!p)return;
 let html="";
 if(c.confirm_statut==="confirmee")html=`<div class="banner info">Confirmée par le fournisseur ${esc(fmtTs(c.confirm_at))}${c.confirm_msg?` : « ${esc(c.confirm_msg)} »`:""}</div>`;
 else if(c.confirm_statut==="probleme")html=`<div class="banner bad">Problème signalé ${esc(fmtTs(c.confirm_at))} : « ${esc(c.confirm_msg)} »</div>`;
 else if(c.statut==="envoyee"||c.statut==="envoyee_manuel")html=`<p class="sub mt0">Pas encore de réponse du fournisseur.</p>`;
 if(html)p.insertAdjacentHTML("afterend",html);
};
const _mailText5=cmdMailText;
cmdMailText=function(c,f){
 const t=_mailText5(c,f);
 return c.confirm_token?t.replace("Merci de nous confirmer la bonne réception de cette commande.",`Merci de confirmer la commande (ou de nous signaler un problème) en un clic :\n${CONFIRM_URL(c.confirm_token)}`):t;
};
function confirmProblems(){return S.cmds.filter(c=>c.confirm_statut==="probleme"&&c.statut!=="recue"&&c.statut!=="recue_partielle"&&c.date>=addDays(S.today,-7))}
const _accueil5=VIEWS.accueil;
VIEWS.accueil=()=>{
 const h=_accueil5();if(!S.ready)return h;
 const pbs=confirmProblems();if(!pbs.length)return h;
 const rows=pbs.map(c=>`<a class="row" href="#commandes" data-act="cmdDetail" data-id="${esc(c.id)}"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(c.fournisseur_nom)} : problème signalé</div><div class="s">${esc(c.confirm_msg||"")}</div></div><span class="pill bad">À voir</span><span class="chev">${ico("chev",18)}</span></a>`).join("");
 const sec=`<section class="card flat">${rows}</section>`;
 const i=h.indexOf('<section class="card flat">');
 return i>0?h.slice(0,i)+sec+"\n "+h.slice(i):h+sec;
};
const _todo5=todoCount;
todoCount=function(){if(!S.ready)return 0;return _todo5()+confirmProblems().length};

// ---------- suggestion de commande ----------
function suggestFor(supId){
 const wd=kdate(S.today).getDay();
 const past=S.cmds.filter(c=>c.fournisseur_id===supId&&c.date<S.today&&c.statut!=="erreur");
 let base=past.filter(c=>kdate(c.date).getDay()===wd).slice(0,6);
 if(base.length<2)base=past.slice(0,4);
 if(!base.length)return null;
 const by={};
 for(const c of base)for(const l of c.lignes||[]){if(!l.produit_id)continue;(by[l.produit_id]=by[l.produit_id]||[]).push(Number(l.qte))}
 const out={};
 for(const id in by){const a=by[id].sort((x,y)=>x-y);if(a.length*2<base.length)continue;out[id]=a[Math.floor((a.length-1)/2)]}
 return{n:base.length,sameDay:base.every(c=>kdate(c.date).getDay()===wd),q:out};
}
const _orderView5=cmdOrderView;
cmdOrderView=function(supId){
 const h=_orderView5(supId);
 const s=suggestFor(supId);if(!s||!Object.keys(s.q).length)return h;
 const btn=`<button class="btn small" data-act="cmdSuggest">Pré-remplir avec les quantités habituelles</button>`;
 const anchor='<section class="card flat">';const i=h.indexOf(anchor);
 return i>0?h.slice(0,i)+btn+"\n "+h.slice(i):h;
};
ACTS.cmdSuggest=function(){
 const s=suggestFor(S.cmdSup);if(!s)return;
 let n=0;for(const id in s.q){if(!S.fprod.some(p=>p.id===id&&p.actif))continue;S.draft["o."+id]=fmtQ(s.q[id]);n++}
 render();toast(`${n} produit${n>1?"s":""} pré-rempli${n>1?"s":""} d'après ${s.n} commande${s.n>1?"s":""}${s.sameDay?" du même jour":""}. Ajuste si besoin.`);
};

// ---------- fiches procédures ----------
const PROCS={
 temperatures:["Relevés de températures",`• Relevé le matin à l'ouverture et le soir avant la fermeture.
• Thermomètre propre, sonde désinfectée entre deux produits.
• Froid positif : 0 à +4 °C pour les produits sensibles (viande hachée idéalement ≤ +2 °C, volaille, préparations, sauces maison).
• Congélateurs : −18 °C ou moins.
• Hors plage : refermer, recontrôler 1 h après, transférer les produits si ça ne redescend pas, appeler le frigoriste. Toujours noter l'action.
• Produit resté trop longtemps hors température : on le jette et on le note.`],
 nettoyage:["Nettoyage et désinfection",`• Ordre : débarrasser, racler, laver (détergent), rincer, désinfecter, rincer si le produit l'exige, sécher à l'air.
• Dosage et temps de contact : ceux de la fiche technique du produit (Filfa). Pas de mélange de produits.
• Plans de travail et planchas : entre deux types de produits et en fin de service.
• Hotte et filtres : selon le planning. Bac à graisse : à vider régulièrement.
• On valide la tâche dans l'appli une fois faite, pas avant.`],
 reception:["Réception des livraisons",`• Contrôler AVANT de ranger, en présence du livreur si possible.
• Températures : frais ≤ +4 °C, viande hachée ≤ +2 °C, surgelés ≤ −18 °C.
• Emballages intacts, DLC suffisantes, étiquetage et estampille sanitaire présents.
• Non conforme : refuser ou isoler le produit, le noter, prendre le bon en photo.
• Ranger le froid en premier, dans les 15 à 30 min. Pas de cartons dans les frigos.`],
 tracabilite:["Traçabilité, DLC et décongélation",`• Tout produit ouvert, préparé ou décongelé reçoit une étiquette : nom, date, DLC secondaire, initiales.
• DLC secondaires : celles du PMS (proposées par l'appli, modifiables dans Réglages).
• Garder les étiquettes d'origine (n° de lot) jusqu'à la fin du produit.
• Premier entré, premier sorti. DLC dépassée : à la poubelle, sans exception.
• Décongélation en enceinte froide (0 à +4 °C), jamais à température ambiante. Ne jamais recongeler un produit décongelé.`],
 huile:["Huile de friture",`• Contrôle à chaque jour d'utilisation : couleur, odeur, fumée, mousse.
• Filtrage et changement selon le planning de l'appli.
• Composés polaires au-delà de 25 % : changement obligatoire.
• Ne pas dépasser 180 °C. Saler hors de la friteuse.
• Huile usagée stockée dans le fût prévu pour la collecte (garder les bordereaux).`],
 refroidissement:["Refroidissement",`• Objectif : passer de +63 °C à moins de +10 °C en moins de 2 h.
• Démarrer le chrono dès la fin de cuisson. Bacs peu profonds, petites portions, bain d'eau glacée ou cellule.
• Ne pas couvrir hermétiquement pendant le refroidissement.
• Délai dépassé : produit jeté, non-conformité créée automatiquement.`],
 nc:["Non-conformités",`• Une non-conformité = un écart : température, livraison, nuisible, matériel en panne, produit suspect…
• On note ce qui ne va pas et l'action immédiate.
• On la clôture quand c'est réglé, en écrivant ce qui a été fait pour que ça ne se reproduise pas.`],
 allergenes:["Allergènes",`• Les 14 allergènes doivent être disponibles par écrit pour le client (tableau PDF à afficher).
• Mettre à jour à chaque changement de recette, de sauce ou de fournisseur.
• Demande d'un client allergique : vérifier la fiche, plan et ustensiles propres. Friteuse partagée = traces possibles, le dire au client.`],
 commandes:["Commandes et livraisons",`• Vérifier le stock avant de commander. Le bouton « quantités habituelles » aide, mais on ajuste.
• Respecter l'heure limite du fournisseur.
• À la livraison : « Réceptionner » la commande dans l'appli, décocher ce qui manque.
• Problème signalé par le fournisseur : il apparaît sur l'écran Aujourd'hui.`]
};
function procText(id){const o=(cfg().procedures||{})[id];return o||PROCS[id][1]}
const _render5=render;
render=function(){
 _render5();
 if(!S.me)return;
 const id=S.route;if(!PROCS[id]||(id==="commandes"&&(S.cmdSup||S.cmdAdmin))||(id==="reception"&&S.recCmd))return;
 const head=$("#view .head");if(!head||head.querySelector("[data-act=procShow]"))return;
 head.insertAdjacentHTML("beforeend",`<button class="linkbtn" data-act="procShow" data-id="${id}" style="display:inline-flex;align-items:center;gap:4px">${ico("book",16)} Procédure</button>`);
};
Object.assign(ACTS,{
 procShow(b){const id=b.dataset.id;
  openSheet(`<h3>${esc(PROCS[id][0])}</h3><div style="white-space:pre-wrap;line-height:1.55">${esc(procText(id))}</div><p class="sub mt0">À adapter à ton Plan de Maîtrise Sanitaire.</p>
   <div class="btns">${S.isAdmin?`<button class="btn" data-act="procEdit" data-id="${id}">Modifier</button>`:""}<button class="btn primary" data-act="closeSheet">OK</button></div>`)},
 procEdit(b){const id=b.dataset.id;
  openSheet(`<h3>${esc(PROCS[id][0])}</h3><textarea id="proc-txt" style="min-height:260px">${esc(procText(id))}</textarea>
   <div class="btns"><button class="btn primary" data-act="procSave" data-id="${id}">Enregistrer</button><button class="btn" data-act="procReset" data-id="${id}">Texte d'origine</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async procSave(b){const id=b.dataset.id;const t=$("#proc-txt").value.trim();await saveProc(id,t||null,b)},
 async procReset(b){await saveProc(b.dataset.id,null,b)}
});
async function saveProc(id,txt,b){
 b.disabled=true;const p={...(cfg().procedures||{})};if(txt&&txt!==PROCS[id][1])p[id]=txt;else delete p[id];
 const c={...cfg(),procedures:p};
 try{const {error}=await S.sb.from("settings").upsert({id:1,data:c});if(error)throw error;setCfg(c);closeSheet();toast("Procédure enregistrée")}catch(e){toast(errMsg(e));b.disabled=false}
}

// ---------- dossier de contrôle DDPP ----------
const _docs5=VIEWS.documents;
VIEWS.documents=()=>{
 const h=_docs5();if(!S.ready)return h;
 const card=`<section class="card"><h3>Contrôle sanitaire</h3><p class="sub mt0">Un PDF prêt à montrer : état des documents, non-conformités et tous les registres des 3 derniers mois.</p>
  <button class="btn primary" data-act="dossierDDPP" ${RO()}>Préparer le dossier de contrôle</button></section>`;
 const i=h.indexOf("</div>");return h.slice(0,i+6)+card+h.slice(i+6);
};
ACTS.dossierDDPP=async function(b){
 S.draft["g.from"]=addDays(S.today,-90);S.draft["g.to"]=S.today;
 const R=await loadReg();render();if(!R)return;
 S.busy=true;render();toast("Préparation du dossier…");
 try{
  const sheets=buildSheets(R);const jsPDF=await loadPdf();const doc=new jsPDF({orientation:"landscape",unit:"mm",format:"a4"});
  const nom=plain(cfg().nom||"Jamrock Yard");
  doc.setFontSize(20);doc.text(`Dossier de contrôle sanitaire - ${nom}`,14,20);
  doc.setFontSize(11);doc.text(`Jamstreet - 16 rue de Paradis, 75010 Paris`,14,28);
  doc.text(`Édité le ${new Date().toLocaleString("fr-FR")} - registres du ${frDay(R.from)} au ${frDay(R.to)}`,14,34);
  const docRows=DOC_CATS.map(cat=>{const ds=S.docs.filter(d=>d.cat===cat.id);
   if(!ds.length)return[plain(cat.nom),cat.req?"MANQUANT":"-","",""];
   return[plain(cat.nom),ds.map(d=>plain(d.nom)).join("\n"),ds.map(d=>frDay(String(d.at).slice(0,10))).join("\n"),ds.map(d=>d.expire?(diffDays(d.expire,S.today)<0?"EXPIRÉ ":"")+frDay(d.expire):"").join("\n")]});
  doc.autoTable({head:[["Document","Pièces","Ajouté le","Expiration"]],body:docRows,startY:42,styles:{fontSize:9,cellPadding:2},headStyles:{fillColor:[23,96,61]},
   didParseCell:d=>{if(d.section==="body"&&/MANQUANT|EXPIRÉ/.test(String(d.cell.raw))){d.cell.styles.textColor=[176,40,31];d.cell.styles.fontStyle="bold"}}});
  const open=S.nc.filter(n=>!n.closed);
  let y=doc.lastAutoTable.finalY+10;doc.setFontSize(13);doc.text(`Non-conformités ouvertes : ${open.length}`,14,y);
  if(open.length)doc.autoTable({head:[["Date","Origine","Description","Action"]],body:open.map(n=>[frDay(n.date),plain(n.module||""),plain(n.description),plain(n.action||"")]),startY:y+4,styles:{fontSize:9},headStyles:{fillColor:[176,40,31]}});
  sheets.forEach(([n,rows])=>{doc.addPage();doc.setFontSize(14);doc.text(n,14,18);
   doc.autoTable({head:[rows[0]],body:rows.slice(1).length?rows.slice(1):[["Aucun enregistrement sur la période",...Array(rows[0].length-1).fill("")]],startY:22,styles:{fontSize:8,cellPadding:1.6},headStyles:{fillColor:[23,96,61]},
    didParseCell:d=>{if(d.section==="body"&&["NON","Non relevé","Non fait","NON conforme","Ouverte"].includes(d.cell.raw)){d.cell.styles.textColor=[176,40,31];d.cell.styles.fontStyle="bold"}}})});
  const pages=doc.internal.getNumberOfPages();for(let p=1;p<=pages;p++){doc.setPage(p);doc.setFontSize(8);doc.text(`${p} / ${pages}`,283,205,{align:"right"})}
  download(`Dossier_controle_${nom.replace(/[^\wÀ-ÿ-]+/g,"_")}_${S.today}.pdf`,doc.output("blob"));toast("Dossier prêt");
 }catch(e){console.error(e);toast("Préparation impossible, réessaie")}
 finally{S.busy=false;render()}
};

// ---------- archives mensuelles ----------
const _reg5=VIEWS.registres;
VIEWS.registres=()=>{
 const h=_reg5();
 return h+`<section class="card"><h3>Archives mensuelles</h3><p class="sub mt0">Le 1er de chaque mois, les registres du mois précédent partent automatiquement par mail en Excel${S.isAdmin?" (à toi, Kelly en copie)":" au gérant"}. Ce mail sert d'archive, même si l'appli change un jour.</p>
 ${S.isAdmin?`<button class="btn small" data-act="archiveNow" ${RO()}>Envoyer l'archive du mois dernier maintenant</button>`:""}</section>`;
};
ACTS.archiveNow=async function(b){
 await busy(b,async()=>{try{const {data,error}=await S.sb.functions.invoke("monthly-archive",{body:{action:"run"}});
  if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(x){}throw new Error(m)}
  toast(`Archive de ${data.month} envoyée par mail`)}catch(e){toast(e.message||"Envoi impossible")}});
};
