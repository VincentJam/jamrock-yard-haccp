"use strict";
// Jamrock Yard HACCP : planning de l'équipe (semaine type + changements semaine par semaine),
// bouton de langue dans la barre du haut, pointage réservé à la tablette de la salle (option)

IC.cal='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>';
(function(){const st=document.createElement("style");st.textContent=`
.lang10{font:inherit;font-size:12.5px;font-weight:700;color:var(--fg);background:transparent;border:1px solid var(--line);border-radius:999px;padding:6px 10px;cursor:pointer;flex:none;line-height:1}
.nx10{display:flex;align-items:center;gap:12px;margin:10px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);text-decoration:none;color:inherit}
.nx10 .grow{min-width:0}.nx10 b{display:block;font-size:15.5px}.nx10 small{display:block;color:var(--muted);font-size:13px}.nx10 svg{flex:none;color:var(--accent)}
.pd10{padding:10px 0;border-top:1px solid var(--line)}.pd10:first-child{border-top:0;padding-top:0}
.pd10h{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:700;margin-bottom:2px}
.pl10{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;padding:7px 0;font:inherit;color:inherit;min-height:40px}
button.pl10{cursor:pointer;border-radius:8px}button.pl10:hover{background:var(--sunk)}
.pl10 .n{min-width:88px;font-weight:600}.pl10 .h{flex:1;min-width:0}.pl10.me .n{color:var(--accent)}.pl10 .off{color:var(--muted)}
.sum10{display:flex;flex-wrap:wrap;gap:8px;padding:4px 0 8px}.sum10 span{border:1px solid var(--line);border-radius:999px;padding:5px 11px;font-size:13.5px}
.sum10 .bad{border-color:var(--bad);color:var(--bad)}
`;document.head.appendChild(st)})();

// ---------- traductions ----------
Object.assign(EN9,{
 "Planning":"Schedule","Repos":"Day off","Fermé":"Closed","modifié":"changed","(toi)":"(you)","Personne de prévu":"Nobody scheduled",
 "Ton prochain service":"Your next shift","En service":"On shift","Planning de la semaine":"This week's schedule","Heures prévues":"Planned hours",
 "Rien de prévu pour toi pour l'instant":"Nothing scheduled for you yet","Le planning est fait par le gérant. Une question : demande-lui.":"The manager makes the schedule. Any question: ask them.",
 "Le pointage se fait sur la tablette de la salle":"Clock in on the dining room tablet",
 "Pointe ton arrivée et ton départ sur la tablette de la salle.":"Clock in and out on the dining room tablet.","Semaine d'avant":"Previous week","Semaine d'après →":"Next week →","← Semaine d'avant":"← Previous week","Cette semaine":"This week","aujourd'hui":"today","Langue":"Language"
});
EN9R.push(
 [/^aujourd'hui · /,"today · "],[/^demain · /,"tomorrow · "],[/^jusqu'à (.+)$/,"until $1"],
 [/^Semaine du (.+) au (.+)$/,"Week of $1 to $2"],[/ → /g," → "]
);

// ---------- 1. langue : un petit bouton dans la barre du haut ----------
(function(){const top=document.querySelector("#top .top-in"),chip=document.getElementById("userchip");
 if(top&&!document.getElementById("lang10")){const b=document.createElement("button");b.id="lang10";b.className="lang10";b.type="button";b.dataset.act="lang10";b.hidden=true;top.insertBefore(b,chip||null)}})();
function lang10Upd(){const b=document.getElementById("lang10");if(!b)return;const en=LANG9.en();b.hidden=!S.me;b.textContent=en?"FR":"EN";b.setAttribute("aria-label",en?"Passer en français":"Switch to English");b.title=b.getAttribute("aria-label")}
ACTS.lang10=function(){LANG9.set(LANG9.en()?"fr":"en");render()};
const _render11=render;
render=function(){_render11();lang10Upd()};

