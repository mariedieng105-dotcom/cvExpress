/* ============================================================
   CVExpress — Éditeur de CV côté client (prototype)
   Données sauvegardées uniquement dans localStorage.
   ============================================================ */
(() => {
  const STORAGE_KEY = "cvexpress_cv_v1";
  const THEME_KEY = "cvexpress_theme_v1";

  const DEFAULT_DATA = {
    prenom: "Aminata",
    nom: "Diop",
    titre: "Développeuse web junior · React & PHP",
    email: "aminata.diop@exemple.com",
    telephone: "+221 77 000 00 00",
    ville: "Dakar, Sénégal",
    linkedin: "linkedin.com/in/aminata-diop",
    profil: "Jeune diplômée en informatique, spécialisée en développement web. J'ai conçu 3 sites pour des PME locales avec un temps de chargement réduit de 40 %. Je cherche à rejoindre une équipe produit pour monter en compétences sur les architectures modernes.",
    competences: "HTML/CSS, JavaScript, React, PHP, MySQL, Git, Figma, Anglais professionnel",
    langues: "Français : natif · Anglais : B2 · Wolof : courant",
    experiences: [
      {
        poste: "Développeuse web (stage)",
        entreprise: "Studio M2D TECH",
        dates: "Avr. – Sept. 2025",
        bullets: "Refonte du site vitrine d'une PME : +35 % de demandes de devis.\nIntégration d'un tableau de bord React branché sur une API PHP/MySQL."
      }
    ],
    formations: [
      {
        diplome: "Licence en Informatique",
        ecole: "Université Amadou Hampâté Bâ, Dakar",
        dates: "2022 – 2025"
      }
    ]
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const nl2br = (value) => esc(value).replace(/\n/g, "<br>");

  let data = load();
  let theme = localStorage.getItem(THEME_KEY) || "classique";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...structuredClone(DEFAULT_DATA), ...JSON.parse(raw) } : structuredClone(DEFAULT_DATA);
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(THEME_KEY, theme);
    } catch { /* stockage indisponible : on continue sans persistance */ }
  }

  /* ---------- Blocs répétables ---------- */
  function renderRepeatables() {
    const expWrap = $("#experiences");
    expWrap.innerHTML = "";
    data.experiences.forEach((item, index) => {
      const box = document.createElement("div");
      box.className = "repeat-item";
      box.innerHTML = `
        <div class="repeat-head"><span>Expérience ${index + 1}</span>
          <button type="button" class="link-danger" data-remove="experiences" data-index="${index}">Supprimer</button></div>
        <div class="field"><label>Poste</label><input data-group="experiences" data-index="${index}" data-key="poste" value="${esc(item.poste)}" placeholder="Développeuse web"></div>
        <div class="grid-2">
          <div class="field"><label>Entreprise</label><input data-group="experiences" data-index="${index}" data-key="entreprise" value="${esc(item.entreprise)}" placeholder="Nom de l'entreprise"></div>
          <div class="field"><label>Dates</label><input data-group="experiences" data-index="${index}" data-key="dates" value="${esc(item.dates)}" placeholder="2024 – 2025"></div>
        </div>
        <div class="field"><label>Réalisations (une par ligne)</label><textarea data-group="experiences" data-index="${index}" data-key="bullets" placeholder="Ex. : +20 % de conversions grâce à...">${esc(item.bullets)}</textarea></div>`;
      expWrap.appendChild(box);
    });

    const formWrap = $("#formations");
    formWrap.innerHTML = "";
    data.formations.forEach((item, index) => {
      const box = document.createElement("div");
      box.className = "repeat-item";
      box.innerHTML = `
        <div class="repeat-head"><span>Formation ${index + 1}</span>
          <button type="button" class="link-danger" data-remove="formations" data-index="${index}">Supprimer</button></div>
        <div class="field"><label>Diplôme</label><input data-group="formations" data-index="${index}" data-key="diplome" value="${esc(item.diplome)}" placeholder="Licence en Informatique"></div>
        <div class="grid-2">
          <div class="field"><label>Établissement</label><input data-group="formations" data-index="${index}" data-key="ecole" value="${esc(item.ecole)}" placeholder="Université, école..."></div>
          <div class="field"><label>Dates</label><input data-group="formations" data-index="${index}" data-key="dates" value="${esc(item.dates)}" placeholder="2022 – 2025"></div>
        </div>`;
      formWrap.appendChild(box);
    });
  }

  function bindRepeatables() {
    document.addEventListener("input", (e) => {
      const t = e.target;
      if (t.dataset.group) {
        data[t.dataset.group][Number(t.dataset.index)][t.dataset.key] = t.value;
        renderPreview();
        save();
      } else if (t.name && t.name in data) {
        data[t.name] = t.value;
        renderPreview();
        save();
      }
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove]");
      if (!btn) return;
      data[btn.dataset.remove].splice(Number(btn.dataset.index), 1);
      renderRepeatables();
      renderPreview();
      save();
    });

    $("#add-experience").addEventListener("click", () => {
      data.experiences.push({ poste: "", entreprise: "", dates: "", bullets: "" });
      renderRepeatables(); save();
    });
    $("#add-formation").addEventListener("click", () => {
      data.formations.push({ diplome: "", ecole: "", dates: "" });
      renderRepeatables(); save();
    });
  }

  /* ---------- Rendu de l'aperçu ---------- */
  function renderPreview() {
    const sheet = $("#cv-preview");
    sheet.dataset.theme = theme;

    const contact = [
      data.email, data.telephone, data.ville, data.linkedin
    ].filter(Boolean).map(esc).join(" <span aria-hidden='true'>·</span> ");

    const experiences = data.experiences
      .filter((x) => x.poste || x.entreprise || x.bullets)
      .map((x) => {
        const bullets = x.bullets.split("\n").map((l) => l.trim()).filter(Boolean);
        return `<div class="cv-entry">
          <div class="cv-entry-head"><span>${esc(x.poste || "Poste")}</span><span>${esc(x.dates)}</span></div>
          <div class="cv-entry-sub">${esc(x.entreprise)}</div>
          ${bullets.length ? `<ul>${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
        </div>`;
      }).join("");

    const formations = data.formations
      .filter((f) => f.diplome || f.ecole)
      .map((f) => `<div class="cv-entry">
        <div class="cv-entry-head"><span>${esc(f.diplome || "Diplôme")}</span><span>${esc(f.dates)}</span></div>
        <div class="cv-entry-sub">${esc(f.ecole)}</div>
      </div>`).join("");

    const skills = data.competences.split(",")
      .map((s) => s.trim()).filter(Boolean)
      .map((s) => `<span class="cv-skill">${esc(s)}</span>`).join("");

    sheet.innerHTML = `
      <header>
        <h1 class="cv-name">${esc(`${data.prenom} ${data.nom}`.trim()) || "Votre nom"}</h1>
        <div class="cv-title">${esc(data.titre) || "Votre titre professionnel"}</div>
        <div class="cv-contact">${contact || "Vos coordonnées apparaîtront ici"}</div>
      </header>
      ${data.profil ? `<section><h3>Profil</h3><p>${nl2br(data.profil)}</p></section>` : ""}
      <section><h3>Expérience professionnelle</h3>${experiences || '<p class="cv-empty">Ajoutez vos expériences ou projets.</p>'}</section>
      <section><h3>Formation</h3>${formations || '<p class="cv-empty">Ajoutez vos formations.</p>'}</section>
      ${skills ? `<section><h3>Compétences</h3><div class="cv-skills">${skills}</div></section>` : ""}
      ${data.langues ? `<section><h3>Langues</h3><p>${esc(data.langues)}</p></section>` : ""}`;
  }

  /* ---------- Score ATS (indicatif, côté client) ---------- */
  function renderAts() {
    const checks = [
      { ok: !!(data.prenom.trim() && data.nom.trim()), label: "Nom et prénom présents" },
      { ok: !!(data.email.trim() && data.telephone.trim()), label: "Coordonnées complètes (e-mail + téléphone)" },
      { ok: data.titre.trim().length >= 8, label: "Titre professionnel explicite" },
      { ok: data.profil.trim().length >= 60, label: "Profil rédigé (au moins 60 caractères)" },
      { ok: data.experiences.some((x) => x.poste.trim()), label: "Au moins une expérience ou un stage" },
      { ok: /\d/.test(data.experiences.map((x) => x.bullets).join(" ")), label: "Résultats chiffrés dans les expériences" },
      { ok: data.competences.split(",").filter((s) => s.trim()).length >= 4, label: "4 compétences clés minimum" },
      { ok: data.formations.some((f) => f.diplome.trim()), label: "Formation renseignée" }
    ];
    const score = Math.round(checks.filter((c) => c.ok).length / checks.length * 100);
    $("#ats-score").textContent = `${score} %`;
    $("#ats-bar").style.width = `${score}%`;
    $("#ats-list").innerHTML = checks.map((c) =>
      `<li class="${c.ok ? "ok" : "missing"}">${c.ok ? "✓" : "○"} ${c.label}</li>`).join("");
  }

  /* ---------- Init ---------- */
  function fillForm() {
    Object.keys(DEFAULT_DATA).forEach((key) => {
      const el = document.querySelector(`[name="${key}"]`);
      if (el && typeof data[key] === "string") el.value = data[key];
    });
  }

  function setTheme(next) {
    theme = next;
    document.querySelectorAll(".theme-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.theme === theme));
    renderPreview();
    save();
  }

  function refresh() { renderPreview(); renderAts(); }

  fillForm();
  renderRepeatables();
  bindRepeatables();
  setTheme(theme);
  refresh();

  /* ---------- Déverrouillage de l'export PDF après paiement ---------- */
  const UNLOCK_KEY = "cvexpress_unlocked_v1";

  function enableExport(mode) {
    const btn = document.getElementById("print-btn");
    if (btn) btn.style.display = "inline-flex";
    const paid = document.getElementById("paid-notice");
    const demo = document.getElementById("demo-notice");
    if (paid) paid.style.display = mode === "paid" ? "block" : "none";
    if (demo) demo.style.display = mode === "demo" ? "block" : "none";
    if (btn && mode === "demo") btn.textContent = "Exporter en PDF (démo)";
  }

  async function verifyOrder(orderId) {
    try {
      const res = await fetch(`/.netlify/functions/check-order?order=${encodeURIComponent(orderId)}`);
      const body = await res.json();
      if (body.unlocked) {
        localStorage.setItem(UNLOCK_KEY, orderId);
        enableExport("paid");
      } else {
        const paid = document.getElementById("paid-notice");
        if (paid) {
          paid.className = "notice error";
          paid.innerHTML = "<strong>Paiement non confirmé.</strong> Si tu viens de payer, attends quelques secondes puis recharge cette page, ou contacte le support avec ton identifiant de commande.";
          paid.style.display = "block";
        }
      }
    } catch {
      const paid = document.getElementById("paid-notice");
      if (paid) {
        paid.className = "notice info";
        paid.innerHTML = "<strong>Vérification indisponible en local.</strong> Déploie le site sur Netlify (avec les variables Supabase) pour activer le déverrouillage automatique, ou utilise <a href='?unlocked=demo'>le mode démo</a>.";
        paid.style.display = "block";
      }
    }
  }

  const params = new URLSearchParams(location.search);
  if (params.get("order")) {
    verifyOrder(params.get("order"));
  } else if (params.get("unlocked") === "demo") {
    enableExport("demo");
  } else if (localStorage.getItem(UNLOCK_KEY)) {
    enableExport("paid");
  }

  document.querySelectorAll(".theme-btn").forEach((b) =>
    b.addEventListener("click", () => setTheme(b.dataset.theme)));

  $("#checkout-link").addEventListener("click", () => { save(); refresh(); });
  $("#print-btn").addEventListener("click", () => window.print());
})();
