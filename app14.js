"use strict";
// Jamrock Yard HACCP : corrections de pointage tracées et oublis signalés par l'équipe, effectif voulu par service,
// coût salarial estimé de la semaine, publication du planning, export paie mensuel (Excel)

// ---------- 0. outils ----------
const nameOf14=u=>(S.names&&S.names[u])||(S.profiles.find(p=>p.id===u)||{}).display_name||"?";
const tsOf14=(d,t,next)=>{const [h,m]=String(t).split(":").map(Number);const x=kdate(d);x.setHours(h,m,0,0);if(next)x.setDate(x.getDate()+1);return x};
const minOf14=(ts,d)=>Math.round((Date.parse(ts)-kdate(d).getTime())/60000);
const dec14=min=>Math.round(min/60*100)/100;
const eur14=n=>Math.round(n).toLocaleString("fr-FR")+" €";
const frDT14=ts=>`${frDay(dkey(new Date(ts))).slice(0,5)} à ${hm(ts)}`;
const clamp14=(v,a,b)=>Math.max(a,Math.min(b,v));
const hs14=h=>({t10:clamp14(h-35,0,4),t20:clamp14(h-39,0,4),t50:Math.max(0,h-43)});
const pplPub14=days=>{const k=S.pl12.all;S.pl12.all=false;try{return people12(days,false)}finally{S.pl12.all=k}};

(function(){const st=document.createElement("style");st.textContent=`
.ef14{display:inline-block;padding:1px 6px;border-radius:6px;white-space:nowrap}
.ef14.lo{background:#fde2e1;color:#9b1c1c;font-weight:700}.ef14.ok{background:#dff3e7;color:#14532d}
.g12 td.up14{outline:2px dashed #3b7ddd;outline-offset:-3px}
.pb14{display:flex;align-items:center;gap:10px;border-radius:12px;padding:10px 12px;margin:8px 0;border:1px solid var(--line)}
.pb14 b{display:block}.pb14 small{color:var(--muted)}
.pb14.draft{background:#fff6e0;border-color:#efc35c}.pb14.chg{background:#e8f0ff;border-color:#9db9f0}.pb14.ok{background:#e9f6ee;border-color:#a9dcbc}
.ks14{margin:6px 0 2px;font-size:14px}.ks14 b{font-size:16px}
.g12 .t12 small.k14{display:block;color:var(--muted);font-weight:600;font-size:11.5px}
.mo14{display:block;font-style:normal;font-size:11px;font-weight:700;color:#2f6fdd;margin-top:2px}
.lo14{margin:8px 0;padding:10px 12px;border-radius:12px;background:#fdecec;border:1px solid #f3b9b9;font-size:14px}
.cr14{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:10px;margin-top:10px}
.cr14 label.f{flex:1;min-width:120px;margin:0}.cr14 .o14{flex-basis:100%;font-size:12px;color:var(--muted)}
.cr14.del{opacity:.55}.cr14.del .o14{text-decoration:line-through}
.pn14{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;color:inherit;background:#e8f0ff;border:1px solid #9db9f0;border-radius:14px;padding:12px 14px;margin:0 0 12px;cursor:pointer}
.pn14 b{display:block}.pn14 small{color:var(--muted)}
.ds14{border-radius:14px;padding:12px 14px;margin:0 0 12px;border:1px solid var(--line);background:var(--surface)}
.ds14.warn{background:#fff6e0;border-color:#efc35c}.ds14 b{display:block}.ds14 .s{color:var(--muted);font-size:13px}
.lk14{display:inline-block;margin:0 0 12px;background:none;border:0;padding:4px 0;font:inherit;color:var(--accent);font-weight:600;text-decoration:underline;cursor:pointer}
table.bs14{border-collapse:collapse;width:100%;font-size:13px}.bs14 th,.bs14 td{padding:3px;text-align:center}.bs14 th{font-weight:600;color:var(--muted)}
.bs14 input{width:100%;min-width:0;text-align:center;padding:8px 2px}
.np14w{text-align:center;padding:22px}
.h8d>.grow{flex:1 1 auto}
@media print{.k14,.pb14,.ks14,.lo14{display:none!important}}
`;document.head.appendChild(st)})();

// ---------- traductions (équipe) ----------
Object.assign(EN9,{"J'ai oublié de pointer":"I forgot to clock in or out","Indique tes vrais horaires. Le gérant vérifie et corrige.":"Enter your real hours. The manager checks and fixes them.",
 "Jour":"Day","Arrivée":"Arrival","Départ":"Departure","Ce qui s'est passé (facultatif)":"What happened (optional)","Envoyer au gérant":"Send to the manager","Annuler":"Cancel",
 "Envoyé au gérant":"Sent to the manager","Planning pas encore publié":"Schedule not published yet",
 "Le gérant n'a pas encore publié cette semaine. Tu le verras ici dès qu'il est prêt.":"The manager hasn't published this week yet. You'll see it here as soon as it's ready.",
 "Planning indisponible pour l'instant (pas de réseau ?)":"Schedule unavailable right now (no network?)","Modifié":"Changed","Touche pour voir tes horaires":"Tap to see your hours",
 "Signaler l'heure de départ":"Report your departure time","Indique au moins une heure":"Enter at least one time","Jour trop ancien (31 jours maximum)":"Too long ago (31 days max)",
 "Le départ doit être après l'arrivée (ou le lendemain)":"Departure must be after arrival","Pas de date dans le futur":"No future date","Envoi impossible, réessaie":"Couldn't send, try again",
 "En attente de validation par le gérant":"Waiting for the manager to approve","Effectif voulu par service":"Staff needed per service"});
EN9R.push([/^Départ pas pointé le (.+)$/,"Departure not clocked on $1"],[/^Arrivée à (.+) : indique l'heure de ton départ\.$/,"Arrived at $1: enter your departure time."],
 [/^Oubli signalé pour le (.+)$/,"Missed clock-in reported for $1"],[/^Oubli du (.+) refusé$/,"Report for $1 declined"],
 [/^Nouveau planning : semaine du (.+)$/,"New schedule: week of $1"],[/^Planning modifié : semaine du (.+)$/,"Schedule changed: week of $1"]);

// ---------- 1. pointages annulés : jamais effacés, simplement ignorés ----------
const _hp14=h8Periods;
h8Periods=function(rows){return _hp14((rows||[]).filter(r=>!r.annule))};
ptVerify8=async function(){
 const st=S.pt8;if(!st||st.busy)return;
 st.busy=true;st.err="";ptShow8();
 let tc=null;
 try{
  tc=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"jy-pointage"}});
  const {error}=await tc.auth.signInWithPassword({email:st.u.username+"@"+DOMAIN,password:st.pin});
  if(error){if(isNet(error)||error.status===429)throw error;throw Object.assign(new Error("pin"),{k:"pin"})}
  const {data,error:e2}=await tc.from("pointage").select("type,ts").eq("user_id",st.u.id).eq("annule",false).order("ts",{ascending:false}).limit(5);
  if(e2)throw e2;
  const l=lastOf8(data);
  st.type=isIn8(l)?"out":"in";st.since=st.type==="out"?l.ts:null;st.tc=tc;tc=null;
  const left=st.type==="out"?pendingCheck8(st.u.id):0;
  if(left){st.step="check";st.left=left;st.busy=false;ptShow8();return}
  st.busy=false;await ptRecord8();
 }catch(e){
  if(tc)tc.auth.signOut({scope:"local"}).catch(()=>{});
  if(S.pt8!==st)return;
  st.busy=false;st.pin="";st.err=ptErr8(e);ptShow8();
 }
};

