"use strict";
// Jamrock Yard HACCP : vocabulaire « Livraison » partout, planning plus rapide à gérer :
// shifts types (Midi, Soir…), remplissage rapide case par case, horaires en listes déroulantes,
// glisser-déposer des services, copier la semaine précédente, effectif midi / soir

// ---------- 1. un seul mot : « Livraison » ----------
const LIV13=[
 [/^(\s*)Réceptionner(\s*)$/,"$1Contrôler la livraison$2"],[/^(\s*)À réceptionner(\s*)$/,"$1Livraison à contrôler$2"],
 [/^(\s*)← Réception(\s*)$/,"$1← Livraison$2"],[/^(\s*)Réception(\s*)$/,"$1Livraison$2"],[/^(\s*)Réceptions(\s*)$/,"$1Livraisons$2"],
 [/Enregistrer la réception/g,"Enregistrer la livraison"],[/Valider la réception/g,"Valider la livraison"],[/Dernières réceptions/g,"Dernières livraisons"],
 [/Aucune réception enregistrée/g,"Aucune livraison enregistrée"],[/Photo réception/g,"Photo de la livraison"],[/Réception enregistrée/g,"Livraison enregistrée"],
 [/Réceptionnée par/g,"Contrôlée par"],[/ \(contrôle à la réception\)/g,""],[/Réception des livraisons/g,"Contrôle des livraisons"],
 [/« Réceptionner »/g,"« Contrôler la livraison »"],[/(\d+) réception\(s\)/g,"$1 livraison(s)"],[/ · Réception( ·|$)/g," · Livraison$1"],[/^(\s*)Réception (\S.*)$/,"$1Livraison $2"]
];
function liv13s(s){if(LANG9.en()||!/[Rr]éception/.test(s))return s;for(const [re,rep] of LIV13)s=s.replace(re,rep);return s}
function liv13(root){
 if(!root||LANG9.en())return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
 for(const n of ns){const v=n.nodeValue;if(!/[Rr]éception/.test(v))continue;const t=liv13s(v);if(t!==v)n.nodeValue=t}
}
(MODS.find(m=>m.id==="reception")||{}).t="Livraisons";
const _render13=render;
render=function(){_render13();liv13($("#view"))};
const _sheet13=openSheet;
openSheet=function(h){_sheet13(h);liv13($("#sheet"))};
const _toast13=toast;
toast=function(m){_toast13(liv13s(String(m)))};

// ---------- 2. planning : réglages des shifts types ----------
DEF.shifts12=[{nom:"Midi",h:"10:00-15:00"},{nom:"Soir",h:"18:00-23:00"},{nom:"Midi + soir",h:"10:00-15:00, 18:00-23:00"},{nom:"",h:""},{nom:"",h:""}];
const _full13=full6;
full6=function(c){_full13(c);if(!Array.isArray(c.shifts12))c.shifts12=clone(DEF.shifts12);while(c.shifts12.length<5)c.shifts12.push({nom:"",h:""});return c};
full6(S.cfg);
const shifts13=()=>(cfg().shifts12||[]).filter(s=>String(s.nom||"").trim()&&(parsePl9(s.h)||[]).length);
const fmtSg13=sg=>sg.map(p=>minTxt9(p[0])+"-"+minTxt9(p[1])).join(", ");
const segTx13=h=>(parsePl9(h)||[]).map(p=>minTxt9(p[0])+"–"+minTxt9(p[1])).join(" · ");
Object.assign(EN9,{"Remplir vite :":"Quick fill:","Arrêter":"Stop","Effectif":"Staff","Midi":"Lunch","Soir":"Evening","· Soir":"· Evening","Midi + soir":"Lunch + evening","+ Ajouter un service":"+ Add a shift","Livraisons":"Deliveries","Semaine":"Week","Sur ordinateur : glisse un service pour le déplacer, avec Ctrl (ou Alt) pour le copier.":"On a computer: drag a shift to move it, hold Ctrl (or Alt) to copy it.","Touche les cases à remplir. Touche « Arrêter » pour revenir à la modification case par case.":"Tap the boxes to fill. Tap “Stop” to go back to editing one box at a time.","En un geste :":"One tap:","Ou règle les horaires :":"Or set the times:","Copier la semaine précédente":"Copy last week","En faire la semaine type":"Make it the standard week","Shifts types":"Preset shifts","Service déplacé":"Shift moved","Service copié":"Shift copied"});

