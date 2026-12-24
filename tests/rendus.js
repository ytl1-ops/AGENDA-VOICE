/* « Analyse pour corriger les rendus futurs » (24 déc. 2026) : documentaire de 18 min, infographie sans les faits, noms propres faux, fausse alerte de date */
const{serve,page,lancer,bilan}=require("./lib");
const T="Le Bouddha couché de Nanyan mesure 416 mètres. Le pont de Zuhai-Macao fait 55 km et relie trois villes. La ligne entre Fuzhou et Xiamen roule à 350 km/h au-dessus de la mer. L'aéroport de Wushan est construit à 1770 mètres d'altitude. Les escaliers mécaniques de Wuxian ont ouvert en 2026. L'île Ocean Flower se trouve à Aynan. Monsieur Kouassi commente le barrage de Xiaolangdi.";
const POINTS=["Le Bouddha couché de Nanyan mesure 416 mètres","Le pont de Zuhai-Macao fait 55 km et relie trois villes","La ligne entre Fuzhou et Xiamen roule à 350 km/h au-dessus de la mer","L'aéroport de Wushan est construit à 1770 mètres d'altitude","Les escaliers mécaniques de Wuxian ont ouvert en 2026","L'île Ocean Flower se trouve à Aynan"];
const J={titre:"Présentation de projets d'infrastructure en Chine",enbref:"La transcription détaille plusieurs ouvrages majeurs en Chine. Elle met en avant des prouesses techniques comme le pont de Zuhai-Macao",synthese:"La transcription présente des ouvrages. "+POINTS[1]+". "+POINTS[3]+". "+POINTS[5]+".",points:POINTS,qualite:"moyenne",themes:[{t:"Infrastructures routières",n:4},{t:"Architecture futuriste",n:3},{t:"Tourisme",n:2}],
  deroule:["Présentation du Bouddha de Nanyan","Description des escaliers mécaniques","Explication du pont de Zuhai-Macao"],chiffres:[{v:"416 mètres",l:"Longueur du Bouddha couché de Nanyan"},{v:"55 km",l:"Longueur du pont de Zuhai-Macao"},{v:"350 km/h",l:"Vitesse de la ligne"},{v:"1770 mètres",l:"Altitude de l'aéroport de Wushan"}],decisions:[],constats:[],actions:[],risques:[],
  questions:["La transcription contient des fragments inaudibles ou mal reconnus (ex : 'Fougeot')","La date de 2026 pour les escaliers de Wuxian semble future par rapport à la date de l'enregistrement","Quel est le coût total du pont ?"]};
