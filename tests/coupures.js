/* « Phrases et mots coupés dans les rendus » (24 déc. 2026) : ce qui est dit se retrouve entier, avec ses conditions et ses négations */
const{serve,page,lancer,bilan}=require("./lib");
const T1="Bonjour à tous. Si le fournisseur ne répond pas avant vendredi, il faut changer de prestataire. Il ne faut pas ouvrir le portail nord la nuit, sauf si le chef de poste donne son accord par radio. Le risque d'intrusion reste élevé tant que la barrière n'est pas remplacée, mais la direction refuse pour l'instant de financer une nouvelle barrière. On a décidé de maintenir la ronde de vingt-deux heures, car deux caméras du parking sont encore en panne depuis la semaine dernière. Koffi doit envoyer le rapport d'incident à la direction avant jeudi, avec les photos de la clôture et la liste des agents présents au moment des faits. Je ne dois pas appeler le client avant d'avoir reçu le devis signé. Nous nous réunissons chaque lundi matin avec les chefs de poste. Est-ce que la mairie autorise la pose de caméras sur la voie publique, ou est-ce qu'il faut une demande à la préfecture ?";
const T2="on a décidé de maintenir la ronde de 22 h parce que deux caméras du parking sont en panne depuis la semaine dernière et que le fournisseur n'a pas encore livré les pièces ensuite Koffi doit envoyer le rapport d'incident à la direction avant jeudi avec les photos de la clôture et la liste des agents présents il ne faut pas ouvrir le portail nord la nuit sauf si le chef de poste donne son accord par radio le risque d'intrusion reste élevé tant que la barrière n'est pas remplacée mais la direction refuse de financer une nouvelle barrière";
const FINS=/(?:\s(?:de|du|des|la|le|les|à|au|et|ou|que|qui|pour|avec|sur|dans|par|un|une|parce|sauf|si|mais|car)|…)$/i;
const CLE={"consigne-llm":'{"prov":"gemini","key":"cle-de-test-123"}'};
const gen=(o,fin="STOP")=>({json:{candidates:[{finishReason:fin,content:{parts:[{text:typeof o==="string"?o:JSON.stringify(o)}]}}]}});
(async()=>{const s=await serve(),b=await lancer(),B=bilan("coupures");let x=await page(b,s),{ev,p}=x;
  const rend=(t,m="reunion")=>ev(`(async([t,m])=>{resetRec();setMode(m);await analyse(t);const o={};for(const k of allTpls().map(x=>x[0]))o[k]=docMd(curH,k);return o})(window.__a)`,[t,m]);
  for(const[n,t]of[["ponctué",T1],["sans ponctuation",T2]]){const o=await rend(t),ko=[];
    for(const k in o)for(const l of o[k].split("\n").slice(2)){if(!/^(?:[-|\d]|[A-ZÀ-Ý])/.test(l)||/^\|[ -]*(?:Rubrique|Action|N°|--)/.test(l))continue;
      for(const c of l.replace(/\*\*/g,"").split("|").map(c=>c.replace(/^\s*(?:-|\d+\.)\s*(?:\[.\]\s*)?/,"").replace(/[.?]\s*$/,"").trim()))if(FINS.test(c))ko.push(k+" : "+c)}
    B.t(!ko.length,n+" : aucune phrase coupée, tous modèles",ko);
    const c=o.complet+o.pv;B.t(/Ne pas ouvrir le portail nord la nuit,? sauf si le chef de poste donne son accord par radio/.test(c),n+" : interdiction et exception gardées",o.complet);
    B.t(/reste élevé tant que la barrière n'est pas remplacée,? mais la direction refuse/.test(c),n+" : risque avec sa réserve");
    B.t(/avec les photos de la clôture et la liste des agents présents/.test(o.pv.split("## Propos")[0])&&/\| Koffi \| avant jeudi \|/.test(o.pv),n+" : action entière, responsable, délai",o.pv)}
  const o1=await rend(T1);
  B.t(/Changer de prestataire si le fournisseur ne répond pas avant vendredi/.test(o1.complet)&&!/prestataire[^|\n]*\|[^|\n]*\| avant vendredi/.test(o1.complet),"condition gardée, pas prise pour un délai",o1.complet);
  B.t(/Ne pas appeler le client avant d'avoir reçu le devis signé/.test(o1.complet),"négation gardée",o1.complet);
  B.t(/Nous nous réunissons/.test(await ev("curH.text")),"« nous nous » n'est pas un bégaiement");
  /* dessins : texte entier */
  const pts=await ev(`(()=>{const C=CanvasRenderingContext2D.prototype,f=C.fillText,o=[];C.fillText=function(t){o.push(String(t));return f.apply(this,arguments)};try{drawInfo(curH);drawMap(curH);drawPlan(curH);drawProc(curH);drawCycle(["Contrôler toutes les issues du bâtiment principal avant la fermeture complète du site, puis prévenir le poste central","Rendre compte"]);drawTree({t:"Direction de la sûreté et de la protection des infrastructures critiques du groupe",k:[]})}finally{C.fillText=f}return o})()`);
  B.t(!pts.some(t=>/…$/.test(t))&&/infrastructures/.test(pts.join(" "))&&/central/.test(pts.join(" ")),"infographie, carte, plan, processus : aucun « … »",pts.filter(t=>/…/.test(t)));
  /* nettoyage et correction */
  B.t(await ev(`localFix("vous vous engagez le le lundi à à prévenir")`)==="Vous vous engagez le lundi à à prévenir."||/^Vous vous engagez le lundi/.test(await ev(`localFix("vous vous engagez le le lundi")`)),"répétitions : seules les vraies sont retirées");
  const ok=(a,b)=>ev("okCorr(window.__a[0],window.__a[1])",[a,b]);
  B.t(await ok("il faut pas ouvrir le portaille nord avant huit heures","il faut pas ouvrir le portail nord avant huit heures"),"correction d'orthographe acceptée");
  B.t(!(await ok("il ne faut pas ouvrir le portail nord avant demain matin","il faut ouvrir le portail nord avant demain matin")),"négation perdue : correction refusée");
  B.t(!(await ok("la ronde commence au portail nord puis elle passe par le parking et finit au poste","la ronde commence au portail nord puis elle passe par")),"fin perdue : correction refusée");
  /* lignes horodatées */
  const sg=await ev(`(()=>{const w="la ronde de nuit commence au portail nord puis elle continue vers le parking et le quai de chargement où deux agents contrôlent les plombs des conteneurs avant de revenir au poste central pour écrire la main courante de la nuit.".split(" ");let a=0;const W=w.map((t,i)=>{const n=new TextEncoder().encode(t).length,o={text:t,start_index:a,end_index:a+n,start_offset:i*.5+(i>9?2:0)+"s",end_offset:i*.5+.4+(i>9?2:0)+"s"};a+=n+1;return o});return wordSegs(W,w.join(" "))})()`);
  B.t(sg.length===1&&/main courante de la nuit\.$/.test(sg[0].t),"une hésitation de 2 s ne coupe pas la phrase",sg);
  /* son */
  const j=q=>ev("lvlJuge(Array.from({length:40},()=>window.__a))",q);B.t(await j({r:.002,p:.01})==="faible"&&await j({r:.3,p:1})==="sature"&&await j({r:.05,p:.4})===""&&await j({r:0,p:0})==="muet","son trop faible, déformé, muet : reconnus");
  B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);await x.c.close();
  /* prise de son réelle (micro simulé) : réglages demandés, 0,4 s gardées après « Fin », parties réunies en une seule note */
  const inter=t=>({json:{status:"completed",steps:[{type:"model_output",content:[{type:"text",text:t}]}]}});let n=0;const PT=["On a contrôlé le portail nord","Il faut remplacer la serrure du portail nord."];
  x=await page(b,s,{store:CLE,ia:u=>/interactions$/.test(u)?inter(PT[n++]):null,init:()=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=c=>{window.__c=c;return g(c)}}});({ev,p}=x);
  await p.evaluate(()=>document.getElementById("mic").click());await p.waitForTimeout(2600);
  const c=await p.evaluate(()=>window.__c.audio);B.t(c.noiseSuppression===false&&c.echoCancellation===false,"réduction de bruit et anti-écho coupés",c);
  await p.evaluate(()=>document.getElementById("rfin").click());await p.waitForTimeout(150);B.t(await ev("audOn()"),"« Fin » : le dernier mot est encore enregistré");await p.waitForTimeout(500);B.t(!(await ev("audOn()")),"puis arrêt");
  await ev(`(async()=>{await idb("set","aud:p2",new Blob([new Uint8Array(6000)],{type:"audio/webm"}));audSet([...audGet(),{id:"p2",at:Date.now(),dur:5000,mime:"audio/webm",size:6000,ses:recSes,mode:"note",son:"faible"}])})()`);
  await p.waitForFunction(()=>window.__ev("audPending().length")===0&&!document.getElementById("rres").hidden,{timeout:15000}).catch(()=>{});await p.waitForTimeout(500);
  B.t(await p.inputValue("#rtxt")==="On a contrôlé le portail nord. Il faut remplacer la serrure du portail nord."&&await ev("hist().length")===1,"deux parties réunies, une seule note",[await p.inputValue("#rtxt"),await ev("hist().length")]);
  B.t(/son très faible/.test(await p.innerText("#rstate")),"son faible signalé après transcription",await p.innerText("#rstate"));B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);await x.c.close();
  /* analyse IA : longues phrases entières ; réponse arrêtée en route refusée */
  const LG="La direction confirme que la clôture du côté nord sera entièrement remplacée au premier trimestre, à condition que le devis du fournisseur soit accepté par le service financier, que la mairie donne son autorisation et que les travaux ne gênent pas les livraisons du matin sur le quai de chargement principal";
  const TX=(LG+". ").repeat(3)+"Koffi doit prévenir la mairie.",J={titre:"Remplacement complet de la clôture du côté nord et organisation des livraisons du matin",enbref:LG+".",synthese:(LG+". ").repeat(6).trim(),points:[LG+"."],decisions:[LG+"."],constats:[],themes:[],deroule:[],chiffres:[],actions:[{summary:"Prévenir la mairie",owner:"Koffi"}],risques:[],questions:[],qualite:"bonne"};let k=0;
  x=await page(b,s,{store:{...CLE,"consigne-corr":"0"},ia:()=>++k===1?gen(JSON.stringify(J).slice(0,900),"MAX_TOKENS"):gen(J)});({ev,p}=x);
  await ev(`(async t=>{resetRec();setMode("reunion");await analyse(t)})(window.__a)`,TX);await p.waitForFunction(()=>window.__ev("!!(curH&&curH.aiinfo)"),{timeout:20000}).catch(()=>{});
  const a=await ev("curH.aiinfo");B.t(a&&k>=2,"réponse de l'IA arrêtée en route : refusée, puis redemandée",k);
  B.t(a&&a.titre===J.titre&&a.synthese===J.synthese&&a.points[0]===J.points[0]&&a.decisions[0]===J.decisions[0],"textes de l'IA jamais coupés à un nombre de lettres",a);
  B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);
  await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
