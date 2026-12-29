"use strict";
// Jamrock Yard HACCP : retours du premier test
// nettoyage de la semaine non bloquant, étiquette au nom de la personne, tuile Commander lisible,
// statut de commande clair, accueil gérant sans doublon, documents réservés, logo = retour à l'accueil

(function(){const st=document.createElement("style");st.textContent=`
.nh10{font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:14px 0 2px}
.lot10{font-size:12.5px;margin:6px 0 0}
.en10{display:none;font-size:13px;margin:6px 0 0;color:var(--muted)}body.en9 .en10{display:block}
.cl10{display:block}.cl10 b{display:block;font-size:17px}.cl10 small{display:block;font-size:13px;opacity:.85;line-height:1.3}
#top .brand{cursor:pointer;-webkit-tap-highlight-color:transparent}
.w10 .row{text-decoration:none;color:inherit}
`;document.head.appendChild(st)})();

// ---------- traductions des nouveaux textes ----------
Object.assign(EN9,{
 "Aujourd'hui":"Today","Semaine et mois : quand tu peux":"Weekly and monthly: when you can",
 "Pas obligatoire aujourd'hui : coche seulement ce que tu as fait.":"Not required today: only tick what you did.",
 "Coche ce qui est fait aujourd'hui.":"Tick what was done today.","Nettoyages de la semaine et du mois":"Weekly and monthly cleaning",
 "Nettoyage du jour fait":"Today's cleaning done","Fermer":"Close","Envoi pas confirmé":"Not confirmed as sent",
 "Nettoyage enregistré · semaine et mois : quand tu peux":"Cleaning saved · weekly and monthly tasks: when you can",
 "Lot = jour et mois, puis le numéro de la prépa de ce produit aujourd'hui (1, 2, 3…). Il relie le bac à son enregistrement dans l'appli.":"Batch = day and month, then the number of this prep today (1, 2, 3…). It links the container to its record in the app.",
 "tes initiales":"your initials"
});
EN9R.push(
 [/^Avant (.+)$/,"Before $1"],
 [/^\+(\d+) semaine \/ mois$/,"+$1 weekly / monthly"],
 [/^Nettoyages de la semaine et du mois \((\d+)\) · quand tu peux$/,"Weekly and monthly cleaning ($1) · when you can"],
 [/^Enregistré · (\d+) tâches? du jour pas faites? : le check reste rouge$/,(m,n)=>`Saved · ${pl9(n,"task")} for today not done: the check stays red`]
);
// les nœuds marqués translate="no" (texte à recopier tel quel sur l'étiquette) ne sont pas traduits
tr9=function(root){
 if(!root||!LANG9.en())return;
 const skip=n=>{const p=n.parentNode;if(!p)return true;if(/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName))return true;return !!(p.closest&&p.closest('[translate="no"]'))};
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>skip(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const ns=[];while(w.nextNode())ns.push(w.currentNode);
 for(const n of ns){const v=n.nodeValue;if(!/[A-Za-zÀ-ÿ]/.test(v))continue;const t=tr9s(v);if(t!==v)n.nodeValue=t}
 root.querySelectorAll("[placeholder],[aria-label],option").forEach(el=>{
  if(el.closest('[translate="no"]'))return;
  if(el.tagName==="OPTION"){const v=el.textContent,t=tr9s(v);if(t!==v)el.textContent=t;return}
  for(const a of ["placeholder","aria-label"]){const v=el.getAttribute(a);if(v){const t=tr9s(v);if(t!==v)el.setAttribute(a,t)}}});
};

