"use strict";
// Jamrock Yard HACCP : commandes fournisseurs + mode tablette partagée

IC.cart='<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11.5l2-8H6.2"/>';
IC.lock='<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
IC.tablet='<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M11 18h2"/>';
MODS.splice(MODS.findIndex(m=>m.id==="tracabilite"),0,{id:"commandes",t:"Commandes",i:"cart",d:"Commandes fournisseurs par mail"});

const CMD_STATUT={a_envoyer:["En cours d'envoi","warn"],envoyee:["Envoyée","ok"],envoyee_manuel:["Envoyée (messagerie)","ok"],erreur:["Non envoyée","bad"]};
Object.assign(S,{fourn:[],fprod:[],cmds:[],cmdSup:null,cmdAdmin:false,mailStatus:null});
const fmtEur=v=>v==null||v===""||isNaN(v)?"":Number(v).toLocaleString("fr-FR",{style:"currency",currency:"EUR"});
const fmtQ=v=>String(v).replace(".",",");
function cmdCfg(){return Object.assign({cc:"kelly@jamrock-paris.com",adresse:"Jamrock Yard (Jamstreet) – 16 rue de Paradis, 75010 Paris",contact:"",signature:"Vincent Durupt – Jamrock Yard"},cfg().commandes||{})}
function nextDelivery(){let k=addDays(S.today,1);if(kdate(k).getDay()===0)k=addDays(k,1);return k}
function supProducts(id){return S.fprod.filter(p=>p.fournisseur_id===id&&p.actif).sort((a,b)=>a.ordre-b.ordre||a.nom.localeCompare(b.nom,"fr"))}

// ---------- chargement ----------
const _loadAll=loadAll;
loadAll=async function(){
 await _loadAll();
 const [f,p,c]=await Promise.all([
  q(S.sb.from("fournisseurs").select("*").order("ordre")),
  q(S.sb.from("fournisseur_produits").select("*").order("ordre")),
  q(S.sb.from("commandes").select("*").order("at",{ascending:false}).limit(40))]);
 S.fourn=f;S.fprod=p;S.cmds=c;
 try{localStorage.setItem("jy-team",JSON.stringify(S.profiles.filter(x=>x.active).map(x=>({id:x.id,username:x.username,display_name:x.display_name}))))}catch(e){}
};
async function mailStatus(){
 if(S.mailStatus||S.mailChecked||!S.sb)return;
 S.mailChecked=true;
 try{const {data,error}=await S.sb.functions.invoke("send-order",{body:{action:"status"}});if(!error&&data)S.mailStatus=data}catch(e){}
 queueRender();
}

