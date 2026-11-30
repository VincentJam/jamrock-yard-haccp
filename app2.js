"use strict";
// Jamrock Yard HACCP : données Supabase, actions, démarrage

// ---------- accès aux données ----------
const isNet=e=>{const m=String(e&&(e.message||e.details||e)||"");return !navigator.onLine||/Failed to fetch|NetworkError|Load failed|network|fetch/i.test(m)};
const isDup=e=>e&&e.code==="23505";
function errMsg(e){if(isNet(e))return"Pas de connexion : réessaie quand le réseau revient.";const m=String(e&&e.message||"");if(/row-level security|permission|42501/i.test(m)||(e&&e.code==="42501"))return"Ton compte ne permet pas cette action.";if(/Champs non modifiables/.test(m))return"Cet enregistrement ne peut pas être modifié.";return"Échec de l'enregistrement, réessaie."}
async function q(p){const {data,error}=await p;if(error)throw error;return data||[]}
function outboxKey(){return"jy-outbox-"+(S.me?S.me.id:"x")}
function loadOutbox(){try{return JSON.parse(localStorage.getItem(outboxKey())||"[]")}catch(e){return[]}}
function saveOutbox(){try{localStorage.setItem(outboxKey(),JSON.stringify(S.outbox))}catch(e){}}
function applyLocal(table,r){
 if(table==="temp_releves"){const d=S.temps[r.date]=S.temps[r.date]||{};const s=d[r.service]=d[r.service]||{};const cur=s[r.equipement_id];if(!cur||byTs(cur,r)<=0)s[r.equipement_id]=r}
 else if(table==="nettoyage"){const d=S.nett[r.date]=S.nett[r.date]||{};const cur=d[r.tache_id];if(!cur||byTs(cur,r)<=0)d[r.tache_id]=r}
 else if(table==="huile"){const cur=S.huile[r.date];if(!cur||byTs(cur,r)<=0)S.huile[r.date]=r}
 else if(table==="receptions"){if(!S.recep.some(x=>x.id===r.id))S.recep.unshift(r)}
 else if(table==="produits"){if(r.statut==="actif"&&!S.produits.some(x=>x.id===r.id))S.produits.push(r)}
 else if(table==="refroidissements"){if(!S.refroid.some(x=>x.id===r.id))S.refroid.unshift(r)}
 else if(table==="non_conformites"){if(!S.nc.some(x=>x.id===r.id))S.nc.unshift(r)}
}
async function ins(table,row){
 row.id=row.id||uuid();row.client_id=row.client_id||uuid();row.saisi_at=row.saisi_at||nowIso();
 const local={...row,by:S.me.id,at:row.saisi_at};
 let queued=false;
 try{const {error}=await S.sb.from(table).insert(row);if(error&&!isDup(error)){if(isNet(error))queued=true;else throw error}}
 catch(e){if(isNet(e))queued=true;else throw e}
 if(queued){local._pending=true;S.outbox.push({table,row});saveOutbox();S.offline=true}
 applyLocal(table,local);
 return local;
}
async function flush(){
 if(!S.outbox.length||!S.sb||!S.me)return;
 const rest=[];let net=false;
 for(const it of S.outbox){
  if(net){rest.push(it);continue}
  try{const {error}=await S.sb.from(it.table).insert(it.row);if(error&&!isDup(error)){if(isNet(error)){net=true;rest.push(it)}else{console.warn("rejeté",it,error)}}}
  catch(e){net=true;rest.push(it)}
 }
 const sent=S.outbox.length-rest.length;S.outbox=rest;saveOutbox();
 if(!net){S.offline=false;if(sent){toast(`${sent} enregistrement${sent>1?"s":""} envoyé${sent>1?"s":""}`);await refresh()}}
 queueRender();
}
function pendingId(id){return S.outbox.some(o=>o.row.id===id)}
async function upd(table,id,patch){
 if(pendingId(id))throw new Error("pending");
 const {error}=await S.sb.from(table).update(patch).eq("id",id);if(error)throw error;
}
async function fetchAll(mk){let out=[],from=0;for(;;){const {data,error}=await mk().range(from,from+999);if(error)throw error;out=out.concat(data||[]);if(!data||data.length<1000)break;from+=1000}return out}
function foldTemps(rows){const o={};rows.slice().sort(byTs).forEach(r=>{const d=o[r.date]=o[r.date]||{};const s=d[r.service]=d[r.service]||{};s[r.equipement_id]=r});return o}
function foldNett(rows){const o={};rows.slice().sort(byTs).forEach(r=>{const d=o[r.date]=o[r.date]||{};d[r.tache_id]=r});return o}
function foldHuile(rows){const o={};rows.slice().sort(byTs).forEach(r=>{o[r.date]=r});return o}
function setCfg(d){if(d){S.cfg=Object.assign(clone(DEF),clone(d));S.cfg.friteuse=Object.assign(clone(DEF.friteuse),d.friteuse||{});S.cfg.dlc=Object.assign(clone(DEF.dlc),d.dlc||{});S.cfgSaved=true}}
async function loadAll(){
 const sb=S.sb,k=S.today;
 const [cfgRow,profs,temps,nett,huile,recep,prods,refr,nc,docs,plats]=await Promise.all([
  sb.from("settings").select("data").eq("id",1).maybeSingle().then(r=>{if(r.error)throw r.error;return r.data}),
  q(sb.from("profiles").select("id,username,display_name,role,active,created_at")),
  q(sb.from("temp_releves").select("*").gte("date",addDays(k,-7)).limit(2000)),
  q(sb.from("nettoyage").select("*").gte("date",addDays(k,-40)).limit(2000)),
  q(sb.from("huile").select("*").gte("date",addDays(k,-30))),
  q(sb.from("receptions").select("*").order("at",{ascending:false}).limit(40)),
  q(sb.from("produits").select("*").eq("statut","actif")),
  q(sb.from("refroidissements").select("*").order("at",{ascending:false}).limit(30)),
  q(sb.from("non_conformites").select("*").order("at",{ascending:false}).limit(80)),
  q(sb.from("documents").select("*").eq("archived",false).order("at",{ascending:false})),
  q(sb.from("plats").select("*"))]);
 setCfg(cfgRow&&cfgRow.data);
 S.profiles=profs;S.names={};profs.forEach(p=>S.names[p.id]=p.display_name);
 S.temps=foldTemps(temps);S.nett=foldNett(nett);S.huile=foldHuile(huile);
 S.recep=recep;S.produits=prods;S.refroid=refr;S.nc=nc;S.docs=docs;S.plats=plats;
 for(const it of S.outbox)applyLocal(it.table,{...it.row,by:S.me.id,at:it.row.saisi_at,_pending:true});
 try{localStorage.setItem("jy-cache",JSON.stringify({cfg:cfgRow&&cfgRow.data,names:S.names}))}catch(e){}
}
async function refresh(){
 if(!S.me)return;
 try{await loadAll();S.loadErr=false;if(!S.outbox.length)S.offline=false}
 catch(e){if(isNet(e))S.offline=true;else{S.loadErr=true;console.error(e)}
  if(!S.ready){try{const c=JSON.parse(localStorage.getItem("jy-cache")||"null");if(c){setCfg(c.cfg);S.names=c.names||{}}}catch(x){}}}
 S.ready=true;
 if(!typing())render();else queueRender();
}
function typing(){const a=document.activeElement;return a&&a.matches&&a.matches("input[type=text],input[type=password],textarea")}
async function fn(action,body={}){
 const {data,error}=await S.sb.functions.invoke("admin-users",{body:{action,...body}});
 if(error){let msg=error.message;try{const j=await error.context.json();if(j&&j.error)msg=j.error}catch(e){}throw new Error(msg)}
 if(data&&data.error)throw new Error(data.error);
 return data;
}

