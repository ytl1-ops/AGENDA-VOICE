/* Passerelle : aide Claude à prendre en main une page web, sur téléphone comme sur ordinateur.
   Un seul fichier, utilisé par l'extension (Chrome, Firefox) et par le favori-script (Chrome Android).
   Pas d'innerHTML (pages Google protégées par Trusted Types) : tout est construit avec createElement. */
(function () {
  'use strict';
  if (window.__passerelle) { window.__passerelle.basculer(); return; }

  var VERSION = '1.0';
  var CONSIGNE_URL = 'https://ytl1-ops.github.io/agenda-voice/';
  var SENSIBLE = /supprim|effac|corbeille|pay|achet|command|envoy|publi|transf|virement|vider|résili|resili|delete|remove|send|pay|buy|submit|order/i;
  var SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=switch],[role=radio],[role=tab],[role=menuitem],[role=option],[role=combobox],[role=textbox],[contenteditable=""],[contenteditable="true"]';

  var elements = [];      // n° - 1 -> élément de la page
  var plan = [];
  var marquesVisibles = true;

  /* ---------- petits outils ---------- */
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) for (var k in props) {
      if (k === 'text') el.textContent = props[k];
      else if (k === 'on') for (var ev in props.on) el.addEventListener(ev, props.on[ev]);
      else if (k === 'class') el.className = props[k];
      else el.setAttribute(k, props[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  function vider(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function sansAccents(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function court(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- lecture de la page ---------- */
  function visible(el) {
    if (hote.contains(el)) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
  }
  function libelle(el) {
    var t = el.getAttribute('aria-label');
    if (!t && el.getAttribute('aria-labelledby')) {
      t = el.getAttribute('aria-labelledby').split(/\s+/).map(function (id) {
        var x = document.getElementById(id); return x ? x.textContent : '';
      }).join(' ');
    }
    if (!t && el.id) { var l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l) t = l.textContent; }
    if (!t && el.closest('label')) t = el.closest('label').textContent;
    if (!t) t = el.getAttribute('placeholder') || el.getAttribute('title') || el.getAttribute('alt');
    if (!t && /^(button|submit|reset)$/.test(el.type) && el.value) t = el.value;
    if (!t && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA' && el.tagName !== 'SELECT') t = el.innerText;
    if (!t) { var img = el.querySelector && el.querySelector('img[alt]'); if (img) t = img.alt; }
    if (!t) t = el.getAttribute('name') || '';
    return court(t, 70);
  }
  function genre(el) {
    var role = el.getAttribute('role'), tag = el.tagName, type = (el.type || '').toLowerCase();
    if (tag === 'SELECT' || role === 'combobox') return 'liste';
    if (tag === 'TEXTAREA') return 'zone de texte';
    if (tag === 'INPUT') {
      if (type === 'checkbox' || type === 'radio') return 'case';
      if (/^(button|submit|reset|image)$/.test(type)) return 'bouton';
      return 'champ' + (type && type !== 'text' ? ' ' + type : '');
    }
    if (role === 'checkbox' || role === 'switch' || role === 'radio') return 'case';
    if (role === 'tab') return 'onglet';
    if (role === 'menuitem' || role === 'option') return 'option';
    if (role === 'textbox' || el.isContentEditable) return 'zone de texte';
    if (tag === 'A' || role === 'link') return 'lien';
    return 'bouton';
  }
  function valeur(el) {
    if (el.tagName === 'SELECT') return el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '';
    if (el.type === 'checkbox' || el.type === 'radio') return el.checked ? 'cochée' : 'non cochée';
    var ac = el.getAttribute('aria-checked'); if (ac) return ac === 'true' ? 'cochée' : 'non cochée';
    if ('value' in el && el.tagName !== 'BUTTON' && el.tagName !== 'LI') return el.value;
    if (el.isContentEditable) return court(el.innerText, 80);
    return null;
  }
  function collecter() {
    var vus = new Set(), liste = [];
    document.querySelectorAll(SEL).forEach(function (el) {
      if (liste.length >= 200 || vus.has(el) || !visible(el) || el.disabled) return;
      // éviter les doublons imbriqués (bouton dans un lien, etc.)
      var p = el.parentElement;
      while (p) { if (vus.has(p) && genre(p) === genre(el)) return; p = p.parentElement; }
      vus.add(el); liste.push(el);
    });
    elements = liste;
    return liste;
  }
  function fichePage() {
    collecter();
    var l = [];
    l.push('PAGE : ' + court(document.title, 120));
    l.push('ADRESSE : ' + location.href.split('#')[0].slice(0, 200));
    var titres = Array.prototype.slice.call(document.querySelectorAll('h1,h2,h3,[role=heading]'))
      .filter(visible).slice(0, 10).map(function (t) { return court(t.textContent, 60); }).filter(Boolean);
    if (titres.length) l.push('TITRES : ' + titres.join(' | '));
    l.push('', 'ÉLÉMENTS (n° type « libellé » = valeur) :');
    elements.forEach(function (el, i) {
      var v = valeur(el), lib = libelle(el);
      l.push('[' + (i + 1) + '] ' + genre(el) + ' « ' + (lib || '?') + ' »' + (v != null && v !== '' ? ' = ' + court(v, 60) : ''));
    });
    var principal = document.querySelector('main,[role=main]') || document.body;
    l.push('', 'TEXTE VISIBLE (extrait) :', court(principal.innerText, 1500));
    return l.join('\n');
  }
  var CONSIGNE_CLAUDE = [
    'Tu m\'aides à utiliser cette page sur mon téléphone avec l\'outil Passerelle.',
    'Réponds avec un plan entre ```plan et ```, une action par ligne, parmi :',
    'remplir N = texte | cliquer N | cocher N | décocher N | choisir N = option | touche N = Entrée',
    'attendre 2 | défiler bas | défiler haut | lire | aller https://adresse',
    'N est le numéro entre crochets ci-dessous (ou un libellé entre guillemets, ex. remplir "Titre" = Réunion).',
    'Après un clic qui change l\'écran, termine par « lire » : je te renverrai la nouvelle fiche.',
    'Ma demande : '
  ].join('\n');

  /* ---------- pastilles numérotées ---------- */
  function poserMarques() {
    vider(calqueMarques);
    if (!marquesVisibles) return;
    var sx = window.scrollX, sy = window.scrollY;
    elements.forEach(function (el, i) {
      if (!el.isConnected) return;
      var r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 400) return;
      var m = h('span', { class: 'marque', text: String(i + 1) });
      m.style.left = Math.max(0, r.left + sx - 4) + 'px';
      m.style.top = Math.max(0, r.top + sy - 6) + 'px';
      calqueMarques.appendChild(m);
    });
  }
  var minuterieMarques;
  function reposer() { clearTimeout(minuterieMarques); minuterieMarques = setTimeout(poserMarques, 120); }

  function surligner(el, etat) {
    var r = el.getBoundingClientRect();
    cadre.style.display = 'block';
    cadre.style.left = (r.left + scrollX - 3) + 'px';
    cadre.style.top = (r.top + scrollY - 3) + 'px';
    cadre.style.width = (r.width + 6) + 'px';
    cadre.style.height = (r.height + 6) + 'px';
    cadre.className = 'cadre ' + (etat || '');
  }

  /* ---------- plan : lecture ---------- */
  var VERBES = {
    remplir: 'remplir', ecrire: 'remplir', saisir: 'remplir', taper: 'remplir', fill: 'remplir', type: 'remplir',
    cliquer: 'cliquer', toucher: 'cliquer', appuyer: 'cliquer', ouvrir: 'cliquer', click: 'cliquer', tap: 'cliquer',
    cocher: 'cocher', check: 'cocher', decocher: 'decocher', uncheck: 'decocher',
    choisir: 'choisir', selectionner: 'choisir', select: 'choisir',
    touche: 'touche', key: 'touche', attendre: 'attendre', wait: 'attendre',
    defiler: 'defiler', scroll: 'defiler', lire: 'lire', read: 'lire', aller: 'aller', go: 'aller'
  };
  function lirePlan(texte) {
    var m = texte.match(/```(?:plan)?\s*\n([\s\S]*?)```/i);
    var lignes = (m ? m[1] : texte).split('\n');
    var etapes = [], erreurs = [];
    lignes.forEach(function (brut) {
      var ligne = brut.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
      if (!ligne || ligne[0] === '#' || /^\/\//.test(ligne)) return;
      var mm = ligne.match(/^(\S+)\s*(.*)$/);
      var verbe = VERBES[sansAccents(mm[1]).replace(/[^a-z]/g, '')];
      if (!verbe) { erreurs.push(ligne); return; }
      var reste = mm[2].trim(), cible = null, val = null;
      if (verbe === 'aller') { val = reste; }
      else if (verbe === 'attendre') { val = parseFloat(reste) || 1; }
      else if (verbe === 'defiler') { val = /haut|up/i.test(reste) ? 'haut' : 'bas'; }
      else if (verbe !== 'lire') {
        var c = reste.match(/^(?:n°\s*|#|\[)?(\d+)\]?\s*(.*)$/) || reste.match(/^["«“']\s*(.+?)\s*["»”']\s*(.*)$/) || reste.match(/^([^=:]+?)\s*([=:].*)?$/);
        if (!c) { erreurs.push(ligne); return; }
        cible = /^\d+$/.test(c[1]) ? parseInt(c[1], 10) : c[1];
        var apres = (c[2] || '').replace(/^[=:→>]+\s*/, '');
        if (apres) val = apres.replace(/^["«“]\s*|\s*["»”]$/g, '');
      }
      etapes.push({ verbe: verbe, cible: cible, val: val, texte: ligne, etat: 'attente' });
    });
    return { etapes: etapes, erreurs: erreurs };
  }
  function trouver(cible) {
    if (typeof cible === 'number') {
      var el = elements[cible - 1];
      if (el && el.isConnected) return el;
      return null;
    }
    var c = sansAccents(cible), meilleur = null;
    collecter().some(function (el) {
      var l = sansAccents(libelle(el));
      if (l === c) { meilleur = el; return true; }
      if (!meilleur && l.indexOf(c) >= 0) meilleur = el;
      return false;
    });
    return meilleur;
  }

  /* ---------- plan : exécution ---------- */
  function poserValeur(el, v) {
    el.focus();
    if (el.isContentEditable) {
      document.execCommand('selectAll', false, null);
      if (!document.execCommand('insertText', false, v)) el.textContent = v;
    } else {
      var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      var d = Object.getOwnPropertyDescriptor(proto, 'value');
      if (d && d.set) d.set.call(el, v); else el.value = v;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function toucher(el) {
    var r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    try { el.dispatchEvent(new PointerEvent('pointerdown', o)); } catch (e) {}
    el.dispatchEvent(new MouseEvent('mousedown', o));
    try { el.dispatchEvent(new PointerEvent('pointerup', o)); } catch (e) {}
    el.dispatchEvent(new MouseEvent('mouseup', o));
    el.click();
  }
  function estCoche(el) {
    if ('checked' in el && (el.type === 'checkbox' || el.type === 'radio')) return el.checked;
    return el.getAttribute('aria-checked') === 'true';
  }
  var TOUCHES = { entree: 'Enter', enter: 'Enter', echap: 'Escape', echappement: 'Escape', escape: 'Escape', tab: 'Tab', tabulation: 'Tab', espace: ' ', bas: 'ArrowDown', haut: 'ArrowUp' };

  async function executer(et) {
    if (et.verbe === 'attendre') { await pause(Math.min(et.val, 15) * 1000); return 'attendu ' + et.val + ' s'; }
    if (et.verbe === 'defiler') { window.scrollBy({ top: (et.val === 'haut' ? -0.8 : 0.8) * innerHeight, behavior: 'smooth' }); await pause(400); return 'défilé'; }
    if (et.verbe === 'lire') { afficherFiche(); return 'page relue : recopiez la fiche vers Claude'; }
    if (et.verbe === 'aller') {
      if (!/^https?:\/\//i.test(et.val || '')) throw new Error('adresse invalide');
      setTimeout(function () { location.href = et.val; }, 300);
      return 'ouverture… (rouvrez Passerelle sur la nouvelle page)';
    }
    var el = trouver(et.cible);
    if (!el) throw new Error('élément ' + et.cible + ' introuvable : relisez la page');
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    await pause(150);
    surligner(el, 'actif');
    await pause(350);
    switch (et.verbe) {
      case 'remplir':
        if (et.val == null) throw new Error('valeur manquante après =');
        if (el.tagName === 'SELECT') return choisirDans(el, et.val);
        poserValeur(el, et.val); return 'rempli';
      case 'cliquer': toucher(el); return 'touché';
      case 'cocher': if (!estCoche(el)) toucher(el); return 'coché';
      case 'decocher': if (estCoche(el)) toucher(el); return 'décoché';
      case 'choisir':
        if (el.tagName === 'SELECT') return choisirDans(el, et.val);
        toucher(el); await pause(500);
        var cible = sansAccents(et.val), opt = null;
        document.querySelectorAll('[role=option],[role=menuitem],[role=menuitemradio],li').forEach(function (o) {
          if (!opt && visible(o) && sansAccents(o.textContent).indexOf(cible) >= 0) opt = o;
        });
        if (!opt) throw new Error('option « ' + et.val + ' » introuvable');
        toucher(opt); return 'choisi';
      case 'touche':
        var k = TOUCHES[sansAccents(et.val || 'entree').replace(/[^a-z ]/g, '')] || et.val;
        el.focus();
        ['keydown', 'keypress', 'keyup'].forEach(function (t) { el.dispatchEvent(new KeyboardEvent(t, { key: k, code: k === 'Enter' ? 'Enter' : k, keyCode: k === 'Enter' ? 13 : 0, which: k === 'Enter' ? 13 : 0, bubbles: true, cancelable: true })); });
        return 'touche ' + k;
    }
  }
  function choisirDans(sel, v) {
    var c = sansAccents(v), opt = null;
    Array.prototype.forEach.call(sel.options, function (o) { if (!opt && (sansAccents(o.text) === c || sansAccents(o.value) === c)) opt = o; });
    if (!opt) Array.prototype.forEach.call(sel.options, function (o) { if (!opt && sansAccents(o.text).indexOf(c) >= 0) opt = o; });
    if (!opt) throw new Error('option « ' + v + ' » introuvable');
    sel.value = opt.value;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return 'choisi « ' + opt.text.trim() + ' »';
  }
  function estSensible(et) {
    if (!/cliquer|cocher|touche|choisir/.test(et.verbe)) return false;
    var el = trouver(et.cible);
    return el ? SENSIBLE.test(libelle(el)) : false;
  }

  /* ---------- interface ---------- */
  var hote = h('div', { id: 'passerelle-claude' });
  hote.style.cssText = 'position:absolute;top:0;left:0;width:0;height:0;z-index:2147483647;';
  var ombre = hote.attachShadow({ mode: 'open' });
  var CSS_TXT = [
    ':host{all:initial}',
    '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
    '.marque{position:absolute;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#b8860b;color:#fff;font:700 11px/18px system-ui,sans-serif;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.4);pointer-events:none}',
    '.cadre{position:absolute;display:none;border:3px solid #d4af37;border-radius:8px;pointer-events:none;transition:all .2s}',
    '.cadre.ok{border-color:#2e9d5b}.cadre.erreur{border-color:#d33}',
    '.feuille{position:fixed;left:0;right:0;bottom:0;max-height:62vh;display:flex;flex-direction:column;background:#111114;color:#f3efe6;border-top:2px solid #d4af37;border-radius:16px 16px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.45);font-size:15px}',
    '@media(min-width:700px){.feuille{left:auto;right:16px;bottom:16px;width:400px;border:2px solid #d4af37;border-radius:16px}}',
    '.feuille.reduite .corps,.feuille.reduite .onglets{display:none}',
    '.tete{display:flex;align-items:center;gap:8px;padding:10px 12px}',
    '.tete b{flex:1;font-size:16px;color:#f0d27a;letter-spacing:.3px}',
    '.ico{width:40px;height:40px;border-radius:10px;border:1px solid #333;background:#1c1c21;color:#f3efe6;font-size:18px}',
    '.onglets{display:flex;gap:6px;padding:0 12px 8px}',
    '.onglets button{flex:1;height:40px;border-radius:10px;border:1px solid #333;background:#1c1c21;color:#cfc8b8;font-size:14px;font-weight:600}',
    '.onglets button.sel{background:#d4af37;color:#111;border-color:#d4af37}',
    '.corps{overflow:auto;padding:0 12px 14px}',
    'textarea,input,select{width:100%;border-radius:10px;border:1px solid #3a3a42;background:#0b0b0d;color:#f3efe6;font-size:15px;padding:10px}',
    'textarea{min-height:120px;resize:vertical;font-family:ui-monospace,Menlo,monospace;font-size:13px}',
    '.rang{display:flex;gap:8px;margin-top:8px}.rang>*{flex:1}',
    '.btn{min-height:44px;border-radius:12px;border:1px solid #d4af37;background:transparent;color:#f0d27a;font-size:15px;font-weight:600;padding:8px 10px}',
    '.btn.plein{background:#d4af37;color:#111}',
    '.btn.rouge{border-color:#e05555;background:#e05555;color:#fff}',
    '.aide{color:#a9a294;font-size:13px;margin:8px 0;line-height:1.4}',
    '.etape{display:flex;gap:8px;align-items:flex-start;padding:8px;border:1px solid #2a2a30;border-radius:10px;margin-top:6px;font-size:14px}',
    '.etape .pt{width:22px;flex:none;text-align:center}',
    '.etape.encours{border-color:#d4af37}.etape.faite{opacity:.7}.etape.erreur{border-color:#d33}.etape.sensible{border-color:#e05555;background:#2a1313}',
    '.etape small{display:block;color:#a9a294}',
    'label.l{display:block;font-size:13px;color:#a9a294;margin:8px 0 4px}',
    '.etat{margin-top:8px;font-size:13px;color:#f0d27a;min-height:18px}'
  ].join('\n');
  try { var feuilleCss = new CSSStyleSheet(); feuilleCss.replaceSync(CSS_TXT); ombre.adoptedStyleSheets = [feuilleCss]; }
  catch (e) { ombre.appendChild(h('style', { text: CSS_TXT })); }

  var calqueMarques = h('div');
  var cadre = h('div', { class: 'cadre' });
  var etat = h('div', { class: 'etat' });
  var corps = h('div', { class: 'corps' });
  var ongletActif = 'lire';
  var boutonsOnglets = {};
  var feuille = h('div', { class: 'feuille', role: 'dialog', 'aria-label': 'Passerelle Claude' },
    h('div', { class: 'tete' },
      h('b', { text: '◆ Passerelle Claude' }),
      h('button', { class: 'ico', title: 'Afficher ou cacher les numéros', 'aria-label': 'Numéros', text: '#', on: { click: function () { marquesVisibles = !marquesVisibles; poserMarques(); } } }),
      h('button', { class: 'ico', title: 'Réduire', 'aria-label': 'Réduire', text: '▾', on: { click: function (e) { feuille.classList.toggle('reduite'); e.target.textContent = feuille.classList.contains('reduite') ? '▴' : '▾'; } } }),
      h('button', { class: 'ico', title: 'Fermer', 'aria-label': 'Fermer', text: '✕', on: { click: function () { basculer(false); } } })
    ),
    (function () {
      var o = h('div', { class: 'onglets' });
      [['lire', '1 · Lire'], ['agir', '2 · Agir'], ['raccourcis', 'Raccourcis']].forEach(function (p) {
        var b = h('button', { text: p[1], on: { click: function () { montrer(p[0]); } } });
        boutonsOnglets[p[0]] = b; o.appendChild(b);
      });
      return o;
    })(),
    corps
  );
  ombre.appendChild(calqueMarques); ombre.appendChild(cadre); ombre.appendChild(feuille);

  function montrer(nom) {
    ongletActif = nom;
    for (var k in boutonsOnglets) boutonsOnglets[k].classList.toggle('sel', k === nom);
    vider(corps);
    if (nom === 'lire') vueLire(); else if (nom === 'agir') vueAgir(); else vueRaccourcis();
    corps.appendChild(etat);
  }
  function dire(t) { etat.textContent = t; }

  async function copier(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch (e) {
      var z = h('textarea'); z.value = t; ombre.appendChild(z); z.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      ombre.removeChild(z); return ok;
    }
  }

  var champFiche;
  function afficherFiche() {
    var f = fichePage();
    poserMarques();
    if (ongletActif !== 'lire') montrer('lire');
    champFiche.value = f;
    dire(elements.length + ' éléments numérotés sur la page.');
  }
  function vueLire() {
    var demande = h('input', { placeholder: 'Votre demande à Claude (ex. : crée le RDV de demain 10 h)' });
    champFiche = h('textarea', { readonly: 'readonly' });
    corps.appendChild(h('p', { class: 'aide', text: 'Les éléments de la page sont numérotés. Copiez la fiche, collez-la dans l\'appli Claude avec votre demande, puis revenez à l\'onglet « Agir ».' }));
    corps.appendChild(demande);
    corps.appendChild(h('div', { class: 'rang' },
      h('button', { class: 'btn plein', text: 'Copier pour Claude', on: { click: async function () {
        var t = CONSIGNE_CLAUDE + (demande.value || '(à préciser)') + '\n\n' + fichePage();
        poserMarques(); champFiche.value = t;
        dire((await copier(t)) ? 'Copié. Ouvrez Claude et collez.' : 'Copie refusée : sélectionnez le texte ci-dessous.');
      } } }),
      navigator.share ? h('button', { class: 'btn', text: 'Partager…', on: { click: function () {
        var t = CONSIGNE_CLAUDE + (demande.value || '(à préciser)') + '\n\n' + fichePage();
        poserMarques();
        navigator.share({ title: 'Page pour Claude', text: t }).catch(function () {});
      } } }) : null
    ));
    corps.appendChild(h('div', { class: 'rang' }, h('button', { class: 'btn', text: 'Relire la page', on: { click: afficherFiche } })));
    corps.appendChild(champFiche);
    afficherFiche();
  }

  var zonePlan, listeEtapes, enCours = false, arret = false;
  function vueAgir() {
    zonePlan = h('textarea', { placeholder: 'Collez ici la réponse de Claude (le bloc « plan »).\nExemple :\nremplir 3 = Réunion sûreté\ncliquer 7\nlire' });
    if (plan.length) zonePlan.value = plan.map(function (e) { return e.texte; }).join('\n');
    listeEtapes = h('div');
    corps.appendChild(h('p', { class: 'aide', text: 'Les actions sensibles (supprimer, envoyer, payer…) s\'arrêtent toujours pour votre accord.' }));
    corps.appendChild(zonePlan);
    corps.appendChild(h('div', { class: 'rang' },
      h('button', { class: 'btn', text: 'Coller', on: { click: async function () {
        try { zonePlan.value = await navigator.clipboard.readText(); preparer(); }
        catch (e) { dire('Collage refusé : appuyez longuement dans la zone puis « Coller ».'); }
      } } }),
      h('button', { class: 'btn', text: 'Vérifier', on: { click: preparer } })
    ));
    corps.appendChild(h('div', { class: 'rang' },
      h('button', { class: 'btn plein', text: 'Pas à pas ▶', on: { click: function () { lancer(false); } } }),
      h('button', { class: 'btn', text: 'Tout lancer', on: { click: function () { lancer(true); } } })
    ));
    corps.appendChild(listeEtapes);
    if (plan.length) dessinerEtapes();
  }
  function preparer() {
    var r = lirePlan(zonePlan.value);
    plan = r.etapes;
    if (!elements.length) collecter();
    plan.forEach(function (e) { e.sensible = estSensible(e); });
    dessinerEtapes();
    dire(plan.length + ' étape(s) reconnue(s)' + (r.erreurs.length ? ', ' + r.erreurs.length + ' ligne(s) ignorée(s) : « ' + court(r.erreurs[0], 40) + ' »' : '.'));
    return plan.length > 0;
  }
  var SYMBOLE = { attente: '○', encours: '✱', faite: '✓', erreur: '✗' };
  function dessinerEtapes() {
    vider(listeEtapes);
    plan.forEach(function (e, i) {
      var lib = '';
      if (typeof e.cible === 'number' && elements[e.cible - 1]) lib = genre(elements[e.cible - 1]) + ' « ' + libelle(elements[e.cible - 1]) + ' »';
      listeEtapes.appendChild(h('div', { class: 'etape ' + e.etat + (e.sensible && e.etat === 'attente' ? ' sensible' : '') },
        h('span', { class: 'pt', text: SYMBOLE[e.etat] || '○' }),
        h('div', null, (i + 1) + '. ' + e.texte + (e.sensible ? '  ⚠' : ''),
          (lib || e.msg) ? h('small', { text: e.msg || lib }) : null)
      ));
    });
  }
  function attendreAccord(texte, sensible) {
    return new Promise(function (ok) {
      var boite = h('div', { class: 'rang' },
        h('button', { class: 'btn ' + (sensible ? 'rouge' : 'plein'), text: sensible ? 'Autoriser : ' + court(texte, 26) : 'Étape suivante ▶', on: { click: function () { boite.remove(); ok(true); } } }),
        h('button', { class: 'btn', text: 'Arrêter', on: { click: function () { boite.remove(); ok(false); } } })
      );
      listeEtapes.parentNode.insertBefore(boite, listeEtapes);
    });
  }
  async function lancer(tout) {
    if (enCours) return;
    if (!preparer()) { dire('Aucune étape reconnue.'); return; }
    enCours = true; arret = false;
    for (var i = 0; i < plan.length && !arret; i++) {
      var e = plan[i];
      if (e.etat === 'faite') continue;
      if (!tout || e.sensible) {
        dire((e.sensible ? '⚠ Action sensible. ' : '') + 'Prochaine : ' + e.texte);
        var el = e.cible != null ? trouver(e.cible) : null;
        if (el) { el.scrollIntoView({ block: 'center' }); surligner(el, e.sensible ? 'erreur' : ''); }
        if (!(await attendreAccord(el ? e.verbe.replace('decocher','décocher') + ' « ' + libelle(el) + ' »' : e.texte, e.sensible))) { dire('Arrêté.'); break; }
      }
      e.etat = 'encours'; dessinerEtapes();
      try {
        e.msg = await executer(e); e.etat = 'faite';
        var cible = e.cible != null ? trouver(e.cible) : null; if (cible) surligner(cible, 'ok');
      } catch (err) {
        e.etat = 'erreur'; e.msg = err.message; dessinerEtapes(); dire('Erreur : ' + err.message); break;
      }
      dessinerEtapes();
      await pause(400);
      if (e.verbe === 'lire' || e.verbe === 'aller') break;
    }
    enCours = false;
    if (plan.every(function (x) { return x.etat === 'faite'; })) dire('Plan terminé. Vérifiez le résultat à l\'écran.');
    reposer();
  }

  function vueRaccourcis() {
    var titre = h('input', { placeholder: 'Ex. : Appel Koné, point escortes' });
    var type = h('select', null, h('option', { text: 'Rendez-vous' }), h('option', { text: 'Appel' }), h('option', { text: 'Tâche' }));
    var auj = new Date(), iso = auj.getFullYear() + '-' + String(auj.getMonth() + 1).padStart(2, '0') + '-' + String(auj.getDate()).padStart(2, '0');
    var date = h('input', { type: 'date', value: iso });
    var heure = h('input', { type: 'time', value: '09:00' });
    var duree = h('select', null, h('option', { value: '15', text: '15 min' }), h('option', { value: '30', text: '30 min' }), h('option', { value: '60', text: '1 h' }), h('option', { value: '120', text: '2 h' }));
    duree.value = '30';
    corps.appendChild(h('p', { class: 'aide', text: 'Ajout rapide dans Google Agenda (heure d\'Abidjan). Google Agenda s\'ouvre avec la fiche pré-remplie : il ne reste qu\'à enregistrer.' }));
    corps.appendChild(h('label', { class: 'l', text: 'Intitulé' })); corps.appendChild(titre);
    corps.appendChild(h('div', { class: 'rang' }, h('div', null, h('label', { class: 'l', text: 'Type' }), type), h('div', null, h('label', { class: 'l', text: 'Durée' }), duree)));
    corps.appendChild(h('div', { class: 'rang' }, h('div', null, h('label', { class: 'l', text: 'Date' }), date), h('div', null, h('label', { class: 'l', text: 'Heure' }), heure)));
    corps.appendChild(h('div', { class: 'rang' }, h('button', { class: 'btn plein', text: 'Ouvrir dans Google Agenda', on: { click: function () {
      if (!titre.value.trim()) { dire('Indiquez un intitulé.'); return; }
      var d = date.value.replace(/-/g, ''), hm = heure.value.split(':');
      var debut = new Date(2000, 0, 1, +hm[0], +hm[1]), fin = new Date(debut.getTime() + (+duree.value) * 60000);
      var f = function (x) { return String(x.getHours()).padStart(2, '0') + String(x.getMinutes()).padStart(2, '0') + '00'; };
      var dFin = d; if (fin.getDate() !== 1) { var n = new Date(date.value + 'T12:00:00'); n.setDate(n.getDate() + 1); dFin = n.toISOString().slice(0, 10).replace(/-/g, ''); }
      var prefixe = type.value === 'Rendez-vous' ? '' : type.value + ' : ';
      var url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(prefixe + titre.value.trim()) +
        '&dates=' + d + 'T' + f(debut) + '/' + dFin + 'T' + f(fin) + '&ctz=Africa%2FAbidjan&details=' + encodeURIComponent('Ajouté avec Passerelle');
      window.open(url, '_blank');
    } } })));
    corps.appendChild(h('div', { class: 'rang' },
      h('button', { class: 'btn', text: 'Copier la sélection', on: { click: async function () {
        var s = String(window.getSelection() || '').trim();
        if (!s) { dire('Sélectionnez d\'abord du texte sur la page.'); return; }
        dire((await copier('Extrait de « ' + document.title + ' » :\n' + s)) ? 'Sélection copiée.' : 'Copie refusée.');
      } } }),
      h('button', { class: 'btn', text: 'Ouvrir Consigne', on: { click: function () { window.open(CONSIGNE_URL, '_blank'); } } })
    ));
    corps.appendChild(h('p', { class: 'aide', text: 'Passerelle ' + VERSION + ' · rien n\'est envoyé sur Internet : tout reste sur ce téléphone.' }));
  }

  var ouvert = false;
  function basculer(forcer) {
    ouvert = typeof forcer === 'boolean' ? forcer : !ouvert;
    if (ouvert) {
      if (!hote.isConnected) document.documentElement.appendChild(hote);
      montrer(ongletActif);
    } else {
      hote.remove(); cadre.style.display = 'none';
    }
  }
  window.addEventListener('scroll', function () { if (ouvert) reposer(); }, { passive: true });
  window.addEventListener('resize', function () { if (ouvert) reposer(); });

  window.__passerelle = { basculer: basculer, lirePlan: lirePlan, fiche: fichePage, version: VERSION };
  basculer(true);
})();
