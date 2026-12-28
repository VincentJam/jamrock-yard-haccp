"use strict";
// Jamrock Yard HACCP : accueil à 4 gros boutons, pointage arrivée/départ avec le code employé,
// prépa pré-remplie (étiquette + photo), livraisons alimentées par les commandes, heures pour le gérant

IC.clock='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
IC.list='<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 13l2 2 4-4"/>';
const PT_MAX8=16*3600e3;
Object.assign(S,{ptMine:null,pt8:null,h8:{from:null,rows:null,busy:false,err:null}});
DEF.favoris=DEF.favoris.map(f=>Object.assign({dlc:"",photo:false},f));

(function(){const st=document.createElement("style");st.textContent=`
.pt8{display:flex;align-items:center;gap:14px;width:100%;min-height:84px;padding:16px 18px;border:0;border-radius:18px;background:var(--ok);color:#fff;font:inherit;text-align:left;cursor:pointer}
.pt8.out{background:var(--fg);color:var(--bg)}
.pt8 b{display:block;font-family:var(--font-d);font-size:24px;letter-spacing:.02em;line-height:1.1}.pt8 small{display:block;font-size:13.5px;opacity:.85}
.g8{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.t8{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;min-height:156px;padding:60px 14px 14px;border-radius:18px;background:var(--surface);border:2px solid var(--line);color:var(--fg);text-decoration:none}
.t8.bad{background:var(--bad);border-color:var(--bad);color:#fff}.t8.warn{background:var(--warn-bg);border-color:var(--warn)}.t8.ok{background:var(--ok-bg);border-color:var(--ok)}.t8.off{opacity:.6}
.t8i{position:absolute;top:14px;left:14px;line-height:0}.t8n{position:absolute;top:10px;right:14px;font-family:var(--font-d);font-size:42px;font-weight:800;line-height:1}
.t8t b{display:block;font-family:var(--font-d);font-size:20px;line-height:1.1}.t8t small{display:block;font-size:12.5px;opacity:.8}
.t8s{font-size:13.5px;line-height:1.3}
@media (min-width:700px){.t8{min-height:200px}.t8t b{font-size:26px}.t8s{font-size:15px}}
.more8{text-align:center;color:var(--muted);font-weight:600;padding:6px;text-decoration:none}
.sec8{margin:10px 0 -4px;color:var(--muted);font-size:13px;text-transform:uppercase;letter-spacing:.06em}
.back8{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--accent);text-decoration:none;padding:4px 0}
body.team8 main{padding-bottom:calc(28px + env(safe-area-inset-bottom,0px))}
.pp8{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pp8b{min-height:100px;border-radius:16px;border:2px solid var(--line);background:var(--surface);color:var(--fg);font:inherit;text-align:left;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;cursor:pointer}
.pp8b b{font-size:17px;line-height:1.2}.pp8b small{color:var(--muted);font-size:12.5px}
.lbl8{border:2px dashed var(--fg);border-radius:12px;padding:14px;font-size:18px;line-height:1.45;background:var(--bg)}
.lbl8h{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-bottom:4px}
.ph8{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ph8 img{width:64px;height:64px;border-radius:10px;object-fit:cover}
.kp8{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.kp8 .btn{min-height:64px;font-size:24px}
.dots8{display:flex;justify-content:center;gap:12px;margin:8px 0 14px}.dots8 span{width:16px;height:16px;border-radius:50%;border:2px solid var(--accent)}.dots8 span.on{background:var(--accent)}
.who8{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:10px 0}.who8 .btn{min-height:64px;font-size:19px;font-weight:700}
.en8{display:block;font-size:13px;font-weight:500;color:var(--muted)}
.done8{text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}.done8 svg{color:var(--ok)}.done8 h2{font-size:26px}
.err8{color:var(--bad);font-weight:700;text-align:center;min-height:22px}
.b-pt8{display:flex;align-items:center;justify-content:center;gap:16px;width:100%;padding:20px;margin:0 0 14px;border:0;border-radius:18px;background:#1d7443;color:#fff;font:inherit;font-size:28px;font-weight:800;cursor:pointer}
.b-pt8 small{display:block;font-size:15px;font-weight:500;opacity:.85}
.dl8 .go-btn{margin-top:10px}
.btn.col8{flex-direction:column;gap:2px}.btn.col8 .en8{color:inherit;opacity:.8}
.h8d{display:flex;gap:10px;align-items:baseline;padding:8px 16px;border-top:1px solid var(--line)}.h8d .grow{min-width:0}.h8d b{white-space:nowrap}
`;document.head.appendChild(st)})();

// ---------- données ----------
const lk8=ts=>dkey(new Date(ts));
const isIn8=l=>!!(l&&l.type==="in"&&Date.now()-Date.parse(l.ts)<PT_MAX8);
const fmtDur8=ms=>{const m=Math.max(0,Math.round(ms/60000));return`${Math.floor(m/60)} h ${pad(m%60)}`};
const lastOf8=rows=>(rows||[]).slice().sort((a,b)=>String(b.ts).localeCompare(String(a.ts)))[0]||null;
const _loadAll8=loadAll;
loadAll=async function(){
 await _loadAll8();
 try{S.ptMine=lastOf8(await q(S.sb.from("pointage").select("id,user_id,type,ts,source").eq("user_id",S.me.id).order("ts",{ascending:false}).limit(5)))}
 catch(e){if(isNet(e))throw e;S.ptMine=S.ptMine||null}
};
// la réception a son propre bouton : elle ne compte plus dans le check du jour
const _steps8=stepsFor;
stepsFor=function(c,l){return _steps8(c,l).filter(s=>s.kind!=="recep")};

