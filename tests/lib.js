/* Outils communs des tests : petit serveur, navigateur, services IA simulés. Lancer : NODE_PATH=$(npm root -g) node tests/tout.js */
const http=require("http"),fs=require("fs"),path=require("path"),{chromium}=require("playwright");
const ROOT=path.join(__dirname,"..");
const MT={html:"text/html",js:"text/javascript",mjs:"text/javascript",json:"application/json",png:"image/png",webmanifest:"application/manifest+json"};
exports.serve=()=>new Promise(ok=>{const s=http.createServer((q,a)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split("?")[0]));if(p.endsWith("/"))p+="index.html";
  fs.readFile(p,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{"content-type":MT[p.split(".").pop()]||"application/octet-stream"});
    /* accès aux fonctions internes, dans les tests seulement */
    if(p.endsWith("index.html")){d=d.toString();const i=d.lastIndexOf("}\n</script>");if(i<0)throw new Error("fin du script introuvable");d=d.slice(0,i)+"window.__ev=c=>eval(c);\n"+d.slice(i)}
    a.end(d)})});s.listen(0,()=>ok(s))});
const CORS={"access-control-allow-origin":"*"};
/* ia(url, corps, requête) renvoie {status, json} ou null (réseau coupé) ; appels : liste de tout ce qui sort */
exports.page=async(b,s,{ia,store={},ctx={},init}={})=>{
  const c=await b.newContext({timezoneId:"Africa/Abidjan",locale:"fr-FR",viewport:{width:384,height:830},permissions:["microphone"],serviceWorkers:"block",bypassCSP:true,acceptDownloads:true,...ctx});
  const appels=[],erreurs=[];
  await c.route(u=>!/^(localhost|127\.0\.0\.1)$/.test(u.hostname),async r=>{const q=r.request();if(q.method()==="OPTIONS")return r.fulfill({status:204,headers:{...CORS,"access-control-allow-headers":"*","access-control-allow-methods":"*"}});
    let body=q.postData();try{body=JSON.parse(body)}catch(e){}
    if(!/fonts\.|accounts\.google|i\.ytimg/.test(q.url()))appels.push({u:q.url(),m:q.method(),body});
    const x=ia&&!/accounts\.google|fonts\.|i\.ytimg/.test(q.url())?await ia(q.url(),body,q):null;if(!x)return r.abort("internetdisconnected");
    return r.fulfill({status:x.status||200,headers:{...CORS,...(x.headers||{})},contentType:x.type||"application/json",body:x.body!=null?x.body:JSON.stringify(x.json||{})})});
  const p=await c.newPage();p.on("pageerror",e=>erreurs.push(e.message));p.on("console",m=>{if(m.type()==="error"&&!/ERR_INTERNET|Failed to load resource|fonts/.test(m.text()))erreurs.push("console: "+m.text())});
  await p.addInitScript(o=>{if(!sessionStorage.getItem("_i")){for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.setItem("_i","1")}},store);
  if(init)await p.addInitScript(init);
  await p.goto("http://localhost:"+s.address().port+"/index.html#debug");await p.waitForFunction(()=>window.__dbg&&__dbg.v62);
  await p.evaluate(()=>document.querySelectorAll(".cx").forEach(x=>x.hidden=true));
  /* ev("expression") est évaluée dans la page, à l'intérieur du script de l'appli */
  const ev=(code,arg)=>p.evaluate(([c,a])=>{window.__a=a;return window.__ev(c)},[code,arg]);
  return{p,c,ev,appels,erreurs}};
exports.lancer=o=>chromium.launch({args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required"],...o});
exports.bilan=nom=>{const L=[];return{t:(ok,quoi,detail)=>{L.push(!!ok);console.log((ok?"  ok     ":"  ECHEC  ")+quoi+(ok||detail===undefined?"":" : "+String(typeof detail==="string"?detail:JSON.stringify(detail)).slice(0,400)))},fin:()=>{const k=L.filter(x=>!x).length;console.log(nom+" : "+(L.length-k)+"/"+L.length);if(k)process.exitCode=1}}};
