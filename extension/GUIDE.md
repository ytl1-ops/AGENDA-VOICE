# Passerelle Claude : guide d'installation

Passerelle aide Claude à prendre en main une page web (Consigne, Google Agenda, un formulaire…) :

1. **Lire** : les boutons et champs de la page reçoivent un numéro. Un toucher copie une fiche de la page pour Claude.
2. Vous collez la fiche dans l'appli Claude avec votre demande. Claude répond par un petit **plan** (ex. `remplir 1 = Réunion sûreté`, `cliquer 6`).
3. **Agir** : vous collez le plan dans Passerelle et vous le lancez **pas à pas**. Chaque élément est encadré avant l'action. Supprimer, envoyer, payer… attendent toujours votre accord.

Onglet **Raccourcis** : ajout rapide d'un RDV dans Google Agenda (heure d'Abidjan), copie d'un texte sélectionné, ouverture de Consigne.

Rien n'est envoyé sur Internet : tout reste dans le navigateur.

> À savoir : Chrome sur Android n'accepte aucune extension (Google ne le permet pas). Sur le téléphone, Passerelle s'installe donc comme un **favori** qui lance le même outil. Claude ne peut pas non plus piloter seul le navigateur du téléphone : c'est vous qui faites le lien en copiant et collant.

## Sur le téléphone, avec Chrome (recommandé)

1. Ouvrez `installer.html` (dans ce dossier) dans Chrome et touchez **Copier le code**.
   Si vous ne pouvez pas ouvrir ce fichier, ouvrez `favori-passerelle.txt` et copiez tout son contenu.
2. Touchez **⋮** puis l'étoile **☆** pour ajouter la page aux favoris, puis **Modifier**.
3. Nom : `passerelle`. Adresse : effacez tout, appui long, **Coller**. Enregistrez (✓).
4. Sur n'importe quelle page : touchez la barre d'adresse, tapez `passerelle`, puis touchez la ligne **★ passerelle**.

Pour fermer le panneau : ✕. Pour le réduire : ▾. Pour cacher les numéros : #.

## Sur ordinateur, avec Chrome (extension)

1. Téléchargez `passerelle.zip` et décompressez-le.
2. Ouvrez `chrome://extensions`, activez **Mode développeur** (en haut à droite).
3. **Charger l'extension non empaquetée** et choisissez le dossier décompressé.
4. Épinglez l'icône ◆ (pièce de puzzle, punaise). Un clic sur l'icône, ou **Alt+Maj+P**, ouvre Passerelle.

## Sur le téléphone, avec Firefox (option)

Firefox pour Android accepte les extensions, mais uniquement si Mozilla les a signées. La signature est gratuite et ne publie rien sur le catalogue (mode « non listé »), mais elle demande un compte Mozilla à votre nom. Demandez-la si vous préférez une vraie extension sur le téléphone.

## Exemple de demande à Claude

« Crée un rendez-vous demain à 10 h, titre Point escortes, agenda Principal. »
Claude répond :

```plan
remplir "Ajouter un titre" = Point escortes
cliquer 12
lire
```

La dernière ligne `lire` remet la page à jour : recopiez la nouvelle fiche vers Claude s'il reste des étapes.

## Pour les techniciens

- Code unique : `passerelle/passerelle.js` (extension MV3 Chrome/Firefox, permissions `activeTab` et `scripting` seulement).
- `./construire.sh` refait `favori-passerelle.txt`, `installer.html` et `passerelle.zip` (outil `terser` requis).
- Méthode Replica en salle blanche : `replica/` (aucun code ni élément de Claude in Chrome repris).