// ---------- 2. planning ----------
S.pl10={weeks:{},from:null,loading:false,err:null};
async function plLoad10(wk){
 try{const {data,error}=await S.sb.from("planning").select("*").eq("semaine",wk);if(error)throw error;S.pl10.weeks[wk]=data||[];S.pl10.err=null}
 catch(e){if(!S.pl10.weeks[wk])S.pl10.weeks[wk]=[];S.pl10.err=isNet(e)?"Pas de réseau : planning peut-être pas à jour":"Planning indisponible pour l'instant"}
}
const _load11=loadAll;
loadAll=async function(){await _load11();const w=weekStart(S.today);await Promise.all([plLoad10(w),plLoad10(addDays(w,7))])};
function plRow10(uid,d){const w=weekStart(d),wd=kdate(d).getDay();return (S.pl10.weeks[w]||[]).find(r=>r.user_id===uid&&Number(r.jour)===wd)||null}
function plTpl10(uid,d){return String(((cfg().prevu||{})[uid]||{})[String(kdate(d).getDay())]||"")}
function plTxt10(uid,d){const r=plRow10(uid,d);return r?{t:String(r.horaires||""),mod:true}:{t:plTpl10(uid,d),mod:false}}
const plSeg10=(uid,d)=>parsePl9(plTxt10(uid,d).t)||[];
const cap10=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const segTxt10=sg=>sg.map(p=>minTxt9(p[0])+" → "+minTxt9(p[1])).join(" · ");
const normPl10=t=>{const sg=parsePl9(t);return sg?sg.map(p=>minTxt9(p[0])+"-"+minTxt9(p[1])).join(", "):null};
// les heures prévues (écran Heures) suivent le planning de la semaine
prevuDay9=function(uid,d){return plSeg10(uid,d)};

function nextShift10(uid){
 const now=nowMin6();
 for(let i=0;i<8;i++){const d=addDays(S.today,i),sg=plSeg10(uid,d);if(!sg.length)continue;
  if(i===0){const cur=sg.find(p=>now>=p[0]&&now<p[1]);if(cur)return{on:true,end:cur[1]};const rest=sg.filter(p=>p[0]>now);if(!rest.length)continue;return{d,i,sg:rest}}
  return{d,i,sg}}
 return null;
}
const ptTab10=()=>!!cfg().pt_tablette&&!TAB.on();
const _home11=home8;
home8=function(){
 let h=_home11();
 if(ptTab10())h=h.replace(/<button class="pt8[^"]*" data-act="pt8">[\s\S]*?<\/button>/,"");
 if(!S.me||TAB.on())return h;
 const ns=nextShift10(S.me.id);
 if(!ns&&S.isAdmin)return h;
 const body=ns&&ns.on?`<b>En service</b><small>jusqu'à ${minTxt9(ns.end)}</small>`
  :ns?`<b>Ton prochain service</b><small>${ns.i===0?"aujourd'hui":ns.i===1?"demain":esc(frDate(ns.d))} · ${esc(segTxt10(ns.sg))}</small>`
  :`<b>Planning de la semaine</b><small>Rien de prévu pour toi pour l'instant</small>`;
 const nx=`<a class="nx10" href="#planning">${ico("cal",26)}<span class="grow">${body}</span><span class="chev">${ico("chev",18)}</span></a>`;
 return h.includes('<div class="g8">')?h.replace('<div class="g8">',nx+'<div class="g8">'):h;
};

