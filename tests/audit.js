/* audit des options avec les compétences de revue d'interface (24 déc. 2026) : boutons muets, libellés, zones à toucher */
const{serve,page,lancer,bilan}=require("./lib");
(async()=>{const s=await serve(),b=await lancer(),B=bilan("audit"),{ev,p,erreurs}=await page(b,s,{store:{"consigne-local":"1"},ctx:{viewport:{width:360,height:780},colorScheme:"dark"}});
  const txt=q=>p.textContent(q),boite=q=>p.locator(q).first().boundingBox();
  /* un bouton touché sans rien saisir dit quoi faire */
  await ev('$("qk-src").click()');await p.click("#src-link");B.t(/Collez d'abord un lien/.test(await txt("#src-st")),"« Lire » sans lien : explique");
  await ev('(async()=>{closeAll();resetRec();setMode("note");await analyse("Il faut contrôler les extincteurs demain à 9 h.");openNote(hist()[0]);setTab("T")})()');await p.click("#ask-go");B.t(/Écrivez d'abord votre question/.test(await txt("#askr")),"« Demander » sur une note sans question : explique");
  await ev('(()=>{closeAll();$("tb-notes").click()})()');await p.click("#na-go");B.t(/Écrivez d'abord votre question/.test(await txt("#nar")),"« Demander » dans Mes notes sans question : explique");
  /* paramètres */
  await ev('(()=>{closeAll();$("opencfg").click()})()');await p.waitForTimeout(200);
  const sans=await ev(`[...$("cfg").querySelectorAll("input,textarea,select")].filter(e=>e.type!=="hidden"&&!e.labels.length&&!e.getAttribute("aria-label")).map(e=>e.id)`);B.t(!sans.length,"paramètres : chaque réglage a un nom",sans);
  const v=await ev('$("c-corr").checked');await p.click('#cfg label.cr:has(#c-corr) span');B.t((await ev('$("c-corr").checked'))!==v,"toucher le texte d'un réglage l'actionne");
  B.t(await ev(`(()=>{const r=$("cfg").getBoundingClientRect();return r.top===0&&Math.round(r.bottom)===innerHeight&&$("cfg").contains(document.elementFromPoint(100,innerHeight-5))})()`),"paramètres : plein écran, rien sous la barre du bas");
  /* menu latéral */
  await ev('(()=>{closeAll();open("drawer")})()');B.t((await boite("#drvnom")).width>180,"nom du dossier Drive lisible",await boite("#drvnom"));
  /* zones à toucher */
  await ev('(()=>{recStart=()=>{};closeAll();resetRec();$("mic").click()})()');const petits=[];for(const q of["#rlang","#rout","label:has(#rcorr)"])if((await boite(q)).height<44)petits.push(q);B.t(!petits.length,"listes et cases faciles à toucher",petits);
  B.t(!erreurs.length,"aucune erreur",erreurs);await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
