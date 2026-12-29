"use strict";
// Jamrock Yard HACCP : planning en grille (personnes × jours), couleurs par poste, absences,
// total de la semaine comparé au contrat, semaine type éditable dans la grille, impression

// ---------- réglages ----------
DEF.postes12=[{id:"chef",nom:"Chef.fe",c:"blue"},{id:"commis",nom:"Commis / plongeur",c:"purple"},{id:"alt",nom:"Alternant",c:"green"},{id:"salle",nom:"Salle",c:"orange"},{id:"autre",nom:"Autre",c:"teal"}];
DEF.equipe12={};DEF.prevu_p={};
const _full12=full6;
full6=function(c){
 _full12(c);
 if(!Array.isArray(c.postes12)||!c.postes12.length)c.postes12=clone(DEF.postes12);
 c.postes12=c.postes12.map((p,i)=>Object.assign({},DEF.postes12[i]||{id:"p"+i,c:"teal"},p));
 if(!c.equipe12||typeof c.equipe12!=="object")c.equipe12={};
 if(!c.prevu_p||typeof c.prevu_p!=="object")c.prevu_p={};
 return c;
};
full6(S.cfg);
const ABS12={cp:"Congé payé",maladie:"Maladie",absence:"Absence",ferie:"Férié",formation:"Formation"};
const PAID12=["cp","ferie","formation"];
S.pl12={tpl:false,all:false,ed:null};

(function(){const st=document.createElement("style");st.textContent=`
.w12{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:14px;background:var(--surface);margin:10px 0}
table.g12{border-collapse:separate;border-spacing:0;width:100%;min-width:900px;font-size:13px}
.g12 th,.g12 td{border-bottom:1px solid var(--line);border-right:1px solid var(--line);vertical-align:top;padding:5px}
.g12 thead th{font-weight:600;text-align:center;padding:8px 4px;background:var(--surface);white-space:nowrap}
.g12 thead th .wd{text-transform:capitalize;color:var(--muted)}.g12 thead th b{font-size:17px;margin:0 2px}
.g12 thead th.td12 b{display:inline-grid;place-items:center;min-width:28px;height:28px;border-radius:50%;background:var(--accent);color:var(--accent-fg)}
.g12 thead th em{display:block;font-style:normal;font-size:11px;color:var(--muted)}
.g12 .n12{position:sticky;left:0;z-index:2;background:var(--surface);min-width:108px;max-width:130px;text-align:left}
.g12 thead .n12{z-index:3}
.g12 .n12 b{display:block;font-size:14px;line-height:1.2}.g12 .n12 small{color:var(--gold);font-weight:700}
.g12 tr.me12 .n12 b{color:var(--accent)}
.g12 td.c12{min-width:104px;padding:4px}
.g12 .t12{min-width:84px;text-align:center;vertical-align:middle;white-space:nowrap}
.g12 .t12 b{display:block;font-size:15px}.g12 .t12 .over{color:var(--bad);font-weight:700}.g12 .t12 .under{color:#2f6fdd;font-weight:700}
button.cb12{display:flex;flex-direction:column;gap:4px;width:100%;min-height:52px;background:none;border:0;padding:0;font:inherit;color:inherit;text-align:left;cursor:pointer;position:relative}
.cb12:hover .b12{filter:brightness(.97)}.cb12.mod::after{content:"";position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:var(--gold)}
.cs12{display:flex;flex-direction:column;gap:4px}
.b12{display:grid;grid-template-columns:1fr auto;gap:0 6px;border-radius:7px;padding:5px 7px;border-left:4px solid;line-height:1.25}
.b12 b{font-size:13px;white-space:nowrap}.b12 span{font-size:11.5px;opacity:.8;white-space:nowrap}.b12 small{grid-column:1 / -1;font-size:11.5px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.b12.p-blue{background:#d6e6ff;border-color:#3b7ddd;color:#123a73}.b12.p-purple{background:#ecdeff;border-color:#8b5cf6;color:#40207a}
.b12.p-green{background:#cdf3e1;border-color:#22a06b;color:#0f4d31}.b12.p-orange{background:#ffe4c7;border-color:#f08c2b;color:#6f3700}
.b12.p-teal{background:#cfeff2;border-color:#1aa3b0;color:#0e4a51}.b12.abs{background:#e4e7e4;border-color:#8a948d;color:#353d38}
.b12.off{background:transparent;border:1px dashed var(--line);color:var(--muted);display:block;text-align:center;font-size:12px}
.lg12{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.lg12 .b12{display:inline-block;padding:3px 8px;font-size:12px}
.seg.wrap{flex-wrap:wrap}
body.wide12 main{max-width:1500px}body.wide12 .top-in{max-width:1500px}
.pc12{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0}
@media print{
 @page{size:landscape;margin:8mm}
 body.print12 *{visibility:hidden}
 body.print12 .pr12,body.print12 .pr12 *{visibility:visible}
 body.print12 .pr12{position:absolute;left:0;top:0;width:100%}
 body.print12 .w12{overflow:visible;border:0}body.print12 table.g12{min-width:0;font-size:10px}
 body.print12 .cb12.mod::after{display:none}
}
`;document.head.appendChild(st)})();

