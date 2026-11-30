(function () {
  const { C, store, euros, escapeHtml, newOrderId, allItems, mettreEnFile } = window.SS;
  const CART_KEY = "ss_panier";
  const byId = Object.fromEntries(allItems().map((i) => [i.id, i]));

  // Panier : { clé: quantité }. Clé = "id" ou, pour un article à choix, "id::Soda::Cookie"
  const SEP = "::";
  function parseKey(key) {
    const [id, ...choix] = key.split(SEP);
    return { id, item: byId[id], choix };
  }
  function keyValide(key) {
    const { item, choix } = parseKey(key);
    if (!item || !item.dispo) return false;
    const groupes = item.choix ? Object.values(item.choix) : [];
    return choix.length === groupes.length && choix.every((c, i) => groupes[i].includes(c));
  }
  let cart = store.get(CART_KEY, {});
  for (const key of Object.keys(cart)) {
    if (!keyValide(key) || !(cart[key] > 0)) delete cart[key];
  }
  // quantité totale d'un article, toutes options confondues
  const qtyOf = (id) => Object.entries(cart).reduce((s, [k, q]) => s + (parseKey(k).id === id ? q : 0), 0);

  const $ = (s) => document.querySelector(s);
  const menuEl = $("#menu");

  $("#ribbon").textContent = C.commandesOuvertes ? "Livraison en salle" : "Commandes fermées";
  $("#note").textContent = C.afficherPrix ? C.noteLivraison : "";
  if (C.mailObligatoire) $("#mailHint").textContent = "";
  if (C.domaineEcole) $("#mailErr").textContent = "Utilisez une adresse se terminant par " + C.domaineEcole + ".";

  // "1,50 €" -> "1,50 €", "2,00 €" -> "2 €" (comme sur la carte papier)
  const prixCourt = (n) => (Number.isInteger(n) ? n + " €" : euros(n));

  function control(it) {
    const q = cart[it.id] || 0;
    const nom = escapeHtml(it.nom);
    if (!it.dispo) return '<span class="badge-epuise">Épuisé</span>';
    if (!C.commandesOuvertes) return "";
    if (it.choix) {
      // article à options : le + ouvre la fenêtre de choix
      const n = qtyOf(it.id);
      return `<span class="stepper">${n ? `<output aria-live="polite">${n}</output>` : ""}
          <button type="button" class="${n ? "" : "add"}" data-choose="${it.id}" aria-label="Ajouter ${nom}">+</button>
        </span>`;
    }
    if (q === 0) return `<button class="add" type="button" data-add="${it.id}" aria-label="Ajouter ${nom}">+</button>`;
    return `<span class="stepper">
        <button type="button" data-minus="${it.id}" aria-label="Retirer un ${nom}">−</button>
        <output aria-live="polite">${q}</output>
        <button type="button" data-add="${it.id}" aria-label="Ajouter un ${nom}" ${q >= C.quantiteMax ? "disabled" : ""}>+</button>
      </span>`;
  }

  function renderMenu() {
    let html = "";
    if (!C.commandesOuvertes) {
      html += '<p class="closed">Les commandes en ligne sont fermées pour le moment. Passez nous voir au stand !</p>';
    }

    html += '<section class="board ice-block" aria-label="Le menu">';

    // La star du menu, en tête du bloc de glace
    const star = allItems().find((i) => i.star && i.dispo);
    if (star) {
      const formule = star.starMenu && byId[star.starMenu];
      html += `<div class="star" data-zone="star">
          <div class="star-text">
            <div class="star-kicker">La star du menu</div>
            <h2 class="ice" data-split>${escapeHtml(star.nom).replace(" ", "<br />")}</h2>
            ${
              formule && formule.dispo && C.commandesOuvertes
                ? `<button class="star-menu" type="button" data-choose="${formule.id}">En menu${
                    C.afficherPrix ? ` <b>${prixCourt(formule.prix)}</b>` : ""
                  }<span>+ boisson + dessert</span></button>`
                : ""
            }
          </div>
          <div class="star-side">
            ${C.afficherPrix ? `<div class="bubble">${prixCourt(star.prix)}</div>` : ""}
            <div data-row="${star.id}">${control(star)}</div>
          </div>
        </div>`;
    }

    let i = 0;
    html += '<div data-zone="list">';
    for (const cat of C.menu) {
      html += `<h2 class="cat-title" style="--i:${i++}">${escapeHtml(cat.categorie)}</h2>`;
      for (const it of cat.items) {
        html += `<div class="row${it.dispo ? "" : " epuise"}" style="--i:${i++}" data-row="${it.id}">
            <div class="row-main">
              <div class="row-line"><span>${escapeHtml(it.nom)}</span>${
                C.afficherPrix ? `<span class="dots"></span><span>${prixCourt(it.prix)}</span>` : ""
              }</div>
              ${it.desc ? `<div class="row-desc">${escapeHtml(it.desc)}</div>` : ""}
            </div>
            ${control(it)}
          </div>`;
      }
    }
    html += "</div></section>";
    menuEl.innerHTML = html;
    window.SS.splitIce(menuEl);
    renderCartBar();
  }

  // Petit rebond sur l'article touché et sur le compteur du panier
  function feedback(zone, id) {
    const el = menuEl.querySelector(`[data-zone="${zone}"] [data-row="${id}"] .stepper, [data-zone="${zone}"] [data-row="${id}"] .add`);
    if (el) el.classList.add("pop");
    const c = $("#cartCount");
    c.classList.remove("bump");
    void c.offsetWidth;
    c.classList.add("bump");
  }

  function lines() {
    return Object.entries(cart).map(([key, q]) => {
      const { item, choix } = parseKey(key);
      return { key, item, q, nom: item.nom + (choix.length ? " (" + choix.join(", ") + ")" : "") };
    });
  }

  function total() {
    return lines().reduce((s, l) => s + l.item.prix * l.q, 0);
  }

  function count() {
    return lines().reduce((s, l) => s + l.q, 0);
  }

  function renderCartBar() {
    const n = count();
    $("#cartbar").classList.toggle("visible", n > 0 && C.commandesOuvertes);
    $("#cartCount").textContent = n;
    $("#cartTotal").textContent = C.afficherPrix ? euros(total()) : "";
  }

  function renderRecap() {
    let html = lines()
      .map(
        (l) => `<li>
          <button class="recap-del" type="button" data-del="${escapeHtml(l.key)}" aria-label="Retirer un ${escapeHtml(l.nom)}">−</button>
          <span class="recap-nom">${l.q} × ${escapeHtml(l.nom)}</span>
          ${C.afficherPrix ? `<span>${euros(l.item.prix * l.q)}</span>` : ""}
        </li>`
      )
      .join("");
    if (C.afficherPrix) html += `<li class="total"><span>Total</span><span>${euros(total())}</span></li>`;
    $("#recap").innerHTML = html;
  }

  function setQty(id, q) {
    q = Math.max(0, Math.min(C.quantiteMax, q));
    if (q === 0) delete cart[id];
    else cart[id] = q;
    store.set(CART_KEY, cart);
    renderMenu();
    if (drawerOpen()) {
      if (count() === 0) closeDrawer();
      else renderRecap();
    }
  }

  // ---------- Fenêtre de choix (menu : boisson + dessert) ----------
  const chooser = $("#chooser");
  let chooserItem = null;
  let chooserZone = null;

  function openChooser(id, zone) {
    const it = byId[id];
    chooserItem = it;
    chooserZone = zone;
    $("#chooserTitle").textContent = it.nom;
    $("#chooserDesc").textContent = it.desc || "";
    $("#chooserGroups").innerHTML = Object.entries(it.choix)
      .map(
        ([groupe, options], g) => `<fieldset class="choix">
          <legend>${escapeHtml(groupe)}</legend>
          <div class="pills">${options
            .map(
              (o, k) => `<label class="pill">
                <input type="radio" name="g${g}" value="${escapeHtml(o)}" ${k === 0 ? "checked" : ""} />
                <span>${escapeHtml(o)}</span>
              </label>`
            )
            .join("")}</div>
        </fieldset>`
      )
      .join("");
    $("#chooserAdd").textContent = "Ajouter" + (C.afficherPrix ? " · " + prixCourt(it.prix) : "");
    chooser.classList.add("open");
    chooser.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#chooserAdd").focus(), 50);
  }

  function closeChooser() {
    chooser.classList.remove("open");
    chooser.setAttribute("aria-hidden", "true");
    if (!drawerOpen()) document.body.style.overflow = "";
  }

  chooser.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeChooser();
  });

  $("#chooserAdd").addEventListener("click", () => {
    const it = chooserItem;
    const choix = Object.keys(it.choix).map((_, g) => chooser.querySelector(`input[name="g${g}"]:checked`).value);
    const key = [it.id, ...choix].join(SEP);
    if (qtyOf(it.id) < C.quantiteMax) setQty(key, (cart[key] || 0) + 1);
    closeChooser();
    feedback(chooserZone, it.id);
  });

  // Retirer depuis le récap de commande
  $("#recap").addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) setQty(del.dataset.del, (cart[del.dataset.del] || 0) - 1);
  });

  menuEl.addEventListener("click", (e) => {
    const choose = e.target.closest("[data-choose]");
    if (choose) {
      openChooser(choose.dataset.choose, choose.closest("[data-zone]").dataset.zone);
      return;
    }
    const add = e.target.closest("[data-add]");
    const minus = e.target.closest("[data-minus]");
    const btn = add || minus;
    if (!btn) return;
    const zone = btn.closest("[data-zone]").dataset.zone;
    const id = add ? add.dataset.add : minus.dataset.minus;
    setQty(id, (cart[id] || 0) + (add ? 1 : -1));
    feedback(zone, id);
    // garder le focus au même endroit après re-rendu (clavier)
    const scope = `[data-zone="${zone}"] `;
    const next = add
      ? menuEl.querySelector(`${scope}[data-add="${id}"]:not(:disabled)`) || menuEl.querySelector(`${scope}[data-minus="${id}"]`)
      : menuEl.querySelector(`${scope}[data-minus="${id}"]`) || menuEl.querySelector(`${scope}[data-add="${id}"]`);
    if (next) next.focus({ preventScroll: true });
  });

  // ---------- Panneau commande ----------
  const drawer = $("#drawer");
  const drawerOpen = () => drawer.classList.contains("open");

  function openDrawer() {
    renderRecap();
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const saved = store.get("ss_client", null);
    if (saved) {
      for (const k of ["prenom", "tel", "mail", "salle", "pole"]) {
        const el = document.getElementById(k);
        if (el && !el.value && saved[k]) el.value = saved[k];
      }
    }
    setTimeout(() => $("#prenom").focus(), 50);
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    $("#openCart").focus();
  }

  $("#openCart").addEventListener("click", openDrawer);
  drawer.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (chooser.classList.contains("open")) closeChooser();
    else if (drawerOpen()) closeDrawer();
  });

  // ---------- Validation + envoi ----------
  const form = $("#orderForm");

  function validate() {
    const v = (id) => document.getElementById(id).value.trim();
    const checks = {
      prenom: v("prenom").length >= 2,
      tel: /^(\+33|0)[1-9](\d{8})$/.test(v("tel").replace(/[\s.\-]/g, "")),
      mail:
        (!C.mailObligatoire && v("mail") === "") ||
        (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("mail")) &&
          (!C.domaineEcole || v("mail").toLowerCase().endsWith(C.domaineEcole.toLowerCase()))),
      salle: v("salle").length >= 1,
    };
    let firstBad = null;
    for (const [id, ok] of Object.entries(checks)) {
      document.getElementById(id).closest(".field").classList.toggle("error", !ok);
      if (!ok && !firstBad) firstBad = id;
    }
    if (firstBad) document.getElementById(firstBad).focus();
    return !firstBad;
  }

  form.addEventListener("input", (e) => {
    const f = e.target.closest(".field");
    if (f) f.classList.remove("error");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const errBox = $("#formError");
    errBox.classList.remove("show");
    if (form._honey.value) return; // robot
    if (!C.commandesOuvertes || count() === 0) return;
    if (!validate()) return;
    // un double appui ne crée jamais deux commandes
    if (form.dataset.envoye) return;
    form.dataset.envoye = "1";
    $("#submitBtn").disabled = true;

    const client = {
      prenom: form.prenom.value.trim(),
      tel: form.tel.value.trim(),
      mail: form.mail.value.trim(),
      salle: form.salle.value.trim(),
      pole: form.pole.value.trim(),
    };
    const order = {
      id: newOrderId(),
      ...client,
      commentaire: form.commentaire.value.trim(),
      lignes: lines().map((l) => ({ nom: l.nom, q: l.q, prix: l.item.prix })),
      total: total(),
      date: new Date().toISOString(),
    };
    const maintenant = new Date();
    const heure =
      maintenant.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) +
      " à " +
      maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

    // Le mail part en arrière-plan depuis la page de confirmation : le client n'attend pas.
    mettreEnFile("commande-" + order.id, {
      _subject: `🥐 Commande ${order.id} · Salle ${order.salle} · ${order.prenom}`,
      ...(order.mail ? { _replyto: order.mail } : {}),
      "N° commande": order.id,
      "Date": heure,
      "Salle": order.salle + (order.pole ? " (" + order.pole + ")" : ""),
      "Prénom": order.prenom,
      "Téléphone": order.tel,
      "Mail": order.mail || "—",
      "Articles": order.lignes.map((l) => `${l.q} × ${l.nom}`).join(" | "),
      ...(C.afficherPrix ? { "Total à encaisser": euros(order.total) } : {}),
      "Commentaire": order.commentaire || "—",
    });
    store.set("ss_client", client);
    store.set("ss_derniere_commande", order);
    store.remove(CART_KEY);
    location.href = "merci.html?c=" + order.id;
  });

  // Retour arrière depuis la confirmation : la page revient du cache avec l'ancien panier.
  // On la recharge pour repartir d'un panier vide et d'un nouveau bon de commande.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });

  renderMenu();
})();
