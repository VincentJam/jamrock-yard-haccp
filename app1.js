"use strict";
// Jamrock Yard HACCP : constantes, état et écrans
const SB_URL="https://yvfplgqgvxegrmgbtgmx.supabase.co";
const SB_KEY="sb_publishable_L1uAitQhTHRCBpKG_u0FQw_wccGHEMe";
const DOMAIN="equipe.jamrock-yard.app";

const ALLERGENES=["Gluten","Crustacés","Œufs","Poissons","Arachides","Soja","Lait","Fruits à coque","Céleri","Moutarde","Sésame","Sulfites","Lupin","Mollusques"];
const FREQ={jour:"Quotidien",semaine:"Hebdomadaire","14j":"Tous les 14 jours",mois:"Mensuel"};
const HUILE={reutiliser:"Réutiliser",filtrage:"Filtrage",changement:"Changement d'huile"};
const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
const PROD_TYPES={ouvert:"Produit ouvert",prepare:"Préparation maison",decongele:"Décongelé"};
const RECEP_CAT={frais:"Frais (0 à +4 °C)",surgele:"Surgelé (≤ −18 °C)",sec:"Sec / épicerie"};
const DOC_CATS=[
 {id:"pms",nom:"Plan de Maîtrise Sanitaire (PMS)",req:true},
 {id:"formation",nom:"Attestation formation hygiène (14 h)",req:true},
 {id:"ddpp",nom:"Déclaration d'activité DDPP (Cerfa 13984)",req:true},
 {id:"nuisibles",nom:"Lutte contre les nuisibles (contrat + rapports)",req:true},
 {id:"huiles",nom:"Collecte des huiles usagées (bordereaux)",req:false},
 {id:"entretien",nom:"Entretien équipements (froid, hotte)",req:false},
 {id:"fournisseurs",nom:"Fournisseurs et fiches techniques",req:false},
 {id:"controles",nom:"Inspections et analyses",req:false},
 {id:"admin",nom:"Licence et administratif",req:false},
 {id:"autre",nom:"Autre",req:false}];
