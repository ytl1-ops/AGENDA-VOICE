/* Passerelle Consigne : garde vos clés IA côté serveur (Cloudflare Workers).
   Secrets (jamais dans le code) : GEMINI_KEY, GROQ_KEY, ANTHROPIC_KEY, OPENAI_KEY (au moins une).
   Variable ACCESS_CODES : JSON {"code-secret":{"name":"Awa","daily":40}} ; optionnel : KV nommé QUOTA, ALLOWED_ORIGINS, PROVIDER_ORDER. */
const M={gemini:{deep:"gemini-2.5-flash",quick:"gemini-2.5-flash-lite"},groq:{deep:"openai/gpt-oss-120b",quick:"openai/gpt-oss-20b"},
  anthropic:{deep:"claude-sonnet-5-5",quick:"claude-haiku-5-5"},openai:{deep:"gpt-4.1",quick:"gpt-4o-mini"}};
const KEYS={gemini:"GEMINI_KEY",groq:"GROQ_KEY",anthropic:"ANTHROPIC_KEY",openai:"OPENAI_KEY"};
const SYS="Tu réponds uniquement par un objet JSON valide.";
async function call(p,key,model,prompt){
  if(p==="gemini"){const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:.2,maxOutputTokens:16384,responseMimeType:"application/json"}})});
    if(!r.ok)throw new Error("gemini "+r.status);const j=await r.json();return(j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("")}
  if(p==="anthropic"){const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01"},body:JSON.stringify({model,max_tokens:8192,temperature:.2,system:SYS,messages:[{role:"user",content:prompt},{role:"assistant",content:"{"}]})});
    if(!r.ok)throw new Error("anthropic "+r.status);const j=await r.json();return"{"+(j.content?.[0]?.text||"")}
  const url=p==="groq"?"https://api.groq.com/openai/v1/chat/completions":"https://api.openai.com/v1/chat/completions";
  const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+key},body:JSON.stringify({model,temperature:.2,response_format:{type:"json_object"},messages:[{role:"system",content:SYS},{role:"user",content:prompt}]})});
  if(!r.ok)throw new Error(p+" "+r.status);const j=await r.json();return j.choices?.[0]?.message?.content||""}
export default{async fetch(req,env){
  const allow=(env.ALLOWED_ORIGINS||"https://ytl1-ops.github.io").split(","),o=req.headers.get("origin")||"";
  const H={"access-control-allow-origin":allow.includes(o)?o:allow[0],"access-control-allow-headers":"content-type,x-access-code","access-control-allow-methods":"POST,OPTIONS",vary:"origin"};
  const out=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...H,"content-type":"application/json"}});
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:H});
  /* Une page d'un autre site ne peut pas user le quota d'un code (requête navigateur = en-tête origin). */
  if(o&&!allow.includes(o))return out({error:"origine non autorisée"},403);
  const path=new URL(req.url).pathname;if(req.method!=="POST"||!/^\/v1\/(llm|ping)$/.test(path))return out({error:"introuvable"},404);
  let codes={};try{codes=JSON.parse(env.ACCESS_CODES||"{}")}catch(e){}
  const code=req.headers.get("x-access-code")||"",who=codes[code];if(!who)return out({error:"code d'accès refusé"},401);
  const day=new Date().toISOString().slice(0,10),qk="q:"+code+":"+day;let used=0;
  if(env.QUOTA)used=+(await env.QUOTA.get(qk))||0;
  /* Le test de connexion répond même quota atteint : il dit où en est la personne. */
  if(path==="/v1/ping")return out({ok:true,name:who.name||"",used,daily:who.daily||null});
  if(env.QUOTA&&who.daily&&used>=who.daily)return out({error:"quota du jour atteint",used,daily:who.daily},429);
  let b;try{b=await req.json()}catch(e){return out({error:"requête illisible"},400)}
  const prompt=String(b.prompt||"").slice(0,400000);if(!prompt)return out({error:"vide"},400);
  const tier=b.tier==="quick"?"quick":"deep",order=(env.PROVIDER_ORDER||"gemini,groq,anthropic,openai").split(",").filter(p=>env[KEYS[p]]);
  if(!order.length)return out({error:"aucune clé configurée côté serveur"},500);
  const errs=[];
  for(const p of order){try{const text=await call(p,env[KEYS[p]],M[p][tier],prompt);
      if(env.QUOTA)await env.QUOTA.put(qk,String(used+1),{expirationTtl:172800});
      return out({text,provider:p,model:M[p][tier]})}catch(e){errs.push(String(e.message||e))}}
  return out({error:"IA indisponible",detail:errs},502)}};
