"use strict";
// Jamrock Yard HACCP : réception reliée aux commandes + rappels (notifications)

(function(){const st=document.createElement("style");st.textContent='input[type=time]{width:100%;min-height:46px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);font-size:16px}.rc-line{display:grid;grid-template-columns:1fr 96px;gap:10px;align-items:center;padding:12px 16px;border-top:1px solid var(--line)}.rc-line:first-child{border-top:0}.rc-line.off{opacity:.55}';document.head.appendChild(st)})();

Object.assign(CMD_STATUT,{recue:["Reçue","ok"],recue_partielle:["Reçue (manquants)","warn"]});
DEF.rappels={actif:true,temp_matin:"11:00",temp_soir:"19:30",nettoyage:"23:00",dlc:"09:30",commandes:true};
if(!S.cfg.rappels)S.cfg.rappels=clone(DEF.rappels);
S.recCmd=null;S.pushState=null;

// ---------- réception reliée aux commandes ----------
function expectedOrders(){const k=S.today;return S.cmds.filter(c=>(c.statut==="envoyee"||c.statut==="envoyee_manuel")&&c.date>=addDays(k,-21)).sort((a,b)=>String(a.livraison||a.date).localeCompare(String(b.livraison||b.date)))}
const _recView=VIEWS.reception;
VIEWS.reception=()=>{
 if(!S.ready)return loading();
 if(S.recCmd){const c=S.cmds.find(x=>x.id===S.recCmd);if(c)return recOrderView(c);S.recCmd=null}
 const exp=expectedOrders();
 const card=exp.length?`<section class="card flat"><div class="row"><div class="grow"><h3>Livraisons attendues</h3><div class="s">Commandes passées dans l'appli</div></div><span class="pill warn">${exp.length}</span></div>${exp.map(c=>`<div class="row"><span class="stripe warn"></span><div class="grow"><div class="t">${esc(c.fournisseur_nom)}</div><div class="s">${(c.lignes||[]).length} ligne${(c.lignes||[]).length>1?"s":""} · commandée ${esc(frDate(c.date))}${c.livraison?` · prévue ${esc(frDate(c.livraison))}`:""}</div></div><button class="btn small primary" data-act="recStart" data-id="${esc(c.id)}">Réceptionner</button></div>`).join("")}</section>`:"";
 const base=_recView();const i=base.indexOf("</div>");
 return base.slice(0,i+6)+card+(exp.length?`<p class="sub mt0">Livraison sans commande dans l'appli : remplis le formulaire ci-dessous.</p>`:"")+base.slice(i+6);
};
function recOrderView(c){
 const f=S.fourn.find(x=>x.id===c.fournisseur_id)||{};
 const cat=D("rc.cat",f.cat||"frais");
 const t=parseNum(D("rc.temp",""));
 const tOut=cat!=="sec"&&!isNaN(t)&&((cat==="frais"&&t>4)||(cat==="surgele"&&t>-18));
 const ch=n=>D("rc."+n,true);
 const conf=!tOut&&ch("emb")&&ch("dlc")&&ch("eti");
 const photos=S.draft.rPhotos||[];
 const lines=c.lignes||[];
 return`<div class="head"><div><button class="linkbtn" data-act="recCancel">← Réception</button><h2>${esc(c.fournisseur_nom)}</h2></div><span class="sub">Commande du ${esc(frDate(c.date))}</span></div>
 <section class="card flat"><div class="row"><div class="grow"><h3>Produits reçus</h3><div class="s">Décoche ce qui n'est pas arrivé, corrige la quantité si besoin</div></div></div>
 ${lines.map((l,i)=>{const ok=D("rc.ok."+i,true);const q=D("rc.q."+i,fmtQ(l.qte));return`<div class="rc-line ${ok?"":"off"}"><label class="cbx" style="min-height:0;align-items:flex-start"><input type="checkbox" id="rc-ok-${i}" data-draft="rc.ok.${i}" data-rerender="1" ${ok?"checked":""}><span><b>${esc(l.nom)}</b><br><span class="sub">commandé : ${esc(fmtQ(l.qte))} ${esc(l.unite||"")}</span></span></label>
  <div class="tin"><input id="rc-q-${i}" type="text" inputmode="decimal" data-draft="rc.q.${i}" data-rerender="1" value="${esc(ok?q:"0")}" ${ok?"":"disabled"} aria-label="Quantité reçue ${esc(l.nom)}" style="text-align:center;padding-right:12px"></div></div>`}).join("")}</section>
 <section class="card">
  <label class="f">Type<select id="rc-cat" data-draft="rc.cat" data-rerender="1">${Object.keys(RECEP_CAT).map(k=>`<option value="${k}" ${k===cat?"selected":""}>${esc(RECEP_CAT[k])}</option>`).join("")}</select></label>
  ${cat!=="sec"?`<label class="f">Température à cœur ou entre deux colis<div class="tin"><input id="rc-t" type="text" inputmode="decimal" data-draft="rc.temp" data-rerender="1" value="${esc(D("rc.temp",""))}" placeholder="${cat==="surgele"?"ex. -19":"ex. 3"}"><span class="u">°C</span></div></label>`:""}
  ${tOut?`<div class="banner bad">Température non conforme pour ${cat==="frais"?"du frais (max +4 °C)":"du surgelé (max −18 °C)"}.</div>`:""}
  <div class="ticks">
   <label class="cbx"><input type="checkbox" id="rc-emb" data-draft="rc.emb" data-rerender="1" ${ch("emb")?"checked":""}>Emballages intacts et propres</label>
   <label class="cbx"><input type="checkbox" id="rc-dlc" data-draft="rc.dlc" data-rerender="1" ${ch("dlc")?"checked":""}>DLC / DDM correctes</label>
   <label class="cbx"><input type="checkbox" id="rc-eti" data-draft="rc.eti" data-rerender="1" ${ch("eti")?"checked":""}>Étiquetage et estampille sanitaire présents</label>
  </div>
  ${conf?"":`<label class="f">Action (refus, avoir, produit isolé…)<input id="rc-a" type="text" data-draft="rc.a" value="${esc(D("rc.a",""))}" placeholder="ex. carton refusé au livreur"></label>`}
  <div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13.5px;font-weight:600">Photo du bon de livraison ou des étiquettes</span>
   <div class="photo-grid">${photos.map((p,i)=>`<img src="${esc(p.url)}" alt="Photo ${i+1}">`).join("")}
   <label class="btn small" for="rc-photo">${ico("cam",18)} Ajouter une photo</label><input id="rc-photo" type="file" accept="image/png,image/jpeg,image/heic,image/webp" capture="environment" hidden data-upload="rPhotos"></div></div>
  <div class="head"><span class="pill ${conf?"ok":"bad"}">${conf?"Conforme":"Non conforme"}</span></div>
  <button class="btn primary block" data-act="recSave" ${RO()}>Valider la réception</button>
 </section>`;
}

