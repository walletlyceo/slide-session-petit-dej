(function () {
  const { C, store, euros, escapeHtml, newOrderId, allItems, sendMail } = window.SS;
  const CART_KEY = "ss_panier";
  const byId = Object.fromEntries(allItems().map((i) => [i.id, i]));

  // Panier : { idArticle: quantité }, nettoyé des articles retirés du menu
  let cart = store.get(CART_KEY, {});
  for (const id of Object.keys(cart)) {
    if (!byId[id] || !byId[id].dispo || cart[id] <= 0) delete cart[id];
  }

  const $ = (s) => document.querySelector(s);
  const menuEl = $("#menu");

  $("#ribbon").textContent = C.commandesOuvertes ? "Livraison directe dans votre salle" : "Commandes fermées pour aujourd'hui";
  $("#note").textContent = C.afficherPrix ? C.noteLivraison : "";
  if (C.domaineEcole) $("#mailErr").textContent = "Utilisez votre mail de l'école (se terminant par " + C.domaineEcole + ").";

  // "1,50 €" -> "1,50 €", "2,00 €" -> "2 €" (comme sur la carte papier)
  const prixCourt = (n) => (Number.isInteger(n) ? n + " €" : euros(n));

  function control(it) {
    const q = cart[it.id] || 0;
    const nom = escapeHtml(it.nom);
    if (!it.dispo) return '<span class="badge-epuise">Épuisé</span>';
    if (!C.commandesOuvertes) return "";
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

    const star = allItems().find((i) => i.star && i.dispo);
    if (star) {
      const q = cart[star.id] || 0;
      html += `<section class="star" aria-label="La star du menu">
          <div class="star-kicker">La star du menu</div>
          <h2 class="ice">${escapeHtml(star.nom).replace(" ", "<br />")}</h2>
          ${C.afficherPrix ? `<div class="bubble">${prixCourt(star.prix)}</div>` : ""}
          ${
            C.commandesOuvertes
              ? `<div class="star-action">${
                  q === 0
                    ? `<button class="btn glace" type="button" data-add="${star.id}">Ajouter un ${escapeHtml(star.nom)}</button>`
                    : `<div class="row" style="justify-content:center">${control(star)}</div>`
                }</div>`
              : ""
          }
        </section>`;
    }

    html += '<section class="board ice-block">';
    for (const cat of C.menu) {
      html += `<h2>${escapeHtml(cat.categorie)}</h2>`;
      for (const it of cat.items) {
        html += `<div class="row${it.dispo ? "" : " epuise"}">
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
    html += "</section>";
    menuEl.innerHTML = html;
    renderCartBar();
  }

  function lines() {
    return Object.entries(cart).map(([id, q]) => ({ item: byId[id], q }));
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
      .map((l) => `<li><span>${l.q} × ${escapeHtml(l.item.nom)}</span>${C.afficherPrix ? `<span>${euros(l.item.prix * l.q)}</span>` : ""}</li>`)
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

  menuEl.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    const minus = e.target.closest("[data-minus]");
    if (add) {
      const id = add.dataset.add;
      setQty(id, (cart[id] || 0) + 1);
      // garder le focus sur le stepper après re-rendu
      const next = menuEl.querySelector(`[data-add="${id}"]`);
      if (next && !next.disabled) next.focus();
    } else if (minus) {
      const id = minus.dataset.minus;
      setQty(id, (cart[id] || 0) - 1);
      const next = menuEl.querySelector(`[data-minus="${id}"]`) || menuEl.querySelector(`[data-add="${id}"]`);
      if (next) next.focus();
    }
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
    if (e.key === "Escape" && drawerOpen()) closeDrawer();
  });

  // ---------- Validation + envoi ----------
  const form = $("#orderForm");

  function validate() {
    const v = (id) => document.getElementById(id).value.trim();
    const checks = {
      prenom: v("prenom").length >= 2,
      tel: /^(\+33|0)[1-9](\d{8})$/.test(v("tel").replace(/[\s.\-]/g, "")),
      mail:
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("mail")) &&
        (!C.domaineEcole || v("mail").toLowerCase().endsWith(C.domaineEcole.toLowerCase())),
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

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = $("#formError");
    errBox.classList.remove("show");
    if (form._honey.value) return; // robot
    if (!C.commandesOuvertes || count() === 0) return;
    if (!validate()) return;

    const btn = $("#submitBtn");
    btn.disabled = true;
    btn.textContent = "Envoi en cours…";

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
      lignes: lines().map((l) => ({ nom: l.item.nom, q: l.q, prix: l.item.prix })),
      total: total(),
      date: new Date().toISOString(),
    };
    const heure = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

    try {
      const res = await sendMail({
        _subject: `🥐 Commande ${order.id} · Salle ${order.salle} · ${order.prenom}`,
        _replyto: order.mail,
        "N° commande": order.id,
        "Heure": heure,
        "Salle": order.salle + (order.pole ? " (" + order.pole + ")" : ""),
        "Prénom": order.prenom,
        "Téléphone": order.tel,
        "Mail école": order.mail,
        "Articles": order.lignes.map((l) => `${l.q} × ${l.nom}`).join(" | "),
        ...(C.afficherPrix ? { "Total à encaisser": euros(order.total) } : {}),
        "Commentaire": order.commentaire || "—",
      });
      if (!res.ok) {
        throw new Error("La commande en ligne n'est pas encore activée. Passez au stand, on s'occupe de vous !");
      }
      store.set("ss_client", client);
      store.set("ss_derniere_commande", order);
      store.remove(CART_KEY);
      location.href = "merci.html?c=" + order.id;
    } catch (err) {
      errBox.textContent = err.message.startsWith("La commande")
        ? err.message
        : "La commande n'est pas partie (" + err.message + "). Vérifiez votre connexion et réessayez.";
      errBox.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Envoyer ma commande";
    }
  });

  renderMenu();
})();
