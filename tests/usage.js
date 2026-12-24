/* Parcours complets à l'écran, sans compte Google : consignes, alarmes, notes, corbeille, sauvegarde, dictée, mémoire pleine */
const fs=require("fs"),{serve,page,lancer,bilan}=require("./lib"),C=Object.values(require("../docs/audit-corpus.json"));
const DICTEE=()=>{class R{start(){this.on=1;window.__rec=this;setTimeout(()=>this.onstart&&this.onstart({}),10)}stop(){if(!this.on)return;this.on=0;setTimeout(()=>this.onend&&this.onend({}),10)}abort(){this.stop()}addEventListener(k,f){this["on"+k]=f}}
  window.SpeechRecognition=window.webkitSpeechRecognition=R;
  window.__dit=(t,fin=true)=>{const r=window.__rec;r.onresult&&r.onresult({resultIndex:0,results:Object.assign([Object.assign([{transcript:t,confidence:.9}],{isFinal:fin})],{})})}};
(async()=>{const s=await serve(),b=await lancer(),B=bilan("usage"),{p,c,ev,erreurs}=await page(b,s,{init:DICTEE});
  const tst=()=>p.evaluate(()=>document.getElementById("toast")?document.getElementById("toast").textContent:""),recharger=async()=>{await p.evaluate(()=>history.replaceState(null,"","#debug"));await p.reload();await p.waitForFunction(()=>window.__dbg&&__dbg.v70);await p.evaluate(()=>document.querySelectorAll(".cx").forEach(x=>x.hidden=true))};
  const net=()=>ev("closeAll();0");
  /* consigne écrite puis modifiée puis supprimée */
  const cr=await ev(`(async()=>{await prepare("Réunion sûreté le 12 janvier à 10h30, rappel 15 minutes avant");return[$("f-sum").value,$("f-date").value.slice(5),$("f-time").value,$("card").hidden]})()`);B.t(cr[0]==="Réunion sûreté"&&cr[1]==="01-12"&&cr[2]==="10:30"&&!cr[3],"fiche remplie",cr);
  await p.evaluate(()=>document.getElementById("save").click());await p.waitForTimeout(400);
  let l=await ev("[DEMO.length,DEMO[DEMO.length-1].summary,DEMO[DEMO.length-1].start.dateTime]");B.t(/Réunion sûreté/.test(l[1])&&/-01-12T10:30/.test(l[2]),"consigne gardée",l);
  const ics=await ev("icsText(DEMO.slice(-1))");B.t(/DTSTART:\d{4}0112T103000Z/.test(ics)&&/TRIGGER:-PT15M/.test(ics)&&ics.split("\r\n").every(x=>Buffer.byteLength(x)<=75),"fichier .ics",ics);
  B.t(/calendar\.google\.com.*0112T103000Z/.test(await ev("gcalUrl(DEMO[DEMO.length-1])")),"lien Google Agenda");
  await recharger();l=await ev("seed(),[DEMO.length,DEMO[DEMO.length-1].summary]");B.t(/Réunion sûreté/.test(l[1]),"toujours là après rechargement",l);
  const md=await ev(`(async()=>{const r=DEMO[DEMO.length-1];const e=norm(r);showDet(e);$("dedit").click();$("f-time").value="11:15";$("save").click();await new Promise(r=>setTimeout(r,300));return DEMO[DEMO.length-1].start.dateTime})()`).catch(e=>e.message);B.t(/T11:15/.test(md),"modification",md);
  const sp=await ev(`(async()=>{closeAll();const n=DEMO.length;showDet(norm(DEMO[n-1]));$("del").click();$("del").click();await new Promise(r=>setTimeout(r,200));return[n,DEMO.length]})()`).catch(e=>e.message);B.t(sp[1]===sp[0]-1,"suppression en deux touchers",sp);
  const vues=await p.evaluate(()=>{const o=[];document.querySelectorAll("[data-v]").forEach(x=>{x.click();o.push(x.dataset.v)});return o});B.t(vues.length>=3,"toutes les vues s'ouvrent : "+vues.join(", "));
  /* alarme à la voix */
  await ev(`voiceAlarm("rappelle-moi d'appeler M. Kouassi demain à 9 h")`);let a=await ev("NA[NA.length-1]");B.t(/Kouassi/.test(a.title)&&new Date(a.at).getUTCHours()===9,"alarme dictée",a);
  const m2=await ev(`(async()=>{const n=NA.length;await voiceAlarm("rappelle-moi d'appeler Awa demain à 8 h et rappelle-moi de vérifier le portail demain à 17 h");return NA.slice(n).map(a=>a.title)})()`);B.t(m2.length===2,"deux alarmes dans une phrase",m2);
  const so=await ev(`(async()=>{closeAll();naAdd({t:0,ty:"tache",title:"Essai sonnerie",at:Date.now()-1000});naTick();await new Promise(r=>setTimeout(r,1500));return[NA[NA.length-1].fired,document.body.innerText.includes("Essai sonnerie")]})()`);B.t(so[0]===1,"alarme sonne à l'heure",so);
  await p.evaluate(()=>document.querySelectorAll(".alarm button").forEach(x=>x.click()));
  /* dictée : morceaux, coupure et reprise */
  await ev(`closeAll();resetRec();setMode("note");open("rec");recStart()`);await p.waitForTimeout(400);
  await p.evaluate(()=>window.__dit("il faut réparer la clôture"));await p.waitForTimeout(150);const r1=await p.evaluate(()=>window.__rec);await p.evaluate(()=>{const r=window.__rec;r.on=0;r.onend&&r.onend({})});await p.waitForTimeout(1500);
  await p.evaluate(()=>window.__dit("et prévenir le chef de poste demain à quatorze heures"));await p.waitForTimeout(200);const tx=await ev('$("rtxt").value');B.t(/clôture/.test(tx)&&/chef de poste/.test(tx),"dictée reprise après une coupure du téléphone",tx);
  await p.evaluate(()=>{const x=document.getElementById("rstop")||document.getElementById("rfin");x&&x.click()});await p.waitForTimeout(1500);
  const fin=await ev(`(async()=>{if(!curH)await analyse($("rtxt").value);return curH&&curH.actions.map(a=>[a.summary,a.time])})()`);B.t(fin&&fin.length>=1&&JSON.stringify(fin).includes("14:00"),"actions tirées de la dictée",fin);
  /* notes et corbeille */
  const nt=await ev(`(async t=>{closeAll();for(let i=0;i<17;i++){resetRec();await analyse("Note numéro "+(100+i)+". "+t);curH.t=1e12+i*6e4;}return[hist().length,tr70().length]})(window.__a)`,C[4]);B.t(nt[0]===15&&nt[1]>=2,"15 notes gardées, les autres dans la corbeille",nt);
  const co=await ev(`(()=>{const h=hist()[3];trashNote(h.t);const n=hist().length;tr70Restore(h.t);const o=hist().find(x=>x.t===h.t);return[n,!!o,o&&o.text===h.text]})()`);B.t(co[0]===14&&co[1]&&co[2],"supprimer puis restaurer",co);
  B.t(await ev(`(()=>{trOpen();const v=!$("trash").hidden&&$("tr-list").children.length>0;tr70Close();return v})()`),"corbeille visible");
  B.t(await ev(`(()=>{openNote(hist()[0]);return!$("rec").hidden&&$("rdoc").textContent.length>20})()`),"note rouverte avec son rendu");await net();
  /* sauvegarde et restauration */
  await ev(`store.set("consigne-llm",'{"prov":"gemini","key":"secret-a-ne-pas-exporter"}')`);
  const [dl]=await Promise.all([p.waitForEvent("download"),p.evaluate(()=>document.getElementById("sec-exp").click())]);const f=await dl.path(),J=fs.readFileSync(f,"utf8");
  B.t(/consigne-notes/.test(J)&&!/secret-a-ne-pas/.test(J),"sauvegarde sans la clé IA");
  const av=await ev("[hist().length,NA.length,tr70().length]");await p.evaluate(()=>localStorage.clear());await recharger();B.t(await ev("hist().length")===0,"appareil vidé");await p.evaluate(()=>history.replaceState(null,"","#debug"));
  await p.setInputFiles("#sec-imp",{name:"s.json",mimeType:"application/json",buffer:Buffer.from(J)});await p.waitForTimeout(2500);await p.waitForFunction(()=>window.__dbg&&__dbg.v70);const ap=await ev("[hist().length,NA.length,tr70().length]");B.t(JSON.stringify(av)===JSON.stringify(ap),"tout est restauré",[av,ap]);
  /* mémoire pleine */
  const pl=await ev(`(async t=>{let n=0;try{for(let k=2**20;k>=64;k=k/2|0)for(;;){try{localStorage.setItem("zz"+(n++),"x".repeat(k))}catch(e){break}}}catch(e){}resetRec();await analyse("Note de dernière minute. "+t);return[hist()[0]&&hist()[0].text.slice(0,24),tr70().length]})(window.__a)`,C[0]);B.t(/dernière minute/.test(pl[0]),"mémoire pleine : la nouvelle note est gardée",pl);
  await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith("zz"))localStorage.removeItem(k)});
  /* une heure de parole */
  const lg=await ev(`(async t=>{const d=performance.now();resetRec();setMode("reunion");await analyse(t);const m=performance.now()-d;const e=performance.now();tpl="pv";fmt="pdf";const x=await buildFile();return[Math.round(m),Math.round(performance.now()-e),x.size,t.split(" ").length]})(window.__a)`,Array.from({length:450},(_,i)=>`Au poste ${i}, l'agent Kouadio a relevé ${i} anomalies sur la clôture nord. Il faut réparer le secteur ${i} avant vendredi.`).join(" "));B.t(lg[0]<8000&&lg[1]<8000,"texte d'environ une heure ("+lg[3]+" mots) : analyse "+lg[0]+" ms, PDF "+lg[1]+" ms",lg);
  B.t(!erreurs.length,"aucune erreur de page",erreurs);await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
