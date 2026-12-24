/* « Révise le nombre de pages dans les rendus, à réduire au max » (24 déc. 2026) : peu de pages, pas de page vide, et aucun mot perdu */
const{serve,page,lancer,bilan}=require("./lib");
const P=["La clôture du côté nord sera remplacée au premier trimestre si le devis est accepté","Deux caméras du parking sont en panne depuis la semaine dernière","Le contrat du prestataire se termine le 30 juin 2027","La mairie doit encore donner son autorisation pour les travaux","Les rondes de nuit commencent à 22 h et passent par le quai de chargement","Le budget prévu est de 1 800 000 FCFA pour les équipements"];
const A=["Valider le devis de la clôture","Réparer les caméras du parking","Relancer la mairie pour l'autorisation","Prévenir les chefs de poste du nouvel horaire","Préparer le nouvel appel d'offres","Contrôler les plombs des conteneurs","Transmettre le rapport à la direction"];
const info=n=>({titre:"Point sûreté du site nord",enbref:P[0]+". "+P[1]+".",synthese:P.join(". ")+".",qualite:"bonne",points:P.slice(0,n),themes:["Clôture","Caméras","Budget","Rondes","Mairie"].map((t,i)=>({t,n:5-i%4})),deroule:P.slice(0,5),chiffres:[{v:"1 800 000 FCFA",l:"budget prévu"},{v:"30 juin 2027",l:"fin du contrat"},{v:"22 h",l:"début des rondes"}],decisions:P.slice(0,Math.ceil(n/2)),constats:P.slice(1,n),actions:Array.from({length:n+1},(_,i)=>({summary:A[i%7],owner:i%2?"Koffi":"",date:"",time:"",constat:i%2?"":P[1],observation:""})),risques:P.slice(0,3).map(t=>({t,niveau:""})),questions:["Est-ce que la mairie autorise les caméras sur la voie publique ?","Qui remplace le prestataire après juin 2027 ?"]});
const moyen=(P.join(". ")+". "+A.join(". ")+". ").repeat(2),long=Array.from({length:60},(_,i)=>P[i%6]+" au poste "+(i+1)).join(". ")+".";
(async()=>{const s=await serve(),b=await lancer(),B=bilan("pages"),{ev,erreurs}=await page(b,s);
  /* nombre de pages et texte réellement écrit dans chaque fichier */
  await ev(`window.__lire=async(f,k)=>{const F={pdf:makePdf,docx:makeDocx,pptx:makePptx}[f],u=new Uint8Array(await(await F(curH,k)).arrayBuffer()),lat=new TextDecoder("latin1").decode(u),utf=new TextDecoder().decode(u),dx=x=>x.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'");
    if(f==="pdf")return{n:(lat.match(/\\/Type\\s*\\/Page[^s]/g)||[]).length,t:[...lat.matchAll(/<([0-9A-Fa-f]*)> Tj/g)].map(m=>new TextDecoder("windows-1252").decode(new Uint8Array((m[1].match(/../g)||[]).map(h=>parseInt(h,16))))).join(" ")};
    const tag=f==="docx"?"w:t":"a:t";return{n:f==="pptx"?new Set(utf.match(/ppt\\/slides\\/slide\\d+\\.xml/g)).size:0,t:[...utf.matchAll(new RegExp("<"+tag+"(?: [^>]*)?>([^<]*)</"+tag+">|</(?:w|a):p>","g"))].map(m=>m[1]===undefined?" ":dx(m[1])).join(f==="docx"?"":" ")}}`);
  const mots=t=>t.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim().split(" ").filter(Boolean),compte=L=>{const o=new Map();for(const w of L)o.set(w,(o.get(w)||0)+1);return o};
  /* v83 : le modèle Complet reprend tous les faits dits (60 phrases ici) : une diapositive de plus */
  const MAX={moyen:{pdf:{infographie:1,carte:1,pv:1,complet:1,processus:1,securite:1,presentation:2},pptx:{infographie:1,carte:1,pv:2,complet:2,processus:1,securite:2,presentation:4}},long:{pdf:{infographie:1,carte:1,pv:2,complet:1,processus:1,securite:1,presentation:2},pptx:{infographie:1,carte:1,pv:4,complet:3,processus:1,securite:2,presentation:4}}};
  for(const[n,txt,k]of[["moyen",moyen,4],["long",long,6]]){
    await ev(`(async([t,ia])=>{resetRec();setMode("reunion");await analyse(t);curH.aiinfo=infoClean(ia);const A=AG.of(curH);Object.assign(curH,{resume:A.resume,decisions:A.decisions,points:A.points,risques:A.risques,questions:A.questions,actions:A.actions});for(const k in dcache)delete dcache[k]})(window.__a)`,[txt,info(k)]);
    const trop=[],perdus=[],K=await ev("allTpls().map(x=>x[0])");
    for(const m of K){const md=await ev("docMd(curH,window.__a)",m),image=/^(?:infographie|carte)$/.test(m);
      /* le PV répète la date sous son titre et dans « Informations » : elle n'est écrite qu'une fois */
      const att=compte(mots((m==="pv"?md.replace(/^(# [^\n]*\n+)[^\n#]+\n/,"$1"):md).replace(/^## Infographie$/m," ").replace(/\{\{[^}]*\}\}/g," ").replace(/\|\s*Rubrique\s*\|[^\n]*/," ").replace(/^#+ Informations$/m," ")));
      for(const f of["pdf","docx","pptx"]){const r=await ev("__lire(window.__a[0],window.__a[1])",[f,m]),lim=(MAX[n][f]||{})[m];
        if(lim&&r.n>lim)trop.push(f+" "+m+" : "+r.n+" pages au lieu de "+lim);
        if(!image){const vu=compte(mots(r.t));for(const[w,c]of att)if((vu.get(w)||0)<c)perdus.push(f+" "+m+" : "+w+" "+(vu.get(w)||0)+"/"+c)}}}
    B.t(!trop.length,n+" : nombre de pages au plus bas (PDF, PowerPoint)",trop);B.t(!perdus.length,n+" : aucun mot perdu, "+K.length+" modèles en PDF, Word et PowerPoint",perdus.slice(0,12));
    /* dessins : même texte quelle que soit la disposition */
    const dif=await ev(`(()=>{const C=CanvasRenderingContext2D.prototype,f=C.fillText;let o;C.fillText=function(t){o.push(String(t));return f.apply(this,arguments)};const R=[];try{for(const k in SPECS){let ref=null;for(const q of[null,...SPECS[k]]){o=[];const c=dessine(k,curH,q);const t=o.join(" ").split(/\\s+/).sort().join(" ");if(ref===null)ref=t;else if(t!==ref)R.push(k+" "+q)}}}finally{C.fillText=f}return R})()`);
    B.t(!dif.length,n+" : infographie, carte, processus, même texte dans toutes les dispositions",dif)}
  /* image trop longue pour une page : tranches qui remplissent les pages, sans rien sauter */
  const tr=await ev(`(()=>{const I=curH.aiinfo;I.actions=Array.from({length:70},(_,i)=>({...I.actions[0],summary:"Contrôler la porte numéro "+(i+1)+" du bâtiment principal avant la fermeture du site"}));const h={...curH,actions:I.actions};EXP64=1;try{const T=tranches("infographie",h,527,400,760),d=diag("infographie",h),K=d.cuts64[T.length];return{n:T.length,ok:!K||K[0]===0&&K[K.length-1]===d.h&&K.every((v,i)=>!i||v>K[i-1]),h:T.map(t=>Math.round(t.h||0))}}finally{EXP64=0;DSP={}}})()`);
  B.t(tr.ok&&tr.h.every((v,i)=>v<=(i?760:400)+1),"infographie très longue : tranches continues et à la taille des pages",tr);
  const dt=await ev(`(()=>{const C=CanvasRenderingContext2D.prototype,f=C.fillText,o=[];C.fillText=function(t){o.push(String(t));return f.apply(this,arguments)};try{drawProc({actions:[{summary:"Sans date",date:"2026-12-24",time:"11:00",def:1,type:"tache"},{summary:"Avec date",date:"2027-01-08",time:"09:00",type:"tache"}]})}finally{C.fillText=f}return o.join(" | ")})()`);
  B.t(!/24\/12/.test(dt)&&/08\/01/.test(dt),"processus : pas de date inventée",dt);
  B.t(!erreurs.length,"aucune erreur",erreurs);
  await b.close();s.close();B.fin()})().catch(e=>{console.error(e);process.exit(1)});