(function(){const st=document.createElement("style");st.textContent=`
.br13{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 0}.br13 .btn small{opacity:.75;font-weight:500;margin-left:4px}
.br13 .btn.primary small{opacity:.9}
td.dz13.ov13{outline:2px dashed var(--accent);outline-offset:-3px;background:var(--accent-soft)}
.b12[draggable="true"]{cursor:grab}.b12.dg13{opacity:.35}
body.brush13 .cb12{cursor:copy}
div.cb12{display:flex;flex-direction:column;gap:4px;width:100%;min-height:52px;cursor:pointer;position:relative;border-radius:8px;outline-offset:2px}
div.cb12.chg12::after{content:"";position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:var(--gold)}
.g12 tr.ef13 th,.g12 tr.ef13 td{background:var(--sunk);font-size:12px;color:var(--muted);text-align:center;vertical-align:middle}
.g12 tr.ef13 b{color:var(--fg)}
.pr13{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.pr13 .btn{flex-direction:column;align-items:flex-start;gap:0;min-height:48px}.pr13 .btn small{font-weight:500;opacity:.75}
.row13{display:flex;align-items:center;gap:8px;margin:6px 0}.row13 select{flex:1;min-width:0;font-size:17px;padding:8px}.row13 .dur{min-width:46px;color:var(--muted);font-size:13px;text-align:right}
`;document.head.appendChild(st)})();

// ---------- 3. grille : services déplaçables, effectif midi / soir ----------
function blocks13(uid,c,adm){
 if(c.abs){const h=PAID12.includes(c.abs)?dayMin12(uid):0;return`<div class="b12 abs"><b>${esc(ABS12[c.abs]||c.abs)}</b>${h?`<span>${fmtH12(h)}</span>`:""}</div>`}
 if(c.sg.length){const p=poste12(c.poste);return c.sg.map((s,i)=>`<div class="b12 p-${p.c}" ${adm?`draggable="true" data-dg="1" data-i="${i}"`:""}><b>${minTxt9(s[0])} - ${minTxt9(s[1])}</b><span>${fmtH12(s[1]-s[0])}</span>${p.nom?`<small>${esc(p.nom)}</small>`:""}</div>`).join("")}
 return`<div class="b12 off">Repos</div>`;
}
grid12=function(ppl,days,tpl){
 const adm=S.isAdmin,WD=[1,2,3,4,5,6,0],cols=tpl?WD:days;
 const head=tpl?WD.map(w=>`<th><span class="wd">${esc(kdate(addDays(weekStart(S.today),(w+6)%7)).toLocaleDateString("fr-FR",{weekday:"long"}))}</span></th>`).join("")
  :days.map(d=>{const x=kdate(d),p=dayPlan(cfg(),d),closed=!p.midi&&!p.soir;
   return`<th class="${d===S.today?"td12":""}"><span class="wd">${esc(x.toLocaleDateString("fr-FR",{weekday:"short"}))}</span> <b>${x.getDate()}</b> <span>${esc(x.toLocaleDateString("fr-FR",{month:"short"}))}</span>${closed?`<em>Fermé</em>`:""}</th>`}).join("");
 const cellOf=(u,x)=>tpl?tplCell12(u,x):plCell12(u,x);
 const rows=ppl.map(u=>{
  const me=!!S.me&&u.id===S.me.id,ct=contrat12(u.id);
  const cells=cols.map(x=>{const c=cellOf(u.id,x),inner=blocks13(u.id,c,adm),key=tpl?`data-w="${x}"`:`data-d="${x}"`;
   return adm?`<td class="c12 dz13" data-u="${esc(u.id)}" ${key}><div class="cb12 ${c.mod?"chg12":""}" role="button" tabindex="0" data-act="pl12Edit" data-u="${esc(u.id)}" ${key} ${c.mod?'title="Modifié pour cette semaine"':""}>${inner}</div></td>`
    :`<td class="c12"><div class="cs12">${inner}</div></td>`}).join("");
  let tot="";
  if(!tpl&&(adm||me)){const m=weekTot12(u.id,days),df=ct?m-ct*60:0;
   tot=`<b>${fmtH12(m)}</b>${ct&&Math.abs(df)>=1?`<small class="${df>0?"over":"under"}">${df>0?"+":"−"}${fmtH12(Math.abs(df))}</small>`:""}`}
  return`<tr class="${me?"me12":""}"><th class="n12" scope="row"><b>${esc(u.display_name)}</b>${ct?`<small>${String(ct).replace(".",",")}h</small>`:""}</th>${cells}${tpl?"":`<td class="t12">${tot}</td>`}</tr>`}).join("");
 const eff=ppl.length?`<tr class="ef13"><th class="n12">Effectif</th>${cols.map(x=>{let m=0,s=0;for(const u of ppl){const c=cellOf(u.id,x);if(c.abs)continue;if(c.sg.some(p=>p[0]<=750&&p[1]>750))m++;if(c.sg.some(p=>p[0]<=1200&&p[1]>1200))s++}
  return`<td class="c12">Midi <b>${m}</b> · Soir <b>${s}</b></td>`}).join("")}${tpl?"":`<td class="t12"></td>`}</tr>`:"";
 return`<div class="w12"><table class="g12"><thead><tr><th class="n12">${tpl?"Semaine type":"Équipe"}</th>${head}${tpl?"":`<th class="t12">Total</th>`}</tr></thead><tbody>${rows||`<tr><td class="c12" colspan="9"><span class="sub">Personne au planning pour l'instant.</span></td></tr>`}${eff}</tbody></table></div>`;
};
document.addEventListener("keydown",e=>{const t=e.target;if((e.key==="Enter"||e.key===" ")&&t&&t.classList&&t.classList.contains("cb12")&&t.tagName==="DIV"){e.preventDefault();t.click()}});

