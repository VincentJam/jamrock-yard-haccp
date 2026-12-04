"use strict";
// Jamrock Yard HACCP : simplification cuisine
// frigos et nettoyage sur un seul écran, étapes affichées seulement quand elles servent,
// produits habituels en un geste, réception dans la checklist, menu adapté au rôle

// ---------- réglages par défaut ----------
DEF.listes.jour=DEF.listes.jour.filter(t=>t.id!=="j_etiq");
DEF.favoris=[{nom:"Poulet jerk mariné",type:"prepare"},{nom:"Poulet jerk cuit",type:"prepare"},{nom:"Sauce jerk maison",type:"prepare"}];
const _full7=full6;
full6=function(c){
 _full7(c);
 c.listes.jour=c.listes.jour.filter(t=>t.id!=="j_etiq");
 if(!Array.isArray(c.favoris))c.favoris=clone(DEF.favoris);
 (c.nettoyage||[]).forEach(n=>{if((n.freq==="semaine"||n.freq==="14j")&&(n.jour==null||n.jour===""))n.jour="1"});
 return c;
};
full6(S.cfg);
const HIDE_TEAM=["temperatures","nettoyage","huile","refroidissement","registres","documents"];
Object.assign(S,{prodHist:[],fromGo:false});

// ---------- données ----------
const _loadAll7=loadAll;
loadAll=async function(){
 await _loadAll7();
 try{S.prodHist=await q(S.sb.from("produits").select("nom,cat,date").gte("date",addDays(S.today,-60)).limit(2000))}catch(e){if(isNet(e))throw e;S.prodHist=S.prodHist||[]}
};
const _ctx7=ctxS;
ctxS=function(){return Object.assign(_ctx7(),{cmds:S.cmds||[]})};

// ---------- étapes de la checklist ----------
function latest7(rs){let b=null;for(const r of rs)if(r&&(!b||byTs(b,r)<0))b=r;return b}
function nettDue7(c,n,k){
 const x=(c.nett[k]||{})[n.id];if(x&&x.fait)return true;
 if(n.freq==="jour")return true;
 const ld=nettLast(c,n.id,k);if(ld&&ld>=periodStart(n.freq,k))return false;
 if(n.freq==="mois")return true;
 const j=Number(n.jour??1);return((kdate(k).getDay()+6)%7)>=((j+6)%7);
}
function deliveries7(c){
 return (c.cmds||[]).filter(o=>(o.statut==="envoyee"||o.statut==="envoyee_manuel")&&o.date>=addDays(c.k,-21)&&(!o.livraison||o.livraison<=c.k)&&!chkRec(c,c.k,"jour","r."+o.id));
}
stepsFor=function(c,l){
 const C=c.cfg,k=c.k,out=[],wd=String(kdate(k).getDay());
 if(l.key==="jour")for(const o of deliveries7(c))out.push({sid:"r."+o.id,kind:"recep",cmd:o,group:"Livraison attendue",label:`Réception ${o.fournisseur_nom}`,done:false,rec:null});
 for(const t of l.tasks||[]){
  if(t.type==="temps"){
   const rel=(C.releves||["jour"])[0],r=(c.temps[k]||{})[rel]||{},eqs=C.equipements||[];if(!eqs.length)continue;
   const miss=eqs.filter(e=>!r[e.id]);
   out.push({sid:"temps",kind:"tempsAll",rel,task:t,label:t.nom,group:miss.length?`${miss.length} sur ${eqs.length} à relever`:t.nom,done:!miss.length,bad:eqs.some(e=>r[e.id]&&!r[e.id].conforme),rec:latest7(eqs.map(e=>r[e.id]))});
  }else if(t.type==="nett"){
   const items=(C.nettoyage||[]).filter(n=>nettDue7(c,n,k)).map(n=>{const x=(c.nett[k]||{})[n.id];return{n,x,done:!!(x&&x.fait)}});
   if(!items.length)continue;
   const left=items.filter(i=>!i.done).length;
   out.push({sid:"nett",kind:"nettAll",task:t,items,label:t.nom,group:left?`${left} tâche${left>1?"s":""} à faire`:t.nom,done:!left,photo:items.some(i=>!i.done&&i.n.photo),rec:latest7(items.map(i=>i.x))});
  }else if(t.type==="huile"){
   if(!C.friteuse||!C.friteuse.active)continue;
   const plan=(C.friteuse.planning||{})[wd]||"reutiliser",h=c.huile[k];
   if(plan==="reutiliser"&&!h)continue;
   out.push({sid:"huile",kind:"huile",task:t,label:`${t.nom} : ${String(HUILE[plan]||"").toLowerCase()}`,done:!!h,rec:h});
  }else if(t.type==="dlc"){
   if(!(c.produits||[]).some(p=>p.statut==="actif"&&p.dlc<k))continue;
   out.push({sid:"dlc",kind:"dlc",task:t,label:t.nom,done:false,rec:null});
  }else{
   if(t.freq&&t.freq!=="jour"){const x=chkPeriod(c,t.id,periodStart(t.freq,k),k);if(x&&x.date!==k)continue}
   const x=chkRec(c,k,l.key,t.id);
   out.push({sid:`x.${l.key}.${t.id}`,kind:t.type==="photo"?"check":t.type,photo:t.type==="photo"||!!t.photo,task:t,label:t.nom,done:!!x,bad:!!x&&x.statut==="nc",rec:x});
  }
 }
 return out;
};

