/* HeatPrint DZ — front-end logic */
(function () {
  "use strict";

  const DEFAULTS = {
    siteName: "HeatPrint DZ",
    tagline: "Atelier de personnalisation & impression",
    heroTitle: "Transformez vos idées en objets imprimés.",
    heroText: "T-shirts, mugs, tote bags, cadeaux personnalisés et objets publicitaires pour les entreprises. Envoyez votre demande avec votre image ou votre PDF : devis gratuit en 24h.",
    phone: "0550 00 00 00",
    whatsapp: "213550000000",
    email: "contact@heatprint-dz.com",
    address: "Alger, Algérie",
    hours: "Dim – Jeu : 09h00 – 18h00",
    currency: "DA",
    services: [
      { icon: "👕", title: "T-shirts & textile", text: "Impression haute qualité sur t-shirts, sweats, polos, casquettes et tenues d'équipe. Dès 1 pièce." },
      { icon: "☕", title: "Mugs & gourdes", text: "Mugs magiques, gourdes et verres personnalisés pour les cadeaux, les bureaux et les événements." },
      { icon: "🎁", title: "Cadeaux personnalisés", text: "Cadres, puzzles, tote bags, tapis de souris, porte-clés et coffrets cadeaux pour toutes les occasions." },
      { icon: "🏢", title: "Pack Entreprise", text: "Objets publicitaires, goodies, tenues de travail et signalétique pour les entreprises, écoles et associations." }
    ],
    pricing: [
      { name: "Essentiel", price: "1 900", suffix: "DA / pièce", text: "Pour un cadeau ou une petite commande.", features: ["1 article personnalisé", "Design fourni ou retouche simple", "Impression haute qualité", "Retrait à l'atelier ou livraison"], cta: "Commander", highlight: false },
      { name: "Pro", price: "7 900", suffix: "DA / pack 20 pièces", text: "Pour les boutiques, associations et événements.", features: ["20 articles au choix", "Création de logo simple incluse", "Une maquette validée avant impression", "Délai prioritaire 48h", "Livraison 58 wilayas"], cta: "Choisir le pack Pro", highlight: true },
      { name: "Entreprise", price: "Sur devis", suffix: "à partir de 24 900 DA", text: "Pour les entreprises et les grandes commandes.", features: ["Prix dégressifs par volume", "Goodies et tenues de marque", "Facture et contrat", "Chargé de compte dédié", "Livraisons planifiées"], cta: "Demander une offre", highlight: false }
    ],
    enterpriseTitle: "Une offre Entreprise, pensée pour vos volumes",
    enterpriseText: "Équipez vos collaborateurs, vos clients et vos événements. Nous gérons le stock, les tailles, les maquettes et les livraisons pour vous.",
    enterpriseTiers: [
      { range: "50 – 199 pièces", discount: "−15%" },
      { range: "200 – 499 pièces", discount: "−25%" },
      { range: "500 pièces et plus", discount: "−35% + chargé de compte" }
    ],
    enterpriseFeatures: ["Devis PDF sous 24h", "Échantillon avant production", "Facturation entreprise", "Paiement par virement", "Livraison sur tous vos sites"],
    footerText: "HeatPrint DZ — Impression thermique, personnalisation et objets publicitaires en Algérie."
  };

  const LOCAL_KEY = "hp_local_requests";
  let settings = { ...DEFAULTS };
  let selectedFiles = [];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Load settings ---------- */
  async function loadConfig() {
    try {
      const res = await fetch("/api/config", { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error("no api");
      const data = await res.json();
      if (data && data.settings) settings = { ...DEFAULTS, ...data.settings };
    } catch {
      /* Site ouvert sans backend (ex: fichier local) : on garde les valeurs par défaut. */
    }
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

    const phoneEl = $("#contactPhone"), phone2 = $("#footerPhone");
    if (phoneEl) { phoneEl.textContent = s.phone; phoneEl.href = "tel:" + s.phone.replace(/[^\d+]/g, ""); }
    if (phone2) { phone2.textContent = s.phone; phone2.href = "tel:" + s.phone.replace(/[^\d+]/g, ""); }
    const wa = $("#contactWhatsApp");
    if (wa) { wa.textContent = "+" + String(s.whatsapp || "").replace(/\D/g, ""); wa.href = "https://wa.me/" + String(s.whatsapp || "").replace(/\D/g, ""); }
    const mail = $("#contactEmail"), mail2 = $("#footerEmail");
    if (mail) { mail.textContent = s.email; mail.href = "mailto:" + s.email; }
    if (mail2) { mail2.textContent = s.email; mail2.href = "mailto:" + s.email; }
    set("contactAddress", s.address); set("contactHours", s.hours);
    set("footerAddress", s.address); set("footerHours", s.hours);
    document.title = s.siteName + " — " + s.tagline;

    // Services
    const grid = $("#servicesGrid");
    if (grid) {
      grid.innerHTML = (s.services || []).map((sv) => `
        <article class="service-card reveal">
          <div class="service-icon" aria-hidden="true">${esc(sv.icon || "✨")}</div>
          <h3>${esc(sv.title)}</h3>
          <p>${esc(sv.text)}</p>
          <a href="#devis" class="service-link" data-fill-service="${esc(sv.title)}">Demander un devis →</a>
        </article>`).join("");
      observeReveal();
    }

    // Pricing
    const pg = $("#pricingGrid");
    if (pg) {
      pg.innerHTML = (s.pricing || []).map((p) => `
        <article class="price-card reveal ${p.highlight ? "highlight" : ""}">
          ${p.highlight ? '<span class="price-tag">Le plus demandé</span>' : ""}
          <h3>${esc(p.name)}</h3>
          <p class="price-desc">${esc(p.text || "")}</p>
          <div class="price-amount">${esc(p.price)} <small>${esc(p.suffix || "")}</small></div>
          <ul class="price-features">${(p.features || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <a href="#devis" class="btn ${p.highlight ? "btn-primary" : ""}" data-fill-plan="${esc(p.name)}">${esc(p.cta || "Demander")}</a>
        </article>`).join("");
      observeReveal();
    }

    // Enterprise
    const tiers = $("#enterpriseTiers");
    if (tiers) tiers.innerHTML = (s.enterpriseTiers || []).map((t) => `<li><span>${esc(t.range)}</span><strong>${esc(t.discount)}</strong></li>`).join("");
    const feats = $("#enterpriseFeatures");
    if (feats) feats.innerHTML = (s.enterpriseFeatures || []).map((f) => `<li>${esc(f)}</li>`).join("");

    // Sync service select options with services list
    const sel = $("#f-service");
    if (sel && Array.isArray(s.services) && s.services.length) {
      const current = sel.value;
      sel.innerHTML = s.services.map((sv) => `<option>${esc(sv.title)}</option>`).join("") + "<option>Autre / je ne sais pas encore</option>";
      if (current && Array.from(sel.options).some((o) => o.value === current)) sel.value = current;
    }

    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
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

  /* ---------- Form submit ---------- */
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
          // Backend indisponible (site ouvert hors Netlify) : on garde la demande dans l'admin local.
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

  observeReveal();
  loadConfig();
})();
