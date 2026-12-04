"use strict";
// Jamrock Yard HACCP : planning et responsables, checklists guidées, preuves photo, écran cuisine,
// bilan de la semaine, origine des viandes, recherche en cas de rappel produit

// ---------- défauts ----------
(function(){
 const d=(m,s)=>({midi:m,soir:s,resp_midi:"",resp_soir:""});
 DEF.planning={"1":d(true,false),"2":d(true,false),"3":d(true,true),"4":d(true,true),"5":d(true,true),"6":d(true,true),"0":d(false,false)};
 DEF.horaires={midi_debut:"12:00",midi_fin:"15:00",soir_debut:"19:00",soir_fin:"23:00"};
 DEF.debut="";
 DEF.listes={
  ouverture:[
   {id:"o_temps",type:"temps",nom:"Températures des frigos"},
   {id:"o_dlc",type:"dlc",nom:"DLC : jeter ce qui est dépassé"},
   {id:"o_mains",type:"check",nom:"Lave-mains prêt",aide:"Savon, essuie-mains jetables, poubelle. L'eau chaude coule.",freq:"jour"},
   {id:"o_huile",type:"huile",nom:"Huile de friture"},
   {id:"o_thermo",type:"temp",nom:"Test du thermomètre (1 fois par mois)",aide:"Remplis un verre de glaçons et d'un peu d'eau froide. Plonge la sonde 2 minutes et tape la valeur : elle doit afficher 0 °C (entre −1 et +1). C'est la preuve, demandée en contrôle, que le thermomètre mesure juste.",min:"-1",max:"1",freq:"mois"}],
  service:[
   {id:"s_cuisson",type:"temp",nom:"Sonde à cœur : poulet jerk",aide:"Plante la sonde au cœur du morceau le plus épais. Au moins +75 °C.",min:"75",max:"",freq:"jour"},
   {id:"s_froid",type:"check",nom:"Préparations au frigo, filmées et étiquetées",aide:"Nom, date de fabrication, DLC et initiales sur chaque bac.",freq:"jour"}],
  fermeture:[
   {id:"f_temps",type:"temps",nom:"Températures des frigos"},
   {id:"f_nett",type:"nett",nom:"Nettoyage"},
   {id:"f_etiq",type:"check",nom:"Restes filmés, étiquetés et notés dans Traçabilité",aide:"Chaque préparation gardée pour demain : film, étiquette (nom, date, DLC) et ajout dans « Traçabilité & DLC ».",freq:"jour"},
   {id:"f_poub",type:"check",nom:"Poubelles sorties, bacs lavés",aide:"",freq:"jour"},
   {id:"f_off",type:"check",nom:"Frigos bien fermés, feux et friteuse coupés",aide:"",freq:"jour"}]};
 DEF.nettoyage.forEach(t=>{if(/(^|\s)sol(\s|$)|hotte/i.test(t.nom))t.photo=true});
 if(!DEF.nettoyage.some(t=>/graisse/i.test(t.nom)))DEF.nettoyage.push({id:"n11",nom:"Bac à graisse",freq:"semaine",photo:true});
})();
IC.cuisine='<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>';
const LNOM={ouverture:"Ouverture",midi:"Service du midi",soir:"Service du soir",fermeture:"Fermeture"};
const SYS6=["sante","temps","nett","dlc","huile"];
function full6(c){
 c.planning=c.planning&&typeof c.planning==="object"?c.planning:clone(DEF.planning);
 for(const d of ["0","1","2","3","4","5","6"])c.planning[d]=Object.assign({midi:false,soir:false,resp_midi:"",resp_soir:""},c.planning[d]||{});
 c.horaires=Object.assign(clone(DEF.horaires),c.horaires||{});
 if(typeof c.debut!=="string")c.debut="";
 c.listes=Object.assign(clone(DEF.listes),c.listes||{});
 for(const k of ["ouverture","service","fermeture"])if(!Array.isArray(c.listes[k]))c.listes[k]=clone(DEF.listes[k]);
 if(!Array.isArray(c.releves))c.releves=["matin","soir"];
 return c;
}
const _setCfg6=setCfg;
setCfg=function(d){_setCfg6(d);full6(S.cfg)};
if(!S.cfgSaved)S.cfg=full6(clone(DEF));else full6(S.cfg);
Object.assign(S,{chkRows:[],goList:null,goStep:null,goSkip:[],gpUrl:{},pickName:false,bil:{from:null,data:null,busy:false,err:null},rq:null});

// ---------- heures ----------
const toMin6=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(s||"");return m?Number(m[1])*60+Number(m[2]):null};
const fromMin6=m=>{m=((m%1440)+1440)%1440;return`${pad(Math.floor(m/60))}:${pad(m%60)}`};
const nowMin6=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const hTxt=s=>String(s||"").replace(":"," h ");

// ---------- données ----------
const _loadAll6=loadAll;
loadAll=async function(){
 await _loadAll6();
 try{S.chkRows=await q(S.sb.from("checklist").select("*").gte("date",addDays(S.today,-40)).limit(5000))}catch(e){if(isNet(e))throw e;console.warn("checklist",e);S.chkRows=S.chkRows||[]}
 for(const it of S.outbox)if(it.table==="checklist"&&!S.chkRows.some(x=>x.id===it.row.id))S.chkRows.push({...it.row,by:S.me.id,at:it.row.saisi_at,_pending:true});
};
const _applyLocal6=applyLocal;
applyLocal=function(t,r){_applyLocal6(t,r);if(t==="checklist"&&!S.chkRows.some(x=>x.id===r.id))S.chkRows.push(r)};
const _refresh6=refresh;
refresh=async function(){await _refresh6();checkCompletions()};
function ctxS(){return{k:S.today,cfg:cfg(),temps:S.temps,nett:S.nett,huile:S.huile,produits:S.produits,chk:S.chkRows||[],names:S.names}}

// ---------- listes du jour ----------
function dayPlan(C,k){return (C.planning||{})[String(kdate(k).getDay())]||{}}
function listsFor(c){
 const C=c.cfg,p=dayPlan(C,c.k),H=C.horaires||DEF.horaires;
 const sv=["midi","soir"].filter(s=>p[s]);if(!sv.length)return[];
 const first=sv[0],last=sv[sv.length-1];
 const L=[{key:"ouverture",tasks:C.listes.ouverture,due:H[first+"_debut"],resp:p["resp_"+first]||""}];
 sv.forEach(s=>L.push({key:s,tasks:C.listes.service,due:H[s+"_fin"],resp:p["resp_"+s]||""}));
 L.push({key:"fermeture",tasks:C.listes.fermeture,due:fromMin6((toMin6(H[last+"_fin"])??1380)+30),resp:p["resp_"+last]||""});
 L.forEach(l=>l.nom=LNOM[l.key]);
 return L;
}
function chkRec(c,k,liste,tid){let b=null;for(const r of c.chk)if(r.date===k&&r.liste===liste&&r.tache_id===tid&&(!b||byTs(b,r)<=0))b=r;return b}
function chkPeriod(c,tid,from,to){let b=null;for(const r of c.chk)if(r.tache_id===tid&&r.statut!=="fin"&&r.date>=from&&r.date<=to&&(!b||r.date>b.date))b=r;return b}
function finRec(c,k,liste){let b=null;for(const r of c.chk)if(r.date===k&&r.liste===liste&&r.statut==="fin"&&(!b||byTs(r,b)<0))b=r;return b}
function nettLast(c,id,k){let b=null;for(const d in c.nett){if(d>k)continue;const t=c.nett[d][id];if(t&&t.fait&&(!b||d>b))b=d}return b}
function stepsFor(c,l){
 const C=c.cfg,k=c.k,out=[];
 for(const t of l.tasks||[]){
  if(t.type==="temps"){
   const rel=l.key==="ouverture"?"matin":"soir";if(!(C.releves||[]).includes(rel))continue;
   const r=(c.temps[k]||{})[rel]||{};
   C.equipements.forEach(e=>{const x=r[e.id];out.push({sid:`t.${rel}.${e.id}`,kind:"temps",rel,eq:e,group:t.nom,label:`T° ${e.nom}`,done:!!x,bad:!!x&&!x.conforme,rec:x})});
  }else if(t.type==="nett"){
   C.nettoyage.forEach(n=>{
    const x=(c.nett[k]||{})[n.id];
    if(n.freq!=="jour"){const ld=nettLast(c,n.id,k);if(ld&&ld>=periodStart(n.freq,k)&&ld!==k)return}
    out.push({sid:"n."+n.id,kind:"nett",task:n,photo:!!n.photo,group:t.nom,label:n.freq==="jour"?n.nom:`${n.nom} (${String(FREQ[n.freq]||"").toLowerCase()})`,done:!!(x&&x.fait),rec:x});
   });
  }else if(t.type==="huile"){
   if(!C.friteuse||!C.friteuse.active)continue;
   const h=c.huile[k];out.push({sid:"huile",kind:"huile",task:t,label:t.nom,done:!!h,rec:h});
  }else{
   if(t.freq&&t.freq!=="jour"){const x=chkPeriod(c,t.id,periodStart(t.freq,k),k);if(x&&x.date!==k)continue}
   const x=chkRec(c,k,l.key,t.id);
   out.push({sid:`x.${l.key}.${t.id}`,kind:t.type==="photo"?"check":t.type,photo:t.type==="photo"||!!t.photo,task:t,label:t.nom,done:!!x,bad:!!x&&x.statut==="nc",rec:x});
  }
 }
 return out;
}
function curList(c,L){return L.find(l=>stepsFor(c,l).some(s=>!s.done))||null}
function listState(c,l,cur){
 const st=stepsFor(c,l),n=st.filter(s=>s.done).length,done=n===st.length;
 const due=toMin6(l.due),today=dkey();
 const late=!done&&(c.k<today||(c.k===today&&due!=null&&nowMin6()>due));
 return{st,n,tot:st.length,done,late,now:!done&&!!cur&&cur.key===l.key,lateMin:late&&c.k===today?nowMin6()-due:0};
}
function findStep(sid){const c=ctxS();const L=listsFor(c);const cur=L.find(x=>x.key===S.goList);for(const l of cur?[cur,...L.filter(x=>x!==cur)]:L){const s=stepsFor(c,l).find(x=>x.sid===sid);if(s)return{s,l}}return{}}
const finSent=new Set();
async function checkCompletions(){
 if(!S.me||!S.ready)return;
 const c=ctxS();
 for(const l of listsFor(c)){
  const st=stepsFor(c,l);if(st.some(s=>!s.done))continue;
  if(finRec(c,c.k,l.key))continue;
  const key=c.k+"|"+l.key;if(finSent.has(key))continue;finSent.add(key);
  const due=toMin6(l.due);const retard=due==null?0:Math.max(0,nowMin6()-due);
  try{await ins("checklist",{date:c.k,liste:l.key,tache_id:"__fin__",tache_nom:l.nom,statut:"fin",retard,note:"",photos:[]});queueRender()}catch(e){finSent.delete(key)}
 }
}
function doneTxt(s,names){const r=s.rec;if(!r)return"";const v=s.kind==="temps"?fmtT(r.valeur)+" · ":s.kind==="temp"&&r.valeur!=null?fmtT(r.valeur)+" · ":"";return`${v}${hm(tsOf(r))} · ${(names||S.names)[r.by]||""}${(r.photos||[]).length?" · photo":""}`}