// ---------- écrans ----------
(function(){const st=document.createElement("style");st.textContent=`
.t7{display:grid;grid-template-columns:1fr 132px;gap:6px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line,#eee)}
.t7 .act{grid-column:1 / -1}.t7 .who{grid-column:1 / -1;font-size:12.5px;color:var(--muted)}
.t7n{position:relative;min-height:44px;display:flex;flex-direction:column;justify-content:center}.t7n.ph{padding-left:54px}
.t7n img{position:absolute;left:0;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:8px;object-fit:cover}
.t7 .tin input{font-size:24px!important;height:56px!important;text-align:center;font-weight:700}
.t7.ok .tin input{background:transparent;border-style:dashed}
.n7{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#eee);font-size:17px}
.n7 input[type=checkbox]{width:26px;height:26px;flex:none}.n7 .grow{min-width:0}
.ph7{display:flex;align-items:center;gap:8px;margin:2px 0 6px 36px}.ph7 img{width:56px;height:56px;border-radius:8px;object-fit:cover}
.fav7{display:flex;flex-wrap:wrap;gap:8px}.fav7 .btn{min-height:58px;font-size:16px;font-weight:700;flex:1 1 150px;flex-direction:column;gap:2px}.fav7 .btn small{font-weight:500;opacity:.75;font-size:12.5px}
`;document.head.appendChild(st)})();
function top7(s,l,left){return`<section class="card go-step"><div class="eyebrow">${esc(s.group||l.nom)} · encore ${left} tâche${left>1?"s":""}</div><div class="go-title">${esc(s.label)}</div>`}
const skip7=s=>`<div style="text-align:center;margin-top:12px"><button class="linkbtn" data-act="goSkip" data-v="${esc(s.sid)}">Plus tard</button></div></section>`;
function photoMini(sid){const ps=S.draft["gp."+sid]||[];
 return`<div class="ph7">${ps.map(p=>`<img src="${esc(S.gpUrl[p]||"")}" alt="Photo prise">`).join("")}<label class="btn small ${ps.length?"":"primary"}" for="gp-${esc(sid)}">${ico("cam",16)} ${ps.length?"Reprendre la photo":"Photo obligatoire"}</label><input id="gp-${esc(sid)}" type="file" accept="image/*" capture="environment" hidden data-gophoto="${esc(sid)}"></div>`}