// glisser-déposer (ordinateur) : déplacer un service, Ctrl / Alt pour le copier
let drag13=null;
document.addEventListener("dragstart",e=>{const b=e.target.closest&&e.target.closest('.b12[data-dg]');if(!b)return;const td=b.closest("td.dz13");if(!td)return;
 drag13={u:td.dataset.u,d:td.dataset.d,w:td.dataset.w,i:Number(b.dataset.i)};e.dataTransfer.effectAllowed="copyMove";try{e.dataTransfer.setData("text/plain","shift")}catch(x){}b.classList.add("dg13")});
document.addEventListener("dragend",()=>{document.querySelectorAll(".dg13,.ov13").forEach(x=>x.classList.remove("dg13","ov13"));drag13=null});
document.addEventListener("dragover",e=>{if(!drag13)return;const td=e.target.closest&&e.target.closest("td.dz13");if(!td)return;e.preventDefault();
 e.dataTransfer.dropEffect=(e.ctrlKey||e.altKey||e.metaKey)?"copy":"move";document.querySelectorAll(".ov13").forEach(x=>{if(x!==td)x.classList.remove("ov13")});td.classList.add("ov13")});
document.addEventListener("drop",e=>{if(!drag13)return;const td=e.target.closest&&e.target.closest("td.dz13");if(!td)return;e.preventDefault();
 const src=drag13;drag13=null;td.classList.remove("ov13");move13(src,{u:td.dataset.u,d:td.dataset.d,w:td.dataset.w},e.ctrlKey||e.altKey||e.metaKey)});