// ---------- style ----------
(function(){const st=document.createElement("style");st.textContent=`
.go-tabs button{display:inline-flex;align-items:center;gap:6px}
.dotst{width:9px;height:9px;border-radius:50%;display:inline-block;background:var(--muted)}.dotst.ok{background:var(--ok)}.dotst.bad{background:var(--bad)}
.go-bar{height:10px;border-radius:6px;background:var(--line,#ddd);overflow:hidden;margin:-4px 0 12px}.go-bar i{display:block;height:100%;background:var(--ok)}
.go-step{border:3px solid var(--bad)}.go-title{font-size:28px;font-weight:800;line-height:1.15;margin:4px 0 10px}
.go-aide{font-size:17px;line-height:1.45;margin:0 0 14px}
.go-big input{font-size:40px!important;height:76px!important;text-align:center;font-weight:700}.go-big .u{font-size:22px}.go-big .neg{font-size:36px}
.go-btn{min-height:64px!important;font-size:19px!important;font-weight:700!important;margin-top:10px}
.go-acts{display:flex;flex-direction:column;gap:8px;margin-top:10px}.go-acts .btn{min-height:56px;font-size:16px;text-align:left;justify-content:flex-start}
.go-photo{width:100%;max-height:260px;object-fit:cover;border-radius:12px;margin:0 0 12px;background:var(--line,#eee)}
.go-photos{display:flex;flex-direction:column;gap:8px}.go-photos img{width:100%;max-height:220px;object-fit:cover;border-radius:12px}
.go-fin{text-align:center;border:3px solid var(--ok);color:var(--ok)}.go-fin h2{color:var(--fg)}
button.row{width:100%;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}button.row:disabled{cursor:default;opacity:1}
.go-next{display:flex;flex-direction:column;gap:4px;padding:18px;border-radius:16px;background:var(--bad);color:#fff;text-decoration:none;margin-bottom:12px}
.go-next b{font-size:24px}.go-next span{font-size:18px}.go-next .sub,.go-next .eyebrow{color:#fff;opacity:.9;font-size:13px}.go-next.ok{background:var(--ok)}
.eqthumb{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none;margin-right:8px;background:var(--line,#eee)}
.phbadge{font-size:11px;font-weight:700;color:var(--accent);margin-left:6px;white-space:nowrap}
.plan-row{display:grid;grid-template-columns:42px 1fr 1fr;gap:8px;align-items:start;padding:8px 0;border-bottom:1px solid var(--line,#eee)}.plan-row>b{padding-top:6px}
.plan-svc{display:flex;flex-direction:column;gap:4px;min-width:0}.plan-svc select{width:100%;min-width:0}.plan-row .cbx{margin:0}
.ck-row{border:1px solid var(--line,#e5e5e5);border-radius:10px;padding:8px;margin:6px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ck-row>input[type=text]{flex:1 1 180px}.ck-row .grid2,.ck-row label.f{flex:1 1 100%}
body.kiosk .top,body.kiosk .tabs{display:none!important}body.kiosk main{max-width:none;padding:0}
.board{min-height:100vh;background:#111;color:#fff;padding:20px 24px 70px;cursor:pointer;font-family:Inter,system-ui,sans-serif}
.b-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:18px}
.b-clock{font-size:64px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}.b-date{font-size:20px;opacity:.8;text-transform:capitalize}
.b-resp{font-size:22px;text-align:right;line-height:1.35}.b-resp b{font-size:30px}
.b-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.b-tile{border-radius:18px;padding:16px 18px;background:#2a2a2a}.b-tile.bad{background:#b3261e}.b-tile.ok{background:#17603d}.b-tile.later{background:#2f2f2f;color:#ddd}
.b-tt{font-size:24px;font-weight:800}.b-n{font-size:46px;font-weight:800;line-height:1.05}.b-due{font-size:17px;font-weight:700;opacity:.95}
.b-tile ul{margin:10px 0 0;padding-left:20px;font-size:19px;line-height:1.35}.b-who{margin-top:10px;font-size:16px;opacity:.85}
.b-closed{font-size:44px;font-weight:800;text-align:center;padding:80px 0}
.b-alert{margin-top:16px;background:#b3261e;border-radius:14px;padding:14px 18px;font-size:22px;font-weight:700}
.b-foot{position:fixed;left:0;right:0;bottom:0;padding:16px;text-align:center;font-size:20px;background:#000;opacity:.9}
`;document.head.appendChild(st)})();

// ---------- écran guidé ----------
const OUT_ACTS={
 cuisson:["Cuisson prolongée, puis re-sondé : c'est bon","Produit jeté","Autre (voir commentaire)"],
 chaud:["Réchauffé à +63 °C ou plus","Produit jeté","Autre (voir commentaire)"],
 thermo:["Thermomètre réglé, puis revérifié","Thermomètre remplacé","Autre (voir commentaire)"]};
function outActs(t){if(/thermo/i.test(t.id+t.nom))return OUT_ACTS.thermo;if(Number(t.min)>=63&&Number(t.min)<70)return OUT_ACTS.chaud;return OUT_ACTS.cuisson}
function tRange(t){const mi=parseNum(t.min),ma=parseNum(t.max);return !isNaN(mi)&&!isNaN(ma)?`entre ${fmtT(mi)} et ${fmtT(ma)}`:!isNaN(mi)?`au moins ${fmtT(mi)}`:!isNaN(ma)?`au plus ${fmtT(ma)}`:""}
function tOut(t,v){const mi=parseNum(t.min),ma=parseNum(t.max);return(!isNaN(mi)&&v<mi)||(!isNaN(ma)&&v>ma)}
function photoBlock(sid){const ps=S.draft["gp."+sid]||[];
 return`<div class="go-photos">${ps.map(p=>`<img src="${esc(S.gpUrl[p]||"")}" alt="Photo prise">`).join("")}
 <label class="btn ${ps.length?"":"primary"} block go-btn" for="gp-${esc(sid)}">${ico("cam",22)} ${ps.length?"Reprendre une photo":"Prendre la photo"}</label>
 <input id="gp-${esc(sid)}" type="file" accept="image/*" capture="environment" hidden data-gophoto="${esc(sid)}"></div>`}