const NOMS=[{lu:"Zuhai",ecrit:"Zhuhai"},{lu:"Aynan",ecrit:"Hainan"},{lu:"Wuxian",ecrit:"Wushan"},{lu:"Kouassi",ecrit:"Shanghai"},{lu:"Lyon",ecrit:"Lyons"},{lu:"Xiaolangdi",ecrit:"Trois-Gorges"}];
const gen=o=>({json:{candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(o)}]}}]}});
(async()=>{const s=await serve(),b=await lancer(),B=bilan("rendus");
  const dess=`(h=>{const C=CanvasRenderingContext2D.prototype,f=C.fillText,o=[];C.fillText=function(t){o.push(String(t));return f.apply(this,arguments)};try{drawInfo(h||curH)}finally{C.fillText=f}return o.join(" ")})`;
  const x=await page(b,s),{ev}=x;
  /* nouvelle analyse */
  await ev(`(async([t,j])=>{resetRec();setMode("note");await analyse(t);curH.t=new Date(2026,11,24,11).getTime();curH.aiinfo=infoClean(j)})(window.__a)`,[T,{...J,noms:NOMS,doutes:["Fougeot"]}]);
  let o=await ev("curH.aiinfo"),d=await ev(dess+"()");const pr=await ev('docMd(curH,"presentation")'),co=await ev('docMd(curH,"complet")');
  B.t(o.noms.map(n=>n.ecrit).join()==="Zhuhai,Hainan,Wushan","noms propres : seuls les proches et présents sont rétablis",o.noms);
  B.t(/Zhuhai-Macao/.test(o.points[1])&&/L'aéroport de Wushan/.test(o.points[3])&&/Hainan/.test(o.points[5])&&!/Zuhai|Aynan|Wuxian/.test(JSON.stringify({...o,noms:0})),"noms rétablis partout",o);
  B.t(/Zuhai/.test(await ev("curH.text")),"transcription laissée telle que dite");
  B.t(/Zhuhai \(entendu « Zuhai »\)/.test(d)&&/entendu « Zuhai »/.test(pr)&&/entendu « Zuhai »/.test(co),"noms rétablis annoncés dans les rendus");
  B.t(!o.questions.some(q=>/2026/.test(q))&&o.questions.length===1&&o.doutes.length===2,"fausse alerte de date retirée, passages à réécouter à part",o);
  B.t(!/La transcription/.test(o.enbref)&&/55 km/.test(o.enbref),"« En bref » donne des faits",o.enbref);
  B.t(/À retenir/.test(d)&&/416 mètres/.test(d)&&/350 km\/h au-dessus/.test(d.replace(/\s+/g," "))&&!/Description des/.test(d),"infographie : les faits, pas des intitulés",d);
  B.t(!/éléments/.test(d),"cercle d'une seule catégorie non dessiné");
  B.t(/## À retenir/.test(pr)&&POINTS.every((_,i)=>pr.includes(o.points[i])),"présentation : tous les faits",pr);
  B.t((await ev("verify('# x\\n\\n'+infoText(curH.aiinfo).split('\\n').map(l=>'- '+l).join('\\n'),curH).bad")).filter(w=>/Zhuhai|Hainan|Wushan/.test(w)).length===0,"nom rétabli : pas compté comme invention");
  B.t(/^Présentation de projets/.test(await ev('tpl="infographie",outName("pdf")')),"nom du fichier : titre de la note",await ev('outName("pdf")'));
  /* cas limites */
  const af=(j,h)=>ev("affine78(window.__a[0],window.__a[1])",[{...o,noms:[],doutes:[],...j},{text:T,t:Date.UTC(2026,11,24),...h}]);
  B.t((await af({questions:["La livraison de 2028 est-elle une date future ou une erreur ?"]})).questions.length===1,"vraie date future : question gardée");
  B.t((await af({questions:["Le mot de passe est-il changé avant l'enregistrement ?"]})).questions.length===1,"question de fond gardée");
  B.t((await af({noms:[{lu:"Xiamen",ecrit:"Xiamenn"}]},{who:"Xiamen"})).noms.length===0,"nom de participant jamais modifié");
  B.t((await af({points:["Aynan puis Wuxian"],noms:[{lu:"Aynan",ecrit:"Hainan"}]})).points[0]==="Hainan puis Wuxian","remplacement par mot entier");
  /* note analysée avant la v78 */
  await ev(`(j=>{curH.aiinfo=j;for(const k in dcache)delete dcache[k]})(window.__a)`,J);d=await ev(dess+"()");
  B.t(/À retenir/.test(d)&&!/semble future/.test(d)&&!/La transcription détaille/.test(d),"ancienne note : nettoyée à l'ouverture",d);
  /* beaucoup d'éléments : le surplus est annoncé */
  await ev(`(j=>{curH.aiinfo={...j,v78:0,decisions:Array.from({length:20},(_,i)=>"Fermer la porte numéro "+(i+1))}})(window.__a)`,J);d=await ev(dess+"()");
  B.t(/et 8 autres/.test(d.replace(/\s+/g," ")),"surplus annoncé",d);
  /* de bout en bout avec une IA simulée */
  const y=await page(b,s,{store:{"consigne-llm":'{"prov":"gemini","key":"cle-de-test-123"}'},ia:(u,q)=>gen({...J,noms:NOMS.slice(0,3),doutes:[]})});
  await y.ev(`(async t=>{resetRec();setMode("note");await analyse(t)})(window.__a)`,T);
  await y.p.waitForFunction(()=>window.__ev("curH&&(curH.aiinfo||curH.aiinfoKo)"),null,{timeout:15000}).catch(()=>{});
  B.t(await y.ev("!!(curH.aiinfo&&curH.aiinfo.noms.length===3)"),"analyse acceptée avec des noms rétablis",await y.ev("$('aist').textContent"));
  const pq=y.appels.map(a=>JSON.stringify(a.body)).join(" ");B.t(/NOMS PROPRES/.test(pq)&&/DIS LES FAITS/.test(pq),"nouvelles consignes envoyées");
  B.t(!x.erreurs.length&&!y.erreurs.length,"aucune erreur",[x.erreurs,y.erreurs]);
  /* pour contrôle visuel : node tests/rendus.js FICHIER.pdf */
  if(process.argv[2]){await ev(`(j=>{curH.aiinfo=infoClean(j)})(window.__a)`,{...J,noms:NOMS,doutes:["Fougeot"]});for(const k of["infographie","presentation"]){const u=await ev(`(async k=>{for(const q in dcache)delete dcache[q];return[...new Uint8Array(await(await makePdf(curH,k)).arrayBuffer())]})(window.__a)`,k);require("fs").writeFileSync(process.argv[2]+"-"+k+".pdf",Buffer.from(u))}}
  await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
