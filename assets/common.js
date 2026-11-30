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

  // Code de commande court et lisible : ex. K7QM
  function newOrderId() {
    const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  }

  function allItems() {
    return C.menu.flatMap((cat) => cat.items);
  }

  // Envoi gratuit par mail via FormSubmit (https://formsubmit.co)
  async function sendMail(fields) {
    const res = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(C.emailCommandes), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.assign({ _template: "table", _captcha: "false" }, fields)),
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

  window.SS = { C, store, euros, escapeHtml, newOrderId, allItems, sendMail };
})();