function actBtns(list,act,sid){return`<p class="go-aide" style="margin-top:12px"><b>Hors norme.</b> Qu'as-tu fait ?</p><div class="go-acts">${list.map(a=>`<button class="btn" data-act="${act}" data-id="${esc(sid)}" data-v="${esc(a)}" ${RO()}>${esc(a)}</button>`).join("")}</div><button class="linkbtn" data-act="goOutBack">← Corriger la valeur</button>`}
function stepView(c,l,s,left){
 const top=`<section class="card go-step"><div class="eyebrow">${esc(s.group||l.nom)} · encore ${left} tâche${left>1?"s":""}</div><div class="go-title">${esc(s.label)}</div>`;
 const skip=`<div style="text-align:center;margin-top:12px"><button class="linkbtn" data-act="goSkip" data-v="${esc(s.sid)}">Plus tard</button></div></section>`;
 const t=s.task||{};const aide=t.aide?`<p class="go-aide">${esc(t.aide)}</p>`:"";
 if(s.kind==="temps"){
  const e=s.eq,key="g."+s.sid,raw=D(key,"");
  return top+`${e.photo?`<img class="go-photo" data-path="${esc(e.photo)}" alt="Photo de l'équipement">`:""}<p class="go-aide">Lis le thermomètre et tape la valeur. Normal : <b>${esc(fmtT(e.min))} à ${esc(fmtT(e.max))}</b>.${isNeg(e)?" Le signe moins est déjà mis.":""}</p>
  <div class="tin go-big">${isNeg(e)?'<span class="neg">−</span>':""}<input id="g-in" type="text" inputmode="decimal" autocomplete="off" data-draft="${esc(key)}" value="${esc(raw)}" aria-label="Température de ${esc(e.nom)}" ${isNeg(e)?'style="padding-left:34px"':""}><span class="u">°C</span></div>
  ${S.draft["go.out"]===s.sid?actBtns(NC_ACTIONS,"goTempAct",s.sid):`<button id="g-ok" class="btn primary block go-btn" data-act="goTemp" data-v="${esc(s.sid)}" ${RO()}>Valider</button>`}`+skip;
 }
 if(s.kind==="temp"){
  const key="g."+s.sid,raw=D(key,"");
  return top+aide+`<p class="go-aide">Attendu : <b>${esc(tRange(t))}</b>.</p><div class="tin go-big"><input id="g-in" type="text" inputmode="decimal" autocomplete="off" data-draft="${esc(key)}" value="${esc(raw)}" aria-label="${esc(t.nom)}"><span class="u">°C</span></div>
  ${S.draft["go.out"]===s.sid?actBtns(outActs(t),"goValAct",s.sid):`<button id="g-ok" class="btn primary block go-btn" data-act="goVal" data-v="${esc(s.sid)}" ${RO()}>Valider</button>`}`+skip;
 }
 if(s.kind==="sante"){
  if(S.draft["go.sante"]===s.sid)return top+`<p class="go-aide">La personne ne touche plus les aliments tant que ça dure. Qu'as-tu fait ?</p><div class="go-acts">${["Personne renvoyée chez elle","Personne mise à un poste sans contact avec les aliments","Plaie protégée : pansement + gant"].map(a=>`<button class="btn" data-act="goSanteAct" data-id="${esc(s.sid)}" data-v="${esc(a)}" ${RO()}>${esc(a)}</button>`).join("")}</div><button class="linkbtn" data-act="goOutBack">← Retour</button>`+skip;
  return top+aide+`<button class="btn primary block go-btn" data-act="goSante" data-id="${esc(s.sid)}" data-v="ok" ${RO()}>Oui, tout le monde va bien</button><button class="btn danger block go-btn" data-act="goSante" data-id="${esc(s.sid)}" data-v="nc" ${RO()}>Non, quelqu'un est malade ou blessé</button>`+skip;
 }
 if(s.kind==="dlc"){
  const exp=c.produits.filter(p=>p.statut==="actif"&&p.dlc<c.k),tod=c.produits.filter(p=>p.statut==="actif"&&p.dlc===c.k);
  return top+`<p class="go-aide">${exp.length?`Jette ces produits <b>maintenant</b>, puis touche « Jeté » :`:"Aucun produit à DLC dépassée dans l'appli. Jette quand même tout bac sans étiquette ou à date passée."}</p>
  ${exp.map(p=>`<div class="row"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(p.nom)}</div><div class="s">DLC ${esc(frDate(p.dlc))}</div></div><button class="btn small danger" data-act="prodClose" data-id="${esc(p.id)}" data-v="jete" ${RO()}>Jeté</button></div>`).join("")}
  ${tod.length?`<p class="go-aide" style="margin-top:12px">À utiliser aujourd'hui en priorité : ${tod.map(p=>esc(p.nom)).join(", ")}.</p>`:""}
  <button class="btn primary block go-btn" data-act="goDone" data-v="${esc(s.sid)}" ${exp.length||S.busy?"disabled":""}>${exp.length?`Encore ${exp.length} à jeter`:"C'est fait"}</button>`+skip;
 }
 if(s.kind==="huile"){
  const plan=planHuile(c.k),act=D("go.h",plan),seuil=c.cfg.friteuse.seuil;
  return top+`<p class="go-aide">Prévu aujourd'hui : <b>${esc(HUILE[plan])}</b>. Au-delà de ${esc(seuil)} % de composés polaires, l'huile se change.</p>
  <div class="go-acts">${Object.keys(HUILE).map(a=>`<button class="btn ${a===act?"primary":""}" data-act="draftSet" data-k="go.h" data-v="${a}">${a===act?ico("check",18)+" ":""}${esc(HUILE[a])}</button>`).join("")}</div>
  <label class="f" style="margin-top:12px">Composés polaires (%) <span class="h">si tu as le testeur</span><input id="g-pol" type="text" inputmode="decimal" data-draft="g.pol" value="${esc(D("g.pol",""))}" placeholder="ex. 18"></label>
  <button id="g-ok" class="btn primary block go-btn" data-act="goHuile" data-v="${esc(s.sid)}" ${RO()}>Valider</button>`+skip;
 }
 // nett, check
 const need=s.photo,ps=S.draft["gp."+s.sid]||[];
 return top+aide+(need?`<p class="go-aide"><b>Photo obligatoire</b> une fois que c'est propre.</p>${photoBlock(s.sid)}`:"")+
  `<button class="btn primary block go-btn" data-act="goDone" data-v="${esc(s.sid)}" ${(need&&!ps.length)||S.busy?"disabled":""}>${need&&!ps.length?"Prends d'abord la photo":"C'est fait"}</button>`+skip;
}
VIEWS.go=()=>{
 if(!S.ready)return loading();
 const c=ctxS(),L=listsFor(c);
 if(!L.length)return`<div class="head"><h2>Checklists</h2></div><section class="card"><h3>Fermé aujourd'hui</h3><p class="mt0 sub">D'après le planning, pas de service aujourd'hui : rien à faire.</p>${S.isAdmin?'<a class="btn" href="#reglages">Modifier le planning</a>':""}</section>`;
 const cur=curList(c,L);
 const l=L.find(x=>x.key===S.goList)||cur||L[L.length-1];
 const steps=stepsFor(c,l),done=steps.filter(s=>s.done).length,todo=steps.filter(s=>!s.done);
 const tabs=`<div class="seg go-tabs" role="group" aria-label="Checklist">${L.map(x=>{const s=listState(c,x,cur);return`<button data-act="goList" data-v="${x.key}" aria-pressed="${x.key===l.key}"><span class="dotst ${s.done?"ok":s.late||s.now?"bad":""}"></span>${esc(x.key==="midi"?"Midi":x.key==="soir"?"Soir":x.nom)}</button>`}).join("")}</div>`;
 const resp=l.resp?esc(S.names[l.resp]||"?"):"pas désigné";
 const head=`<div class="head"><div><div class="eyebrow">${esc(l.nom)} · à finir avant ${esc(hTxt(l.due))}</div><h2>${done} sur ${steps.length}</h2></div><div class="sub" style="text-align:right">Responsable<br><b style="color:var(--fg)">${resp}</b></div></div><div class="go-bar"><i style="width:${steps.length?Math.round(done/steps.length*100):100}%"></i></div>`;
 let body;
 if(!todo.length){
  const f=finRec(c,c.k,l.key),nx=L.find(x=>x!==l&&stepsFor(c,x).some(s=>!s.done));
  body=`<section class="card go-fin">${ico("check",56)}<h2>${esc(l.nom)} : terminé</h2>${f?`<p class="sub mt0">Fini à ${hm(tsOf(f))}${f.retard>0?` · ${f.retard} min de retard`:""}</p>`:""}
  ${nx?`<button class="btn primary block go-btn" data-act="goList" data-v="${nx.key}">Ensuite : ${esc(nx.nom)} (avant ${esc(hTxt(nx.due))})</button>`:`<a class="btn block go-btn" href="#accueil">Retour à l'accueil</a>`}</section>`;
 }else{
  let s=S.goStep&&todo.find(x=>x.sid===S.goStep);
  if(!s){s=todo.find(x=>!S.goSkip.includes(x.sid));if(!s){S.goSkip=[];s=todo[0]}}
  body=stepView(c,l,s,todo.length);
 }
 const list=`<section class="card flat"><div class="row"><h3>Toutes les tâches</h3></div>${steps.map(s=>`<button class="row" data-act="goPick" data-v="${esc(s.sid)}" ${s.done?"disabled":""}><span class="stripe ${s.done?(s.bad?"warn":"ok"):"bad"}"></span><div class="grow"><div class="t">${esc(s.label)}${s.photo&&!s.done?'<span class="phbadge">PHOTO</span>':""}</div><div class="s">${s.done?esc(doneTxt(s)):esc(s.group||"")}</div></div><span class="pill ${s.done?(s.bad?"warn":"ok"):"bad"}">${s.done?(s.bad?"Écart":"Fait"):"À faire"}</span></button>`).join("")}</section>`;
 return tabs+head+body+list;
};
async function goSave(b,fnc){
 await busy(b,async()=>{try{await fnc();S.goStep=null;delete S.draft["go.out"];delete S.draft["go.sante"];await checkCompletions()}catch(e){toast(errMsg(e))}});
 window.scrollTo(0,0);
}
async function saveTemp6(s,v,act){
 const e=s.eq,out=outOf(e,v);
 await ins("temp_releves",{date:S.today,service:s.rel,equipement_id:e.id,equipement_nom:e.nom,min:Number(e.min),max:Number(e.max),valeur:v,conforme:!out,action:out?act:""});
 if(out)await addNc("Températures",`${e.nom} : ${fmtT(v)} (plage ${fmtT(e.min)} à ${fmtT(e.max)})`,act);
 delete S.draft["g."+s.sid];toast(out?"Écart enregistré":`${e.nom} : ${fmtT(v)} enregistré`);
}
function chkRow(l,t,extra){return Object.assign({date:S.today,liste:l.key,tache_id:t.id,tache_nom:t.nom,statut:"ok",note:"",photos:[]},extra||{})}
Object.assign(ACTS,{
 goList(b){S.goList=b.dataset.v;S.goStep=null;S.goSkip=[];delete S.draft["go.out"];if(location.hash!=="#go")location.hash="go";else{render();window.scrollTo(0,0)}},
 goPick(b){S.goStep=b.dataset.v;delete S.draft["go.out"];delete S.draft["go.sante"];render();window.scrollTo(0,0)},
 goSkip(b){S.goSkip.push(b.dataset.v);S.goStep=null;delete S.draft["go.out"];delete S.draft["go.sante"];render();window.scrollTo(0,0)},
 goOutBack(){delete S.draft["go.out"];delete S.draft["go.sante"];render()},
 async goTemp(b){
  const {s}=findStep(b.dataset.v);if(!s)return;
  const v=parseT(D("g."+s.sid,""),s.eq);if(isNaN(v)){toast("Tape la température lue");return}
  if(outOf(s.eq,v)){S.draft["go.out"]=s.sid;render();return}
  await goSave(b,()=>saveTemp6(s,v,""));
 },
 async goTempAct(b){
  const {s}=findStep(b.dataset.id);if(!s)return;const v=parseT(D("g."+s.sid,""),s.eq);if(isNaN(v)){delete S.draft["go.out"];render();return}
  await goSave(b,()=>saveTemp6(s,v,outOf(s.eq,v)?b.dataset.v:""));
 },
 async goVal(b){
  const {s,l}=findStep(b.dataset.v);if(!s)return;const v=parseNum(D("g."+s.sid,""));if(isNaN(v)){toast("Tape la température lue");return}
  if(tOut(s.task,v)){S.draft["go.out"]=s.sid;render();return}
  await goSave(b,async()=>{await ins("checklist",chkRow(l,s.task,{valeur:v}));delete S.draft["g."+s.sid];toast(`${s.task.nom} : ${fmtT(v)} enregistré`)});
 },
 async goValAct(b){
  const {s,l}=findStep(b.dataset.id);if(!s)return;const v=parseNum(D("g."+s.sid,""));if(isNaN(v)){delete S.draft["go.out"];render();return}
  if(!tOut(s.task,v)){await goSave(b,async()=>{await ins("checklist",chkRow(l,s.task,{valeur:v}));delete S.draft["g."+s.sid];toast(`${s.task.nom} : ${fmtT(v)} enregistré`)});return}
  await goSave(b,async()=>{await ins("checklist",chkRow(l,s.task,{valeur:v,statut:"nc",note:b.dataset.v}));await addNc("Checklist",`${s.task.nom} : ${fmtT(v)} (attendu ${tRange(s.task)})`,b.dataset.v);delete S.draft["g."+s.sid];toast("Écart enregistré")});
 },
 async goSante(b){
  const {s,l}=findStep(b.dataset.id);if(!s)return;
  if(b.dataset.v==="nc"){S.draft["go.sante"]=s.sid;render();return}
  await goSave(b,async()=>{await ins("checklist",chkRow(l,s.task));toast("Noté : équipe en bonne santé")});
 },
 async goSanteAct(b){
  const {s,l}=findStep(b.dataset.id);if(!s)return;
  await goSave(b,async()=>{await ins("checklist",chkRow(l,s.task,{statut:"nc",note:b.dataset.v}));await addNc("Santé du personnel","Un membre de l'équipe a signalé des symptômes ou une plaie",b.dataset.v);toast("Enregistré")});
 },
 async goHuile(b){
  const c=cfg(),act=D("go.h",planHuile()),pol=parseNum(D("g.pol",""));
  if(!isNaN(pol)&&pol>=c.friteuse.seuil&&act!=="changement"){toast(`${String(pol).replace(".",",")} % : l'huile doit être changée`);S.draft["go.h"]="changement";render();return}
  await goSave(b,async()=>{await ins("huile",{date:S.today,prevu:planHuile(),action:act,polaires:isNaN(pol)?null:pol,commentaire:""});delete S.draft["go.h"];delete S.draft["g.pol"];toast("Huile enregistrée")});
 },
 async goDone(b){
  const {s,l}=findStep(b.dataset.v);if(!s)return;
  const photos=S.draft["gp."+s.sid]||[];
  if(s.photo&&!photos.length){toast("Prends d'abord la photo");return}
  await goSave(b,async()=>{
   if(s.kind==="nett")await ins("nettoyage",{date:S.today,tache_id:s.task.id,tache_nom:s.task.nom,freq:s.task.freq,fait:true,photos});
   else await ins("checklist",chkRow(l,s.task,{photos}));
   delete S.draft["gp."+s.sid];toast(`${s.label} : fait`);
  });
 },
 boardTap(){S.pickName=true;S.lockUser=null;bIdle=Date.now();render()},
 boardBack(){S.pickName=false;S.lockUser=null;S.pin="";render()},
 boardExit(){location.hash="accueil"}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&(e.target.id==="g-in"||e.target.id==="g-pol")){e.preventDefault();const b=$("#g-ok");if(b&&!b.disabled)b.click()}});