// ---------- pointage ----------
function ptTeam8(){
 const t=S.me&&S.profiles.length?S.profiles.filter(p=>p.active).map(p=>({id:p.id,username:p.username,display_name:p.display_name})):TAB.team();
 return t.slice().sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
}
function pendingCheck8(uid){
 const c=S.me&&S.ready?ctxS():(B&&!B.none?B:null);if(!c)return 0;
 const L=listsFor(c);if(!L.length)return 0;
 const l=L[0],st=listState(c,l,curList(c,L));if(st.done)return 0;
 if(l.resp&&l.resp!==uid)return 0;
 const due=toMin6(l.due);if(due!=null&&nowMin6()<due-90)return 0;
 return st.tot-st.n;
}
function ptShow8(){
 const st=S.pt8;if(!st)return;
 const cancel=`<button class="btn block" data-act="pt8Close">Annuler <span class="sub">· Cancel</span></button>`;
 let h;
 if(st.step==="who")h=`<h3>Qui es-tu ?<span class="en8">Who are you?</span></h3><div class="who8">${ptTeam8().map(t=>`<button class="btn" data-act="pt8Who" data-id="${esc(t.id)}">${esc(t.display_name)}</button>`).join("")}</div>${cancel}`;
 else if(st.step==="pin"){
  const p=st.pin||"";
  h=`${TAB.on()?`<button class="linkbtn" data-act="pt8Again">← Changer de personne</button>`:""}<h3 style="text-align:center">${esc(st.u.display_name)}</h3>
  <p class="mt0" style="text-align:center"><b>Tape ton code employé</b><span class="en8">Enter your employee code</span></p>
  <div class="dots8">${[0,1,2,3,4,5].map(i=>`<span class="${i<p.length?"on":""}"></span>`).join("")}</div>
  <div class="err8">${st.busy?"Vérification…":esc(st.err||"")}</div>
  <div class="kp8">${["1","2","3","4","5","6","7","8","9","","0","⌫"].map(k=>k?`<button class="btn" data-act="pt8Key" data-v="${k}" ${st.busy?"disabled":""}>${k}</button>`:"<span></span>").join("")}</div>${cancel}`;
 }
 else if(st.step==="check")h=`<h3>Le check du jour n'est pas fini<span class="en8">Daily check not finished</span></h3>
  <p class="mt0">Il reste ${st.left} tâche${st.left>1?"s":""}. Tu peux le faire maintenant avant de partir.</p>
  <button class="btn primary block go-btn col8" data-act="pt8DoCheck">Faire le check maintenant <span class="en8">Do it now</span></button>
  <button class="btn block go-btn col8" data-act="pt8Force" ${st.busy?"disabled":""}>Pointer mon départ quand même <span class="en8">Clock out anyway</span></button>`;
 else if(st.step==="done"){
  const r=st.res,out=r.type==="out",dur=out&&st.since?Date.parse(r.ts)-Date.parse(st.since):0;
  h=`<div class="done8">${ico("check",56)}<h2>${out?"Bonne fin de service":"Bonjour"} ${esc(st.u.display_name)} !</h2>
  <p class="mt0"><b>${out?"Départ":"Arrivée"} enregistré${out?"":"e"} à ${hm(r.ts)}</b><span class="en8">${out?"Clocked out":"Clocked in"} at ${hm(r.ts)}${dur?` · ${fmtDur8(dur)}`:""}</span></p>
  <button class="btn primary block" data-act="pt8Close">OK</button></div>`;
 }
 openSheet(h);
}
function ptEnd8(){const st=S.pt8;if(!st)return;S.pt8=null;st.pin="";if(st.tc){st.tc.auth.signOut({scope:"local"}).catch(()=>{});st.tc=null}}
const _closeSheet8=closeSheet;
closeSheet=function(){if(S.pt8)ptEnd8();_closeSheet8()};
function ptErr8(e){
 if(e&&e.status===429)return"Trop d'essais : attends quelques minutes · Too many tries";
 if(e&&e.k==="pin")return"Code incorrect · Wrong code";
 if(isNet(e))return"Pas de réseau, réessaie · No network";
 return"Erreur, réessaie · Error, try again";
}
async function ptVerify8(){
 const st=S.pt8;if(!st||st.busy)return;
 st.busy=true;st.err="";ptShow8();
 let tc=null;
 try{
  tc=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"jy-pointage"}});
  const {error}=await tc.auth.signInWithPassword({email:st.u.username+"@"+DOMAIN,password:st.pin});
  if(error){if(isNet(error)||error.status===429)throw error;throw Object.assign(new Error("pin"),{k:"pin"})}
  const {data,error:e2}=await tc.from("pointage").select("type,ts").eq("user_id",st.u.id).order("ts",{ascending:false}).limit(5);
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
}
async function ptRecord8(){
 const st=S.pt8;if(!st||!st.tc||st.busy)return;
 st.busy=true;
 try{
  const row={client_id:uuid(),user_id:st.u.id,type:st.type,source:"code",appareil:TAB.on()?"tablette":"téléphone"};
  const {data,error}=await st.tc.from("pointage").insert(row).select("id,user_id,type,ts,source").single();
  if(error)throw error;
  st.res=data;st.step="done";st.pin="";
  if(S.me&&st.u.id===S.me.id)S.ptMine=data;
  setTimeout(()=>{if(S.pt8===st&&st.step==="done")closeSheet()},7000);
 }catch(e){st.step="pin";st.pin="";st.err=ptErr8(e)}
 finally{st.busy=false;if(st.tc){st.tc.auth.signOut({scope:"local"}).catch(()=>{});st.tc=null}if(S.pt8===st)ptShow8();if(S.me)queueRender()}
}
Object.assign(ACTS,{
 pt8(){
  if(!navigator.onLine){toast("Pas de réseau : le pointage a besoin d'internet");return}
  if(S.me&&!TAB.on()&&S.me.username)S.pt8={step:"pin",u:{id:S.me.id,username:S.me.username,display_name:S.me.display_name},pin:""};
  else S.pt8={step:"who",pin:""};
  ptShow8();
 },
 pt8Who(b){const u=ptTeam8().find(t=>t.id===b.dataset.id);if(!u||!S.pt8)return;Object.assign(S.pt8,{step:"pin",u,pin:"",err:""});ptShow8()},
 pt8Again(){if(!S.pt8)return;Object.assign(S.pt8,{step:"who",pin:"",err:""});ptShow8()},
 pt8Key(b){const st=S.pt8;if(!st||st.busy)return;const k=b.dataset.v;st.err="";
  if(k==="⌫")st.pin=st.pin.slice(0,-1);else if(st.pin.length<6)st.pin+=k;
  if(st.pin.length===6)ptVerify8();else ptShow8()},
 pt8Force(){ptRecord8()},
 pt8Close(){closeSheet()},
 async pt8DoCheck(){
  const st=S.pt8;if(!st)return;const u=st.u,pin=st.pin;closeSheet();
  if(S.me&&S.me.id===u.id){location.hash="go";return}
  if(S.me)await lockNow();
  location.hash="go";
  try{await signIn(u.username,pin)}catch(e){toast(isNet(e)?"Pas de réseau":"Connexion impossible, réessaie")}
 }
});

