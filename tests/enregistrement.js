/* « Aucune transcription malgré l'enregistrement » (24 déc. 2026) : le son est toujours gardé et le texte finit toujours par arriver */
const{serve,page,lancer,bilan}=require("./lib");
const PH="Il faut appeler le chef de poste demain à quatorze heures trente. La ronde de nuit est décalée.";
const inter=t=>({json:{status:"completed",steps:t?[{type:"model_output",content:[{type:"text",text:t}]}]:[]}});
const gen=t=>({json:{candidates:[{finishReason:"STOP",content:{parts:[{text:t}]}}]}});
/* reconnaissance du navigateur qui écoute mais ne rend jamais aucun mot, comme sur le téléphone de la capture */
const MUETTE=()=>{class R{start(){this.on=1;window.__nd=(window.__nd||0)+1;setTimeout(()=>this.onstart&&this.onstart({}),10)}stop(){if(!this.on)return;this.on=0;setTimeout(()=>this.onend&&this.onend({}),10)}abort(){this.stop()}addEventListener(k,f){this["on"+k]=f}}window.SpeechRecognition=window.webkitSpeechRecognition=R};
const CLE={"consigne-llm":'{"prov":"gemini","key":"cle-de-test-123"}'};
(async()=>{const s=await serve(),b=await lancer(),B=bilan("enregistrement");
  const fini=(p,ms=15000)=>p.waitForFunction(()=>!document.getElementById("rres").hidden,{timeout:ms}).catch(()=>{});
  const etat=p=>p.innerText("#rstate"),clic=(p,i)=>p.evaluate(i=>document.getElementById(i).click(),i);
  const ouvrir=async(ia,store,ctx)=>page(b,s,{ia,store,init:MUETTE,ctx});
  const poser=(x,id,extra={})=>x.ev(`(async()=>{const[id,e]=window.__a;await idb("set","aud:"+id,new Blob([new Uint8Array(6000)],{type:"audio/webm"}));audSet([...audGet(),{id,at:Date.now(),dur:5000,mime:"audio/webm",size:6000,...e}])})()`,[id,extra]);
  const ok=u=>/interactions$/.test(u)?inter(PH):null;
  /* 1. le cas signalé : clé Gemini, « Dictée précise » décochée par l'ancienne version */
  let x=await ouvrir(ok,{...CLE,"consigne-prec":"0"}),p=x.p;
  await clic(p,"mic");await p.waitForTimeout(1800);
  B.t(await x.ev("audOn()")&&!(await p.evaluate(()=>window.__nd)),"avec une clé : le son est enregistré, pas la dictée directe");
  B.t(await p.isChecked("#rprec"),"« Dictée précise » affichée cochée");
  await clic(p,"ranal");await fini(p);
  B.t(/14 h 30/.test(await p.inputValue("#rtxt")),"« Extraire les actions » pendant l'enregistrement : arrêt puis texte",[await etat(p),await p.inputValue("#rtxt")]);
  B.t(/chef de poste/.test(await p.innerText("#ritems")),"action repérée");
  await p.evaluate(()=>{const c=document.getElementById("rprec");c.checked=false;c.onchange()});B.t(!(await x.ev("precOn()")),"le réglage peut toujours être coupé");
  B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);await x.c.close();
  /* 2. sans clé : dictée muette, bascule vers l'audio, rien n'est perdu, message lisible */
  x=await ouvrir(null,{});p=x.p;await clic(p,"mic");await p.waitForTimeout(3000);B.t(await x.ev("listening"),"sans clé : dictée directe d'abord");
  await p.waitForFunction(()=>window.__ev("audOn()"),{timeout:15000}).catch(()=>{});await p.waitForTimeout(1800);
  B.t(await x.ev("audOn()")&&/répétez/.test(await etat(p)),"aucun mot après 12 s : passage à l'enregistrement audio",await etat(p));
  await clic(p,"rfin");await p.waitForTimeout(2500);
  B.t(await x.ev("audPending().length")===1&&/clé IA gratuite/.test(await etat(p)),"son gardé et marche à suivre affichée",await etat(p));
  /* la clé est ajoutée ensuite : « Extraire » transcrit au lieu de « Rien à analyser » */
  await clic(p,"ranal");await p.waitForTimeout(300);B.t(!/Rien à analyser/.test(await etat(p)),"plus de « Rien à analyser » avec un son en attente",await etat(p));
  B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);await x.c.close();
  /* 3. note vide, enregistrement en attente */
  x=await ouvrir(ok,CLE);p=x.p;await poser(x,"v1");await x.ev(`resetRec();open("rec")`);await clic(p,"ranal");await fini(p);
  B.t(/14 h 30/.test(await p.inputValue("#rtxt")),"« Extraire » sur une note vide transcrit le son en attente",await etat(p));await x.c.close();
  /* 4. panne : raison affichée et gardée, nouvel essai automatique, puis texte */
  let panne=true;x=await ouvrir(u=>panne?{status:503,json:{}}:ok(u),CLE);p=x.p;
  await clic(p,"mic");await p.waitForTimeout(3500);await clic(p,"rfin");await p.waitForFunction(()=>/Nouvel essai/.test(document.getElementById("rstate").innerText),{timeout:15000}).catch(()=>{});
  B.t(/gardé/.test(await etat(p))&&/Nouvel essai dans 1 minute/.test(await etat(p)),"panne : raison et nouvel essai affichés",await etat(p));
  B.t(/en attente de transcription \(/.test(await p.innerText("#aud-list").catch(()=>p.evaluate(()=>document.body.innerText))),"raison visible dans la liste");
  panne=false;await x.ev(`audAuto("saved")`);await fini(p);B.t(/14 h 30/.test(await p.inputValue("#rtxt")),"nouvel essai réussi");await x.c.close();
  /* 5. un vieil enregistrement en échec ne bloque ni le nouveau ni les autres */
  x=await ouvrir((u,c)=>/interactions$/.test(u)&&c.input[0].data.length<8010?{status:400,json:{error:{message:"bad audio"}}}:/interactions$/.test(u)?inter(PH):{status:400,json:{error:{message:"bad audio"}}},CLE);p=x.p;await poser(x,"vieux");
  await x.ev(`(async()=>{await idb("set","aud:neuf",new Blob([new Uint8Array(30000)],{type:"audio/webm"}));audSet([...audGet(),{id:"neuf",at:Date.now(),dur:9000,mime:"audio/webm",size:30000,ses:recSes,mode:"note"}]);open("rec");await audAuto("saved")})()`);
  B.t(/14 h 30/.test(await p.inputValue("#rtxt")),"le nouvel enregistrement passe en premier",await etat(p));
  await x.ev(`closeAll();(async()=>{const L=audGet();L.find(y=>y.id==="neuf").txt=0;audSet(L);await audAuto("online")})()`);
  B.t(await x.ev(`(()=>{const L=audGet();return!!L.find(y=>y.id==="neuf").txt&&!!L.find(y=>y.id==="vieux").err})()`),"l'échec de l'ancien ne bloque pas le suivant",await x.ev("audGet()"));await x.c.close();
  /* 6. réunion transcrite plus tard : elle reste une réunion */
  x=await ouvrir(ok,{...CLE,"consigne-mode":"note"});p=x.p;await poser(x,"r1",{mode:"reunion",obj:"Point sûreté",who:"Awa, Koffi"});await x.ev(`closeAll();audAuto("online")`);
  B.t((await x.ev(`[mode,$("m-obj").value,curH.mode]`)).join()==="reunion,Point sûreté,reunion","mode réunion, objet et participants gardés",await x.ev(`[mode,$("m-obj").value]`));await x.c.close();
  /* 7. une autre note est ouverte quand le texte arrive : elle n'est pas modifiée, et le texte n'est ni perdu ni redemandé */
  x=await ouvrir(async u=>{await new Promise(r=>setTimeout(r,1500));return ok(u)},CLE);p=x.p;await poser(x,"a1");
  await x.ev(`(()=>{const L=audGet();L[0].ses=recSes;audSet(L);open("rec");audAuto("saved")})()`);await p.waitForTimeout(300);await x.ev(`resetRec();$("rtxt").value="Autre note"`);await p.waitForTimeout(3000);
  B.t(await p.inputValue("#rtxt")==="Autre note"&&await x.ev("audPending().length===1&&!!audGet()[0].tx"),"note en cours intacte, texte mis de côté",await p.inputValue("#rtxt"));
  const n0=x.appels.filter(a=>/interactions$/.test(a.u)).length;await x.ev(`closeAll();audAuto("attente")`);await p.waitForTimeout(300);
  B.t(/14 h 30/.test(await p.inputValue("#rtxt"))&&x.appels.filter(a=>/interactions$/.test(a.u)).length===n0,"puis note créée sans nouvel appel");
  B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);await x.c.close();
  /* 8. réponse vide du modèle spécialisé : un autre modèle vérifie */
  x=await ouvrir(u=>/interactions$/.test(u)?inter(""):gen("[00:00] La ronde de nuit est décalée. [00:04] Il faut prévenir Awa."),CLE);await poser(x,"z");
  let r=await x.ev(`audTxt("z").catch(e=>({err:e.msg}))`);B.t(/prévenir Awa/.test(r.t||""),"réponse vide : autre modèle essayé",r);await x.c.close();
  x=await ouvrir(u=>/interactions$/.test(u)?{json:{status:"completed",output_text:PH}}:null,CLE);await poser(x,"z");r=await x.ev(`audTxt("z").catch(e=>({err:e.msg}))`);B.t(r.t===PH,"texte rendu dans output_text",r);await x.c.close();
  x=await ouvrir(u=>/interactions$/.test(u)?inter(""):gen("[silence]"),CLE);await poser(x,"z");r=await x.ev(`audTxt("z").catch(e=>({err:e.msg,perm:e.perm}))`);B.t(r.perm&&/Aucune parole/.test(r.err),"vrai silence : dit clairement",r);await x.c.close();
  await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