// ---------- connexion ----------
function authError(m){const el=$("#authErr");if(el){el.textContent=m||"";el.hidden=!m}}
async function showAuth(msg){
 S.me=null;S.ready=false;
 try{const st=await fn("status");S.needsSetup=!!(st&&st.needsSetup)}catch(e){S.needsSetup=false}
 render();if(msg)authError(msg);
}
async function afterLogin(){
 const uid=S.session.user.id;let me=null;
 try{const {data,error}=await S.sb.from("profiles").select("id,username,display_name,role,active").eq("id",uid).maybeSingle();if(error)throw error;me=data}
 catch(e){if(isNet(e)){try{me=JSON.parse(localStorage.getItem("jy-me")||"null")}catch(x){}S.offline=true}else throw e}
 if(!me||me.id!==uid){await S.sb.auth.signOut().catch(()=>{});S.session=null;return showAuth("Ce compte n'a pas de profil actif. Demande au gérant.")}
 if(!me.active){await S.sb.auth.signOut().catch(()=>{});S.session=null;return showAuth("Ce compte est désactivé. Demande au gérant.")}
 S.me=me;S.isAdmin=me.role==="admin";try{localStorage.setItem("jy-me",JSON.stringify(me))}catch(e){}
 S.outbox=loadOutbox();
 route();
 await refresh();
 flush();
}
async function signIn(u,pin){
 const {data,error}=await S.sb.auth.signInWithPassword({email:u+"@"+DOMAIN,password:pin});
 if(error)throw error;S.session=data.session;await afterLogin();
}

// ---------- actions ----------
function clearDraft(prefix){for(const k of Object.keys(S.draft))if(k.startsWith(prefix))delete S.draft[k]}
async function busy(b,fnc){if(S.busy)return;S.busy=true;if(b)b.disabled=true;try{await fnc()}finally{S.busy=false;render()}}
async function addNc(module,description,action){await ins("non_conformites",{date:S.today,module,description,action:action||""})}
function openSheet(html){const s=$("#sheet");s.innerHTML=`<div class="sheet-in" role="dialog" aria-modal="true">${html}</div>`;s.hidden=false;const i=s.querySelector("input,button");i&&i.focus()}
function closeSheet(){const s=$("#sheet");s.hidden=true;s.innerHTML=""}
function randPin(){const a=crypto.getRandomValues(new Uint32Array(1))[0]%1000000;return String(a).padStart(6,"0")}