// ---------- accueil ----------
function tile8(o){
 return`<a class="t8 ${o.cls}" href="#${o.href}"${o.act?` data-act="${o.act}" data-id="${esc(o.id||"")}"`:""}><span class="t8i">${ico(o.i,30)}</span>${o.n!=null&&o.n!==""?`<span class="t8n">${o.n}</span>`:""}<span class="t8t"><b>${o.t}</b>${o.en?`<small>${o.en}</small>`:""}</span><span class="t8s">${o.s}</span></a>`;
}
function ptBanner8(){
 if(TAB.on()||!S.me)return`<button class="pt8" data-act="pt8">${ico("clock",36)}<span><b>ARRIVÉE / DÉPART</b><small>Clock in / out · avec ton code employé</small></span></button>`;
 const l=S.ptMine,inNow=isIn8(l);
 return inNow?`<button class="pt8 out" data-act="pt8">${ico("clock",36)}<span><b>DÉPART</b><small>Clock out · arrivé à ${hm(l.ts)}</small></span></button>`
  :`<button class="pt8" data-act="pt8">${ico("clock",36)}<span><b>ARRIVÉE</b><small>Clock in · avec ton code employé</small></span></button>`;
}
function home8(){
 const c=ctxS(),L=listsFor(c),k=S.today;
 // check du jour
 let chk;
 if(!L.length)chk={cls:"off",n:"",s:"Fermé aujourd'hui"};
 else{const l=L[0],st=listState(c,l,curList(c,L)),left=st.tot-st.n;
  if(st.done){const f=finRec(c,c.k,l.key);chk={cls:"ok",n:ico("check",40),s:`Fait${f?` à ${hm(tsOf(f))}`:""} · bravo`}}
  else chk={cls:"bad",n:left,s:`${left} tâche${left>1?"s":""} à faire · avant ${esc(hTxt(l.due))}${st.late?" · <b>EN RETARD</b>":""}`};}
 // prépa / DLC
 const act=S.produits.filter(p=>p.statut==="actif"),exp=act.filter(p=>p.dlc<k),dToday=act.filter(p=>p.dlc===k);
 const made=(S.prodHist||[]).filter(p=>p.date===k).length;
 const prep=exp.length?{cls:"bad",n:exp.length,s:`${exp.length} produit${exp.length>1?"s":""} à jeter (DLC dépassée)`}
  :dToday.length?{cls:"warn",n:dToday.length,s:`${dToday.length} à utiliser aujourd'hui`}
  :{cls:"",n:"",s:made?`${made} préparation${made>1?"s":""} aujourd'hui`:"Préparation, étiquette, photo"};
 // livraison
 const eo=expectedOrders(),due=eo.filter(o=>!o.livraison||o.livraison<=k),late=due.filter(o=>o.livraison&&o.livraison<k),up=eo.filter(o=>o.livraison&&o.livraison>k);
 const liv=due.length?{cls:late.length?"bad":"warn",n:due.length,s:`${esc(due.map(o=>o.fournisseur_nom).join(", "))}${late.length?" · en retard":" · attendue aujourd'hui"}`}
  :{cls:"",n:"",s:up.length?`Prochaine : ${esc(up[0].fournisseur_nom)} ${esc(JOURS[kdate(up[0].livraison).getDay()])}`:"Rien d'attendu aujourd'hui"};
 // commander
 const errs=S.cmds.filter(o=>o.statut==="erreur"&&o.date>=addDays(k,-3)),pbs=confirmProblems(),todo=ordersToPlace();
 const cmd=errs.length?{cls:"bad",n:errs.length,s:`${errs.length} commande${errs.length>1?"s":""} pas partie${errs.length>1?"s":""}`}
  :pbs.length?{cls:"bad",n:pbs.length,s:`Problème signalé : ${esc(pbs[0].fournisseur_nom)}`}
  :todo.length?{cls:"warn",n:todo.length,s:todo.map(f=>`${esc(f.nom)}${f.rappel_heure?` avant ${esc(f.rappel_heure.replace(":"," h "))}`:""}`).join(", ")}
  :{cls:"",n:"",s:"Passer une commande"};
 let push="";
 if(!S.isAdmin&&typeof pushRefresh==="function"){pushRefresh();if(S.pushState==="off")push=`<a class="banner" href="#plus" style="text-decoration:none;color:inherit">Active les notifications pour recevoir les rappels → Plus</a>`}
 return push+ptBanner8()+`<div class="g8">
 ${tile8({href:"go",i:"list",t:"DAILY CHECK",en:"Check du jour",...chk})}
 ${tile8({href:"prepa",i:"tag",t:"PRÉPA / DLC",en:"Prep &amp; labels",...prep})}
 ${tile8({href:"reception",i:"truck",t:"LIVRAISON",en:"Delivery",...liv})}
 ${tile8({href:"commandes",i:"cart",t:"COMMANDER",en:"Order",...cmd})}
 </div>`;
}
const _accueil8=VIEWS.accueil;
VIEWS.accueil=()=>{
 if(!S.ready)return _accueil8();
 const h=home8();
 if(!S.isAdmin)return h+`<a class="more8" href="#plus">Plus : allergènes, procédures, notifications ›</a>`;
 const old=_accueil8().replace(/<a class="go-next[\s\S]*?<\/a>/,"");
 return h+`<h3 class="sec8">Suivi gérant</h3>`+old;
};

// ---------- navigation ----------
MODS.splice(MODS.findIndex(m=>m.id==="tracabilite"),0,{id:"prepa",t:"Prépa / DLC",i:"tag",d:"Préparations du jour, étiquette, photo"});
MODS.push({id:"heures",t:"Heures (pointage)",i:"clock",d:"Arrivées, départs, total par semaine",admin:true});
TABS.length=0;TABS.push("accueil","go","prepa","reception","commandes","plus");
Object.assign(TAB_LBL,{accueil:"Accueil",go:"Check",prepa:"Prépa",reception:"Livraison",commandes:"Commander"});
const _render8=render;
render=function(){
 _render8();
 const team=!!(S.me&&!S.isAdmin&&S.route!=="cuisine");
 document.body.classList.toggle("team8",team);
 if(!team)return;
 $("#nav").hidden=true;
 const sub=S.recCmd||S.draft["pp.sel"]!=null||S.cmdSup||S.cmdAdmin;
 if(S.route!=="accueil"&&!sub){const v=$("#view");if(v&&!v.querySelector(".back8"))v.insertAdjacentHTML("afterbegin",`<a class="back8" href="#accueil">${ico("home",18)} Accueil</a>`)}
};
const _afterLogin8=afterLogin;
afterLogin=async function(){
 const h=location.hash,toHome=KIOSK.on()&&(!h||h==="#"||h==="#accueil");
 await _afterLogin8();
 if(toHome&&location.hash==="#go")location.hash="accueil";
};
const _board8=boardHtml;
boardHtml=function(c,tap){
 const h=_board8(c,tap);if(tap!==true)return h;
 return h.replace('<div class="b-head">',`<button class="b-pt8" data-act="pt8">${ico("clock",38)}<span>ARRIVÉE / DÉPART<small>Clock in / out</small></span></button><div class="b-head">`);
};

// ---------- prépa / DLC ----------
function favs8(){
 const C=cfg(),list=(C.favoris||[]).filter(f=>String(f.nom||"").trim()).map(f=>({nom:String(f.nom).trim(),type:f.type||"prepare",dlc:f.dlc,photo:!!f.photo}));
 const seen=new Set(list.map(f=>f.nom.toLowerCase())),cnt={};
 for(const p of S.prodHist||[]){const n=String(p.nom||"").trim();if(!n||seen.has(n.toLowerCase()))continue;const key=n+"|"+p.cat;cnt[key]=(cnt[key]||0)+1}
 Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,6).forEach(key=>{const [nom,type]=key.split("|");if(!seen.has(nom.toLowerCase())){seen.add(nom.toLowerCase());list.push({nom,type:type||"prepare",dlc:"",photo:false})}});
 return list;
}
const dlcDays8=f=>{const n=parseNum(f.dlc);return !isNaN(n)&&n>=0?n:Number(cfg().dlc[f.type]??3)};
const lot8=f=>{const k=S.today,n=(S.prodHist||[]).filter(p=>p.date===k&&String(p.nom).toLowerCase()===f.nom.toLowerCase()).length;return`${k.slice(8,10)}${k.slice(5,7)}-${n+1}`};
function stock8(){
 const k=S.today,act=S.produits.filter(p=>p.statut==="actif").sort((a,b)=>a.dlc<b.dlc?-1:1);
 return`<section class="card flat"><div class="row"><div class="grow"><h3>En stock</h3><div class="s">Classé par DLC · touche « Utilisé » ou « Jeté » quand le bac est fini</div></div><span class="pill neutral">${act.length}</span></div>
 ${act.length?act.map(p=>{const d=diffDays(p.dlc,k),st=d<0?"bad":d===0?"warn":"ok";return`<div class="row"><span class="stripe ${st}"></span><div class="grow"><div class="t">${esc(p.nom)}</div><div class="s">${esc(frDate(p.date))} · DLC <b style="color:${d<0?"var(--bad)":d===0?"var(--warn)":"inherit"}">${esc(frDate(p.dlc))}</b>${d<0?" (dépassée)":d===0?" (aujourd'hui)":""}${p.lot?` · lot ${esc(p.lot)}`:""}</div></div>
 <div class="btns" style="flex:none"><button class="btn small" data-act="prodClose" data-id="${esc(p.id)}" data-v="consomme">Utilisé</button><button class="btn small danger" data-act="prodClose" data-id="${esc(p.id)}" data-v="jete">Jeté</button></div></div>`}).join(""):`<div class="row"><span class="empty">Rien en stock pour l'instant.</span></div>`}</section>`;
}
function fiche8(f,i){
 const k=S.today,dlc=addDays(k,dlcDays8(f)),lot=lot8(f),ps=S.draft["gp.pp"]||[];
 return`<div class="head"><div><button class="linkbtn" data-act="pp8Back">← Prépa / DLC</button><h2>${esc(f.nom)}</h2></div><span class="sub">${esc(PROD_TYPES[f.type]||"")}</span></div>
 <section class="card">
  <div class="lbl8"><div class="lbl8h">Écris sur l'étiquette · Write on the label</div><b>${esc(f.nom)}</b><br>Fait le ${esc(frDay(k).slice(0,5))} · DLC <b>${esc(frDay(dlc).slice(0,5))}</b><br>Lot ${esc(lot)} · tes initiales</div>
  <div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13.5px;font-weight:600">Photo de l'étiquette sur le bac ${f.photo?"(obligatoire)":"(facultatif)"}</span>
  <div class="ph8">${ps.map(p=>`<img src="${esc(S.gpUrl[p]||"")}" alt="Photo prise">`).join("")}<label class="btn ${f.photo&&!ps.length?"primary":""}" for="gp-pp">${ico("cam",18)} ${ps.length?"Reprendre":"Prendre la photo"}</label><input id="gp-pp" type="file" accept="image/*" capture="environment" hidden data-gophoto="pp"></div></div>
  <button class="btn primary block go-btn" data-act="pp8Save" data-i="${i}" ${(f.photo&&!ps.length)||S.busy?"disabled":""}>${f.photo&&!ps.length?"Prends d'abord la photo":"Enregistrer · Save"}</button>
 </section>`;
}
VIEWS.prepa=()=>{
 if(!S.ready)return loading();
 const k=S.today,fav=favs8(),sel=S.draft["pp.sel"];
 if(sel!=null&&fav[Number(sel)])return fiche8(fav[Number(sel)],Number(sel));
 const exp=S.produits.filter(p=>p.statut==="actif"&&p.dlc<k).length;
 return`<div class="head"><div><h2>Prépa / DLC</h2><div class="sub">Touche ce que tu viens de préparer, d'ouvrir ou de décongeler</div></div></div>
 ${exp?`<div class="banner bad"><b>${exp} produit${exp>1?"s":""} à jeter maintenant</b> (DLC dépassée) : jette-le${exp>1?"s":""} puis touche « Jeté » en bas.</div>`:""}
 <div class="pp8">${fav.map((f,i)=>`<button class="pp8b" data-act="pp8Pick" data-i="${i}"><b>${esc(f.nom)}</b><small>${esc(PROD_TYPES[f.type]||"")} · DLC ${esc(frDay(addDays(k,dlcDays8(f))).slice(0,5))}${f.photo?" · photo":""}</small></button>`).join("")}</div>
 <a class="btn block" href="#tracabilite">Autre produit · Other</a>
 ${stock8()}`;
};
Object.assign(ACTS,{
 pp8Pick(b){S.draft["pp.sel"]=b.dataset.i;delete S.draft["gp.pp"];render();window.scrollTo(0,0)},
 pp8Back(){delete S.draft["pp.sel"];delete S.draft["gp.pp"];render();window.scrollTo(0,0)},
 async pp8Save(b){
  const f=favs8()[Number(b.dataset.i)];if(!f)return;
  const k=S.today,dlc=addDays(k,dlcDays8(f)),lot=lot8(f),ps=S.draft["gp.pp"]||[];
  if(f.photo&&!ps.length){toast("Prends d'abord la photo de l'étiquette");return}
  await busy(b,async()=>{try{
   const row={date:k,nom:f.nom,cat:f.type,dlc,lot,statut:"actif"};if(ps.length)row.photos=ps.slice();
   await ins("produits",row);S.prodHist.push({nom:f.nom,cat:f.type,date:k});
   delete S.draft["pp.sel"];delete S.draft["gp.pp"];window.scrollTo(0,0);
   toast(`${f.nom} enregistré · DLC ${frDay(dlc).slice(0,5)}`);
  }catch(e){toast(errMsg(e))}});
 }
});