// ---------- photos (étapes, nettoyage, équipements) ----------
async function upPhoto(f){
 if(!navigator.onLine){toast("Pas de connexion : la photo ne peut pas être envoyée");return null}
 S.busy=true;render();toast("Envoi de la photo…");
 try{const blob=await compress(f);const path=`${S.today}/${uuid()}.jpg`;
  const {error}=await S.sb.storage.from("receptions").upload(path,blob,{contentType:"image/jpeg"});if(error)throw error;
  S.gpUrl[path]=URL.createObjectURL(blob);S.urls[path]=S.gpUrl[path];toast("Photo ajoutée");return path}
 catch(e){toast("Échec de l'envoi de la photo");return null}
 finally{S.busy=false}
}
document.addEventListener("change",async e=>{
 const t=e.target;if(!t.dataset)return;
 if(t.dataset.gophoto){const f=t.files&&t.files[0];t.value="";if(!f)return;const p=await upPhoto(f);if(p)(S.draft["gp."+t.dataset.gophoto]=S.draft["gp."+t.dataset.gophoto]||[]).push(p);render()}
 else if(t.dataset.cleanphoto){
  const f=t.files&&t.files[0];t.value="";if(!f)return;const n=cfg().nettoyage.find(x=>x.id===t.dataset.cleanphoto);if(!n)return;
  const p=await upPhoto(f);if(!p){render();return}
  try{await ins("nettoyage",{date:S.today,tache_id:n.id,tache_nom:n.nom,freq:n.freq,fait:true,photos:[p]});closeSheet();toast(`${n.nom} : fait, avec photo`);await checkCompletions()}catch(x){toast(errMsg(x))}
  render();
 }
 else if(t.dataset.eqphoto){
  const f=t.files&&t.files[0];t.value="";if(!f)return;const id=t.dataset.eqphoto;
  const p=await upPhoto(f);if(!p){render();return}
  try{const c=clone(cfg());const e=c.equipements.find(x=>x.id===id);if(!e)return;e.photo=p;
   const {error}=await S.sb.from("settings").upsert({id:1,data:c});if(error)throw error;setCfg(c);
   if(S.cfgDraft){const d=S.cfgDraft.equipements.find(x=>x.id===id);if(d)d.photo=p}
   toast("Photo de l'équipement enregistrée")}catch(x){toast(errMsg(x))}
  render();
 }
});
const _clean6=ACTS.clean;
ACTS.clean=function(b){
 const id=b.dataset.v,n=cfg().nettoyage.find(x=>x.id===id);
 if(n&&n.photo&&!nettDone()[id]){openSheet(`<h3>Photo obligatoire</h3><p class="mt0">Prends « ${esc(n.nom)} » en photo une fois propre. La tâche est validée dès que la photo est envoyée.</p><label class="btn primary block" for="cp-file">${ico("cam",20)} Prendre la photo</label><input id="cp-file" type="file" accept="image/*" capture="environment" hidden data-cleanphoto="${esc(id)}"><button class="btn block" data-act="closeSheet">Annuler</button>`);return}
 return _clean6(b);
};
function decorate(){
 let imgs=false;const c=cfg();
 if(S.route==="temperatures")document.querySelectorAll(".temp-row[data-eq]").forEach(row=>{const e=c.equipements.find(x=>x.id===row.dataset.eq);if(!e||!e.photo||row.querySelector(".eqthumb"))return;const d=row.firstElementChild;if(!d)return;d.style.position="relative";d.style.paddingLeft="54px";d.style.minHeight="44px";d.insertAdjacentHTML("afterbegin",`<img class="eqthumb" data-path="${esc(e.photo)}" alt="" style="position:absolute;left:0;top:50%;transform:translateY(-50%);margin:0">`);imgs=true});
 if(S.route==="nettoyage")document.querySelectorAll("[data-act=clean][data-v]").forEach(btn=>{const n=c.nettoyage.find(x=>x.id===btn.dataset.v);const t=btn.querySelector(".t");if(n&&n.photo&&t&&!t.querySelector(".phbadge"))t.insertAdjacentHTML("beforeend",'<span class="phbadge">PHOTO</span>')});
 if(imgs)afterRender();
}