const ACTS={
 async doLogin(b){
  const u=cleanUser($("#a-user").value),pin=$("#a-pin").value.trim();
  if(!u||!/^\d{6}$/.test(pin)){authError("Indique ton identifiant et ton code PIN à 6 chiffres.");return}
  b.disabled=true;authError("");
  try{await signIn(u,pin)}catch(e){authError(isNet(e)?"Pas de connexion internet.":"Identifiant ou code PIN incorrect.");b.disabled=false}
 },
 async doSetup(b){
  const name=$("#a-name").value.trim(),u=cleanUser($("#a-user").value),pin=$("#a-pin").value.trim(),pin2=$("#a-pin2").value.trim();
  if(!name||u.length<2){authError("Indique ton nom et un identifiant (2 caractères minimum).");return}
  if(!/^\d{6}$/.test(pin)){authError("Le code PIN doit faire 6 chiffres.");return}
  if(pin!==pin2){authError("Les deux codes PIN ne sont pas identiques.");return}
  b.disabled=true;authError("");
  try{await fn("bootstrap",{username:u,display_name:name,pin});await signIn(u,pin);toast("Compte gérant créé")}
  catch(e){authError(e.message||"Création impossible.");b.disabled=false}
 },
 async logout(){
  if(S.outbox.length){toast(`${S.outbox.length} enregistrement(s) pas encore envoyé(s) : reste connecté jusqu'au retour du réseau`);return}
  await S.sb.auth.signOut().catch(()=>{});try{localStorage.removeItem("jy-me")}catch(e){}
  S.session=null;S.draft={};S.reg=null;S.cfgDraft=null;location.hash="";await showAuth();
 },
 async flush(){await flush();if(S.outbox.length)toast("Toujours pas de réseau")},
 tsvc(b){S.draft.tsvc=b.dataset.v;render()},
 draftSet(b){S.draft[b.dataset.k]=b.dataset.v;render()},
 ptype(b){S.draft["p.type"]=b.dataset.v;delete S.draft["p.dlc"];render()},
 pdlc(b){S.draft["p.dlc"]=addDays(S.today,Number(b.dataset.v));render()},
 async saveTemps(b){
  const s=b.dataset.v,c=cfg(),k=S.today,cur=(tempsDoc()||{})[s]||{};
  const rows=[],ncs=[];
  for(const e of c.equipements){
   const raw=S.draft[`t.${s}.${e.id}`];if(raw==null||String(raw).trim()==="")continue;
   const v=parseT(raw,e);if(isNaN(v)){toast(`Valeur illisible pour ${e.nom}`);return}
   const out=outOf(e,v);const act=S.draft[`ta.${s}.${e.id}`]||(cur[e.id]&&cur[e.id].action)||"";
   if(out&&!act){toast(`Choisis l'action corrective pour ${e.nom}`);return}
   const prev=cur[e.id];if(prev&&num(prev.valeur)===v&&(prev.action||"")===(out?act:""))continue;
   rows.push({date:k,service:s,equipement_id:e.id,equipement_nom:e.nom,min:Number(e.min),max:Number(e.max),valeur:v,conforme:!out,action:out?act:""});
   if(out)ncs.push([`${e.nom} : ${fmtT(v)} (plage ${fmtT(e.min)} à ${fmtT(e.max)})`,act]);
  }
  if(!rows.length){toast("Rien de nouveau à enregistrer");return}
  await busy(b,async()=>{try{for(const r of rows)await ins("temp_releves",r);for(const [d,a] of ncs)await addNc("Températures",d,a);
   clearDraft(`t.${s}.`);clearDraft(`ta.${s}.`);delete S.draft.tsvc;toast(`Relevé du ${s} enregistré${ncs.length?` · ${ncs.length} non-conformité${ncs.length>1?"s":""}`:""}`)}catch(e){toast(errMsg(e))}});
 },
 async clean(b){
  const id=b.dataset.v,t=cfg().nettoyage.find(x=>x.id===id);if(!t)return;const on=!!nettDone()[id];
  await busy(b,async()=>{try{await ins("nettoyage",{date:S.today,tache_id:t.id,tache_nom:t.nom,freq:t.freq,fait:!on})}catch(e){toast(errMsg(e))}});
 },
 async saveHuile(b){
  const c=cfg(),h=S.huile[S.today];
  const action=D("h.action",h?h.action:planHuile());const pol=parseNum(D("h.pol",h&&h.polaires!=null?String(h.polaires):""));
  if(!isNaN(pol)&&pol>=c.friteuse.seuil&&action!=="changement"){toast("Au-dessus du seuil : l'huile doit être changée");return}
  await busy(b,async()=>{try{await ins("huile",{date:S.today,prevu:planHuile(),action,polaires:isNaN(pol)?null:pol,commentaire:String(D("h.com",h&&h.commentaire||""))});clearDraft("h.");toast("Contrôle de l'huile enregistré")}catch(e){toast(errMsg(e))}});
 },
 async saveRecep(b){
  const f=String(D("r.f","")).trim();if(!f){toast("Indique le fournisseur");return}
  const cat=D("r.cat","frais");const t=parseNum(D("r.temp",""));
  if(cat!=="sec"&&isNaN(t)){toast("Indique la température relevée");return}
  const tOut=cat!=="sec"&&!isNaN(t)&&((cat==="frais"&&t>4)||(cat==="surgele"&&t>-18));
  const checks={emballage:D("r.emb",true),dlc:D("r.dlc",true),etiquetage:D("r.eti",true)};
  const conforme=!tOut&&checks.emballage&&checks.dlc&&checks.etiquetage;
  const action=conforme?"":String(D("r.a","")).trim();
  if(!conforme&&!action){toast("Indique l'action prise pour la non-conformité");return}
  await busy(b,async()=>{try{
   await ins("receptions",{date:S.today,fournisseur:f,produits:String(D("r.p","")).trim(),cat,temp:cat==="sec"||isNaN(t)?null:t,checks,conforme,action,photos:(S.draft.rPhotos||[]).map(p=>p.path)});
   if(!conforme)await addNc("Réception",`${f} : ${[tOut?`température ${fmtT(t)}`:"",!checks.emballage?"emballage abîmé":"",!checks.dlc?"DLC non conforme":"",!checks.etiquetage?"étiquetage manquant":""].filter(Boolean).join(", ")}`,action);
   clearDraft("r.");delete S.draft.rPhotos;toast("Réception enregistrée")}catch(e){toast(errMsg(e))}});
 },
 async saveProd(b){
  const n=String(D("p.n","")).trim();if(!n){toast("Indique le nom du produit");return}
  const type=D("p.type","prepare");const dlc=D("p.dlc",addDays(S.today,cfg().dlc[type]||3));if(!dlc){toast("Indique la DLC");return}
  await busy(b,async()=>{try{await ins("produits",{date:S.today,nom:n,cat:type,dlc,lot:String(D("p.lot","")).trim(),statut:"actif"});clearDraft("p.n");clearDraft("p.lot");clearDraft("p.dlc");toast(`${n} enregistré · DLC ${frDay(dlc)}`)}catch(e){toast(errMsg(e))}});
 },
 async prodClose(b){
  const id=b.dataset.id,v=b.dataset.v;
  await busy(b,async()=>{try{await upd("produits",id,{statut:v,closed_at:nowIso(),closed_by:S.me.id});S.produits=S.produits.filter(p=>p.id!==id);toast(v==="jete"?"Produit marqué jeté":"Produit marqué utilisé")}catch(e){toast(e.message==="pending"?"Pas encore envoyé : attends le retour du réseau":errMsg(e))}});
 },
 async startRefr(b){
  const p=String(D("rf.p","")).trim(),t=parseNum(D("rf.t",""));
  if(!p||isNaN(t)){toast("Indique le produit et la température de départ");return}
  if(t<63&&!S.draft.rfWarned){S.draft.rfWarned=true;toast("Départ sous +63 °C : vérifie la cuisson, puis appuie à nouveau pour confirmer");return}
  await busy(b,async()=>{try{await ins("refroidissements",{date:S.today,produit:p,t0_at:nowIso(),t0_temp:t,statut:"encours"});clearDraft("rf.");delete S.draft.rfWarned;toast("Chrono démarré")}catch(e){toast(errMsg(e))}});
 },
 async endRefr(b){
  const id=b.dataset.id,r=S.refroid.find(x=>x.id===id);if(!r)return;
  const t=parseNum(D("rfe."+id,""));if(isNaN(t)){toast("Indique la température finale");return}
  const duree=Math.round((Date.now()-Date.parse(r.t0_at))/60000);const ok=t<=10&&duree<=120;
  await busy(b,async()=>{try{const patch={t1_at:nowIso(),t1_temp:t,t1_by:S.me.id,duree,statut:ok?"ok":"nc"};await upd("refroidissements",id,patch);Object.assign(r,patch);
   if(!ok)await addNc("Refroidissement",`${r.produit} : ${fmtT(t)} après ${duree} min`,"");
   delete S.draft["rfe."+id];toast(ok?"Refroidissement conforme":"Non conforme : une non-conformité a été créée")}catch(e){toast(e.message==="pending"?"Pas encore envoyé : attends le retour du réseau":errMsg(e))}});
 },
 async saveNc(b){
  const d=String(D("nc.d","")).trim();if(!d){toast("Décris l'écart");return}
  await busy(b,async()=>{try{await addNc("Signalement",d,String(D("nc.a","")).trim());clearDraft("nc.");toast("Non-conformité enregistrée")}catch(e){toast(errMsg(e))}});
 },
 ncClose(b){
  const n=S.nc.find(x=>x.id===b.dataset.id);if(!n)return;
  openSheet(`<h3>Clôturer la non-conformité</h3><p class="mt0">${esc(n.description)}</p><label class="f">Action corrective réalisée<input id="nc-close" type="text" value="${esc(n.action||"")}"></label><div class="btns"><button class="btn primary" data-act="ncCloseOk" data-id="${esc(n.id)}">Clôturer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`);
 },
 async ncCloseOk(b){
  const note=$("#nc-close").value.trim();if(!note){toast("Indique l'action réalisée");return}
  const n=S.nc.find(x=>x.id===b.dataset.id);
  b.disabled=true;try{const patch={closed:true,close_note:note,closed_by:S.me.id,closed_at:nowIso()};await upd("non_conformites",b.dataset.id,patch);if(n)Object.assign(n,patch);closeSheet();toast("Non-conformité clôturée");render()}catch(e){toast(e.message==="pending"?"Pas encore envoyé : attends le retour du réseau":errMsg(e));b.disabled=false}
 },
 closeSheet(){closeSheet()},
 editPlat(b){const p=S.plats.find(x=>x.id===b.dataset.id);clearDraft("pl.");S.draft.platEdit=p?clone(p):null;render();window.scrollTo(0,0)},
 cancelPlat(){clearDraft("pl.");delete S.draft.platEdit;render()},
 async savePlat(b){
  const ed=S.draft.platEdit;const nom=String(D("pl.n",ed?ed.nom:"")).trim();if(!nom){toast("Indique le nom du plat");return}
  const al=ALLERGENES.filter(a=>D("pl.a."+a,ed?(ed.allergenes||[]).includes(a):false));
  await busy(b,async()=>{try{
   if(ed&&ed.id){const {error}=await S.sb.from("plats").update({nom,allergenes:al}).eq("id",ed.id);if(error)throw error;Object.assign(S.plats.find(p=>p.id===ed.id)||{},{nom,allergenes:al})}
   else{const {data,error}=await S.sb.from("plats").insert({nom,allergenes:al}).select().single();if(error)throw error;S.plats.push(data)}
   clearDraft("pl.");delete S.draft.platEdit;toast("Plat enregistré")}catch(e){toast(errMsg(e))}});
 },
 delPlat(b){openSheet(`<h3>Supprimer ce plat ?</h3><p class="mt0">Il disparaîtra du tableau des allergènes.</p><div class="btns"><button class="btn danger" data-act="delPlatOk" data-id="${esc(b.dataset.id)}">Supprimer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async delPlatOk(b){b.disabled=true;try{const {error}=await S.sb.from("plats").delete().eq("id",b.dataset.id);if(error)throw error;S.plats=S.plats.filter(p=>p.id!==b.dataset.id);clearDraft("pl.");delete S.draft.platEdit;closeSheet();toast("Plat supprimé");render()}catch(e){toast(errMsg(e));b.disabled=false}},
 async openDoc(b){
  const d=S.docs.find(x=>x.id===b.dataset.id);if(!d)return;
  const w=window.open("","_blank");
  try{const {data,error}=await S.sb.storage.from("documents").createSignedUrl(d.path,600);if(error)throw error;if(w)w.location=data.signedUrl;else location.href=data.signedUrl}
  catch(e){if(w)w.close();toast("Impossible d'ouvrir le document")}
 },
 async saveDoc(b){
  const f=S.draft.dFile;const nom=String(D("d.n","")).trim();
  if(!f){toast("Choisis un fichier");return}if(!nom){toast("Donne un nom au document");return}
  await busy(b,async()=>{toast("Envoi du document…");try{
   let blob=f,type=f.type||"";if(type.startsWith("image/")){blob=await compress(f);type="image/jpeg"}
   if(!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(type)){toast("Format non accepté : PDF, JPG ou PNG");return}
   const cat=D("d.cat","pms");const ext=type==="application/pdf"?"pdf":type==="image/png"?"png":type==="image/webp"?"webp":"jpg";
   const path=`${cat}/${uuid()}.${ext}`;
   const up=await S.sb.storage.from("documents").upload(path,blob,{contentType:type});if(up.error)throw up.error;
   const {data,error}=await S.sb.from("documents").insert({nom,cat,path,content_type:type,expire:D("d.exp","")||null}).select().single();
   if(error){await S.sb.storage.from("documents").remove([path]).catch(()=>{});throw error}
   S.docs.unshift(data);clearDraft("d.");delete S.draft.dFile;toast("Document ajouté")}catch(e){toast(errMsg(e))}});
 },
 delDoc(b){const d=S.docs.find(x=>x.id===b.dataset.id);if(!d)return;openSheet(`<h3>Supprimer « ${esc(d.nom)} » ?</h3><p class="mt0">Le fichier sera supprimé définitivement.</p><div class="btns"><button class="btn danger" data-act="delDocOk" data-id="${esc(d.id)}">Supprimer</button><button class="btn" data-act="closeSheet">Annuler</button></div>`)},
 async delDocOk(b){const d=S.docs.find(x=>x.id===b.dataset.id);if(!d)return;b.disabled=true;
  try{const {error}=await S.sb.from("documents").delete().eq("id",d.id);if(error)throw error;await S.sb.storage.from("documents").remove([d.path]).catch(()=>{});S.docs=S.docs.filter(x=>x.id!==d.id);closeSheet();toast("Document supprimé");render()}catch(e){toast(errMsg(e));b.disabled=false}},
 cfgAdd(b){const k=b.dataset.k;if(k==="equipements")S.cfgDraft.equipements.push({id:"e"+uuid().slice(0,8),nom:"Nouvel équipement",min:0,max:4});else S.cfgDraft.nettoyage.push({id:"n"+uuid().slice(0,8),nom:"Nouvelle tâche",freq:"jour"});render()},
 cfgDel(b){S.cfgDraft[b.dataset.k].splice(Number(b.dataset.i),1);render()},
 async saveCfg(b){
  const c=clone(S.cfgDraft);
  for(const e of c.equipements){e.min=parseNum(e.min);e.max=parseNum(e.max);if(isNaN(e.min)||isNaN(e.max)||e.min>=e.max){toast(`Plage invalide pour ${e.nom}`);return}}
  c.friteuse.seuil=parseNum(c.friteuse.seuil);if(isNaN(c.friteuse.seuil))c.friteuse.seuil=25;
  for(const t of Object.keys(c.dlc))c.dlc[t]=Math.max(0,Math.round(parseNum(c.dlc[t])||0));
  await busy(b,async()=>{try{const {error}=await S.sb.from("settings").upsert({id:1,data:c});if(error)throw error;setCfg(c);S.cfgDraft=null;toast("Réglages enregistrés")}catch(e){toast(errMsg(e))}});
 },
 genPin(){S.draft["u.pin"]=randPin();render()},
 async createUser(b){
  const name=String(D("u.name","")).trim(),u=cleanUser(D("u.user","")),pin=String(D("u.pin","")).trim(),role=D("u.role","equipe");
  if(!name||u.length<2){toast("Indique le nom et un identifiant");return}
  if(!/^\d{6}$/.test(pin)){toast("Le code PIN doit faire 6 chiffres");return}
  await busy(b,async()=>{try{await fn("create",{username:u,display_name:name,pin,role});clearDraft("u.");await refresh();
   openSheet(`<h3>Compte créé</h3><p class="mt0">À donner à ${esc(name)} :</p><div class="banner info">Identifiant : <b>${esc(u)}</b><br>Code PIN : <b>${esc(pin)}</b></div><p class="sub mt0">Le code n'est plus affiché ensuite. Il peut être changé depuis « Gérer ».</p><button class="btn primary" data-act="closeSheet">OK</button>`)}catch(e){toast(e.message||"Création impossible")}});
 },
 userMenu(b){
  const p=S.profiles.find(x=>x.id===b.dataset.id);if(!p)return;
  openSheet(`<h3>${esc(p.display_name)}</h3><p class="sub mt0">${esc(p.username)} · ${p.role==="admin"?"Gérant":"Équipe"}${p.active?"":" · désactivé"}</p>
   <label class="f">Nouveau code PIN<input id="m-pin" type="text" inputmode="numeric" maxlength="6" value="${randPin()}"></label>
   <div class="btns"><button class="btn primary" data-act="setPin" data-id="${esc(p.id)}">Changer le code PIN</button></div>
   <div class="btns"><button class="btn ${p.active?"danger":""}" data-act="setActive" data-id="${esc(p.id)}" data-v="${p.active?"false":"true"}">${p.active?"Désactiver le compte":"Réactiver le compte"}</button>
   <button class="btn" data-act="setRole" data-id="${esc(p.id)}" data-v="${p.role==="admin"?"equipe":"admin"}">${p.role==="admin"?"Passer en équipe":"Passer gérant"}</button></div>
   <button class="btn" data-act="closeSheet">Fermer</button>`);
 },
 async setPin(b){const pin=$("#m-pin").value.trim();if(!/^\d{6}$/.test(pin)){toast("6 chiffres");return}b.disabled=true;try{await fn("set_pin",{user_id:b.dataset.id,pin});closeSheet();toast(`Nouveau code PIN : ${pin}`)}catch(e){toast(e.message);b.disabled=false}},
 async setActive(b){b.disabled=true;try{await fn("set_active",{user_id:b.dataset.id,active:b.dataset.v});closeSheet();await refresh();toast(b.dataset.v==="true"?"Compte réactivé":"Compte désactivé")}catch(e){toast(e.message);b.disabled=false}},
 async setRole(b){b.disabled=true;try{await fn("set_role",{user_id:b.dataset.id,role:b.dataset.v});closeSheet();await refresh();toast("Rôle modifié")}catch(e){toast(e.message);b.disabled=false}},
 async regLoad(){await loadReg();render()},
 async exportXlsx(){await doExport("xlsx")},
 async exportPdf(){await doExport("pdf")},
 async exportAllergenes(){await exportAllergenes()}
};

// ---------- photos ----------
async function compress(file){
 try{const bmp=await createImageBitmap(file);const sc=Math.min(1,1600/Math.max(bmp.width,bmp.height));const c=document.createElement("canvas");c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(b=>r(b||file),"image/jpeg",0.8))}catch(e){return file}
}
async function uploadPhoto(input){
 const f=input.files&&input.files[0];if(!f)return;input.value="";
 if(!navigator.onLine){toast("Pas de connexion : la photo ne peut pas être envoyée");return}
 S.busy=true;render();toast("Envoi de la photo…");
 try{const blob=await compress(f);const path=`${S.today}/${uuid()}.jpg`;
  const {error}=await S.sb.storage.from("receptions").upload(path,blob,{contentType:"image/jpeg"});if(error)throw error;
  (S.draft.rPhotos=S.draft.rPhotos||[]).push({path,url:URL.createObjectURL(blob)});toast("Photo ajoutée")}
 catch(e){toast("Échec de l'envoi de la photo")}
 finally{S.busy=false;render()}
}