// ---------- 1. nettoyage : les tâches de la semaine ne bloquent plus le check ----------
const isDaily10=n=>!n.freq||n.freq==="jour";
const _steps10=stepsFor;
stepsFor=function(c,l){
 const out=_steps10(c,l),s=out.find(x=>x.sid==="nett");
 if(s&&s.items){
  const daily=s.items.filter(i=>isDaily10(i.n)),left=daily.filter(i=>!i.done).length;
  s.opt=s.items.filter(i=>!isDaily10(i.n)&&!i.done).length;
  s.done=!left;
  s.group=left?`${left} tâche${left>1?"s":""} à faire`:s.label;
  s.photo=daily.some(i=>!i.done&&i.n.photo);
 }
 return out;
};
function nettRow10(i){
 const n=i.n,id=n.id,tag=isDaily10(n)?"":` <span class="pill neutral">${esc(String(FREQ[n.freq]||"").toLowerCase())}</span>`;
 if(i.done)return`<div class="n7"><span class="pill ok">Fait</span><div class="grow"><b>${esc(n.nom)}</b>${tag}<div class="s" style="font-size:12.5px;color:var(--muted)">${hm(tsOf(i.x))} · ${who(i.x.by)}</div></div></div>`;
 const on=D("gn."+id,isDaily10(n));
 return`<label class="n7" for="gn-${esc(id)}"><input type="checkbox" id="gn-${esc(id)}" data-draft="gn.${esc(id)}" data-rerender="1" ${on?"checked":""}><div class="grow"><b>${esc(n.nom)}</b>${tag}</div></label>${n.photo&&on?photoMini("n."+id):""}`;
}
function viewNett10(c,l,s,left){
 const daily=s.items.filter(i=>isDaily10(i.n)),per=s.items.filter(i=>!isDaily10(i.n));
 const checked=i=>!i.done&&D("gn."+i.n.id,isDaily10(i.n));
 const need=s.items.filter(i=>checked(i)&&i.n.photo&&!(S.draft["gp.n."+i.n.id]||[]).length);
 const any=s.items.some(checked);
 const top=s.done?`<section class="card go-step"><div class="eyebrow">Nettoyage du jour fait</div><div class="go-title">Nettoyages de la semaine et du mois</div>`:top7(s,l,left);
 const dH=daily.length?(per.length?`<div class="nh10">Aujourd'hui</div>`:"")+daily.map(nettRow10).join(""):"";
 const pH=per.length?`<div class="nh10">Semaine et mois : quand tu peux</div><p class="go-aide" style="margin:2px 0 0">Pas obligatoire aujourd'hui : coche seulement ce que tu as fait.</p>`+per.map(nettRow10).join(""):"";
 const lbl=need.length?`Photo manquante : ${esc(need.map(i=>i.n.nom).join(", "))}`:"Valider le nettoyage";
 const foot=s.done?`<div style="text-align:center;margin-top:12px"><button class="linkbtn" data-act="nett10Close">Fermer</button></div></section>`:skip7(s);
 return top+(s.done?"":`<p class="go-aide">Coche ce qui est fait aujourd'hui.</p>`)+dH+pH+
  `<button class="btn primary block go-btn" data-act="goNett7" ${need.length||S.busy||(s.done&&!any)?"disabled":""}>${lbl}</button>`+foot;
}
const _sv10=stepView;
stepView=function(c,l,s,left){return s.kind==="nettAll"?viewNett10(c,l,s,left):_sv10(c,l,s,left)};
const _go10=VIEWS.go;
VIEWS.go=()=>{
 let h=_go10();
 if(!S.ready)return h;
 const c=ctxS(),L=listsFor(c);if(!L.length)return h;
 const l=L.find(x=>x.key===S.goList)||curList(c,L)||L[L.length-1];
 const steps=stepsFor(c,l),ns=steps.find(x=>x.sid==="nett");
 if(!ns||!ns.done||!ns.opt)return h;
 // la ligne « Nettoyage » reste ouvrable pour cocher les tâches de la semaine
 h=h.replace(/(<button class="row" data-act="goPick" data-v="nett") disabled>([\s\S]*?)<\/button>/,`$1>$2<span class="pill warn" style="flex:none">+${ns.opt} semaine / mois</span></button>`);
 h=h.replace(/(<section class="card go-fin">[\s\S]*?)(<\/section>)/,`$1<button class="btn block go-btn" data-act="goPick" data-v="nett">Nettoyages de la semaine et du mois (${ns.opt}) · quand tu peux</button>$2`);
 if(S.goStep==="nett"){
  const a=h.indexOf('class="go-bar"'),i1=a>=0?h.indexOf("</div>",a):-1,i2=h.indexOf('<section class="card flat"><div class="row"><h3>Toutes les tâches');
  if(i1>0&&i2>i1)h=h.slice(0,i1+6)+viewNett10(c,l,ns,steps.filter(x=>!x.done).length)+h.slice(i2);
 }
 return h;
};
Object.assign(ACTS,{
 nett10Close(){S.goStep=null;render();window.scrollTo(0,0)},
 async goNett7(b){
  const {s}=findStep("nett");if(!s)return;
  const todo=s.items.filter(i=>!i.done),checked=todo.filter(i=>D("gn."+i.n.id,isDaily10(i.n)));
  if(!checked.length){toast("Coche au moins une tâche faite");return}
  for(const i of checked)if(i.n.photo&&!(S.draft["gp.n."+i.n.id]||[]).length){toast(`Prends la photo : ${i.n.nom}`);return}
  const dLeft=todo.filter(i=>isDaily10(i.n)&&!checked.includes(i)).length,oLeft=todo.filter(i=>!isDaily10(i.n)&&!checked.includes(i)).length;
  await goSave(b,async()=>{
   for(const i of checked){const n=i.n;await ins("nettoyage",{date:S.today,tache_id:n.id,tache_nom:n.nom,freq:n.freq,fait:true,photos:S.draft["gp.n."+n.id]||[]});delete S.draft["gp.n."+n.id]}
   clearDraft("gn.");
   toast(dLeft?`Enregistré · ${dLeft} tâche${dLeft>1?"s":""} du jour pas faite${dLeft>1?"s":""} : le check reste rouge`:oLeft?"Nettoyage enregistré · semaine et mois : quand tu peux":"Nettoyage enregistré");
  });
 }
});

