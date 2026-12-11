// Ouvre (ou ferme) le panneau Passerelle dans l'onglet actif, à la demande uniquement.
const api = globalThis.browser || globalThis.chrome;
api.action.onClicked.addListener((onglet) => {
  if (!onglet || onglet.id == null) return;
  api.scripting.executeScript({ target: { tabId: onglet.id }, files: ['passerelle.js'] })
    .catch((e) => console.warn('Passerelle : page non autorisée', e));
});