// ---------- accueil ----------
const _accueil6=VIEWS.accueil;
VIEWS.accueil=()=>{
 const h=_accueil6();if(!S.ready)return h;
 const c=ctxS(),L=listsFor(c);
 if(!L.length)return`<section class="card"><div class="head"><h3>Fermé aujourd'hui</h3><span class="pill neutral">Planning</span></div><p class="sub mt0">Pas de service prévu aujourd'hui.</p></section>`+h;
 const cur=curList(c,L);let big;
 if(cur){const s=listState(c,cur,cur);const nx=s.st.find(x=>!x.done);
  big=`<a class="go-next" href="#go" data-act="goList" data-v="${cur.key}"><span class="eyebrow">${esc(cur.nom)} · ${s.late?`EN RETARD (limite ${esc(hTxt(cur.due))})`:`avant ${esc(hTxt(cur.due))}`}</span><b>Tâche suivante</b><span>${esc(nx?nx.label:"")}</span><span class="sub">${s.tot-s.n} restante${s.tot-s.n>1?"s":""} · responsable : ${cur.resp?esc(S.names[cur.resp]||"?"):"pas désigné"}</span></a>`}
 else big=`<div class="go-next ok"><b>Toutes les checklists sont faites</b><span class="sub">Bravo l'équipe.</span></div>`;
 const rows=L.map(l=>{const s=listState(c,l,cur);const st=s.done?"ok":(s.late||s.now)?"bad":"neutral";const f=s.done?finRec(c,c.k,l.key):null;
  return`<a class="row" href="#go" data-act="goList" data-v="${l.key}"><span class="stripe ${st==="neutral"?"":st}"></span><div class="grow"><div class="t">${esc(l.nom)}</div><div class="s">${s.n}/${s.tot} · avant ${esc(hTxt(l.due))} · ${l.resp?esc(S.names[l.resp]||"?"):"responsable pas désigné"}${f?` · fini à ${hm(tsOf(f))}`:""}</div></div><span class="pill ${st}">${s.done?"Fait":s.late?"En retard":s.now?"En cours":"Plus tard"}</span><span class="chev">${ico("chev",18)}</span></a>`}).join("");
 return big+`<section class="card flat"><div class="row"><h3>Checklists du jour</h3></div>${rows}</section>`+h;
};
const _todo6=todoCount;
todoCount=function(){if(!S.ready)return 0;const c=ctxS(),L=listsFor(c),cur=curList(c,L);return _todo6()+L.filter(l=>{const s=listState(c,l,cur);return !s.done&&(s.late||s.now)}).length};

// ---------- navigation ----------
MODS.splice(1,0,{id:"go",t:"Checklists",i:"check",d:"Ouverture, service, fermeture"});
MODS.push({id:"cuisine",t:"Écran cuisine",i:"cuisine",d:"Ce qui reste à faire, en grand"},{id:"bilan",t:"Bilan de la semaine",i:"users",d:"Qui a fait quoi, retards",admin:true});
TABS.length=0;TABS.push("accueil","go","reception","commandes","plus");
(function(){const st=document.createElement("style");st.textContent='.tabs-in{grid-template-columns:repeat(5,1fr)!important}';document.head.appendChild(st)})();

// ---------- écran cuisine ----------
const KIOSK={on:()=>TAB.on()&&!!localStorage.getItem("jy-board"),token:()=>localStorage.getItem("jy-board")||""};
let B=null,bBusy=false,bTry=0,bIdle=0;
async function boardFetch(){
 if(!KIOSK.on()||!S.sb||bBusy)return;bBusy=true;bTry=Date.now();
 try{const {data,error}=await S.sb.functions.invoke("reminders",{body:{action:"board",token:KIOSK.token()}});
  if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(x){}throw new Error(m)}
  if(data&&data.error)throw new Error(data.error);
  const raw=data.cfg||{};const C=full6(Object.assign(clone(DEF),clone(raw)));C.friteuse=Object.assign(clone(DEF.friteuse),raw.friteuse||{});C.dlc=Object.assign(clone(DEF.dlc),raw.dlc||{});
  const names={};(data.profiles||[]).forEach(p=>names[p.id]=p.display_name);
  B={k:dkey(),cfg:C,temps:foldTemps(data.temps||[]),nett:foldNett(data.nett||[]),huile:foldHuile(data.huile||[]),produits:data.produits||[],chk:data.chk||[],names,at:Date.now(),err:null};
 }catch(e){console.warn("board",e);if(B)B.err=e.message||"réseau";else B={err:e.message||"réseau",k:dkey(),none:true}}
 finally{bBusy=false}
 if(!S.me&&!S.lockUser&&!S.pickName)render();
}
setInterval(()=>{if(!S.me&&KIOSK.on())boardFetch()},60000);
setInterval(()=>{const el=$(".b-clock");if(el){const d=new Date();el.textContent=`${pad(d.getHours())}:${pad(d.getMinutes())}`}
 if(!S.me&&KIOSK.on()&&(S.pickName||S.lockUser)&&!S.busy&&Date.now()-Math.max(lastAct,bIdle)>60000){S.pickName=false;S.lockUser=null;S.pin="";render()}},10000);
