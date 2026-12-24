/* Lance tous les contrôles : NODE_PATH=$(npm root -g) node tests/tout.js. Les services IA et Google sont simulés. */
const{spawnSync}=require("child_process"),path=require("path");let ko=0;
for(const f of["dates","synthese","transcription","enregistrement","ia","sources","exports","usage","coupures","pages","rendus","noms","activites","suivi","audit","liens","fidelite"]){const r=spawnSync(process.execPath,[path.join(__dirname,f+".js")],{encoding:"utf8",timeout:300000}),L=(r.stdout||"").split("\n");
  console.log(L.filter(x=>/^ {2}ECHEC|^ECHEC| : \d+\/\d+$/.test(x)).join("\n")||f+" : arrêté "+(r.stderr||"").slice(0,300));if(r.status)ko++}
console.log(ko?ko+" série(s) en échec":"Tout est bon.");process.exit(ko?1:0);