const _cmdDetail=ACTS.cmdDetail;
ACTS.cmdDetail=function(b){
 _cmdDetail(b);
 const c=S.cmds.find(x=>x.id===b.dataset.id);if(!c)return;
 const box=$("#sheet .btns");
 if((c.statut==="envoyee"||c.statut==="envoyee_manuel")&&box)box.insertAdjacentHTML("afterbegin",`<button class="btn primary" data-act="recStart" data-id="${esc(c.id)}">Réceptionner</button>`);
 if(c.reception&&c.reception.lignes){const tb=$("#sheet .tablewrap");if(tb)tb.outerHTML=`<div class="tablewrap"><table><thead><tr><th>Produit</th><th class="c">Commandé</th><th class="c">Reçu</th></tr></thead><tbody>${c.reception.lignes.map(l=>`<tr><td style="white-space:normal">${esc(l.nom)}</td><td class="c">${esc(fmtQ(l.qte_cmd))}</td><td class="c"><b style="color:${l.qte_recue<l.qte_cmd?"var(--bad)":"inherit"}">${esc(fmtQ(l.qte_recue))}</b></td></tr>`).join("")}</tbody></table></div><p class="sub mt0">Réceptionnée par ${who(c.reception.by)} à ${hm(c.reception.at)}</p>`}
};