function boardHtml(c,tap){
 const act=tap==="exit"?'data-act="boardExit"':tap?'data-act="boardTap"':"";
 const d=new Date();const clock=`${pad(d.getHours())}:${pad(d.getMinutes())}`;
 if(c.none)return`<div class="board" ${act}><div class="b-head"><div><div class="b-clock">${clock}</div></div></div><div class="b-closed">Écran cuisine indisponible</div><div class="b-foot">${esc(c.err||"")} · touche l'écran pour te connecter</div></div>`;
 const L=listsFor(c),cur=curList(c,L);
 const tiles=L.map(l=>{const s=listState(c,l,cur);const rest=s.st.filter(x=>!x.done);const cls=s.done?"ok":(s.late||s.now)?"bad":"later";
  return`<div class="b-tile ${cls}"><div class="b-tt">${esc(l.nom)}</div><div class="b-n">${s.n}/${s.tot}</div><div class="b-due">${s.done?"Terminé":s.late?`EN RETARD · limite ${esc(hTxt(l.due))}`:`avant ${esc(hTxt(l.due))}`}</div>
  ${s.done||cls==="later"?"":`<ul>${rest.slice(0,7).map(x=>`<li>${esc(x.label)}${x.photo?" (photo)":""}</li>`).join("")}${rest.length>7?`<li>et ${rest.length-7} autres</li>`:""}</ul>`}
  <div class="b-who">${l.resp?esc(c.names[l.resp]||""):"Responsable pas désigné"}</div></div>`}).join("");
 const exp=(c.produits||[]).filter(p=>p.statut==="actif"&&p.dlc<c.k).length;
 const resp=cur&&cur.resp?c.names[cur.resp]||"?":"personne";
 return`<div class="board" ${act}><div class="b-head"><div><div class="b-clock">${clock}</div><div class="b-date">${esc(frDate(c.k,true))}</div></div>
 <div class="b-resp">${cur?`${esc(cur.nom)}<br>Responsable : <b>${esc(resp)}</b>`:L.length?"<b>Tout est fait</b>":""}</div></div>
 ${L.length?`<div class="b-grid">${tiles}</div>`:`<div class="b-closed">Fermé aujourd'hui</div>`}
 ${exp?`<div class="b-alert">${exp} produit${exp>1?"s":""} à DLC dépassée : à jeter maintenant</div>`:""}
 <div class="b-foot">${tap==="exit"?"Touche l'écran pour revenir à l'appli":tap?"Touche l'écran pour faire une tâche":"Écran cuisine"}${c.err?" · connexion perdue, affichage peut-être pas à jour":""}</div></div>`;
}
VIEWS.cuisine=()=>S.ready?boardHtml(ctxS(),"exit"):loading();
const _authView6=VIEWS.auth;
VIEWS.auth=()=>{
 if(KIOSK.on()&&!S.needsSetup&&!S.lockUser&&!S.pickName){
  if(!B||(B.k!==dkey()&&!bBusy)){if(!bBusy&&Date.now()-bTry>15000)setTimeout(boardFetch,0);if(!B)return`<div class="board" data-act="boardTap"><div class="b-closed">Chargement de l'écran cuisine…</div></div>`}
  return boardHtml(B,true);
 }
 const h=_authView6();
 return KIOSK.on()&&!S.lockUser?h.replace('<div class="auth" style="max-width:720px">','<div class="auth" style="max-width:720px"><button class="linkbtn" data-act="boardBack">← Écran cuisine</button>'):h;
};
const _lockNow6=lockNow;
lockNow=async function(){S.pickName=false;S.goList=null;S.goStep=null;S.goSkip=[];await _lockNow6();if(KIOSK.on())boardFetch()};
const _afterLogin6=afterLogin;
afterLogin=async function(){if(KIOSK.on()&&(!location.hash||location.hash==="#"||location.hash==="#accueil"))history.replaceState(null,"","#go");S.pickName=false;return _afterLogin6()};
let wl=null;
async function wake(){try{if("wakeLock" in navigator&&!wl&&document.visibilityState==="visible"){wl=await navigator.wakeLock.request("screen");wl.addEventListener("release",()=>{wl=null})}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&(KIOSK.on()||S.route==="cuisine"))wake()});
const _render6=render;
render=function(){
 const kiosk=(S.me&&S.route==="cuisine")||(!S.me&&KIOSK.on()&&!S.lockUser&&!S.pickName&&!S.needsSetup);
 document.body.classList.toggle("kiosk",!!kiosk);
 _render6();
 if(S.me&&S.route==="cuisine"){$("#top").hidden=true;$("#nav").hidden=true}
 if(S.me&&S.ready)decorate();
 if(KIOSK.on()||S.route==="cuisine")wake();
};
Object.assign(ACTS,{
 async kioskOn(b){
  b.disabled=true;
  try{const r=await rfn("board_token");if(!r||!r.token)throw new Error("Pas de code reçu");
   localStorage.setItem("jy-board",r.token);localStorage.setItem("jy-tablet","1");
   try{localStorage.setItem("jy-team",JSON.stringify(S.profiles.filter(x=>x.active).map(x=>({id:x.id,username:x.username,display_name:x.display_name}))))}catch(e){}
   B=null;toast("Écran cuisine activé : il s'affiche dès que la tablette se verrouille");render()}
  catch(e){toast("Activation impossible : "+(e.message||e));b.disabled=false}
 },
 kioskOff(){localStorage.removeItem("jy-board");B=null;toast("Écran cuisine désactivé sur cet appareil");render()}
});
const _plus6=VIEWS.plus;
VIEWS.plus=()=>{const h=_plus6();if(!S.isAdmin)return h;
 return h+`<section class="card"><div class="head"><h3>${ico("cuisine",18)} Écran cuisine permanent</h3><span class="pill ${KIOSK.on()?"ok":"neutral"}">${KIOSK.on()?"Activé":"Désactivé"}</span></div>
 <p class="sub mt0">Pour la tablette fixée en cuisine : elle affiche en grand ce qui reste à faire (rouge) et ce qui est fait (vert), avec le responsable du service. On touche l'écran, on choisit son prénom, on tape son code, et on arrive directement sur la tâche suivante. Laisse la tablette branchée.</p>
 ${KIOSK.on()?`<div class="btns"><a class="btn small" href="#cuisine">Voir l'écran</a><button class="btn small" data-act="lockNow">Verrouiller maintenant</button><button class="btn small" data-act="kioskOff">Désactiver sur cet appareil</button></div>`:`<button class="btn primary" data-act="kioskOn">Activer sur cette tablette</button>`}</section>`};

// ---------- réglages ----------
const TY6={check:"Case à cocher",photo:"Case + photo obligatoire",temp:"Température (°C)",sante:"Santé de l'équipe",temps:"Relevé des frigos",nett:"Tâches de nettoyage",dlc:"Contrôle des DLC",huile:"Huile de friture"};
function planningSection(c){
 const profs=S.profiles.filter(p=>p.active).sort((a,b)=>a.display_name.localeCompare(b.display_name,"fr"));
 const opt=sel=>`<option value="">— qui ? —</option>`+profs.map(p=>`<option value="${esc(p.id)}" ${p.id===sel?"selected":""}>${esc(p.display_name)}</option>`).join("");
 const H=c.horaires;
 return`<section class="card"><h3>Planning d'ouverture et responsables</h3>
 <p class="sub mt0">Coche les services ouverts. Le responsable reçoit les rappels de sa checklist. Si elle n'est toujours pas finie 30 min après l'heure limite, c'est toi qui es prévenu.</p>
 ${[1,2,3,4,5,6,0].map(d=>{const p=c.planning[String(d)];return`<div class="plan-row"><b>${esc(JOURS[d][0].toUpperCase()+JOURS[d].slice(1,3))}.</b>
  <div class="plan-svc"><label class="cbx"><input type="checkbox" id="pl-${d}-m" data-cfg="planning.${d}.midi" data-rr6="1" ${p.midi?"checked":""}>Midi</label>${p.midi?`<select id="pl-${d}-rm" data-cfg="planning.${d}.resp_midi" aria-label="Responsable midi">${opt(p.resp_midi)}</select>`:""}</div>
  <div class="plan-svc"><label class="cbx"><input type="checkbox" id="pl-${d}-s" data-cfg="planning.${d}.soir" data-rr6="1" ${p.soir?"checked":""}>Soir</label>${p.soir?`<select id="pl-${d}-rs" data-cfg="planning.${d}.resp_soir" aria-label="Responsable soir">${opt(p.resp_soir)}</select>`:""}</div></div>`}).join("")}
 <label class="f" style="margin-top:10px">Date d'ouverture du restaurant <span class="h">les rappels des checklists et le bilan du lundi démarrent ce jour-là ; avant, l'équipe peut s'entraîner sans rappel</span><input id="c-debut" type="date" data-cfg="debut" value="${esc(c.debut||"")}"></label>
 <div class="grid2" style="margin-top:10px">${[["midi_debut","Début du service midi"],["midi_fin","Fin du service midi"],["soir_debut","Début du service soir"],["soir_fin","Fin du service soir"]].map(([k,l])=>`<label class="f">${esc(l)}<input id="hr-${k}" type="time" data-cfg="horaires.${k}" value="${esc(H[k])}"></label>`).join("")}</div>
 <p class="sub mt0">Ouverture à finir avant le début du premier service · checklist de service avant la fin du service · fermeture 30 min après la fin du dernier service.</p></section>`;
}
function listesSection(c){
 return`<section class="card"><h3>Contenu des checklists</h3><p class="sub mt0">Une ligne = un écran pour l'équipe. « Relevé des frigos » et « Nettoyage » se déroulent frigo par frigo et tâche par tâche.</p>
 ${["ouverture","service","fermeture"].map(L=>`<h3 style="margin-top:14px">${L==="service"?"Service (midi et soir)":LNOM[L]}</h3>${c.listes[L].map((t,i)=>{const sys=SYS6.includes(t.type);
  return`<div class="ck-row"><input id="ck-${L}-${i}-n" type="text" data-cfg="listes.${L}.${i}.nom" value="${esc(t.nom)}" aria-label="Nom de la tâche">
  ${sys?`<span class="pill neutral">${esc(TY6[t.type])}</span>`:`<select id="ck-${L}-${i}-t" data-cfg="listes.${L}.${i}.type" data-rr6="1" aria-label="Type">${["check","photo","temp"].map(x=>`<option value="${x}" ${t.type===x?"selected":""}>${esc(TY6[x])}</option>`).join("")}</select>
  <select id="ck-${L}-${i}-f" data-cfg="listes.${L}.${i}.freq" aria-label="Fréquence">${[["jour","Chaque fois"],["semaine","1 fois par semaine"],["mois","1 fois par mois"]].map(([v,n])=>`<option value="${v}" ${(t.freq||"jour")===v?"selected":""}>${n}</option>`).join("")}</select>`}
  <button class="btn small danger" data-act="ckDel" data-l="${L}" data-i="${i}" aria-label="Supprimer">${ico("x",16)}</button>
  ${t.type==="temp"?`<div class="grid2"><label class="f">Minimum (°C)<input id="ck-${L}-${i}-mi" type="text" inputmode="decimal" data-cfg="listes.${L}.${i}.min" value="${esc(t.min??"")}"></label><label class="f">Maximum (°C) <span class="h">vide = pas de maximum</span><input id="ck-${L}-${i}-ma" type="text" inputmode="decimal" data-cfg="listes.${L}.${i}.max" value="${esc(t.max??"")}"></label></div>`:""}
  ${sys&&t.type!=="sante"?"":`<label class="f">Consigne affichée<input id="ck-${L}-${i}-a" type="text" data-cfg="listes.${L}.${i}.aide" value="${esc(t.aide||"")}"></label>`}</div>`}).join("")}
  <button class="btn small" data-act="ckAdd" data-l="${L}">Ajouter une tâche</button>`).join("")}</section>`;
}
function photosSection(c){
 return`<section class="card"><h3>Photos des équipements</h3><p class="sub mt0">La photo s'affiche à côté du nom pendant les relevés : plus d'erreur de frigo.</p>
 ${c.equipements.map(e=>`<div class="row"><img class="eqthumb" ${e.photo?`data-path="${esc(e.photo)}"`:""} alt=""><div class="grow"><div class="t">${esc(e.nom)}</div><div class="s">${e.photo?"Photo enregistrée":"Pas de photo"}</div></div><label class="btn small" for="eqp-${esc(e.id)}">${ico("cam",16)} ${e.photo?"Changer":"Photo"}</label><input id="eqp-${esc(e.id)}" type="file" accept="image/*" capture="environment" hidden data-eqphoto="${esc(e.id)}"></div>`).join("")}
 <h3 style="margin-top:14px">Preuve photo obligatoire (nettoyage)</h3>
 ${c.nettoyage.map((t,i)=>`<label class="cbx"><input type="checkbox" id="np-${i}" data-cfg="nettoyage.${i}.photo" ${t.photo?"checked":""}>${esc(t.nom)} <span class="sub">(${esc(String(FREQ[t.freq]||"").toLowerCase())})</span></label>`).join("")}</section>`;
}
const _reglages6=VIEWS.reglages;
VIEWS.reglages=()=>{
 let h=_reglages6();if(!S.isAdmin||!S.cfgDraft)return h;
 const c=full6(S.cfgDraft);
 h=h.replace(/<label class="f">(Températures du matin pas faites à|Températures du soir pas faites à|Nettoyage du jour pas validé à)<input[^>]*><\/label>/g,"");
 h=h.replace("<h3>Rappels (notifications)</h3>",`<h3>Rappels (notifications)</h3><p class="sub mt0">Les rappels des checklists partent tout seuls 15 min avant l'heure limite, au responsable du service, seulement les jours ouverts.</p>`);
 const i=h.indexOf("</section>");if(i>0)h=h.slice(0,i+10)+planningSection(c)+h.slice(i+10);
 return h.replace('<button class="btn primary block" data-act="saveCfg"',listesSection(c)+photosSection(c)+'<button class="btn primary block" data-act="saveCfg"');
};
Object.assign(ACTS,{
 ckAdd(b){S.cfgDraft.listes[b.dataset.l].push({id:"c"+uuid().slice(0,8),nom:"Nouvelle tâche",type:"check",aide:"",freq:"jour"});render()},
 ckDel(b){S.cfgDraft.listes[b.dataset.l].splice(Number(b.dataset.i),1);render()}
});
document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.rr6&&S.cfgDraft)render()});
const _saveCfg6=ACTS.saveCfg;
ACTS.saveCfg=async function(b){
 const c=S.cfgDraft;if(c){
  for(const L of ["ouverture","service","fermeture"])for(const t of c.listes[L]||[]){if(!String(t.nom||"").trim()){toast("Une tâche de checklist n'a pas de nom");return}
   if(t.type==="temp"&&isNaN(parseNum(t.min))&&isNaN(parseNum(t.max))){toast(`Indique un minimum ou un maximum pour « ${t.nom} »`);return}}
  for(const k of ["midi_debut","midi_fin","soir_debut","soir_fin"])if(toMin6(c.horaires[k])==null){toast("Vérifie les horaires des services");return}
 }
 return _saveCfg6(b);
};

