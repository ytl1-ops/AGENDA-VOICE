// Essai local de la passerelle, sans clé ni compte : node gateway/essai-local.mjs "$PWD/gateway/worker.js"
// Les IA sont simulées ; on vérifie codes, quotas, origine, repli Gemini -> Groq.
const W=(await import(process.argv[2])).default;
const kv=new Map();const QUOTA={get:async k=>kv.get(k)??null,put:async(k,v)=>kv.set(k,v)};
let upstream=[];const realFetch=globalThis.fetch;
globalThis.fetch=async(url,opt)=>{upstream.push(String(url).split('/')[2]);const mode=globalThis.MODE;
  if(String(url).includes('generativelanguage')){ if(mode==='geminiDown')return new Response('x',{status:503});
    return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'{"ok":"gemini"}'}]}}]}))}
  if(String(url).includes('groq'))return new Response(JSON.stringify({choices:[{message:{content:'{"ok":"groq"}'}}]}));
  return new Response('x',{status:500})};
const env={GEMINI_KEY:'g',GROQ_KEY:'q',ACCESS_CODES:JSON.stringify({"abc-123":{name:"Awa",daily:2}}),QUOTA};
const O='https://ytl1-ops.github.io';
const R=(p,code,body,origin=O,m='POST')=>W.fetch(new Request('https://x.workers.dev'+p,{method:m,headers:{origin,'content-type':'application/json',...(code?{'x-access-code':code}:{})},body:m==='POST'&&body?JSON.stringify(body):undefined}),env);
const t=async(n,r)=>{const res=await r;const j=res.status===204?'':await res.text();console.log(n,res.status,res.headers.get('access-control-allow-origin'),j.slice(0,110))};
await t('preflight',R('/v1/llm',null,null,O,'OPTIONS'));
await t('sans code',R('/v1/ping'));
await t('mauvais code',R('/v1/ping','zzz'));
await t('ping ok',R('/v1/ping','abc-123'));
await t('llm gemini',R('/v1/llm','abc-123',{prompt:'Résume',tier:'deep'}));
globalThis.MODE='geminiDown';
await t('llm repli groq',R('/v1/llm','abc-123',{prompt:'Résume',tier:'quick'}));
await t('quota atteint',R('/v1/llm','abc-123',{prompt:'Résume'}));
await t('prompt vide',W.fetch(new Request('https://x.workers.dev/v1/llm',{method:'POST',headers:{'x-access-code':'abc-123'},body:'{}'}),{...env,QUOTA:undefined}));
await t('origine inconnue',R('/v1/ping','abc-123',null,'https://evil.example'));
await t('chemin inconnu',R('/v1/x','abc-123',{}));
console.log('appels amont:',upstream.join(' '));