// ---------- 2. étiquette : nom de la personne connectée, explication du lot ----------
const labelName10=()=>S.me&&String(S.me.display_name||"").trim()||"tes initiales";
const _prepa10=VIEWS.prepa;
VIEWS.prepa=()=>{
 let h=_prepa10();
 if(!h.includes('class="lbl8"'))return h;
 h=h.replace(/(<div class="lbl8"><div class="lbl8h">[\s\S]*?<\/div>)([\s\S]*?) · tes initiales<\/div>/,(m,a,b)=>`${a}<span translate="no">${b} · ${esc(labelName10())}</span></div>`+
  `<p class="en10" translate="no">Write it in French, exactly as shown: the health inspector reads French. DLC = use-by date · Fait le = made on · Lot = batch number.</p>`+
  `<p class="sub lot10">Lot = jour et mois, puis le numéro de la prépa de ce produit aujourd'hui (1, 2, 3…). Il relie le bac à son enregistrement dans l'appli.</p>`);
 return h;
};
const _trac10=VIEWS.tracabilite;
if(_trac10)VIEWS.tracabilite=()=>_trac10().replace(" · tes initiales."," · "+esc(labelName10())+".");
if(typeof PROCS==="object"&&PROCS.prepa&&typeof PROCS.prepa[1]==="string")PROCS.prepa[1]=PROCS.prepa[1].replace("et tes initiales","et ton prénom");

