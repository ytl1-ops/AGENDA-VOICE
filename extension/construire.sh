#!/bin/sh
# Reconstruit le favori-script (Chrome Android) et le zip de l'extension à partir de passerelle/passerelle.js
set -e
cd "$(dirname "$0")"
terser passerelle/passerelle.js -c -m --comments false -o /tmp/passerelle.min.js
node -e '
const fs=require("fs");
const code=fs.readFileSync("/tmp/passerelle.min.js","utf8").trim();
const lien="javascript:"+encodeURIComponent(code).replace(/%20/g," ").replace(/%2C/g,",").replace(/%3A/g,":").replace(/%2F/g,"/").replace(/%3D/g,"=").replace(/%3B/g,";");
fs.writeFileSync("favori-passerelle.txt",lien+"\n");
let page=fs.readFileSync("installer-modele.html","utf8");
page=page.replace("__LIEN__",JSON.stringify(lien).replace(/</g,"\\u003c"));
fs.writeFileSync("installer.html",page);
console.log("favori :",lien.length,"caractères");
'
rm -f passerelle.zip && (cd passerelle && zip -qr ../passerelle.zip .)
echo "zip : passerelle.zip"
