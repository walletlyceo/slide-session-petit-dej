/* Outils partagés entre les pages */
(function () {
  const C = window.SS_CONFIG;

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {}
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    },
  };

  function euros(n) {
    return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // N° de commande unique : heure de la commande + 4 caractères aléatoires, ex. 0912-K7QM.
  // Deux clients n'ont le même numéro que s'ils commandent dans la même minute ET tirent
  // les mêmes 4 caractères (1 chance sur 923 521) ; le mail donne en plus la date.
  // Le téléphone garde ses derniers numéros pour ne jamais en redonner un.
  function newOrderId() {
    const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sans 0/O, 1/I/L : lisible à voix haute
    const deja = store.get("ss_numeros", []);
    let id;
    do {
      let code = "";
      while (code.length < 4) {
        const b = crypto.getRandomValues(new Uint8Array(1))[0];
        if (b < 248) code += alphabet[b % alphabet.length]; // 248 = 8 × 31 : tirage sans biais
      }
      const d = new Date();
      id = String(d.getHours()).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0") + "-" + code;
    } while (deja.includes(id));
    store.set("ss_numeros", deja.concat(id).slice(-50));
    return id;
  }

  function allItems() {
    return C.menu.flatMap((cat) => cat.items);
  }

  // Envoi gratuit par mail via FormSubmit (https://formsubmit.co)
  // Format formulaire + keepalive : l'envoi continue même si le client change de page.
  async function sendMail(fields) {
    const res = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(C.emailCommandes), {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams(Object.assign({ _template: "table", _captcha: "false" }, fields)),
      keepalive: true,
    });
    let data = {};
    try {
      data = await res.json();
    } catch (e) {}
    const ok = res.ok && String(data.success) === "true";
    const needsActivation = /activat/i.test(data.message || "");
    if (!ok && !needsActivation) {
      throw new Error(data.message || "Erreur réseau (" + res.status + ")");
    }
    return { ok, needsActivation };
  }

  // ---------- File d'envoi : le client n'attend jamais le mail ----------
  // La commande est mise en file, le client voit tout de suite la confirmation,
  // et le mail part en arrière-plan. En cas d'échec, on réessaie tout seul.
  const FILE = "ss_file_envoi";
  const REPRISE = 2 * 60 * 1000; // sans réponse au bout de 2 min (page quittée, erreur) : on renvoie
  const PEREMPTION = 30 * 60 * 1000; // au-delà de 30 min, on abandonne (le petit-déj est passé)
  const enVol = new Set();
  let relance = null;

  function majFile(fn) {
    const f = fn(store.get(FILE, []));
    store.set(FILE, f);
    return f;
  }

  function signal(id, etat) {
    window.dispatchEvent(new CustomEvent("ss:envoi", { detail: { id, etat } }));
  }

  function mettreEnFile(id, fields) {
    majFile((f) => (f.some((x) => x.id === id) ? f : f.concat({ id, fields, cree: Date.now(), essai: 0, n: 0 })));
  }

  function etatEnvoi(id) {
    return store.get(FILE, []).some((x) => x.id === id) ? "attente" : "ok";
  }

  function envoyerFile() {
    const now = Date.now();
    const f = majFile((f) => f.filter((x) => now - x.cree < PEREMPTION));
    for (const item of f) {
      if (enVol.has(item.id) || now - item.essai < REPRISE) continue;
      enVol.add(item.id);
      const fields = Object.assign({}, item.fields);
      // un renvoi est signalé dans l'objet, au cas où le premier mail serait quand même arrivé
      if (item.n > 0) fields._subject = "🔁 Renvoi · " + fields._subject;
      majFile((f) => f.map((x) => (x.id === item.id ? Object.assign(x, { essai: now, n: x.n + 1 }) : x)));
      signal(item.id, "envoi");
      sendMail(fields)
        .then((res) => {
          if (!res.ok) throw new Error("non activé");
          majFile((f) => f.filter((x) => x.id !== item.id));
          signal(item.id, "ok");
        })
        .catch(() => {
          // échec connu : on autorise une nouvelle tentative dans 15 s
          majFile((f) => f.map((x) => (x.id === item.id ? Object.assign(x, { essai: 0 }) : x)));
          signal(item.id, "erreur");
          clearTimeout(relance);
          relance = setTimeout(envoyerFile, 15000);
        })
        .finally(() => enVol.delete(item.id));
    }
  }

  document.addEventListener("DOMContentLoaded", envoyerFile);
  window.addEventListener("online", envoyerFile);

  // Découpe les titres glacés en lettres pour l'animation (lecteurs d'écran : texte entier via aria-label)
  function splitIce(root) {
    (root || document).querySelectorAll(".ice[data-split]:not(.split)").forEach((h) => {
      const texte = Array.from(h.childNodes, (n) => (n.nodeType === 3 ? n.textContent : " ")).join("");
      h.setAttribute("aria-label", texte.replace(/\s+/g, " ").trim());
      let i = 0;
      const frag = document.createDocumentFragment();
      h.childNodes.forEach((node) => {
        if (node.nodeType !== 3) {
          frag.appendChild(node.cloneNode(true));
          return;
        }
        for (const ch of node.textContent) {
          const s = document.createElement("span");
          s.setAttribute("aria-hidden", "true");
          if (ch === " ") {
            s.className = "sp";
            s.textContent = " ";
          } else {
            s.className = "l";
            s.style.setProperty("--i", i++);
            s.textContent = ch;
          }
          frag.appendChild(s);
        }
      });
      h.replaceChildren(frag);
      h.classList.add("split");
    });
  }

  // Logo Slide Session (vectoriel, mêmes polices que le site) posé dans chaque .wordmark
  const LOGO = `<svg class="logo-ss" viewBox="95 140 485 375" role="img" aria-label="Slide Session"><g fill="#1a3452" stroke="#1a3452" stroke-width="12" stroke-linejoin="round" transform="translate(7 9)"><path d="M118 474 C150 412 236 398 332 388 C432 378 500 372 526 334 C536 318 540 306 544 296 C566 360 532 418 430 430 C310 444 206 452 118 474 Z" /><text text-anchor="middle" transform="translate(336 346) rotate(-6) skewX(-12) scale(0.86 1)" font-family="Kaushan Script" font-size="228">Slide</text></g><g fill="#f2b045" stroke="#fbf4e2" stroke-width="12" stroke-linejoin="round" paint-order="stroke"><path d="M118 474 C150 412 236 398 332 388 C432 378 500 372 526 334 C536 318 540 306 544 296 C566 360 532 418 430 430 C310 444 206 452 118 474 Z" /><text text-anchor="middle" transform="translate(336 346) rotate(-6) skewX(-12) scale(0.86 1)" font-family="Kaushan Script" font-size="228">Slide</text></g><text text-anchor="middle" transform="translate(320 446) rotate(-8) skewX(-6)" font-family="Luckiest Guy" font-size="78" letter-spacing="2" fill="#fbf4e2" stroke="#1a3452" stroke-width="8" stroke-linejoin="round" paint-order="stroke">SESSION</text></svg>`;
  document.querySelectorAll(".wordmark").forEach((a) => (a.innerHTML = LOGO));

  // Séquence d'arrivée : jouée une seule fois au chargement
  document.documentElement.classList.add("intro");
  document.addEventListener("DOMContentLoaded", () => splitIce());
  setTimeout(() => document.documentElement.classList.remove("intro"), 2200);

  window.SS = { C, store, euros, escapeHtml, newOrderId, allItems, sendMail, mettreEnFile, envoyerFile, etatEnvoi, splitIce };
})();