// ---------- traductions ----------
Object.assign(EN9,{"Semaine type":"Standard week","Imprimer":"Print","Total":"Total","Congé payé":"Paid leave","Maladie":"Sick leave","Absence":"Absence","Férié":"Public holiday","Formation":"Training",
 "Travail":"Work","Horaires":"Hours","Poste":"Role","Chef.fe":"Chef","Commis / plongeur":"Commis / dishwasher","Alternant":"Apprentice","Salle":"Floor","Autre":"Other","Cette semaine":"This week","Tout le monde":"Everyone","Équipe":"Team"});
for(const k in DAB9)EN9[k+"."]=DAB9[k];
for(const k in MON9)EN9[k]=MON9[k];
EN9R.push([/^Semaine (\d+) · du (.+) au (.+)$/,"Week $1 · $2 to $3"]);

// ---------- données ----------
const postes12=()=>cfg().postes12||DEF.postes12;
const poste12=id=>postes12().find(p=>p.id===id)||{id:"",nom:"",c:"teal"};
const eq12=uid=>(cfg().equipe12||{})[uid]||{};
const contrat12=uid=>{const n=parseNum(eq12(uid).contrat);return !isNaN(n)&&n>0?n:0};
const dayMin12=uid=>Math.round((contrat12(uid)||35)/5*60);
const fmtH12=m=>{m=Math.max(0,Math.round(m));return`${Math.floor(m/60)}h${pad(m%60)}`};
function tplCell12(uid,w){const t=String(((cfg().prevu||{})[uid]||{})[String(w)]||"");return{t,sg:parsePl9(t)||[],poste:((cfg().prevu_p||{})[uid]||{})[String(w)]||eq12(uid).poste||"",abs:"",mod:false}}
function plCell12(uid,d){
 const tp=tplCell12(uid,kdate(d).getDay()),r=plRow10(uid,d);
 if(!r)return tp;
 const t=String(r.horaires||"");return{t,sg:parsePl9(t)||[],poste:r.poste||tp.poste,abs:r.absence||"",mod:true};
}
function isoWeek12(k){const d=kdate(k),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
function weekTot12(uid,days){let m=0;for(const d of days){const c=plCell12(uid,d);if(c.abs){if(PAID12.includes(c.abs))m+=dayMin12(uid)}else m+=c.sg.reduce((s,p)=>s+p[1]-p[0],0)}return m}
function people12(days,tpl){
 const all=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
 if(S.isAdmin&&S.pl12.all)return all;
 return all.filter(p=>{const e=eq12(p.id);if(e.cache)return false;if(p.role!=="admin")return true;
  if(contrat12(p.id))return true;
  return tpl?[0,1,2,3,4,5,6].some(w=>tplCell12(p.id,w).sg.length):days.some(d=>{const c=plCell12(p.id,d);return c.sg.length||c.abs})});
}

// ---------- grille ----------
function blocks12(uid,c){
 if(c.abs){const h=PAID12.includes(c.abs)?dayMin12(uid):0;return`<div class="b12 abs"><b>${esc(ABS12[c.abs]||c.abs)}</b>${h?`<span>${fmtH12(h)}</span>`:""}</div>`}
 if(c.sg.length){const p=poste12(c.poste);return c.sg.map(s=>`<div class="b12 p-${p.c}"><b>${minTxt9(s[0])} - ${minTxt9(s[1])}</b><span>${fmtH12(s[1]-s[0])}</span>${p.nom?`<small>${esc(p.nom)}</small>`:""}</div>`).join("")}
 return`<div class="b12 off">Repos</div>`;
}
function grid12(ppl,days,tpl){
 const adm=S.isAdmin,WD=[1,2,3,4,5,6,0];
 const head=tpl?WD.map(w=>`<th><span class="wd">${esc(kdate(addDays(weekStart(S.today),(w+6)%7)).toLocaleDateString("fr-FR",{weekday:"long"}))}</span></th>`).join("")
  :days.map(d=>{const x=kdate(d),p=dayPlan(cfg(),d),closed=!p.midi&&!p.soir;
   return`<th class="${d===S.today?"td12":""}"><span class="wd">${esc(x.toLocaleDateString("fr-FR",{weekday:"short"}))}</span> <b>${x.getDate()}</b> <span>${esc(x.toLocaleDateString("fr-FR",{month:"short"}))}</span>${closed?`<em>Fermé</em>`:""}</th>`}).join("");
 const rows=ppl.map(u=>{
  const me=!!S.me&&u.id===S.me.id,ct=contrat12(u.id);
  const cells=(tpl?WD:days).map((x,i)=>{const c=tpl?tplCell12(u.id,x):plCell12(u.id,x),inner=blocks12(u.id,c);
   return`<td class="c12">${adm?`<button class="cb12 ${c.mod?"mod":""}" data-act="pl12Edit" data-u="${esc(u.id)}" ${tpl?`data-w="${x}"`:`data-d="${x}"`} ${c.mod?'title="Modifié pour cette semaine"':""}>${inner}</button>`:`<div class="cs12">${inner}</div>`}</td>`}).join("");
  let tot="";
  if(!tpl&&(adm||me)){const m=weekTot12(u.id,days),df=ct?m-ct*60:0;
   tot=`<b>${fmtH12(m)}</b>${ct&&Math.abs(df)>=1?`<small class="${df>0?"over":"under"}">${df>0?"+":"−"}${fmtH12(Math.abs(df))}</small>`:""}`}
  return`<tr class="${me?"me12":""}"><th class="n12" scope="row"><b>${esc(u.display_name)}</b>${ct?`<small>${String(ct).replace(".",",")}h</small>`:""}</th>${cells}${tpl?"":`<td class="t12">${tot}</td>`}</tr>`}).join("");
 return`<div class="w12"><table class="g12"><thead><tr><th class="n12">${tpl?"Semaine type":"Équipe"}</th>${head}${tpl?"":`<th class="t12">Total</th>`}</tr></thead><tbody>${rows||`<tr><td class="c12" colspan="9"><span class="sub">Personne au planning pour l'instant.</span></td></tr>`}</tbody></table></div>`;
}
VIEWS.planning=()=>{
 if(!S.ready)return loading();
 const P=S.pl10,Q=S.pl12,adm=S.isAdmin;if(!P.from)P.from=weekStart(S.today);
 const tpl=adm&&Q.tpl,wk=P.from;
 if(!tpl&&!(wk in P.weeks)){if(!P.loading){P.loading=true;plLoad10(wk).finally(()=>{P.loading=false;queueRender()})}return`<div class="head"><h2>Planning</h2></div>`+loading()}
 const days=[0,1,2,3,4,5,6].map(i=>addDays(wk,i)),ppl=people12(days,tpl);
 const nav=tpl?"":`<div class="seg"><button class="btn small" data-act="pl10Wk" data-v="-7">←</button>${wk!==weekStart(S.today)?`<button class="btn small" data-act="pl10Wk" data-v="0">Cette semaine</button>`:""}<button class="btn small" data-act="pl10Wk" data-v="7">→</button><button class="btn small" data-act="pl12Print">Imprimer</button></div>`;
 const mode=adm?`<div class="seg" role="group" aria-label="Vue"><button data-act="pl12Mode" data-v="sem" aria-pressed="${!tpl}">Semaine</button><button data-act="pl12Mode" data-v="tpl" aria-pressed="${tpl}">Semaine type</button><button data-act="pl12All" aria-pressed="${!!Q.all}">Tout le monde</button></div>`:"";
 const warns=adm&&!tpl?ppl.map(u=>({u,...plWarn10(u.id,days)})).filter(s=>s.w.length):[];
 const legend=`<div class="lg12">${postes12().map(p=>`<span class="b12 p-${p.c}">${esc(p.nom)}</span>`).join("")}<span class="b12 abs">Congé payé · Maladie · Absence</span></div>`;
 return`<div class="pr12"><div class="head"><div><h2>Planning</h2><div class="sub">${tpl?"Les horaires habituels, recopiés chaque semaine":`Semaine ${isoWeek12(wk)} · du ${esc(frDay(wk).slice(0,5))} au ${esc(frDay(addDays(wk,6)).slice(0,5))}`}</div></div></div>
 <div class="pc12">${mode}${nav}</div>
 ${P.err?`<div class="banner bad">${esc(P.err)}</div>`:""}
 ${tpl?`<div class="banner info">Tu modifies la semaine type : chaque semaine la reprend, sauf les jours changés dans la vue Semaine.</div>`:""}
 ${grid12(ppl,days,tpl)}${legend}</div>
 ${warns.length?`<section class="card flat"><div class="row"><h3>À vérifier</h3></div>${warns.map(s=>`<div class="row"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(s.u.display_name)}</div><div class="s">${esc(s.w.join(" · "))}</div></div></div>`).join("")}</section>`:""}
 ${adm?`<section class="card"><p class="mt0 sub">Touche une case pour la changer${tpl?"":" pour cette semaine seulement (un point jaune la signale)"}. Le contrat et le poste habituel de chacun se règlent dans Réglages → Planning : équipe et postes. Un congé payé, un férié ou une formation compte une journée (contrat ÷ 5).</p>
  ${!tpl&&(P.weeks[wk]||[]).length?`<button class="btn" data-act="pl10Reset">Revenir à la semaine type pour cette semaine</button>`:""}</section>`
  :`<p class="sub">Le planning est fait par le gérant. Une question : demande-lui.</p>`}`;
};

const _render12=render;
render=function(){
 _render12();document.body.classList.toggle("wide12",!!S.me&&S.route==="planning");
 const w=S.route==="planning"?document.querySelector(".w12"):null;if(!w||w.scrollWidth<=w.clientWidth)return;
 const Q=S.pl12,apply=()=>{if(!w.isConnected)return;
  if(Q.sx==null){const th=w.querySelector("thead th.td12"),n=w.querySelector("thead .n12");w.scrollLeft=th&&n?Math.max(0,Math.round(th.getBoundingClientRect().left-w.getBoundingClientRect().left+w.scrollLeft-n.offsetWidth)):0}
  else w.scrollLeft=Q.sx};
 const mine=()=>{Q.sx=w.scrollLeft};["pointerdown","touchstart","wheel","keydown"].forEach(ev=>w.addEventListener(ev,()=>{w.addEventListener("scroll",mine,{passive:true})},{passive:true,once:true}));
 requestAnimationFrame(apply);if(Q.sx==null)setTimeout(apply,400);
};

// ---------- modification d'une case ----------
async function saveTpl12(mut){
 const {data,error}=await S.sb.from("settings").select("data").eq("id",1).maybeSingle();if(error)throw error;
 const d=clone((data&&data.data)||{});mut(d);
 const {error:e2}=await S.sb.from("settings").upsert({id:1,data:d});if(e2)throw e2;
 setCfg(d);S.cfgDraft=null;
}
async function plSet12(uid,d,v){
 const ex=plRow10(uid,d),wk=weekStart(d),tp=tplCell12(uid,kdate(d).getDay());
 const same=!v.absence&&normPl10(v.horaires)===normPl10(tp.t)&&(!v.horaires||v.poste===tp.poste);
 if(same){if(ex){const {error}=await S.sb.from("planning").delete().eq("id",ex.id);if(error)throw error}}
 else if(ex){const {error}=await S.sb.from("planning").update(v).eq("id",ex.id);if(error)throw error}
 else{const {error}=await S.sb.from("planning").insert(Object.assign({semaine:wk,user_id:uid,jour:kdate(d).getDay()},v));if(error)throw error}
 await plLoad10(wk);
}
function edSheet12(){
 const e=S.pl12.ed;if(!e)return;const u=S.profiles.find(p=>p.id===e.uid);if(!u)return;
 const types=e.tpl?[["travail","Travail"],["repos","Repos"]]:[["travail","Travail"],["repos","Repos"],["cp","Congé payé"],["maladie","Maladie"],["absence","Absence"],["ferie","Férié"],["formation","Formation"]];
 const when=e.tpl?cap10(kdate(addDays(weekStart(S.today),(Number(e.w)+6)%7)).toLocaleDateString("fr-FR",{weekday:"long"}))+" (semaine type)":cap10(frDate(e.d,true));
 const tp=e.tpl?null:tplCell12(e.uid,kdate(e.d).getDay());
 openSheet(`<h3>${esc(u.display_name)} · ${esc(when)}</h3>
  <div class="seg wrap" role="group" aria-label="Type">${types.map(([k,l])=>`<button data-act="pl12Type" data-v="${k}" aria-pressed="${e.type===k}">${l}</button>`).join("")}</div>
  ${e.type==="travail"?`<label class="f">Horaires<input id="pl12-in" type="text" value="${esc(e.t)}" placeholder="10:00-15:30, 18:00-23:00" autocomplete="off"></label>
   <label class="f">Poste<select id="pl12-po">${postes12().map(p=>`<option value="${esc(p.id)}" ${p.id===e.poste?"selected":""}>${esc(p.nom)}</option>`).join("")}</select></label>
   <p class="sub mt0">Une ou deux plages, par exemple « 10:00-15:30, 18:00-23:00 ».</p>`
  :PAID12.includes(e.type)?`<p class="sub">Compte ${fmtH12(dayMin12(e.uid))} dans le total de la semaine (contrat ÷ 5).</p>`:`<p class="sub">Ne compte pas d'heures.</p>`}
  ${tp?`<p class="sub mt0">Semaine type ce jour-là : ${tp.sg.length?esc(tp.t):"repos"}.</p>`:""}
  <div class="btns"><button class="btn primary" data-act="pl12Save">Enregistrer</button>${e.mod?`<button class="btn" data-act="pl12Tpl">Remettre la semaine type</button>`:""}<button class="btn" data-act="closeSheet">Annuler</button></div>`);
}
const keep12=()=>{const e=S.pl12.ed;if(!e)return;const i=$("#pl12-in"),s=$("#pl12-po");if(i)e.t=i.value;if(s)e.poste=s.value};
const _wk12=ACTS.pl10Wk;ACTS.pl10Wk=function(b){S.pl12.sx=null;return _wk12(b)};
Object.assign(ACTS,{
 pl12Mode(b){S.pl12.tpl=b.dataset.v==="tpl";S.pl12.sx=null;render();window.scrollTo(0,0)},
 pl12All(){S.pl12.all=!S.pl12.all;render()},
 pl12Print(){document.body.classList.add("print12");const off=()=>{document.body.classList.remove("print12");window.removeEventListener("afterprint",off)};window.addEventListener("afterprint",off);setTimeout(()=>{window.print();setTimeout(off,1500)},50)},
 pl12Edit(b){
  if(!S.isAdmin)return;const uid=b.dataset.u,tpl=b.dataset.w!=null;
  const c=tpl?tplCell12(uid,Number(b.dataset.w)):plCell12(uid,b.dataset.d);
  S.pl12.ed={uid,tpl,w:b.dataset.w,d:b.dataset.d,type:c.abs||(c.sg.length?"travail":"repos"),t:c.sg.length?c.t:"",poste:c.poste||eq12(uid).poste||postes12()[0].id,mod:c.mod};
  edSheet12();
 },
 pl12Type(b){keep12();const e=S.pl12.ed;if(!e)return;e.type=b.dataset.v;if(e.type==="travail"&&!e.t){const tp=e.tpl?null:tplCell12(e.uid,kdate(e.d).getDay());if(tp&&tp.sg.length)e.t=tp.t}edSheet12();const i=$("#pl12-in");if(i)i.focus()},
 async pl12Save(b){
  keep12();const e=S.pl12.ed;if(!e)return;let t="";
  if(e.type==="travail"){t=normPl10(String(e.t||"").trim());if(t===null){toast("Horaire illisible : écris par exemple 10:00-15:30");return}if(!t){toast("Indique les horaires, ou choisis Repos");return}}
  await busy(b,async()=>{try{
   if(e.tpl)await saveTpl12(dd=>{const w=String(e.w);dd.prevu=dd.prevu||{};(dd.prevu[e.uid]=dd.prevu[e.uid]||{})[w]=t;dd.prevu_p=dd.prevu_p||{};(dd.prevu_p[e.uid]=dd.prevu_p[e.uid]||{})[w]=t?e.poste:""});
   else await plSet12(e.uid,e.d,{horaires:t,poste:t?e.poste:"",absence:ABS12[e.type]?e.type:""});
   S.pl12.ed=null;closeSheet();toast("Planning mis à jour");render();
  }catch(x){toast(errMsg(x))}});
 },
 async pl12Tpl(b){const e=S.pl12.ed;if(!e||e.tpl)return;await busy(b,async()=>{try{const ex=plRow10(e.uid,e.d);if(ex){const {error}=await S.sb.from("planning").delete().eq("id",ex.id);if(error)throw error}await plLoad10(weekStart(e.d));S.pl12.ed=null;closeSheet();toast("Semaine type remise");render()}catch(x){toast(errMsg(x))}})}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="pl12-in"){e.preventDefault();const b=document.querySelector('#sheet [data-act="pl12Save"]');if(b&&!b.disabled)b.click()}});

// ---------- réglages : contrat et poste habituel de chacun ----------
function eqSection12(c){
 const ppl=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr")),P=c.postes12||DEF.postes12;
 return`<section class="card"><h3>Planning : équipe et postes</h3><p class="sub mt0">Heures du contrat par semaine et poste habituel de chacun : ils servent au total et aux couleurs du planning. « Masquer » retire quelqu'un du planning (par exemple un gérant qui ne fait pas de service).</p>
 ${ppl.map(p=>{const e=(c.equipe12||{})[p.id]||{};return`<div style="border-top:1px solid var(--line);padding-top:8px;margin-top:8px"><b>${esc(p.display_name)}</b>
  <div class="grid2"><label class="f">Contrat (h / semaine)<input id="eq12-c-${esc(p.id)}" type="text" inputmode="decimal" data-cfg="equipe12.${esc(p.id)}.contrat" value="${esc(e.contrat??"")}" placeholder="39"></label>
  <label class="f">Poste habituel<select id="eq12-p-${esc(p.id)}" data-cfg="equipe12.${esc(p.id)}.poste"><option value="">—</option>${P.map(x=>`<option value="${esc(x.id)}" ${e.poste===x.id?"selected":""}>${esc(x.nom)}</option>`).join("")}</select></label></div>
  <label class="cbx"><input type="checkbox" id="eq12-h-${esc(p.id)}" data-cfg="equipe12.${esc(p.id)}.cache" ${e.cache?"checked":""}>Masquer du planning</label></div>`}).join("")}
 <h4 style="margin:14px 0 4px">Noms des postes</h4><div class="grid2">${P.map((x,i)=>`<label class="f"><span class="b12 p-${x.c}" style="display:inline-block;padding:1px 8px">couleur</span><input id="po12-${i}" type="text" data-cfg="postes12.${i}.nom" value="${esc(x.nom)}"></label>`).join("")}</div></section>`;
}
const _regl12=VIEWS.reglages;
VIEWS.reglages=()=>{const h=_regl12();if(!S.isAdmin||!S.cfgDraft)return h;const c=full6(S.cfgDraft);
 return h.replace('<button class="btn primary block" data-act="saveCfg"',eqSection12(c)+'<button class="btn primary block" data-act="saveCfg"')};
const _save12=ACTS.saveCfg;
ACTS.saveCfg=async function(b){
 const c=S.cfgDraft;
 if(c&&c.equipe12)for(const u in c.equipe12){const v=c.equipe12[u].contrat;if(v!==""&&v!=null){const n=parseNum(v);if(isNaN(n)||n<0||n>60){toast(`Contrat illisible pour ${S.names[u]||""} : écris par exemple 39`);return}}}
 if(c&&Array.isArray(c.postes12))for(const p of c.postes12)if(!String(p.nom||"").trim()){toast("Chaque poste doit avoir un nom");return}
 return _save12(b);
};