// ---------- 2. données : oublis signalés, coûts, publications ----------
S.dem14={mine:[],pend:[]};S.rh14=null;S.rhD14=null;S.pub14={};S.c14=null;S.px14=null;
async function loadDem14(){
 if(!S.me)return;
 try{
  if(S.isAdmin){const {data,error}=await S.sb.from("pointage_demande").select("*").eq("statut","attente").order("at").limit(200);if(error)throw error;S.dem14.pend=data||[]}
  const {data,error}=await S.sb.from("pointage_demande").select("*").eq("user_id",S.me.id).gte("jour",addDays(S.today,-35)).order("at",{ascending:false}).limit(50);if(error)throw error;S.dem14.mine=data||[];
 }catch(e){}
}
async function loadRh14(){try{const {data,error}=await S.sb.from("rh_conf").select("data").eq("id","couts").maybeSingle();if(error)throw error;S.rh14=(data&&data.data)||{}}catch(e){if(!S.rh14)S.rh14=null}}
async function loadPub14(wk){
 try{const {data,error}=await S.sb.from("planning_pub").select("id,semaine,snap,chg,n,at").eq("id",wk).maybeSingle();if(error)throw error;S.pub14[wk]=data||null}
 catch(e){if(!S.pub14[wk])S.pub14[wk]=undefined}
}
const _pl14=plLoad10;
plLoad10=async function(wk){await Promise.all([_pl14(wk),loadPub14(wk)])};
const _load14=loadAll;
loadAll=async function(){
 await _load14();
 if(!S.me)return;
 try{const {data,error}=await S.sb.from("pointage").select("id,user_id,type,ts,source").eq("user_id",S.me.id).eq("annule",false).order("ts",{ascending:false}).limit(5);if(!error)S.ptMine=lastOf8(data)}catch(e){}
 await Promise.all([loadDem14(),S.isAdmin?loadRh14():null]);
};

// ---------- 3. l'équipe voit seulement le planning publié ----------
function pubCell14(uid,d){const P=S.pub14[weekStart(d)];if(!P)return null;return((P.snap||{})[uid]||{})[d]||{t:"",p:"",a:""}}
const _pc14=plCell12;
plCell12=function(uid,d){
 if(S.isAdmin)return _pc14(uid,d);
 const x=pubCell14(uid,d)||{t:"",p:"",a:""},P=S.pub14[weekStart(d)];
 return{t:x.t||"",sg:x.a?[]:(parsePl9(x.t)||[]),poste:x.p||"",abs:x.a||"",mod:false,chg:!!(P&&(P.chg||[]).includes(uid+"|"+d))};
};
const _pt14=plTxt10;
plTxt10=function(uid,d){if(S.isAdmin)return _pt14(uid,d);const x=pubCell14(uid,d);return{t:x&&!x.a?x.t||"":"",mod:false}};
const _b14=blocks13;
blocks13=function(uid,c,adm){const h=_b14(uid,c,adm);return !adm&&c.chg?h+`<em class="mo14">Modifié</em>`:h};
const key14=c=>c.abs?"a:"+c.abs:c.sg.length?fmtSg13(c.sg)+"|"+(c.poste||""):"";
const skey14=x=>!x?"":x.a?"a:"+x.a:x.t?(normPl10(x.t)||x.t)+"|"+(x.p||""):"";
function snap14(ppl,days){const o={};for(const u of ppl)for(const d of days){const c=plCell12(u.id,d),k=key14(c);if(!k)continue;(o[u.id]=o[u.id]||{})[d]=c.abs?{t:"",p:"",a:c.abs}:{t:fmtSg13(c.sg),p:c.poste||"",a:""}}return o}
function diff14(ppl,days,snap){
 const us=[...new Set([...ppl.map(p=>p.id),...Object.keys(snap||{})])],out=[];
 for(const u of us)for(const d of days){if(key14(plCell12(u,d))!==skey14(((snap||{})[u]||{})[d]))out.push(u+"|"+d)}
 return out;
}
const seenGet14=()=>{try{return JSON.parse(localStorage.getItem("jy-pub-"+(S.me&&S.me.id))||"{}")||{}}catch(e){return{}}};
const seenSet14=(wk,at)=>{try{const o=seenGet14();if(o[wk]===at)return;o[wk]=at;localStorage.setItem("jy-pub-"+S.me.id,JSON.stringify(o))}catch(e){}};
function pubNews14(){
 if(!S.me||S.isAdmin)return"";const o=seenGet14(),w0=weekStart(S.today);
 return[w0,addDays(w0,7)].map(wk=>{const P=S.pub14[wk];if(!P||o[wk]===P.at)return"";
  return`<button class="pn14" data-act="pn14" data-w="${wk}">${ico("cal",24)}<span class="grow"><b>${P.n>1?"Planning modifié":"Nouveau planning"} : semaine du ${esc(frDay(wk).slice(0,5))}</b><small>Touche pour voir tes horaires</small></span><span class="chev">${ico("chev",18)}</span></button>`}).join("");
}
ACTS.pn14=function(b){S.pl10.from=b.dataset.w;S.pl12.sx=null;location.hash="planning"};

// ---------- 4. accueil équipe : oubli de pointage ----------
function homeDem14(){
 const M=S.dem14.mine||[],l=S.ptMine,out=[];
 if(l&&l.type==="in"&&Date.now()-Date.parse(l.ts)>PT_MAX8){const d=lk8(l.ts);
  if(!M.some(x=>x.jour===d&&x.statut==="attente"))out.push(`<div class="ds14 warn"><b>Départ pas pointé le ${esc(frDate(d))}</b><div class="s">Arrivée à ${esc(hm(l.ts))} : indique l'heure de ton départ.</div><div class="btns" style="margin-top:8px"><button class="btn small primary" data-act="pd14" data-d="${d}" data-a="${esc(hm(l.ts))}">Signaler l'heure de départ</button></div></div>`)}
 for(const x of M){
  if(x.statut==="attente")out.push(`<div class="ds14"><b>Oubli signalé pour le ${esc(frDate(x.jour))}</b><div class="s">${esc([x.arrivee,x.depart].filter(Boolean).join(" → "))} · En attente de validation par le gérant</div></div>`);
  else if(x.statut==="refus"&&Date.now()-Date.parse(x.traite_at||x.at)<7*864e5)out.push(`<div class="ds14 warn"><b>Oubli du ${esc(frDate(x.jour))} refusé</b>${x.reponse?`<div class="s">${esc(x.reponse)}</div>`:""}</div>`);
 }
 return pubNews14()+out.join("")+`<button class="lk14" data-act="pd14">J'ai oublié de pointer</button>`;
}
const _home14=home8;
home8=function(){
 let h=_home14();if(!S.me||TAB.on())return h;
 const x=S.isAdmin?"":homeDem14();
 return x&&h.includes('<div class="g8">')?h.replace('<div class="g8">',x+'<div class="g8">'):h;
};
ACTS.pd14=function(b){
 const d=(b&&b.dataset.d)||S.today,a=(b&&b.dataset.a)||"";
 openSheet(`<h3>J'ai oublié de pointer</h3><p class="sub mt0">Indique tes vrais horaires. Le gérant vérifie et corrige.</p>
 <label class="f">Jour<input id="pd14-d" type="date" value="${esc(d)}" max="${esc(S.today)}" min="${esc(addDays(S.today,-31))}"></label>
 <div class="grid2"><label class="f">Arrivée<input id="pd14-a" type="time" value="${esc(a)}"></label><label class="f">Départ<input id="pd14-b" type="time" value=""></label></div>
 <label class="f">Ce qui s'est passé (facultatif)<input id="pd14-n" type="text" maxlength="200" autocomplete="off"></label>
 <div class="btns"><button class="btn primary" data-act="pd14Ok">Envoyer au gérant</button><button class="btn" data-act="closeSheet">Annuler</button></div>`);
};
ACTS.pd14Ok=async function(b){
 const d=$("#pd14-d").value,a=$("#pd14-a").value,z=$("#pd14-b").value,n=$("#pd14-n").value.trim();
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){toast("Indique le jour");return}
 if(d>S.today){toast("Pas de date dans le futur");return}
 if(d<addDays(S.today,-31)){toast("Jour trop ancien (31 jours maximum)");return}
 if(!a&&!z){toast("Indique au moins une heure");return}
 if(a&&z&&a===z){toast("Le départ doit être après l'arrivée (ou le lendemain)");return}
 await busy(b,async()=>{try{
  const {error}=await S.sb.from("pointage_demande").insert({user_id:S.me.id,jour:d,arrivee:a||"",depart:z||"",note:n,statut:"attente"});if(error)throw error;
  closeSheet();toast("Envoyé au gérant");await loadDem14();render();
 }catch(x){toast(isNet(x)?"Envoi impossible, réessaie":errMsg(x))}});
};