const NC_ACTIONS=["Porte refermée, nouveau contrôle dans 1 h","Produits transférés dans un autre équipement","Produits jetés","Réglage du thermostat","Technicien appelé","Autre (voir commentaire)"];
const DEF={
 nom:"Jamrock Yard",releves:["matin","soir"],
 equipements:[{id:"e1",nom:"Frigo bas 4 portes",min:0,max:6},{id:"e2",nom:"Frigo armoire du fond",min:0,max:4},{id:"e3",nom:"Foster",min:0,max:6},{id:"e4",nom:"Frigo légumes",min:0,max:4},{id:"e5",nom:"Équipement personnalisé 3",min:6,max:12},{id:"e6",nom:"Congélateur 1",min:-25,max:-18},{id:"e7",nom:"Congélateur 2",min:-25,max:-18}],
 nettoyage:[{id:"n1",nom:"Plan de travail",freq:"jour"},{id:"n2",nom:"Sol",freq:"jour"},{id:"n3",nom:"Plonge",freq:"jour"},{id:"n4",nom:"Four",freq:"jour"},{id:"n5",nom:"Évacuation eau",freq:"jour"},{id:"n6",nom:"Intérieur des frigos et joints",freq:"semaine"},{id:"n7",nom:"Filtres de hotte",freq:"semaine"},{id:"n8",nom:"Congélateurs (bacs et joints)",freq:"14j"},{id:"n9",nom:"Murs, plafonds et luminaires",freq:"mois"},{id:"n10",nom:"Réserve sèche et étagères",freq:"mois"}],
 friteuse:{active:true,planning:{"1":"changement","6":"filtrage"},seuil:25},
 dlc:{prepare:3,ouvert:3,decongele:1}
};
const IC={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 temp:'<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
 clean:'<path d="M4 20h16"/><path d="M7 20l1.5-9h7L17 20"/><path d="M10 11V4h4v7"/>',
 truck:'<path d="M2 6h11v10H2z"/><path d="M13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
 oil:'<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/>',
 snow:'<path d="M12 2v20M4.9 6l14.2 12M4.9 18L19.1 6"/>',
 alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l7-7"/>',
 folder:'<path d="M3 6h6l2 2h10v11H3z"/>',
 book:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h8M8 12h6"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.5.6 4 2.8 4 6"/>',
 out:'<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
 chev:'<path d="M9 6l6 6-6 6"/>',
 check:'<path d="M5 12l5 5 9-10"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 cam:'<path d="M4 7h4l2-3h4l2 3h4v12H4z"/><circle cx="12" cy="13" r="3.5"/>'
};
const ico=(n,sz)=>`<svg viewBox="0 0 24 24" ${sz?`width="${sz}" height="${sz}"`:""} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const MODS=[
 {id:"accueil",t:"Aujourd'hui",i:"home",d:"Ce qui reste à faire"},
 {id:"temperatures",t:"Températures",i:"temp",d:"Relevés des enceintes froides"},
 {id:"nettoyage",t:"Nettoyage",i:"clean",d:"Plan de nettoyage et désinfection"},
 {id:"reception",t:"Réception",i:"truck",d:"Contrôle des livraisons"},
 {id:"tracabilite",t:"Traçabilité & DLC",i:"tag",d:"Produits ouverts, préparés, décongelés"},
 {id:"huile",t:"Huile de friture",i:"oil",d:"Contrôle et changement"},
 {id:"refroidissement",t:"Refroidissement",i:"snow",d:"+63 °C à +10 °C en moins de 2 h"},
 {id:"nc",t:"Non-conformités",i:"alert",d:"Écarts et actions correctives"},
 {id:"allergenes",t:"Allergènes",i:"leaf",d:"Les 14 allergènes par plat"},
 {id:"documents",t:"Documents",i:"folder",d:"Dossier pour un contrôle"},
 {id:"registres",t:"Registres & export",i:"book",d:"Historique, Excel et PDF"},
 {id:"reglages",t:"Réglages",i:"gear",d:"Équipements, tâches, planning",admin:true},
 {id:"equipe",t:"Équipe",i:"users",d:"Comptes et codes PIN",admin:true}];
const TABS=["accueil","temperatures","nettoyage","reception","plus"];

// utilitaires
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const dkey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const kdate=k=>{const[y,m,d]=String(k).slice(0,10).split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=kdate(k);d.setDate(d.getDate()+n);return dkey(d)};
const diffDays=(a,b)=>Math.round((kdate(a)-kdate(b))/864e5);
const frDate=(k,long)=>kdate(k).toLocaleDateString("fr-FR",long?{weekday:"long",day:"numeric",month:"long"}:{weekday:"short",day:"numeric",month:"short"});
const frDay=k=>k?kdate(k).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"}):"";
const hm=ts=>{if(!ts)return"";const d=new Date(ts);return`${pad(d.getHours())}:${pad(d.getMinutes())}`};
const fmtT=v=>v==null||v===""?"":String(v).replace(".",",").replace("-","−")+" °C";
const parseNum=s=>{if(s==null)return NaN;const t=String(s).trim().replace(",",".").replace("−","-");return t===""?NaN:Number(t)};
const clone=o=>JSON.parse(JSON.stringify(o));
const uuid=()=>{if(crypto.randomUUID)return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,"0")).join("");return`${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`};
const nowIso=()=>new Date().toISOString();
const tsOf=r=>r?(r.saisi_at||r.at):null;
const byTs=(a,b)=>String(tsOf(a)||"").localeCompare(String(tsOf(b)||""));
const cleanUser=u=>String(u||"").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9._-]/g,"");
const num=v=>v==null?null:Number(v);

// état
const S={
 today:dkey(),route:"accueil",cfg:clone(DEF),cfgSaved:false,
 sb:null,session:null,me:null,isAdmin:false,needsSetup:false,ready:false,offline:!navigator.onLine,loadErr:false,
 temps:{},nett:{},huile:{},recep:[],produits:[],refroid:[],nc:[],docs:[],plats:[],profiles:[],names:{},urls:{},outbox:[],
 draft:{},cfgDraft:null,reg:null,busy:false
};
const D=(k,def)=>k in S.draft?S.draft[k]:def;
const who=id=>esc(S.names[id]||(S.me&&id===S.me.id?S.me.display_name:"un membre de l'équipe"));

function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>t.hidden=true,3400)}
function cfg(){return S.cfg}
function tempsDoc(k=S.today){return S.temps[k]||null}
function nettDone(k=S.today){const o={},d=S.nett[k]||{};for(const id in d)if(d[id].fait)o[id]=d[id];return o}
function isNeg(e){return Number(e.max)<=0}
function outOf(e,v){return Number(v)<Number(e.min)||Number(v)>Number(e.max)}
function planHuile(k=S.today){const wd=String(kdate(k).getDay());return (cfg().friteuse.planning||{})[wd]||"reutiliser"}
function lastDone(taskId){let best=null;for(const k in S.nett){const t=S.nett[k][taskId];if(t&&t.fait&&(!best||k>best))best=k}return best}
function periodStart(freq,k=S.today){
 if(freq==="jour")return k;
 if(freq==="semaine"){const wd=(kdate(k).getDay()+6)%7;return addDays(k,-wd)}
 if(freq==="14j")return addDays(k,-13);
 if(freq==="mois")return k.slice(0,8)+"01";
 return k}
function taskStatus(t){const ld=lastDone(t.id);return{done:!!ld&&ld>=periodStart(t.freq),last:ld}}
function tempCount(td,s){const c=cfg(),r=(td||{})[s]||{};const n=c.equipements.filter(e=>r[e.id]).length;const out=c.equipements.filter(e=>r[e.id]&&outOf(e,r[e.id].valeur)).length;return{s,n,tot:c.equipements.length,out}}
function status(){
 const c=cfg(),k=S.today,td=tempsDoc();
 const temps=c.releves.map(s=>tempCount(td,s));
 const daily=c.nettoyage.filter(t=>t.freq==="jour"),dd=nettDone();
 const nDaily=daily.filter(t=>dd[t.id]).length;
 const periodic=c.nettoyage.filter(t=>t.freq!=="jour").map(t=>({...t,...taskStatus(t)}));
 const huile=S.huile[k]||null;
 const prodExp=S.produits.filter(p=>p.statut==="actif"&&p.dlc<k);
 const prodToday=S.produits.filter(p=>p.statut==="actif"&&p.dlc===k);
 const refr=S.refroid.filter(r=>r.statut==="encours");
 const ncOpen=S.nc.filter(n=>!n.closed);
 const docsExp=S.docs.filter(d=>d.expire&&diffDays(d.expire,k)<=30);
 const docsMissing=DOC_CATS.filter(cat=>cat.req&&!S.docs.some(d=>d.cat===cat.id));
 return{temps,daily,nDaily,periodic,huile,prodExp,prodToday,refr,ncOpen,docsExp,docsMissing}
}
function todoCount(){if(!S.ready)return 0;const s=status();let n=0;s.temps.forEach(t=>{if(t.n<t.tot)n++});if(s.nDaily<s.daily.length)n++;if(cfg().friteuse.active&&!s.huile)n++;if(s.prodExp.length)n++;return n}

// rendu
function renderTabs(){
 const n=todoCount();
 $("#tabs").innerHTML=TABS.map(id=>{const m=MODS.find(x=>x.id===id)||{id:"plus",t:"Plus",i:"more"};
  const cur=S.route===id||(id==="plus"&&!TABS.includes(S.route));
  return`<a class="tab" href="#${id}" ${cur?'aria-current="page"':""}>${ico(m.i)}<span>${id==="temperatures"?"Temp.":m.t}</span>${id==="accueil"&&n?`<span class="dot">${n}</span>`:""}</a>`}).join("");
}
function render(){
 const v=$("#view");
 if(!S.me){$("#top").hidden=true;$("#nav").hidden=true;v.innerHTML=VIEWS.auth();return}
 $("#top").hidden=false;$("#nav").hidden=false;
 $("#todayLbl").textContent=frDate(S.today,true);
 $("#estab").textContent=cfg().nom||"Jamrock Yard";
 $("#userchip").textContent=S.me.display_name;
 const sb=$("#syncBadge");const q=S.outbox.length;
 sb.hidden=!q&&!S.offline;sb.textContent=S.offline?(q?`Hors ligne · ${q} en attente`:"Hors ligne"):`${q} à envoyer`;
 renderTabs();
 const act=document.activeElement;
 let html="";
 if(S.offline)html+=`<div class="banner">Pas de connexion. Les relevés restent sur le téléphone et partent dès que le réseau revient.</div>`;
 else if(S.loadErr)html+=`<div class="banner bad">Les registres n'ont pas pu être chargés. Tire vers le bas ou recharge la page.</div>`;
 html+=(VIEWS[S.route]||VIEWS.accueil)();
 const sy=window.scrollY;
 v.innerHTML=html;
 if(act&&act.id){const n=document.getElementById(act.id);if(n&&n!==act){n.focus({preventScroll:true});try{if(n.setSelectionRange&&n.type==="text")n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}
 window.scrollTo(0,sy);
 afterRender();
}
let renderQueued=false;
function queueRender(){if(renderQueued)return;renderQueued=true;requestAnimationFrame(()=>{renderQueued=false;render()})}
async function afterRender(){
 document.querySelectorAll(".temp-row[data-eq]").forEach(updTempRow);
 const imgs=[...document.querySelectorAll("img[data-path]")];if(!imgs.length||!S.sb)return;
 const need=[...new Set(imgs.map(i=>i.dataset.path).filter(p=>!S.urls[p]))];
 if(need.length){try{const {data}=await S.sb.storage.from("receptions").createSignedUrls(need,3600);(data||[]).forEach(x=>{if(x.signedUrl)S.urls[x.path]=x.signedUrl})}catch(e){}}
 imgs.forEach(i=>{const u=S.urls[i.dataset.path];if(u){i.src=u;const a=i.closest("a");if(a)a.href=u}});
}

// écrans
const VIEWS={};
const loading=()=>`<div class="card"><p class="empty mt0">Chargement des registres…</p></div>`;
const RO=()=>S.busy?"disabled":"";

VIEWS.auth=()=>{
 const setup=S.needsSetup;
 return`<div class="auth">
 <div style="display:flex;align-items:center;gap:12px"><div class="mark" aria-hidden="true">JY</div><div><h1>Jamrock Yard</h1><div class="sub">Registre HACCP</div></div></div>
 <section class="card">
  <h2>${setup?"Créer le compte gérant":"Connexion"}</h2>
  ${setup?`<p class="sub mt0">Première ouverture : crée ton compte de gérant. Tu ajouteras ensuite l'équipe dans « Équipe ».</p><label class="f">Ton nom<input id="a-name" type="text" autocomplete="name" placeholder="ex. Vincent"></label>`:""}
  <label class="f">Identifiant<input id="a-user" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ex. vincent"></label>
  <label class="f">Code PIN (6 chiffres)<input id="a-pin" class="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="${setup?"new-password":"current-password"}"></label>
  ${setup?`<label class="f">Confirme le code PIN<input id="a-pin2" class="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>`:""}
  <button class="btn primary block" id="authBtn" data-act="${setup?"doSetup":"doLogin"}">${setup?"Créer et se connecter":"Se connecter"}</button>
  <div class="banner bad" id="authErr" hidden></div>
 </section>
 ${setup?"":`<p class="sub mt0">Pas encore de compte ou code oublié : demande au gérant.</p>`}
 </div>`};

VIEWS.accueil=()=>{
 if(!S.ready)return`<div class="card"><h2>Aujourd'hui</h2><p class="empty mt0">Chargement des registres du jour…</p></div>`;
 const s=status(),c=cfg(),k=S.today;
 const items=[];
 s.temps.forEach(t=>{const st=t.out?"bad":t.n===t.tot?"ok":t.n?"warn":"bad";
  items.push({st,href:"temperatures",t:`Températures du ${t.s}`,s:t.n===t.tot?(t.out?`${t.out} hors norme`:"Tous les équipements relevés"):`${t.n} sur ${t.tot} équipements relevés`,p:t.n===t.tot&&!t.out?"Fait":t.out?"Hors norme":"À faire"})});
 items.push({st:s.nDaily===s.daily.length?"ok":s.nDaily?"warn":"bad",href:"nettoyage",t:"Nettoyage quotidien",s:`${s.nDaily} sur ${s.daily.length} tâches validées`,p:s.nDaily===s.daily.length?"Fait":"À faire"});
 const due=s.periodic.filter(p=>!p.done);
 if(s.periodic.length)items.push({st:due.length?"warn":"ok",href:"nettoyage",t:"Nettoyages périodiques",s:due.length?due.map(d=>d.nom).join(", "):"Tous à jour",p:due.length?`${due.length} en attente`:"À jour"});
 if(c.friteuse.active){const plan=planHuile();items.push({st:s.huile?"ok":"bad",href:"huile",t:"Huile de friture",s:s.huile?`${HUILE[s.huile.action]||s.huile.action}${s.huile.polaires!=null?` · ${String(s.huile.polaires).replace(".",",")} % polaires`:""}`:`Prévu aujourd'hui : ${HUILE[plan]}`,p:s.huile?"Fait":"À faire"})}
 if(s.prodExp.length||s.prodToday.length)items.push({st:s.prodExp.length?"bad":"warn",href:"tracabilite",t:"Produits à DLC",s:[s.prodExp.length?`${s.prodExp.length} DLC dépassée${s.prodExp.length>1?"s":""}`:"",s.prodToday.length?`${s.prodToday.length} à consommer aujourd'hui`:""].filter(Boolean).join(" · "),p:s.prodExp.length?"À jeter":"Aujourd'hui"});
 if(s.refr.length)items.push({st:"warn",href:"refroidissement",t:"Refroidissement en cours",s:s.refr.map(r=>r.produit).join(", "),p:"En cours"});
 if(s.ncOpen.length)items.push({st:"bad",href:"nc",t:"Non-conformités ouvertes",s:`${s.ncOpen.length} à clôturer`,p:"À traiter"});
 if(s.docsMissing.length||s.docsExp.length)items.push({st:"warn",href:"documents",t:"Documents",s:[s.docsMissing.length?`${s.docsMissing.length} obligatoire${s.docsMissing.length>1?"s":""} manquant${s.docsMissing.length>1?"s":""}`:"",s.docsExp.length?`${s.docsExp.length} expire bientôt`:""].filter(Boolean).join(" · "),p:"À compléter"});
 const todo=items.filter(i=>i.st!=="ok").length;
 return`<section class="card">
  <div class="head"><div><div class="eyebrow">${esc(frDate(k,true))}</div><h2>${todo?"Ce qu'il reste à faire":"Tout est rempli aujourd'hui"}</h2></div>
  <div class="score"><b class="num">${items.length-todo}/${items.length}</b><span class="sub">contrôles faits</span></div></div>
 </section>
 <section class="card flat">${items.map(i=>`<a class="row" href="#${i.href}"><span class="stripe ${i.st}"></span><div class="grow"><div class="t">${esc(i.t)}</div><div class="s">${esc(i.s)}</div></div><span class="pill ${i.st}">${esc(i.p)}</span><span class="chev">${ico("chev",18)}</span></a>`).join("")}</section>
 <p class="sub mt0">Chaque enregistrement garde le nom de la personne et l'heure.</p>`;
};

VIEWS.plus=()=>`<h2>Tous les modules</h2><div class="modgrid">${MODS.filter(m=>m.id!=="accueil"&&(!m.admin||S.isAdmin)).map(m=>`<a class="mod" href="#${m.id}">${ico(m.i)}<b>${esc(m.t)}</b><span>${esc(m.d)}</span></a>`).join("")}</div>
 <section class="card"><div class="head"><div><h3>${esc(S.me.display_name)}</h3><div class="sub">${esc(S.me.username)} · ${S.isAdmin?"Gérant":"Équipe"}</div></div><button class="btn small" data-act="logout">${ico("out",18)} Se déconnecter</button></div>
 ${S.outbox.length?`<div class="banner">${S.outbox.length} enregistrement${S.outbox.length>1?"s":""} en attente d'envoi. <button class="linkbtn" data-act="flush">Réessayer maintenant</button></div>`:`<p class="sub mt0">Tout est synchronisé.</p>`}
 <p class="sub mt0">Astuce : ajoute l'appli à l'écran d'accueil du téléphone (menu Partager → « Sur l'écran d'accueil »).</p></section>`;

VIEWS.temperatures=()=>{
 if(!S.ready)return loading();
 const c=cfg(),td=tempsDoc()||{};
 const svc=D("tsvc",c.releves.find(s=>{const r=td[s]||{};return c.equipements.some(e=>!r[e.id])})||c.releves[c.releves.length-1]);
 const rec=td[svc]||{};
 const rows=c.equipements.map(e=>{const ex=rec[e.id];const key=`t.${svc}.${e.id}`;const val=D(key,ex?String(Math.abs(num(ex.valeur))).replace(".",","):"");
  const act=D(`ta.${svc}.${e.id}`,ex&&ex.action||"");
  return`<div class="temp-row" data-eq="${esc(e.id)}" data-svc="${esc(svc)}">
   <div><div class="t" style="font-weight:600">${esc(e.nom)}</div><div class="rng">${esc(fmtT(e.min))} à ${esc(fmtT(e.max))}</div></div>
   <div class="tin">${isNeg(e)?'<span class="neg">−</span>':""}<input id="in-${esc(key)}" type="text" inputmode="decimal" autocomplete="off" data-draft="${esc(key)}" value="${esc(val)}" aria-label="${esc(e.nom)} en °C" ${isNeg(e)?'style="padding-left:26px"':""}><span class="u">°C</span></div>
   <div class="act" hidden><select id="sel-${esc(key)}" data-draft="ta.${esc(svc)}.${esc(e.id)}" aria-label="Action corrective"><option value="">Action corrective obligatoire…</option>${NC_ACTIONS.map(a=>`<option ${a===act?"selected":""}>${esc(a)}</option>`).join("")}</select></div>
   ${ex?`<div class="who">Relevé à ${hm(tsOf(ex))} par ${who(ex.by)}${ex._pending?" · en attente d'envoi":""}</div>`:""}
  </div>`}).join("");
 const hist=[];for(let i=1;i<=6;i++){const k=addDays(S.today,-i);hist.push({k,d:S.temps[k]})}
 return`<div class="head"><h2>Températures</h2><span class="sub">Thermomètre manuel</span></div>
 <div class="seg" role="group" aria-label="Relevé">${c.releves.map(s=>{const t=tempCount(td,s);return`<button data-act="tsvc" data-v="${esc(s)}" aria-pressed="${s===svc}">${esc(s[0].toUpperCase()+s.slice(1))} · ${t.n}/${t.tot}</button>`}).join("")}</div>
 <section class="card flat">${rows}</section>
 <button class="btn primary block" data-act="saveTemps" data-v="${esc(svc)}" ${RO()}>Enregistrer le relevé du ${esc(svc)}</button>
 <p class="sub mt0">Positif : tape la valeur lue. Congélateurs : le signe moins est déjà mis, tape seulement le chiffre. Hors norme : choisis l'action corrective, une non-conformité est créée.</p>
 <section class="card"><h3>6 derniers jours</h3><div class="tablewrap"><table><thead><tr><th>Jour</th>${c.releves.map(s=>`<th class="c">${esc(s)}</th>`).join("")}</tr></thead><tbody>${hist.map(h=>`<tr><td>${esc(frDate(h.k))}</td>${c.releves.map(s=>{const t=tempCount(h.d,s);return`<td class="c"><span class="pill ${t.out?"bad":t.n===t.tot?"ok":t.n?"warn":"bad"}">${t.n}/${t.tot}${t.out?` · ${t.out} HN`:""}</span></td>`}).join("")}</tr>`).join("")}</tbody></table></div></section>`;
};
function updTempRow(row){
 const e=cfg().equipements.find(x=>x.id===row.dataset.eq);if(!e)return;
 const v=parseT(row.querySelector("input").value,e);
 row.classList.toggle("out",!isNaN(v)&&outOf(e,v));row.classList.toggle("in",!isNaN(v)&&!outOf(e,v));
 row.querySelector(".act").hidden=!(!isNaN(v)&&outOf(e,v));
}
function parseT(raw,e){let v=parseNum(raw);if(isNaN(v))return NaN;if(isNeg(e))v=-Math.abs(v);return Math.round(v*10)/10}

VIEWS.nettoyage=()=>{
 if(!S.ready)return loading();
 const c=cfg(),dd=nettDone();
 const groups=["jour","semaine","14j","mois"].map(f=>({f,tasks:c.nettoyage.filter(t=>t.freq===f)})).filter(g=>g.tasks.length);
 return`<div class="head"><h2>Nettoyage</h2><span class="sub">Touche une tâche quand elle est faite</span></div>
 ${groups.map(g=>{const n=g.f==="jour"?g.tasks.filter(t=>dd[t.id]).length:g.tasks.filter(t=>taskStatus(t).done).length;
  return`<section class="card flat"><div class="row"><div class="grow"><h3>${esc(FREQ[g.f])}</h3><div class="s">${g.f==="jour"?"Chaque jour":g.f==="semaine"?"Une fois par semaine (lundi → dimanche)":g.f==="14j"?"Au moins une fois tous les 14 jours":"Une fois par mois"}</div></div><span class="pill ${n===g.tasks.length?"ok":n?"warn":"bad"}">${n}/${g.tasks.length}</span></div>
  ${g.tasks.map(t=>{const today=dd[t.id];const st=taskStatus(t);const on=g.f==="jour"?!!today:st.done;
   const sub=today?`Fait à ${hm(tsOf(today))} par ${who(today.by)}`:st.last?`Dernière fois : ${esc(frDate(st.last))}`:"Jamais fait";
   return`<button class="check" role="checkbox" aria-checked="${on}" data-act="clean" data-v="${esc(t.id)}" ${(!on||today)&&!S.busy?"":"disabled"}><span class="box">${on?ico("check",18):""}</span><span class="grow"><span class="t" style="font-weight:600;display:block">${esc(t.nom)}</span><span class="s" style="color:var(--muted);font-size:13px">${sub}</span></span></button>`}).join("")}</section>`}).join("")}
 <p class="sub mt0">Une tâche validée par erreur aujourd'hui peut être décochée. La liste se modifie dans Réglages.</p>`;
};

VIEWS.huile=()=>{
 if(!S.ready)return loading();
 const c=cfg(),k=S.today,h=S.huile[k],plan=planHuile();
 if(!c.friteuse.active)return`<h2>Huile de friture</h2><div class="card"><p class="mt0">Le suivi de la friteuse est désactivé. Le gérant peut l'activer dans Réglages.</p></div>`;
 const act=D("h.action",h?h.action:plan);
 const pol=D("h.pol",h&&h.polaires!=null?String(h.polaires).replace(".",","):"");
 const polN=parseNum(pol);
 const hist=Object.keys(S.huile).filter(x=>x<k).sort().reverse().slice(0,10);
 return`<div class="head"><h2>Huile de friture</h2><span class="sub">Seuil : ${esc(c.friteuse.seuil)} % de composés polaires</span></div>
 <section class="card">
  <div class="head"><h3>Contrôle du jour</h3>${h?`<span class="pill ok">Fait à ${hm(tsOf(h))}</span>`:`<span class="pill bad">À faire</span>`}</div>
  <p class="mt0 sub">Prévu ${esc(JOURS[kdate(k).getDay()])} : <b style="color:var(--fg)">${esc(HUILE[plan])}</b></p>
  <div class="seg" role="group" aria-label="Action réalisée">${Object.keys(HUILE).map(a=>`<button data-act="draftSet" data-k="h.action" data-v="${a}" aria-pressed="${a===act}">${esc(HUILE[a])}</button>`).join("")}</div>
  <label class="f">Composés polaires (bandelette ou testeur) <span class="h">Facultatif sans testeur. Au-delà de ${esc(c.friteuse.seuil)} %, l'huile doit être changée.</span>
   <input id="h-pol" type="text" inputmode="decimal" data-draft="h.pol" value="${esc(pol)}" placeholder="ex. 18"></label>
  ${!isNaN(polN)&&polN>=c.friteuse.seuil&&act!=="changement"?`<div class="banner bad">${esc(String(polN).replace(".",","))} % : huile à changer. Choisis « Changement d'huile ».</div>`:""}
  <label class="f">Commentaire<textarea id="h-com" data-draft="h.com" placeholder="Couleur, odeur, fumée…">${esc(D("h.com",h&&h.commentaire||""))}</textarea></label>
  <button class="btn primary block" data-act="saveHuile" ${RO()}>${h?"Mettre à jour le contrôle":"Enregistrer le contrôle"}</button>
  ${h?`<p class="sub mt0">Enregistré par ${who(h.by)} à ${hm(tsOf(h))}.</p>`:""}
 </section>
 <section class="card flat"><div class="row"><h3>Historique</h3></div>${hist.length?hist.map(x=>{const r=S.huile[x];return`<div class="row"><div class="grow"><div class="t">${esc(frDate(x))} · ${esc(HUILE[r.action]||r.action)}</div><div class="s">${r.polaires!=null?esc(String(r.polaires).replace(".",","))+" % polaires · ":""}${who(r.by)}</div></div></div>`}).join(""):`<div class="row"><span class="empty">Pas encore d'historique.</span></div>`}</section>`;
};

VIEWS.reception=()=>{
 if(!S.ready)return loading();
 const cat=D("r.cat","frais");
 const t=parseNum(D("r.temp",""));
 const tOut=!isNaN(t)&&((cat==="frais"&&t>4)||(cat==="surgele"&&t>-18));
 const ch=n=>D("r."+n,true);
 const conf=!tOut&&ch("emb")&&ch("dlc")&&ch("eti");
 const fourn=[...new Set(S.recep.map(r=>r.fournisseur).filter(Boolean))].slice(0,30);
 const photos=S.draft.rPhotos||[];
 return`<div class="head"><h2>Réception</h2><span class="sub">À chaque livraison</span></div>
 <section class="card">
  <div class="grid2"><label class="f">Fournisseur<input id="r-f" type="text" list="fournList" data-draft="r.f" value="${esc(D("r.f",""))}" placeholder="ex. Metro"></label>
  <label class="f">Type<select id="r-cat" data-draft="r.cat" data-rerender="1">${Object.keys(RECEP_CAT).map(c=>`<option value="${c}" ${c===cat?"selected":""}>${esc(RECEP_CAT[c])}</option>`).join("")}</select></label></div>
  <datalist id="fournList">${fourn.map(f=>`<option value="${esc(f)}">`).join("")}</datalist>
  <label class="f">Produits livrés<input id="r-p" type="text" data-draft="r.p" value="${esc(D("r.p",""))}" placeholder="ex. steaks hachés, salades, pains"></label>
  ${cat!=="sec"?`<label class="f">Température à cœur ou entre deux colis<div class="tin"><input id="r-t" type="text" inputmode="decimal" data-draft="r.temp" data-rerender="1" value="${esc(D("r.temp",""))}" placeholder="${cat==="surgele"?"ex. -19":"ex. 3"}"><span class="u">°C</span></div></label>`:""}
  ${tOut?`<div class="banner bad">Température non conforme pour ${cat==="frais"?"du frais (max +4 °C)":"du surgelé (max −18 °C)"}.</div>`:""}
  <div class="ticks">
   <label class="cbx"><input type="checkbox" id="r-emb" data-draft="r.emb" data-rerender="1" ${ch("emb")?"checked":""}>Emballages intacts et propres</label>
   <label class="cbx"><input type="checkbox" id="r-dlc" data-draft="r.dlc" data-rerender="1" ${ch("dlc")?"checked":""}>DLC / DDM correctes</label>
   <label class="cbx"><input type="checkbox" id="r-eti" data-draft="r.eti" data-rerender="1" ${ch("eti")?"checked":""}>Étiquetage et estampille sanitaire présents</label>
  </div>
  ${conf?"":`<label class="f">Action (refus, avoir, produit isolé…)<input id="r-a" type="text" data-draft="r.a" value="${esc(D("r.a",""))}" placeholder="ex. carton refusé au livreur"></label>`}
  <div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13.5px;font-weight:600">Photo du bon de livraison ou des étiquettes</span>
   <div class="photo-grid">${photos.map((p,i)=>`<img src="${esc(p.url)}" alt="Photo ${i+1}">`).join("")}
   <label class="btn small" for="r-photo">${ico("cam",18)} Ajouter une photo</label><input id="r-photo" type="file" accept="image/png,image/jpeg,image/heic,image/webp" capture="environment" hidden data-upload="rPhotos"></div></div>
  <div class="head"><span class="pill ${conf?"ok":"bad"}">${conf?"Conforme":"Non conforme"}</span></div>
  <button class="btn primary block" data-act="saveRecep" ${RO()}>Enregistrer la réception</button>
 </section>
 <section class="card flat"><div class="row"><h3>Dernières réceptions</h3></div>${S.recep.length?S.recep.slice(0,25).map(r=>`<div class="row"><span class="stripe ${r.conforme?"ok":"bad"}"></span><div class="grow"><div class="t">${esc(r.fournisseur||"Fournisseur ?")} · ${esc(frDate(r.date))} ${hm(tsOf(r))}</div><div class="s">${esc(r.produits||"")}${r.temp!=null?` · ${esc(fmtT(r.temp))}`:""}${r.action?` · ${esc(r.action)}`:""} · ${who(r.by)}</div>${(r.photos||[]).length?`<div class="photo-grid" style="margin-top:6px">${r.photos.map(p=>`<a target="_blank" rel="noopener"><img data-path="${esc(p)}" alt="Photo réception" loading="lazy"></a>`).join("")}</div>`:""}</div></div>`).join(""):`<div class="row"><span class="empty">Aucune réception enregistrée.</span></div>`}</section>`;
};

VIEWS.tracabilite=()=>{
 if(!S.ready)return loading();
 const c=cfg(),k=S.today;
 const type=D("p.type","prepare");
 const dlc=D("p.dlc",addDays(k,c.dlc[type]||3));
 const act=S.produits.filter(p=>p.statut==="actif").sort((a,b)=>a.dlc<b.dlc?-1:1);
 return`<div class="head"><h2>Traçabilité & DLC</h2><span class="sub">Étiquette écrite à la main</span></div>
 <section class="card">
  <h3>Nouveau produit</h3>
  <div class="seg" role="group" aria-label="Type">${Object.keys(PROD_TYPES).map(t=>`<button data-act="ptype" data-v="${t}" aria-pressed="${t===type}">${esc(PROD_TYPES[t])}</button>`).join("")}</div>
  <label class="f">Produit<input id="p-n" type="text" data-draft="p.n" value="${esc(D("p.n",""))}" placeholder="ex. Sauce jerk, nuggets maison"></label>
  <div class="grid2"><label class="f">DLC secondaire<input id="p-dlc" type="date" data-draft="p.dlc" data-rerender="1" value="${esc(dlc)}"></label>
  <label class="f">N° de lot / origine <span class="h">facultatif</span><input id="p-lot" type="text" data-draft="p.lot" value="${esc(D("p.lot",""))}"></label></div>
  <div class="seg">${[1,2,3,5].map(n=>`<button data-act="pdlc" data-v="${n}" aria-pressed="${dlc===addDays(k,n)}">J+${n}</button>`).join("")}</div>
  <div class="banner info">À écrire sur l'étiquette : <b>${esc(D("p.n","")||"Nom du produit")}</b> · fait le ${esc(frDay(k))} · DLC ${esc(frDay(dlc))} · tes initiales.</div>
  <button class="btn primary block" data-act="saveProd" ${RO()}>Enregistrer le produit</button>
 </section>
 <section class="card flat"><div class="row"><div class="grow"><h3>En stock</h3><div class="s">Classé par DLC</div></div><span class="pill neutral">${act.length}</span></div>
 ${act.length?act.map(p=>{const d=diffDays(p.dlc,k);const st=d<0?"bad":d===0?"warn":"ok";return`<div class="row"><span class="stripe ${st}"></span><div class="grow"><div class="t">${esc(p.nom)}</div><div class="s">${esc(PROD_TYPES[p.cat]||"")} · ${esc(frDate(p.date))} · DLC <b style="color:${d<0?"var(--bad)":d===0?"var(--warn)":"inherit"}">${esc(frDate(p.dlc))}</b>${d<0?" (dépassée)":d===0?" (aujourd'hui)":""}${p.lot?` · lot ${esc(p.lot)}`:""}</div></div>
  <div class="btns" style="flex:none"><button class="btn small" data-act="prodClose" data-id="${esc(p.id)}" data-v="consomme">Utilisé</button><button class="btn small danger" data-act="prodClose" data-id="${esc(p.id)}" data-v="jete">Jeté</button></div></div>`}).join(""):`<div class="row"><span class="empty">Aucun produit suivi. Ajoute chaque préparation, produit ouvert ou décongelé avec sa DLC.</span></div>`}</section>`;
};

VIEWS.refroidissement=()=>{
 if(!S.ready)return loading();
 const enc=S.refroid.filter(r=>r.statut==="encours"),done=S.refroid.filter(r=>r.statut!=="encours").slice(0,15);
 return`<div class="head"><h2>Refroidissement</h2><span class="sub">De +63 °C à +10 °C en moins de 2 h</span></div>
 <section class="card"><h3>Démarrer un refroidissement</h3>
  <div class="grid2"><label class="f">Produit<input id="rf-p" type="text" data-draft="rf.p" value="${esc(D("rf.p",""))}" placeholder="ex. Sauce, oignons confits"></label>
  <label class="f">Température de départ<div class="tin"><input id="rf-t" type="text" inputmode="decimal" data-draft="rf.t" value="${esc(D("rf.t",""))}" placeholder="ex. 70"><span class="u">°C</span></div></label></div>
  <button class="btn primary block" data-act="startRefr" ${RO()}>Démarrer le chrono</button>
 </section>
 ${enc.map(r=>{const min=Math.max(0,Math.floor((Date.now()-Date.parse(r.t0_at))/60000));const late=min>120;return`<section class="card"><div class="head"><h3>${esc(r.produit)}</h3><span class="pill ${late?"bad":"warn"}">${late?"Délai dépassé":"En cours"}</span></div>
  <div class="timer num">${Math.floor(min/60)} h ${pad(min%60)}</div><p class="sub mt0">Départ à ${hm(r.t0_at)} à ${esc(fmtT(r.t0_temp))} par ${who(r.by)}</p>
  <label class="f">Température finale<div class="tin"><input id="rf-end-${esc(r.id)}" type="text" inputmode="decimal" data-draft="rfe.${esc(r.id)}" value="${esc(D("rfe."+r.id,""))}" placeholder="ex. 8"><span class="u">°C</span></div></label>
  <button class="btn primary block" data-act="endRefr" data-id="${esc(r.id)}" ${RO()}>Enregistrer la fin</button></section>`}).join("")}
 <section class="card flat"><div class="row"><h3>Terminés</h3></div>${done.length?done.map(r=>`<div class="row"><span class="stripe ${r.statut==="ok"?"ok":"bad"}"></span><div class="grow"><div class="t">${esc(r.produit)} · ${esc(frDate(r.date))}</div><div class="s">${esc(fmtT(r.t0_temp))} → ${esc(fmtT(r.t1_temp))} en ${r.duree} min · ${who(r.by)}</div></div><span class="pill ${r.statut==="ok"?"ok":"bad"}">${r.statut==="ok"?"Conforme":"Non conforme"}</span></div>`).join(""):`<div class="row"><span class="empty">Aucun refroidissement enregistré.</span></div>`}</section>`;
};

VIEWS.nc=()=>{
 if(!S.ready)return loading();
 const open=S.nc.filter(n=>!n.closed),closed=S.nc.filter(n=>n.closed).slice(0,20);
 return`<div class="head"><h2>Non-conformités</h2><span class="sub">Écart constaté → action corrective</span></div>
 <section class="card"><h3>Signaler un écart</h3>
  <label class="f">Ce qui ne va pas<input id="nc-d" type="text" data-draft="nc.d" value="${esc(D("nc.d",""))}" placeholder="ex. joint du frigo légumes abîmé"></label>
  <label class="f">Action déjà prise <span class="h">facultatif</span><input id="nc-a" type="text" data-draft="nc.a" value="${esc(D("nc.a",""))}"></label>
  <button class="btn primary block" data-act="saveNc" ${RO()}>Enregistrer</button></section>
 <section class="card flat"><div class="row"><div class="grow"><h3>Ouvertes</h3></div><span class="pill ${open.length?"bad":"ok"}">${open.length}</span></div>${open.length?open.map(n=>`<div class="row"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(n.description)}</div><div class="s">${esc(frDate(n.date))} · ${esc(n.module||"")}${n.action?" · "+esc(n.action):""} · ${who(n.by)}</div></div><button class="btn small" data-act="ncClose" data-id="${esc(n.id)}">Clôturer</button></div>`).join(""):`<div class="row"><span class="empty">Aucune non-conformité ouverte.</span></div>`}</section>
 ${closed.length?`<section class="card flat"><div class="row"><h3>Clôturées récemment</h3></div>${closed.map(n=>`<div class="row"><span class="stripe ok"></span><div class="grow"><div class="t">${esc(n.description)}</div><div class="s">${esc(frDate(n.date))} · ${esc(n.close_note||n.action||"")} · clôturée par ${who(n.closed_by)}</div></div></div>`).join("")}</section>`:""}`;
};

VIEWS.allergenes=()=>{
 if(!S.ready)return loading();
 const ed=S.draft.platEdit;
 const plats=S.plats.slice().sort((a,b)=>a.nom.localeCompare(b.nom,"fr"));
 return`<div class="head"><h2>Allergènes</h2><span class="sub">Information obligatoire pour les clients</span></div>
 ${S.isAdmin?`<section class="card"><h3>${ed&&ed.id?"Modifier le plat":"Ajouter un plat"}</h3>
  <label class="f">Nom du plat<input id="pl-n" type="text" data-draft="pl.n" value="${esc(D("pl.n",ed?ed.nom:""))}" placeholder="ex. Jamrock smash double"></label>
  <div class="al">${ALLERGENES.map((a,i)=>`<label><input type="checkbox" id="pl-a-${i}" data-draft="pl.a.${esc(a)}" ${D("pl.a."+a,ed?(ed.allergenes||[]).includes(a):false)?"checked":""}>${esc(a)}</label>`).join("")}</div>
  <div class="btns"><button class="btn primary" data-act="savePlat" ${RO()}>Enregistrer</button>${ed?`<button class="btn" data-act="cancelPlat">Annuler</button><button class="btn danger" data-act="delPlat" data-id="${esc(ed.id)}">Supprimer</button>`:""}</div></section>`:""}
 <section class="card"><div class="head"><h3>Carte</h3><button class="btn small" data-act="exportAllergenes">Tableau PDF à afficher</button></div>
 ${plats.length?`<div class="tablewrap"><table><thead><tr><th>Plat</th><th>Allergènes</th>${S.isAdmin?"<th></th>":""}</tr></thead><tbody>${plats.map(p=>`<tr><td><b>${esc(p.nom)}</b></td><td style="white-space:normal"><div class="chips">${(p.allergenes||[]).length?p.allergenes.map(a=>`<span class="chip on">${esc(a)}</span>`).join(""):'<span class="chip">Aucun</span>'}</div></td>${S.isAdmin?`<td><button class="btn small" data-act="editPlat" data-id="${esc(p.id)}">Modifier</button></td>`:""}</tr>`).join("")}</tbody></table></div>`:`<p class="empty mt0">Aucun plat saisi. ${S.isAdmin?"Ajoute chaque plat de la carte avec ses allergènes.":"Le gérant ajoute les plats de la carte."}</p>`}</section>`;
};

VIEWS.documents=()=>{
 if(!S.ready)return loading();
 const k=S.today;
 return`<div class="head"><h2>Documents</h2><span class="sub">À montrer en cas de contrôle</span></div>
 ${S.isAdmin?`<section class="card"><h3>Ajouter un document</h3>
  <label class="f">Catégorie<select id="d-cat" data-draft="d.cat">${DOC_CATS.map(c=>`<option value="${c.id}" ${D("d.cat","pms")===c.id?"selected":""}>${esc(c.nom)}</option>`).join("")}</select></label>
  <label class="f">Nom<input id="d-n" type="text" data-draft="d.n" value="${esc(D("d.n",""))}" placeholder="ex. Attestation HACCP – Vincent"></label>
  <label class="f">Expire le <span class="h">facultatif (contrat, attestation…)</span><input id="d-exp" type="date" data-draft="d.exp" value="${esc(D("d.exp",""))}"></label>
  <label class="btn" for="d-file">${ico("folder",18)} ${S.draft.dFile?esc(S.draft.dFile.name):"Choisir le fichier (PDF ou photo)"}</label><input id="d-file" type="file" accept="application/pdf,image/png,image/jpeg,image/heic,image/webp" hidden data-pick="dFile">
  <button class="btn primary block" data-act="saveDoc" ${RO()}>Enregistrer le document</button>
  <p class="sub mt0">PDF, JPG ou PNG. Un fichier Word doit d'abord être enregistré en PDF.</p></section>`:""}
 ${DOC_CATS.map(cat=>{const ds=S.docs.filter(d=>d.cat===cat.id);if(!ds.length&&!cat.req)return"";
  return`<section class="card flat"><div class="row"><div class="grow"><h3>${esc(cat.nom)}</h3></div>${ds.length?`<span class="pill ok">${ds.length}</span>`:`<span class="pill bad">Manquant</span>`}</div>
  ${ds.map(d=>{const dd=d.expire?diffDays(d.expire,k):null;return`<div class="row"><div class="grow"><button class="linkbtn" data-act="openDoc" data-id="${esc(d.id)}">${esc(d.nom)}</button><div class="s">Ajouté le ${esc(frDay(String(d.at).slice(0,10)))}${d.expire?` · expire le ${esc(frDay(d.expire))}`:""}</div></div>${dd!=null&&dd<0?'<span class="pill bad">Expiré</span>':dd!=null&&dd<=30?'<span class="pill warn">Bientôt</span>':""}${S.isAdmin?`<button class="iconbtn" data-act="delDoc" data-id="${esc(d.id)}" aria-label="Supprimer ${esc(d.nom)}">${ico("x",18)}</button>`:""}</div>`}).join("")}</section>`}).join("")}`;
};

VIEWS.registres=()=>{
 const k=S.today;
 const from=D("g.from",k.slice(0,8)+"01"),to=D("g.to",k);
 const R=S.reg;
 return`<div class="head"><h2>Registres & export</h2><span class="sub">Pour la DDPP ou tes archives</span></div>
 <section class="card"><div class="grid2"><label class="f">Du<input id="g-from" type="date" data-draft="g.from" value="${esc(from)}"></label><label class="f">Au<input id="g-to" type="date" data-draft="g.to" value="${esc(to)}"></label></div>
  <div class="btns"><button class="btn" data-act="regLoad" ${RO()}>Afficher</button><button class="btn primary" data-act="exportXlsx" ${RO()}>Excel</button><button class="btn primary" data-act="exportPdf" ${RO()}>PDF</button></div>
  <p class="sub mt0">L'export contient tous les registres de la période : températures, nettoyage, huile, réceptions, traçabilité, refroidissements et non-conformités, avec qui a fait quoi et à quelle heure.</p></section>
 ${R?`<section class="card"><h3>Du ${esc(frDay(R.from))} au ${esc(frDay(R.to))}</h3><div class="tablewrap"><table><thead><tr><th>Jour</th>${cfg().releves.map(s=>`<th class="c">Temp. ${esc(s)}</th>`).join("")}<th class="c">Nett.</th>${cfg().friteuse.active?'<th class="c">Huile</th>':""}<th class="c">Récep.</th></tr></thead><tbody>${R.days.map(d=>`<tr><td>${esc(frDate(d.k))}</td>${d.temps.map(t=>`<td class="c"><span class="pill ${t.out?"bad":t.n===t.tot?"ok":t.n?"warn":"bad"}">${t.n}/${t.tot}</span></td>`).join("")}<td class="c"><span class="pill ${d.nett===d.nettTot?"ok":d.nett?"warn":"bad"}">${d.nett}/${d.nettTot}</span></td>${cfg().friteuse.active?`<td class="c">${d.huile?'<span class="pill ok">Fait</span>':'<span class="pill bad">—</span>'}</td>`:""}<td class="c">${d.recep||"—"}</td></tr>`).join("")}</tbody></table></div></section>`:""}`;
};

VIEWS.reglages=()=>{
 if(!S.ready)return loading();
 if(!S.isAdmin)return`<h2>Réglages</h2><div class="card"><p class="mt0">Seul le gérant modifie les équipements, les tâches et le planning.</p></div>`;
 if(!S.cfgDraft)S.cfgDraft=clone(cfg());
 const c=S.cfgDraft;
 return`<div class="head"><h2>Réglages</h2>${S.cfgSaved?"":'<span class="pill warn">Configuration par défaut</span>'}</div>
 <section class="card"><label class="f">Nom de l'établissement<input id="c-nom" type="text" data-cfg="nom" value="${esc(c.nom)}"></label>
  <label class="f">Relevés de température par jour<select id="c-rel" data-cfg="releves"><option value="1" ${c.releves.length===1?"selected":""}>1 (matin)</option><option value="2" ${c.releves.length===2?"selected":""}>2 (matin et soir)</option></select></label></section>
 <section class="card"><div class="head"><h3>Équipements froids</h3><span class="sub">min / max en °C</span></div>
  ${c.equipements.map((e,i)=>`<div class="ed-row"><input id="ce-n-${i}" type="text" data-cfg="equipements.${i}.nom" value="${esc(e.nom)}" aria-label="Nom"><input id="ce-min-${i}" type="text" inputmode="decimal" data-cfg="equipements.${i}.min" value="${esc(e.min)}" aria-label="Min"><input id="ce-max-${i}" type="text" inputmode="decimal" data-cfg="equipements.${i}.max" value="${esc(e.max)}" aria-label="Max"><button class="iconbtn" data-act="cfgDel" data-k="equipements" data-i="${i}" aria-label="Retirer ${esc(e.nom)}">${ico("x",16)}</button></div>`).join("")}
  <button class="btn small" data-act="cfgAdd" data-k="equipements">Ajouter un équipement</button></section>
 <section class="card"><h3>Tâches de nettoyage</h3>
  ${c.nettoyage.map((t,i)=>`<div class="ed-row cl"><input id="cn-n-${i}" type="text" data-cfg="nettoyage.${i}.nom" value="${esc(t.nom)}" aria-label="Tâche"><select id="cn-f-${i}" data-cfg="nettoyage.${i}.freq" aria-label="Fréquence">${Object.keys(FREQ).map(f=>`<option value="${f}" ${f===t.freq?"selected":""}>${esc(FREQ[f])}</option>`).join("")}</select><button class="iconbtn" data-act="cfgDel" data-k="nettoyage" data-i="${i}" aria-label="Retirer ${esc(t.nom)}">${ico("x",16)}</button></div>`).join("")}
  <button class="btn small" data-act="cfgAdd" data-k="nettoyage">Ajouter une tâche</button></section>
 <section class="card"><h3>Friteuse</h3>
  <label class="cbx"><input type="checkbox" id="cf-act" data-cfg="friteuse.active" ${c.friteuse.active?"checked":""}>L'établissement a une friteuse</label>
  <label class="f">Seuil de composés polaires (%)<input id="cf-s" type="text" inputmode="decimal" data-cfg="friteuse.seuil" value="${esc(c.friteuse.seuil)}"></label>
  ${[1,2,3,4,5,6,0].map(d=>`<label class="f" style="flex-direction:row;align-items:center;justify-content:space-between">${esc(JOURS[d][0].toUpperCase()+JOURS[d].slice(1))}<select id="cf-p-${d}" data-cfg="friteuse.planning.${d}" style="max-width:220px">${Object.keys(HUILE).map(a=>`<option value="${a}" ${(c.friteuse.planning[d]||"reutiliser")===a?"selected":""}>${esc(HUILE[a])}</option>`).join("")}</select></label>`).join("")}</section>
 <section class="card"><h3>DLC secondaires proposées (jours)</h3><div class="grid2">${Object.keys(PROD_TYPES).map(t=>`<label class="f">${esc(PROD_TYPES[t])}<input id="cd-${t}" type="text" inputmode="numeric" data-cfg="dlc.${t}" value="${esc(c.dlc[t])}"></label>`).join("")}</div>
  <p class="sub mt0">Les durées sont celles de ton PMS. Elles servent seulement de proposition à la saisie.</p></section>
 <button class="btn primary block" data-act="saveCfg" ${RO()}>Enregistrer les réglages</button>`;
};

VIEWS.equipe=()=>{
 if(!S.isAdmin)return`<h2>Équipe</h2><div class="card"><p class="mt0">Réservé au gérant.</p></div>`;
 const ps=S.profiles.slice().sort((a,b)=>(b.active-a.active)||String(a.display_name).localeCompare(String(b.display_name),"fr"));
 const role=D("u.role","equipe");
 return`<div class="head"><h2>Équipe</h2><span class="sub">Un compte par personne</span></div>
 <section class="card"><h3>Ajouter une personne</h3>
  <div class="grid2"><label class="f">Nom affiché<input id="u-name" type="text" data-draft="u.name" value="${esc(D("u.name",""))}" placeholder="ex. Jason"></label>
  <label class="f">Identifiant<input id="u-user" type="text" autocapitalize="none" spellcheck="false" data-draft="u.user" value="${esc(D("u.user",""))}" placeholder="ex. jason"></label></div>
  <div class="grid2"><label class="f">Code PIN (6 chiffres)<input id="u-pin" type="text" inputmode="numeric" maxlength="6" data-draft="u.pin" value="${esc(D("u.pin",""))}"></label>
  <label class="f">Rôle<select id="u-role" data-draft="u.role"><option value="equipe" ${role==="equipe"?"selected":""}>Équipe</option><option value="admin" ${role==="admin"?"selected":""}>Gérant</option></select></label></div>
  <div class="btns"><button class="btn small" data-act="genPin">Générer un PIN</button></div>
  <button class="btn primary block" data-act="createUser" ${RO()}>Créer le compte</button>
  <p class="sub mt0">Donne à la personne son identifiant et son code PIN : elle se connecte avec sur son téléphone.</p></section>
 <section class="card flat">${ps.map(p=>`<div class="row"><span class="stripe ${p.active?"ok":""}"></span><div class="grow"><div class="t">${esc(p.display_name)}${p.id===S.me.id?" (toi)":""}</div><div class="s">${esc(p.username)} · ${p.role==="admin"?"Gérant":"Équipe"}${p.active?"":" · désactivé"}</div></div>${p.id===S.me.id?"":`<button class="btn small" data-act="userMenu" data-id="${esc(p.id)}">Gérer</button>`}</div>`).join("")||`<div class="row"><span class="empty">Aucun compte.</span></div>`}</section>`;
};
