(function () {
  const { C, store, escapeHtml, mettreEnFile, envoyerFile } = window.SS;
  const lots = C.roulette.lots;
  const n = lots.length;
  const seg = 360 / n;
  const cx = 200,
    cy = 200,
    r = 176;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);

  const order = store.get("ss_derniere_commande", null);
  const INSTA_KEY = "ss_insta_ok_v2"; // v2 : l'ancien déblocage (au simple clic) ne compte plus
  const PARTI_KEY = "ss_insta_parti";
  const ABSENCE_MIN = 4000; // temps minimum passé hors de la page (sur Instagram) pour débloquer
  const spunKey = order ? "ss_roulette_" + order.id : null;

  // ---------- Dessin de la roue ----------
  const palette = ["#1f4aa8", "#a9cdf2", "#12306f", "#78a9e4"];
  const sombre = (c) => c === "#1f4aa8" || c === "#12306f";
  const point = (deg, rad) => {
    const a = (deg * Math.PI) / 180;
    return [cx + rad * Math.sin(a), cy - rad * Math.cos(a)];
  };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  const rim = $("#rim");
  el("circle", { cx, cy, r: 198, fill: "#e9f2fc", stroke: "#12306f", "stroke-width": 3 }, rim);
  el("circle", { cx, cy, r: 186, fill: "#12306f" }, rim);
  const bulbs = el("g", {}, rim);
  for (let i = 0; i < 24; i++) {
    const [x, y] = point(i * 15, 192);
    el("circle", { cx: x, cy: y, r: 4.2, class: "bulb" }, bulbs);
  }

  const wheel = $("#wheel");
  lots.forEach((lot, i) => {
    const a0 = i * seg,
      a1 = (i + 1) * seg;
    const [x0, y0] = point(a0, r);
    const [x1, y1] = point(a1, r);
    let fill = palette[i % palette.length];
    if (!lot.gagnant) fill = "#eef3f9";
    el("path", { d: `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${seg > 180 ? 1 : 0} 1 ${x1},${y1} Z`, fill, stroke: "#12306f", "stroke-width": 2 }, wheel);

    const mid = a0 + seg / 2;
    const g = el("g", { transform: `rotate(${mid} ${cx} ${cy})` }, wheel);
    const tx = cx,
      ty = cy - r * 0.67;
    const t = el(
      "text",
      {
        x: tx,
        y: ty,
        transform: `rotate(-90 ${tx} ${ty})`,
        "text-anchor": "middle",
        "dominant-baseline": "central",
        fill: sombre(fill) ? "#ffffff" : "#12306f",
        "font-family": "'Bebas Neue', 'Arial Narrow', sans-serif",
        "font-size": lot.label.length > 11 ? 21 : lot.label.length > 8 ? 23 : 27,
        "letter-spacing": "1",
      },
      g
    );
    t.textContent = lot.label.toUpperCase();
  });
  el("circle", { cx, cy, r: 62, fill: "#12306f" }, wheel);

  // ---------- Tirage pondéré (aléatoire cryptographique) ----------
  function draw() {
    const totalPoids = lots.reduce((s, l) => s + Math.max(0, l.poids), 0);
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    let x = (buf[0] / 2 ** 32) * totalPoids;
    for (let i = 0; i < n; i++) {
      x -= Math.max(0, lots[i].poids);
      if (x < 0) return i;
    }
    return n - 1;
  }

  // ---------- Verrou Instagram ----------
  const zone = $("#zone");
  const spinBtn = $("#spinBtn");
  const lockMsg = $("#lockMsg");
  const gate = $("#gate");
  $("#handle").textContent = C.instagramPseudo;
  $("#instaBtn").href = C.instagram;

  function unlock() {
    gate.classList.add("done");
    $("#gateText").innerHTML = "Merci pour l'abonnement à <strong>" + escapeHtml(C.instagramPseudo) + "</strong> ! La roulette est débloquée.";
    $("#instaBtn").querySelector("span").textContent = "Voir le compte Instagram";
    refresh();
  }

  function refresh() {
    const instaOk = store.get(INSTA_KEY, false);
    const already = spunKey ? store.get(spunKey, null) : null;
    let msg = "";
    let can = false;
    if (!order) msg = "Passez d'abord une commande pour gagner un tour.";
    else if (!instaOk) msg = "Roulette verrouillée : abonnez-vous d'abord.";
    else if (already && C.roulette.unTourParCommande) msg = "Vous avez déjà joué pour la commande #" + order.id + ".";
    else can = true;
    zone.classList.toggle("locked", !can && !already);
    spinBtn.disabled = !can;
    lockMsg.textContent = msg;
    lockMsg.hidden = !msg;
    if (already) showResult(already, false);
    if (!order) {
      $("#gate").hidden = true;
      $("#intro").innerHTML = 'Un tour par commande. <a href="./">Commander maintenant</a>';
    }
  }

  // On ne peut pas lire l'abonnement Instagram. On vérifie donc que le client
  // a vraiment quitté la page pour Instagram, et qu'il y est resté quelques secondes.
  let clique = false;
  const gateText = $("#gateText");

  $("#instaBtn").addEventListener("click", () => {
    if (store.get(INSTA_KEY, false)) return;
    clique = true;
    store.remove(PARTI_KEY);
    gateText.innerHTML =
      "Abonnez-vous à <strong>" + escapeHtml(C.instagramPseudo) + "</strong>, puis revenez ici : la roulette se débloque à votre retour.";
  });

  function depart() {
    if (clique && !store.get(INSTA_KEY, false)) store.set(PARTI_KEY, Date.now());
  }

  function retour() {
    const parti = store.get(PARTI_KEY, null);
    if (!parti || store.get(INSTA_KEY, false) || document.hidden) return;
    store.remove(PARTI_KEY);
    if (Date.now() - parti >= ABSENCE_MIN) {
      store.set(INSTA_KEY, true);
      unlock();
    } else {
      gateText.innerHTML =
        "Retour un peu rapide ! Abonnez-vous à <strong>" + escapeHtml(C.instagramPseudo) + "</strong> sur Instagram, puis revenez ici.";
    }
  }

  document.addEventListener("visibilitychange", () => (document.hidden ? depart() : retour()));
  window.addEventListener("pagehide", depart); // Instagram ouvert dans le même onglet
  window.addEventListener("pageshow", retour); // retour arrière depuis Instagram

  if (store.get(INSTA_KEY, false)) unlock();
  else {
    refresh();
    retour();
  }

  // ---------- Tour de roue ----------
  let rotation = 0;
  spinBtn.addEventListener("click", () => {
    if (spinBtn.disabled) return;
    spinBtn.disabled = true;
    const i = draw();
    const jitter = (Math.random() - 0.5) * seg * 0.7;
    const target = 360 - (i * seg + seg / 2) + jitter;
    const current = ((rotation % 360) + 360) % 360;
    rotation += 360 * 6 + ((target - current + 360) % 360);
    zone.classList.add("spinning");
    wheel.style.transform = `rotate(${rotation}deg)`;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(
      () => {
        zone.classList.remove("spinning");
        const res = { label: lots[i].label, gagnant: !!lots[i].gagnant, date: new Date().toISOString() };
        store.set(spunKey, res);
        lockMsg.textContent = "Vous avez déjà joué pour la commande #" + order.id + ".";
        lockMsg.hidden = false;
        showResult(res, true);
        if (res.gagnant) {
          mettreEnFile("gain-" + order.id, {
            _subject: `🎡 Roulette : ${res.label} pour la commande ${order.id} · Salle ${order.salle}`,
            "N° commande": order.id,
            "Gain": res.label,
            "Salle": order.salle + (order.pole ? " (" + order.pole + ")" : ""),
            "Prénom": order.prenom,
            "Téléphone": order.tel,
            "Mail": order.mail || "—",
          });
          envoyerFile();
        }
      },
      reduced ? 200 : 5400
    );
  });

  function showResult(res, animate) {
    const box = $("#result");
    if (res.gagnant) {
      box.className = "result show ice-block";
      box.innerHTML = `<h2 class="ice">Gagné : ${escapeHtml(res.label)}</h2><p>C'est offert ! On l'ajoute à votre livraison${order ? " (commande #" + escapeHtml(order.id) + ")" : ""}.</p>`;
      if (animate) snow();
    } else {
      box.className = "result show perdu";
      box.innerHTML = '<h2 class="ice">Pas cette fois</h2><p>Retentez votre chance à votre prochaine commande.</p>';
    }
  }

  function snow() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = $("#snow");
    for (let k = 0; k < 70; k++) {
      const s = document.createElement("span");
      s.textContent = "❄";
      s.style.left = Math.random() * 100 + "vw";
      s.style.fontSize = 10 + Math.random() * 18 + "px";
      s.style.opacity = 0.5 + Math.random() * 0.5;
      s.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
      s.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
      s.style.animationDelay = Math.random() * 0.8 + "s";
      host.appendChild(s);
    }
    setTimeout(() => (host.innerHTML = ""), 6500);
  }
})();