// ---------- livraison ----------
const _recv8=VIEWS.reception;
VIEWS.reception=()=>{
 if(!S.ready)return loading();
 if(S.recCmd)return _recv8();
 const k=S.today,eo=expectedOrders(),due=eo.filter(o=>!o.livraison||o.livraison<=k),up=eo.filter(o=>o.livraison&&o.livraison>k);
 const base=_recView(),iF=base.indexOf('<section class="card">'),iH=base.indexOf('<section class="card flat">');
 const form=iF>=0&&iH>iF?base.slice(iF,iH):"",hist=iH>=0?base.slice(iH):"";
 const n=o=>{const x=(o.lignes||[]).length;return`${x} produit${x>1?"s":""}`};
 const cards=due.map(o=>{const late=o.livraison&&o.livraison<k;return`<section class="card dl8"><div class="head"><div><h3>${esc(o.fournisseur_nom)}</h3><div class="sub">${n(o)} · commandé ${esc(frDate(o.date))}${late?` · prévu ${esc(frDate(o.livraison))}`:""}</div></div><span class="pill ${late?"bad":"warn"}">${late?"En retard":"Aujourd'hui"}</span></div>
  <button class="btn primary block go-btn col8" data-act="recStart" data-id="${esc(o.id)}">Contrôler la livraison <span class="en8">Check the delivery</span></button></section>`}).join("");
 return`<div class="head"><div><h2>Livraison</h2><div class="sub">Delivery · contrôle à l'arrivée du livreur</div></div></div>
 ${cards||`<section class="card"><p class="mt0 sub">Aucune livraison attendue aujourd'hui. Chaque commande passée dans l'appli arrive ici toute seule, prête à contrôler.</p></section>`}
 ${up.length?`<section class="card flat"><div class="row"><h3>À venir</h3></div>${up.map(o=>`<div class="row"><span class="stripe"></span><div class="grow"><div class="t">${esc(o.fournisseur_nom)}</div><div class="s">${n(o)} · prévue ${esc(frDate(o.livraison))}</div></div><button class="btn small" data-act="recStart" data-id="${esc(o.id)}">Arrivée en avance</button></div>`).join("")}</section>`:""}
 ${S.draft["rv.free"]?`<h3 class="sec8">Livraison sans commande</h3>`+form:`<button class="btn block" data-act="rv8Free">Livraison sans commande (FoodFlow, autre)</button>`}
 ${hist}`;
};
ACTS.rv8Free=function(){S.draft["rv.free"]=true;render()};
const _saveRecep8=ACTS.saveRecep;
ACTS.saveRecep=async function(b){const n=S.recep.length;await _saveRecep8(b);if(S.recep.length>n){delete S.draft["rv.free"];render()}};
const _cmdSend8=ACTS.cmdSend;
ACTS.cmdSend=async function(b){await _cmdSend8(b);const t=$("#toast");if(t&&/^Commande envoyée/.test(t.textContent))toast(t.textContent+" · à contrôler dans Livraison à l'arrivée")};

