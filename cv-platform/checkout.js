/* ============================================================
   Configuration du checkout V1
   ------------------------------------------------------------
   1) waveUrl : ton lien de caisse Wave (montant saisi par l'acheteur).
   2) lemonSqueezyUrl : colle ici le lien de ton produit Lemon Squeezy
      (ex. https://ton-compte.lemonsqueezy.com/buy/xxxxxxxx) une fois créé.
      Tant qu'il est vide, le bouton affiche une explication au lieu d'un lien mort.
   ============================================================ */
const CONFIG = {
  waveUrl: "https://pay.wave.com/m/M_sn_1fdc9XL-U9FT/c/sn/",
  waveAmount: "3 000 FCFA",
  lemonSqueezyUrl: "", // ← À RENSEIGNER
  euroAmount: "5 €"
};

(() => {
  const waveBtn = document.getElementById("wave-pay-btn");
  const lemonBtn = document.getElementById("lemon-btn");
  const lemonNotice = document.getElementById("lemon-notice");
  const waveNotice = document.getElementById("wave-notice");

  if (waveBtn) waveBtn.href = CONFIG.waveUrl;
  document.getElementById("wave-amount").textContent = CONFIG.waveAmount;

  function showNotice(el, type, html) {
    el.className = `notice show ${type}`;
    el.innerHTML = html;
  }

  function getOrCreateOrderId() {
    try {
      const existing = localStorage.getItem("cvexpress_order_id");
      if (existing) return existing;
      const bytes = new Uint8Array(12);
      crypto.getRandomValues(bytes);
      const id = "cvx_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("cvexpress_order_id", id);
      return id;
    } catch {
      return "cvx_" + Date.now().toString(36);
    }
  }

  lemonBtn.addEventListener("click", () => {
    if (!CONFIG.lemonSqueezyUrl) {
      showNotice(lemonNotice, "info",
        "<strong>Lien Lemon Squeezy à configurer.</strong> Crée ton produit (Pack Complet, 5 €) dans Lemon Squeezy, puis colle son URL de paiement dans <code>CONFIG.lemonSqueezyUrl</code> en haut de <code>checkout.js</code>.");
      return;
    }
    // L'identifiant est renvoyé par Lemon Squeezy dans meta.custom_data du webhook
    const url = new URL(CONFIG.lemonSqueezyUrl);
    url.searchParams.set("checkout_data[custom][order_id]", getOrCreateOrderId());
    window.location.href = url.toString();
  });

  const manualForm = document.getElementById("wave-manual-form");
  document.getElementById("wave-submit-btn").addEventListener("click", () => {
    if (!manualForm.reportValidity()) return;
    const record = {
      email: document.getElementById("wf-email").value.trim(),
      phone: document.getElementById("wf-phone").value.trim(),
      reference: document.getElementById("wf-ref").value.trim(),
      amount: CONFIG.waveAmount,
      createdAt: new Date().toISOString(),
      status: "en_attente_validation"
    };
    try {
      const list = JSON.parse(localStorage.getItem("cvexpress_orders_v1") || "[]");
      list.push(record);
      localStorage.setItem("cvexpress_orders_v1", JSON.stringify(list));
    } catch { /* stockage indisponible */ }
    showNotice(waveNotice, "ok",
      "<strong>Demande enregistrée.</strong> Vérifie la transaction dans ton app Wave, puis envoie le PDF au client. " +
      "En V2, cette étape sera automatisée par le webhook Wave Business.");
    manualForm.reset();
  });

  document.getElementById("recover-btn").addEventListener("click", () => {
    const id = document.getElementById("recover-id").value.trim();
    if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) {
      showNotice(lemonNotice, "error", "<strong>Identifiant invalide.</strong> Vérifie le code reçu par e-mail.");
      return;
    }
    window.location.href = `index.html?order=${encodeURIComponent(id)}`;
  });
})();
