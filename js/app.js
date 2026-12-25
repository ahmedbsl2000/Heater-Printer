/* HeatPrint DZ — boutique, panier, calculateur, académie et formulaire de commande */
(function () {
  "use strict";

  const BASE = {
    siteName: "HeatPrint DZ", tagline: "Boutique de personnalisation & impression",
    heroTitle: "Choisissez un design. On l'imprime pour vous.",
    heroText: "T-shirts, mugs, cadeaux personnalisés et packs entreprise. Parcourez plus de 20 000 designs, ajoutez au panier, calculez votre prix et commandez en quelques clics.",
    phone: "0550 00 00 00", whatsapp: "213550000000", email: "contact@heatprint-dz.com", address: "Alger, Algérie",
    hours: "Dim – Jeu : 09h00 – 18h00", currency: "DA",
    services: [], products: [], pricing: [], promos: [], templates: [], calc: { expressPct: 20, designFee: 1500, designFreeFrom: 20, deliveryFee: 600, freeDeliveryFrom: 7900, tiers: [{ min: 50, discount: 15 }, { min: 200, discount: 25 }, { min: 500, discount: 35 }] },
    enterpriseTiers: [], enterpriseFeatures: [], proFeatures: [], business: { title: "", text: "", facts: [], steps: [] }, resources: [], footerText: ""
  };
  const CATALOG = window.HP_CATALOGUE || {};
  const DEFAULT_CALC = BASE.calc;

  const LOCAL_KEY = "hp_local_requests";
  const CART_KEY = "hp_cart";
  let settings = Object.assign({}, BASE, CATALOG, { calc: Object.assign({}, DEFAULT_CALC, CATALOG.calc || {}) });
  let selectedFiles = [];
  let cart = [];
  const shop = { cat: "Tous", q: "", limit: 16 };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
  const num = (v) => { const n = parseFloat(String(v ?? "").replace(/[^\d.,]/g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
  const arr = (v, fallback) => (Array.isArray(v) && v.length ? v : fallback);

  /* ---------- Load settings ---------- */
  async function loadConfig() {
    try {
      const res = await fetch("/api/config", { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error("no api");
      const data = await res.json();
      if (data && data.settings) settings = Object.assign({}, settings, data.settings, { calc: Object.assign({}, DEFAULT_CALC, data.settings.calc || {}) });
    } catch {
      // Pas de backend (aperçu statique) : on reprend les réglages enregistrés en mode local par l'admin.
      try {
        const ls = JSON.parse(localStorage.getItem("hp_local_settings") || "null");
        if (ls && typeof ls === "object") settings = Object.assign({}, settings, ls, { calc: Object.assign({}, DEFAULT_CALC, ls.calc || {}) });
      } catch {}
    }
    if (!Array.isArray(settings.templates) || !settings.templates.length) settings.templates = CATALOG.templates || [];
    if (!Array.isArray(settings.products) || !settings.products.length) settings.products = CATALOG.products || [];
    if (!Array.isArray(settings.promos) || !settings.promos.length) settings.promos = CATALOG.promos || [];
    if (!Array.isArray(settings.resources) || !settings.resources.length) settings.resources = CATALOG.resources || [];
    if (!settings.business || !Array.isArray(settings.business.steps) || !settings.business.steps.length) settings.business = CATALOG.business || BASE.business;
    applySettings();
  }

  function applySettings() {
    const s = settings;
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    set("brandName", s.siteName); set("brandName2", s.siteName); set("brandName3", s.siteName);
    set("brandTagline", s.tagline);
    set("heroTitle", s.heroTitle); set("heroText", s.heroText);
    set("enterpriseTitle", s.enterpriseTitle); set("enterpriseText", s.enterpriseText);
    set("footerText", s.footerText);

    // Coordonnées : listes (plusieurs numéros / emails) avec repli sur les anciens champs uniques.
    const toList = (list, single) => {
      const a = (Array.isArray(list) ? list : []).map((v) => String(v ?? "").trim()).filter(Boolean);
      if (a.length) return a;
      return single ? [String(single).trim()].filter(Boolean) : [];
    };
    const phones = toList(s.phones, s.phone), was = toList(s.whatsapps, s.whatsapp), emails = toList(s.emails, s.email);
    const telHref = (v) => "tel:" + String(v).replace(/[^\d+]/g, "");
    const listEl = $("#contactList");
    if (listEl) {
      const row = (icon, label, inner) => `<li><span class="ci">${icon}</span><div><small>${label}</small>${inner}</div></li>`;
      listEl.innerHTML = [
        phones.length ? row("📞", "Téléphone", phones.map((v) => `<a href="${esc(telHref(v))}">${esc(v)}</a>`).join("<br>")) : "",
        was.length ? row("💬", "WhatsApp", was.map((v) => { const d = String(v).replace(/\D/g, ""); return `<a href="https://wa.me/${d}" target="_blank" rel="noopener">+${d}</a>`; }).join("<br>")) : "",
        emails.length ? row("✉️", "Email", emails.map((v) => `<a href="mailto:${esc(v)}">${esc(v)}</a>`).join("<br>")) : "",
        s.address ? row("📍", "Adresse", `<span>${esc(s.address)}</span>`) : "",
        s.hours ? row("🕘", "Horaires", `<span>${esc(s.hours)}</span>`) : ""
      ].join("");
    }
    const footP = $("#footerPhones"), footE = $("#footerEmails");
    if (footP) footP.innerHTML = phones.length ? phones.map((v) => `<a href="${esc(telHref(v))}">${esc(v)}</a>`).join("<br>") : "—";
    if (footE) footE.innerHTML = emails.length ? emails.map((v) => `<a href="mailto:${esc(v)}">${esc(v)}</a>`).join("<br>") : "—";
    set("footerAddress", s.address); set("footerHours", s.hours);
    document.title = s.siteName + " — " + s.tagline;

    // Services (utilisés pour le menu du formulaire)
    const sel = $("#f-service");
    if (sel && Array.isArray(s.services) && s.services.length) {
      const current = sel.value;
      sel.innerHTML = s.services.map((sv) => `<option>${esc(sv.title)}</option>`).join("") + "<option>Autre / je ne sais pas encore</option>";
      if (current && Array.from(sel.options).some((o) => o.value === current)) sel.value = current;
    }

    renderShopCats();
    renderShop();
    renderPromos();
    renderProducts();
    renderPricing();
    renderEnterprise();
    renderCalc();
    renderBusiness();
    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Boutique ---------- */
  function templates() { return Array.isArray(settings.templates) ? settings.templates : []; }
  function tplPrice(t) { const p = num(t.price); return p > 0 ? p : 1900; }

  function renderShopCats() {
    const box = $("#shopCats"); if (!box) return;
    const counts = new Map();
    templates().forEach((t) => counts.set(t.category || "Autres", (counts.get(t.category || "Autres") || 0) + 1));
    const cats = ["Tous", ...Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, "fr"))];
    box.innerHTML = cats.map((c) => `<button type="button" class="chip ${shop.cat === c ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}${c === "Tous" ? "" : ` <small>${counts.get(c)}</small>`}</button>`).join("");
  }

  function filteredTemplates() {
    const q = shop.q.toLowerCase().trim();
    return templates().filter((t) => {
      if (shop.cat !== "Tous" && (t.category || "Autres") !== shop.cat) return false;
      if (q && !`${t.title} ${t.category || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function renderShop() {
    const grid = $("#shopGrid"); if (!grid) return;
    const list = filteredTemplates();
    const shown = list.slice(0, shop.limit);
    grid.innerHTML = shown.length ? shown.map((t) => `
      <article class="tpl-card reveal in">
        <button type="button" class="tpl-img" data-view="${esc(t.id)}" aria-label="Voir ${esc(t.title)}">
          <img src="${esc(t.img)}" alt="${esc(t.title)}" loading="lazy" width="560" height="560">
          ${t.tag ? `<span class="tpl-tag">${esc(t.tag)}</span>` : ""}
        </button>
        <div class="tpl-body">
          <span class="tpl-cat">${esc(t.category || "Design")}</span>
          <h3>${esc(t.title)}</h3>
          <div class="tpl-foot">
            <div class="tpl-price"><strong>${fmt(tplPrice(t))} DA</strong><small>t-shirt inclus</small></div>
            <button type="button" class="btn btn-dark btn-sm" data-add-tpl="${esc(t.id)}">+ Panier</button>
          </div>
        </div>
      </article>`).join("") : `<div class="empty-box">Aucun design ne correspond à votre recherche. Essayez un autre mot ou une autre catégorie.</div>`;
    const count = $("#shopCount");
    if (count) count.textContent = `${list.length} design${list.length > 1 ? "s" : ""}`;
    const more = $("#shopMore");
    if (more) { more.hidden = list.length <= shop.limit; more.textContent = `Afficher plus de designs (${Math.max(0, list.length - shop.limit)} restants)`; }
  }

  function openTemplate(id) {
    const t = templates().find((x) => x.id === id); if (!t) return;
    const body = $("#tplModalBody"), modal = $("#tplModal"); if (!body || !modal) return;
    body.innerHTML = `
      <div class="tpl-modal-grid">
        <img src="${esc(t.img)}" alt="${esc(t.title)}" width="560" height="560">
        <div>
          <span class="tpl-cat">${esc(t.category || "Design")}</span>
          <h3>${esc(t.title)}</h3>
          <p class="muted">Impression sur t-shirt, mug, tote bag, casquette ou sweat. Vous pouvez aussi envoyer votre propre visuel.</p>
          <div class="tpl-price big"><strong>${fmt(tplPrice(t))} DA</strong><small>à partir de · t-shirt inclus</small></div>
          <button type="button" class="btn btn-primary btn-lg" data-add-tpl="${esc(t.id)}">Ajouter au panier</button>
          <button type="button" class="btn btn-outline" data-close-tpl>Fermer</button>
        </div>
      </div>`;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
  }
  function closeTemplate() {
    const modal = $("#tplModal"); if (modal) modal.hidden = true;
    if (!("hidden" in ($("#cartDrawer") || {})) || $("#cartDrawer").hidden) document.body.classList.remove("no-scroll");
  }

  /* ---------- Promos ---------- */
  function renderPromos() {
    const grid = $("#promosGrid"); if (!grid) return;
    const promos = arr(settings.promos, CATALOG.promos || []);
    grid.innerHTML = promos.map((p) => {
      const price = num(p.price), old = num(p.oldPrice);
      const pct = old > price && old > 0 ? Math.round((1 - price / old) * 100) : 0;
      return `<article class="promo-card reveal in">
        <div class="promo-top">
          <span class="promo-badge">${esc(p.badge || "PROMO")}</span>
          ${pct ? `<span class="promo-pct">−${pct}%</span>` : ""}
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.text || "")}</p>
        <ul class="promo-list">${(p.includes || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <div class="promo-foot">
          <div class="promo-price">${old ? `<s>${fmt(old)} DA</s>` : ""}<strong>${esc(p.price)}${/\d/.test(String(p.price)) ? " DA" : ""}</strong></div>
          <button type="button" class="btn btn-primary" data-add-promo="${esc(p.id)}">Ajouter au panier</button>
        </div>
      </article>`;
    }).join("");
  }

  /* ---------- Produits ---------- */
  function renderProducts() {
    const grid = $("#productsGrid"); if (!grid) return;
    const products = arr(settings.products, CATALOG.products || []);
    grid.innerHTML = products.map((p) => `
      <article class="product-card reveal in">
        ${p.img ? `<div class="product-img"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" width="400" height="400"></div>` : `<div class="product-icon" aria-hidden="true">${esc(p.icon || "🎁")}</div>`}
        <h3>${esc(p.name)}</h3>
        <div class="product-price">${fmt(p.price)} <small>DA / ${esc(p.unit || "pièce")}</small></div>
        <div class="product-actions">
          <button type="button" class="btn btn-dark btn-sm" data-add-prod="${esc(p.id)}">Ajouter</button>
          <button type="button" class="btn btn-outline btn-sm" data-calc-prod="${esc(p.id)}">Calculer</button>
        </div>
      </article>`).join("");
  }

  /* ---------- Packs / tarifs ---------- */
  function renderPricing() {
    const pg = $("#pricingGrid"); if (!pg) return;
    pg.innerHTML = (settings.pricing || []).map((p) => {
      const price = num(p.price);
      return `<article class="price-card reveal in ${p.highlight ? "highlight" : ""}">
        ${p.highlight ? '<span class="price-tag">Le plus demandé</span>' : ""}
        <h3>${esc(p.name)}</h3>
        <p class="price-desc">${esc(p.text || "")}</p>
        <div class="price-amount">${esc(p.price)} <small>${esc(p.suffix || "")}</small></div>
        <ul class="price-features">${(p.features || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        ${price > 0
          ? `<button type="button" class="btn ${p.highlight ? "btn-primary" : ""}" data-add-plan="${esc(p.name)}">${esc(p.cta || "Ajouter au panier")}</button>`
          : `<a href="#entreprise" class="btn">${esc(p.cta || "Demander une offre")}</a>`}
      </article>`;
    }).join("");
  }

  /* ---------- Entreprise / Pro ---------- */
  function renderEnterprise() {
    const tiers = $("#enterpriseTiers");
    if (tiers) tiers.innerHTML = (settings.enterpriseTiers || []).map((t) => `<li><span>${esc(t.range)}</span><strong>${esc(t.discount)}</strong></li>`).join("");
    const feats = $("#enterpriseFeatures");
    if (feats) feats.innerHTML = (settings.enterpriseFeatures || []).map((f) => `<li>${esc(f)}</li>`).join("");
    const strip = $("#proStrip");
    if (strip) strip.innerHTML = arr(settings.proFeatures, CATALOG.proFeatures || []).map((f) => `
      <div class="pro-item"><span class="pro-ico" aria-hidden="true">${esc(f.icon || "✓")}</span><div><strong>${esc(f.title)}</strong><p>${esc(f.text)}</p></div></div>`).join("");
  }

  /* ---------- Business / académie ---------- */
  function renderBusiness() {
    const b = settings.business || {};
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    set("businessTitle", b.title || "");
    set("businessText", b.text || "");
    const facts = $("#businessFacts");
    if (facts) facts.innerHTML = (b.facts || []).map((f) => `<div class="fact"><span aria-hidden="true">✓</span>${esc(f)}</div>`).join("");
    const steps = $("#businessSteps");
    if (steps) steps.innerHTML = (b.steps || []).map((s, i) => `<li class="reveal in"><span class="step-num">0${i + 1}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join("");
  }

  /* ---------- Panier ---------- */
  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      cart = Array.isArray(raw) ? raw.filter((l) => l && l.key && typeof l.price === "number" && l.qty > 0) : [];
    } catch { cart = []; }
  }
  function cartCount() { return cart.reduce((n, l) => n + l.qty, 0); }
  function cartTotal() { return cart.reduce((n, l) => n + l.price * l.qty, 0); }
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} renderCart(); }

  function addToCart(item, opts = {}) {
    const qty = Math.max(1, parseInt(item.qty, 10) || 1);
    const ex = item.once ? null : cart.find((l) => l.key === item.key);
    if (ex) ex.qty += qty;
    else cart.push({ key: item.key, title: item.title, price: item.price, qty, meta: item.meta || "" });
    saveCart();
    if (opts.open !== false) openCart();
  }
  function removeFromCart(key) { cart = cart.filter((l) => l.key !== key); saveCart(); }

  function renderCart() {
    const n = cartCount(), total = cartTotal();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("cartCount", n); set("cartCount2", n); set("mobileCartCount", n); set("cartTotal", fmt(total) + " DA");
    const btn = $("#cartBtn"); if (btn) btn.classList.toggle("has-items", n > 0);
    const box = $("#cartItems");
    if (box) {
      box.innerHTML = cart.length ? cart.map((l) => `
        <div class="cart-item">
          <div class="ci-main">
            <strong>${esc(l.title)}</strong>
            ${l.meta ? `<small>${esc(l.meta)}</small>` : ""}
            <div class="ci-price">${fmt(l.price)} DA × ${l.qty} = <b>${fmt(l.price * l.qty)} DA</b></div>
          </div>
          <div class="ci-side">
            <div class="qty-ctl">
              <button type="button" data-cart-dec="${esc(l.key)}" aria-label="Diminuer">−</button>
              <span>${l.qty}</span>
              <button type="button" data-cart-inc="${esc(l.key)}" aria-label="Augmenter">+</button>
            </div>
            <button type="button" class="ci-remove" data-cart-rm="${esc(l.key)}" aria-label="Retirer">Retirer</button>
          </div>
        </div>`).join("") : `<div class="cart-empty"><span aria-hidden="true">🛒</span><p>Votre panier est vide.</p><small>Ajoutez un design, un pack ou un produit calculé.</small><button type="button" class="btn btn-outline btn-sm" id="cartGoShop">Voir la boutique</button></div>`;
    }
    const co = $("#cartCheckout");
    if (co) co.textContent = cart.length ? "Passer la commande →" : "Aller au formulaire →";
  }

  function openCart() {
    const d = $("#cartDrawer"), o = $("#cartOverlay");
    if (!d) return;
    d.hidden = false; if (o) o.hidden = false;
    document.body.classList.add("no-scroll");
  }
  function closeCart() {
    const d = $("#cartDrawer"), o = $("#cartOverlay");
    if (d) d.hidden = true; if (o) o.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  function orderMessage() {
    const lines = cart.map((l) => `- ${l.qty > 1 ? l.qty + " × " : ""}${l.title}${l.meta ? " (" + l.meta + ")" : ""} : ${fmt(l.price * l.qty)} DA`);
    return "Bonjour, je souhaite commander :\n" + lines.join("\n") + `\n\nTotal estimé : ${fmt(cartTotal())} DA\n`;
  }

  function checkout() {
    closeCart();
    const form = $("#quoteForm"), panel = $("#successPanel");
    if (panel && !panel.hidden) { panel.hidden = true; form.hidden = false; }
    const msg = $("#f-message"), budget = $("#f-budget"), qty = $("#f-quantity");
    if (cart.length) {
      if (msg) msg.value = orderMessage();
      if (budget) budget.value = fmt(cartTotal()) + " DA";
      if (qty) qty.value = cartCount() + " pièce" + (cartCount() > 1 ? "s" : "");
      const joined = cart.map((l) => (l.title + " " + l.meta).toLowerCase()).join(" ");
      if (/mug|gourde/.test(joined)) { const r = document.querySelector('input[name="type"][value="Entreprise"]'); if (/entreprise|pro/.test(joined) && r) r.checked = true; }
      if (/entreprise|pro/.test(joined)) { const r = document.querySelector('input[name="type"][value="Entreprise"]'); if (r) r.checked = true; }
      showStatus("Votre panier a été repris dans le message. Complétez vos coordonnées pour envoyer la commande.", "info");
    } else {
      showStatus("", "");
    }
    const target = $("#devis");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => { const name = $("#f-name"); if (name) name.focus({ preventScroll: true }); }, 500);
  }

  document.addEventListener("click", (e) => {
    const addTpl = e.target.closest("[data-add-tpl]");
    if (addTpl) {
      const t = templates().find((x) => x.id === addTpl.getAttribute("data-add-tpl"));
      if (t) {
        addToCart({ key: "tpl-" + t.id, title: "Design : " + t.title, price: tplPrice(t), qty: 1, meta: t.category || "" });
        const m = $("#tplModal"); if (m) { m.hidden = true; }
      }
      return;
    }
    const addPromo = e.target.closest("[data-add-promo]");
    if (addPromo) {
      const p = (settings.promos || []).find((x) => x.id === addPromo.getAttribute("data-add-promo"));
      if (p) addToCart({ key: "promo-" + p.id, title: p.title, price: num(p.price), qty: 1, meta: (p.includes || []).slice(0, 3).join(", ") });
      return;
    }
    const addProd = e.target.closest("[data-add-prod]");
    if (addProd) {
      const p = (settings.products || []).find((x) => x.id === addProd.getAttribute("data-add-prod"));
      if (p) addToCart({ key: "prod-" + p.id, title: p.name, price: Number(p.price) || 0, qty: 1 });
      return;
    }
    const addPlan = e.target.closest("[data-add-plan]");
    if (addPlan) {
      const name = addPlan.getAttribute("data-add-plan");
      const p = (settings.pricing || []).find((x) => x.name === name);
      const price = p ? num(p.price) : 0;
      if (price > 0) addToCart({ key: "plan-" + name, title: "Pack " + name, price, qty: 1, meta: p.suffix || "" });
      return;
    }
    const calcProd = e.target.closest("[data-calc-prod]");
    if (calcProd) {
      const sel = $("#calcProduct");
      if (sel) { sel.value = calcProd.getAttribute("data-calc-prod"); renderCalc(); }
      const c = $("#calculateur"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const view = e.target.closest("[data-view]");
    if (view) { openTemplate(view.getAttribute("data-view")); return; }
  });

  /* ---------- Calculateur ---------- */
  let lastCalc = null;
  function calcConfig() { return Object.assign({}, DEFAULT_CALC, settings.calc || {}); }

  function renderCalc(prefillId) {
    const sel = $("#calcProduct"); if (!sel) return;
    const products = arr(settings.products, CATALOG.products || []);
    const cur = prefillId || sel.value;
    sel.innerHTML = products.map((p) => `<option value="${esc(p.id)}">${esc(p.icon || "")} ${esc(p.name)} — ${fmt(p.price)} DA</option>`).join("");
    if (cur && products.some((p) => p.id === cur)) sel.value = cur;
    computeCalc();
  }

  function computeCalc() {
    const products = arr(settings.products, CATALOG.products || []);
    const cfg = calcConfig();
    const p = products.find((x) => x.id === ($("#calcProduct") || {}).value) || products[0];
    const lines = $("#calcLines"), totalEl = $("#calcTotal"), saveEl = $("#calcSave"), hint = $("#calcHint");
    if (!p || !lines) return;
    let qty = Math.floor(Number(($("#calcQty") || {}).value));
    if (!isFinite(qty) || qty < 1) qty = 1;
    if (qty > 100000) qty = 100000;
    const design = ($("#calcDesign") || {}).value || "fourni";
    const delivery = ($("#calcDelivery") || {}).value || "retrait";
    const express = Boolean(($("#calcExpress") || {}).checked);

    const unit = Number(p.price) || 0;
    const subtotal = unit * qty;
    const tiers = (cfg.tiers || []).slice().sort((a, b) => Number(a.min) - Number(b.min));
    let tier = 0;
    for (const t of tiers) if (qty >= Number(t.min || 0)) tier = Math.max(tier, Number(t.discount) || 0);
    const afterTier = subtotal * (1 - tier / 100);
    const designFree = qty >= Number(cfg.designFreeFrom || 20);
    const designCost = design === "creation" ? (designFree ? 0 : Number(cfg.designFee) || 0) : 0;
    const expressCost = express ? afterTier * (Number(cfg.expressPct) || 0) / 100 : 0;
    const deliveryFree = afterTier >= Number(cfg.freeDeliveryFrom || 7900);
    const deliveryCost = delivery === "livraison" ? (deliveryFree ? 0 : Number(cfg.deliveryFee) || 0) : 0;
    const total = afterTier + designCost + expressCost + deliveryCost;
    const saved = (subtotal - afterTier) + (design === "creation" && designFree ? Number(cfg.designFee) || 0 : 0) + (delivery === "livraison" && deliveryFree ? Number(cfg.deliveryFee) || 0 : 0);

    const rows = [];
    rows.push([`${qty} × ${p.name} (${fmt(unit)} DA)`, fmt(subtotal) + " DA", ""]);
    if (tier > 0) rows.push([`Remise volume −${tier} %`, "−" + fmt(subtotal * tier / 100) + " DA", "good"]);
    if (design === "creation") rows.push(["Création de design", designFree ? `Offerte (dès ${cfg.designFreeFrom} pièces)` : fmt(designCost) + " DA", designFree ? "good" : ""]);
    if (express) rows.push([`Express 48h (+${cfg.expressPct} %)`, "+" + fmt(expressCost) + " DA", ""]);
    if (delivery === "livraison") rows.push(["Livraison 58 wilayas", deliveryFree ? "Offerte" : fmt(deliveryCost) + " DA", deliveryFree ? "good" : ""]);

    lines.innerHTML = rows.map(([l, v, c]) => `<li class="${c}"><span>${esc(l)}</span><strong>${esc(v)}</strong></li>`).join("");
    totalEl.textContent = fmt(total) + " DA";
    if (saveEl) { saveEl.hidden = saved <= 0; saveEl.textContent = saved > 0 ? `Vous économisez ${fmt(saved)} DA sur cette commande.` : ""; }

    if (hint) {
      const next = tiers.find((t) => qty < Number(t.min));
      hint.textContent = next ? `Ajoutez ${Number(next.min) - qty} pièce(s) pour obtenir −${next.discount} %.` : `Meilleure remise atteinte (−${tiers.length ? tiers[tiers.length - 1].discount : 0} %).`;
    }
    const meta = [
      tier > 0 ? `remise −${tier} %` : "",
      design === "creation" ? (designFree ? "design offert" : "design inclus") : "",
      express ? "express 48h" : "",
      delivery === "livraison" ? (deliveryFree ? "livraison offerte" : "livraison incluse") : "retrait atelier"
    ].filter(Boolean).join(" · ");
    lastCalc = { key: "calc-" + Date.now(), title: `${p.name} × ${qty}`, price: Math.round(total), qty: 1, meta };
    return lastCalc;
  }

  function calcAdd(orderNow) {
    const item = computeCalc();
    if (!item) return;
    if (orderNow) { addToCart(item, { open: false }); checkout(); return; }
    addToCart(Object.assign({}, item, { key: "calc-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6) }));
  }

  /* ---------- Navigation ---------- */
  const header = $("#header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const nav = $("#nav"), navToggle = $("#navToggle");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      navToggle.classList.toggle("active", open);
      navToggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) { nav.classList.remove("open"); navToggle.classList.remove("active"); }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  let io;
  function observeReveal() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach((el) => el.classList.add("in")); return; }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    }
    $$(".reveal:not(.in)").forEach((el) => io.observe(el));
  }

  /* ---------- Prefill helpers ---------- */
  document.addEventListener("click", (e) => {
    const svc = e.target.closest("[data-fill-service]");
    if (svc) {
      const sel = $("#f-service"); const v = svc.getAttribute("data-fill-service");
      if (sel) { const opt = Array.from(sel.options).find((o) => o.value === v || o.value.startsWith(v.split(" ")[0])); if (opt) sel.value = opt.value; }
    }
    const plan = e.target.closest("[data-fill-plan]");
    if (plan) {
      const name = plan.getAttribute("data-fill-plan");
      const msg = $("#f-message");
      if (msg && !msg.value.trim()) msg.value = `Bonjour, je suis intéressé(e) par l'offre ${name}. `;
      if (name === "Entreprise") { const r = document.querySelector('input[name="type"][value="Entreprise"]'); if (r) r.checked = true; }
    }
    const fillType = e.target.closest("[data-fill-type]");
    if (fillType) {
      const r = document.querySelector(`input[name="type"][value="${fillType.getAttribute("data-fill-type")}"]`);
      if (r) r.checked = true;
    }
  });

  /* ---------- File upload ---------- */
  const dropzone = $("#dropzone"), fileInput = $("#f-files"), fileList = $("#fileList");
  const MAX_FILES = 5, MAX_SIZE = 8 * 1024 * 1024;

  function renderFiles() {
    if (!fileList) return;
    fileList.innerHTML = selectedFiles.map((f, i) => `
      <li><span class="fname">${esc(f.name)} · ${(f.size / 1024 / 1024).toFixed(2)} Mo</span>
      <button type="button" aria-label="Retirer ${esc(f.name)}" data-rm="${i}">×</button></li>`).join("");
  }
  if (fileList) {
    fileList.addEventListener("click", (e) => {
      const b = e.target.closest("[data-rm]");
      if (b) { selectedFiles.splice(Number(b.getAttribute("data-rm")), 1); renderFiles(); }
    });
  }
  function addFiles(list) {
    const errors = [];
    for (const f of Array.from(list || [])) {
      const okType = f.type.startsWith("image/") || f.type === "application/pdf";
      if (!okType) { errors.push(`${f.name} : format non accepté (image ou PDF uniquement).`); continue; }
      if (f.size > MAX_SIZE) { errors.push(`${f.name} : fichier trop lourd (max 8 Mo).`); continue; }
      if (selectedFiles.length >= MAX_FILES) { errors.push("Maximum 5 fichiers."); break; }
      selectedFiles.push(f);
    }
    renderFiles();
    if (errors.length) showStatus(errors.join(" "), "error");
  }
  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } });
    fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
    ["dragenter", "dragover"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("drag"); }));
    ["dragleave", "drop"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("drag"); }));
    dropzone.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));
  }

  /* ---------- Formulaire ---------- */
  const form = $("#quoteForm"), statusEl = $("#formStatus"), submitBtn = $("#submitBtn");
  const successPanel = $("#successPanel"), successText = $("#successText"), successRef = $("#successRef");

  function showStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = "form-status " + (type || "info");
  }

  function fileToDataUrl(file) {
    return new Promise((resolve) => {
      if (file.size > 1.5 * 1024 * 1024) return resolve(null);
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => resolve(null);
      r.readAsDataURL(file);
    });
  }

  async function saveLocalFallback(fields, files) {
    const stored = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    const id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    const storedFiles = [];
    for (const f of files) storedFiles.push({ name: f.name, size: f.size, type: f.type, dataUrl: await fileToDataUrl(f) });
    const ref = "LOCAL-" + id.slice(0, 5).toUpperCase();
    stored.unshift({ id, ref, createdAt: new Date().toISOString(), status: "nouveau", fields, files: storedFiles, source: "local" });
    localStorage.setItem(LOCAL_KEY, JSON.stringify(stored));
    return ref;
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showStatus("", "");
      const fd = new FormData(form);
      const fields = {
        type: fd.get("type") || "Particulier",
        name: String(fd.get("name") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        company: String(fd.get("company") || "").trim(),
        service: fd.get("service") || "",
        quantity: String(fd.get("quantity") || "").trim(),
        budget: String(fd.get("budget") || "").trim(),
        deadline: String(fd.get("deadline") || "").trim(),
        message: String(fd.get("message") || "").trim()
      };
      if (fields.name.length < 2) return showStatus("Merci d'indiquer votre nom complet.", "error");
      if (fields.phone.replace(/\D/g, "").length < 6) return showStatus("Merci d'indiquer un numéro de téléphone valide.", "error");
      if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return showStatus("Adresse email invalide.", "error");
      if (fields.message.length < 5) return showStatus("Merci de décrire votre projet en quelques mots.", "error");

      submitBtn.disabled = true;
      submitBtn.textContent = "Envoi en cours…";

      const payload = new FormData();
      Object.entries(fields).forEach(([k, v]) => payload.append(k, v));
      payload.append("website", fd.get("website") || "");
      selectedFiles.forEach((f) => payload.append("files", f, f.name));

      let done = false;
      try {
        const res = await fetch("/api/submit", { method: "POST", body: payload });
        if (res.status === 404 || res.status === 405) throw new Error("offline");
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) throw new Error("offline");
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Une erreur est survenue. Merci de réessayer.");
        successText.textContent = "Merci " + fields.name.split(" ")[0] + " ! Nous avons reçu votre demande et nous vous répondons sous 24h ouvrées.";
        successRef.textContent = "Référence : " + data.ref;
        done = true;
      } catch (err) {
        if (err && err.message && err.message !== "offline" && !/fetch|network|Failed/i.test(err.message)) {
          showStatus(err.message, "error");
        } else {
          try {
            const ref = await saveLocalFallback(fields, selectedFiles);
            successText.textContent = "Votre demande est enregistrée dans l'administration locale de ce site. Elle reste visible dans l'espace admin (mode hors ligne).";
            successRef.textContent = "Référence : " + ref;
            done = true;
          } catch {
            showStatus("Impossible d'envoyer la demande. Merci de réessayer.", "error");
          }
        }
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Envoyer ma demande <span aria-hidden="true">→</span>';

      if (done) {
        form.hidden = true;
        successPanel.hidden = false;
        selectedFiles = []; renderFiles();
        cart = []; saveCart();
        successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  const newBtn = $("#newRequestBtn");
  if (newBtn) {
    newBtn.addEventListener("click", () => {
      form.reset();
      selectedFiles = []; renderFiles();
      showStatus("", "");
      successPanel.hidden = true;
      form.hidden = false;
    });
  }

  /* ---------- Events boutique / panier / ressources ---------- */
  const shopCats = $("#shopCats");
  if (shopCats) shopCats.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    shop.cat = b.getAttribute("data-cat"); shop.limit = 16;
    renderShopCats(); renderShop();
  });
  const shopSearch = $("#shopSearch");
  if (shopSearch) shopSearch.addEventListener("input", () => { shop.q = shopSearch.value; shop.limit = 16; renderShop(); });
  const shopMore = $("#shopMore");
  if (shopMore) shopMore.addEventListener("click", () => { shop.limit += 24; renderShop(); });
  const heroSearch = $("#heroSearch");
  if (heroSearch) heroSearch.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#heroSearchInput");
    shop.q = input ? input.value : ""; shop.cat = "Tous"; shop.limit = 16;
    if (shopSearch) shopSearch.value = shop.q;
    renderShopCats(); renderShop();
    const b = $("#boutique"); if (b) b.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const cartBtn = $("#cartBtn");
  if (cartBtn) cartBtn.addEventListener("click", openCart);
  const mobileCta = $("#mobileCta");
  if (mobileCta) mobileCta.addEventListener("click", openCart);
  const cartClose = $("#cartClose"), cartOverlay = $("#cartOverlay");
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (cartOverlay) cartOverlay.addEventListener("click", closeCart);

  const cartItems = $("#cartItems");
  if (cartItems) cartItems.addEventListener("click", (e) => {
    if (e.target.closest("#cartGoShop")) { closeCart(); const b = $("#boutique"); if (b) b.scrollIntoView({ behavior: "smooth" }); return; }
    const inc = e.target.closest("[data-cart-inc]");
    const dec = e.target.closest("[data-cart-dec]");
    const rm = e.target.closest("[data-cart-rm]");
    const key = (inc || dec || rm) ? (inc || dec || rm).getAttribute(inc ? "data-cart-inc" : dec ? "data-cart-dec" : "data-cart-rm") : "";
    if (!key) return;
    const line = cart.find((l) => l.key === key); if (!line) return;
    if (inc) line.qty += 1;
    if (dec) line.qty = Math.max(1, line.qty - 1);
    if (rm) { removeFromCart(key); return; }
    saveCart();
  });
  const cartCheckout = $("#cartCheckout");
  if (cartCheckout) cartCheckout.addEventListener("click", checkout);
  const cartClear = $("#cartClear");
  if (cartClear) cartClear.addEventListener("click", () => { if (cart.length && confirm("Vider le panier ?")) { cart = []; saveCart(); } });

  const tplModal = $("#tplModal");
  if (tplModal) tplModal.addEventListener("click", (e) => { if (e.target.closest("[data-close-tpl]")) closeTemplate(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeTemplate(); closeCart(); }
  });

  ["#calcProduct", "#calcQty", "#calcDesign", "#calcDelivery", "#calcExpress"].forEach((sel) => {
    const el = $(sel);
    if (el) el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", computeCalc);
  });
  const calcAddBtn = $("#calcAdd");
  if (calcAddBtn) calcAddBtn.addEventListener("click", () => calcAdd(false));
  const calcOrderBtn = $("#calcOrder");
  if (calcOrderBtn) calcOrderBtn.addEventListener("click", () => calcAdd(true));

  /* ---------- PWA : service worker + bouton d'installation (Chrome) ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
  }
  let installEvt = null;
  const installBtn = $("#installAppBtn");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); installEvt = e;
    if (installBtn) installBtn.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    installEvt = null;
    if (installBtn) installBtn.hidden = true;
  });
  if (installBtn) installBtn.addEventListener("click", async () => {
    if (!installEvt) return;
    installEvt.prompt();
    try { await installEvt.userChoice; } catch {}
    installEvt = null; installBtn.hidden = true;
  });

  /* ---------- Boot ---------- */
  loadCart();
  renderCart();
  observeReveal();
  loadConfig();
})();
