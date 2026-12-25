/* HeatPrint DZ — admin logic (demandes, boutique, contenu, académie, paramètres) */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TOKEN_KEY = "hp_admin_token";
  const API_TIMEOUT = 20000;
  const STATUS_LABELS = { "nouveau": "Nouveau", "en cours": "En cours", "repondu": "Répondu", "termine": "Terminé", "annule": "Annulé" };

  const CATALOG = window.HP_CATALOGUE || {};
  const DEFAULTS = Object.assign({ discordWebhook: "", notifyEmail: "", adminPasswordHash: "" }, CATALOG);

  let token = sessionStorage.getItem(TOKEN_KEY) || "";
  let requests = [];
  let settings = null;
  let storage = null;

  function toast(msg, type) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "toast show " + (type || "");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = "toast " + (type || ""); }, 3200);
  }
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function apiUrl(action) {
    return "/api/admin?action=" + encodeURIComponent(action);
  }

  function networkHelp() {
    if (location.protocol === "file:") {
      return "Ce fichier est ouvert directement depuis votre ordinateur. Ouvrez plutôt l'adresse du site : https://bsl-heater-printing.netlify.app/admin";
    }
    return "Serveur injoignable. Vérifiez votre connexion internet, puis réessayez.";
  }

  async function fetchWithTimeout(url, opts = {}, ms = API_TIMEOUT) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...opts, signal: ctrl.signal, cache: "no-store" });
    } finally {
      clearTimeout(timer);
    }
  }

  async function api(action, options = {}) {
    const opts = { method: options.method || (options.body !== undefined ? "POST" : "GET"), headers: { ...(options.headers || {}) } };
    if (token && !options.noAuth) opts.headers.Authorization = "Bearer " + token;
    if (options.body !== undefined) {
      opts.headers["content-type"] = "application/json";
      opts.body = JSON.stringify(options.body);
    }
    let res;
    try {
      res = await fetchWithTimeout(apiUrl(action), opts, options.timeout || API_TIMEOUT);
    } catch (err) {
      const e = new Error(networkHelp());
      e.network = true;
      throw e;
    }
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) {
      const e = new Error("Réponse invalide du serveur (HTTP " + res.status + "). Réessayez dans quelques secondes.");
      e.network = true; e.status = res.status; throw e;
    }
    let data;
    try { data = await res.json(); } catch { throw new Error("Réponse illisible du serveur (HTTP " + res.status + ")."); }
    if (res.status === 401 && action !== "login") { logout(); throw new Error(data.error || "Session expirée"); }
    if (!res.ok || data.ok === false) throw new Error(data.error || ("Erreur serveur (HTTP " + res.status + ")"));
    return data;
  }

  // Réveille la fonction Netlify et affiche l'état du serveur sur la page de connexion.
  async function pingBackend() {
    const el = $("#backendState");
    if (!el) return;
    if (location.protocol === "file:") {
      el.className = "form-status error";
      el.textContent = "Page ouverte depuis votre ordinateur (fichier local). Ouvrez https://bsl-heater-printing.netlify.app/admin";
      return;
    }
    try {
      const res = await fetchWithTimeout("/api/config", { cache: "no-store" }, 8000);
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) throw new Error("bad backend");
      el.className = "form-status info";
      el.textContent = "Serveur connecté. Entrez votre mot de passe.";
    } catch {
      el.className = "form-status error";
      el.textContent = "Serveur injoignable pour le moment. Vérifiez votre connexion, puis réessayez.";
    }
  }

  /* ---------- Login ---------- */
  function showLogin() { $("#loginScreen").hidden = false; $("#adminApp").hidden = true; pingBackend(); }
  function showApp() { $("#loginScreen").hidden = true; $("#adminApp").hidden = false; loadAll(); }
  function logout() {
    token = ""; sessionStorage.removeItem(TOKEN_KEY);
    showLogin();
  }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#loginStatus"), btn = $("#loginBtn"), password = $("#loginPassword").value;
    if (!password) return;
    status.className = "form-status"; status.textContent = "";
    btn.disabled = true; btn.textContent = "Connexion…";
    try {
      let data = null, lastErr = null;
      for (let i = 0; i < 3 && !data; i++) {
        try { data = await api("login", { body: { password }, noAuth: true, timeout: 15000 }); }
        catch (err) {
          lastErr = err;
          if (!err.network) break;
          if (i < 2) await new Promise((r) => setTimeout(r, 600));
        }
      }
      if (!data) throw lastErr;
      if (!data.token) throw new Error("Réponse du serveur sans jeton de connexion.");
      token = data.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      $("#loginPassword").value = "";
      showApp();
    } catch (err) {
      status.className = "form-status error";
      status.textContent = err.message || "Erreur de connexion";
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
  async function loadAll() {
    try {
      const data = await api("list");
      requests = data.requests || [];
      requests.forEach((r) => knownIds.add(r.id));
      settings = data.settings || clone(DEFAULTS);
      storage = data.storage || null;
      $("#offlineBanner").hidden = true;
    } catch (err) {
      if (err.network) {
        $("#offlineBanner").hidden = false;
        $("#offlineBannerText").textContent = err.message;
        return;
      }
      toast(err.message, "error");
      return;
    }
    renderAll();
  }
  $("#retryBackendBtn")?.addEventListener("click", () => {
    $("#offlineBanner").hidden = true;
    loadAll();
  });

  function renderAll() {
    renderStats(); renderRequests(); renderRecent(); renderNotificationState(); renderStorageState();
    fillAll();
    const brand = settings?.siteName || "HeatPrint";
    $("#adminBrand").textContent = brand;
  }

  async function persist(payload, statusEl, okMsg) {
    try {
      const data = await api("settings", { body: { settings: payload } });
      settings = data.settings;
      if (statusEl) { statusEl.className = "form-status info"; statusEl.textContent = okMsg + " — visible sur le site."; }
      toast(okMsg, "ok");
      renderAll();
      return true;
    } catch (err) {
      if (statusEl) { statusEl.className = "form-status error"; statusEl.textContent = err.message; }
      toast(err.message, "error");
      return false;
    }
  }

  /* ---------- Dashboard & requests ---------- */
  function renderStats() {
    const c = (s) => requests.filter((r) => r.status === s).length;
    $("#statTotal").textContent = requests.length;
    $("#statNew").textContent = c("nouveau");
    $("#statProgress").textContent = c("en cours") + c("repondu");
    $("#statDone").textContent = c("termine");
    $("#newCount").textContent = c("nouveau");
  }
  const statusClass = (status) => (status === "en cours" ? "st-en" : "st-" + (status || "nouveau"));

  function requestMeta(req) {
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
        <div class="req-title"><strong>${esc(f.name || "Sans nom")}</strong><span class="badge-status ${statusClass(req.status)}">${esc(STATUS_LABELS[req.status] || req.status || "Nouveau")}</span></div>
        <div class="req-meta"><span>📞 ${esc(f.phone || "—")}</span><span>🎯 ${esc(f.service || "—")}</span>${f.quantity ? `<span>📦 ${esc(f.quantity)}</span>` : ""}${f.budget ? `<span>💰 ${esc(f.budget)}</span>` : ""}<span>📅 ${esc(m.date)}</span></div>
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
    $("#requestsList").innerHTML = list.length
      ? list.map(requestCard).join("")
      : `<div class="empty">Aucune demande pour le moment. Les nouvelles demandes et commandes s'afficheront ici automatiquement.</div>`;
  }

  function renderRecent() {
    $("#recentList").innerHTML = requests.length
      ? requests.slice(0, 5).map(requestCard).join("")
      : `<div class="empty">Aucune demande pour le moment.</div>`;
  }

  $("#searchInput")?.addEventListener("input", renderRequests);
  $("#statusFilter")?.addEventListener("change", renderRequests);
  const openFromCard = (e) => { const card = e.target.closest(".req-card"); if (card) openRequest(card.dataset.id); };
  $("#requestsList")?.addEventListener("click", openFromCard);
  $("#recentList")?.addEventListener("click", openFromCard);
  $("#refreshBtn")?.addEventListener("click", loadAll);
  $("#refreshBtn2")?.addEventListener("click", loadAll);

  function renderNotificationState() {
    const discordOn = Boolean(settings?.discordWebhook);
    const emailOn = Boolean(settings?.notifyEmail);
    const dd = $("#dotDiscord"), de = $("#dotEmail");
    if (dd) dd.className = "notif-dot " + (discordOn ? "ok" : "off");
    if (de) de.className = "notif-dot " + (emailOn ? "ok" : "off");
    const ds = $("#discordState"), es = $("#emailState");
    if (ds) ds.textContent = discordOn ? "Actif — nouvelles demandes envoyées sur Discord" : "Non configuré — les demandes restent dans l'admin";
    if (es) es.textContent = emailOn ? "Actif — notifications vers " + settings.notifyEmail : "Non configuré — les demandes restent dans l'admin";
    renderNotifState();
    const cs = $("#cloudState");
    if (cs) {
      const folder = ((settings && settings.cloudinary) || {}).folder || "heatprint";
      cs.textContent = cloudinaryOn()
        ? "Actif — les nouvelles images partent sur Cloudinary (dossier " + folder + "). Si Cloudinary échoue, l'image est enregistrée automatiquement dans Netlify Blobs."
        : "Non configuré — les images restent dans Netlify Blobs (stockage gratuit de Netlify).";
    }
  }

  function cloudinaryOn() {
    const cl = (settings && settings.cloudinary) || {};
    return Boolean(cl.cloudName && cl.apiKey && cl.apiSecret);
  }

  function fmtBytes(n) {
    const b = Number(n) || 0;
    if (b < 1024) return b + " o";
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " Ko";
    return (b / (1024 * 1024)).toFixed(2) + " Mo";
  }
  function fmtWhen(iso) {
    if (!iso) return "Aucun envoi";
    const d = new Date(iso);
    return isNaN(d) ? "—" : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }

  const EMPTY_STORAGE_PART = { count: 0, bytes: 0, lastAt: "" };

  function renderStorageState() {
    const t = storage || {};
    const cloud = t.cloudinary || EMPTY_STORAGE_PART;
    const blobs = t.blobs || EMPTY_STORAGE_PART;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("storeCloudCount", cloud.count + " envoi(s) · " + fmtBytes(cloud.bytes));
    set("storeCloudLast", "Dernier envoi : " + fmtWhen(cloud.lastAt));
    set("storeBlobCount", blobs.count + " envoi(s) · " + fmtBytes(blobs.bytes));
    set("storeBlobLast", "Dernier envoi : " + fmtWhen(blobs.lastAt));
    const on = cloudinaryOn();
    const folder = ((settings && settings.cloudinary) || {}).folder || "heatprint";
    const mode = $("#storeMode");
    if (mode) {
      mode.textContent = on
        ? "Chemin actuel : Cloudinary (dossier " + folder + "). Repli automatique vers Netlify Blobs si Cloudinary échoue."
        : "Chemin actuel : Netlify Blobs. Ajoutez les clés Cloudinary dans Paramètres pour activer Cloudinary.";
    }
    const dc = $("#dotCloud");
    if (dc) dc.className = "notif-dot " + (on ? "ok" : "off");
    const last = $("#storeLast");
    if (last) {
      last.textContent = t.last
        ? "Dernier média : " + (t.last.provider === "cloudinary" ? "Cloudinary" : "Netlify Blobs") + " · " + (t.last.kind || "media") + " · " + fmtBytes(t.last.bytes) + " · " + fmtWhen(t.last.at)
        : "Aucun média envoyé pour le moment.";
    }
  }

  /* ---------- Modal detail ---------- */
  const modal = $("#requestModal");
  function closeModal() { modal.hidden = true; }
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function openRequest(id) {
    const req = requests.find((r) => r.id === id);
    if (!req) return;
    const f = req.fields || {}, m = requestMeta(req);
    const fileHtml = (req.files || []).length
      ? `<div class="attach-list">${req.files.map((file) => {
          const url = file.dataUrl || file.url || ("/api/file?k=" + encodeURIComponent(file.key));
          return `<div class="attach-item"><span>📎 ${esc(file.name)} (${(file.size / 1024).toFixed(0)} Ko)</span><span><a href="${url}" target="_blank" rel="noopener">Voir</a> · <a href="${url}${url.includes("?") ? "&" : "?"}dl=1" download="${esc(file.name)}">Télécharger</a></span></div>`;
        }).join("")}</div>`
      : '<p class="muted small">Aucun fichier joint.</p>';

    $("#modalBody").innerHTML = `
      <h2>Demande de ${esc(f.name || "client")}</h2>
      <p class="muted small">${esc(req.ref || "")} · ${esc(m.date)}</p>
      <div class="detail-grid">
        <div class="detail-item"><small>Type</small><span>${esc(f.type || "—")}</span></div>
        <div class="detail-item"><small>Service</small><span>${esc(f.service || "—")}</span></div>
        <div class="detail-item"><small>Téléphone</small><span><a href="tel:${esc(String(f.phone || "").replace(/[^\d+]/g, ""))}">${esc(f.phone || "—")}</a></span></div>
        <div class="detail-item"><small>Email</small><span>${f.email ? `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>` : "—"}</span></div>
        <div class="detail-item"><small>Entreprise</small><span>${esc(f.company || "—")}</span></div>
        <div class="detail-item"><small>Quantité</small><span>${esc(f.quantity || "—")}</span></div>
        <div class="detail-item"><small>Budget</small><span>${esc(f.budget || "—")}</span></div>
        <div class="detail-item"><small>Date souhaitée</small><span>${esc(f.deadline || "—")}</span></div>
        <div class="detail-item full"><small>Message / commande</small><p>${esc(f.message || "—")}</p></div>
        <div class="detail-item full"><small>Fichiers joints</small>${fileHtml}</div>
      </div>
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
      </div>
    `;
    modal.hidden = false;
    $("#m-save").addEventListener("click", async () => {
      try {
        await api("update", { body: { id, status: $("#m-status").value, note: $("#m-note").value } });
        toast("Demande mise à jour", "ok");
        await loadAll(); openRequest(id);
      } catch (err) { toast(err.message, "error"); }
    });
    const sendBtn = $("#m-send");
    if (sendBtn) sendBtn.addEventListener("click", async () => {
      sendBtn.disabled = true; sendBtn.textContent = "Envoi…";
      try {
        await api("reply", { body: { id, subject: $("#m-subject").value, message: $("#m-reply").value } });
        toast("Email envoyé au client", "ok");
        await loadAll(); openRequest(id);
      } catch (err) { toast(err.message, "error"); sendBtn.disabled = false; sendBtn.textContent = "Envoyer l'email"; }
    });
    $("#m-delete").addEventListener("click", async () => {
      if (!confirm("Supprimer définitivement cette demande et ses fichiers ?")) return;
      try {
        await api("delete", { body: { id } });
        toast("Demande supprimée", "ok");
        closeModal(); await loadAll();
      } catch (err) { toast(err.message, "error"); }
    });
  }

  /* ---------- Generic editor helpers ---------- */
  const emptyBox = '<div class="empty">Aucun élément. Cliquez sur « Ajouter » ci-dessus.</div>';
  const V = (el, f) => { const n = el.querySelector(`[data-f="${f}"]`); return n ? n.value : ""; };
  const itemHead = (label, kind) => `<div class="item-head"><strong>${label}</strong><button type="button" class="remove-btn" data-remove="${kind}">Supprimer</button></div>`;

  /* ----- Boutique : designs ----- */
  function tplRow(t) {
    return `<div class="tpl-row editor-item" data-id="${esc(t.id || "")}">
      <img class="tpl-thumb" src="${esc(t.img || "")}" alt="" loading="lazy">
      <div class="tpl-fields">
        <div class="tpl-f1">
          <input type="text" data-f="title" value="${esc(t.title || "")}" placeholder="Titre du design" aria-label="Titre">
          <input type="text" data-f="category" list="tplCatList" value="${esc(t.category || "")}" placeholder="Catégorie" aria-label="Catégorie">
          <input type="text" data-f="price" value="${esc(t.price ?? "")}" placeholder="Prix" aria-label="Prix" class="w-price">
          <input type="text" data-f="tag" value="${esc(t.tag || "")}" placeholder="Badge" aria-label="Badge" class="w-tag">
          <button type="button" class="remove-btn" data-remove="template">Suppr.</button>
        </div>
        <div class="tpl-f2">
          <input type="text" data-f="img" value="${esc(t.img || "")}" placeholder="URL image : https://res.cloudinary.com/… ou /assets/templates/…" aria-label="Image">
          <label class="btn btn-sm btn-outline upload-btn">Téléverser<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden data-upload></label>
        </div>
      </div>
    </div>`;
  }

  function renderTemplatesEditor(list) {
    const box = $("#templatesEditor");
    const cats = Array.from(new Set(list.map((t) => t.category || "Autres"))).sort((a, b) => a.localeCompare(b, "fr"));
    box.innerHTML = (list.length ? list.map(tplRow).join("") : '<div class="empty">Aucun design. Cliquez sur « Ajouter un design ».</div>') +
      `<datalist id="tplCatList">${cats.map((c) => `<option value="${esc(c)}"></option>`).join("")}</datalist>`;
    const sel = $("#tplAdminCat");
    if (sel) {
      const cur = sel.value;
      sel.innerHTML = `<option value="">Toutes les catégories (${list.length})</option>` + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      if (cur && cats.includes(cur)) sel.value = cur;
    }
    const count = $("#tplCount"); if (count) count.textContent = list.length;
    applyTplFilter();
  }

  function readTemplates() {
    return $$(".tpl-row", $("#templatesEditor")).map((row) => ({
      id: row.dataset.id || "",
      title: V(row, "title").trim(), category: V(row, "category").trim() || "Autres",
      price: V(row, "price").trim() || "1900", tag: V(row, "tag").trim(), img: V(row, "img").trim()
    }));
  }

  function applyTplFilter() {
    const q = ($("#tplAdminSearch")?.value || "").toLowerCase().trim();
    const cat = $("#tplAdminCat")?.value || "";
    $$(".tpl-row", $("#templatesEditor")).forEach((row) => {
      const title = V(row, "title").toLowerCase(), rc = V(row, "category");
      row.classList.toggle("row-hidden", Boolean((q && !title.includes(q)) || (cat && rc !== cat)));
    });
  }
  $("#tplAdminSearch")?.addEventListener("input", applyTplFilter);
  $("#tplAdminCat")?.addEventListener("change", applyTplFilter);

  document.addEventListener("change", async (e) => {
    const input = e.target.closest("[data-upload]");
    if (!input) return;
    const file = input.files && input.files[0];
    if (!file) return;
    const row = input.closest(".tpl-row, .editor-item");
    const imgInput = row?.querySelector('[data-f="img"]');
    const thumb = row?.querySelector(".tpl-thumb, .prod-thumb");
    if (!imgInput) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return toast("Image JPG, PNG, WEBP ou GIF uniquement.", "error");
    if (file.size > 4 * 1024 * 1024) { input.value = ""; return toast("Image trop lourde (4 Mo max).", "error"); }
    const label = input.closest(".upload-btn");
    const old = label ? label.textContent : "";
    if (label) label.firstChild.textContent = "Envoi… ";
    try {
      const data = await uploadImage(file);
      imgInput.value = data.url;
      if (thumb) {
        if (thumb.tagName === "IMG") thumb.src = data.url;
        else { const im = document.createElement("img"); im.className = "prod-thumb"; im.alt = ""; im.src = data.url; thumb.replaceWith(im); }
      }
      if (data.provider === "cloudinary") {
        toast("Image téléversée sur Cloudinary. Enregistrez pour publier.", "ok");
      } else if (data.fallback) {
        toast("Cloudinary a échoué : image enregistrée dans Netlify Blobs. Enregistrez pour publier.", "ok");
      } else {
        toast("Image téléversée dans Netlify Blobs. Enregistrez pour publier.", "ok");
      }
    } catch (err) {
      toast(err.message, "error");
    } finally {
      if (label) label.firstChild.textContent = old; input.value = "";
    }
  });

  $("#addTemplate")?.addEventListener("click", () => {
    const list = readTemplates();
    const cat = ($("#tplAdminCat")?.value) || "T-shirts & citations";
    list.unshift({ id: "t" + Date.now().toString(36), title: "", category: cat, price: "1900", tag: "Nouveau", img: "" });
    renderTemplatesEditor(list);
    const first = $(".tpl-row", $("#templatesEditor"));
    if (first) { first.querySelector('[data-f="title"]').focus(); first.scrollIntoView({ block: "center" }); }
  });

  /* ----- Promos ----- */
  function renderPromosEditor(list) {
    $("#promosEditor").innerHTML = list.length ? list.map((p) => `
      <div class="editor-item" data-i="${esc(p.id || "")}">
        ${itemHead("Promo : " + esc(p.title || "nouvelle"), "promo")}
        <div class="form-row">
          <div class="field"><label>Titre</label><input type="text" data-f="title" value="${esc(p.title || "")}"></div>
          <div class="field"><label>Texte du badge (PROMO, DUO…)</label><input type="text" data-f="badge" value="${esc(p.badge || "")}"></div>
        </div>
        <div class="form-row three">
          <div class="field"><label>Prix (DA)</label><input type="text" data-f="price" value="${esc(p.price || "")}"></div>
          <div class="field"><label>Ancien prix (DA)</label><input type="text" data-f="oldPrice" value="${esc(p.oldPrice || "")}"></div>
          <div class="field"><label>Étiquette (ex : Pro)</label><input type="text" data-f="tag" value="${esc(p.tag || "")}"></div>
        </div>
        <div class="field"><label>Description</label><input type="text" data-f="text" value="${esc(p.text || "")}"></div>
        <div class="field"><label>Contenu du pack (un élément par ligne)</label><textarea rows="4" data-f="includes">${esc((p.includes || []).join("\n"))}</textarea></div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Produits ----- */
  function renderProductsEditor(list) {
    $("#productsEditor").innerHTML = list.length ? list.map((p) => `
      <div class="editor-item" data-i="${esc(p.id || "")}">
        ${itemHead("Produit : " + esc(p.name || "nouveau"), "product")}
        <div class="prod-row">
          ${p.img ? `<img class="prod-thumb" src="${esc(p.img)}" alt="" loading="lazy">` : `<span class="prod-thumb prod-thumb-empty" aria-hidden="true">${esc(p.icon || "🎁")}</span>`}
          <div class="tpl-fields">
            <div class="form-row three">
              <div class="field"><label>Icône (emoji)</label><input type="text" data-f="icon" value="${esc(p.icon || "")}"></div>
              <div class="field"><label>Nom</label><input type="text" data-f="name" value="${esc(p.name || "")}"></div>
              <div class="field"><label>Unité affichée</label><input type="text" data-f="unit" value="${esc(p.unit || "pièce")}"></div>
            </div>
            <div class="form-row">
              <div class="field" style="max-width:220px"><label>Prix unitaire (DA)</label><input type="number" min="0" step="50" data-f="price" value="${esc(p.price ?? "")}"></div>
              <div class="field"><label>Image du produit (optionnel)</label>
                <div class="tpl-f2">
                  <input type="text" data-f="img" value="${esc(p.img || "")}" placeholder="URL image (Cloudinary, /assets/…) ou téléversez" aria-label="Image">
                  <label class="btn btn-sm btn-outline upload-btn">Téléverser<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden data-upload></label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Paliers calculateur ----- */
  function renderCalcTiersEditor(list) {
    $("#calcTiersEditor").innerHTML = list.length ? list.map((t) => `
      <div class="editor-item" data-i="tier">
        ${itemHead("Palier", "calctier")}
        <div class="form-row">
          <div class="field"><label>À partir de (pièces)</label><input type="number" min="1" step="1" data-f="min" value="${esc(t.min ?? "")}"></div>
          <div class="field"><label>Remise (%)</label><input type="number" min="0" max="95" step="1" data-f="discount" value="${esc(t.discount ?? "")}"></div>
        </div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Services ----- */
  function renderServicesEditor(list) {
    $("#servicesEditor").innerHTML = list.length ? list.map((sv) => `
      <div class="editor-item" data-i="service">
        ${itemHead("Service", "service")}
        <div class="form-row">
          <div class="field" style="max-width:110px"><label>Icône (emoji)</label><input type="text" data-f="icon" value="${esc(sv.icon || "")}"></div>
          <div class="field"><label>Titre</label><input type="text" data-f="title" value="${esc(sv.title || "")}"></div>
        </div>
        <div class="field"><label>Description</label><textarea rows="2" data-f="text">${esc(sv.text || "")}</textarea></div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Packs ----- */
  function renderPricingEditor(list) {
    $("#pricingEditor").innerHTML = list.length ? list.map((p) => `
      <div class="editor-item" data-i="plan">
        ${itemHead("Offre : " + esc(p.name || "nouvelle"), "plan")}
        <div class="form-row">
          <div class="field"><label>Nom de l'offre</label><input type="text" data-f="name" value="${esc(p.name || "")}"></div>
          <div class="field"><label>Texte du bouton</label><input type="text" data-f="cta" value="${esc(p.cta || "")}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Prix (nombre pour panier, ou « Sur devis »)</label><input type="text" data-f="price" value="${esc(p.price || "")}"></div>
          <div class="field"><label>Suffixe (ex : DA / pièce)</label><input type="text" data-f="suffix" value="${esc(p.suffix || "")}"></div>
        </div>
        <div class="field"><label>Petite description</label><input type="text" data-f="text" value="${esc(p.text || "")}"></div>
        <div class="field"><label>Avantages (un par ligne)</label><textarea rows="4" data-f="features">${esc((p.features || []).join("\n"))}</textarea></div>
        <label class="check-row"><input type="checkbox" data-f="highlight" ${p.highlight ? "checked" : ""}> Mettre en avant cette offre (« Le plus demandé »)</label>
      </div>`).join("") : emptyBox;
  }
  /* ----- Paliers entreprise ----- */
  function renderTiersEditor(list) {
    $("#tiersEditor").innerHTML = list.length ? list.map((t) => `
      <div class="editor-item" data-i="tier">
        ${itemHead("Palier", "tier")}
        <div class="form-row">
          <div class="field"><label>Volume</label><input type="text" data-f="range" value="${esc(t.range || "")}"></div>
          <div class="field"><label>Remise</label><input type="text" data-f="discount" value="${esc(t.discount || "")}"></div>
        </div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Points forts Pro ----- */
  function renderProFeaturesEditor(list) {
    $("#proFeaturesEditor").innerHTML = list.length ? list.map((f) => `
      <div class="editor-item" data-i="pro">
        ${itemHead("Point fort", "pro")}
        <div class="form-row">
          <div class="field" style="max-width:110px"><label>Icône</label><input type="text" data-f="icon" value="${esc(f.icon || "")}"></div>
          <div class="field"><label>Titre</label><input type="text" data-f="title" value="${esc(f.title || "")}"></div>
        </div>
        <div class="field"><label>Texte</label><input type="text" data-f="text" value="${esc(f.text || "")}"></div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Étapes business ----- */
  function renderBizStepsEditor(list) {
    $("#bizStepsEditor").innerHTML = list.length ? list.map((s) => `
      <div class="editor-item" data-i="biz">
        ${itemHead("Étape", "biz")}
        <div class="field"><label>Titre</label><input type="text" data-f="title" value="${esc(s.title || "")}"></div>
        <div class="field"><label>Texte</label><textarea rows="2" data-f="text">${esc(s.text || "")}</textarea></div>
      </div>`).join("") : emptyBox;
  }
  /* ----- Bibliothèque ressources (affichage admin) ----- */
  let resFilter = "all";
  function renderResourcesLibrary(list) {
    const tabs = $("#admResTabs"), grid = $("#admResourcesGrid");
    if (!tabs || !grid) return;
    const resources = Array.isArray(list) ? list : [];
    const defs = [["all", "Tout"], ["video", "🎬 Vidéos"], ["guide", "📘 Guides PDF & adresses"], ["link", "🔗 Liens"]];
    tabs.innerHTML = defs.map(([v, l]) => `<button type="button" class="chip ${resFilter === v ? "active" : ""}" data-res="${v}">${l}</button>`).join("");
    const filtered = resources.filter((r) => resFilter === "all" || (r.type || "guide") === resFilter);
    grid.innerHTML = filtered.length ? filtered.map((r) => {
      const type = r.type || "guide";
      if (type === "video") {
        return `<article class="res-card res-video">
          <video controls preload="none" playsinline src="${esc(r.url)}"></video>
          <div class="res-body"><span class="res-tag">${esc(r.icon || "🎬")} ${esc(r.tag || "Vidéo")}</span><h3>${esc(r.title)}</h3><p>${esc(r.text || "")}</p>${r.meta ? `<small>${esc(r.meta)}</small>` : ""}</div>
        </article>`;
      }
      return `<article class="res-card">
        <div class="res-top"><span class="res-ico" aria-hidden="true">${esc(r.icon || "📘")}</span><span class="res-tag">${esc(r.tag || "Ressource")}</span></div>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.text || "")}</p>
        <div class="res-foot"><a class="btn btn-outline btn-sm" href="${esc(r.url)}" target="_blank" rel="noopener">${type === "link" ? "Ouvrir le lien ↗" : "Ouvrir ↗"}</a>${r.meta ? `<small>${esc(r.meta)}</small>` : ""}</div>
      </article>`;
    }).join("") : '<div class="empty">Aucune ressource dans cette catégorie.</div>';
  }

  /* ----- Ressources ----- */
  function renderResourcesEditor(list) {
    $("#resourcesEditor").innerHTML = list.length ? list.map((r) => `
      <div class="editor-item" data-i="${esc(r.id || "")}">
        ${itemHead("Ressource", "resource")}
        <div class="form-row">
          <div class="field"><label>Type</label><select data-f="type">
            <option value="guide" ${r.type === "guide" || !r.type ? "selected" : ""}>Guide (PDF / image)</option>
            <option value="video" ${r.type === "video" ? "selected" : ""}>Vidéo (MP4)</option>
            <option value="link" ${r.type === "link" ? "selected" : ""}>Lien externe</option>
          </select></div>
          <div class="field" style="max-width:110px"><label>Icône</label><input type="text" data-f="icon" value="${esc(r.icon || "")}"></div>
          <div class="field"><label>Étiquette</label><input type="text" data-f="tag" value="${esc(r.tag || "")}"></div>
        </div>
        <div class="field"><label>Titre</label><input type="text" data-f="title" value="${esc(r.title || "")}"></div>
        <div class="field"><label>Description</label><textarea rows="2" data-f="text">${esc(r.text || "")}</textarea></div>
        <div class="form-row">
          <div class="field"><label>URL (https://…, /assets/guides/…, /assets/videos/…)</label><input type="text" data-f="url" value="${esc(r.url || "")}"></div>
          <div class="field"><label>Méta (ex : PDF · 4 pages)</label><input type="text" data-f="meta" value="${esc(r.meta || "")}"></div>
        </div>
      </div>`).join("") : emptyBox;
  }

  async function uploadImage(file) {
    const fd = new FormData();
    fd.append("file", file, file.name);
    let res;
    try {
      res = await fetchWithTimeout(apiUrl("upload"), {
        method: "POST",
        headers: token ? { Authorization: "Bearer " + token } : {},
        body: fd
      }, 45000);
    } catch { throw new Error(networkHelp()); }
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) throw new Error("Réponse invalide du serveur (HTTP " + res.status + "). Réessayez.");
    const data = await res.json();
    if (res.status === 401) logout();
    if (!res.ok || !data.ok) throw new Error(data.error || "Échec de l'envoi de l'image.");
    return data;
  }

  function readEditor(box, type) {
    return $$(".editor-item", box).map((item) => {
      const id = item.dataset.i || "";
      const g = (f) => V(item, f);
      const lines = (f) => g(f).split("\n").map((x) => x.trim()).filter(Boolean);
      switch (type) {
        case "service": return { icon: g("icon"), title: g("title"), text: g("text") };
        case "plan": return { name: g("name"), cta: g("cta"), price: g("price"), suffix: g("suffix"), text: g("text"), features: lines("features"), highlight: Boolean(item.querySelector('[data-f="highlight"]')?.checked) };
        case "tier": return { range: g("range"), discount: g("discount") };
        case "pro": return { icon: g("icon"), title: g("title"), text: g("text") };
        case "promo": return { id, badge: g("badge"), title: g("title"), text: g("text"), price: g("price"), oldPrice: g("oldPrice"), tag: g("tag"), includes: lines("includes") };
        case "product": return { id, icon: g("icon"), name: g("name"), price: Number(g("price")) || 0, unit: g("unit"), img: g("img") };
        case "calctier": return { min: Number(g("min")) || 0, discount: Number(g("discount")) || 0 };
        case "biz": return { title: g("title"), text: g("text") };
        case "resource": return { id, type: g("type") || "guide", icon: g("icon"), tag: g("tag"), title: g("title"), text: g("text"), url: g("url"), meta: g("meta") };
        default: return {};
      }
    });
  }

  // Suppression d'une ligne (design, promo, produit, etc.)
  document.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove]");
    if (!rm) return;
    const item = rm.closest(".editor-item");
    const box = item.parentElement;
    item.remove();
    if (box && !box.querySelector(".editor-item")) box.innerHTML = emptyBox;
    if (box && box.id === "templatesEditor") { const c = $("#tplCount"); if (c) c.textContent = $$(".tpl-row", box).length; }
  });

  function addTo(editorId, type, value, render) {
    const box = $(editorId);
    const cur = readEditor(box, type);
    cur.push(value);
    render(cur);
  }
  $("#addPromo")?.addEventListener("click", () => addTo("#promosEditor", "promo", { id: "p" + Date.now().toString(36), badge: "PROMO", title: "", text: "", price: "", oldPrice: "", tag: "", includes: [] }, renderPromosEditor));
  $("#addProduct")?.addEventListener("click", () => addTo("#productsEditor", "product", { id: "pr" + Date.now().toString(36), icon: "🎁", name: "", price: 0, unit: "pièce" }, renderProductsEditor));
  $("#addCalcTier")?.addEventListener("click", () => addTo("#calcTiersEditor", "calctier", { min: 0, discount: 0 }, renderCalcTiersEditor));
  $("#addService")?.addEventListener("click", () => addTo("#servicesEditor", "service", { icon: "✨", title: "", text: "" }, renderServicesEditor));
  $("#addPlan")?.addEventListener("click", () => addTo("#pricingEditor", "plan", { name: "", cta: "Ajouter au panier", price: "", suffix: "DA", text: "", features: [], highlight: false }, renderPricingEditor));
  $("#addTier")?.addEventListener("click", () => addTo("#tiersEditor", "tier", { range: "", discount: "" }, renderTiersEditor));
  $("#addProFeature")?.addEventListener("click", () => addTo("#proFeaturesEditor", "pro", { icon: "✓", title: "", text: "" }, renderProFeaturesEditor));
  $("#addBizStep")?.addEventListener("click", () => addTo("#bizStepsEditor", "biz", { title: "", text: "" }, renderBizStepsEditor));
  $("#addResource")?.addEventListener("click", () => addTo("#resourcesEditor", "resource", { id: "r" + Date.now().toString(36), type: "guide", icon: "📘", tag: "Guide PDF", title: "", text: "", url: "", meta: "" }, renderResourcesEditor));
  $("#admResTabs")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-res]");
    if (!b) return;
    resFilter = b.getAttribute("data-res");
    const s = settings || DEFAULTS;
    renderResourcesLibrary(s.resources || []);
  });

  /* ---------- Fill all forms ---------- */
  function fillAll() {
    const s = settings || clone(DEFAULTS);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
    set("s-siteName", s.siteName); set("s-tagline", s.tagline); set("s-heroTitle", s.heroTitle); set("s-heroText", s.heroText);
    set("s-footerText", s.footerText);
    const listOf = (list, single) => { const a = (Array.isArray(list) ? list : []).map((x) => String(x ?? "").trim()).filter(Boolean); return (a.length ? a : (single ? [single] : [])).join("\n"); };
    set("s-phones", listOf(s.phones, s.phone)); set("s-whatsapps", listOf(s.whatsapps, s.whatsapp)); set("s-emails", listOf(s.emails, s.email));
    set("s-address", s.address); set("s-hours", s.hours);
    set("s-enterpriseTitle", s.enterpriseTitle); set("s-enterpriseText", s.enterpriseText);
    set("s-enterpriseFeatures", (s.enterpriseFeatures || []).join("\n"));
    set("s-discordWebhook", s.discordWebhook || ""); set("s-notifyEmail", s.notifyEmail || "");
    const cl = s.cloudinary || {};
    set("s-cloudName", cl.cloudName); set("s-cloudKey", cl.apiKey); set("s-cloudSecret", cl.apiSecret); set("s-cloudFolder", cl.folder || "heatprint");
    renderServicesEditor(s.services || []);
    renderPricingEditor(s.pricing || []);
    renderTiersEditor(s.enterpriseTiers || []);
    renderProFeaturesEditor(s.proFeatures || []);
    renderTemplatesEditor(s.templates || []);
    renderPromosEditor(s.promos || []);
    renderProductsEditor(s.products || []);
    const c = s.calc || {};
    set("c-expressPct", c.expressPct); set("c-designFee", c.designFee); set("c-designFreeFrom", c.designFreeFrom);
    set("c-deliveryFee", c.deliveryFee); set("c-freeDeliveryFrom", c.freeDeliveryFrom);
    renderCalcTiersEditor(c.tiers || []);
    const b = s.business || {};
    set("b-title", b.title); set("b-text", b.text); set("b-facts", (b.facts || []).join("\n"));
    renderBizStepsEditor(b.steps || []);
    renderResourcesEditor(s.resources || []);
    renderResourcesLibrary(s.resources || []);
  }

  /* ---------- Save : contenu ---------- */
  async function saveContent() {
    const status = $("#contentStatus");
    const val = (id) => document.getElementById(id).value;
    const lines = (id) => val(id).split("\n").map((x) => x.trim()).filter(Boolean);
    const phones = lines("s-phones"), whatsapps = lines("s-whatsapps"), emails = lines("s-emails");
    const payload = {
      siteName: val("s-siteName"), tagline: val("s-tagline"), heroTitle: val("s-heroTitle"), heroText: val("s-heroText"),
      footerText: val("s-footerText"),
      phones, whatsapps, emails,
      phone: phones[0] || "", whatsapp: (whatsapps[0] || "").replace(/\D/g, ""), email: emails[0] || "",
      address: val("s-address"), hours: val("s-hours"),
      services: readEditor($("#servicesEditor"), "service").filter((x) => x.title.trim()),
      pricing: readEditor($("#pricingEditor"), "plan").filter((x) => x.name.trim()),
      enterpriseTitle: val("s-enterpriseTitle"), enterpriseText: val("s-enterpriseText"),
      enterpriseFeatures: val("s-enterpriseFeatures").split("\n").map((x) => x.trim()).filter(Boolean),
      enterpriseTiers: readEditor($("#tiersEditor"), "tier").filter((x) => x.range.trim()),
      proFeatures: readEditor($("#proFeaturesEditor"), "pro").filter((x) => x.title.trim())
    };
    await persist(payload, status, "Contenu et tarifs enregistrés");
  }
  $("#saveContentBtn")?.addEventListener("click", saveContent);
  $("#saveContentBtn2")?.addEventListener("click", saveContent);

  /* ---------- Save : boutique ---------- */
  async function saveShop() {
    const status = $("#shopStatus");
    const all = readTemplates();
    const templates = all.filter((t) => t.title && t.img);
    const skipped = all.length - templates.length;
    const payload = {
      templates: templates.map((t, i) => Object.assign({}, t, { id: t.id || ("t" + Date.now().toString(36) + i) })),
      promos: readEditor($("#promosEditor"), "promo").filter((x) => x.title.trim()),
      products: readEditor($("#productsEditor"), "product").filter((x) => x.name.trim()),
      calc: {
        expressPct: Number(document.getElementById("c-expressPct").value) || 0,
        designFee: Number(document.getElementById("c-designFee").value) || 0,
        designFreeFrom: Number(document.getElementById("c-designFreeFrom").value) || 0,
        deliveryFee: Number(document.getElementById("c-deliveryFee").value) || 0,
        freeDeliveryFrom: Number(document.getElementById("c-freeDeliveryFrom").value) || 0,
        tiers: readEditor($("#calcTiersEditor"), "calctier").filter((x) => x.min > 0 && x.discount > 0)
      }
    };
    const ok = await persist(payload, status, "Boutique enregistrée");
    if (ok && skipped > 0) toast(`${skipped} design(s) sans titre ou sans image ignoré(s).`, "error");
  }
  $("#saveShopBtn")?.addEventListener("click", saveShop);
  $("#saveShopBtn2")?.addEventListener("click", saveShop);

  /* ---------- Save : académie ---------- */
  async function saveAcademy() {
    const status = $("#academyStatus");
    const val = (id) => document.getElementById(id).value;
    const payload = {
      business: {
        title: val("b-title"), text: val("b-text"),
        facts: val("b-facts").split("\n").map((x) => x.trim()).filter(Boolean),
        steps: readEditor($("#bizStepsEditor"), "biz").filter((x) => x.title.trim())
      },
      resources: readEditor($("#resourcesEditor"), "resource").filter((x) => x.title.trim() && x.url.trim())
        .map((r, i) => Object.assign({}, r, { id: r.id || ("r" + Date.now().toString(36) + i) }))
    };
    const ok = await persist(payload, status, "Académie enregistrée");
    if (ok) renderResourcesLibrary(payload.resources);
  }
  $("#saveAcademyBtn")?.addEventListener("click", saveAcademy);
  $("#saveAcademyBtn2")?.addEventListener("click", saveAcademy);

  /* ---------- Settings ---------- */
  async function saveSettings() {
    const status = $("#settingsStatus");
    const payload = {
      discordWebhook: document.getElementById("s-discordWebhook").value.trim(),
      notifyEmail: document.getElementById("s-notifyEmail").value.trim()
    };
    await persist(payload, status, "Paramètres enregistrés");
    renderNotificationState();
  }
  $("#saveSettingsBtn")?.addEventListener("click", saveSettings);
  $("#saveSettingsBtn2")?.addEventListener("click", saveSettings);

  async function saveCloud() {
    const val = (id) => (document.getElementById(id)?.value || "").trim();
    const status = $("#settingsStatus");
    const payload = { cloudinary: { cloudName: val("s-cloudName"), apiKey: val("s-cloudKey"), apiSecret: val("s-cloudSecret"), folder: val("s-cloudFolder") || "heatprint" } };
    await persist(payload, status, "Stockage Cloudinary enregistré");
    renderNotificationState();
  }
  async function testCloud() {
    try {
      const d = await api("test-cloudinary", { body: {} });
      if (d.storage) storage = d.storage;
      renderStorageState();
      toast("Connexion Cloudinary OK : image de test envoyée", "ok");
    } catch (err) { toast(err.message, "error"); }
  }
  $("#saveCloudBtn")?.addEventListener("click", saveCloud);
  $("#testCloudBtn")?.addEventListener("click", testCloud);
  $("#clearCloudBtn")?.addEventListener("click", () => {
    ["s-cloudName", "s-cloudKey", "s-cloudSecret"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = ""; });
    saveCloud();
  });

  /* ---------- Notifications Chrome (nouvelle demande) ---------- */
  const NOTIF_KEY = "hp_notify_on";
  let notifOn = sessionStorage.getItem(NOTIF_KEY) === "1";
  let swReg = null;
  let notifTimer = null;
  const knownIds = new Set();

  async function registerSw() {
    if (!("serviceWorker" in navigator)) return null;
    try { swReg = await navigator.serviceWorker.register("/sw.js"); } catch { swReg = null; }
    return swReg;
  }
  registerSw();

  function notifStatusText() {
    if (!("Notification" in window)) return "Ce navigateur ne supporte pas les notifications.";
    if (Notification.permission === "denied") return "Notifications bloquées par Chrome. Autorisez-les dans les réglages du site (icône à gauche de l'adresse).";
    if (Notification.permission !== "granted") return "Non activées. Cliquez sur « Activer » et acceptez la demande de Chrome.";
    return notifOn ? "Activées — une notification arrive à chaque nouvelle demande (page admin ouverte)." : "Autorisées mais désactivées. Cliquez sur « Activer ».";
  }
  function renderNotifState() {
    const el = $("#notifState");
    if (el) el.textContent = notifStatusText();
  }

  async function showNotif(title, body) {
    const opts = { body, icon: "/assets/icons/icon-192.png", badge: "/assets/icons/icon-192.png", tag: "hp-" + Date.now(), data: { url: "/admin" } };
    try {
      const reg = swReg || (await navigator.serviceWorker.getRegistration());
      if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
    } catch {}
    try { new Notification(title, opts); return true; } catch { return false; }
  }

  async function checkNewRequests() {
    if (!notifOn || !token) return;
    try {
      const data = await api("list");
      const all = data.requests || [];
      const fresh = all.filter((r) => !knownIds.has(r.id) && (r.status || "nouveau") === "nouveau");
      all.forEach((r) => knownIds.add(r.id));
      if (!fresh.length) return;
      for (const r of fresh.slice(0, 3)) {
        const f = r.fields || {};
        await showNotif("Nouvelle demande — " + (f.name || "client"), [f.service, f.phone, (f.message || "").slice(0, 90)].filter(Boolean).join(" · "));
      }
      if (fresh.length > 3) await showNotif("HeatPrint DZ — " + (fresh.length - 3) + " autres demandes", "Ouvrez l'admin pour voir toutes les demandes.");
      loadAll();
    } catch {}
  }
  function startNotifPolling() {
    if (notifTimer) clearInterval(notifTimer);
    notifTimer = setInterval(checkNewRequests, 30000);
  }

  async function enableNotifs() {
    if (!("Notification" in window)) return toast("Ce navigateur ne supporte pas les notifications.", "error");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { renderNotifState(); return toast("Notifications non autorisées. Autorisez-les dans Chrome (icône à gauche de l'adresse).", "error"); }
    } catch { return toast("Impossible de demander l'autorisation.", "error"); }
    notifOn = true; sessionStorage.setItem(NOTIF_KEY, "1");
    await registerSw();
    renderNotifState(); startNotifPolling();
    toast("Notifications Chrome activées", "ok");
    await showNotif("Notifications activées", "Vous recevrez une alerte à chaque nouvelle demande client.");
  }
  function disableNotifs() {
    notifOn = false; sessionStorage.setItem(NOTIF_KEY, "0");
    if (notifTimer) { clearInterval(notifTimer); notifTimer = null; }
    renderNotifState();
    toast("Notifications désactivées", "ok");
  }
  async function testNotif() {
    if (!("Notification" in window) || Notification.permission !== "granted") return toast("Cliquez d'abord sur « Activer les notifications Chrome ».", "error");
    const ok = await showNotif("Test de notification", "Les notifications Chrome fonctionnent pour les nouvelles demandes.");
    toast(ok ? "Notification de test envoyée" : "Notification impossible dans ce navigateur", ok ? "ok" : "error");
  }
  $("#notifEnableBtn")?.addEventListener("click", enableNotifs);
  $("#notifDisableBtn")?.addEventListener("click", disableNotifs);
  $("#notifTestBtn")?.addEventListener("click", testNotif);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkNewRequests(); });
  if (notifOn && "Notification" in window && Notification.permission === "granted") startNotifPolling();

  async function testDiscord() {
    try { await api("test-discord", { body: {} }); toast("Message de test envoyé sur Discord", "ok"); }
    catch (err) { toast(err.message, "error"); }
  }
  async function testEmail() {
    try { const d = await api("test-email", { body: {} }); toast("Email de test envoyé (" + d.provider + ")", "ok"); }
    catch (err) { toast(err.message, "error"); }
  }
  $("#testDiscordBtn")?.addEventListener("click", testDiscord);
  $("#quickDiscordTest")?.addEventListener("click", testDiscord);
  $("#testEmailBtn")?.addEventListener("click", testEmail);
  $("#quickEmailTest")?.addEventListener("click", testEmail);
  $("#clearDiscordBtn")?.addEventListener("click", () => { document.getElementById("s-discordWebhook").value = ""; saveSettings(); });

  $("#changePwBtn")?.addEventListener("click", async () => {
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
  else showLogin();
})();