// ---------- registres & export ----------
async function loadReg(){
 const from=D("g.from",S.today.slice(0,8)+"01"),to=D("g.to",S.today);
 if(!from||!to||from>to){toast("Vérifie les dates");return null}
 if(diffDays(to,from)>400){toast("Période trop longue (13 mois max)");return null}
 S.busy=true;render();
 try{
  const rng=t=>fetchAll(()=>S.sb.from(t).select("*").gte("date",from).lte("date",to).order("at"));
  const [temps,nett,huile,recep,produits,refroid,nc]=await Promise.all(["temp_releves","nettoyage","huile","receptions","produits","refroidissements","non_conformites"].map(rng));
  const c=cfg(),daily=c.nettoyage.filter(t=>t.freq==="jour");
  const T=foldTemps(temps),N=foldNett(nett),Hh=foldHuile(huile);
  const days=[];for(let k=to;k>=from;k=addDays(k,-1)){
   days.push({k,temps:c.releves.map(s=>tempCount(T[k],s)),nett:daily.filter(t=>N[k]&&N[k][t.id]&&N[k][t.id].fait).length,nettTot:daily.length,huile:!!Hh[k],recep:recep.filter(r=>r.date===k).length});
   if(days.length>400)break}
  S.reg={from,to,days,T,N,H:Hh,recep,produits,refroid,nc};
  return S.reg;
 }catch(e){toast(isNet(e)?"Pas de connexion":"Impossible de charger les registres");return null}
 finally{S.busy=false}
}
const plain=s=>String(s??"").replace(/−/g,"-").replace(/≤/g,"<=").replace(/≥/g,">=").replace(/→/g,"->");
const tTxt=v=>v==null?"":String(v).replace(".",",");
const N_=id=>id?(S.names[id]||"—"):"";
function buildSheets(R){
 const c=cfg(),sheets=[];
 const temps=[["Date","Relevé","Équipement","Plage (°C)","Valeur (°C)","Conforme","Action corrective","Relevé par","Heure"]];
 for(let k=R.from;k<=R.to;k=addDays(k,1))for(const s of c.releves){const day=(R.T[k]||{})[s]||{};
  for(const e of c.equipements){const r=day[e.id];temps.push([frDay(k),s,e.nom,`${tTxt(e.min)} à ${tTxt(e.max)}`,r?tTxt(r.valeur):"Non relevé",r?(r.conforme?"Oui":"NON"):"",r&&r.action||"",r?N_(r.by):"",r?hm(tsOf(r)):""])}
  for(const id of Object.keys(day))if(!c.equipements.some(e=>e.id===id)){const r=day[id];temps.push([frDay(k),s,r.equipement_nom,`${tTxt(r.min)} à ${tTxt(r.max)}`,tTxt(r.valeur),r.conforme?"Oui":"NON",r.action||"",N_(r.by),hm(tsOf(r))])}}
 sheets.push(["Températures",temps]);
 const nt=[["Date","Tâche","Fréquence","Statut","Fait par","Heure"]];
 for(let k=R.from;k<=R.to;k=addDays(k,1)){const dd=R.N[k]||{};
  for(const t of c.nettoyage){const r=dd[t.id];const ok=r&&r.fait;if(t.freq!=="jour"&&!ok)continue;nt.push([frDay(k),t.nom,FREQ[t.freq],ok?"Fait":"Non fait",ok?N_(r.by):"",ok?hm(tsOf(r)):""])}
  for(const id of Object.keys(dd))if(dd[id].fait&&!c.nettoyage.some(t=>t.id===id))nt.push([frDay(k),dd[id].tache_nom,FREQ[dd[id].freq]||"","Fait",N_(dd[id].by),hm(tsOf(dd[id]))])}
 sheets.push(["Nettoyage",nt]);
 if(c.friteuse.active||Object.keys(R.H).length){const hu=[["Date","Prévu","Réalisé","Composés polaires (%)","Commentaire","Par","Heure"]];
  for(let k=R.from;k<=R.to;k=addDays(k,1)){const h=R.H[k];hu.push([frDay(k),HUILE[h&&h.prevu||planHuile(k)]||"",h?HUILE[h.action]||h.action:"Non fait",h&&h.polaires!=null?tTxt(h.polaires):"",h&&h.commentaire||"",h?N_(h.by):"",h?hm(tsOf(h)):""])}
  sheets.push(["Huile de friture",hu])}
 const rc=[["Date","Heure","Fournisseur","Produits","Type","Température (°C)","Emballage","DLC","Étiquetage","Conforme","Action","Photos","Par"]];
 R.recep.slice().sort(byTs).forEach(r=>{const ck=r.checks||{};rc.push([frDay(r.date),hm(tsOf(r)),r.fournisseur,r.produits,RECEP_CAT[r.cat]||r.cat,r.temp!=null?tTxt(r.temp):"",ck.emballage?"OK":"NON",ck.dlc?"OK":"NON",ck.etiquetage?"OK":"NON",r.conforme?"Oui":"NON",r.action||"",(r.photos||[]).length?`${r.photos.length} photo(s) dans l'appli`:"",N_(r.by)])});
 sheets.push(["Réceptions",rc]);
 const pr=[["Produit","Type","Fait le","DLC","Lot / origine","Statut","Clôturé le","Enregistré par"]];
 R.produits.slice().sort(byTs).forEach(p=>pr.push([p.nom,PROD_TYPES[p.cat]||p.cat,frDay(p.date),frDay(p.dlc),p.lot||"",p.statut==="actif"?"En stock":p.statut==="jete"?"Jeté":"Utilisé",p.closed_at?new Date(p.closed_at).toLocaleDateString("fr-FR"):"",N_(p.by)]));
 sheets.push(["Traçabilité",pr]);
 const rf=[["Date","Produit","Départ","T° départ","Fin","T° fin","Durée (min)","Résultat","Par"]];
 R.refroid.slice().sort(byTs).forEach(r=>rf.push([frDay(r.date),r.produit,hm(r.t0_at),tTxt(r.t0_temp),r.t1_at?hm(r.t1_at):"",r.t1_temp!=null?tTxt(r.t1_temp):"",r.duree!=null?String(r.duree):"",r.statut==="ok"?"Conforme":r.statut==="nc"?"NON conforme":"En cours",N_(r.by)]));
 sheets.push(["Refroidissement",rf]);
 const ncs=[["Date","Origine","Description","Action","Statut","Clôture","Signalé par"]];
 R.nc.slice().sort(byTs).forEach(n=>ncs.push([frDay(n.date),n.module||"",n.description,n.action||"",n.closed?"Clôturée":"Ouverte",n.close_note||"",N_(n.by)]));
 sheets.push(["Non-conformités",ncs]);
 return sheets.map(([n,rows])=>[n,rows.map(r=>r.map(plain))]);
}
function loadScript(src){return new Promise((res,rej)=>{if(loadScript.ok[src])return res();const s=document.createElement("script");s.src=src;s.onload=()=>{loadScript.ok[src]=1;res()};s.onerror=()=>rej(new Error("load"));document.head.appendChild(s)})}
loadScript.ok={};
function download(name,blob){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)}
async function loadPdf(){await loadScript("vendor/jspdf.umd.min.js");await loadScript("vendor/jspdf.plugin.autotable.min.js");return window.jspdf.jsPDF}
async function doExport(fmt){
 const R=await loadReg();render();if(!R)return;
 S.busy=true;render();toast("Préparation de l'export…");
 try{
  const sheets=buildSheets(R);
  const base=`Registres_HACCP_${(cfg().nom||"Jamrock_Yard").replace(/[^\wÀ-ÿ-]+/g,"_")}_${R.from}_au_${R.to}`;
  if(fmt==="xlsx"){
   await loadScript("vendor/xlsx.full.min.js");
   const wb=XLSX.utils.book_new();
   for(const [n,rows] of sheets){const ws=XLSX.utils.aoa_to_sheet(rows);ws["!cols"]=rows[0].map((_,i)=>({wch:Math.min(48,Math.max(10,...rows.map(r=>String(r[i]||"").length+2)))}));XLSX.utils.book_append_sheet(wb,ws,n.slice(0,31))}
   download(base+".xlsx",new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
  }else{
   const jsPDF=await loadPdf();const doc=new jsPDF({orientation:"landscape",unit:"mm",format:"a4"});
   doc.setFontSize(18);doc.text(`Registres HACCP - ${plain(cfg().nom)}`,14,18);
   doc.setFontSize(11);doc.text(`Période du ${frDay(R.from)} au ${frDay(R.to)} - édité le ${new Date().toLocaleString("fr-FR")}`,14,26);
   let y=34;
   sheets.forEach(([n,rows],i)=>{
    if(i>0){doc.addPage();y=18}
    doc.setFontSize(14);doc.text(n,14,y);
    doc.autoTable({head:[rows[0]],body:rows.slice(1).length?rows.slice(1):[["Aucun enregistrement sur la période",...Array(rows[0].length-1).fill("")]],startY:y+4,styles:{fontSize:8,cellPadding:1.6},headStyles:{fillColor:[23,96,61]},
     didParseCell:d=>{if(d.section==="body"&&["NON","Non relevé","Non fait","NON conforme","Ouverte"].includes(d.cell.raw)){d.cell.styles.textColor=[176,40,31];d.cell.styles.fontStyle="bold"}}});
   });
   const pages=doc.internal.getNumberOfPages();for(let p=1;p<=pages;p++){doc.setPage(p);doc.setFontSize(8);doc.text(`${p} / ${pages}`,283,205,{align:"right"})}
   download(base+".pdf",doc.output("blob"));
  }
  toast("Export prêt");
 }catch(e){console.error(e);toast("Export impossible, réessaie")}
 finally{S.busy=false;render()}
}
async function exportAllergenes(){
 if(!S.plats.length){toast("Aucun plat à exporter");return}
 try{
  const jsPDF=await loadPdf();const doc=new jsPDF({orientation:"landscape",unit:"mm",format:"a4"});
  doc.setFontSize(16);doc.text(`Allergènes présents dans nos plats - ${plain(cfg().nom)}`,14,16);
  doc.setFontSize(9);doc.text("Règlement (UE) n° 1169/2011. Pour toute question, adressez-vous à l'équipe.",14,22);
  const plats=S.plats.slice().sort((a,b)=>a.nom.localeCompare(b.nom,"fr"));
  doc.autoTable({head:[["Plat",...ALLERGENES]],body:plats.map(p=>[p.nom,...ALLERGENES.map(a=>(p.allergenes||[]).includes(a)?"X":"")]),startY:27,styles:{fontSize:7.5,halign:"center",cellPadding:1.5},columnStyles:{0:{halign:"left",cellWidth:48,fontStyle:"bold"}},headStyles:{fillColor:[23,96,61],fontSize:7}});
  download(`Allergenes_${(cfg().nom||"").replace(/[^\wÀ-ÿ-]+/g,"_")}.pdf`,doc.output("blob"));
 }catch(e){toast("Export impossible, réessaie")}
}

// ---------- évènements ----------
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-act]");if(!b)return;
 const fnc=ACTS[b.dataset.act];if(fnc){e.preventDefault();fnc(b)}
});
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")closeSheet()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!S.me&&e.target.matches("#view input")){e.preventDefault();const b=$("#authBtn");if(b&&!b.disabled)b.click()}});
document.addEventListener("input",e=>{
 const t=e.target;
 if(t.dataset.draft){S.draft[t.dataset.draft]=t.type==="checkbox"?t.checked:t.value;
  const row=t.closest(".temp-row");if(row)updTempRow(row);
  if(t.dataset.rerender&&t.type!=="text")queueRender()}
 if(t.dataset.cfg&&S.cfgDraft){
  if(t.dataset.cfg==="releves"){S.cfgDraft.releves=t.value==="1"?["matin"]:["matin","soir"];return}
  const path=t.dataset.cfg.split(".");let o=S.cfgDraft;for(let i=0;i<path.length-1;i++){o=o[path[i]]=o[path[i]]??{}}
  o[path[path.length-1]]=t.type==="checkbox"?t.checked:t.value}
});
document.addEventListener("change",e=>{
 const t=e.target;
 if(t.dataset.upload)uploadPhoto(t);
 if(t.dataset.pick){S.draft[t.dataset.pick]=t.files&&t.files[0]||null;render()}
 if(t.dataset.draft&&t.dataset.rerender)render();
});
function route(){const h=(location.hash||"").replace("#","");const m=MODS.find(x=>x.id===h);S.route=VIEWS[h]&&h!=="auth"&&(!m||!m.admin||S.isAdmin)?h:"accueil";closeSheet();render();window.scrollTo(0,0)}
window.addEventListener("hashchange",()=>{if(S.me){if(S.route==="reglages")S.cfgDraft=null;route()}});
window.addEventListener("online",()=>{S.offline=false;flush();refresh()});
window.addEventListener("offline",()=>{S.offline=true;queueRender()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.me){flush();refresh()}});