Object.assign(ACTS,{
 recStart(b){S.recCmd=b.dataset.id;clearDraft("rc.");delete S.draft.rPhotos;closeSheet();if(location.hash!=="#reception")location.hash="reception";else{render();window.scrollTo(0,0)}},
 recCancel(){S.recCmd=null;clearDraft("rc.");delete S.draft.rPhotos;render();window.scrollTo(0,0)},
 async recSave(b){
  const c=S.cmds.find(x=>x.id===S.recCmd);if(!c)return;
  const f=S.fourn.find(x=>x.id===c.fournisseur_id)||{};
  const cat=D("rc.cat",f.cat||"frais");const t=parseNum(D("rc.temp",""));
  if(cat!=="sec"&&isNaN(t)){toast("Indique la température relevée");return}
  const tOut=cat!=="sec"&&((cat==="frais"&&t>4)||(cat==="surgele"&&t>-18));
  const checks={emballage:D("rc.emb",true),dlc:D("rc.dlc",true),etiquetage:D("rc.eti",true)};
  const conforme=!tOut&&checks.emballage&&checks.dlc&&checks.etiquetage;
  const action=conforme?"":String(D("rc.a","")).trim();
  if(!conforme&&!action){toast("Indique l'action prise pour la non-conformité");return}
  const rec=(c.lignes||[]).map((l,i)=>{const ok=D("rc.ok."+i,true);let q=ok?parseNum(D("rc.q."+i,String(l.qte))):0;if(isNaN(q))q=0;return{nom:l.nom,unite:l.unite||"",qte_cmd:l.qte,qte_recue:q}});
  const manq=rec.filter(r=>r.qte_recue<r.qte_cmd);
  const produits=rec.filter(r=>r.qte_recue>0).map(r=>`${fmtQ(r.qte_recue)} × ${r.nom}`).join(", ");
  await busy(b,async()=>{try{
   await ins("receptions",{date:S.today,fournisseur:c.fournisseur_nom,produits,cat,temp:cat==="sec"||isNaN(t)?null:t,checks,conforme,action,photos:(S.draft.rPhotos||[]).map(p=>p.path),commande_id:c.id});
   if(!conforme)await addNc("Réception",`${c.fournisseur_nom} : ${[tOut?`température ${fmtT(t)}`:"",!checks.emballage?"emballage abîmé":"",!checks.dlc?"DLC non conforme":"",!checks.etiquetage?"étiquetage manquant":""].filter(Boolean).join(", ")}`,action);
   const patch={statut:manq.length?"recue_partielle":"recue",reception:{lignes:rec,at:nowIso(),by:S.me.id}};
   try{await upd("commandes",c.id,patch);Object.assign(c,patch)}catch(e){if(!isNet(e)&&e.message!=="pending")throw e}
   clearDraft("rc.");delete S.draft.rPhotos;S.recCmd=null;window.scrollTo(0,0);
   toast(manq.length?`Réception enregistrée · ${manq.length} produit${manq.length>1?"s":""} manquant${manq.length>1?"s":""}`:"Réception enregistrée");
  }catch(e){toast(errMsg(e))}});
 }
});

// ---------- fournisseurs : type de produits + rappel de commande ----------
const _sev=supEditView;
supEditView=function(ed){
 const jours=(ed.rappel_jours||[]).map(Number);
 const extra=`<label class="f">Type de produits (contrôle à la réception)<select id="se-cat" data-sup="cat">${Object.keys(RECEP_CAT).map(k=>`<option value="${k}" ${(ed.cat||"frais")===k?"selected":""}>${esc(RECEP_CAT[k])}</option>`).join("")}</select></label>
 <div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13.5px;font-weight:600">Rappel de commande <span style="font-weight:400;color:var(--muted);font-size:12.5px">jours où on commande et heure limite : rappel 1 h avant</span></span>
 <div class="seg">${[1,2,3,4,5,6,0].map(d=>`<button data-act="supJour" data-v="${d}" aria-pressed="${jours.includes(d)}">${esc(JOURS[d].slice(0,3))}</button>`).join("")}</div>
 <input id="se-rh" type="time" data-sup="rappel_heure" value="${esc(ed.rappel_heure||"")}" style="max-width:170px" aria-label="Heure limite de commande"></div>`;
 return _sev(ed).replace('<label class="cbx"><input type="checkbox" id="se-actif"',extra+'<label class="cbx"><input type="checkbox" id="se-actif"');
};
const _supSave=ACTS.supSave;
Object.assign(ACTS,{
 supJour(b){const ed=S.draft.supEdit;if(!ed)return;const d=Number(b.dataset.v);const j=(ed.rappel_jours||[]).map(Number);ed.rappel_jours=j.includes(d)?j.filter(x=>x!==d):j.concat(d);render()},
 async supSave(b){
  const ed=S.draft.supEdit;if(!ed)return;
  const extra={cat:ed.cat||"frais",rappel_heure:/^\d{2}:\d{2}$/.test(ed.rappel_heure||"")?ed.rappel_heure:"",rappel_jours:(ed.rappel_jours||[]).map(Number)};
  const key={id:ed.id,nom:String(ed.nom||"").trim(),email:String(ed.email||"").trim()};
  await _supSave(b);
  if(S.draft.supEdit)return;
  const f=key.id?S.fourn.find(x=>x.id===key.id):S.fourn.find(x=>x.nom===key.nom&&x.email===key.email);
  if(!f)return;
  try{const {error}=await S.sb.from("fournisseurs").update(extra).eq("id",f.id);if(error)throw error;Object.assign(f,extra);render()}catch(e){toast(errMsg(e))}
 }
});

