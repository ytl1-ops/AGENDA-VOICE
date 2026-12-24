/* Services IA simulés : forme des demandes, repli entre modèles et services, erreurs */
const{serve,page,lancer,bilan}=require("./lib");
const REP={gemini:t=>({json:{candidates:[{finishReason:"STOP",content:{parts:[{text:"réflexion",thought:true},{text:t}]}}]}}),anthropic:t=>({json:{content:[{type:"thinking",thinking:""},{type:"text",text:t}]}}),openai:t=>({json:{choices:[{message:{content:t}}]}})};REP.groq=REP.openai;
const HOTE={gemini:/generativelanguage/,anthropic:/anthropic/,openai:/openai\.com/,groq:/groq/};
const qui=u=>Object.keys(HOTE).find(k=>HOTE[k].test(u));
(async()=>{const s=await serve(),b=await lancer(),B=bilan("clés IA");let ia=()=>null;
  for(const prov of Object.keys(REP)){const x=await page(b,s,{ia:(...a)=>ia(...a),store:{"consigne-llm":JSON.stringify({prov,key:"cle-de-test-123"})}});
    const dem=(t="quick")=>x.ev(`sample.json("Dis bonjour en JSON",{modelTier:window.__a}).then(v=>({v,m:lastLLM.model}),e=>({e:e.message,c:e.code}))`,t);
    x.appels.length=0;ia=()=>REP[prov]('```json\n{"ok":"é"}\n```');let k=await dem("deep");const bd=JSON.stringify(x.appels[0]&&x.appels[0].body);
    B.t(k.v&&k.v.ok==="é"&&x.appels.length===1,prov+" : réponse lue",k);
    B.t(prov==="groq"||!/"temperature"|thinkingBudget|"role":"assistant"/.test(bd),prov+" : aucun réglage retiré par le service",bd);
    B.t(!x.appels[0].u.includes("cle-de-test"),prov+" : clé absente de l'adresse");
    let n=0;ia=()=>n++?REP[prov]('{"ok":1}'):{status:404,json:{error:{message:"model not found"}}};k=await dem();B.t(k.v,prov+" : modèle retiré, le suivant répond",k);
    n=0;ia=()=>n++?REP[prov]('{"ok":1}'):{status:429,headers:{"retry-after":"1","access-control-expose-headers":"retry-after"},json:{}};k=await dem();B.t(k.v,prov+" : quota passager, nouvel essai",k);
    n=0;ia=()=>n++?REP[prov]('{"ok":1}'):{status:503,json:{}};k=await dem();B.t(k.v,prov+" : service surchargé, le suivant répond",k);
    n=0;ia=()=>n++?REP[prov]('{"ok":1}'):REP[prov]("Voici la réponse");k=await dem();B.t(k.v,prov+" : réponse illisible, nouvel essai",k);
    x.appels.length=0;ia=()=>prov==="gemini"?{status:400,json:{error:{message:"API key not valid. Please pass a valid API key."}}}:{status:401,json:{error:{message:"invalid api key"}}};k=await dem();B.t(k.c==="not_granted"&&x.appels.length===1,prov+" : clé refusée, un seul essai",[k,x.appels.length]);
    B.t(!x.erreurs.length,prov+" : aucune erreur de page",x.erreurs);await x.c.close()}
  /* clé de secours d'un autre service */
  let x=await page(b,s,{ia:(...a)=>ia(...a),store:{"consigne-llm":'{"prov":"gemini","key":"cle-a-123456"}',"consigne-llm2":'{"groq":"cle-b-123456"}'}});
  ia=u=>qui(u)==="gemini"?{status:429,json:{}}:REP.groq('{"ok":2}');let k=await x.ev(`sample.json("x",{modelTier:"quick"}).then(v=>({v,l:lastLLM}),e=>({e:e.message}))`);B.t(k.v&&k.l.prov==="groq","quota Gemini épuisé : la clé de secours Groq prend le relais",k);await x.c.close();
  /* analyse complète, éléments inventés écartés */
  const T="On a décidé de doubler les rondes à partir de lundi. Awa doit valider le devis avant vendredi. Le risque est que la brèche reste ouverte.";
  const A={titre:"Rondes",enbref:"Les rondes sont doublées.",synthese:"Les rondes sont doublées à partir de lundi et Awa valide le devis.",points:["Rondes doublées"],themes:[],deroule:[],chiffres:[{v:"99 agents",l:"inventé"}],decisions:["Doubler les rondes à partir de lundi"],actions:[{summary:"Valider le devis",owner:"Awa",date:"",time:""},{summary:"Appeler Jean",owner:"Zacharie",date:"2031-01-01",time:"10:00"}],risques:[{t:"La brèche reste ouverte",niveau:"élevé"}],questions:[],qualite:"bonne"};
  x=await page(b,s,{ia:(...a)=>ia(...a),store:{"consigne-llm":'{"prov":"gemini","key":"cle-a-123456"}'}});ia=()=>REP.gemini(JSON.stringify(A));
  const m=await x.ev(`(async t=>{resetRec();setMode("reunion");await analyse(t);for(let i=0;i<40&&!curH.aiinfo;i++)await new Promise(r=>setTimeout(r,200));return{ai:!!curH.aiinfo,pv:docMd(curH,"pv"),c:docMd(curH,"complet")}})(window.__a)`,T);
  B.t(m.ai,"analyse IA faite toute seule",m);B.t(/Awa/.test(m.pv)&&/Doubler les rondes/i.test(m.pv),"compte rendu nourri par l'IA",m.pv);B.t(!/99 agents|Zacharie|2031/.test(m.pv+m.c),"chiffre, nom et date inventés par l'IA écartés",[(m.pv+m.c).match(/.*(?:99 agents|Zacharie|2031).*/g)]);
  B.t(!x.erreurs.length,"aucune erreur de page",x.erreurs);await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