// ---------- heure limite de commande dépassée ----------
function lateInfo8(f){
 const h=String(f&&f.rappel_heure||"");if(!/^\d{2}:\d{2}$/.test(h))return null;
 const liv=D("o.liv",nextDelivery())||nextDelivery();
 const dl=kdate(addDays(liv,-1)),[hh,mm]=h.split(":").map(Number);dl.setHours(hh,mm,0,0);
 return Date.now()>dl.getTime()?{h,liv}:null;
}
const _cmdSendLate8=ACTS.cmdSend;
ACTS.cmdSend=async function(b){
 const f=S.fourn.find(x=>x.id===S.cmdSup),late=S.lateOk8?null:lateInfo8(f);
 if(late){openSheet(`<h3>Attention : heure limite dépassée</h3>
  <div class="banner bad">${esc(f.nom)} prend les commandes jusqu'à ${esc(hTxt(late.h))} la veille de la livraison. Pour une livraison ${esc(frDate(late.liv,true))}, l'heure limite est passée : le fournisseur risque de ne pas prendre la commande en compte.</div>
  <p class="mt0">Tu peux changer la date de livraison, ou confirmer l'envoi quand même.</p>
  <div class="btns"><button class="btn danger" data-act="cmdSendLate8">Confirmer la commande quand même</button><button class="btn" data-act="cmdReview">Modifier</button></div>`);return}
 return _cmdSendLate8(b);
};
ACTS.cmdSendLate8=async function(b){S.lateOk8=true;try{await ACTS.cmdSend(b)}finally{S.lateOk8=false}};