// ---------- démarrage ----------
let ticks=0;
function tick(){
 if(!S.me)return;ticks++;
 const k=dkey();if(k!==S.today){S.today=k;refresh();return}
 if(ticks%2===0&&!document.hidden&&!typing()&&$("#sheet").hidden){flush();refresh();return}
 if(S.route==="refroidissement"&&S.refroid.some(r=>r.statut==="encours")&&!typing())render();
 if(ticks%100===0)S.urls={};
}
async function boot(){
 if(!window.supabase||!window.supabase.createClient){$("#view").innerHTML='<div class="auth"><div class="banner bad">Impossible de charger l\'appli. Vérifie la connexion et recharge la page.</div></div>';return}
 S.sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:"jy-auth"}});
 S.sb.auth.onAuthStateChange((ev,session)=>{if(ev==="SIGNED_OUT"&&S.me&&!session&&!S.offline){S.me=null;showAuth("Session expirée, reconnecte-toi.")}else if(session)S.session=session});
 try{const {data}=await S.sb.auth.getSession();
  if(data&&data.session){S.session=data.session;await afterLogin()}else await showAuth()}
 catch(e){console.error(e);await showAuth(isNet(e)?"Pas de connexion internet.":"Erreur au démarrage, recharge la page.")}
 setInterval(tick,30000);
 if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
}
boot();
