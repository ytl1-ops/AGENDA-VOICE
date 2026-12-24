/* Fiabilité des rendus, fait par fait : agent local, puis IA simulée qui répond juste et glisse des erreurs. node tests/fidelite.js [reglage|controle|final|neuf] [-v] */
const{serve,page,lancer,bilan}=require("./lib");
const J0=new Date("2026-12-24T10:00:00Z").getTime(),SEUIL=.97,V=process.argv.includes("-v"),LOTS=["reglage","controle","final","neuf"].filter(x=>!process.argv.some(a=>/^(?:reglage|controle|final|neuf)$/.test(a))||process.argv.includes(x));
const net=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’]/g,"'").replace(/[\u00a0\u202f]/g," ").replace(/\*\*/g,"").replace(/(\d)\s+(?=\d{3}(?!\d))/g,"$1").replace(/(\d)\s*h\s*(\d\d)/g,"$1 h $2").replace(/(\d)\s*h(?!\w)/g,"$1 h").replace(/(\d)\s*%/g,"$1 %");
const unites=md=>md.replace(/\{\{[^}]*\}\}/g,"").split("\n").flatMap(l=>/^\s*\|/.test(l)?[l]:l.split(/(?<=[.!?])\s+/)).map(net).filter(x=>x.trim());
const dans=(sig,U)=>U.some(u=>sig.every(x=>x[0]==="!"?!u.includes(x.slice(1)):x.split("|").some(y=>u.includes(y))));
(async()=>{const s=await serve(),b=await lancer(),B=bilan("fidélité");let rep=null;
  const init=`{const D=Date,d=${J0}-D.now();class F extends D{constructor(...a){a.length?super(...a):super(D.now()+d)}static now(){return D.now()+d}}window.Date=F}`;
  const loc=await page(b,s,{init}),ia=await page(b,s,{init,store:{"consigne-llm":'{"prov":"gemini","key":"cle-de-test-123"}',"consigne-corr":"0"},ia:()=>({json:{candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(rep)}]}}]}})});
  const rendu=async(x,d,attendIA)=>{await x.ev("(async([t,m])=>{resetRec();setMode(m);await analyse(t)})(window.__a)",[d.t,d.mode]);if(attendIA)await x.p.waitForFunction(()=>window.__ev("curH&&(curH.aiinfo||curH.aiinfoKo)&&!infoBusy"));
    return{complet:await x.ev('docMd(curH,"complet")'),pv:await x.ev('docMd(curH,"pv")')}};
  for(const lot of LOTS){let lF=0,lOK=0,jF=0,jOK=0,fN=0,fOK=0;
    for(const d of require("./fidelite/"+lot)){const note=(q,l)=>{if(V&&l.length)console.log("   "+d.nom+" · "+q+" : "+l.map(x=>x.join(" + ")).join(" / "))};
      const L=await rendu(loc,d),UL=unites(L.complet),ko=d.faits.filter(f=>!dans(f,UL));lF+=d.faits.length;lOK+=d.faits.length-ko.length;note("agent local, faits perdus",ko);
      const j=JSON.parse(JSON.stringify(d.ia));for(const[k,x]of d.faux)j[k].push(x);j.synthese+=" "+d.faux.filter(f=>f[0]==="points").map(f=>f[1]+".").join(" ");rep=j;
      const I=await rendu(ia,d,1);const U=[...unites(I.complet),...unites(I.pv.split("\n## Propos relevés")[0])],k2=d.faits.filter(f=>!dans(f,unites(I.complet))),f2=d.faux.filter(f=>dans(f[2],U)).map(f=>f[2]);
      jF+=d.faits.length;jOK+=d.faits.length-k2.length;fN+=d.faux.length;fOK+=d.faux.length-f2.length;note("IA, faits perdus",k2);note("IA, erreurs restées",f2);
      const f3=d.faux.filter(f=>dans(f[2],UL)).map(f=>f[2]);note("agent local, erreurs",f3);lOK-=f3.length;if(process.argv.includes("-d"))console.log(L.complet,"\n=====IA\n",I.complet)}
    const pc=(a,n)=>a+"/"+n+" ("+(100*a/n).toFixed(1).replace(".",",")+" %)";
    B.t(lOK/lF>=SEUIL,lot+" · agent local, faits justes : "+pc(lOK,lF));B.t(jOK/jF>=SEUIL,lot+" · avec IA, faits justes : "+pc(jOK,jF));B.t(fOK/fN>=SEUIL,lot+" · erreurs de l'IA écartées : "+pc(fOK,fN))}
  B.t(!loc.erreurs.length&&!ia.erreurs.length,"aucune erreur",[...loc.erreurs,...ia.erreurs]);await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