function viewTemps7(c,l,s,left){
 const r=(c.temps[c.k]||{})[s.rel]||{};
 const rows=c.cfg.equipements.map((e,i)=>{const x=r[e.id],key=`t.${s.rel}.${e.id}`;
  const val=D(key,x?String(Math.abs(num(x.valeur))).replace(".",","):"");const act=D(`ta.${s.rel}.${e.id}`,x&&x.action||"");
  return`<div class="temp-row t7 ${x?"ok":""}" data-eq="${esc(e.id)}" data-svc="${esc(s.rel)}">
  <div class="t7n ${e.photo?"ph":""}">${e.photo?`<img data-path="${esc(e.photo)}" alt="">`:""}<div class="t" style="font-weight:700">${esc(e.nom)}</div><div class="rng">${esc(fmtT(e.min))} à ${esc(fmtT(e.max))}</div></div>
  <div class="tin">${isNeg(e)?'<span class="neg">−</span>':""}<input id="g7-${i}" class="g7in" data-i="${i}" type="text" inputmode="decimal" autocomplete="off" data-draft="${esc(key)}" value="${esc(val)}" aria-label="${esc(e.nom)} en °C" ${x?"disabled":""} ${isNeg(e)?'style="padding-left:26px"':""}><span class="u">°C</span></div>
  <div class="act" hidden><select id="sel7-${i}" data-draft="ta.${esc(s.rel)}.${esc(e.id)}" aria-label="Action corrective"><option value="">Hors norme : qu'as-tu fait ?</option>${NC_ACTIONS.map(a=>`<option ${a===act?"selected":""}>${esc(a)}</option>`).join("")}</select></div>
  ${x?`<div class="who">Relevé à ${hm(tsOf(x))} par ${who(x.by)}</div>`:""}</div>`}).join("");
 return top7(s,l,left)+`<p class="go-aide">Lis chaque thermomètre et tape la valeur. Les congélateurs ont déjà le signe moins.</p>${rows}
 <button id="g-ok" class="btn primary block go-btn" data-act="goTemps7" ${RO()}>Valider les températures</button>`+skip7(s);
}
function viewNett7(c,l,s,left){
 const rows=s.items.map(i=>{const n=i.n,id=n.id,tag=n.freq==="jour"?"":` <span class="pill neutral">${esc(String(FREQ[n.freq]||"").toLowerCase())}</span>`;
  if(i.done)return`<div class="n7"><span class="pill ok">Fait</span><div class="grow"><b>${esc(n.nom)}</b>${tag}<div class="s" style="font-size:12.5px;color:var(--muted)">${hm(tsOf(i.x))} · ${who(i.x.by)}</div></div></div>`;
  const on=D("gn."+id,n.freq==="jour");
  return`<label class="n7" for="gn-${esc(id)}"><input type="checkbox" id="gn-${esc(id)}" data-draft="gn.${esc(id)}" data-rerender="1" ${on?"checked":""}><div class="grow"><b>${esc(n.nom)}</b>${tag}</div></label>${n.photo&&on?photoMini("n."+id):""}`}).join("");
 const need=s.items.filter(i=>!i.done&&i.n.photo&&D("gn."+i.n.id,i.n.freq==="jour")&&!(S.draft["gp.n."+i.n.id]||[]).length);
 return top7(s,l,left)+`<p class="go-aide">Coche ce qui est fait. Les tâches de la semaine ou du mois ne sont pas cochées d'office : coche-les seulement si tu les as faites.</p>${rows}
 <button class="btn primary block go-btn" data-act="goNett7" ${need.length||S.busy?"disabled":""}>${need.length?`Photo manquante : ${esc(need.map(i=>i.n.nom).join(", "))}`:"Valider le nettoyage"}</button>`+skip7(s);
}
function viewRecep7(c,l,s,left){
 const o=s.cmd,n=(o.lignes||[]).length;
 return top7(s,l,left)+`<p class="go-aide">Commande du ${esc(frDate(o.date))}${o.livraison?` · livraison prévue ${esc(frDate(o.livraison))}`:""} · ${n} ligne${n>1?"s":""}. Contrôle la température et les produits à l'arrivée du livreur.</p>
 <button class="btn primary block go-btn" data-act="goRec7" data-id="${esc(o.id)}">Contrôler la livraison</button>
 <button class="btn block go-btn" data-act="goRecNa" data-id="${esc(o.id)}" ${RO()}>Pas livré aujourd'hui</button>`+skip7(s);
}
const _stepView7=stepView;
stepView=function(c,l,s,left){
 if(s.kind==="tempsAll")return viewTemps7(c,l,s,left);
 if(s.kind==="nettAll")return viewNett7(c,l,s,left);
 if(s.kind==="recep")return viewRecep7(c,l,s,left);
 return _stepView7(c,l,s,left);
};
document.addEventListener("keydown",e=>{const t=e.target;if(e.key!=="Enter"||!t||!t.classList||!t.classList.contains("g7in"))return;e.preventDefault();
 const all=[...document.querySelectorAll(".g7in:not([disabled])")];const i=all.indexOf(t);if(i>=0&&i<all.length-1)all[i+1].focus();else{const b=$("#g-ok");if(b&&!b.disabled)b.click()}});
