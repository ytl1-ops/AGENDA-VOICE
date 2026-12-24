/* « Renommer les rendus avec les objets des rendus… séparer les anciens du dernier clairement » (24 déc. 2026) */
const{serve,page,lancer,bilan}=require("./lib");
const T=["Il faut remplacer la serrure du portail nord avant vendredi.","Les rondes de nuit commencent à 22 h au quai de chargement. Awa doit relancer le fournisseur de barrières.","Réunion avec la mairie. On a décidé de déplacer deux caméras du parking.","Appeler Koffi lundi pour le contrat du prestataire.","Le budget des équipements est de 1 800 000 FCFA. Il faut valider le devis de la clôture."],J=[0,0,1,4,45];
(async()=>{const s=await serve(),b=await lancer(),B=bilan("noms"),{ev,p,erreurs}=await page(b,s);
  const charge=()=>ev(`(async([T,J])=>{store.set("consigne-notes","[]");const m=new Date();m.setHours(12,0,0,0);for(let i=0;i<T.length;i++){resetRec();setMode(i===2?"reunion":"note");await analyse(T[i]);const L=hist(),h=L[0],d=new Date(m);d.setDate(d.getDate()-J[i]);h.t=d.getTime()-i*6e4;store.set("consigne-notes",JSON.stringify(L))}closeAll();showHist();$("nsq").value="";renderNotes();return hist().map(h=>[h.mode,docTitle(h)])})(window.__a)`,[T,J]);
  const N=await charge();
  B.t(N.length===5&&N.every(x=>x[1].length>=6&&x[1].length<=71&&!/^(Note vocale|Compte rendu de réunion)$/.test(x[1])),"chaque note a un objet",N);
  B.t(!N.some(x=>/…$|\s(de|du|la|le|et|pour|avant)$/.test(x[1])),"objets jamais coupés",N);
  const v=await ev(`[...$("nslist").querySelectorAll("h3,h4,.nso")].map(x=>x.matches(".nso")?"n:"+x.dataset.t:x.textContent)`),ts=await ev("parDate(hist()).map(h=>'n:'+h.t)");
  B.t(v[0]==="Dernier enregistrement"&&v[1]===ts[0]&&v[2]==="Anciens enregistrements (4)","dernier à part, en haut",v);
  B.t(v.filter(x=>/^n:/.test(x)).join()===ts.join()&&v.includes("Plus tôt aujourd'hui")&&v.includes("Hier")&&v.some(x=>/ 20\d\d$/.test(x)),"anciens par période, du plus récent au plus vieux",v);
  /* modifier une ancienne note ne la fait pas passer pour la dernière */
  await ev("(()=>{const h=parDate(hist())[4];h.done=1;saveHist(h);renderNotes()})()");
  B.t(await ev(`$("nslist").querySelector(".der .nso").dataset.t===String(parDate(hist())[0].t)`),"ancienne note modifiée : reste parmi les anciennes");
  await ev(`(()=>{openNote(parDate(hist())[3])})()`);B.t(/^Ancien enregistrement/.test(await p.textContent("#rstate")),"note ouverte : « Ancien enregistrement »",await p.textContent("#rstate"));
  B.t((await p.textContent("#obj79 b"))===await ev("docTitle(curH)"),"objet affiché au-dessus du rendu");
  /* renommer depuis le rendu */
  await ev(`(()=>{curH.docs={complet:docMd(curH,"complet")};saveHist(curH);setTab("S")})()`);await p.click("#obj79 button");await p.fill("#obj79 input","Contrat : prestataire / gardiennage");await p.click("#obj79 .btn.p");
  const r=await ev(`(()=>{tpl="pv";return[outName("pdf"),docMd(curH,"pv").split("\\n")[0],docMd(curH,"complet").split("\\n")[0],hist().find(h=>h.t===curH.t).obj]})()`);
  B.t(/^Contrat prestataire gardiennage - .+ \d{4}-\d\d-\d\d\.pdf$/.test(r[0]),"nom du fichier : objet, modèle, date",r);
  B.t(r.slice(1).every(x=>x.includes("Contrat : prestataire / gardiennage")),"titres des rendus et note gardée renommés",r);
  /* renommer depuis la liste */
  await ev(`(()=>{closeAll();renderNotes();open("notes")})()`);await p.click("#nslist .der [data-n]");await p.fill("#nslist input","Serrure du portail <nord>");await p.keyboard.press("Enter");
  B.t((await p.textContent("#nslist .der b"))==="Serrure du portail <nord>","renommé depuis la liste, texte affiché tel quel");
  await p.fill("#nsq","portail");B.t(/^Résultats \(1\)/.test(await p.textContent("#nslist")),"recherche",await p.textContent("#nslist"));
  B.t(await ev(`docTitle({mode:"note",aiinfo:{titre:"Ouvrages en Chine"},titre:"Autre"})==="Ouvrages en Chine"&&docTitle({mode:"note",titre:"Note vocale",resume:""})==="Note vocale"&&docTitle({mode:"reunion"})==="Compte rendu de réunion"`),"priorité des objets, repli");
  B.t(await ev(`nomFichier("Été : l'accès « nord » a/b? …",60)==="Été l'accès « nord » a b"`),"nom de fichier : accents gardés, caractères interdits retirés",await ev(`nomFichier("Été : l'accès « nord » a/b? …",60)`));
  await ev(`(async()=>{openNote(parDate(hist())[0]);$("m-who").value="Awa";resetRec();await analyse("Il faut contrôler les extincteurs du hangar.")})()`);B.t(await ev(`!curH.obj&&!curH.who&&/extincteurs/.test(docTitle(curH))`),"nouvel enregistrement : objet et participants de la note précédente non repris",await ev("[curH.obj,curH.who,docTitle(curH)]"));
  await ev(`$("nsq").value=""`);await ev(`(()=>{const h=parDate(hist())[0];trashNote(h.t);renderNotes()})()`);B.t(await ev(`$("nslist").querySelector(".der .nso").dataset.t===String(parDate(hist())[0].t)`),"dernière supprimée : la suivante prend sa place");
  if(process.argv[2]){await charge();await ev('open("notes")');await p.waitForTimeout(400);await p.screenshot({path:process.argv[2]+"-notes.png"});await ev('(()=>{closeAll();open("drawer");$("hist").scrollIntoView()})()');await p.waitForTimeout(400);await p.screenshot({path:process.argv[2]+"-menu.png"});await ev('openNote(parDate(hist())[2])');await p.waitForTimeout(400);await ev('$("obj79").scrollIntoView({block:"center"})');await p.screenshot({path:process.argv[2]+"-rendu.png"})}
  B.t(!erreurs.length,"aucune erreur",erreurs);
  await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
