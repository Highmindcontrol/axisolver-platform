/**
 * AxiSolver — loader du widget distribuable V1.
 *
 * Usage côté site hôte :
 *   <script src="https://axisolver.app/v1.js" data-site-id="xxx" async></script>
 *
 * Comportement :
 *   1. Injecte un cercle rayonnant fixé en bas à droite (mode A par
 *      défaut — autres modes à venir : bandeau sticky, modal centré).
 *   2. Au clic, ouvre une iframe https://axisolver.app/embed/{slug}
 *      en overlay (modale sur desktop, plein écran sur mobile).
 *   3. L'iframe peut poster { type: "axi:fermer" } pour se fermer
 *      elle-même et { type: "axi:pret" } pour signaler le chargement.
 *
 * API JS publique — `window.AxiSolver` :
 *   .open()                → ouvre le widget
 *   .close()               → ferme le widget
 *   .toggle()              → bascule
 *   .ask(texte)            → ouvre + pré-remplit le champ de saisie
 *                            (ou envoie direct si l'iframe le permet)
 *   .isOpen()              → booléen
 *   .on(event, callback)   → écoute un événement
 *                            ("opened" | "closed" | "ready" | "message")
 *   .off(event, callback)  → désinscrit
 *   .setMode(mode)         → bascule de mode d'affichage à chaud
 *                            ("pastille" | "bandeau" | "modal")
 *   .siteId                → read-only
 *   .version               → read-only
 *
 * Alias français (rétro-compatibilité V1.0) : .ouvrir, .fermer.
 *
 * Doctrine 5 déc 2026, François : l'API JS permet aux sites hôtes
 * un peu avancés (ex: ataraxis.group) de piloter le widget depuis
 * leur propre UI (ex: bouton dans une barre maison) plutôt que
 * d'afficher la pastille native. Utile avec le flag
 * `masquer_declencheur_defaut` à venir.
 *
 * Zéro dépendance, zéro framework, zéro CSS externe. Toutes les
 * styles sont inline avec préfixe axi- pour éviter tout conflit
 * avec le site hôte.
 */