// ---------- réglages : heures des rappels ----------
const _reglages=VIEWS.reglages;
VIEWS.reglages=()=>{
 const h=_reglages();if(!S.isAdmin||!S.cfgDraft)return h;
 const r=S.cfgDraft.rappels=Object.assign(clone(DEF.rappels),S.cfgDraft.rappels||{});
 const sec=`<section class="card"><h3>Rappels (notifications)</h3>
  <label class="cbx"><input type="checkbox" id="rp-act" data-cfg="rappels.actif" ${r.actif?"checked":""}>Envoyer les rappels</label>
  <div class="grid2">${[["temp_matin","Températures du matin pas faites à"],["temp_soir","Températures du soir pas faites à"],["nettoyage","Nettoyage du jour pas validé à"],["dlc","Produits à DLC du jour ou dépassée, à"]].map(([k,l])=>`<label class="f">${esc(l)}<input id="rp-${k}" type="time" data-cfg="rappels.${k}" value="${esc(r[k]||"")}"></label>`).join("")}</div>
  <label class="cbx"><input type="checkbox" id="rp-cmd" data-cfg="rappels.commandes" ${r.commandes!==false?"checked":""}>Rappel 1 h avant l'heure limite de commande (réglée dans chaque fournisseur)</label>
  <p class="sub mt0">Un rappel n'est envoyé que si la tâche n'est pas faite, une seule fois par jour, sur les appareils où les notifications sont activées (Plus → Notifications).</p></section>`;
 return h.replace('<button class="btn primary block" data-act="saveCfg"',sec+'<button class="btn primary block" data-act="saveCfg"');
};

// ---------- notifications sur l'appareil ----------
const PUSH={supported:()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window,ios:/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),standalone:()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true};
async function rfn(action,body={}){const {data,error}=await S.sb.functions.invoke("reminders",{body:{action,...body}});if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(e){}throw new Error(m)}return data}
function urlB64ToU8(s){const p="=".repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))}
async function pushState(){if(!PUSH.supported())return"unsupported";const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();return sub?"on":(Notification.permission==="denied"?"denied":"off")}
let pushChecked=false;
async function pushRefresh(){if(pushChecked)return;pushChecked=true;try{S.pushState=await Promise.race([pushState(),new Promise(r=>setTimeout(()=>r("off"),4000))])}catch(e){S.pushState="unsupported"}queueRender()}
const _plus4=VIEWS.plus;
VIEWS.plus=()=>{
 pushRefresh();const st=S.pushState;let inner;
 if(st==="unsupported")inner=PUSH.ios&&!PUSH.standalone()?`<p class="sub mt0">Sur iPhone ou iPad : ajoute d'abord l'appli à l'écran d'accueil (bouton Partager → « Sur l'écran d'accueil »), puis ouvre-la depuis l'icône et reviens ici.</p>`:`<p class="sub mt0">Ce navigateur ne gère pas les notifications.</p>`;
 else if(st==="denied")inner=`<p class="sub mt0">Les notifications sont bloquées pour cette appli. Autorise-les dans les réglages du téléphone, puis reviens ici.</p>`;
 else if(st==="on")inner=`<div class="btns"><button class="btn small" data-act="pushTest">Envoyer un test</button><button class="btn small" data-act="pushOff">Désactiver</button></div>`;
 else if(st==="off")inner=`<button class="btn primary" data-act="pushOn">Activer les notifications</button>`;
 else inner=`<p class="sub mt0">Vérification…</p>`;
 return _plus4()+`<section class="card"><div class="head"><h3>Notifications sur cet appareil</h3><span class="pill ${st==="on"?"ok":"neutral"}">${st==="on"?"Activées":"Désactivées"}</span></div>
 <p class="sub mt0">Rappels : températures et nettoyage pas faits, DLC du jour, heure limite de commande.</p>${inner}</section>`;
};
Object.assign(ACTS,{
 async pushOn(b){
  b.disabled=true;
  try{const perm=await Notification.requestPermission();
   if(perm!=="granted"){S.pushState=perm==="denied"?"denied":"off";toast("Notifications refusées");render();return}
   const {publicKey}=await rfn("vapid");const reg=await navigator.serviceWorker.ready;
   let sub=await reg.pushManager.getSubscription();
   if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToU8(publicKey)});
   await rfn("subscribe",{sub:sub.toJSON(),ua:navigator.userAgent.slice(0,200)});
   S.pushState="on";toast("Notifications activées sur cet appareil");render()}
  catch(e){toast("Activation impossible : "+(e.message||e));b.disabled=false}
 },
 async pushTest(b){
  b.disabled=true;
  try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();
   if(!sub){S.pushState="off";render();return}
   const r=await rfn("test",{endpoint:sub.endpoint});
   toast(r&&r.sent?"Notification de test envoyée":"Appareil inconnu : désactive puis réactive les notifications")}
  catch(e){toast(e.message||"Échec du test")}finally{b.disabled=false}
 },
 async pushOff(b){
  b.disabled=true;
  try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();
   if(sub){await rfn("unsubscribe",{endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe()}
   S.pushState="off";toast("Notifications désactivées");render()}
  catch(e){toast(e.message||"Échec");b.disabled=false}
 }
});