// ---------- bilan de la semaine ----------
function weekStart(k){return addDays(k,-((kdate(k).getDay()+6)%7))}
async function bilLoad(from){
 if(S.bil.busy)return;S.bil.busy=true;const to=addDays(from,6);
 try{const rng=t=>fetchAll(()=>S.sb.from(t).select("*").gte("date",from).lte("date",to).order("at"));
  const [temps,nett,huile,recep,prods,refr,nc,chk]=await Promise.all(["temp_releves","nettoyage","huile","receptions","produits","refroidissements","non_conformites","checklist"].map(rng));
  S.bil.data={from,to,temps,nett,huile,recep,prods,refr,nc,chk};S.bil.err=null}
 catch(e){S.bil.err=from;toast(isNet(e)?"Pas de connexion":"Impossible de charger le bilan")}
 finally{S.bil.busy=false;render()}
}
function bilCompute(d){
 const C=cfg(),today=S.today,days=[];
 for(let k=d.from;k<=d.to;k=addDays(k,1)){
  const L=listsFor({k,cfg:C});
  days.push({k,lists:L.map(l=>{const f=d.chk.filter(r=>r.date===k&&r.liste===l.key&&r.statut==="fin").sort(byTs)[0];const due=toMin6(l.due);const future=k>today||(k===today&&nowMin6()<=due)||!C.debut||k<C.debut;
   return{...l,fin:f,st:f?(f.retard>0?"late":"ok"):future?"wait":"miss",avant:!C.debut||k<C.debut}})});
 }
 const P={};const add=(id,key)=>{if(!id)return;const o=P[id]=P[id]||{};o[key]=(o[key]||0)+1};
 d.temps.forEach(r=>add(r.by,"temps"));d.nett.filter(r=>r.fait).forEach(r=>add(r.by,"nett"));d.huile.forEach(r=>add(r.by,"huile"));
 d.recep.forEach(r=>add(r.by,"recep"));d.prods.forEach(r=>add(r.by,"prods"));d.refr.forEach(r=>add(r.by,"refr"));d.nc.forEach(r=>add(r.by,"nc"));
 d.chk.filter(r=>r.statut!=="fin").forEach(r=>add(r.by,"chk"));
 days.forEach(x=>x.lists.forEach(l=>{if(!l.resp||l.st==="wait")return;add(l.resp,"resp");add(l.resp,"resp_"+l.st)}));
 return{days,P};
}
VIEWS.bilan=()=>{
 if(!S.isAdmin)return`<h2>Bilan</h2><div class="card"><p class="mt0">Réservé au gérant.</p></div>`;
 const from=S.bil.from||weekStart(S.today);S.bil.from=from;const to=addDays(from,6);
 const nav=`<div class="head"><h2>Bilan de la semaine</h2></div><div class="btns"><button class="btn small" data-act="bilNav" data-v="-7">← Semaine d'avant</button><span class="sub" style="align-self:center">du ${esc(frDay(from))} au ${esc(frDay(to))}</span>${from<weekStart(S.today)?`<button class="btn small" data-act="bilNav" data-v="7">Semaine d'après →</button>`:""}</div>`;
 const d=S.bil.data;
 if(!d||d.from!==from){if(S.bil.err!==from&&!S.bil.busy)setTimeout(()=>bilLoad(from),0);return nav+(S.bil.err===from?`<div class="card"><p class="mt0">Chargement impossible. <button class="linkbtn" data-act="bilRetry">Réessayer</button></p></div>`:loading())}
 const R=bilCompute(d);
 const pill=l=>l.st==="ok"?`<span class="pill ok">${hm(tsOf(l.fin))}</span>`:l.st==="late"?`<span class="pill warn">+${l.fin.retard} min</span>`:l.st==="miss"?`<span class="pill bad">Pas faite</span>`:`<span class="pill neutral">${l.avant?"Avant l'ouverture":"À venir"}</span>`;
 const dayRows=R.days.map(x=>`<tr><td>${esc(frDate(x.k))}</td><td style="white-space:normal">${x.lists.length?x.lists.map(l=>`<div style="margin:2px 0">${esc(l.nom)} ${pill(l)} <span class="sub">${l.resp?esc(S.names[l.resp]||""):""}</span></div>`).join(""):'<span class="sub">Fermé</span>'}</td></tr>`).join("");
 const ids=Object.keys(R.P).sort((a,b)=>String(S.names[a]||"").localeCompare(String(S.names[b]||""),"fr"));
 const v=(o,k)=>o[k]||0;
 const people=ids.map(id=>{const o=R.P[id];return`<tr><td><b>${esc(S.names[id]||"?")}</b></td><td class="c">${v(o,"resp")?`${v(o,"resp_ok")} à l'heure${v(o,"resp_late")?` · <b style="color:var(--warn)">${v(o,"resp_late")} en retard</b>`:""}${v(o,"resp_miss")?` · <b style="color:var(--bad)">${v(o,"resp_miss")} pas faite${v(o,"resp_miss")>1?"s":""}</b>`:""}`:"—"}</td><td class="c">${v(o,"temps")}</td><td class="c">${v(o,"nett")}</td><td class="c">${v(o,"chk")}</td><td class="c">${v(o,"recep")}</td><td class="c">${v(o,"prods")}</td><td class="c">${v(o,"nc")}</td></tr>`}).join("");
 const photos=[...d.nett.filter(r=>r.fait),...d.chk].filter(r=>(r.photos||[]).length).sort(byTs).reverse().slice(0,24);
 const tot=R.days.reduce((a,x)=>{x.lists.forEach(l=>a[l.st]=(a[l.st]||0)+1);return a},{});
 const C6=cfg();
 return nav+(C6.debut?"":`<div class="banner">Date d'ouverture pas encore indiquée (Réglages → Planning) : pas de rappel ni de bilan par mail d'ici là.</div>`)+`<section class="card"><div class="head"><h3>Checklists</h3><span class="sub">${tot.ok||0} à l'heure · ${tot.late||0} en retard · ${tot.miss||0} pas faites</span></div><div class="tablewrap"><table><tbody>${dayRows}</tbody></table></div></section>
 <section class="card"><h3>Qui a fait quoi</h3><div class="tablewrap"><table><thead><tr><th>Personne</th><th class="c">Checklists dont responsable</th><th class="c">Relevés T°</th><th class="c">Nettoyage</th><th class="c">Autres tâches</th><th class="c">Réceptions</th><th class="c">Produits tracés</th><th class="c">Écarts signalés</th></tr></thead><tbody>${people||`<tr><td colspan="8" class="sub">Aucune saisie cette semaine.</td></tr>`}</tbody></table></div></section>
 ${photos.length?`<section class="card"><h3>Preuves photo</h3><div class="photo-grid">${photos.map(r=>`<a target="_blank" rel="noopener" title="${esc((r.tache_nom||"")+" · "+frDay(r.date)+" · "+(S.names[r.by]||""))}"><img data-path="${esc(r.photos[0])}" alt="${esc(r.tache_nom||"")}" loading="lazy"></a>`).join("")}</div></section>`:""}
 <section class="card"><p class="sub mt0">Ce bilan t'est envoyé par mail chaque lundi matin (semaine précédente), à toi seul.</p><button class="btn" data-act="bilMail" ${RO()}>M'envoyer ce bilan par mail maintenant</button></section>`;
};
Object.assign(ACTS,{
 bilNav(b){S.bil.from=addDays(S.bil.from||weekStart(S.today),Number(b.dataset.v));S.bil.err=null;render()},
 bilRetry(){S.bil.err=null;render()},
 async bilMail(b){await busy(b,async()=>{try{const r=await rfn("bilan",{from:S.bil.from});toast(r&&r.ok?"Bilan envoyé sur ta boîte mail":"Envoi impossible")}catch(e){toast(e.message||"Envoi impossible")}})}
});

// ---------- rappel produit ----------
const _reg6=VIEWS.registres;
VIEWS.registres=()=>{
 const h=_reg6();
 const R=S.rq;
 const res=R?`<div style="margin-top:10px">${R.recep.length||R.prods.length?"":`<p class="sub mt0">Rien trouvé pour « ${esc(R.term)} » sur les 6 derniers mois.</p>`}
  ${R.recep.map(r=>`<div class="row"><span class="stripe warn"></span><div class="grow"><div class="t">Reçu le ${esc(frDate(r.date))} · ${esc(r.fournisseur||"")}</div><div class="s">${esc(r.produits||"")} · ${who(r.by)}</div>${(r.photos||[]).length?`<div class="photo-grid" style="margin-top:6px">${r.photos.map(p=>`<a target="_blank" rel="noopener"><img data-path="${esc(p)}" alt="Étiquette" loading="lazy"></a>`).join("")}</div>`:""}</div></div>`).join("")}
  ${R.prods.map(p=>`<div class="row"><span class="stripe ${p.statut==="actif"?"bad":"ok"}"></span><div class="grow"><div class="t">${esc(p.nom)}${p.lot?` · lot ${esc(p.lot)}`:""}</div><div class="s">${esc(frDate(p.date))} · DLC ${esc(frDate(p.dlc))} · ${p.statut==="actif"?"<b>ENCORE EN STOCK</b>":p.statut==="jete"?"jeté":"utilisé"}</div></div></div>`).join("")}
  <div class="banner info" style="margin-top:10px;white-space:pre-line">1. Isole le produit : sac fermé, étiquette « NE PAS UTILISER ».
2. Ne sers plus aucun plat qui le contient.
3. Appelle le fournisseur : reprise ou destruction (garde le bon).
4. Enregistre le retrait ci-dessous.
5. Si des clients en ont mangé et sont malades : préviens la DDPP.</div>
  <button class="btn primary" data-act="rqNc">Enregistrer le retrait</button></div>`:"";
 const card=`<section class="card"><h3>Alerte ou rappel produit</h3><p class="sub mt0">Un fournisseur ou RappelConso annonce un rappel : cherche le produit, le fournisseur ou le n° de lot.</p>
 <div style="display:flex;gap:8px"><input id="rq" type="text" data-draft="rq" value="${esc(D("rq",""))}" placeholder="ex. poulet, Nomie, lot 2411" style="flex:1"><button class="btn primary" data-act="rqGo" ${RO()}>Chercher</button></div>${res}</section>`;
 const i=h.indexOf('<section class="card">');return i>=0?h.slice(0,i)+card+h.slice(i):h+card;
};
Object.assign(ACTS,{
 async rqGo(b){
  const term=String(D("rq","")).trim().replace(/[,()%*\\]/g," ").trim();if(term.length<2){toast("Tape au moins 2 lettres");return}
  await busy(b,async()=>{try{const from=addDays(S.today,-183),pat=`%${term}%`;
   const [recep,prods]=await Promise.all([
    q(S.sb.from("receptions").select("*").gte("date",from).or(`produits.ilike.${pat},fournisseur.ilike.${pat}`).order("at",{ascending:false}).limit(50)),
    q(S.sb.from("produits").select("*").gte("date",from).or(`nom.ilike.${pat},lot.ilike.${pat}`).order("at",{ascending:false}).limit(50))]);
   S.rq={term,recep,prods}}catch(e){toast(isNet(e)?"Pas de connexion":"Recherche impossible")}});
 },
 rqNc(){const R=S.rq;if(!R)return;
  openSheet(`<h3>Enregistrer le retrait</h3><p class="mt0">Rappel « ${esc(R.term)} » : ${R.recep.length} réception(s), ${R.prods.filter(p=>p.statut==="actif").length} produit(s) encore en stock.</p><label class="f">Ce qui a été fait<input id="rq-a" type="text" placeholder="ex. 2 sachets isolés, repris par le fournisseur le 04/12"></label><div class="btns"><button class="btn primary" data-act="rqNcOk">Enregistrer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async rqNcOk(b){const R=S.rq;const a=$("#rq-a").value.trim();if(!a){toast("Indique ce qui a été fait");return}b.disabled=true;
  try{await addNc("Retrait / rappel",`Rappel « ${R.term} » : ${R.recep.length} réception(s), ${R.prods.filter(p=>p.statut==="actif").length} produit(s) en stock`,a);closeSheet();toast("Retrait enregistré dans les non-conformités");render()}catch(e){toast(errMsg(e));b.disabled=false}}
});

// ---------- origine des viandes ----------
const _allerg6=VIEWS.allergenes;
VIEWS.allergenes=()=>{
 let h=_allerg6();if(!S.ready)return h;
 const ed=S.draft.platEdit;
 if(S.isAdmin)h=h.replace('<div class="al">',`<label class="f">Origine de la viande <span class="h">obligatoire si le plat contient du bœuf, porc, volaille ou agneau achetés crus</span><input id="pl-o" type="text" data-draft="pl.o" value="${esc(D("pl.o",ed?ed.origine||"":""))}" placeholder="ex. Poulet : élevé et abattu en France"></label><div class="al">`);
 const pl=S.plats.slice().sort((a,b)=>a.nom.localeCompare(b.nom,"fr"));
 const card=`<section class="card"><div class="head"><h3>Origine des viandes</h3><span class="sub">imprimée avec le tableau</span></div>
 ${pl.length?pl.map(p=>`<div class="row"><div class="grow"><div class="t">${esc(p.nom)}</div><div class="s">${p.origine?esc(p.origine):"Pas de viande indiquée"}</div></div></div>`).join(""):`<p class="sub mt0">Aucun plat.</p>`}
 <p class="sub mt0">Mention obligatoire depuis février 2025 pour les viandes achetées crues : « Origine : France » ou « Élevé et abattu en : … ».</p></section>`;
 return h+card;
};
const _savePlat6=ACTS.savePlat;
ACTS.savePlat=async function(b){
 const ed=S.draft.platEdit;const nom=String(D("pl.n",ed?ed.nom:"")).trim();const orig=String(D("pl.o",ed?ed.origine||"":"")).trim();
 const before=new Set(S.plats.map(p=>p.id));
 await _savePlat6(b);
 if(S.draft.platEdit)return;
 const p=ed&&ed.id?S.plats.find(x=>x.id===ed.id):S.plats.find(x=>!before.has(x.id)&&x.nom===nom);
 if(!p||(p.origine||"")===orig)return;
 try{const {error}=await S.sb.from("plats").update({origine:orig}).eq("id",p.id);if(error)throw error;p.origine=orig;render()}catch(e){toast("Origine non enregistrée : "+errMsg(e))}
};
exportAllergenes=async function(){
 if(!S.plats.length){toast("Aucun plat à exporter");return}
 try{
  const jsPDF=await loadPdf();const doc=new jsPDF({orientation:"landscape",unit:"mm",format:"a4"});
  doc.setFontSize(16);doc.text(`Allergènes et origine des viandes - ${plain(cfg().nom)}`,14,16);
  doc.setFontSize(9);doc.text("Règlement (UE) n° 1169/2011 et décret n° 2002-1465 modifié. Pour toute question, adressez-vous à l'équipe.",14,22);
  const plats=S.plats.slice().sort((a,b)=>a.nom.localeCompare(b.nom,"fr"));
  doc.autoTable({head:[["Plat",...ALLERGENES]],body:plats.map(p=>[plain(p.nom),...ALLERGENES.map(a=>(p.allergenes||[]).includes(a)?"X":"")]),startY:27,styles:{fontSize:7.5,halign:"center",cellPadding:1.5},columnStyles:{0:{halign:"left",cellWidth:48,fontStyle:"bold"}},headStyles:{fillColor:[23,96,61],fontSize:7}});
  const og=plats.filter(p=>p.origine);
  if(og.length){let y=doc.lastAutoTable.finalY+10;if(y>170){doc.addPage();y=18}
   doc.setFontSize(13);doc.text("Origine des viandes",14,y);
   doc.autoTable({head:[["Plat","Origine"]],body:og.map(p=>[plain(p.nom),plain(p.origine)]),startY:y+3,styles:{fontSize:10,cellPadding:2},columnStyles:{0:{cellWidth:70,fontStyle:"bold"}},headStyles:{fillColor:[23,96,61]}})}
  download(`Allergenes_et_origine_${(cfg().nom||"").replace(/[^\wÀ-ÿ-]+/g,"_")}.pdf`,doc.output("blob"));
 }catch(e){console.error(e);toast("Export impossible, réessaie")}
};

// ---------- procédures ----------
if(typeof PROCS!=="undefined"){
 PROCS.go=["Checklists : comment ça marche",`• Le matin : « Ouverture ». Pendant chaque service : « Service ». Le soir : « Fermeture ».
• Une tâche par écran. Fais-la, puis touche le gros bouton. Elle passe au vert.
• Tant qu'une tâche est rouge, la checklist n'est pas finie et le responsable reçoit un rappel. 30 min après l'heure limite, le gérant est prévenu.
• Valeur hors norme : l'appli te demande ce que tu as fait. Choisis la réponse : c'est enregistré automatiquement.
• Photo obligatoire (hotte, sol, bac à graisse) : la photo doit montrer que c'est propre.
• « Plus tard » : la tâche reste rouge, elle revient à la fin.
• Malade (diarrhée, vomissements, fièvre) ou plaie aux mains : préviens le responsable AVANT de toucher les aliments. Il te met à un autre poste ou te renvoie chez toi (obligation légale).`];
}