Object.assign(ACTS,{
 async goTemps7(b){
  const {s}=findStep("temps");if(!s)return;
  const r=(tempsDoc()||{})[s.rel]||{};const rows=[],ncs=[],miss=[];
  for(const e of cfg().equipements){
   if(r[e.id])continue;
   const raw=S.draft[`t.${s.rel}.${e.id}`];if(raw==null||String(raw).trim()===""){miss.push(e.nom);continue}
   const v=parseT(raw,e);if(isNaN(v)){toast(`Valeur illisible pour ${e.nom}`);return}
   const out=outOf(e,v),act=S.draft[`ta.${s.rel}.${e.id}`]||"";
   if(out&&!act){toast(`${e.nom} hors norme : choisis ce que tu as fait`);return}
   rows.push({date:S.today,service:s.rel,equipement_id:e.id,equipement_nom:e.nom,min:Number(e.min),max:Number(e.max),valeur:v,conforme:!out,action:out?act:""});
   if(out)ncs.push([`${e.nom} : ${fmtT(v)} (plage ${fmtT(e.min)} à ${fmtT(e.max)})`,act]);
  }
  if(miss.length){toast(`Il manque : ${miss.join(", ")}`);return}
  await goSave(b,async()=>{for(const x of rows)await ins("temp_releves",x);for(const [d,a] of ncs)await addNc("Températures",d,a);
   clearDraft(`t.${s.rel}.`);clearDraft(`ta.${s.rel}.`);toast(ncs.length?`Températures enregistrées · ${ncs.length} écart${ncs.length>1?"s":""}`:"Températures enregistrées")});
 },
 async goNett7(b){
  const {s}=findStep("nett");if(!s)return;
  const todo=s.items.filter(i=>!i.done),checked=todo.filter(i=>D("gn."+i.n.id,i.n.freq==="jour"));
  if(!checked.length){toast("Coche au moins une tâche faite");return}
  for(const i of checked)if(i.n.photo&&!(S.draft["gp.n."+i.n.id]||[]).length){toast(`Prends la photo : ${i.n.nom}`);return}
  const rest=todo.length-checked.length;
  await goSave(b,async()=>{for(const i of checked){const n=i.n;await ins("nettoyage",{date:S.today,tache_id:n.id,tache_nom:n.nom,freq:n.freq,fait:true,photos:S.draft["gp.n."+n.id]||[]});delete S.draft["gp.n."+n.id]}
   clearDraft("gn.");toast(rest?`Enregistré · ${rest} tâche${rest>1?"s":""} pas faite${rest>1?"s":""} : la checklist reste rouge`:"Nettoyage enregistré")});
 },
 goRec7(b){S.fromGo=true;ACTS.recStart(b)},
 async goRecNa(b){
  const o=(S.cmds||[]).find(x=>x.id===b.dataset.id);if(!o)return;
  await goSave(b,async()=>{await ins("checklist",{date:S.today,liste:"jour",tache_id:"r."+o.id,tache_nom:"Réception "+o.fournisseur_nom,statut:"na",note:"Pas livré aujourd'hui",photos:[]});toast("Noté : pas livré aujourd'hui")});
 }
});
const _recSave7=ACTS.recSave;
ACTS.recSave=async function(b){await _recSave7(b);if(S.fromGo&&!S.recCmd){S.fromGo=false;await checkCompletions();location.hash="go"}};
const _recCancel7=ACTS.recCancel;
ACTS.recCancel=function(b){const back=S.fromGo;S.fromGo=false;_recCancel7(b);if(back)location.hash="go"};