async function plSet13(uid,d,v,noReload){
 const ex=plRow10(uid,d),tp=tplCell12(uid,kdate(d).getDay());
 const same=!v.absence&&normPl10(v.horaires)===normPl10(tp.t)&&(!v.horaires||v.poste===tp.poste);
 if(same){if(ex){const {error}=await S.sb.from("planning").delete().eq("id",ex.id);if(error)throw error}}
 else if(ex){const {error}=await S.sb.from("planning").update(v).eq("id",ex.id);if(error)throw error}
 else{const {error}=await S.sb.from("planning").insert(Object.assign({semaine:weekStart(d),user_id:uid,jour:kdate(d).getDay()},v));if(error)throw error}
 if(!noReload)await plLoad10(weekStart(d));
}
const setTpl13=(dd,u,w,sg,po)=>{dd.prevu=dd.prevu||{};dd.prevu_p=dd.prevu_p||{};(dd.prevu[u]=dd.prevu[u]||{})[String(w)]=fmtSg13(sg);(dd.prevu_p[u]=dd.prevu_p[u]||{})[String(w)]=sg.length?po:""};
async function move13(src,tgt,copy){
 if(S.pl12.busy)return;const tpl=src.w!=null,sx=tpl?src.w:src.d,tx=tpl?tgt.w:tgt.d;
 if(src.u===tgt.u&&sx===tx)return;
 const cell=(u,x)=>tpl?tplCell12(u,Number(x)):plCell12(u,x),sc=cell(src.u,sx),tc=cell(tgt.u,tx),seg=sc.sg[src.i];if(!seg)return;
 if(tc.abs){toast(`Ce jour-là : ${ABS12[tc.abs]||tc.abs}. Change d'abord la case.`);return}
 const ns=tc.sg.map(p=>p.slice());if(!ns.some(p=>p[0]===seg[0]&&p[1]===seg[1]))ns.push(seg.slice());ns.sort((a,b)=>a[0]-b[0]);
 for(let i=1;i<ns.length;i++)if(ns[i][0]<ns[i-1][1]){toast("Ce service chevauche un autre ce jour-là");return}
 const tPo=tc.sg.length?tc.poste:sc.poste,rest=sc.sg.filter((_,i)=>i!==src.i);
 S.pl12.busy=true;
 try{
  if(tpl)await saveTpl12(dd=>{setTpl13(dd,tgt.u,tgt.w,ns,tPo);if(!copy)setTpl13(dd,src.u,src.w,rest,sc.poste)});
  else{await plSet13(tgt.u,tgt.d,{horaires:fmtSg13(ns),poste:tPo,absence:""},true);if(!copy)await plSet13(src.u,src.d,{horaires:fmtSg13(rest),poste:rest.length?sc.poste:"",absence:""},true);await plLoad10(weekStart(tgt.d))}
  toast(copy?"Service copié":"Service déplacé");
 }catch(x){toast(errMsg(x))}finally{S.pl12.busy=false;render()}
}

// ---------- 4. remplissage rapide : on choisit un shift, puis on touche les cases ----------
S.pl12.brush=null;
const _edit13=ACTS.pl12Edit;
ACTS.pl12Edit=async function(b){
 const br=S.pl12.brush;if(br==null||br===""||!S.isAdmin)return _edit13(b);
 if(S.pl12.busy)return;const uid=b.dataset.u,tpl=b.dataset.w!=null,x=tpl?b.dataset.w:b.dataset.d;
 const c=tpl?tplCell12(uid,Number(x)):plCell12(uid,x);let v;
 if(br==="repos")v={horaires:"",poste:"",absence:""};
 else if(ABS12[br]){if(tpl){toast("Les congés se posent sur une semaine précise, pas sur la semaine type");return}v={horaires:"",poste:"",absence:br}}
 else{const p=shifts13()[Number(br)];if(!p)return;v={horaires:normPl10(p.h),poste:(c.sg.length&&c.poste)||eq12(uid).poste||postes12()[0].id,absence:""}}
 S.pl12.busy=true;
 try{if(tpl)await saveTpl12(dd=>setTpl13(dd,uid,x,parsePl9(v.horaires)||[],v.poste));else await plSet13(uid,x,v)}
 catch(e){toast(errMsg(e))}finally{S.pl12.busy=false;render()}
};
ACTS.pl13Brush=function(b){const v=b.dataset.v;S.pl12.brush=v===""||S.pl12.brush===v?null:v;render()};
const _r13b=render;
render=function(){
 if(window.innerWidth>=900&&S.pl12.sx==null)S.pl12.sx=0;
 _r13b();document.body.classList.toggle("brush13",S.route==="planning"&&S.pl12.brush!=null)};