// ---------- 5. accueil gérant : oublis à valider ----------
const _watch14=watch10;
watch10=function(){
 let h=_watch14();const n=(S.dem14.pend||[]).length;if(!n)return h;
 const row=`<a class="row" href="#heures"><span class="stripe warn"></span><div class="grow"><div class="t">${n} oubli${n>1?"s":""} de pointage signalé${n>1?"s":""}</div><div class="s">À valider dans Heures</div></div><span class="chev">${ico("chev",18)}</span></a>`;
 return h?h.replace('<section class="card flat w10">','<section class="card flat w10">'+row):`<h3 class="sec8">À surveiller</h3><section class="card flat w10">${row}</section>`;
};

// ---------- 6. écran Heures : corriger, valider les oublis ----------
const _tm14=tm8;
VIEWS.heures=()=>{
 if(!S.ready)return loading();
 const H=S.h8;if(!H.from)H.from=weekStart(S.today);
 if(H.rows===null){setTimeout(h8Load,0);return`<div class="head"><h2>Heures</h2></div>`+loading()}
 if(!(H.from in S.pl10.weeks)&&!S.pl10.loadingH){S.pl10.loadingH=true;plLoad10(H.from).finally(()=>{S.pl10.loadingH=false;queueRender()})}
 const W=heuresWeek9(),to=addDays(H.from,6),L=cfg().limites,adm=S.isAdmin;
 const iss=[];
 for(const w of W)for(const d of Object.keys(w.days).sort()){const x=w.days[d];
  for(const p of x.ps){if(p.flag==="depart")iss.push([w.u,d,`départ non pointé (arrivée ${hm(p.a.ts)})`]);else if(p.flag==="arrivee")iss.push([w.u,d,`arrivée non pointée (départ ${hm(p.b.ts)})`])}
  if(x.al.includes("absent ?"))iss.push([w.u,d,"prévu au planning, aucun pointage"])}
 const pend=adm?(S.dem14.pend||[]):[];
 const corr=(u,d)=>adm?`<button class="btn small" data-act="c14" data-u="${esc(u)}" data-d="${d}">Corriger</button>`:"";
 const demC=pend.length?`<section class="card flat"><div class="row"><h3>Oublis signalés par l'équipe</h3></div>${pend.map(x=>`<div class="row"><span class="stripe warn"></span><div class="grow"><div class="t">${esc(nameOf14(x.user_id))} · ${esc(frDate(x.jour))}</div><div class="s">${esc([x.arrivee?"arrivée "+x.arrivee:"",x.depart?"départ "+x.depart:""].filter(Boolean).join(" · "))}${x.note?` · « ${esc(x.note)} »`:""}</div></div><div class="btns" style="margin:0"><button class="btn small primary" data-act="c14" data-u="${esc(x.user_id)}" data-d="${esc(x.jour)}" data-dem="${esc(x.id)}">Valider</button><button class="btn small" data-act="dem14No" data-id="${esc(x.id)}">Refuser</button></div></div>`).join("")}</section>`:"";
 const issC=iss.length?`<section class="card flat"><div class="row"><h3>À corriger (${iss.length})</h3></div>${iss.map(([u,d,t])=>`<div class="row"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(nameOf14(u))} · ${esc(frDate(d))}</div><div class="s">${esc(t)}</div></div>${corr(u,d)}</div>`).join("")}</section>`:"";
 const cards=W.map(w=>`<section class="card flat"><div class="row"><div class="grow"><h3>${esc(w.name)}</h3><div class="s">prévu ${fmtDur8(w.prev)} · écart ${dsg9(w.tot-w.prev)}${w.over?` · <b style="color:var(--bad)">plus de ${L.semaine} h sur la semaine</b>`:""}</div></div><b style="font-size:18px">${fmtDur8(w.tot)}</b></div>
  ${Object.keys(w.days).sort().map(d=>{const x=w.days[d];return`<div class="h8d"><div class="grow"><div class="t" style="font-weight:600">${esc(frDate(d))}</div><div class="s">${x.ps.length?x.ps.map(_tm14).join("<br>"):"Pas de pointage"}</div>
   ${x.pv.length?`<div class="prv9">prévu ${x.pv.map(p=>minTxt9(p[0])+" → "+minTxt9(p[1])).join(" · ")} (${fmtDur8(x.pm)})</div>`:""}${x.al.map(a=>`<span class="alert9">${esc(a)}</span>`).join("")}</div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><b>${fmtDur8(x.ms)}</b>${corr(w.u,d)}</div></div>`}).join("")}</section>`).join("");
 return`<div class="head"><div><h2>Heures</h2><div class="sub">Semaine du ${esc(frDay(H.from).slice(0,5))} au ${esc(frDay(to).slice(0,5))}</div></div></div>
 <div class="btns"><button class="btn small" data-act="h8Wk" data-v="-7">← Semaine d'avant</button>${H.from!==weekStart(S.today)?`<button class="btn small" data-act="h8Wk" data-v="0">Cette semaine</button><button class="btn small" data-act="h8Wk" data-v="7">Semaine d'après →</button>`:""}</div>
 ${H.err?`<div class="banner bad">${esc(H.err)}</div>`:""}
 ${demC}${issC}
 ${cards||`<section class="card"><p class="mt0 sub">Aucun pointage ni horaire prévu cette semaine.</p></section>`}
 <section class="card"><p class="mt0 sub">Pointé = heures réelles (code employé, heure du serveur). Prévu = planning de la semaine. Une correction n'efface jamais le pointage d'origine : il est annulé avec le motif, et la nouvelle heure est marquée d'une *. Alertes : plus de ${L.jour} h dans la journée, amplitude de plus de ${L.amplitude} h, moins de ${L.repos} h de repos, plus de ${L.semaine} h dans la semaine.</p>
 <div class="btns">${adm?`<button class="btn" data-act="h8Fix">Ajouter des heures</button>`:""}<button class="btn" data-act="h8Csv" ${W.length?"":"disabled"}>Exporter la semaine (CSV)</button>${adm?`<button class="btn primary" data-act="px14">Export paie du mois (Excel)</button>`:""}<a class="btn" href="#planning">Planning</a></div></section>`;
};

// feuille de correction d'une journée
const MOT14=["Oubli de pointer","Erreur de bouton (arrivée / départ inversés)","Pointé en avance ou en retard par erreur","Oubli signalé par l'employé","Autre"];
async function c14Open(u,d,o){
 o=o||{};
 if(!(weekStart(d) in S.pl10.weeks))await plLoad10(weekStart(d));
 const rows=await q(S.sb.from("pointage").select("*").eq("user_id",u).gte("ts",kdate(addDays(d,-1)).toISOString()).lt("ts",kdate(addDays(d,2)).toISOString()).order("ts").limit(200));
 const P=((h8Periods(rows)[u])||[]).filter(p=>(p.a||p.b)&&lk8((p.a||p.b).ts)===d);
 const R=P.map(p=>({a:p.a,b:p.b,ta:p.a?hm(p.a.ts):"",tb:p.b?hm(p.b.ts):"",del:false}));
 let mot="",det="";
 if(o.dem){const x=(S.dem14.pend||[]).find(z=>z.id===o.dem);if(x){mot=MOT14[3];det=x.note||"";
   const open=R.find(r=>!r.del&&r.ta&&!r.tb),noA=R.find(r=>!r.del&&!r.ta&&r.tb);
   if(x.depart&&open&&!x.arrivee)open.tb=x.depart;
   else if(x.arrivee&&noA&&!x.depart)noA.ta=x.arrivee;
   else if(open&&x.depart){open.tb=x.depart}
   else if(noA&&x.arrivee){noA.ta=x.arrivee}
   else R.push({a:null,b:null,ta:x.arrivee||"",tb:x.depart||"",del:false})}}
 const pv=prevuDay9(u,d)||[];
 if(!R.length&&o.pv&&pv.length)pv.forEach(s=>R.push({a:null,b:null,ta:minTxt9(s[0]),tb:minTxt9(s[1]),del:false}));
 if(!R.length)R.push({a:null,b:null,ta:"",tb:"",del:false});
 S.c14={u,d,R,mot,det,dem:o.dem||null,pv};c14Sheet();
}
function c14Keep(){const c=S.c14;if(!c)return;c.R.forEach((r,i)=>{const a=$("#c14-a-"+i),b=$("#c14-b-"+i);if(a)r.ta=a.value;if(b)r.tb=b.value});const m=$("#c14-m"),x=$("#c14-x");if(m)c.mot=m.value;if(x)c.det=x.value}
function c14Sheet(){
 const c=S.c14;if(!c)return;
 const orig=r=>[r.a?`arrivée pointée ${hm(r.a.ts)}${r.a.source==="correction"?"*":""}`:"",r.b?`départ pointé ${hm(r.b.ts)}${r.b.source==="correction"?"*":""}`:""].filter(Boolean).join(" · ")||"nouvelle plage";
 const none=c.R.every(r=>!r.a&&!r.b);
 openSheet(`<h3>${esc(nameOf14(c.u))} · ${esc(cap10(frDate(c.d,true)))}</h3>
 ${c.pv.length?`<p class="sub mt0">Prévu au planning : ${esc(c.pv.map(s=>minTxt9(s[0])+" → "+minTxt9(s[1])).join(" · "))}</p>`:""}
 ${c.R.map((r,i)=>r.del?`<div class="cr14 del"><span class="o14">${esc(orig(r))} : sera annulée</span><button class="btn small" data-act="c14Undo" data-i="${i}">Garder</button></div>`
  :`<div class="cr14"><span class="o14">${esc(orig(r))}</span><label class="f">Arrivée<input id="c14-a-${i}" type="time" value="${esc(r.ta)}"></label><label class="f">Départ<input id="c14-b-${i}" type="time" value="${esc(r.tb)}"></label><button class="btn small" data-act="c14Del" data-i="${i}" aria-label="Supprimer la plage">${ico("x",16)}</button></div>`).join("")}
 <p class="sub" style="margin:6px 0 0">Départ plus tôt que l'arrivée = le lendemain (après minuit).</p>
 <div class="btns"><button class="btn small" data-act="c14Add">+ Ajouter une plage</button>${c.pv.length?`<button class="btn small" data-act="c14Pv">Mettre les horaires prévus</button>`:""}</div>
 <label class="f">Motif<select id="c14-m"><option value="">Choisir…</option>${MOT14.map(m=>`<option ${m===c.mot?"selected":""}>${esc(m)}</option>`).join("")}</select></label>
 <label class="f">Précision${c.mot==="Autre"?" (obligatoire)":" (facultatif)"}<input id="c14-x" type="text" maxlength="200" value="${esc(c.det)}" placeholder="ex. confirmé par Jason" autocomplete="off"></label>
 ${none&&!c.dem&&c.pv.length?`<p class="sub" style="margin:10px 0 4px">Ou s'il ou elle n'est pas venu(e) ce jour-là :</p><div class="btns" style="margin-top:0"><button class="btn small" data-act="c14Abs" data-v="maladie">Maladie</button><button class="btn small" data-act="c14Abs" data-v="absence">Absence</button><button class="btn small" data-act="c14Abs" data-v="cp">Congé payé</button></div>`:""}
 <div class="btns"><button class="btn primary" data-act="c14Save">Enregistrer</button><button class="btn" data-act="closeSheet">Annuler</button></div>
 <p class="sub mt0">Le pointage d'origine n'est jamais effacé : il est annulé avec le motif, la nouvelle heure est marquée d'une *. Tout reste visible en cas de contrôle.</p>`);
}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="c14-m"&&S.c14){c14Keep();c14Sheet()}});
Object.assign(ACTS,{
 async c14(b){if(!S.isAdmin)return;try{await c14Open(b.dataset.u,b.dataset.d,{dem:b.dataset.dem||null,pv:true})}catch(x){toast(errMsg(x))}},
 c14Add(){c14Keep();S.c14.R.push({a:null,b:null,ta:"",tb:"",del:false});c14Sheet()},
 c14Del(b){c14Keep();const c=S.c14,i=Number(b.dataset.i),r=c.R[i];if(!r)return;if(!r.a&&!r.b)c.R.splice(i,1);else r.del=true;c14Sheet()},
 c14Undo(b){c14Keep();const r=S.c14.R[Number(b.dataset.i)];if(r)r.del=false;c14Sheet()},
 c14Pv(){c14Keep();const c=S.c14;c.R.forEach(r=>{if(r.a||r.b)r.del=true});c.R=c.R.filter(r=>r.a||r.b);c.pv.forEach(s=>c.R.push({a:null,b:null,ta:minTxt9(s[0]),tb:minTxt9(s[1]),del:false}));c14Sheet()},
 async c14Abs(b){const c=S.c14;if(!c)return;await busy(b,async()=>{try{await plSet13(c.u,c.d,{horaires:"",poste:"",absence:b.dataset.v});S.c14=null;closeSheet();toast(`${ABS12[b.dataset.v]} noté au planning`);render()}catch(x){toast(errMsg(x))}})},
 async c14Save(b){
  c14Keep();const c=S.c14;if(!c)return;
  if(!c.mot){toast("Choisis le motif");return}
  if(c.mot==="Autre"&&!c.det.trim()){toast("Précise le motif");return}
  const motif=c.mot+(c.det.trim()?" : "+c.det.trim():""),now=Date.now(),keep=[],voids=[],ins=[];
  for(const r of c.R){
   if(r.del){if(r.a)voids.push(r.a.id);if(r.b)voids.push(r.b.id);continue}
   if(!r.ta&&!r.tb&&!r.a&&!r.b)continue;
   if(!r.ta){toast("Indique l'heure d'arrivée de chaque plage");return}
   if(!r.tb&&c.d!==S.today){toast("Indique l'heure de départ de chaque plage");return}
   const A=tsOf14(c.d,r.ta),B=r.tb?tsOf14(c.d,r.tb,r.tb<=r.ta):null;
   if(A.getTime()>now||(B&&B.getTime()>now)){toast("Heure dans le futur : laisse le départ vide si la personne est encore en service");return}
   if(B&&B-A>16*3600e3){toast("Plage de plus de 16 h : vérifie les heures");return}
   keep.push({r,A,B});
  }
  if(!keep.length&&!voids.length){toast("Rien à enregistrer");return}
  keep.sort((x,y)=>x.A-y.A);
  for(let i=1;i<keep.length;i++){const p=keep[i-1];if(!p.B||p.B>keep[i].A){toast("Deux plages se chevauchent");return}}
  const same=(row,t)=>row&&hm(row.ts)===hm(t.toISOString())&&Math.abs(Date.parse(row.ts)-t.getTime())<60000;
  const add=(type,t)=>ins.push({client_id:uuid(),user_id:c.u,type,ts:t.toISOString(),source:"correction",note:motif,appareil:"correction gérant"});
  for(const {r,A,B} of keep){
   if(!same(r.a,A)){if(r.a)voids.push(r.a.id);add("in",A)}
   if(B){if(!same(r.b,B)){if(r.b)voids.push(r.b.id);add("out",B)}}
   else if(r.b)voids.push(r.b.id);
  }
  if(!voids.length&&!ins.length&&!c.dem){toast("Aucun changement");return}
  await busy(b,async()=>{try{
   if(voids.length){const {error}=await S.sb.from("pointage").update({annule:true,annule_note:motif}).in("id",voids);if(error)throw error}
   if(ins.length){const {error}=await S.sb.from("pointage").insert(ins);if(error)throw error}
   if(c.dem){const {error}=await S.sb.from("pointage_demande").update({statut:"ok",reponse:""}).eq("id",c.dem);if(error)throw error}
   S.c14=null;closeSheet();S.h8.rows=null;await loadDem14();toast(c.dem?"Oubli validé, heures corrigées":"Heures corrigées");render();
  }catch(x){toast(errMsg(x))}});
 },
 dem14No(b){const x=(S.dem14.pend||[]).find(z=>z.id===b.dataset.id);if(!x)return;
  openSheet(`<h3>Refuser l'oubli signalé</h3><p class="sub mt0">${esc(nameOf14(x.user_id))} · ${esc(frDate(x.jour))} · ${esc([x.arrivee,x.depart].filter(Boolean).join(" → "))}</p>
  <label class="f">Raison (la personne la verra)<input id="dn14" type="text" maxlength="200" placeholder="ex. pas présent ce jour-là, viens me voir" autocomplete="off"></label>
  <div class="btns"><button class="btn danger" data-act="dem14NoOk" data-id="${esc(x.id)}">Refuser</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async dem14NoOk(b){const r=$("#dn14").value.trim();await busy(b,async()=>{try{const {error}=await S.sb.from("pointage_demande").update({statut:"refus",reponse:r}).eq("id",b.dataset.id);if(error)throw error;closeSheet();await loadDem14();toast("Oubli refusé");render()}catch(x){toast(errMsg(x))}})},
 h8Fix(){
  const ppl=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
  openSheet(`<h3>Ajouter des heures</h3><p class="sub mt0">Pour un service non pointé, ou une correction sur un autre jour.</p>
  <label class="f">Personne<select id="h14-u">${ppl.map(p=>`<option value="${esc(p.id)}">${esc(p.display_name)}</option>`).join("")}</select></label>
  <label class="f">Jour<input id="h14-d" type="date" value="${esc(S.today)}" max="${esc(S.today)}"></label>
  <div class="btns"><button class="btn primary" data-act="h14Go">Continuer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async h14Go(){const u=$("#h14-u").value,d=$("#h14-d").value;if(!u||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>S.today){toast("Indique la personne et le jour");return}try{await c14Open(u,d,{pv:true})}catch(x){toast(errMsg(x))}}
});

// ---------- 7. planning : effectif voulu, coût, publication ----------
DEF.besoins13={midi:{},soir:{}};
const _full14=full6;
full6=function(c){_full14(c);if(!c.besoins13||typeof c.besoins13!=="object")c.besoins13={};for(const k of["midi","soir"])if(!c.besoins13[k]||typeof c.besoins13[k]!=="object")c.besoins13[k]={};return c};
full6(S.cfg);
function need14(x,svc,tpl){
 const w=tpl?Number(x):kdate(x).getDay();
 if(!tpl){const p=dayPlan(cfg(),x);if(p&&Object.keys(p).length&&!p[svc])return 0}
 const n=parseNum(((cfg().besoins13||{})[svc]||{})[String(w)]);return n>0?Math.round(n):0;
}
function cnt14(ppl,x,tpl){let m=0,s=0;for(const u of ppl){const c=tpl?tplCell12(u.id,x):plCell12(u.id,x);if(c.abs)continue;if(c.sg.some(p=>p[0]<=750&&p[1]>750))m++;if(c.sg.some(p=>p[0]<=1200&&p[1]>1200))s++}return{m,s}}
const rate14=uid=>{const R=S.rh14||{},p=(R.p||{})[uid]||{},b=parseNum(p.brut),c=parseNum(p.coef),g=parseNum(R.coef);return b>0?{b,c:c>0?c:(g>0?g:1.3)}:null};
function cost14(uid,days){
 const r=rate14(uid);if(!r)return null;let wm=0,pm=0;
 for(const d of days){const c=plCell12(uid,d);if(c.abs){if(PAID12.includes(c.abs))pm+=dayMin12(uid)}else wm+=c.sg.reduce((s,p)=>s+p[1]-p[0],0)}
 const x=wm/60,t=hs14(x),brut=r.b*((wm+pm)/60+.1*t.t10+.2*t.t20+.5*t.t50);
 return{brut,cost:brut*r.c,h:(wm+pm)/60};
}
const _g14=grid12;
grid12=function(ppl,days,tpl){
 const wk=tpl?null:days[0];
 if(!S.isAdmin&&!tpl){const P=S.pub14[wk];
  if(P===null)return`<div class="card np14w"><b>Planning pas encore publié</b><p class="sub mt0">Le gérant n'a pas encore publié cette semaine. Tu le verras ici dès qu'il est prêt.</p></div>`;
  if(P===undefined)return S.pl10.loading?loading():`<div class="card np14w"><p class="sub mt0">Planning indisponible pour l'instant (pas de réseau ?)</p></div>`;
  seenSet14(wk,P.at)}
 let h=_g14(ppl,days,tpl);
 if(!S.isAdmin||!ppl.length)return h;
 const cols=tpl?[1,2,3,4,5,6,0]:days;let tc=0,tb=0,any=false;
 if(!tpl)for(const u of ppl){const c=cost14(u.id,days);if(c){tc+=c.cost;tb+=c.brut;any=true}}
 const eff=`<tr class="ef13"><th class="n12">Effectif</th>${cols.map(x=>{const n=cnt14(ppl,x,tpl);return`<td class="c12">${[["midi","Midi",n.m],["soir","Soir",n.s]].map(([k,l,v])=>{const nd=need14(x,k,tpl);return`<span class="ef14 ${nd?(v<nd?"lo":"ok"):""}">${l} <b>${v}</b>${nd?`/${nd}`:""}</span>`}).join(" ")}</td>`}).join("")}${tpl?"":`<td class="t12">${any?`<small class="k14">≈ ${eur14(tc)}</small>`:""}</td>`}</tr>`;
 h=h.replace(/<tr class="ef13">[\s\S]*?<\/tr>/,eff);
 if(!tpl){
  let i=0;h=h.replace(/<td class="t12">([\s\S]*?)<\/td><\/tr>/g,(m,inner)=>{const u=ppl[i++];if(!u)return m;const c=cost14(u.id,days);return`<td class="t12">${inner}${c?`<small class="k14">≈ ${eur14(c.cost)}</small>`:""}</td></tr>`});
  const P=S.pub14[wk];if(P)for(const k of diff14(ppl,days,P.snap)){const [u,d]=k.split("|");h=h.replace(`<td class="c12 dz13" data-u="${u}" data-d="${d}"`,`<td class="c12 dz13 up14" data-u="${u}" data-d="${d}"`)}
 }
 return h;
};
function pubBar14(wk,days){
 const P=S.pub14[wk];if(P===undefined)return"";
 if(!P)return`<div class="pb14 draft"><div class="grow"><b>Brouillon</b><small>L'équipe ne voit pas encore cette semaine.</small></div><button class="btn primary small" data-act="pub14">Publier la semaine</button></div>`;
 const n=diff14(pplPub14(days),days,P.snap).length;
 return n?`<div class="pb14 chg"><div class="grow"><b>${n} changement${n>1?"s":""} pas encore publié${n>1?"s":""}</b><small>Publié le ${esc(frDT14(P.at))} : l'équipe voit encore l'ancienne version. Les cases changées sont entourées.</small></div><button class="btn primary small" data-act="pub14">Publier les changements</button></div>`
  :`<div class="pb14 ok"><div class="grow"><b>Publié</b><small>Le ${esc(frDT14(P.at))}${P.n>1?` (version ${P.n})`:""} : l'équipe voit cette semaine.</small></div></div>`;
}
function lowList14(ppl,days){
 const out=[];for(const d of days){const n=cnt14(ppl,d,false);for(const [k,l,v] of[["midi","midi",n.m],["soir","soir",n.s]]){const nd=need14(d,k,false);if(nd&&v<nd)out.push(`${frDate(d)} ${l} (${v}/${nd})`)}}return out;
}
const _plan14=VIEWS.planning;
VIEWS.planning=()=>{
 let h=_plan14();
 if(!S.isAdmin||!S.ready||S.pl12.tpl||!h.includes('<div class="w12">'))return h;
 const wk=S.pl10.from,days=[0,1,2,3,4,5,6].map(i=>addDays(wk,i)),ppl=people12(days,false);
 let tc=0,tb=0,th=0,miss=0,any=false;for(const u of ppl){const c=cost14(u.id,days);if(c){tc+=c.cost;tb+=c.brut;th+=c.h;any=true}else if(weekTot12(u.id,days))miss++}
 const ks=any?`<div class="ks14 k14">Coût estimé de la semaine : <b>${eur14(tc)}</b> chargés · ${eur14(tb)} brut · ${String(Math.round(th*10)/10).replace(".",",")} h${miss?` · <span style="color:var(--bad)">${miss} personne${miss>1?"s":""} sans taux horaire</span>`:""}</div>`
  :`<div class="ks14 k14 sub">Pour voir le coût de la semaine : Réglages → Coût salarial.</div>`;
 const low=lowList14(ppl,days);
 const lo=low.length?`<div class="lo14"><b>Pas assez de monde :</b> ${esc(low.join(" · "))}</div>`:"";
 const i=h.indexOf('<div class="br13">');const at=i>=0?i:h.indexOf('<div class="w12">');
 return h.slice(0,at)+pubBar14(wk,days)+ks+lo+h.slice(at);
};
ACTS.pub14=async function(b){
 const wk=S.pl10.from,days=[0,1,2,3,4,5,6].map(i=>addDays(wk,i)),ppl=pplPub14(days),P=S.pub14[wk];
 const snap=snap14(ppl,days),chg=P?diff14(ppl,days,P.snap):[];
 await busy(b,async()=>{try{
  const {error}=await S.sb.from("planning_pub").upsert({id:wk,semaine:wk,snap,chg,n:P?(Number(P.n)||1)+1:1,at:new Date().toISOString()});if(error)throw error;
  await loadPub14(wk);toast(P?"Changements publiés : l'équipe voit la nouvelle version":"Semaine publiée : l'équipe la voit maintenant");render();
 }catch(x){toast(errMsg(x))}});
};

// ---------- 8. réglages : effectif voulu, coût salarial ----------
const WD14=[["1","Lun"],["2","Mar"],["3","Mer"],["4","Jeu"],["5","Ven"],["6","Sam"],["0","Dim"]];
document.addEventListener("input",e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.rh14||!S.rhD14)return;const k=t.dataset.rh14.split(".");let o=S.rhD14;for(let i=0;i<k.length-1;i++)o=o[k[i]]=o[k[i]]||{};o[k[k.length-1]]=t.value;S.rhD14.dirty=true});
const _regl14=VIEWS.reglages;
VIEWS.reglages=()=>{
 const h=_regl14();if(!S.isAdmin||!S.cfgDraft)return h;const c=full6(S.cfgDraft);
 if(!S.rhD14)S.rhD14=Object.assign({coef:"",p:{}},clone(S.rh14||{}),{dirty:false});
 const R=S.rhD14,ppl=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
 const bs=`<section class="card"><h3>Effectif voulu par service</h3><p class="sub mt0">Combien de personnes il faut, au moment du coup de feu (12:30 le midi, 20:00 le soir). Dans le Planning, le compteur passe au rouge s'il manque quelqu'un. Vide = pas de minimum.</p>
  <table class="bs14"><thead><tr><th></th>${WD14.map(([,l])=>`<th>${l}</th>`).join("")}</tr></thead><tbody>${[["midi","Midi"],["soir","Soir"]].map(([k,l])=>`<tr><th>${l}</th>${WD14.map(([w,n])=>`<td><input id="bs14-${k}-${w}" type="text" inputmode="numeric" data-cfg="besoins13.${k}.${w}" value="${esc(c.besoins13[k][w]??"")}" aria-label="${l} ${n}"></td>`).join("")}</tr>`).join("")}</tbody></table></section>`;
 const cs=`<section class="card"><h3>Coût salarial (visible seulement par les admins)</h3><p class="sub mt0">Pour estimer le coût de chaque semaine dans le Planning. Mets le taux horaire brut de chacun. Le coefficient = coût total employeur ÷ salaire brut, à lire sur une fiche de paie ou à demander au cabinet de paie. Un alternant a ses propres charges : mets-lui son coefficient. Heures sup majorées selon la convention HCR : +10 % de la 36e à la 39e heure, +20 % de la 40e à la 43e, +50 % au-delà.</p>
  <label class="f">Coefficient de charges commun<input id="rh14-coef" type="text" inputmode="decimal" data-rh14="coef" value="${esc(R.coef||"")}" placeholder="1,30"></label>
  ${ppl.map(p=>{const x=(R.p||{})[p.id]||{};return`<div class="grid2" style="border-top:1px solid var(--line);padding-top:8px"><label class="f">${esc(p.display_name)} · brut €/h<input id="rh14-b-${esc(p.id)}" type="text" inputmode="decimal" data-rh14="p.${esc(p.id)}.brut" value="${esc(x.brut||"")}" placeholder="ex. 12,31"></label><label class="f">Coefficient (vide = commun)<input id="rh14-c-${esc(p.id)}" type="text" inputmode="decimal" data-rh14="p.${esc(p.id)}.coef" value="${esc(x.coef||"")}" placeholder="—"></label></div>`}).join("")}</section>`;
 return h.replace('<button class="btn primary block" data-act="saveCfg"',bs+cs+'<button class="btn primary block" data-act="saveCfg"');
};
const _save14=ACTS.saveCfg;
ACTS.saveCfg=async function(b){
 const c=S.cfgDraft;
 if(c&&c.besoins13)for(const k of["midi","soir"])for(const w in c.besoins13[k]||{}){const v=String(c.besoins13[k][w]??"").trim();if(!v){delete c.besoins13[k][w];continue}const n=parseNum(v);if(!(n>=0&&n<=30&&Math.round(n)===n)){toast(`Effectif voulu : « ${v} » n'est pas un nombre de personnes`);return}c.besoins13[k][w]=String(n)}
 const R=S.rhD14;
 if(S.isAdmin&&R&&R.dirty){
  const g=String(R.coef||"").trim();if(g){const n=parseNum(g);if(!(n>=1&&n<=3)){toast("Coefficient commun : un nombre entre 1 et 3, par exemple 1,30");return}}
  for(const u in R.p||{}){const x=R.p[u]||{},bb=String(x.brut||"").trim(),cc=String(x.coef||"").trim();
   if(bb){const n=parseNum(bb);if(!(n>0&&n<200)){toast(`Taux horaire de ${nameOf14(u)} illisible`);return}}
   if(cc){const n=parseNum(cc);if(!(n>=1&&n<=3)){toast(`Coefficient de ${nameOf14(u)} : entre 1 et 3`);return}}}
  try{const data={coef:g,p:{}};for(const u in R.p||{}){const x=R.p[u]||{};if(String(x.brut||"").trim()||String(x.coef||"").trim())data.p[u]={brut:String(x.brut||"").trim(),coef:String(x.coef||"").trim()}}
   const {error}=await S.sb.from("rh_conf").upsert({id:"couts",data});if(error)throw error;S.rh14=data;S.rhD14=null}
  catch(x){toast(errMsg(x));return}
 }
 return _save14(b);
};