(function () {
  "use strict";

  // Déjà chargé ? (double inclusion)
  if (window.__axiSolverLoader) return;
  window.__axiSolverLoader = true;

  // Lit le site-id depuis la balise script actuelle ou précédente
  var script = document.currentScript;
  if (!script) {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && scripts[i].src.indexOf("/v1.js") !== -1) {
        script = scripts[i];
        break;
      }
    }
  }
  if (!script) {
    console.error("[AxiSolver] balise script introuvable");
    return;
  }

  // Lit le site-id depuis l'attribut data-site-id en priorité, puis
  // fallback sur la query string du src (?siteId=xxx) pour le template
  // Google Tag Manager qui ne peut pas ajouter d'attributs data-*.
  var siteId = script.getAttribute("data-site-id");
  if (!siteId && script.src) {
    try {
      siteId = new URL(script.src).searchParams.get("siteId");
    } catch (e) {
      /* URL non parsable */
    }
  }
  if (!siteId) {
    console.error(
      "[AxiSolver] attribut data-site-id manquant sur la balise script",
    );
    return;
  }

  // Origine du widget : par défaut même origine que le loader
  var baseUrl = "https://axisolver.app";
  try {
    baseUrl = new URL(script.src).origin;
  } catch (e) {
    /* fallback */
  }

  var EMBED_URL = baseUrl + "/embed/" + encodeURIComponent(siteId);
  var CONFIG_URL =
    baseUrl + "/api/sites/" + encodeURIComponent(siteId) + "/widget-config";
  var VERSION = "1.5.0";

  // Config par défaut tant que le fetch n'a pas répondu. Sans fetch
  // (réseau coupé, endpoint HS), le widget reste fonctionnel dans
  // ces valeurs historiques.
  var config = {
    siteId: siteId,
    modeOuverture: "pastille",
    position: "bas-droite",
    positionOffsetX: 24,
    positionOffsetY: 24,
    masquerDeclencheurDefaut: false,
    couleurPrincipale: "#6366f1",
    couleurSecondaire: "#8b5cf6",
    afficherPropulsePar: true,
  };

  // ─── Pub/Sub événements ─────────────────────────────────────────
  // On expose un mini bus d'événements pour que le site hôte puisse
  // réagir à l'ouverture/fermeture/ready/message du widget sans
  // monkeypatcher nos fonctions internes.
  var EVENTS_SUPPORTES = ["opened", "closed", "ready", "message"];
  var abonnes = {};
  function on(evt, cb) {
    if (EVENTS_SUPPORTES.indexOf(evt) === -1) {
      console.warn("[AxiSolver] event inconnu:", evt);
      return;
    }
    if (typeof cb !== "function") return;
    (abonnes[evt] = abonnes[evt] || []).push(cb);
  }
  function off(evt, cb) {
    if (!abonnes[evt]) return;
    abonnes[evt] = abonnes[evt].filter(function (f) {
      return f !== cb;
    });
  }
  function emit(evt, payload) {
    if (!abonnes[evt]) return;
    for (var i = 0; i < abonnes[evt].length; i++) {
      try {
        abonnes[evt][i](payload);
      } catch (e) {
        console.error("[AxiSolver] handler", evt, "a levé:", e);
      }
    }
  }

  // ─── Styles isolés ────────────────────────────────────────────
  var style = document.createElement("style");
  style.textContent =
    ".axi-root{all:initial;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;position:fixed;z-index:2147483647;bottom:24px;right:24px}" +
    ".axi-root.axi-hide{display:none}" +
    ".axi-bouton{position:relative;width:56px;height:56px;cursor:pointer;border:none;padding:0;background:transparent}" +
    ".axi-onde{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(139,92,246,.55);animation:axi-pulse 2.6s cubic-bezier(.2,.6,.3,1) infinite}" +
    ".axi-onde-2{animation-delay:1.3s}" +
    ".axi-noyau{position:absolute;inset:6px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:20px;box-shadow:inset 0 1px 2px rgba(255,255,255,.4),0 6px 14px rgba(79,70,229,.4)}" +
    "@keyframes axi-pulse{0%{transform:scale(.75);opacity:.65}100%{transform:scale(1.6);opacity:0}}" +
    ".axi-overlay{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:2147483646;opacity:0;transition:opacity .25s ease;pointer-events:none}" +
    ".axi-overlay.on{opacity:1;pointer-events:auto}" +
    /* Panneau pastille élargi à 960×680 (doctrine 6 déc 2026,
       François : le widget rend un triptyque natif 3 ailettes,
       il faut de la place). Sur petit viewport (<1040px de large
       ou <720px de haut) on bascule en fullscreen via la media
       query plus bas. */
    ".axi-panneau{position:fixed;bottom:92px;right:24px;width:960px;height:680px;max-width:calc(100vw - 48px);max-height:calc(100vh - 120px);background:#fff;border-radius:16px;box-shadow:0 20px 50px rgba(15,23,42,.3);z-index:2147483647;overflow:hidden;transform:translateY(20px) scale(.96);opacity:0;transition:transform .3s cubic-bezier(.2,.8,.3,1),opacity .25s ease;pointer-events:none}" +
    ".axi-panneau.on{transform:translateY(0) scale(1);opacity:1;pointer-events:auto}" +
    ".axi-panneau iframe{width:100%;height:100%;border:0;display:block;background:transparent}" +
    "@media (max-width:640px){.axi-panneau{bottom:0;right:0;left:0;top:0;width:100%;height:100%;max-height:100%;border-radius:0}.axi-root{bottom:16px;right:16px}}" +
    /* ─── Mode BANDEAU (sticky top qui pousse le contenu) ─── */
    ".axi-bandeau{all:initial;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:block;width:100%;max-height:0;overflow:hidden;transition:max-height .6s cubic-bezier(.2,.7,.3,1);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;position:relative;z-index:2147483647}" +
    ".axi-bandeau.on{max-height:85vh}" +
    ".axi-bandeau.axi-hide{display:none}" +
    ".axi-bandeau-barre{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 24px;min-height:48px;cursor:pointer;user-select:none}" +
    ".axi-bandeau-cta{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;color:#fff}" +
    ".axi-bandeau-point{position:relative;display:inline-block;width:8px;height:8px;border-radius:50%;background:#fff}" +
    ".axi-bandeau-point::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(255,255,255,.55);animation:axi-pulse 2.2s cubic-bezier(.2,.6,.3,1) infinite}" +
    ".axi-bandeau-fleche{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.18);font-size:16px;line-height:1;transition:transform .4s ease}" +
    ".axi-bandeau.on .axi-bandeau-fleche{transform:rotate(180deg)}" +
    ".axi-bandeau-zone{height:0;opacity:0;transition:opacity .35s ease .15s;overflow:hidden}" +
    ".axi-bandeau.on .axi-bandeau-zone{height:calc(85vh - 48px);opacity:1;background:#fff}" +
    ".axi-bandeau-zone iframe{width:100%;height:100%;border:0;display:block;background:transparent}" +
    "@media (max-width:640px){.axi-bandeau.on{max-height:100vh}.axi-bandeau.on .axi-bandeau-zone{height:calc(100vh - 48px)}}" +
    /* ─── Mode MODAL (pop-up centré avec backdrop) ─── */
    ".axi-modal-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.65);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);z-index:2147483646;opacity:0;transition:opacity .3s ease;pointer-events:none}" +
    ".axi-modal-backdrop.on{opacity:1;pointer-events:auto}" +
    ".axi-modal{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(.92);width:min(900px,calc(100vw - 48px));height:min(700px,calc(100vh - 96px));background:#fff;border-radius:20px;box-shadow:0 30px 80px rgba(15,23,42,.45);z-index:2147483647;overflow:hidden;opacity:0;transition:transform .35s cubic-bezier(.2,.8,.3,1),opacity .25s ease;pointer-events:none}" +
    ".axi-modal.on{transform:translate(-50%,-50%) scale(1);opacity:1;pointer-events:auto}" +
    ".axi-modal iframe{width:100%;height:100%;border:0;display:block;background:transparent}" +
    ".axi-modal-close{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(15,23,42,.08);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1;color:#0f172a;transition:background .2s ease;z-index:10}" +
    ".axi-modal-close:hover{background:rgba(15,23,42,.18)}" +
    "@media (max-width:640px){.axi-modal{top:0;left:0;transform:none;width:100vw;height:100vh;border-radius:0}.axi-modal.on{transform:none}}";
  document.head.appendChild(style);

  // ─── Container racine ──────────────────────────────────────────
  var root = document.createElement("div");
  root.className = "axi-root";
  root.setAttribute("aria-live", "polite");

  // Overlay (clic pour fermer)
  var overlay = document.createElement("div");
  overlay.className = "axi-overlay";

  // Bouton pastille cercle rayonnant
  var bouton = document.createElement("button");
  bouton.className = "axi-bouton";
  bouton.setAttribute("aria-label", "Ouvrir l'assistant AxiSolver");
  bouton.innerHTML =
    '<span class="axi-onde"></span>' +
    '<span class="axi-onde axi-onde-2"></span>' +
    '<span class="axi-noyau">A</span>';

  // Panneau avec iframe (mode pastille)
  var panneau = document.createElement("div");
  panneau.className = "axi-panneau";
  panneau.setAttribute("role", "dialog");
  panneau.setAttribute("aria-label", "Assistant AxiSolver");

  // Bandeau sticky (mode bandeau) — injecté en tête de body, pousse
  // le contenu de la page vers le bas à l'ouverture. Masqué par
  // défaut via axi-hide, activé quand config.modeOuverture === "bandeau".
  var bandeau = document.createElement("div");
  bandeau.className = "axi-bandeau axi-hide";
  bandeau.setAttribute("role", "region");
  bandeau.setAttribute("aria-label", "Assistant AxiSolver");
  var bandeauBarre = document.createElement("div");
  bandeauBarre.className = "axi-bandeau-barre";
  bandeauBarre.innerHTML =
    '<span class="axi-bandeau-cta"><span class="axi-bandeau-point"></span><span>Parler à AXI — une question ?</span></span>' +
    '<span class="axi-bandeau-fleche" aria-hidden="true">▾</span>';
  var bandeauZone = document.createElement("div");
  bandeauZone.className = "axi-bandeau-zone";
  bandeau.appendChild(bandeauBarre);
  bandeau.appendChild(bandeauZone);

  // Modal centré (mode modal) — monté toujours, caché par défaut
  var modalBackdrop = document.createElement("div");
  modalBackdrop.className = "axi-modal-backdrop";
  var modal = document.createElement("div");
  modal.className = "axi-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Assistant AxiSolver");
  var modalClose = document.createElement("button");
  modalClose.className = "axi-modal-close";
  modalClose.setAttribute("aria-label", "Fermer");
  modalClose.innerHTML = "✕";
  modal.appendChild(modalClose);

  var iframe = null;
  var iframeHost = panneau; // par défaut, mode pastille
  var ouvert = false;
  var iframePrete = false;
  var fileAttenteMessages = []; // messages à envoyer dès que l'iframe est prête

  function creerIframe() {
    if (iframe) return;
    iframe = document.createElement("iframe");
    iframe.src = EMBED_URL;
    iframe.setAttribute("title", "Assistant AxiSolver");
    iframe.setAttribute(
      "allow",
      "microphone *; clipboard-write *; autoplay *",
    );
    iframeHost.appendChild(iframe);
  }

  /* Déplace l'iframe entre les différents hosts (panneau pastille,
     zone bandeau, zone modal futur). Préserve son contexte et évite
     de recréer l'iframe à chaque bascule de mode. */
  function basculerIframeVers(nouveauHost) {
    iframeHost = nouveauHost;
    if (iframe && iframe.parentNode !== nouveauHost) {
      nouveauHost.appendChild(iframe);
    }
  }

  function postMessageIframe(msg) {
    if (!iframe || !iframe.contentWindow) {
      fileAttenteMessages.push(msg);
      return;
    }
    if (!iframePrete) {
      fileAttenteMessages.push(msg);
      return;
    }
    iframe.contentWindow.postMessage(msg, baseUrl);
  }

  function viderFileAttente() {
    while (fileAttenteMessages.length > 0) {
      var m = fileAttenteMessages.shift();
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage(m, baseUrl);
      }
    }
  }

  function ouvrir() {
    if (ouvert) return;
    creerIframe();
    ouvert = true;
    if (config.modeOuverture === "bandeau") {
      bandeau.classList.add("on");
    } else if (config.modeOuverture === "modal") {
      modalBackdrop.classList.add("on");
      modal.classList.add("on");
    } else {
      overlay.classList.add("on");
      panneau.classList.add("on");
      bouton.style.display = "none";
    }
    emit("opened");
  }

  function fermer() {
    if (!ouvert) return;
    ouvert = false;
    if (config.modeOuverture === "bandeau") {
      bandeau.classList.remove("on");
    } else if (config.modeOuverture === "modal") {
      modalBackdrop.classList.remove("on");
      modal.classList.remove("on");
    } else {
      overlay.classList.remove("on");
      panneau.classList.remove("on");
      bouton.style.display = "";
    }
    emit("closed");
  }

  function toggle() {
    if (ouvert) fermer();
    else ouvrir();
  }

  function ask(texte) {
    if (typeof texte !== "string" || !texte.trim()) {
      console.warn("[AxiSolver] ask() : texte vide ignoré");
      return;
    }
    ouvrir();
    // L'iframe écoute axi:prefill-message et pré-remplit le champ.
    // Si elle n'est pas encore prête, le message part dans la file
    // d'attente et sera délivré après axi:pret.
    postMessageIframe({
      type: "axi:prefill-message",
      texte: texte,
    });
  }

  function isOpen() {
    return ouvert;
  }

  function setMode(mode) {
    /* V1.4 : "pastille" + "bandeau" + "modal" implémentés. */
    if (mode === "pastille" || mode === "bandeau" || mode === "modal") {
      if (ouvert) fermer();
      config.modeOuverture = mode;
      appliquerConfig();
      return;
    }
    console.warn("[AxiSolver] setMode() : mode inconnu:", mode);
  }

  bouton.addEventListener("click", ouvrir);
  overlay.addEventListener("click", fermer);
  bandeauBarre.addEventListener("click", function () {
    if (ouvert) fermer();
    else ouvrir();
  });
  modalBackdrop.addEventListener("click", fermer);
  modalClose.addEventListener("click", fermer);
  /* ESC pour fermer le modal (accessibilité) */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ouvert && config.modeOuverture === "modal") {
      fermer();
    }
  });

  window.addEventListener("message", function (e) {
    if (!e.data || typeof e.data !== "object") return;
    if (e.data.type === "axi:fermer") {
      fermer();
      return;
    }
    if (e.data.type === "axi:pret") {
      iframePrete = true;
      emit("ready");
      viderFileAttente();
      return;
    }
    if (e.data.type === "axi:message") {
      // L'iframe peut relayer des événements de conversation au site
      // hôte via { type: "axi:message", payload: { role, content, ts } }
      emit("message", e.data.payload);
      return;
    }
  });

  root.appendChild(bouton);
  document.body.appendChild(overlay);
  document.body.appendChild(panneau);
  document.body.appendChild(root);

  /* Le bandeau est injecté en TÊTE de body (prepend) pour qu'il
     pousse naturellement le contenu existant vers le bas quand il
     s'ouvre. Il reste caché (axi-hide) tant que config.modeOuverture
     n'est pas "bandeau". */
  if (document.body.firstChild) {
    document.body.insertBefore(bandeau, document.body.firstChild);
  } else {
    document.body.appendChild(bandeau);
  }
  document.body.appendChild(modalBackdrop);
  document.body.appendChild(modal);

  // ─── Application de la config distante ─────────────────────────
  function appliquerPositionPastille() {
    // Nettoie les positions, puis applique la bonne combinaison
    // top/bottom/left/right selon la config.
    root.style.top = "";
    root.style.bottom = "";
    root.style.left = "";
    root.style.right = "";
    var ox = config.positionOffsetX + "px";
    var oy = config.positionOffsetY + "px";
    var pos = config.position;
    if (pos === "haut-droite") {
      root.style.top = oy;
      root.style.right = ox;
    } else if (pos === "haut-gauche") {
      root.style.top = oy;
      root.style.left = ox;
    } else if (pos === "bas-gauche") {
      root.style.bottom = oy;
      root.style.left = ox;
    } else {
      // "bas-droite" par défaut
      root.style.bottom = oy;
      root.style.right = ox;
    }
  }

  function appliquerCouleursPastille() {
    // Le noyau du bouton est stylé via un gradient linéaire avec
    // deux couleurs. On surcharge dynamiquement via inline.
    var noyau = root.querySelector(".axi-noyau");
    if (noyau) {
      noyau.style.background =
        "linear-gradient(135deg," + config.couleurPrincipale +
        "," + config.couleurSecondaire + ")";
    }
    var ondes = root.querySelectorAll(".axi-onde");
    for (var o = 0; o < ondes.length; o++) {
      // Convertit hex → rgba(.55) pour l'anneau pulsé
      ondes[o].style.borderColor = config.couleurSecondaire;
      ondes[o].style.opacity = "0.55";
    }
  }

  function appliquerMasquageDeclencheur() {
    /* Si masquerDeclencheurDefaut, on cache la pastille ET le
       bandeau — le site hôte pilote via window.AxiSolver.open()
       depuis son propre bouton. Le modal n'a pas de déclencheur
       natif visible (il est toujours ouvert sur demande explicite),
       donc rien à masquer côté modal. */
    if (config.masquerDeclencheurDefaut) {
      root.classList.add("axi-hide");
      bandeau.classList.add("axi-hide");
      // Choisit l'host iframe selon le mode (pour quand .open() est appelé)
      if (config.modeOuverture === "modal") basculerIframeVers(modal);
      else if (config.modeOuverture === "bandeau") basculerIframeVers(bandeauZone);
      else basculerIframeVers(panneau);
      return;
    }
    // Déclencheur visible selon le mode
    if (config.modeOuverture === "bandeau") {
      root.classList.add("axi-hide");
      bandeau.classList.remove("axi-hide");
      basculerIframeVers(bandeauZone);
    } else if (config.modeOuverture === "modal") {
      /* Mode modal : pas de déclencheur permanent natif. Le modal
         s'ouvre uniquement via window.AxiSolver.open() ou un
         déclencheur configuré (auto-timing, exit-intent — à venir).
         En attendant, on affiche quand même la pastille pour que le
         user puisse déclencher manuellement. */
      root.classList.remove("axi-hide");
      bandeau.classList.add("axi-hide");
      basculerIframeVers(modal);
    } else {
      // Pastille (défaut)
      root.classList.remove("axi-hide");
      bandeau.classList.add("axi-hide");
      basculerIframeVers(panneau);
    }
  }

  function appliquerCouleursBandeau() {
    bandeau.style.background =
      "linear-gradient(135deg," + config.couleurPrincipale +
      "," + config.couleurSecondaire + ")";
  }

  function appliquerMode() {
    appliquerCouleursBandeau();
    /* Le switch pastille/bandeau/modal est géré par
       appliquerMasquageDeclencheur (triple responsabilité : masque
       le déclencheur si flag masquerDeclencheurDefaut, affiche le
       bon déclencheur selon le mode, bascule l'iframe vers le bon
       host pour quand .open() est appelé). */
  }

  function appliquerConfig() {
    appliquerPositionPastille();
    appliquerCouleursPastille();
    appliquerMasquageDeclencheur();
    appliquerMode();
  }

  // Fetch la config du site hôte (non bloquant — le widget reste
  // fonctionnel même si le fetch échoue, avec les valeurs par défaut).
  function fetchConfig() {
    if (typeof fetch !== "function") return;
    fetch(CONFIG_URL, { credentials: "omit" })
      .then(function (r) {
        if (!r.ok) throw new Error("widget-config HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!data || typeof data !== "object") return;
        // Merge sans écraser les valeurs par défaut si champ null/undef
        var keys = [
          "modeOuverture",
          "position",
          "positionOffsetX",
          "positionOffsetY",
          "masquerDeclencheurDefaut",
          "couleurPrincipale",
          "couleurSecondaire",
          "afficherPropulsePar",
        ];
        for (var kk = 0; kk < keys.length; kk++) {
          var k = keys[kk];
          if (data[k] !== undefined && data[k] !== null) {
            config[k] = data[k];
          }
        }
        /* Log concis pour diagnostiquer rapidement côté site hôte
           si « masquer déclencheur » fonctionne ou si un cache
           garde une ancienne config. */
        console.info(
          "[AxiSolver] config chargée (v" + VERSION + ") :",
          "mode=" + config.modeOuverture,
          "masquerDeclencheur=" + config.masquerDeclencheurDefaut,
        );
        appliquerConfig();
      })
      .catch(function (e) {
        console.warn("[AxiSolver] widget-config indisponible, valeurs par défaut :", e.message);
      });
  }

  // Applique les defaults immédiatement puis fetch la config
  appliquerConfig();
  fetchConfig();

  // API publique globale
  window.AxiSolver = {
    // ─── API moderne (anglais, préférer) ──────
    open: ouvrir,
    close: fermer,
    toggle: toggle,
    ask: ask,
    isOpen: isOpen,
    on: on,
    off: off,
    setMode: setMode,

    // ─── Alias historique (français, rétro-compat V1.0) ──────
    ouvrir: ouvrir,
    fermer: fermer,

    // ─── Metadata ──────
    siteId: siteId,
    version: VERSION,
  };

  // Vide la file d'attente de calls API posés par le site hôte
  // AVANT le chargement du script (pattern Google Analytics).
  // Le site peut faire : window.AxiSolverQueue = window.AxiSolverQueue || [];
  //                     window.AxiSolverQueue.push(['ask', 'Bonjour']);
  if (window.AxiSolverQueue && window.AxiSolverQueue.length) {
    var q = window.AxiSolverQueue;
    for (var k = 0; k < q.length; k++) {
      try {
        var call = q[k];
        if (!call || !call.length) continue;
        var fn = window.AxiSolver[call[0]];
        if (typeof fn === "function") {
          fn.apply(null, call.slice(1));
        }
      } catch (e) {
        console.error("[AxiSolver] replay queue error:", e);
      }
    }
  }
})();