// ---------- écran Commandes ----------
VIEWS.commandes=()=>{
 if(!S.ready)return loading();
 mailStatus();
 if(S.cmdAdmin&&S.isAdmin)return cmdAdminView();
 if(S.cmdSup)return cmdOrderView(S.cmdSup);
 const ms=S.mailStatus;
 const act=S.fourn.filter(f=>f.actif);
 return`<div class="head"><h2>Commandes</h2><span class="sub">Envoyées par mail au fournisseur</span></div>
 ${ms&&!ms.configured?`<div class="banner">L'envoi automatique n'est pas encore activé. En attendant, la commande s'ouvre dans ta messagerie, prête à envoyer.</div>`:""}
 <section class="card flat">${act.length?act.map(f=>{const last=S.cmds.find(c=>c.fournisseur_id===f.id);const n=supProducts(f.id).length;
  return`<a class="row" href="#commandes" data-act="cmdOpen" data-id="${esc(f.id)}"><div class="grow"><div class="t">${esc(f.nom)}</div><div class="s">${n} produit${n>1?"s":""}${last?` · dernière commande ${esc(frDate(last.date))}`:""}</div></div><span class="chev">${ico("chev",18)}</span></a>`}).join(""):`<div class="row"><span class="empty">Aucun fournisseur. ${S.isAdmin?"Ajoute-les dans « Gérer les fournisseurs ».":"Le gérant ajoute les fournisseurs."}</span></div>`}</section>
 ${S.isAdmin?`<button class="btn" data-act="cmdAdminOpen">${ico("gear",18)} Gérer les fournisseurs et produits</button>`:""}
 <section class="card flat"><div class="row"><h3>Dernières commandes</h3></div>${S.cmds.length?S.cmds.slice(0,20).map(c=>{const st=CMD_STATUT[c.statut]||[c.statut,"neutral"];const n=(c.lignes||[]).length;
  return`<button class="check" data-act="cmdDetail" data-id="${esc(c.id)}"><span class="stripe ${st[1]}"></span><span class="grow"><span class="t" style="font-weight:600;display:block">${esc(c.fournisseur_nom)} · ${esc(frDate(c.date))}</span><span class="s" style="color:var(--muted);font-size:13px">${n} ligne${n>1?"s":""}${c.total_ht?` · ${esc(fmtEur(c.total_ht))} HT`:""}${c.livraison?` · livraison ${esc(frDate(c.livraison))}`:""} · ${who(c.by)}</span></span><span class="pill ${st[1]}">${esc(st[0])}</span></button>`}).join(""):`<div class="row"><span class="empty">Aucune commande pour l'instant.</span></div>`}</section>`;
};

function cmdLines(supId){
 const out=[];
 for(const p of supProducts(supId)){const v=parseNum(D("o."+p.id,""));if(!isNaN(v)&&v>0)out.push({produit_id:p.id,nom:p.nom,ref:p.ref||"",unite:p.unite||"",prix:p.prix==null?null:Number(p.prix),qte:v})}
 const xn=String(D("o.xn","")).trim(),xq=parseNum(D("o.xq",""));
 if(xn&&!isNaN(xq)&&xq>0)out.push({produit_id:null,nom:xn,ref:"",unite:String(D("o.xu","")).trim(),prix:null,qte:xq});
 return out;
}
function cmdTotal(lines){let t=0,known=true;for(const l of lines){if(l.prix==null)known=false;else t+=l.prix*l.qte}return{t:Math.round(t*100)/100,known}}

function cmdOrderView(supId){
 const f=S.fourn.find(x=>x.id===supId);if(!f){S.cmdSup=null;return VIEWS.commandes()}
 const prods=supProducts(supId);const lines=cmdLines(supId);const tot=cmdTotal(lines);
 const liv=D("o.liv",nextDelivery());
 return`<div class="head"><div><button class="linkbtn" data-act="cmdBack">← Fournisseurs</button><h2>${esc(f.nom)}</h2></div><span class="sub">${esc(f.email)}</span></div>
 ${f.notes?`<div class="banner info">${esc(f.notes)}</div>`:""}
 <section class="card"><label class="f">Livraison souhaitée<input id="o-liv" type="date" data-draft="o.liv" value="${esc(liv)}"></label></section>
 <section class="card flat">${prods.map(p=>{const k="o."+p.id;const v=D(k,"");return`<div class="temp-row"><div><div class="t" style="font-weight:600">${esc(p.nom)}</div><div class="rng">${[p.unite,p.ref?"réf. "+p.ref:"",p.prix!=null?fmtEur(p.prix)+" HT":""].filter(Boolean).map(esc).join(" · ")}</div></div>
  <div style="display:flex;gap:6px;align-items:center"><button class="iconbtn" data-act="qty" data-k="${esc(k)}" data-d="-1" aria-label="Moins">−</button><input id="in-${esc(k)}" type="text" inputmode="decimal" data-draft="${esc(k)}" data-rerender="1" value="${esc(v)}" style="text-align:center;font-weight:700;min-width:0;padding:8px 4px" aria-label="Quantité ${esc(p.nom)}"><button class="iconbtn" data-act="qty" data-k="${esc(k)}" data-d="1" aria-label="Plus">+</button></div></div>`}).join("")||`<div class="row"><span class="empty">Pas encore de produits pour ce fournisseur.</span></div>`}</section>
 <section class="card"><h3>Autre produit</h3><div class="grid2"><label class="f">Produit<input id="o-xn" type="text" data-draft="o.xn" value="${esc(D("o.xn",""))}" placeholder="ex. Poitrine de bœuf"></label><div class="grid2" style="gap:8px"><label class="f">Qté<input id="o-xq" type="text" inputmode="decimal" data-draft="o.xq" value="${esc(D("o.xq",""))}"></label><label class="f">Unité<input id="o-xu" type="text" data-draft="o.xu" value="${esc(D("o.xu",""))}" placeholder="kg"></label></div></div>
  <label class="f">Remarque pour le fournisseur<textarea id="o-note" data-draft="o.note" placeholder="ex. mettre au frigo svp">${esc(D("o.note",""))}</textarea></label></section>
 <section class="card"><div class="head"><b>${lines.length} ligne${lines.length>1?"s":""}</b><span class="sub">${tot.t?`${tot.known?"":"au moins "}${esc(fmtEur(tot.t))} HT estimé`:""}</span></div>
 <button class="btn primary block" data-act="cmdReview" ${lines.length&&!S.busy?"":"disabled"}>Vérifier et envoyer</button></section>`;
}

function cmdMailText(c,f){
 const cc=cmdCfg();const liv=c.livraison?"le "+frDate(c.livraison,true):"dès que possible";
 return["Bonjour,","",`Voici notre commande pour Jamrock Yard, livraison souhaitée ${liv} :`,"",
  ...c.lignes.map(l=>`- ${fmtQ(l.qte)} × ${l.nom}${l.unite?` (${l.unite})`:""}${l.ref?` – réf. ${l.ref}`:""}`),"",
  ...(c.note?[`Remarque : ${c.note}`,""]:[]),`Adresse de livraison : ${cc.adresse}`,...(cc.contact?[`Contact livraison : ${cc.contact}`]:[]),"",
  "Merci de nous confirmer la bonne réception de cette commande.","","Bonne journée,",cc.signature].join("\n");
}
function mailtoHref(c,f){
 const cc=cmdCfg();const liv=c.livraison?frDate(c.livraison,true):"au plus tôt";
 return`mailto:${encodeURIComponent(f.email)}?${cc.cc?`cc=${encodeURIComponent([cc.cc,f.cc].filter(Boolean).join(","))}&`:""}subject=${encodeURIComponent("Commande Jamrock Yard – livraison "+liv)}&body=${encodeURIComponent(cmdMailText(c,f))}`;
}

function cmdAdminView(){
 const cc=S.draft.cmdCfg||(S.draft.cmdCfg=cmdCfg());
 const ed=S.draft.supEdit;
 if(ed)return supEditView(ed);
 return`<div class="head"><div><button class="linkbtn" data-act="cmdAdminClose">← Commandes</button><h2>Fournisseurs</h2></div></div>
 <section class="card flat">${S.fourn.map(f=>`<div class="row"><span class="stripe ${f.actif?"ok":""}"></span><div class="grow"><div class="t">${esc(f.nom)}</div><div class="s">${esc(f.email)} · ${supProducts(f.id).length} produits${f.actif?"":" · masqué"}</div></div><button class="btn small" data-act="supEdit" data-id="${esc(f.id)}">Modifier</button></div>`).join("")}</section>
 <button class="btn" data-act="supNew">Ajouter un fournisseur</button>
 <section class="card"><h3>Envoi des mails</h3>
  <p class="sub mt0">Les commandes partent de ${esc(S.mailStatus?S.mailStatus.from:"ton adresse")}${S.mailStatus&&!S.mailStatus.configured?" (pas encore activé)":""}.</p>
  <label class="f">Toujours en copie<input id="cc-cc" type="text" data-cc="cc" value="${esc(cc.cc)}" placeholder="kelly@jamrock-paris.com"></label>
  <label class="f">Adresse de livraison<input id="cc-ad" type="text" data-cc="adresse" value="${esc(cc.adresse)}"></label>
  <label class="f">Contact livraison<input id="cc-ct" type="text" data-cc="contact" value="${esc(cc.contact)}"></label>
  <label class="f">Signature<input id="cc-sg" type="text" data-cc="signature" value="${esc(cc.signature)}"></label>
  <button class="btn primary" data-act="cmdCfgSave" ${RO()}>Enregistrer</button></section>`;
}
function supEditView(ed){
 return`<div class="head"><div><button class="linkbtn" data-act="supCancel">← Fournisseurs</button><h2>${ed.id?"Modifier":"Nouveau fournisseur"}</h2></div></div>
 <section class="card">
  <label class="f">Nom<input id="se-nom" type="text" data-sup="nom" value="${esc(ed.nom)}"></label>
  <label class="f">E-mail de commande<input id="se-email" type="text" inputmode="email" autocapitalize="none" data-sup="email" value="${esc(ed.email)}"></label>
  <label class="f">Copie en plus <span class="h">facultatif, pour ce fournisseur seulement</span><input id="se-cc" type="text" autocapitalize="none" data-sup="cc" value="${esc(ed.cc)}"></label>
  <label class="f">Notes (jours de livraison, minimum…)<input id="se-notes" type="text" data-sup="notes" value="${esc(ed.notes)}"></label>
  <label class="cbx"><input type="checkbox" id="se-actif" data-sup="actif" ${ed.actif?"checked":""}>Visible pour l'équipe</label></section>
 <section class="card"><div class="head"><h3>Produits</h3><span class="sub">nom · unité · réf. · prix HT</span></div>
  ${ed.produits.map((p,i)=>`<div style="display:grid;grid-template-columns:1fr 40px;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--line)"><div style="display:grid;gap:6px"><input id="sp-n-${i}" type="text" data-sp="${i}.nom" value="${esc(p.nom)}" aria-label="Produit"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"><input id="sp-u-${i}" type="text" data-sp="${i}.unite" value="${esc(p.unite)}" placeholder="unité" aria-label="Unité"><input id="sp-r-${i}" type="text" data-sp="${i}.ref" value="${esc(p.ref)}" placeholder="réf." aria-label="Référence"><input id="sp-p-${i}" type="text" inputmode="decimal" data-sp="${i}.prix" value="${esc(p.prix==null?"":String(p.prix).replace(".",","))}" placeholder="prix" aria-label="Prix HT"></div></div><button class="iconbtn" data-act="spDel" data-i="${i}" aria-label="Retirer">${ico("x",16)}</button></div>`).join("")}
  <button class="btn small" data-act="spAdd">Ajouter un produit</button></section>
 <button class="btn primary block" data-act="supSave" ${RO()}>Enregistrer le fournisseur</button>
 ${ed.id?`<button class="btn danger" data-act="supDel">Supprimer ce fournisseur</button>`:""}`;
}

// ---------- mode tablette ----------
const TAB={on:()=>localStorage.getItem("jy-tablet")==="1",min:()=>Number(localStorage.getItem("jy-tablet-min")||"3"),team:()=>{try{return JSON.parse(localStorage.getItem("jy-team")||"[]")}catch(e){return[]}}};
let lastAct=Date.now();
["pointerdown","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,()=>{lastAct=Date.now()},{passive:true}));
setInterval(()=>{if(TAB.on()&&S.me&&Date.now()-lastAct>TAB.min()*60000&&$("#sheet").hidden)lockNow()},15000);
async function lockNow(){
 try{if(S.outbox.length)await flush()}catch(e){}
 S.me=null;
 await S.sb.auth.signOut({scope:"local"}).catch(()=>{});
 S.session=null;S.draft={};S.reg=null;S.cfgDraft=null;S.cmdSup=null;S.cmdAdmin=false;S.lockUser=null;S.pin="";
 location.hash="";render();
}
const _authView=VIEWS.auth;
VIEWS.auth=()=>{
 const team=TAB.team();
 if(!TAB.on()||S.needsSetup||!team.length)return _authView();
 const u=S.lockUser&&team.find(t=>t.id===S.lockUser);
 if(!u)return`<div class="auth" style="max-width:720px"><div style="display:flex;align-items:center;gap:12px"><div class="mark" aria-hidden="true">JY</div><div><h1>Qui fait la saisie ?</h1><div class="sub">Touche ton prénom</div></div></div>
  <div class="modgrid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${team.slice().sort((a,b)=>a.display_name.localeCompare(b.display_name,"fr")).map(t=>`<button class="mod" style="align-items:center;justify-content:center;cursor:pointer;font:inherit" data-act="lockPick" data-id="${esc(t.id)}"><b style="font-size:20px">${esc(t.display_name)}</b></button>`).join("")}</div>
  <div class="banner bad" id="authErr" hidden></div></div>`;
 const pin=S.pin||"";
 return`<div class="auth" style="max-width:360px"><button class="linkbtn" data-act="lockBack">← Changer de personne</button>
  <h1 style="text-align:center">${esc(u.display_name)}</h1><p class="sub mt0" style="text-align:center">Tape ton code PIN</p>
  <div style="display:flex;justify-content:center;gap:12px;margin:6px 0">${[0,1,2,3,4,5].map(i=>`<span style="width:16px;height:16px;border-radius:50%;border:2px solid var(--accent);background:${i<pin.length?"var(--accent)":"transparent"}"></span>`).join("")}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${["1","2","3","4","5","6","7","8","9","","0","⌫"].map(k=>k?`<button class="btn" style="min-height:64px;font-size:24px" data-act="pinKey" data-v="${k}" ${S.busy?"disabled":""}>${k}</button>`:"<span></span>").join("")}</div>
  <div class="banner bad" id="authErr" hidden></div></div>`;
};
const _plus=VIEWS.plus;
VIEWS.plus=()=>_plus()+(S.isAdmin?`<section class="card"><div class="head"><h3>${ico("tablet",18)} Mode tablette partagée</h3><span class="pill ${TAB.on()?"ok":"neutral"}">${TAB.on()?"Activé":"Désactivé"}</span></div>
 <p class="sub mt0">Pour une tablette qui reste en cuisine : chacun touche son prénom et tape son code PIN. Après quelques minutes sans activité, la tablette revient à l'écran des prénoms.</p>
 ${TAB.on()?`<label class="f">Verrouillage automatique après<select id="tab-min" data-act-change="tabMin">${[1,2,3,5,10].map(m=>`<option value="${m}" ${TAB.min()===m?"selected":""}>${m} min</option>`).join("")}</select></label><button class="btn" data-act="tabOff">Désactiver sur cet appareil</button>`:`<button class="btn primary" data-act="tabOn">Activer sur cet appareil</button>`}</section>`:"");
const _render=render;
render=function(){
 _render();
 const chip=$("#userchip");
 if(chip){if(TAB.on()&&S.me){chip.dataset.act="lockNow";chip.innerHTML=`${ico("lock",14)} ${esc(S.me.display_name)}`;chip.setAttribute("aria-label","Verrouiller la tablette")}else{delete chip.dataset.act}}
};
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.actChange==="tabMin"){localStorage.setItem("jy-tablet-min",t.value);toast(`Verrouillage après ${t.value} min`)}});
document.addEventListener("input",e=>{
 const t=e.target;
 if(t.dataset.cc&&S.draft.cmdCfg)S.draft.cmdCfg[t.dataset.cc]=t.value;
 if(t.dataset.sup&&S.draft.supEdit)S.draft.supEdit[t.dataset.sup]=t.type==="checkbox"?t.checked:t.value;
 if(t.dataset.sp&&S.draft.supEdit){const [i,k]=t.dataset.sp.split(".");S.draft.supEdit.produits[Number(i)][k]=t.value}
});

// ---------- actions ----------
Object.assign(ACTS,{
 cmdOpen(b){S.cmdSup=b.dataset.id;clearDraft("o.");render();window.scrollTo(0,0)},
 cmdBack(){S.cmdSup=null;render();window.scrollTo(0,0)},
 qty(b){const k=b.dataset.k;let v=parseNum(D(k,""));if(isNaN(v))v=0;v=Math.max(0,v+Number(b.dataset.d));S.draft[k]=v?fmtQ(v):"";render()},
 cmdReview(){
  const f=S.fourn.find(x=>x.id===S.cmdSup);const lines=cmdLines(S.cmdSup);if(!f||!lines.length)return;
  const cc=cmdCfg();const tot=cmdTotal(lines);const ms=S.mailStatus;
  openSheet(`<h3>Envoyer à ${esc(f.nom)} ?</h3>
   <div class="sub">À : ${esc(f.email)}${cc.cc||f.cc?`<br>Copie : ${esc([cc.cc,f.cc].filter(Boolean).join(", "))}`:""}${ms&&ms.configured?`<br>De : ${esc(ms.from)}`:""}</div>
   <div class="tablewrap"><table><tbody>${lines.map(l=>`<tr><td style="text-align:right"><b>${esc(fmtQ(l.qte))}</b></td><td style="white-space:normal">${esc(l.nom)}</td><td>${esc(l.unite)}</td></tr>`).join("")}</tbody></table></div>
   <p class="mt0 sub">Livraison ${esc(D("o.liv",nextDelivery())?frDate(D("o.liv",nextDelivery()),true):"au plus tôt")}${tot.t?` · ${tot.known?"":"au moins "}${esc(fmtEur(tot.t))} HT`:""}</p>
   <div class="btns"><button class="btn primary" data-act="cmdSend">${ms&&!ms.configured?"Ouvrir dans ma messagerie":"Envoyer la commande"}</button><button class="btn" data-act="closeSheet">Modifier</button></div>`);
 },
 async cmdSend(b){
  const f=S.fourn.find(x=>x.id===S.cmdSup);const lines=cmdLines(S.cmdSup);if(!f||!lines.length)return;
  b.disabled=true;
  const tot=cmdTotal(lines);
  const row={fournisseur_id:f.id,fournisseur_nom:f.nom,date:S.today,livraison:D("o.liv",nextDelivery())||null,lignes:lines,note:String(D("o.note","")).trim(),total_ht:tot.t||null,statut:"a_envoyer"};
  let c;
  try{const {data,error}=await S.sb.from("commandes").insert(row).select().single();if(error)throw error;c=data;S.cmds.unshift(c)}
  catch(e){toast(errMsg(e));b.disabled=false;return}
  const manual=S.mailStatus&&!S.mailStatus.configured;
  if(manual){await cmdManual(c,f);return}
  try{const {data,error}=await S.sb.functions.invoke("send-order",{body:{action:"send",commande_id:c.id}});
   if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(x){}throw new Error(m)}
   c.statut="envoyee";clearDraft("o.");S.cmdSup=null;closeSheet();toast(`Commande envoyée à ${f.nom}`);render();window.scrollTo(0,0)}
  catch(e){c.statut="erreur";c.error=e.message;
   openSheet(`<h3>La commande n'est pas partie</h3><div class="banner bad">${esc(e.message||"Erreur d'envoi")}</div>
    <p class="sub mt0">Tu peux l'envoyer toi-même depuis ta messagerie : le mail est déjà rédigé.</p>
    <div class="btns"><button class="btn primary" data-act="cmdManualGo" data-id="${esc(c.id)}">Ouvrir dans ma messagerie</button><button class="btn" data-act="cmdRetry" data-id="${esc(c.id)}">Réessayer</button></div>`)}
 },
 async cmdRetry(b){
  b.disabled=true;
  try{const {data,error}=await S.sb.functions.invoke("send-order",{body:{action:"send",commande_id:b.dataset.id}});
   if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(x){}throw new Error(m)}
   const c=S.cmds.find(x=>x.id===b.dataset.id);if(c)c.statut="envoyee";clearDraft("o.");S.cmdSup=null;closeSheet();toast("Commande envoyée");render()}
  catch(e){toast(e.message||"Toujours en échec");b.disabled=false}
 },
 async cmdManualGo(b){const c=S.cmds.find(x=>x.id===b.dataset.id);const f=c&&S.fourn.find(x=>x.id===c.fournisseur_id);if(c&&f)await cmdManual(c,f)},
 cmdDetail(b){
  const c=S.cmds.find(x=>x.id===b.dataset.id);if(!c)return;const st=CMD_STATUT[c.statut]||[c.statut,"neutral"];
  openSheet(`<div class="head"><h3>${esc(c.fournisseur_nom)}</h3><span class="pill ${st[1]}">${esc(st[0])}</span></div>
   <p class="sub mt0">Passée le ${esc(frDay(c.date))} par ${who(c.by)}${c.livraison?` · livraison ${esc(frDate(c.livraison,true))}`:""}${c.sent_at?` · envoyée à ${hm(c.sent_at)}`:""}</p>
   ${c.error&&c.statut==="erreur"?`<div class="banner bad">${esc(c.error)}</div>`:""}
   <div class="tablewrap"><table><tbody>${(c.lignes||[]).map(l=>`<tr><td style="text-align:right"><b>${esc(fmtQ(l.qte))}</b></td><td style="white-space:normal">${esc(l.nom)}</td><td>${esc(l.unite||"")}</td></tr>`).join("")}</tbody></table></div>
   ${c.note?`<p class="mt0">Remarque : ${esc(c.note)}</p>`:""}
   <div class="btns">${c.statut==="erreur"||c.statut==="a_envoyer"?`<button class="btn primary" data-act="cmdRetry" data-id="${esc(c.id)}">Réessayer l'envoi</button><button class="btn" data-act="cmdManualGo" data-id="${esc(c.id)}">Ouvrir dans ma messagerie</button>`:""}<button class="btn" data-act="cmdAgain" data-id="${esc(c.id)}">Recommander pareil</button><button class="btn" data-act="closeSheet">Fermer</button></div>`);
 },
 cmdAgain(b){
  const c=S.cmds.find(x=>x.id===b.dataset.id);if(!c||!S.fourn.some(f=>f.id===c.fournisseur_id)){toast("Fournisseur introuvable");return}
  clearDraft("o.");S.cmdSup=c.fournisseur_id;
  for(const l of c.lignes||[]){if(l.produit_id&&S.fprod.some(p=>p.id===l.produit_id))S.draft["o."+l.produit_id]=fmtQ(l.qte);else if(!S.draft["o.xn"]){S.draft["o.xn"]=l.nom;S.draft["o.xq"]=fmtQ(l.qte);S.draft["o.xu"]=l.unite||""}}
  if(c.note)S.draft["o.note"]=c.note;
  closeSheet();render();window.scrollTo(0,0);
 },
 cmdAdminOpen(){S.cmdAdmin=true;delete S.draft.supEdit;delete S.draft.cmdCfg;render();window.scrollTo(0,0)},
 cmdAdminClose(){S.cmdAdmin=false;delete S.draft.supEdit;delete S.draft.cmdCfg;render();window.scrollTo(0,0)},
 async cmdCfgSave(b){
  const c={...cfg(),commandes:{...S.draft.cmdCfg}};
  await busy(b,async()=>{try{const {error}=await S.sb.from("settings").upsert({id:1,data:c});if(error)throw error;setCfg(c);toast("Réglages des commandes enregistrés")}catch(e){toast(errMsg(e))}});
 },
 supNew(){S.draft.supEdit={id:null,nom:"",email:"",cc:"",notes:"",actif:true,produits:[{nom:"",unite:"",ref:"",prix:""}]};render();window.scrollTo(0,0)},
 supEdit(b){const f=S.fourn.find(x=>x.id===b.dataset.id);if(!f)return;S.draft.supEdit={...f,produits:S.fprod.filter(p=>p.fournisseur_id===f.id&&p.actif).sort((a,b)=>a.ordre-b.ordre).map(p=>({id:p.id,nom:p.nom,unite:p.unite,ref:p.ref,prix:p.prix==null?"":String(p.prix)}))};render();window.scrollTo(0,0)},
 supCancel(){delete S.draft.supEdit;render();window.scrollTo(0,0)},
 spAdd(){S.draft.supEdit.produits.push({nom:"",unite:"",ref:"",prix:""});render()},
 spDel(b){S.draft.supEdit.produits.splice(Number(b.dataset.i),1);render()},
 async supSave(b){
  const ed=S.draft.supEdit;const nom=String(ed.nom||"").trim(),email=String(ed.email||"").trim();
  if(!nom){toast("Indique le nom du fournisseur");return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){toast("Adresse e-mail invalide");return}
  await busy(b,async()=>{try{
   const rec={nom,email,cc:String(ed.cc||"").trim(),notes:String(ed.notes||"").trim(),actif:!!ed.actif};
   let id=ed.id;
   if(id){const {error}=await S.sb.from("fournisseurs").update(rec).eq("id",id);if(error)throw error}
   else{const {data,error}=await S.sb.from("fournisseurs").insert({...rec,ordre:S.fourn.length+1}).select().single();if(error)throw error;id=data.id}
   const keep=ed.produits.filter(p=>String(p.nom||"").trim());
   const old=S.fprod.filter(p=>p.fournisseur_id===id&&p.actif).map(p=>p.id);
   const gone=old.filter(x=>!keep.some(p=>p.id===x));
   if(gone.length){const {error}=await S.sb.from("fournisseur_produits").update({actif:false}).in("id",gone);if(error)throw error}
   for(let i=0;i<keep.length;i++){const p=keep[i];const pr=parseNum(p.prix);
    const r={fournisseur_id:id,nom:String(p.nom).trim(),unite:String(p.unite||"").trim(),ref:String(p.ref||"").trim(),prix:isNaN(pr)?null:pr,ordre:i+1,actif:true};
    const {error}=p.id?await S.sb.from("fournisseur_produits").update(r).eq("id",p.id):await S.sb.from("fournisseur_produits").insert(r);if(error)throw error}
   delete S.draft.supEdit;await refresh();toast("Fournisseur enregistré")}catch(e){toast(errMsg(e))}});
 },
 supDel(){openSheet(`<h3>Supprimer ce fournisseur ?</h3><p class="mt0">Il disparaît de la liste. L'historique des commandes est conservé.</p><div class="btns"><button class="btn danger" data-act="supDelOk">Supprimer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async supDelOk(b){const ed=S.draft.supEdit;if(!ed||!ed.id)return;b.disabled=true;
  try{const {error}=await S.sb.from("fournisseurs").delete().eq("id",ed.id);if(error)throw error;delete S.draft.supEdit;closeSheet();await refresh();toast("Fournisseur supprimé")}catch(e){toast(errMsg(e));b.disabled=false}},
 tabOn(){localStorage.setItem("jy-tablet","1");try{localStorage.setItem("jy-team",JSON.stringify(S.profiles.filter(x=>x.active).map(x=>({id:x.id,username:x.username,display_name:x.display_name}))))}catch(e){}toast("Mode tablette activé sur cet appareil");render()},
 tabOff(){localStorage.removeItem("jy-tablet");toast("Mode tablette désactivé");render()},
 lockNow(){lockNow()},
 lockPick(b){S.lockUser=b.dataset.id;S.pin="";render()},
 lockBack(){S.lockUser=null;S.pin="";render()},
 async pinKey(b){
  const k=b.dataset.v;S.pin=S.pin||"";
  if(k==="⌫")S.pin=S.pin.slice(0,-1);else if(S.pin.length<6)S.pin+=k;
  render();
  if(S.pin.length<6)return;
  const u=TAB.team().find(t=>t.id===S.lockUser);if(!u)return;
  const pin=S.pin;S.busy=true;render();
  try{await signIn(u.username,pin);S.lockUser=null}
  catch(e){S.pin="";S.busy=false;render();authError(isNet(e)?"Pas de connexion internet.":"Code PIN incorrect.");return}
  finally{S.busy=false;S.pin=""}
 }
});
async function cmdManual(c,f){
 const href=mailtoHref(c,f);
 try{await S.sb.from("commandes").update({statut:"envoyee_manuel",error:null}).eq("id",c.id);c.statut="envoyee_manuel"}catch(e){}
 clearDraft("o.");S.cmdSup=null;closeSheet();render();
 location.href=href;
}