// ---------- réglages : produits habituels ----------
favSection7=function(c){
 return`<section class="card"><h3>Produits habituels (Prépa / DLC)</h3><p class="sub mt0">Ils apparaissent en gros boutons dans « Prépa / DLC », déjà remplis : l'équipe n'a plus qu'à écrire l'étiquette et, si tu l'exiges, prendre la photo. DLC vide = durée du type réglée plus bas.</p>
 ${c.favoris.map((f,i)=>`<div style="border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:8px"><div class="ck-row"><input id="fv-${i}" type="text" data-cfg="favoris.${i}.nom" value="${esc(f.nom)}" aria-label="Produit"><button class="btn small danger" data-act="fvDel" data-i="${i}" aria-label="Supprimer">${ico("x",16)}</button></div>
 <div class="ck-row"><select id="fvt-${i}" data-cfg="favoris.${i}.type" aria-label="Type">${Object.keys(PROD_TYPES).map(t=>`<option value="${t}" ${f.type===t?"selected":""}>${esc(PROD_TYPES[t])}</option>`).join("")}</select>
 <label class="f" style="flex-direction:row;align-items:center;gap:6px;margin:0">DLC J+<input id="fvd-${i}" type="text" inputmode="numeric" data-cfg="favoris.${i}.dlc" value="${esc(f.dlc??"")}" style="width:64px" aria-label="DLC en jours"></label>
 <label class="cbx" style="min-height:0"><input type="checkbox" id="fvp-${i}" data-cfg="favoris.${i}.photo" ${f.photo?"checked":""}>Photo obligatoire</label></div></div>`).join("")}
 <button class="btn small" data-act="fvAdd">Ajouter un produit</button></section>`;
};
ACTS.fvAdd=function(){S.cfgDraft.favoris.push({nom:"",type:"prepare",dlc:"",photo:false});render()};

