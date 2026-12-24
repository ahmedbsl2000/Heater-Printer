/* HeatPrint DZ — admin logic */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TOKEN_KEY = "hp_admin_token";
  const LOCAL_KEY = "hp_local_requests";
  const STATUS_LABELS = { "nouveau": "Nouveau", "en cours": "En cours", "repondu": "Répondu", "termine": "Terminé", "annule": "Annulé" };

  let token = sessionStorage.getItem(TOKEN_KEY) || "";
  let requests = [];
  let settings = null;
  let offline = false;
  let activeModalId = null;

  function toast(msg, type) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "toast show " + (type || "");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = "toast " + (type || ""); }, 3200);
  }

  async function api(action, options = {}) {
    const opts = { method: options.method || "GET", headers: { ...(options.headers || {}) } };
    if (token) opts.headers.Authorization = "Bearer " + token;
    if (options.body !== undefined) {
      opts.headers["content-type"] = "application/json";
      opts.method = opts.method || "POST";
      opts.body = JSON.stringify(options.body);
    }
    let res;
    try {
      res = await fetch("/api/admin?action=" + encodeURIComponent(action), opts);
    } catch {
      const e = new Error("offline"); e.offline = true; throw e;
    }
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) { const e = new Error("offline"); e.offline = true; throw e; }
    const data = await res.json();
    if (res.status === 401 && action !== "login") { logout(); throw new Error(data.error || "Session expirée"); }
    if (!res.ok || data.ok === false) throw new Error(data.error || "Erreur serveur");
    return data;
  }

  /* ---------- Login ---------- */
  function showLogin() {
    $("#loginScreen").hidden = false;
    $("#adminApp").hidden = true;
  }
  function showApp() {
    $("#loginScreen").hidden = true;
    $("#adminApp").hidden = false;
    loadAll();
  }
  function logout() {
    token = "";
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem("hp_offline_admin");
    offline = false;
    showLogin();
  }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#loginStatus");
    const btn = $("#loginBtn");
    const password = $("#loginPassword").value;
    if (!password) return;
    status.className = "form-status"; status.textContent = "";
    btn.disabled = true; btn.textContent = "Connexion…";
    try {
      const data = await api("login", { body: { password } });
      token = data.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      $("#loginPassword").value = "";
      showApp();
    } catch (err) {
      if (err.offline) {
        status.className = "form-status info";
        status.textContent = "Backend non détecté. Ouverture du mode local (démo).";
        offline = true;
        sessionStorage.setItem("hp_offline_admin", "1");
        setTimeout(() => { showApp(); }, 500);
      } else {
        status.className = "form-status error";
        status.textContent = err.message || "Erreur de connexion";
      }
    } finally {
      btn.disabled = false; btn.textContent = "Se connecter";
    }
  });

  $("#logoutBtn").addEventListener("click", logout);

  /* ---------- Tabs ---------- */
  function goTab(name) {
    $$(".admin-nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    $$(".admin-tab").forEach((t) => t.classList.toggle("active", t.id === "tab-" + name));
    window.scrollTo({ top: 0 });
  }
  $("#adminNav").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (b) goTab(b.dataset.tab);
  });
  $$("[data-goto]").forEach((b) => b.addEventListener("click", () => goTab(b.dataset.goto)));

  /* ---------- Data ---------- */
  function localRequests() {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  }

  async function loadAll() {
    try {
      const data = await api("list");
      requests = data.requests || [];
      settings = data.settings || {};
      offline = false;
      $("#offlineBanner").hidden = true;
    } catch (err) {
      if (!err.offline) { toast(err.message, "error"); return; }
      offline = true;
      $("#offlineBanner").hidden = false;
      requests = localRequests();
      settings = null;
    }
    renderAll();
  }

  function renderAll() {
    renderStats();
    renderRequests();
    renderRecent();
    renderNotificationState();
    if (settings) fillContentForm();
    const brand = settings?.siteName || "HeatPrint";
    $("#adminBrand").textContent = brand;
  }

  function renderStats() {
    const c = (s) => requests.filter((r) => r.status === s).length;
    $("#statTotal").textContent = requests.length;
    $("#statNew").textContent = c("nouveau");
    $("#statProgress").textContent = c("en cours") + c("repondu");
    $("#statDone").textContent = c("termine");
    const pill = $("#newCount");
    pill.textContent = c("nouveau");
  }

  function statusClass(status) {
    if (status === "en cours") return "st-en";
    return "st-" + (status || "nouveau");
  }

  function requestMeta(req) {
    const f = req.fields || {};
    const d = new Date(req.createdAt);
    return {
      date: isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      files: (req.files || []).length
    };
  }

  function requestCard(req) {
    const f = req.fields || {};
    const m = requestMeta(req);
    return `<article class="req-card" data-id="${esc(req.id)}" tabindex="0">
      <div class="req-main">
        <div class="req-title"><strong>${esc(f.name || "Sans nom")}</strong><span class="badge-status ${statusClass(req.status)}">${esc(STATUS_LABELS[req.status] || req.status || "Nouveau")}</span>${req.source === "local" ? '<span class="badge-status st-local">Local</span>' : ""}</div>
        <div class="req-meta"><span>📞 ${esc(f.phone || "—")}</span><span>🎯 ${esc(f.service || "—")}</span>${f.quantity ? `<span>📦 ${esc(f.quantity)}</span>` : ""}<span>📅 ${esc(m.date)}</span></div>
        <div class="req-msg">${esc(f.message || "")}</div>
      </div>
      <div class="req-side"><span class="req-ref">${esc(req.ref || "")}</span>${m.files ? `<span class="req-ref">📎 ${m.files} fichier(s)</span>` : ""}</div>
    </article>`;
  }

  function renderRequests() {
    const q = ($("#searchInput")?.value || "").toLowerCase().trim();
    const st = $("#statusFilter")?.value || "";
    const list = requests.filter((r) => {
      const f = r.fields || {};
      const hay = [f.name, f.phone, f.email, f.company, f.service, f.message, r.ref].join(" ").toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (st && r.status !== st) return false;
      return true;
    });
    const box = $("#requestsList");
    box.innerHTML = list.length
      ? list.map(requestCard).join("")
      : `<div class="empty">Aucune demande pour le moment. Les nouvelles demandes de devis s'afficheront ici automatiquement.</div>`;
  }

  function renderRecent() {
    const box = $("#recentList");
    box.innerHTML = requests.length
      ? requests.slice(0, 5).map(requestCard).join("")
      : `<div class="empty">Aucune demande pour le moment.</div>`;
  }

  $("#searchInput")?.addEventListener("input", renderRequests);
  $("#statusFilter")?.addEventListener("change", renderRequests);
  const openFromCard = (e) => {
    const card = e.target.closest(".req-card");
    if (card) openRequest(card.dataset.id);
  };
  $("#requestsList")?.addEventListener("click", openFromCard);
  $("#recentList")?.addEventListener("click", openFromCard);
  $("#refreshBtn")?.addEventListener("click", loadAll);
  $("#refreshBtn2")?.addEventListener("click", loadAll);

  /* ---------- Notification state ---------- */
  function renderNotificationState() {
    const discordOn = Boolean(settings?.discordWebhook);
    const emailOn = Boolean(settings?.notifyEmail);
    const dd = $("#dotDiscord"), de = $("#dotEmail");
    if (dd) { dd.className = "notif-dot " + (discordOn ? "ok" : "off"); }
    if (de) { de.className = "notif-dot " + (emailOn ? "ok" : "off"); }
    const ds = $("#discordState"), es = $("#emailState");
    if (ds) ds.textContent = offline ? "Mode local : réglage après déploiement" : (discordOn ? "Actif — nouvelles demandes envoyées sur Discord" : "Non configuré — les demandes restent dans l'admin");
    if (es) es.textContent = offline ? "Mode local : réglage après déploiement" : (emailOn ? "Actif — notifications vers " + settings.notifyEmail : "Non configuré — les demandes restent dans l'admin (l'admin peut répondre par email si la clé est configurée)");
  }

  /* ---------- Modal detail ---------- */
  const modal = $("#requestModal");
  function closeModal() { modal.hidden = true; activeModalId = null; }
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function openRequest(id) {
    const req = requests.find((r) => r.id === id);
    if (!req) return;
    activeModalId = id;
    const f = req.fields || {};
    const m = requestMeta(req);
    const fileHtml = (req.files || []).length
      ? `<div class="attach-list">${req.files.map((file) => {
          const url = file.dataUrl || ("/api/file?k=" + encodeURIComponent(file.key));
          return `<div class="attach-item"><span>📎 ${esc(file.name)} (${(file.size / 1024).toFixed(0)} Ko)</span><span><a href="${url}" target="_blank" rel="noopener">Voir</a> · <a href="${url}${url.includes("?") ? "&" : "?"}dl=1" download="${esc(file.name)}">Télécharger</a></span></div>`;
        }).join("")}</div>`
      : '<p class="muted small">Aucun fichier joint.</p>';

    $("#modalBody").innerHTML = `
      <h2>Demande de ${esc(f.name || "client")}</h2>
      <p class="muted small">${esc(req.ref || "")} · ${esc(m.date)} ${req.source === "local" ? "· enregistrée localement" : ""}</p>
      <div class="detail-grid">
        <div class="detail-item"><small>Type</small><span>${esc(f.type || "—")}</span></div>
        <div class="detail-item"><small>Service</small><span>${esc(f.service || "—")}</span></div>
        <div class="detail-item"><small>Téléphone</small><span><a href="tel:${esc(String(f.phone || "").replace(/[^\d+]/g, ""))}">${esc(f.phone || "—")}</a></span></div>
        <div class="detail-item"><small>Email</small><span>${f.email ? `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>` : "—"}</span></div>
        <div class="detail-item"><small>Entreprise</small><span>${esc(f.company || "—")}</span></div>
        <div class="detail-item"><small>Quantité</small><span>${esc(f.quantity || "—")}</span></div>
        <div class="detail-item"><small>Budget</small><span>${esc(f.budget || "—")}</span></div>
        <div class="detail-item"><small>Date souhaitée</small><span>${esc(f.deadline || "—")}</span></div>
        <div class="detail-item full"><small>Message</small><p>${esc(f.message || "—")}</p></div>
        <div class="detail-item full"><small>Fichiers joints</small>${fileHtml}</div>
      </div>
      ${offline ? "" : `
      <div class="modal-actions">
        <div class="form-row">
          <div class="field"><label for="m-status">Statut</label>
            <select id="m-status">${Object.entries(STATUS_LABELS).map(([v, l]) => `<option value="${v}" ${req.status === v ? "selected" : ""}>${l}</option>`).join("")}</select>
          </div>
          <div class="field"><label for="m-note">Note interne</label><input id="m-note" type="text" value="${esc(req.note || "")}" placeholder="Ex : rappeler demain"></div>
        </div>
        <button class="btn btn-primary" id="m-save">Enregistrer le statut</button>
        <div class="reply-box">
          <h3>Répondre au client par email</h3>
          ${f.email ? `
          <div class="field"><label for="m-subject">Objet</label><input id="m-subject" type="text" value="Votre demande ${esc(req.ref || "")} — devis"></div>
          <div class="field"><label for="m-reply">Message</label><textarea id="m-reply" rows="5">Bonjour ${esc(f.name || "")},\n\nMerci pour votre demande. Voici votre devis :\n\n\n\nCordialement,</textarea></div>
          <button class="btn btn-dark" id="m-send">Envoyer l'email</button>` : `<p class="muted small">Ce client n'a pas laissé d'adresse email. Vous pouvez le contacter par téléphone : ${esc(f.phone || "—")}.</p>`}
        </div>
        <button class="btn danger-btn" id="m-delete">Supprimer cette demande</button>
      </div>`}
    `;
    modal.hidden = false;
    if (offline) return;
    $("#m-save").addEventListener("click", async () => {
      try {
        await api("update", { body: { id, status: $("#m-status").value, note: $("#m-note").value } });
        toast("Demande mise à jour", "ok");
        await loadAll();
        openRequest(id);
      } catch (err) { toast(err.message, "error"); }
    });
    const sendBtn = $("#m-send");
    if (sendBtn) sendBtn.addEventListener("click", async () => {
      sendBtn.disabled = true; sendBtn.textContent = "Envoi…";
      try {
        await api("reply", { body: { id, subject: $("#m-subject").value, message: $("#m-reply").value } });
        toast("Email envoyé au client", "ok");
        await loadAll();
        openRequest(id);
      } catch (err) { toast(err.message, "error"); sendBtn.disabled = false; sendBtn.textContent = "Envoyer l'email"; }
    });
    $("#m-delete").addEventListener("click", async () => {
      if (!confirm("Supprimer définitivement cette demande et ses fichiers ?")) return;
      try {
        await api("delete", { body: { id } });
        toast("Demande supprimée", "ok");
        closeModal();
        await loadAll();
      } catch (err) { toast(err.message, "error"); }
    });
  }

  /* ---------- Content editor ---------- */
  function fillContentForm() {
    const s = settings;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
    set("s-siteName", s.siteName); set("s-tagline", s.tagline); set("s-heroTitle", s.heroTitle); set("s-heroText", s.heroText);
    set("s-footerText", s.footerText); set("s-phone", s.phone); set("s-whatsapp", s.whatsapp); set("s-email", s.email);
    set("s-address", s.address); set("s-hours", s.hours);
    set("s-enterpriseTitle", s.enterpriseTitle); set("s-enterpriseText", s.enterpriseText);
    set("s-enterpriseFeatures", (s.enterpriseFeatures || []).join("\n"));
    set("s-discordWebhook", s.discordWebhook || ""); set("s-notifyEmail", s.notifyEmail || "");
    renderServicesEditor(s.services || []);
    renderPricingEditor(s.pricing || []);
    renderTiersEditor(s.enterpriseTiers || []);
  }

  function renderServicesEditor(list) {
    const box = $("#servicesEditor");
    box.innerHTML = list.map((sv, i) => `
      <div class="editor-item" data-i="${i}">
        <div class="item-head"><strong>Service ${i + 1}</strong><button type="button" class="remove-btn" data-remove="service">Supprimer</button></div>
        <div class="form-row">
          <div class="field" style="max-width:110px"><label>Icône (emoji)</label><input type="text" data-f="icon" value="${esc(sv.icon || "")}"></div>
          <div class="field"><label>Titre</label><input type="text" data-f="title" value="${esc(sv.title || "")}"></div>
        </div>
        <div class="field"><label>Description</label><textarea rows="2" data-f="text">${esc(sv.text || "")}</textarea></div>
      </div>`).join("");
  }

  function renderPricingEditor(list) {
    const box = $("#pricingEditor");
    box.innerHTML = list.map((p, i) => `
      <div class="editor-item" data-i="${i}">
        <div class="item-head"><strong>Offre ${i + 1}</strong><button type="button" class="remove-btn" data-remove="plan">Supprimer</button></div>
        <div class="form-row">
          <div class="field"><label>Nom de l'offre</label><input type="text" data-f="name" value="${esc(p.name || "")}"></div>
          <div class="field"><label>Texte du bouton</label><input type="text" data-f="cta" value="${esc(p.cta || "")}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Prix</label><input type="text" data-f="price" value="${esc(p.price || "")}"></div>
          <div class="field"><label>Suffixe (ex : DA / pièce)</label><input type="text" data-f="suffix" value="${esc(p.suffix || "")}"></div>
        </div>
        <div class="field"><label>Petite description</label><input type="text" data-f="text" value="${esc(p.text || "")}"></div>
        <div class="field"><label>Avantages (un par ligne)</label><textarea rows="4" data-f="features">${esc((p.features || []).join("\n"))}</textarea></div>
        <label class="check-row"><input type="checkbox" data-f="highlight" ${p.highlight ? "checked" : ""}> Mettre en avant cette offre ("Le plus demandé")</label>
      </div>`).join("");
  }

  function renderTiersEditor(list) {
    const box = $("#tiersEditor");
    box.innerHTML = list.map((t, i) => `
      <div class="editor-item" data-i="${i}">
        <div class="item-head"><strong>Palier ${i + 1}</strong><button type="button" class="remove-btn" data-remove="tier">Supprimer</button></div>
        <div class="form-row">
          <div class="field"><label>Volume</label><input type="text" data-f="range" value="${esc(t.range || "")}"></div>
          <div class="field"><label>Remise</label><input type="text" data-f="discount" value="${esc(t.discount || "")}"></div>
        </div>
      </div>`).join("");
  }

  function readEditor(box, type) {
    const items = $$(".editor-item", box);
    return items.map((item) => {
      const get = (f) => item.querySelector(`[data-f="${f}"]`);
      if (type === "service") return { icon: get("icon").value, title: get("title").value, text: get("text").value };
      if (type === "plan") return {
        name: get("name").value, cta: get("cta").value, price: get("price").value, suffix: get("suffix").value,
        text: get("text").value, features: get("features").value.split("\n").map((x) => x.trim()).filter(Boolean),
        highlight: get("highlight").checked
      };
      return { range: get("range").value, discount: get("discount").value };
    });
  }

  document.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove]");
    if (!rm) return;
    const item = rm.closest(".editor-item");
    const box = item.parentElement;
    const kind = rm.dataset.remove;
    const typeMap = { service: "service", plan: "plan", tier: "tier" };
    item.remove();
    if (box.children.length === 0) {
      box.innerHTML = '<div class="empty">Aucun élément. Cliquez sur « Ajouter » ci-dessus.</div>';
    }
  });

  $("#addService")?.addEventListener("click", () => {
    const box = $("#servicesEditor");
    if (box.querySelector(".empty")) box.innerHTML = "";
    const cur = readEditor(box, "service");
    cur.push({ icon: "✨", title: "", text: "" });
    renderServicesEditor(cur);
  });
  $("#addPlan")?.addEventListener("click", () => {
    const box = $("#pricingEditor");
    if (box.querySelector(".empty")) box.innerHTML = "";
    const cur = readEditor(box, "plan");
    cur.push({ name: "", cta: "Demander", price: "", suffix: "DA", text: "", features: [], highlight: false });
    renderPricingEditor(cur);
  });
  $("#addTier")?.addEventListener("click", () => {
    const box = $("#tiersEditor");
    if (box.querySelector(".empty")) box.innerHTML = "";
    const cur = readEditor(box, "tier");
    cur.push({ range: "", discount: "" });
    renderTiersEditor(cur);
  });

  async function saveContent() {
    if (offline || !settings) return toast("Enregistrement impossible en mode local (backend non détecté).", "error");
    const status = $("#contentStatus");
    const val = (id) => document.getElementById(id).value;
    const payload = {
      siteName: val("s-siteName"), tagline: val("s-tagline"), heroTitle: val("s-heroTitle"), heroText: val("s-heroText"),
      footerText: val("s-footerText"), phone: val("s-phone"), whatsapp: val("s-whatsapp"), email: val("s-email"),
      address: val("s-address"), hours: val("s-hours"),
      services: readEditor($("#servicesEditor"), "service").filter((x) => x.title.trim()),
      pricing: readEditor($("#pricingEditor"), "plan").filter((x) => x.name.trim()),
      enterpriseTitle: val("s-enterpriseTitle"), enterpriseText: val("s-enterpriseText"),
      enterpriseFeatures: val("s-enterpriseFeatures").split("\n").map((x) => x.trim()).filter(Boolean),
      enterpriseTiers: readEditor($("#tiersEditor"), "tier").filter((x) => x.range.trim())
    };
    try {
      const data = await api("settings", { body: { settings: payload } });
      settings = data.settings;
      status.className = "form-status info"; status.textContent = "Modifications enregistrées. Elles sont visibles sur le site.";
      toast("Contenu enregistré", "ok");
      renderAll();
    } catch (err) {
      status.className = "form-status error"; status.textContent = err.message;
    }
  }
  $("#saveContentBtn")?.addEventListener("click", saveContent);
  $("#saveContentBtn2")?.addEventListener("click", saveContent);

  /* ---------- Settings ---------- */
  async function saveSettings() {
    if (offline || !settings) return toast("Enregistrement impossible en mode local (backend non détecté).", "error");
    const status = $("#settingsStatus");
    const payload = {
      discordWebhook: document.getElementById("s-discordWebhook").value.trim(),
      notifyEmail: document.getElementById("s-notifyEmail").value.trim()
    };
    try {
      const data = await api("settings", { body: { settings: payload } });
      settings = data.settings;
      status.className = "form-status info"; status.textContent = "Paramètres enregistrés.";
      toast("Paramètres enregistrés", "ok");
      renderNotificationState();
    } catch (err) {
      status.className = "form-status error"; status.textContent = err.message;
    }
  }
  $("#saveSettingsBtn")?.addEventListener("click", saveSettings);
  $("#saveSettingsBtn2")?.addEventListener("click", saveSettings);

  async function testDiscord() {
    if (offline) return toast("Test disponible après déploiement sur Netlify.", "error");
    try { await api("test-discord", { body: {} }); toast("Message de test envoyé sur Discord", "ok"); }
    catch (err) { toast(err.message, "error"); }
  }
  async function testEmail() {
    if (offline) return toast("Test disponible après déploiement sur Netlify.", "error");
    try { const d = await api("test-email", { body: {} }); toast("Email de test envoyé (" + d.provider + ")", "ok"); }
    catch (err) { toast(err.message, "error"); }
  }
  $("#testDiscordBtn")?.addEventListener("click", testDiscord);
  $("#quickDiscordTest")?.addEventListener("click", testDiscord);
  $("#testEmailBtn")?.addEventListener("click", testEmail);
  $("#quickEmailTest")?.addEventListener("click", testEmail);
  $("#clearDiscordBtn")?.addEventListener("click", () => { document.getElementById("s-discordWebhook").value = ""; saveSettings(); });

  $("#changePwBtn")?.addEventListener("click", async () => {
    if (offline) return toast("Disponible après déploiement sur Netlify.", "error");
    const status = $("#settingsStatus");
    try {
      const data = await api("password", { body: { current: $("#pwCurrent").value, next: $("#pwNext").value } });
      token = data.token; sessionStorage.setItem(TOKEN_KEY, token);
      $("#pwCurrent").value = ""; $("#pwNext").value = "";
      status.className = "form-status info"; status.textContent = "Mot de passe mis à jour.";
      toast("Mot de passe mis à jour", "ok");
    } catch (err) {
      status.className = "form-status error"; status.textContent = err.message;
    }
  });

  /* ---------- Boot ---------- */
  if (token) showApp();
  else if (sessionStorage.getItem("hp_offline_admin")) { offline = true; showApp(); }
  else showLogin();
})();
