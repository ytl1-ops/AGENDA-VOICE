/* « Réalise des pages pour chaque activité… » et « des retours vers le menu général » (24 déc. 2026) */
const{serve,page,lancer,bilan}=require("./lib");
(async()=>{const s=await serve(),b=await lancer(),B=bilan("activites"),{ev,p,erreurs}=await page(b,s);
  const vu=q=>p.locator(q).first().isVisible(),pause=n=>p.waitForTimeout(n||350);
  const tuile=async o=>{await ev("(()=>{resetRec();closeAll()})()");await p.click("#tb-more");await p.click(`#hub [data-o="${o}"]`);await pause()};
  await ev("(()=>{recStart=()=>{}})()");
  /* chaque activité a sa page : titre, commandes utiles, rien des autres */
  const V={capture:"#rbtn",langue:"#rlang-w",reunion:"#m-obj",lien:"#src-url",fichier:"#src-pick",photo:"#src-photo",texte:"#rtxt"};
  const A={"mic":["Note vocale",["capture","langue","texte"]],"qk-reu":["Réunion",["capture","langue","reunion","texte"]],"qk-ecr":["Texte écrit",["texte"]],"qk-src":["Lien web ou YouTube",["lien"]],"qk-fic":["Pièce jointe",["fichier","photo"]],"qk-alm":["Alarme vocale",["capture","langue","texte"]]};
  for(const o in A){await tuile(o);const v=[];for(const k in V)if(await vu(V[k]))v.push(k);
    B.t((await p.textContent("#rt"))===A[o][0]&&v.sort().join()===A[o][1].slice().sort().join(),"page « "+A[o][0]+" » : ses commandes seulement",[await p.textContent("#rt"),v]);
    await p.click("#rec .mg80");await pause(150);B.t(await vu("#hub")&&!(await vu("#rec")),"  retour au menu général")}
  /* pages de consultation et de réglage */
  await ev('(async()=>{resetRec();setMode("note");await analyse("Il faut remplacer la serrure du portail nord avant vendredi.")})()');
  for(const[o,i]of[["tb-notes","notes"],["tb-alarm","als"],["qk-suivi","suivi"],["qk-reg","reg"],["opencfg","cfg"],["opensec","sec"],["opentrash","trash"],["qk-last","rec"]]){await ev("closeAll()");await p.click("#tb-more");await p.click(`#hub [data-o="${o}"]`);await pause(500);const w=await vu("#"+i);
    await p.click(`#${i} .mg80`);await pause(150);B.t(w&&await vu("#hub")&&!(await vu("#"+i)),"« "+i+" » s'ouvre depuis le menu et y revient")}
  await p.click('#hub [data-o="menu"]');await pause();B.t(await vu("#drawer")&&!(await vu("#hub")),"affichage, connexions et exports");
  await ev("closeAll()");await p.click("#tb-more");await p.click("#hub-ag");B.t(!(await vu("#hub"))&&await vu("#mic"),"menu général, puis agenda");
  /* lien : lecture oubliée, puis synthèse, puis complément */
  await tuile("qk-src");await p.click("#ranal");B.t(/Collez d'abord un lien/.test(await p.textContent("#src-st")),"lien absent : dit quoi faire");
  await p.fill("#src-url","https://exemple.fr/page");await p.click("#ranal");B.t(/« Lire »/.test(await p.textContent("#src-st")),"lien saisi mais pas lu : dit quoi faire",await p.textContent("#src-st"));
  await ev('srcAdd({type:"web",title:"Page test",url:"https://exemple.fr/page",text:"Le contrat se termine le 30 juin. Il faut relancer le fournisseur avant vendredi."})');
  B.t(await vu("#rtxt")&&(await p.textContent("#ranal"))==="Créer la synthèse","texte lu affiché, bouton « Créer la synthèse »");
  await p.click("#ranal");await p.waitForFunction(()=>document.getElementById("rec").dataset.pg==="resultat");await pause();
  B.t((await p.textContent("#rt"))==="Résultat"&&await vu("#rres")&&!(await vu("#rtxt"))&&!(await vu("#src-url"))&&!(await vu("#rbtn")),"résultat sur sa propre page");
  B.t((await ev("curH.act"))==="lien"&&(await ev("info79(curH)")).startsWith("Lien web ou YouTube"),"l'activité est gardée avec la note",await ev("info79(curH)"));
  await p.click("#pg-comp");await pause();B.t((await p.textContent("#rt"))==="Lien web ou YouTube"&&await vu("#src-url")&&/30 juin/.test(await p.inputValue("#rtxt")),"« Compléter » revient au lien, texte gardé");
  const n0=await ev("hist().length");await p.fill("#rtxt",(await p.inputValue("#rtxt"))+" Awa doit appeler la mairie lundi.");await p.click("#ranal");await p.waitForFunction(()=>document.getElementById("rec").dataset.pg==="resultat");
  B.t((await ev("hist().length"))===n0&&/mairie/.test(await ev("curH.text")),"note complétée, pas de doublon",[n0,await ev("hist().length")]);
  await ev("(()=>{const h=curH;closeAll();openNote(h)})()");B.t((await p.textContent("#rt"))==="Résultat"&&await vu("#rres"),"note rouverte : page du résultat");
  /* feuille « Ajouter un lien ou un fichier » dans une note : complète et par-dessus */
  await tuile("mic");await p.click("#src-open");await pause();B.t(await vu("#src #src-url")&&await vu("#src #src-pick")&&await vu("#src #src-txt"),"dans une note : lien, fichier et texte dans la même feuille");await p.click("#src-close");
  await tuile("qk-fic");B.t(await vu("#rec #src-pick")&&await vu("#rec #src-drv"),"réglages du fichier remis dans sa page");
  /* rien de perdu sans prévenir */
  await tuile("qk-ecr");await p.fill("#rtxt","Texte pas encore analysé");await p.click("#rec .mg80");await pause(150);B.t(await vu("#rec")&&/pas encore analysé/.test(await p.textContent("body")),"texte non analysé : prévenu avant de quitter");
  await p.click("#rec .mg80");await pause(150);B.t(await vu("#hub"),"second appui : quitte");
  await tuile("mic");await ev("listening=true");await p.click("#rec .mg80");await pause(150);B.t(await vu("#rec"),"enregistrement en cours : la page reste ouverte");
  await p.goBack().catch(()=>{});await pause();B.t(await vu("#rec")&&/index\.html/.test(p.url()),"  même avec le bouton Retour du téléphone");await ev("listening=false");
  /* bouton Retour du téléphone */
  await p.goBack();await pause();B.t(await vu("#hub")&&!(await vu("#rec")),"Retour : page, puis menu général");await p.goBack();await pause();B.t(!(await vu("#hub"))&&await vu("#mic")&&/index\.html/.test(p.url()),"Retour : menu général, puis agenda");
  /* téléphone étroit : rien ne déborde */
  await p.setViewportSize({width:320,height:640});const D=[];for(const o of Object.keys(A)){await tuile(o);if(await ev('$("rec").scrollWidth>$("rec").clientWidth+1'))D.push(o)}await ev("menu80()");if(await ev('$("hub").scrollWidth>$("hub").clientWidth+1'))D.push("hub");B.t(!D.length,"écran de 320 points : rien ne déborde",D);
  B.t(!erreurs.length,"aucune erreur",erreurs);await b.close();s.close();process.exit(B.fin())})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