// ---------- heures (gérant) ----------
function h8Periods(rows){
 const by={};rows.slice().sort((a,b)=>String(a.ts).localeCompare(String(b.ts))).forEach(r=>{(by[r.user_id]=by[r.user_id]||[]).push(r)});
 const out={};
 for(const u in by){const P=out[u]=[];let open=null;
  for(const r of by[u]){
   if(r.type==="in"){if(open)P.push({a:open,b:null,flag:"depart"});open=r}
   else if(open&&Date.parse(r.ts)-Date.parse(open.ts)<=PT_MAX8){P.push({a:open,b:r});open=null}
   else{if(open)P.push({a:open,b:null,flag:"depart"});P.push({a:null,b:r,flag:"arrivee"});open=null}
  }
  if(open)P.push({a:open,b:null,flag:Date.now()-Date.parse(open.ts)>PT_MAX8?"depart":"encours"});
 }
 return out;
}
function h8Week(){
 const H=S.h8,from=H.from,to=addDays(from,6),per=h8Periods(H.rows||[]),res=[];
 for(const u in per){
  const days={};let tot=0,flags=0;
  for(const p of per[u]){const d=lk8((p.a||p.b).ts);if(d<from||d>to)continue;
   const ms=p.a&&p.b?Date.parse(p.b.ts)-Date.parse(p.a.ts):0;tot+=ms;if(p.flag==="depart"||p.flag==="arrivee")flags++;
   (days[d]=days[d]||{ms:0,P:[]}).P.push(p);days[d].ms+=ms}
  if(Object.keys(days).length)res.push({u,name:S.names[u]||"?",days,tot,flags});
 }
 return res.sort((a,b)=>a.name.localeCompare(b.name,"fr"));
}
async function h8Load(){
 const H=S.h8;if(H.busy)return;H.busy=true;H.err=null;
 const a=kdate(addDays(H.from,-1)),z=kdate(addDays(H.from,8));
 try{H.rows=await q(S.sb.from("pointage").select("*").gte("ts",a.toISOString()).lt("ts",z.toISOString()).order("ts").limit(5000))}
 catch(e){H.err=isNet(e)?"Pas de connexion.":"Lecture impossible (la table des pointages est-elle créée ?)";H.rows=[]}
 H.busy=false;render();
}
const tm8=p=>{const x=r=>r?`${hm(r.ts)}${r.source==="correction"?"*":""}`:"?";return p.flag==="depart"?`${x(p.a)} → <b style="color:var(--bad)">départ non pointé</b>`:p.flag==="arrivee"?`<b style="color:var(--bad)">arrivée non pointée</b> → ${x(p.b)}`:p.flag==="encours"?`${x(p.a)} → en cours`:`${x(p.a)} → ${x(p.b)}`};
VIEWS.heures=()=>{
 if(!S.ready)return loading();
 const H=S.h8;if(!H.from)H.from=weekStart(S.today);
 if(H.rows===null){setTimeout(h8Load,0);return`<div class="head"><h2>Heures</h2></div>`+loading()}
 const W=h8Week(),to=addDays(H.from,6);
 const cards=W.map(w=>`<section class="card flat"><div class="row"><div class="grow"><h3>${esc(w.name)}</h3>${w.flags?`<div class="s" style="color:var(--bad)">${w.flags} pointage${w.flags>1?"s":""} à corriger</div>`:""}</div><b style="font-size:18px">${fmtDur8(w.tot)}</b></div>
  ${Object.keys(w.days).sort().map(d=>`<div class="h8d"><div class="grow"><div class="t" style="font-weight:600">${esc(frDate(d))}</div><div class="s">${w.days[d].P.map(tm8).join("<br>")}</div></div><b>${fmtDur8(w.days[d].ms)}</b></div>`).join("")}</section>`).join("");
 return`<div class="head"><div><h2>Heures</h2><div class="sub">Semaine du ${esc(frDay(H.from).slice(0,5))} au ${esc(frDay(to).slice(0,5))}</div></div></div>
 <div class="btns"><button class="btn small" data-act="h8Wk" data-v="-7">← Semaine d'avant</button>${H.from!==weekStart(S.today)?`<button class="btn small" data-act="h8Wk" data-v="0">Cette semaine</button><button class="btn small" data-act="h8Wk" data-v="7">Semaine d'après →</button>`:""}</div>
 ${H.err?`<div class="banner bad">${esc(H.err)}</div>`:""}
 ${cards||`<section class="card"><p class="mt0 sub">Aucun pointage cette semaine.</p></section>`}
 <section class="card"><p class="mt0 sub">Chacun pointe avec son code employé (son code PIN), à l'arrivée et au départ ; l'heure est celle du serveur et ne peut pas être modifiée. Un oubli se corrige ci-dessous avec un motif : la correction est marquée d'une * et reste tracée.</p>
 <div class="btns"><button class="btn" data-act="h8Fix">Ajouter un pointage oublié</button><button class="btn" data-act="h8Csv" ${W.length?"":"disabled"}>Exporter la semaine (Excel)</button></div></section>`;
};
Object.assign(ACTS,{
 h8Wk(b){const H=S.h8,v=Number(b.dataset.v);H.from=v?addDays(H.from,v):weekStart(S.today);H.rows=null;render()},
 h8Fix(){
  const ppl=S.profiles.filter(p=>p.active).sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),"fr"));
  openSheet(`<h3>Ajouter un pointage oublié</h3>
  <label class="f">Personne<select id="h8-u">${ppl.map(p=>`<option value="${esc(p.id)}">${esc(p.display_name)}</option>`).join("")}</select></label>
  <div class="grid2"><label class="f">Jour<input id="h8-d" type="date" value="${esc(S.today)}" max="${esc(S.today)}"></label><label class="f">Heure<input id="h8-t" type="time" value=""></label></div>
  <label class="f">Type<select id="h8-y"><option value="out">Départ oublié</option><option value="in">Arrivée oubliée</option></select></label>
  <label class="f">Motif (obligatoire)<input id="h8-n" type="text" placeholder="ex. oubli de pointer en partant, confirmé par Jason"></label>
  <div class="btns"><button class="btn primary" data-act="h8FixOk">Enregistrer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`);
 },
 async h8FixOk(b){
  const u=$("#h8-u").value,d=$("#h8-d").value,t=$("#h8-t").value,y=$("#h8-y").value,n=$("#h8-n").value.trim();
  if(!u||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!/^\d{2}:\d{2}$/.test(t)){toast("Indique le jour et l'heure");return}
  if(!n){toast("Le motif est obligatoire");return}
  const ts=new Date(`${d}T${t}:00`);if(ts.getTime()>Date.now()){toast("Heure dans le futur");return}
  b.disabled=true;
  try{const {error}=await S.sb.from("pointage").insert({client_id:uuid(),user_id:u,type:y,ts:ts.toISOString(),source:"correction",note:n,appareil:"correction gérant"});if(error)throw error;
   closeSheet();S.h8.rows=null;toast("Pointage ajouté (marqué comme correction)");render()}
  catch(e){toast(errMsg(e));b.disabled=false}
 },
 h8Csv(){
  const W=h8Week(),L=[["Personne","Jour","Arrivée","Départ","Durée","Remarque"]];
  for(const w of W){for(const d of Object.keys(w.days).sort())for(const p of w.days[d].P)L.push([w.name,frDay(d),p.a?hm(p.a.ts):"",p.b?hm(p.b.ts):"",p.a&&p.b?fmtDur8(Date.parse(p.b.ts)-Date.parse(p.a.ts)):"",[p.flag==="depart"?"départ non pointé":p.flag==="arrivee"?"arrivée non pointée":p.flag==="encours"?"en cours":"",(p.a&&p.a.source==="correction")||(p.b&&p.b.source==="correction")?"corrigé : "+[p.a,p.b].filter(r=>r&&r.source==="correction").map(r=>r.note).join(" / "):""].filter(Boolean).join(" ; ")]);
   L.push([w.name,"Total semaine","","",fmtDur8(w.tot),""])}
  const csv="\ufeff"+L.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";")).join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download=`heures-${S.h8.from}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
 }
});

// ---------- procédure ----------
if(typeof PROCS!=="undefined"){
 PROCS.prepa=["Prépa / DLC","• Touche le produit que tu viens de préparer, d'ouvrir ou de décongeler.\n• Écris sur l'étiquette ce qui s'affiche (nom, date, DLC, lot) et tes initiales.\n• Prends la photo de l'étiquette sur le bac si c'est demandé, puis « Enregistrer ».\n• Quand un bac est fini : « Utilisé ». DLC dépassée : jette-le et touche « Jeté »."];
}
