/* « Aucun rapport entre lien … et les transcriptions » (24 déc. 2026) : bon lien, pas de menus ni de commentaires, limites de Groq */
const{serve,page,lancer,bilan}=require("./lib");
const GROQ={"consigne-llm":'{"prov":"groq","key":"gsk_essai_1234567890"}'},A="jnjc1R_He6o",V="OS3mGMpEznM";
const JINA=id=>({type:"text/plain",body:`Title: Documentaire de quatre ans - YouTube\nURL Source: https://www.youtube.com/watch?v=${id}\nMarkdown Content:\nBack [![Image 1](https://www.youtube.com/watch?v=${id})](https://www.youtube.com/ "YouTube Home") Skip navigation\n[Sign in](https://accounts.google.com/ServiceLogin?x=1)\nShow less Read more Like 3 Dislike Reply\n### [@Untel-w9q](https://www.youtube.com/@Untel)\nIl doit se confesser sans quoi il n'aura le pardon du vieux.`});
const rep=t=>({json:{choices:[{finish_reason:"stop",message:{content:t}}]}}),gem=t=>({json:{candidates:[{finishReason:"STOP",content:{parts:[{text:t}]}}]}});
(async()=>{const s=await serve(),b=await lancer(),B=bilan("liens");let ia=u=>/jina/.test(u)?JINA(A):null;
  let x=await page(b,s,{ia:(...a)=>ia(...a),store:GROQ});let{ev,p}=x;const st=()=>p.textContent("#src-st"),txt=()=>p.inputValue("#rtxt");
  const ouvre=()=>ev('(()=>{closeAll();$("qk-src").click();$("src-jina").checked=true})()');
  await ouvre();await p.fill("#src-url",`https://youtu.be/${A}?si=GgITvjig-GOunDwE`);await p.click("#src-link");await p.waitForSelector("#yt83-t");
  B.t((await txt())===""&&await ev("rSources.length")===0,"clé Groq : menus et commentaires YouTube jamais ajoutés à la note",await txt());
  const z=await p.textContent("#yt83");B.t(/Documentaire de quatre ans »/.test(z)&&/n'a pas été lue/.test(z)&&/Groq/.test(z),"titre de la vidéo affiché, parole annoncée non lue",z.slice(0,200));
  B.t((await p.getAttribute("#yt83 a","href")).endsWith(A)&&x.appels.every(a=>a.u.includes(A)),"c'est bien la vidéo du lien");
  if(process.argv[2]){await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]+"-yt.png"})}
  await p.fill("#yt83-t","0:00\nBonjour à tous.\n0:04\nLe barrage sera livré avant le 30 juin.\n1:02:15 Il faut appeler le ministère demain à 9 h.");await p.click("#yt83-add");
  B.t((await txt())==="Bonjour à tous.\nLe barrage sera livré avant le 30 juin.\nIl faut appeler le ministère demain à 9 h."&&(await p.inputValue("#src-url"))==="","transcription collée : horaires retirés, champ du lien vidé",await txt());
  ia=()=>null;await p.click("#ranal");await p.waitForFunction(()=>document.getElementById("rec").dataset.pg==="resultat");B.t((await ev("docTitle(curH)"))==="Documentaire de quatre ans","la note porte le titre de la vidéo",await ev("docTitle(curH)"));
  /* deux liens dans le champ */
  await ouvre();B.t((await p.inputValue("#src-url"))===""&&await p.locator("#yt83").isHidden(),"nouvelle note : ancien lien effacé");x.appels.length=0;
  for(const u of[`https://youtu.be/${V}https://youtu.be/${A}`,`https://youtu.be/${V} https://youtu.be/${A}`]){await p.fill("#src-url",u);await p.click("#src-link");B.t(/2 liens différents/.test(await st())&&!x.appels.length,"deux liens collés : demande lequel, ne lit pas l'ancien",await st())}
  B.t(await ev(`liens83("https://youtu.be/${A} https://www.youtube.com/watch?v=${A}").length===1&&liens83("https://ex.fr/?u=https://b.fr/x").length===1&&liens83("Regarde https://youtu.be/${A}. À voir").length===1`),"même vidéo deux fois ou lien contenant un lien : un seul");
  /* clé Gemini saisie sur place */
  ia=u=>/jina/.test(u)?JINA(A):/generativelanguage/.test(u)?gem("Titre : Quatre ans de réformes\nLe narrateur présente les réformes et la raffinerie d'or construite dans le pays."):null;
  await p.fill("#src-url","https://youtu.be/"+A);await p.click("#src-link");await p.waitForSelector("#yt83-k");await p.fill("#yt83-k","AIzaEssai_1234567890_abcdef");await p.click("#yt83-ok");await p.waitForFunction(()=>/raffinerie/.test(document.getElementById("rtxt").value));
  const g=x.appels.find(a=>/generativelanguage/.test(a.u));B.t(g.body.contents[0].parts[1].file_data.file_uri==="https://www.youtube.com/watch?v="+A&&await ev('LLM.get().prov==="groq"&&k62().gemini.length>20&&rSources[0].title==="Quatre ans de réformes"'),"clé Gemini ajoutée sur place : vidéo lue, clé Groq gardée",await ev("rSources[0]"));
  B.t(!x.erreurs.length,"aucune erreur",x.erreurs);await x.c.close();
  /* ancien lien remis dans le champ par Chrome (24 déc. 2026, OS3mGMpEznM) */
  let lache;const attente=new Promise(r=>lache=r);
  ia=async u=>{if(!/generativelanguage/.test(u))return null;await attente;return gem("Titre : Ancienne vidéo\nUn long commentaire sans rapport avec le lien voulu par la personne, lu trop tard.")};
  x=await page(b,s,{ia:(...a)=>ia(...a),store:{"consigne-llm":'{"prov":"gemini","key":"AIzaEssai_1234567890_abcdef"}'}});({ev,p}=x);
  B.t(await p.getAttribute("#src-url","autocomplete")==="off","le navigateur ne doit plus proposer d'ancien lien");
  await ev('saveHist({t:1,mode:"note",objet:"Débat",text:"ancien texte de la vidéo",sources:[{type:"yt",url:"https://www.youtube.com/watch?v='+V+'"}],actions:[],decisions:[],risques:[],questions:[],points:[],chrono:[]})');
  await ouvre();await p.fill("#src-url","https://youtu.be/"+V+"?si=R");const vue=()=>p.textContent("#vue83");
  B.t((await vue()).includes(V)&&/déjà été lue/.test(await vue()),"vidéo montrée avant lecture, déjà lue : signalé",await vue());
  await p.fill("#src-url","https://youtu.be/"+A);B.t((await vue()).includes(A)&&!/déjà/.test(await vue()),"nouveau lien : la bonne vidéo est montrée",await vue());
  await p.fill("#src-url","https://youtu.be/"+V);await p.click("#src-link");await p.waitForSelector("#src-stop:visible");
  B.t(/en cours depuis/.test(await st()),"durée d'attente affichée",await st());
  if(process.argv[2])await p.screenshot({path:process.argv[2]+"-vue.png"});
  await p.click("#src-stop");B.t(/arrêtée/.test(await st())&&await p.locator("#src-stop").isHidden()&&await p.isEnabled("#src-link"),"lecture arrêtée à la demande",await st());
  await p.click("#src-link");await p.waitForSelector("#src-stop:visible");await ouvre();lache();await p.waitForTimeout(600);
  B.t((await txt())===""&&await ev("rSources.length")===0&&await p.locator("#vue83").isHidden(),"note fermée pendant la lecture : rien n'arrive dans la nouvelle note",await txt());
  await p.fill("#src-url","https://youtu.be/"+A);await p.click("#src-link");await p.waitForFunction(()=>/trop tard/.test(document.getElementById("rtxt").value));
  B.t(await p.locator("#src-stop").isHidden()&&/Source ajoutée/.test(await st()),"lecture suivante normale",await st());
  B.t(!x.erreurs.length,"aucune erreur pendant ces lectures",x.erreurs);await x.c.close();
  /* page web ordinaire */
  ia=()=>({type:"text/plain",body:"Title: Consignes\nURL Source: x\nMarkdown Content:\n[Aller au contenu](https://ex.fr/#c)\n![Image 1: logo](https://ex.fr/l.png)\n# Consignes du site\n[![Image 2](https://ex.fr/a.png)](https://ex.fr/b)\nLe [chef de poste](https://ex.fr/p_(1)) ferme le **portail nord** à 22 h.\nShare\n* Appeler le 180 en cas de départ de feu."});
  x=await page(b,s,{ia:(...a)=>ia(...a)});({ev,p}=x);let r=await ev('jinaRead("https://ex.fr")');
  B.t(r.t==="Consignes du site\nLe chef de poste ferme le portail nord à 22 h.\nAppeler le 180 en cas de départ de feu."||r.t.replace(/\n+/g,"\n")==="Consignes du site\nLe chef de poste ferme le portail nord à 22 h.\nAppeler le 180 en cas de départ de feu.","page web : texte seul, sans images, adresses ni menus",r.t);await x.c.close();
  /* Groq, offre gratuite : 8 000 unités par minute, réponse demandée comprise */
  const tok=c=>Math.ceil(c.messages[1].content.length/3.5)+c.max_completion_tokens;
  ia=(u,c)=>tok(c)>8000?{status:413,json:{error:{message:"Request too large for model `x` on tokens per minute (TPM): Limit 8000, Requested "+tok(c)+", please reduce your message size and try again."}}}:rep('{"ok":1}');
  x=await page(b,s,{ia:(...a)=>ia(...a),store:GROQ});({ev,p}=x);const J=n=>ev(`sample.json("a".repeat(${n}),{modelTier:"standard"}).then(v=>({v,l:lastLLM}),e=>({e:e.message}))`);
  r=await J(6000);B.t(r.v&&!r.l.cut&&x.appels.length===2,"Groq gratuit : demande de réponse réduite, analyse faite",[r,x.appels.length]);
  r=await J(40000);B.t(r.v&&r.l.cut&&/fin non lue/.test(await ev("aiWho()")),"texte trop long pour Groq : analyse du début, et c'est annoncé",r);
  ia=()=>({status:413,json:{error:{message:"too large"}}});r=await ev('sample.json("x",{modelTier:"standard"}).then(()=>"",e=>aiWhy(e))');B.t(/trop long/.test(r)&&/Gemini/.test(r)&&!/gpt-oss/.test(r),"refus : message clair",r);
  await ev('(()=>{openNote({t:1,mode:"note",text:"x",resume:"https://exemple.fr/"+"a".repeat(300),actions:[],decisions:[],risques:[],questions:[],points:[],chrono:[]});setTab("A")})()');B.t(await ev('$("rec").scrollWidth<=$("rec").clientWidth+1&&$("rsum").scrollWidth<=$("rsum").clientWidth+1'),"adresse très longue : ne sort plus du cadre");
  await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