// ---------- 5. fenêtre d'une case : shifts types en un geste, horaires en listes déroulantes ----------
const OPT13=[];for(let m=300;m<=1560;m+=15)OPT13.push(m);
const opt13=v=>{const L=OPT13.includes(v)?OPT13:[...OPT13,v].sort((a,b)=>a-b);return L.map(m=>`<option value="${m}" ${m===v?"selected":""}>${minTxt9(m)}${m>=1440?" (lendemain)":""}</option>`).join("")};
edSheet12=function(){
 const e=S.pl12.ed;if(!e)return;const u=S.profiles.find(p=>p.id===e.uid);if(!u)return;
 if(!e.segs)e.segs=(parsePl9(e.t)||[]).map(p=>p.slice());
 const types=e.tpl?[["travail","Travail"],["repos","Repos"]]:[["travail","Travail"],["repos","Repos"],["cp","Congé payé"],["maladie","Maladie"],["absence","Absence"],["ferie","Férié"],["formation","Formation"]];
 const when=e.tpl?cap10(kdate(addDays(weekStart(S.today),(Number(e.w)+6)%7)).toLocaleDateString("fr-FR",{weekday:"long"}))+" (semaine type)":cap10(frDate(e.d,true));
 const tp=e.tpl?null:tplCell12(e.uid,kdate(e.d).getDay()),sh=shifts13();
 openSheet(`<h3>${esc(u.display_name)} · ${esc(when)}</h3>
  <div class="seg wrap" role="group" aria-label="Type">${types.map(([k,l])=>`<button data-act="pl12Type" data-v="${k}" aria-pressed="${e.type===k}">${l}</button>`).join("")}</div>
  ${e.type==="travail"?`<label class="f">Poste<select id="pl12-po">${postes12().map(p=>`<option value="${esc(p.id)}" ${p.id===e.poste?"selected":""}>${esc(p.nom)}</option>`).join("")}</select></label>
   ${sh.length?`<div class="sub" style="margin-top:6px">En un geste :</div><div class="pr13">${sh.map((p,i)=>`<button class="btn" data-act="pl13Pre" data-i="${i}"><b>${esc(p.nom)}</b><small>${esc(segTx13(p.h))}</small></button>`).join("")}</div>`:""}
   <div class="sub">Ou règle les horaires :</div>
   ${e.segs.map((s,i)=>`<div class="row13"><select data-s13="${i}" data-k="0" aria-label="Début">${opt13(s[0])}</select><span>→</span><select data-s13="${i}" data-k="1" aria-label="Fin">${opt13(s[1])}</select><span class="dur">${s[1]>s[0]?fmtH12(s[1]-s[0]):"?"}</span><button class="btn small" data-act="pl13Del" data-i="${i}" aria-label="Retirer">${ico("x",16)}</button></div>`).join("")}
   <button class="linkbtn" data-act="pl13Add" style="margin:4px 0 8px">+ Ajouter un service</button>`
  :PAID12.includes(e.type)?`<p class="sub">Compte ${fmtH12(dayMin12(e.uid))} dans le total de la semaine (contrat ÷ 5).</p>`:`<p class="sub">Ne compte pas d'heures.</p>`}
  ${tp?`<p class="sub mt0">Semaine type ce jour-là : ${tp.sg.length?esc(segTx13(tp.t)):"repos"}.</p>`:""}
  <div class="btns"><button class="btn primary" data-act="pl12Save">Enregistrer</button>${e.mod?`<button class="btn" data-act="pl12Tpl">Remettre la semaine type</button>`:""}<button class="btn" data-act="closeSheet">Annuler</button></div>`);
};
const keepPo13=()=>{const e=S.pl12.ed,s=$("#pl12-po");if(e&&s)e.poste=s.value};
document.addEventListener("change",ev=>{const t=ev.target;if(!t||t.dataset.s13==null)return;const e=S.pl12.ed;if(!e||!e.segs)return;
 const i=Number(t.dataset.s13),k=Number(t.dataset.k),s=e.segs[i];if(!s)return;const dur=s[1]-s[0];s[k]=Number(t.value);
 if(k===0&&s[1]<=s[0])s[1]=Math.min(s[0]+(dur>0?dur:60),1560);keepPo13();edSheet12()});
Object.assign(ACTS,{
 pl12Type(b){keepPo13();const e=S.pl12.ed;if(!e)return;e.type=b.dataset.v;
  if(e.type==="travail"&&!(e.segs||[]).length){const tp=e.tpl?null:tplCell12(e.uid,kdate(e.d).getDay());e.segs=tp&&tp.sg.length?tp.sg.map(p=>p.slice()):[]}edSheet12()},
 pl13Add(){keepPo13();const e=S.pl12.ed;if(!e)return;e.segs=e.segs||[];const last=e.segs[e.segs.length-1];
  e.segs.push(last?[Math.min(last[1]+180,1380),Math.min(last[1]+480,1560)]:[600,900]);edSheet12()},
 pl13Del(b){keepPo13();const e=S.pl12.ed;if(!e)return;e.segs.splice(Number(b.dataset.i),1);edSheet12()},
 async pl13Pre(b){keepPo13();const e=S.pl12.ed,p=shifts13()[Number(b.dataset.i)];if(!e||!p)return;e.segs=(parsePl9(p.h)||[]).map(x=>x.slice());return ACTS.pl12Save(b)},
 async pl12Save(b){
  keepPo13();const e=S.pl12.ed;if(!e)return;let t="";
  if(e.type==="travail"){const sg=(e.segs||[]).map(p=>p.slice()).sort((a,c)=>a[0]-c[0]);
   if(!sg.length){toast("Choisis un shift ou ajoute un service, ou choisis Repos");return}
   for(const p of sg)if(p[1]<=p[0]){toast("Un service finit avant de commencer");return}
   for(let i=1;i<sg.length;i++)if(sg[i][0]<sg[i-1][1]){toast("Deux services se chevauchent");return}
   t=fmtSg13(sg)}
  await busy(b,async()=>{try{
   if(e.tpl)await saveTpl12(dd=>setTpl13(dd,e.uid,e.w,parsePl9(t)||[],e.poste));
   else await plSet13(e.uid,e.d,{horaires:t,poste:t?e.poste:"",absence:ABS12[e.type]?e.type:""});
   S.pl12.ed=null;closeSheet();toast("Planning mis à jour");render();
  }catch(x){toast(errMsg(x))}});
 }
});

// ---------- 6. copier la semaine précédente / enregistrer comme semaine type ----------
function pplWeek13(){const wk=S.pl10.from,days=[0,1,2,3,4,5,6].map(i=>addDays(wk,i));return{wk,days,ppl:people12(days,false)}}
Object.assign(ACTS,{
 pl13Prev(){openSheet(`<h3>Copier la semaine précédente ?</h3><p class="mt0">Les services de la semaine dernière remplacent ceux de cette semaine. Les congés et absences déjà posés cette semaine sont gardés.</p>
  <div class="btns"><button class="btn primary" data-act="pl13PrevGo">Copier</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async pl13PrevGo(b){const {wk,days,ppl}=pplWeek13(),prev=addDays(wk,-7);
  await busy(b,async()=>{try{await plLoad10(prev);
   for(const u of ppl)for(const d of days){const cur=plCell12(u.id,d);if(cur.abs)continue;const pc=plCell12(u.id,addDays(d,-7));
    const v=pc.abs?{horaires:normPl10(tplCell12(u.id,kdate(d).getDay()).t)||"",poste:tplCell12(u.id,kdate(d).getDay()).poste,absence:""}:{horaires:pc.sg.length?fmtSg13(pc.sg):"",poste:pc.sg.length?pc.poste:"",absence:""};
    await plSet13(u.id,d,v,true)}
   await plLoad10(wk);closeSheet();toast("Semaine précédente copiée");render()}catch(x){toast(errMsg(x))}})},
 pl13AsTpl(){openSheet(`<h3>En faire la semaine type ?</h3><p class="mt0">Les horaires de cette semaine deviennent les horaires habituels, recopiés chaque semaine. Les congés et absences ne sont pas repris dans la semaine type.</p>
  <div class="btns"><button class="btn primary" data-act="pl13AsTplGo">Enregistrer comme semaine type</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async pl13AsTplGo(b){const {wk,days,ppl}=pplWeek13();
  await busy(b,async()=>{try{
   const cells=[];for(const u of ppl)for(const d of days){const c=plCell12(u.id,d);if(!c.abs)cells.push([u.id,kdate(d).getDay(),c.sg,c.poste])}
   await saveTpl12(dd=>{for(const [u,w,sg,po] of cells)setTpl13(dd,u,w,sg,po)});
   const {error}=await S.sb.from("planning").delete().eq("semaine",wk).eq("absence","");if(error)throw error;
   await plLoad10(wk);closeSheet();toast("Semaine type mise à jour");render()}catch(x){toast(errMsg(x))}})}
});

// ---------- 7. écran planning : barre de remplissage rapide, phrase équipe retirée ----------
const _plan13=VIEWS.planning;
VIEWS.planning=()=>{
 let h=_plan13().replace(`<p class="sub">Le planning est fait par le gérant. Une question : demande-lui.</p>`,"");
 if(!S.isAdmin||!S.ready||!h.includes('<div class="w12">'))return h;
 const tpl=!!S.pl12.tpl,br=S.pl12.brush,sh=shifts13(),on=v=>br===v?"primary":"";
 const bar=`<div class="br13"><span class="sub">Remplir vite :</span>${sh.map((p,i)=>`<button class="btn small ${on(String(i))}" data-act="pl13Brush" data-v="${i}">${esc(p.nom)}<small>${esc(segTx13(p.h))}</small></button>`).join("")}
  <button class="btn small ${on("repos")}" data-act="pl13Brush" data-v="repos">Repos</button>${tpl?"":`<button class="btn small ${on("cp")}" data-act="pl13Brush" data-v="cp">Congé payé</button>`}${br!=null?`<button class="btn small" data-act="pl13Brush" data-v="">Arrêter</button>`:""}</div>
  ${br!=null?`<div class="banner info" style="margin-top:8px">Touche les cases à remplir. Touche « Arrêter » pour revenir à la modification case par case.</div>`:`<p class="sub" style="margin:6px 0 0">Sur ordinateur : glisse un service pour le déplacer, avec Ctrl (ou Alt) pour le copier.</p>`}`;
 h=h.replace('<div class="w12">',bar+'<div class="w12">');
 if(!tpl)h=h.replace('<section class="card"><p class="mt0 sub">Touche une case',`<section class="card"><div class="btns" style="margin-bottom:10px"><button class="btn" data-act="pl13Prev">Copier la semaine précédente</button><button class="btn" data-act="pl13AsTpl">En faire la semaine type</button></div><p class="mt0 sub">Touche une case`);
 return h;
};
const _wk13=ACTS.pl12Mode;
ACTS.pl12Mode=function(b){S.pl12.brush=null;return _wk13(b)};

// ---------- 8. réglages : shifts types ----------
const _regl13=VIEWS.reglages;
VIEWS.reglages=()=>{const h=_regl13();if(!S.isAdmin||!S.cfgDraft)return h;const c=full6(S.cfgDraft);
 const sec=`<section class="card"><h3>Shifts types (remplissage rapide du planning)</h3><p class="sub mt0">Les créneaux que tu poses souvent, par exemple « Midi » 10:00-15:00. Ils apparaissent en boutons dans le Planning. Deux plages : « 10:00-15:00, 18:00-23:00 ».</p>
  ${c.shifts12.map((s,i)=>`<div class="grid2"><label class="f">Nom<input id="sh13-n-${i}" type="text" data-cfg="shifts12.${i}.nom" value="${esc(s.nom||"")}" placeholder="—"></label><label class="f">Horaires<input id="sh13-h-${i}" type="text" data-cfg="shifts12.${i}.h" value="${esc(s.h||"")}" placeholder="10:00-15:00"></label></div>`).join("")}</section>`;
 return h.replace('<button class="btn primary block" data-act="saveCfg"',sec+'<button class="btn primary block" data-act="saveCfg"')};
const _save13=ACTS.saveCfg;
ACTS.saveCfg=async function(b){
 const c=S.cfgDraft;
 if(c&&Array.isArray(c.shifts12))for(const s of c.shifts12){const n=String(s.nom||"").trim(),hh=String(s.h||"").trim();if(!n&&!hh)continue;
  if(!n||!hh||!(parsePl9(hh)||[]).length){toast(`Shift type « ${n||hh} » : il faut un nom et des horaires, par exemple 10:00-15:00`);return}s.h=normPl10(hh)}
 return _save13(b);
};