// ---------- barre du bas : onglet Commandes + accueil : livraisons et commandes du jour ----------
(function(){const st=document.createElement("style");st.textContent='.tabs-in{grid-template-columns:repeat(6,1fr)!important}.tab{font-size:10.5px!important}.tab span{white-space:nowrap}';document.head.appendChild(st)})();
TABS.splice(TABS.indexOf("plus"),0,"commandes");
function todayDeliveries(){return expectedOrders().filter(c=>!c.livraison||c.livraison<=S.today)}
function ordersToPlace(){const wd=kdate(S.today).getDay();return S.fourn.filter(f=>f.actif&&(f.rappel_jours||[]).map(Number).includes(wd)&&!S.cmds.some(c=>c.fournisseur_id===f.id&&c.date===S.today))}
const _todo=todoCount;
todoCount=function(){if(!S.ready)return 0;return _todo()+todayDeliveries().length+ordersToPlace().length};
const _accueil=VIEWS.accueil;
VIEWS.accueil=()=>{
 const h=_accueil();if(!S.ready)return h;
 const del=todayDeliveries(),ord=ordersToPlace();
 if(!del.length&&!ord.length)return h;
 const rows=[...del.map(c=>{const late=c.livraison&&c.livraison<S.today;return`<a class="row" href="#reception" data-act="recStart" data-id="${esc(c.id)}"><span class="stripe ${late?"bad":"warn"}"></span><div class="grow"><div class="t">Livraison ${esc(c.fournisseur_nom)}</div><div class="s">${(c.lignes||[]).length} ligne${(c.lignes||[]).length>1?"s":""} · ${c.livraison?(late?`prévue ${esc(frDate(c.livraison))}`:"prévue aujourd'hui"):`commandée ${esc(frDate(c.date))}`}</div></div><span class="pill ${late?"bad":"warn"}">À réceptionner</span><span class="chev">${ico("chev",18)}</span></a>`}),
  ...ord.map(f=>`<a class="row" href="#commandes" data-act="cmdGo" data-id="${esc(f.id)}"><span class="stripe warn"></span><div class="grow"><div class="t">Commande ${esc(f.nom)}</div><div class="s">${f.rappel_heure?`Heure limite ${esc(f.rappel_heure.replace(":"," h "))}`:"Jour de commande"}</div></div><span class="pill warn">À passer</span><span class="chev">${ico("chev",18)}</span></a>`)].join("");
 const sec=`<section class="card flat"><div class="row"><div class="grow"><h3>Commandes et livraisons</h3></div></div>${rows}</section>`;
 const i=h.lastIndexOf('<p class="sub mt0">');
 return i>0?h.slice(0,i)+sec+"\n "+h.slice(i):h+sec;
};
ACTS.cmdGo=function(b){S.cmdSup=b.dataset.id;S.cmdAdmin=false;clearDraft("o.");if(location.hash!=="#commandes")location.hash="commandes";else{render();window.scrollTo(0,0)}};