MODS.push({id:"planning",t:"Planning",i:"cal",d:"Horaires de l'équipe, semaine par semaine"});
function plWarn10(uid,days){
 const L=cfg().limites,w=[];let tot=0;
 days.forEach((d,i)=>{const sg=plSeg10(uid,d),m=sg.reduce((s,p)=>s+p[1]-p[0],0);tot+=m;const dd=frDay(d).slice(0,5);
  if(m>L.jour*60)w.push(`${dd} : plus de ${L.jour} h`);
  if(sg.length&&sg[sg.length-1][1]-sg[0][0]>L.amplitude*60)w.push(`${dd} : amplitude de plus de ${L.amplitude} h`);
  if(i){const a=plSeg10(uid,days[i-1]);if(a.length&&sg.length&&sg[0][0]+1440-a[a.length-1][1]<L.repos*60)w.push(`${dd} : moins de ${L.repos} h de repos`)}});
 if(tot>L.semaine*60)w.push(`plus de ${L.semaine} h sur la semaine`);
 return{tot,w};
}
VIEWS.planning=()=>{
 if(!S.ready)return loading();
 const P=S.pl10;if(!P.from)P.from=weekStart(S.today);
 const wk=P.from;
 if(!(wk in P.weeks)){if(!P.loading){P.loading=true;plLoad10(wk).finally(()=>{P.loading=false;queueRender()})}return`<div class="head"><h2>Planning</h2></div>`+loading()}
 const adm=S.isAdmin,to=addDays(wk,6),days=[0,1,2,3,4,5,6].map(i=>addDays(wk,i));
 const ppl=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
 const shown=adm?ppl:ppl.filter(u=>days.some(d=>plSeg10(u.id,d).length));
 const sums=shown.map(u=>({u,...plWarn10(u.id,days)})).filter(s=>s.tot>0);
 const closed=d=>{const p=dayPlan(cfg(),d);return !p.midi&&!p.soir};
 const dayHtml=d=>{
  const lines=shown.map(u=>{const x=plTxt10(u.id,d),sg=parsePl9(x.t)||[];if(!adm&&!sg.length)return"";const me=!!S.me&&u.id===S.me.id;
   const inner=`<span class="n">${esc(u.display_name)}${me?" <small>(toi)</small>":""}</span><span class="h ${sg.length?"":"off"}">${sg.length?esc(segTxt10(sg)):"Repos"}</span>${x.mod?`<span class="pill neutral">modifié</span>`:""}`;
   return adm?`<button class="pl10 ${me?"me":""}" data-act="pl10Edit" data-u="${esc(u.id)}" data-d="${d}">${inner}<span class="chev">${ico("chev",16)}</span></button>`:`<div class="pl10 ${me?"me":""}">${inner}</div>`}).join("");
  return`<div class="pd10"><div class="pd10h">${esc(cap10(frDate(d,true)))}${d===S.today?` <span class="pill ok">aujourd'hui</span>`:""}${closed(d)?` <span class="pill neutral">Fermé</span>`:""}</div>${lines||`<div class="sub">Personne de prévu</div>`}</div>`};
 const warns=adm?sums.filter(s=>s.w.length):[];
 return`<div class="head"><div><h2>Planning</h2><div class="sub">Semaine du ${esc(frDay(wk).slice(0,5))} au ${esc(frDay(to).slice(0,5))}</div></div></div>
 <div class="btns"><button class="btn small" data-act="pl10Wk" data-v="-7">← Semaine d'avant</button>${wk!==weekStart(S.today)?`<button class="btn small" data-act="pl10Wk" data-v="0">Cette semaine</button>`:""}<button class="btn small" data-act="pl10Wk" data-v="7">Semaine d'après →</button></div>
 ${P.err?`<div class="banner bad">${esc(P.err)}</div>`:""}
 ${sums.length?`<section class="card flat"><div class="row"><h3>Heures prévues</h3></div><div class="row"><div class="sum10">${sums.map(s=>`<span class="${adm&&s.w.length?"bad":""}">${esc(s.u.display_name)} · ${fmtDur8(s.tot*60000)}</span>`).join("")}</div></div>
  ${warns.map(s=>`<div class="row"><span class="stripe bad"></span><div class="grow"><div class="t">${esc(s.u.display_name)}</div><div class="s">${esc(s.w.join(" · "))}</div></div></div>`).join("")}</section>`:""}
 <section class="card">${days.map(dayHtml).join("")}</section>
 ${adm?`<section class="card"><p class="mt0 sub">Touche une ligne pour changer l'horaire de cette semaine seulement. La semaine type (les horaires habituels) se règle dans Réglages ; elle se recopie toute seule chaque semaine. Limites : ${esc(String(cfg().limites.jour))} h par jour, ${esc(String(cfg().limites.amplitude))} h d'amplitude, ${esc(String(cfg().limites.repos))} h de repos, ${esc(String(cfg().limites.semaine))} h par semaine.</p>
  <div class="btns"><a class="btn" href="#reglages">Modifier la semaine type</a>${(P.weeks[wk]||[]).length?`<button class="btn" data-act="pl10Reset">Revenir à la semaine type</button>`:""}</div></section>`
  :`<p class="sub">Le planning est fait par le gérant. Une question : demande-lui.</p>`}`;
};
async function plSet10(uid,d,txt,reset){
 const ex=plRow10(uid,d),wk=weekStart(d);
 if(!reset&&!ex&&normPl10(txt)===normPl10(plTpl10(uid,d)))return plLoad10(wk);
 if(!reset&&ex&&normPl10(txt)===normPl10(plTpl10(uid,d)))reset=true;
 if(reset){if(ex){const {error}=await S.sb.from("planning").delete().eq("id",ex.id);if(error)throw error}}
 else if(ex){const {error}=await S.sb.from("planning").update({horaires:txt}).eq("id",ex.id);if(error)throw error}
 else{const {error}=await S.sb.from("planning").insert({semaine:wk,user_id:uid,jour:kdate(d).getDay(),horaires:txt});if(error)throw error}
 await plLoad10(wk);
}
function plDone10(m){closeSheet();toast(m);render()}
Object.assign(ACTS,{
 pl10Wk(b){const P=S.pl10,v=Number(b.dataset.v);P.from=v===0?weekStart(S.today):addDays(P.from,v);delete P.weeks[P.from];render();window.scrollTo(0,0)},
 pl10Edit(b){
  const u=S.profiles.find(p=>p.id===b.dataset.u),d=b.dataset.d;if(!u||!S.isAdmin)return;
  const x=plTxt10(u.id,d),tpl=plTpl10(u.id,d);S.pl10.edit={u:u.id,d};
  openSheet(`<h3>${esc(u.display_name)} · ${esc(frDate(d,true))}</h3>
   <label class="f">Horaires<input id="pl10-in" type="text" value="${esc(x.t)}" placeholder="10:00-15:30, 18:00-23:00" autocomplete="off"></label>
   <p class="sub mt0">Une ou deux plages, par exemple « 10:00-15:30, 18:00-23:00 ». Vide = repos. Semaine type : ${tpl?esc(tpl):"repos"}.</p>
   <div class="btns"><button class="btn primary" data-act="pl10Save">Enregistrer</button><button class="btn" data-act="pl10Off">Repos ce jour-là</button>${x.mod?`<button class="btn" data-act="pl10Tpl">Remettre la semaine type</button>`:""}<button class="btn" data-act="closeSheet">Annuler</button></div>`);
 },
 async pl10Save(b){
  const e=S.pl10.edit;if(!e)return;const raw=String(($("#pl10-in")||{}).value||"").trim(),n=normPl10(raw);
  if(n===null){toast("Horaire illisible : écris par exemple 10:00-15:30");return}
  await busy(b,async()=>{try{await plSet10(e.u,e.d,n,false);plDone10("Planning mis à jour")}catch(x){toast(errMsg(x))}});
 },
 async pl10Off(b){const e=S.pl10.edit;if(!e)return;await busy(b,async()=>{try{await plSet10(e.u,e.d,"",false);plDone10("Repos enregistré")}catch(x){toast(errMsg(x))}})},
 async pl10Tpl(b){const e=S.pl10.edit;if(!e)return;await busy(b,async()=>{try{await plSet10(e.u,e.d,"",true);plDone10("Semaine type remise")}catch(x){toast(errMsg(x))}})},
 pl10Reset(){openSheet(`<h3>Revenir à la semaine type ?</h3><p class="mt0">Les changements faits pour la semaine du ${esc(frDay(S.pl10.from).slice(0,5))} seront effacés. La semaine type ne change pas.</p>
  <div class="btns"><button class="btn danger" data-act="pl10ResetGo">Revenir à la semaine type</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async pl10ResetGo(b){const wk=S.pl10.from;await busy(b,async()=>{try{const {error}=await S.sb.from("planning").delete().eq("semaine",wk);if(error)throw error;await plLoad10(wk);plDone10("Semaine type remise")}catch(x){toast(errMsg(x))}})}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="pl10-in"){e.preventDefault();const b=document.querySelector('#sheet [data-act="pl10Save"]');if(b&&!b.disabled)b.click()}});

// écran Heures : le prévu vient du planning de la semaine affichée
const _heures11=VIEWS.heures;
VIEWS.heures=()=>{
 const H=S.h8;
 if(S.ready&&H&&H.from&&!(H.from in S.pl10.weeks)&&!S.pl10.loadingH){S.pl10.loadingH=true;plLoad10(H.from).finally(()=>{S.pl10.loadingH=false;queueRender()})}
 return _heures11().replace("Prévu = horaires réglés dans Réglages → Horaires prévus de l'équipe.","Prévu = planning de la semaine (semaine type + changements).")
  .replace(`<a class="btn" href="#reglages">Horaires prévus</a>`,`<a class="btn" href="#planning">Planning</a>`);
};

// ---------- 3. pointage seulement sur la tablette de la salle (option) : ailleurs, pas de bouton ----------
DEF.pt_tablette=false;
const _pt11=ACTS.pt8;
ACTS.pt8=function(b){
 if(ptTab10()){openSheet(`<h3>Le pointage se fait sur la tablette de la salle</h3><p class="mt0">Pointe ton arrivée et ton départ sur la tablette de la salle.</p><button class="btn primary block" data-act="closeSheet">OK</button>`);return}
 return _pt11(b);
};
// tablette partagée : bouton Arrivée / Départ dès l'écran « Qui fait la saisie ? » (sans se connecter)
const _auth11=VIEWS.auth;
VIEWS.auth=()=>{
 const h=_auth11();if(!TAB.on()||!h.includes('data-act="lockPick"'))return h;
 const btn=`<button class="pt8" data-act="pt8" style="margin:0 0 22px">${ico("clock",36)}<span><b>ARRIVÉE / DÉPART</b><small>Clock in / out · avec ton code employé</small></span></button>`;
 return h.replace('<div class="auth" style="max-width:720px">','<div class="auth" style="max-width:720px">'+btn);
};
// réglages : semaine type renommée, option de pointage
const _regl11=VIEWS.reglages;
VIEWS.reglages=()=>{
 let h=_regl11();if(!S.isAdmin||!S.cfgDraft)return h;const c=S.cfgDraft;
 h=h.replace("<h3>Horaires prévus de l'équipe</h3><p class=\"sub mt0\">Pour comparer avec les heures pointées.","<h3>Semaine type de l'équipe</h3><p class=\"sub mt0\">Les horaires habituels : ils se recopient chaque semaine dans le Planning, où tu peux changer une semaine précise. Ils servent aussi à comparer avec les heures pointées.");
 const sec=`<section class="card"><h3>Pointage</h3><label class="cbx"><input type="checkbox" id="c-pttab" data-cfg="pt_tablette" ${c.pt_tablette?"checked":""}>Pointer seulement sur la tablette de la salle</label>
  <p class="sub mt0">Le bouton Arrivée / Départ n'apparaît que sur la tablette de la salle. Sur les téléphones et les ordinateurs, il disparaît : il reste les autres modules et le planning. Pour déclarer la tablette : sur la tablette, Plus → Mode tablette partagée. Chaque pointage garde l'appareil utilisé.</p></section>`;
 return h.replace('<button class="btn primary block" data-act="saveCfg"',sec+'<button class="btn primary block" data-act="saveCfg"');
};

// ---------- accueil : la langue est maintenant en haut, on la retire du bas ----------
const _acc11=VIEWS.accueil;
VIEWS.accueil=()=>_acc11().replace(/(<div class="foot9">[\s\S]*?)<div class="lang9"[\s\S]*?<\/div>/,"$1");
