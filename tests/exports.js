/* Tous les modèles × tous les formats, écrits dans un dossier puis ouverts par tests/exports.py */
const fs=require("fs"),path=require("path"),{serve,page,lancer,bilan}=require("./lib");const OUT=process.argv[2]||path.join(require("os").tmpdir(),"consigne-exports");
const C=require("../docs/audit-corpus.json");
const T1=C[Object.keys(C)[0]];
const LONG=Array.from({length:60},(_,i)=>`Au poste ${i+1}, l'agent Kouadio a relevé ${i+3} anomalies sur la clôture. Il faut réparer le secteur ${i+1} avant vendredi. On a décidé de renforcer la ronde numéro ${i+1}.`).join(" ");
const SPEC="Réunion « sûreté » du 12/01/2027 : l'œuvre coûte 1 250 000 F CFA ≤ budget, soit 3 500 € & <b>25 %</b>. Il faut que N'Guessan Koffi-Æneas vérifie l’accès n° 7 demain à 14 h 30… On a décidé d'acheter 4 caméras → priorité ✅ 🚨. Le risque, c'est que la brèche reste ouverte. Ńdiaye doit appeler Łukasz.";
(async()=>{fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});const s=await serve(),b=await lancer(),B=bilan("exports, création");
  const{p,ev,erreurs}=await page(b,s);const seul=process.argv[3];
  for(const[nom,txt]of[["court",T1],["long",LONG],["special",SPEC],["mini","Bonjour test."]]){
    const r=await ev(`(async t=>{resetRec();setMode("reunion");$("m-obj").value="Point sûreté <dépôt> & quai";$("m-who").value="Awa, Moussa";await analyse(t);const o=[];
      for(const x of allTpls())for(const f of ["pdf","docx","pptx","png","md"]){if(f==="png"&&x[0]!=="infographie")continue;tpl=x[0];fmt=f;try{const b=await buildFile();o.push([x[0],f,await b64(b)])}catch(e){o.push([x[0],f,null,(e&&e.message)||String(e)])}}return o})(window.__a)`,txt);
    const ko=r.filter(x=>!x[2]&&!/Rien à illustrer/.test(x[3]));B.t(!ko.length,nom+" : "+r.filter(x=>x[2]).length+" fichiers créés",ko.map(x=>x[0]+"."+x[1]+" "+x[3]));
    for(const x of r)if(x[2])fs.writeFileSync(path.join(OUT,nom+"__"+x[0]+"."+x[1]),Buffer.from(x[2],"base64"))}
  B.t(!erreurs.length,"aucune erreur de page",erreurs);await b.close();s.close();B.fin();console.log("Dossier : "+OUT)})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