// ---------- 9. export paie mensuel (Excel .xlsx, sans bibliothèque) ----------
const crcT14=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc14=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=crcT14[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zip14(files){
 const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 for(const f of files){const nm=enc.encode(f.name),d=enc.encode(f.text),c=crc14(d);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,0,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
  parts.push(new Uint8Array(h.buffer),nm,d);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,0,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
  cd.push(new Uint8Array(e.buffer),nm);off+=30+nm.length+d.length}
 const L=cd.reduce((s,x)=>s+x.length,0),z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,L,true);z.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(z.buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
const xe14=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
const col14=i=>{let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
function sheet14(rows,widths,frz){
 const r=rows.map((row,ri)=>`<row r="${ri+1}">${row.map((v,ci)=>{if(v==null||v==="")return"";const ref=col14(ci)+(ri+1);let s=0,x=v;if(typeof v==="object"){s=v.s||0;x=v.v}if(x==null||x==="")return s?`<c r="${ref}" s="${s}"/>`:"";
  if(typeof x==="number"&&isFinite(x))return`<c r="${ref}"${s?` s="${s}"`:""}><v>${x}</v></c>`;
  return`<c r="${ref}" t="inlineStr"${s?` s="${s}"`:""}><is><t xml:space="preserve">${xe14(x)}</t></is></c>`}).join("")}</row>`).join("");
 return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${frz?`<sheetViews><sheetView workbookViewId="0"><pane ySplit="${frz}" topLeftCell="A${frz+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`:""}<cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${r}</sheetData></worksheet>`;
}
function xlsx14(sheets){
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',M="http://schemas.openxmlformats.org/spreadsheetml/2006/main",RR="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
 const files=[
  {name:"[Content_Types].xml",text:X+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`},
  {name:"_rels/.rels",text:X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RR}/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
  {name:"xl/workbook.xml",text:X+`<workbook xmlns="${M}" xmlns:r="${RR}"><sheets>${sheets.map((s,i)=>`<sheet name="${xe14(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`},
  {name:"xl/_rels/workbook.xml.rels",text:X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${RR}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="${RR}/styles" Target="styles.xml"/></Relationships>`},
  {name:"xl/styles.xml",text:X+`<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3EFE6"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`}];
 sheets.forEach((s,i)=>files.push({name:`xl/worksheets/sheet${i+1}.xml`,text:sheet14(s.rows,s.widths,s.frz)}));
 return zip14(files);
}
const MONTHS14=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const ymLabel14=ym=>{const [y,m]=ym.split("-").map(Number);return`${MONTHS14[m-1]} ${y}`};
async function pay14(ym){
 const [y,m]=ym.split("-").map(Number),first=`${ym}-01`,last=`${ym}-${pad(new Date(y,m,0).getDate())}`;
 const weeks=[];for(let w=weekStart(first);addDays(w,6)<=last;w=addDays(w,7))weeks.push(w);
 const from=weeks[0],to=addDays(weeks[weeks.length-1],6);
 const rows=await q(S.sb.from("pointage").select("*").gte("ts",kdate(addDays(from,-1)).toISOString()).lt("ts",kdate(addDays(to,2)).toISOString()).order("ts").limit(20000));
 const pl=await q(S.sb.from("planning").select("*").in("semaine",weeks));
 for(const w of weeks)S.pl10.weeks[w]=(pl||[]).filter(r=>r.semaine===w);
 const per=h8Periods(rows||[]),days=[];for(let d=from;d<=to;d=addDays(d,1))days.push(d);
 const ppl=pplPub14(days),uids=[...new Set([...ppl.map(p=>p.id),...Object.keys(per)])].sort((a,b)=>nameOf14(a).localeCompare(nameOf14(b),"fr"));
 const res=[];
 for(const u of uids){
  const P=(per[u]||[]).filter(p=>p.a||p.b),D={};
  for(const d of days){
   const ps=P.filter(p=>lk8((p.a||p.b).ts)===d),c=plCell12(u,d),pm=c.abs?0:c.sg.reduce((s,p)=>s+p[1]-p[0],0);
   let wm=0,rep=0,fl=[],cor=0,midi=false,soir=false;
   for(const p of ps){
    if(p.a&&p.b){const A=minOf14(p.a.ts,d),B=minOf14(p.b.ts,d);wm+=B-A;if(A<840&&B>690)midi=true;if(A<1260&&B>1110)soir=true}
    else if(p.flag==="encours"&&d===S.today)fl.push("en cours");
    else fl.push(p.a?"départ non pointé":"arrivée non pointée");
    [p.a,p.b].forEach(r=>{if(r&&r.source==="correction")cor++});
   }
   rep=(midi?1:0)+(soir?1:0);
   if(!ps.length&&pm&&d<S.today)fl.push("prévu, aucun pointage");
   if(!ps.length&&!pm&&!c.abs)continue;
   D[d]={ps,wm,pm,abs:c.abs,rep,fl,cor,notes:[...new Set(ps.flatMap(p=>[p.a,p.b]).filter(r=>r&&r.source==="correction").map(r=>r.note))]};
  }
  const W=weeks.map(w=>{let wm=0,pa=0,pm=0;for(let i=0;i<7;i++){const x=D[addDays(w,i)];if(!x)continue;wm+=x.wm;pm+=x.pm;if(x.abs&&PAID12.includes(x.abs))pa+=dayMin12(u)}const h=wm/60,t=hs14(h);return{w,wm,pa,pm,norm:Math.min(h,35),...t}});
  const ds=Object.values(D);if(!ds.length)continue;
  const sum=k=>W.reduce((s,x)=>s+x[k],0),cnt=a=>ds.filter(x=>x.abs===a).length;
  res.push({u,name:nameOf14(u),ct:contrat12(u),D,W,jours:ds.filter(x=>x.wm>0).length,wm:sum("wm"),norm:sum("norm"),t10:sum("t10"),t20:sum("t20"),t50:sum("t50"),pm:sum("pm"),
   cp:cnt("cp"),mal:cnt("maladie"),abs:cnt("absence"),fer:cnt("ferie"),form:cnt("formation"),rep:ds.reduce((s,x)=>s+x.rep,0),cor:ds.reduce((s,x)=>s+x.cor,0),fl:ds.reduce((s,x)=>s+x.fl.filter(f=>f!=="en cours").length,0)});
 }
 return{ym,weeks,from,to,res};
}
function payFile14(X){
 const n2=v=>({v:Math.round(v*100)/100,s:2}),b2=v=>({v:Math.round(v*100)/100,s:3}),H=t=>({v:t,s:1}),B=t=>({v:t,s:4});
 const nom=cfg().nom||"Jamrock Yard";
 const head=["Salarié","Contrat (h/sem.)","Jours travaillés","Heures travaillées","dont heures normales (≤ 35 h/sem.)","Heures sup +10 %","Heures sup +20 %","Heures sup +50 %","Heures prévues au planning","Congés payés (jours)","Maladie (jours)","Absence (jours)","Férié (jours)","Formation (jours)","Repas","Pointages corrigés","Points à vérifier"];
 const R=[[{v:`Export paie · ${ymLabel14(X.ym)} · ${nom}`,s:5}],[`Semaines du ${frDay(X.from)} au ${frDay(X.to)} · heures en décimal (7,50 = 7 h 30)`],[],head.map(H)];
 const T={wm:0,norm:0,t10:0,t20:0,t50:0,pm:0,cp:0,mal:0,abs:0,fer:0,form:0,rep:0,cor:0,fl:0,jours:0};
 for(const r of X.res){for(const k in T)T[k]+=r[k];R.push([r.name,r.ct||"",r.jours,n2(r.wm/60),n2(r.norm),n2(r.t10),n2(r.t20),n2(r.t50),n2(r.pm/60),r.cp,r.mal,r.abs,r.fer,r.form,r.rep,r.cor,r.fl])}
 R.push([B("Total"),"",{v:T.jours,s:4},b2(T.wm/60),b2(T.norm),b2(T.t10),b2(T.t20),b2(T.t50),b2(T.pm/60),{v:T.cp,s:4},{v:T.mal,s:4},{v:T.abs,s:4},{v:T.fer,s:4},{v:T.form,s:4},{v:T.rep,s:4},{v:T.cor,s:4},{v:T.fl,s:4}]);
 const SW=[["Salarié","Semaine","Du","Au","Heures travaillées","Normales","HS +10 %","HS +20 %","HS +50 %","Absences payées (h)","Prévu (h)"].map(H)];
 for(const r of X.res)for(const w of r.W)SW.push([r.name,`S${isoWeek12(w.w)}`,frDay(w.w),frDay(addDays(w.w,6)),n2(w.wm/60),n2(w.norm),n2(w.t10),n2(w.t20),n2(w.t50),n2(w.pa/60),n2(w.pm/60)]);
 const SD=[["Salarié","Date","Jour","Arrivées","Départs","Heures","Prévu (h)","Absence","Repas","Remarques"].map(H)];
 for(const r of X.res)for(const d of Object.keys(r.D).sort()){const x=r.D[d],st=t=>t?hm(t.ts)+(t.source==="correction"?"*":""):"?";
  SD.push([r.name,frDay(d),cap10(kdate(d).toLocaleDateString("fr-FR",{weekday:"long"})),x.ps.map(p=>st(p.a)).join(" / "),x.ps.map(p=>st(p.b)).join(" / "),n2(x.wm/60),n2(x.pm/60),x.abs?ABS12[x.abs]||x.abs:"",x.rep||"",[...x.fl,...x.notes.map(n=>"corrigé : "+n)].join(" ; ")])}
 const LM=[[{v:"Comment lire cet export",s:5}],[],
  ["Période : semaines civiles (lundi → dimanche) qui se terminent dans le mois. Une semaine à cheval sur deux mois compte dans le mois où elle se termine."],
  ["Heures travaillées : pointages arrivée / départ (code employé, heure du serveur), corrections du gérant comprises (marquées d'une *, avec le motif)."],
  ["Heures sup : calculées par semaine sur les heures travaillées au-delà de 35 h, barème de la convention HCR : +10 % de la 36e à la 39e heure, +20 % de la 40e à la 43e, +50 % à partir de la 44e."],
  ["Les congés payés, fériés et formations viennent du planning et ne comptent pas comme heures travaillées pour les heures sup. Absences payées (h) = contrat ÷ 5 par jour."],
  ["Repas : 1 par service travaillé (midi si présent entre 11:30 et 14:00, soir si présent entre 18:30 et 21:00), à valoriser par le cabinet de paie."],
  ["Points à vérifier : pointage incomplet, ou jour prévu au planning sans pointage ni absence notée. À corriger dans l'appli (Heures) avant l'envoi."],
  [],[`Généré le ${frDay(S.today)} à ${hm(new Date().toISOString())} par ${S.me?nameOf14(S.me.id):""} depuis le registre ${nom}.`]];
 return xlsx14([{name:"Récap du mois",rows:R,widths:[22,10,10,12,16,11,11,11,13,11,10,10,10,11,8,11,11],frz:4},{name:"Par semaine",rows:SW,widths:[22,9,12,12,12,10,10,10,10,13,10],frz:1},{name:"Détail jour par jour",rows:SD,widths:[22,12,11,16,16,9,10,13,7,60],frz:1},{name:"Lisez-moi",rows:LM,widths:[140]}]);
}
function px14Sheet(){
 const X=S.px14;if(!X)return;const opts=[];const t=kdate(S.today);for(let i=0;i<12;i++){const d=new Date(t.getFullYear(),t.getMonth()-i,1),ym=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;opts.push(ym)}
 const R=X.res;
 openSheet(`<h3>Export paie du mois</h3><p class="sub mt0">Un fichier Excel pour le cabinet de paie : un récap par salarié (heures normales, heures sup par tranche, absences, repas), le détail par semaine et jour par jour.</p>
 <label class="f">Mois<select id="px14-m">${opts.map(ym=>`<option value="${ym}" ${ym===X.ym?"selected":""}>${ymLabel14(ym)}</option>`).join("")}</select></label>
 ${R?`<div class="card flat" style="margin:10px 0;padding:10px 12px"><b>${R.res.length} salarié${R.res.length>1?"s":""} · ${String(dec14(R.res.reduce((s,r)=>s+r.wm,0))).replace(".",",")} h travaillées</b><div class="sub">Semaines du ${esc(frDay(R.from))} au ${esc(frDay(R.to))}</div>
   ${R.res.some(r=>r.fl)?`<div class="banner warn" style="margin-top:8px">${R.res.reduce((s,r)=>s+r.fl,0)} point(s) à vérifier (${esc(R.res.filter(r=>r.fl).map(r=>r.name).join(", "))}). Corrige-les dans Heures pour un export propre, ou télécharge quand même : ils sont listés dans le fichier.</div>`:`<div class="sub" style="color:var(--ok,#1f7a4d);margin-top:6px">Aucun point à vérifier.</div>`}</div>
   <div class="btns"><button class="btn primary" data-act="px14Dl">Télécharger l'Excel</button><button class="btn" data-act="closeSheet">Fermer</button></div>`
  :`<div class="btns"><button class="btn primary" data-act="px14Go">Préparer l'export</button><button class="btn" data-act="closeSheet">Annuler</button></div>`}`);
}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="px14-m"&&S.px14){S.px14={ym:e.target.value,res:null};px14Sheet()}});
Object.assign(ACTS,{
 px14(){const t=kdate(S.today),d=t.getDate()<=10?new Date(t.getFullYear(),t.getMonth()-1,1):t;S.px14={ym:`${d.getFullYear()}-${pad(d.getMonth()+1)}`,res:null};px14Sheet()},
 async px14Go(b){const X=S.px14;if(!X)return;await busy(b,async()=>{try{X.res=await pay14(X.ym);px14Sheet()}catch(x){toast(errMsg(x))}})},
 px14Dl(){const X=S.px14;if(!X||!X.res)return;download(`paie-${X.ym}-${String(cfg().nom||"jamrock-yard").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}.xlsx`,payFile14(X.res));toast("Fichier téléchargé")}
});