// ---------- traçabilité : produits habituels ----------
function favs7(){
 const C=cfg(),list=(C.favoris||[]).filter(f=>String(f.nom||"").trim()).map(f=>({nom:String(f.nom).trim(),type:f.type||"prepare"}));
 const seen=new Set(list.map(f=>f.nom.toLowerCase())),cnt={};
 for(const p of S.prodHist||[]){const n=String(p.nom||"").trim();if(!n||seen.has(n.toLowerCase()))continue;const k=n+"|"+p.cat;cnt[k]=(cnt[k]||0)+1}
 Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,6).forEach(k=>{const [nom,type]=k.split("|");if(!seen.has(nom.toLowerCase())){seen.add(nom.toLowerCase());list.push({nom,type:type||"prepare"})}});
 return list;
}
const _trac7=VIEWS.tracabilite;
VIEWS.tracabilite=()=>{
 const h=_trac7();if(!S.ready)return h;
 const C=cfg(),fav=favs7();if(!fav.length)return h;
 const card=`<section class="card"><h3>En un geste</h3><p class="sub mt0">Touche ce que tu viens de préparer, d'ouvrir ou de décongeler : c'est enregistré avec sa DLC. Écris ensuite la date sur l'étiquette.</p>
 <div class="fav7">${fav.map(f=>{const d=Number(C.dlc[f.type]??3);return`<button class="btn" data-act="fav7" data-n="${esc(f.nom)}" data-t="${esc(f.type)}" ${RO()}>${esc(f.nom)}<small>${esc(PROD_TYPES[f.type]||"")} · DLC ${esc(frDay(addDays(S.today,d)))}</small></button>`}).join("")}</div></section>`;
 const i=h.indexOf('<section class="card">');return i>=0?h.slice(0,i)+card+h.slice(i):card+h;
};
ACTS.fav7=async function(b){
 const nom=b.dataset.n,type=b.dataset.t||"prepare",dlc=addDays(S.today,Number(cfg().dlc[type]??3));
 await busy(b,async()=>{try{await ins("produits",{date:S.today,nom,cat:type,dlc,lot:"",statut:"actif"});S.prodHist.push({nom,cat:type,date:S.today});toast(`${nom} enregistré · DLC ${frDay(dlc)} à écrire sur l'étiquette`)}catch(e){toast(errMsg(e))}});
};

// ---------- menu adapté au rôle ----------
TABS.length=0;TABS.push("accueil","go","tracabilite","reception","commandes","plus");
(function(){const st=document.createElement("style");st.textContent='.tabs-in{grid-template-columns:repeat(6,1fr)!important}.tab{font-size:10.5px!important}';document.head.appendChild(st)})();
const TAB_LBL={temperatures:"Temp.",tracabilite:"DLC",go:"Checklist",accueil:"Aujourd'hui"};
renderTabs=function(){
 const n=todoCount();
 $("#tabs").innerHTML=TABS.map(id=>{const m=MODS.find(x=>x.id===id)||{id:"plus",t:"Plus",i:"more"};
  const cur=S.route===id||(id==="plus"&&!TABS.includes(S.route));
  return`<a class="tab" href="#${id}" ${cur?'aria-current="page"':""}>${ico(m.i)}<span>${esc(TAB_LBL[id]||m.t)}</span>${id==="accueil"&&n?`<span class="dot">${n}</span>`:""}</a>`}).join("");
};
const _plus7=VIEWS.plus;
VIEWS.plus=()=>{let h=_plus7();if(S.isAdmin)return h;
 return h.replace(new RegExp(`<a class="mod" href="#(${HIDE_TEAM.join("|")})">[\\s\\S]*?</a>`,"g"),"");
};
const _accueil7=VIEWS.accueil;
VIEWS.accueil=()=>{let h=_accueil7();if(S.isAdmin||!S.ready)return h;
 h=h.replace(/<section class="card">\s*<div class="head"><div><div class="eyebrow">[\s\S]*?<\/section>/,"");
 h=h.replace(/<section class="card flat"><a class="row" href="#temperatures"[\s\S]*?<\/section>/,"");
 return h.replace(/<p class="sub mt0">Chaque enregistrement garde[\s\S]*?<\/p>/,"");
};
const _todo7=todoCount;
todoCount=function(){if(!S.ready)return 0;if(S.isAdmin)return _todo7();const c=ctxS(),L=listsFor(c),cur=curList(c,L);
 return L.filter(l=>{const s=listState(c,l,cur);return !s.done&&(s.late||s.now)}).length+(typeof confirmProblems==="function"?confirmProblems().length:0)};