// ---------- 3. tuile COMMANDER : une ligne par heure limite ----------
const short10=n=>String(n||"").replace(/\s*\([^)]*\)\s*/g," ").replace(/\s+/g," ").trim();
const _home10=home8;
home8=function(){
 const h=_home10();
 const k=S.today,errs=S.cmds.filter(o=>o.statut==="erreur"&&o.date>=addDays(k,-3)),pbs=confirmProblems(),todo=ordersToPlace();
 if(errs.length||pbs.length||!todo.length)return h;
 const g={};for(const f of todo){const t=/^\d{2}:\d{2}$/.test(f.rappel_heure||"")?f.rappel_heure:"";(g[t]=g[t]||[]).push(short10(f.nom))}
 const s=Object.keys(g).sort((a,b)=>(a||"99")<(b||"99")?-1:1).map(t=>`<span class="cl10"><b>${t?`Avant ${esc(hTxt(t))}`:"Aujourd'hui"}</b><small translate="no">${esc(g[t].join(" · "))}</small></span>`).join("");
 return h.replace(/(<a class="t8 [^"]*" href="#commandes"[^>]*>[\s\S]*?<span class="t8s">)[\s\S]*?(<\/span><\/a>)/,`$1${s}$2`);
};

// ---------- 4. statut d'une commande dont l'envoi n'a pas été confirmé ----------
CMD_STATUT.a_envoyer=["Envoi pas confirmé","warn"];

// ---------- 5. accueil gérant : plus de deuxième liste « ce qu'il reste à faire » ----------
S.fCount10=0;
const _load10=loadAll;
loadAll=async function(){
 await _load10();
 if(S.isAdmin){try{const r=await S.sb.from("factures").select("id",{count:"exact",head:true}).eq("statut","a_verifier");S.fCount10=(r&&r.count)||0}catch(e){S.fCount10=0}}
};
function watch10(){
 const s=status(),it=[];
 if(s.ncOpen.length)it.push(["bad","nc",`${s.ncOpen.length} non-conformité${s.ncOpen.length>1?"s":""} à clôturer`,"Problèmes notés pendant les contrôles"]);
 if(s.refr.length)it.push(["warn","refroidissement","Refroidissement en cours",s.refr.map(r=>r.produit).join(", ")]);
 const per=s.periodic.filter(p=>!p.done);
 if(per.length)it.push(["warn","nettoyage",`${per.length} nettoyage${per.length>1?"s":""} de la semaine ou du mois pas encore fait${per.length>1?"s":""}`,per.map(p=>p.nom).join(", ")]);
 if(S.fCount10)it.push(["warn","factures",`${S.fCount10} facture${S.fCount10>1?"s":""} à vérifier`,"Reçues par mail, à rattacher au bon fournisseur"]);
 if(canDocs10()&&(s.docsMissing.length||s.docsExp.length))it.push(["warn","documents","Documents",[s.docsMissing.length?`${s.docsMissing.length} obligatoire${s.docsMissing.length>1?"s":""} manquant${s.docsMissing.length>1?"s":""}`:"",s.docsExp.length?`${s.docsExp.length} expire${s.docsExp.length>1?"nt":""} bientôt`:""].filter(Boolean).join(" · ")]);
 if(!it.length)return"";
 return`<h3 class="sec8">À surveiller</h3><section class="card flat w10">${it.map(([st,href,t,sub])=>`<a class="row" href="#${href}"><span class="stripe ${st}"></span><div class="grow"><div class="t">${esc(t)}</div><div class="s">${esc(sub)}</div></div><span class="chev">${ico("chev",18)}</span></a>`).join("")}</section>`;
}
const _acc10=VIEWS.accueil;
VIEWS.accueil=()=>{
 let h=_acc10();
 if(!S.ready||!S.isAdmin)return h;
 const i=h.indexOf('<h3 class="sec8">');if(i>=0)h=h.slice(0,i);
 return h+watch10();
};

// ---------- 6. documents : réservés à la personne choisie dans Réglages ----------
DEF.docs_owner="";
function canDocs10(){if(!S.isAdmin||!S.me)return false;const o=cfg().docs_owner;return !o||o===S.me.id}
const _plus10=VIEWS.plus;
VIEWS.plus=()=>{const h=_plus10();return canDocs10()?h:h.replace(/<a class="mod" href="#documents">[\s\S]*?<\/a>/,"")};
const _docs10=VIEWS.documents;
VIEWS.documents=()=>canDocs10()?_docs10():`<div class="head"><h2>Documents</h2></div><section class="card"><p class="mt0 sub">Les documents de l'établissement sont gérés par le gérant. Pour un contrôle, ouvre « Contrôle sanitaire » depuis l'accueil.</p><a class="btn" href="#accueil">Retour à l'accueil</a></section>`;
function docsSection10(c){
 const adm=(S.profiles||[]).filter(p=>p.active&&p.role==="admin");
 return`<section class="card"><h3>Documents de l'établissement</h3><p class="sub mt0">Kbis, attestations, contrats… Choisis qui les voit dans l'appli. Ils restent consultables dans « Contrôle sanitaire » pour montrer à un inspecteur.</p>
 <label class="f">Visibles par<select id="c-docown" data-cfg="docs_owner"><option value="" ${!c.docs_owner?"selected":""}>Tous les gérants</option>${adm.map(p=>`<option value="${esc(p.id)}" ${c.docs_owner===p.id?"selected":""}>${esc(p.display_name)} seulement</option>`).join("")}</select></label></section>`;
}
const _regl10=VIEWS.reglages;
VIEWS.reglages=()=>{const h=_regl10();if(!S.isAdmin||!S.cfgDraft)return h;
 if(S.cfgDraft.docs_owner==null)S.cfgDraft.docs_owner="";
 return h.replace('<button class="btn primary block" data-act="saveCfg"',docsSection10(S.cfgDraft)+'<button class="btn primary block" data-act="saveCfg"')};

// ---------- 7. logo et nom en haut à gauche : retour à l'accueil ----------
function goHome10(){if(!S.me)return;closeSheet();if(location.hash!=="#accueil")location.hash="accueil";else render();window.scrollTo(0,0)}
(function(){const b=document.querySelector("#top .brand");if(b){b.setAttribute("role","link");b.setAttribute("tabindex","0");b.setAttribute("aria-label","Accueil")}})();
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#top .brand")){e.preventDefault();goHome10()}});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest&&e.target.closest("#top .brand")){e.preventDefault();goHome10()}});
