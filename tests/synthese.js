/* Contenu des comptes rendus de l'agent local (sans IA) : rien d'oublié, rien d'inventé */
const{serve,page,lancer,bilan}=require("./lib"),C=Object.values(require("../docs/audit-corpus.json")),D=Object.values(require("../docs/audit-corpus-brut.json"));
const BRUIT="Alors euh donc euh voilà quoi que le. Et puis tu vas de. Ben euh genre quoi le truc de. On mange du riz demain peut-être avec. Le chat est parti hier soir tranquillement. Ça va le le le. Et mais que pour. Il pleut sur la mer là-bas. Tu vois euh ben le. Donc que si la. La ronde de nuit commence tard. La ronde de nuit doit changer.";
(async()=>{const s=await serve(),b=await lancer(),B=bilan("synthèse"),{ev,erreurs}=await page(b,s);
  const md=(t,p,m="reunion")=>ev(`(async([t,p,m])=>{resetRec();setMode(m);await analyse(t);return docMd(curH,p)})(window.__a)`,[t,p,m]);
  for(const[n,t]of[["ponctué",C[0]],["dicté sans ponctuation",D[0]]])for(const p of["complet","pv"]){const m=await md(t,p);
    B.t(/doubler les rondes de nuit/i.test(m),n+", "+p+" : décision",m);B.t(/valider le devis/i.test(m)&&/avant vendredi/.test(m)&&/Awa/i.test(m),n+", "+p+" : action, responsable, délai",m);B.t(/sous \**48/.test(m),n+", "+p+" : délai de 48 h",m);B.t(/brèche reste ouverte/i.test(m),n+", "+p+" : risque",m);B.t(!/09:00/.test(m),n+", "+p+" : aucun délai inventé",m)}
  let m=await md("Moussa doit appeler le fournisseur. Il faut changer la serrure du portail.","pv");B.t((m.match(/Non précisé/g)||[]).length>=3&&!/\| \d\d\/\d\d\/\d{4}/.test(m.split("Actions")[1]||""),"sans date dite : « Non précisé »",m);
  m=await md(BRUIT,"complet");B.t(!/riz|chat est parti/i.test(m.split("## ").filter(x=>/^(?:Actions|Décisions)/.test(x)).join("")),"dictée bruyante : pas de fausse action",m);
  const info=await ev(`(async t=>{resetRec();setMode("reunion");await analyse(t);const c=drawInfo(curH);return c&&c.toDataURL("image/jpeg",.7)})(window.__a)`,C[0]);B.t(!!info,"infographie dessinée");if(process.argv[2])require("fs").writeFileSync(process.argv[2],Buffer.from(info.split(",")[1],"base64"));
  for(let i=0;i<C.length;i++){const ko=[];for(const p of await ev("allTpls().map(x=>x[0])")){const m=await md(C[i],p,i?"note":"reunion");
    const corps=m.replace(/\{\{[^}]*\}\}/g,"").split("\n").slice(2).filter(l=>!/^\| *(?:Date|N°|-{3})|Durée|mots/.test(l)).join("\n");
    for(const x of corps.match(/\d+/g)||[])if(!C[i].includes(x)&&+x>20)ko.push(p+":"+x)}B.t(!ko.length,"texte "+(i+1)+" : aucun nombre absent de l'enregistrement",ko)}
  B.t(!erreurs.length,"aucune erreur",erreurs);await b.close();s.close();B.fin()})().catch(e=>{console.log("ECHEC",e);process.exit(1)});