// ---------- réglages ----------
function favSection7(c){
 return`<section class="card"><h3>Produits habituels (traçabilité)</h3><p class="sub mt0">Ils apparaissent en gros boutons dans « DLC ». La DLC vient des durées réglées plus bas selon le type. Les produits souvent saisis s'ajoutent tout seuls.</p>
 ${c.favoris.map((f,i)=>`<div class="ck-row"><input id="fv-${i}" type="text" data-cfg="favoris.${i}.nom" value="${esc(f.nom)}" aria-label="Produit"><select id="fvt-${i}" data-cfg="favoris.${i}.type" aria-label="Type">${Object.keys(PROD_TYPES).map(t=>`<option value="${t}" ${f.type===t?"selected":""}>${esc(PROD_TYPES[t])}</option>`).join("")}</select><button class="btn small danger" data-act="fvDel" data-i="${i}" aria-label="Supprimer">${ico("x",16)}</button></div>`).join("")}
 <button class="btn small" data-act="fvAdd">Ajouter un produit</button></section>`;
}
function jourSection7(c){
 const per=c.nettoyage.map((t,i)=>({t,i})).filter(x=>x.t.freq==="semaine"||x.t.freq==="14j");
 if(!per.length)return"";
 return`<section class="card"><h3>Jour des nettoyages de la semaine</h3><p class="sub mt0">La tâche apparaît dans la checklist ce jour-là, et reste rouge jusqu'à ce qu'elle soit faite. Les tâches du mois apparaissent le premier jour ouvert du mois.</p>
 ${per.map(({t,i})=>`<label class="f" style="flex-direction:row;align-items:center;justify-content:space-between">${esc(t.nom)} <span class="sub">(${esc(String(FREQ[t.freq]||"").toLowerCase())})</span><select id="nj-${i}" data-cfg="nettoyage.${i}.jour" style="max-width:160px">${[1,2,3,4,5,6,0].map(d=>`<option value="${d}" ${String(t.jour??1)===String(d)?"selected":""}>${esc(JOURS[d])}</option>`).join("")}</select></label>`).join("")}</section>`;
}
const _reglages7=VIEWS.reglages;
VIEWS.reglages=()=>{const h=_reglages7();if(!S.isAdmin||!S.cfgDraft)return h;const c=full6(S.cfgDraft);
 return h.replace('<button class="btn primary block" data-act="saveCfg"',jourSection7(c)+favSection7(c)+'<button class="btn primary block" data-act="saveCfg"')};
Object.assign(ACTS,{
 fvAdd(){S.cfgDraft.favoris.push({nom:"",type:"prepare"});render()},
 fvDel(b){S.cfgDraft.favoris.splice(Number(b.dataset.i),1);render()}
});
const _saveCfg7=ACTS.saveCfg;
ACTS.saveCfg=async function(b){if(S.cfgDraft&&Array.isArray(S.cfgDraft.favoris))S.cfgDraft.favoris=S.cfgDraft.favoris.filter(f=>String(f.nom||"").trim());return _saveCfg7(b)};

// ---------- procédure ----------
if(typeof PROCS!=="undefined"&&PROCS.go)PROCS.go[1]=PROCS.go[1].replace("• Une tâche par écran. Fais-la, puis touche le gros bouton. Elle passe au vert.","• Une tâche par écran (tous les frigos sur le même écran, tout le nettoyage sur le même écran). Fais-la, puis touche le gros bouton : elle passe au vert.\n• L'huile, les DLC à jeter et les livraisons n'apparaissent que les jours où il y a quelque chose à faire.");
