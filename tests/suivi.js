/* « Retirer tous les enregistrements des actions sauf si elles sont désignées comme actions » (24 déc. 2026) */
const{serve,page,lancer,bilan}=require("./lib");
const acte=(summary,x)=>({summary,type:"tache",date:"2026-12-23",time:"12:00",owner:"",on:true,...x});
const note=(t,text,actions,x)=>({t,mode:"note",text,resume:text,decisions:[],risques:[],questions:[],points:[],chrono:[],actions,...x});
(async()=>{const s=await serve(),b=await lancer(),B=bilan("suivi"),T=Date.now()-36e5;
  const N=[note(T,"L'AES doit consolider les acquis et développer la coopération technologique.",[acte("Consolider les acquis"),acte("Développer la coopération technologique")]),
    note(T-1,"Il faut relancer le fournisseur.",[acte("Relancer le fournisseur",{done:true}),acte("Classer le dossier",{fait:true})]),
    note(T-2,"Bonjour à tous. Action : remplacer la serrure du portail nord. Il faut aussi saluer la mairie.",[acte("Remplacer la serrure du portail nord"),acte("Saluer la mairie")]),
    note(T-3,"Action : vérifier les caméras du quai.",[acte("Vérifier les caméras du quai")],{act:"lien",sources:[{type:"web",title:"x"}]})];
  const{ev,p,erreurs}=await page(b,s,{store:{"consigne-notes":JSON.stringify(N)}});
  const L=()=>ev("suiviOpen().map(x=>x.a.summary)"),avant=await ev(`JSON.stringify(hist().map(h=>h.actions.map(a=>a.summary)))`);
  B.t((await L()).sort().join("|")==="Relancer le fournisseur|Remplacer la serrure du portail nord","seules restent : inscrite dans l'agenda, et « Action : … » dictée",await L());
  await ev("suiviOpenSheet()");await p.waitForTimeout(300);
  B.t(await p.locator("#suivi-l [data-sx]").count()===2&&/En retard \(2\)/.test(await p.textContent("#suivi-l")),"page du suivi : deux actions, chacune avec « Retirer »");
  if(process.argv[2])await p.screenshot({path:process.argv[2]+"-suivi.png"});
  B.t(await ev(`JSON.stringify(hist().map(h=>h.actions.map(a=>a.summary)))`)===avant,"aucune action effacée des notes");
  /* retirer, puis désigner depuis la note */
  await p.locator("#suivi-l [data-sx]").first().click();B.t((await L()).length===1&&await ev(`JSON.stringify(hist().map(h=>h.actions.map(a=>a.summary)))`)===avant,"« Retirer » : sort du suivi, reste dans la note",await L());
  await ev("(()=>{openNote(hist()[0]);setTab('A')})()");await p.waitForTimeout(300);await p.click('#ritems [data-sv="1"]');
  B.t((await L()).includes("Développer la coopération technologique")&&(await p.textContent('#ritems [data-sv="1"]'))==="✓ Suivie","« Suivre » dans la note : ajoutée au suivi",await L());
  if(process.argv[2]){await p.waitForTimeout(3500);await p.locator("#ritems").scrollIntoViewIfNeeded();await p.screenshot({path:process.argv[2]+"-note.png"})}
  await p.click('#ritems [data-sv="1"]');B.t(!(await L()).includes("Développer la coopération technologique"),"second appui : retirée");
  /* nouvelle analyse */
  const g=await ev(`garde81([{summary:"Relancer le fournisseur de barrières",suivi:1},{summary:"Appeler la mairie du plateau",suivi:1},{summary:"Classer le dossier",suivi:0}],[{summary:"Relancer rapidement le fournisseur de barrières"},{summary:"Classer le dossier"}])`);
  B.t(g.length===3&&g[0].suivi===1&&g[1].suivi===0&&g[2].summary==="Appeler la mairie du plateau","note réanalysée : choix repris, action suivie jamais perdue",g);
  await ev(`(async()=>{resetRec();setMode("note");await analyse("Il faut contrôler les extincteurs du hangar demain à 9 h. Action : commander des badges visiteurs demain à 10 h.")})()`);
  B.t((await ev("curH.actions.filter(a=>suivie81(curH,a)).map(a=>a.summary)")).join()===(await ev("curH.actions.filter(a=>/badges/.test(a.summary)).map(a=>a.summary)")).join()&&await ev("curH.actions.some(a=>/badges/.test(a.summary))&&curH.actions.some(a=>/extincteurs/.test(a.summary))"),"nouvelle note : seule l'action annoncée est suivie",await ev("curH.actions.map(a=>[a.summary,suivie81(curH,a)])"));
  B.t(await ev("regAll().every(x=>x.late<=suiviLate().filter(y=>y.h.t===x.h.t).length)"),"registre : même compte que le suivi");
  await ev("(()=>{const L=hist();L.forEach(h=>h.actions.forEach(a=>{a.suivi=0}));store.set('consigne-notes',JSON.stringify(L));suiviOpenSheet()})()");
  B.t(/Aucune action suivie/.test(await p.textContent("#suivi-l"))&&await ev('$("suivi-n").hidden'),"suivi vide : explique comment ajouter, pas de pastille");
  B.t(!erreurs.length,"aucune erreur",erreurs);await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
