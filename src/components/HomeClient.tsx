      {/* CUSTOMIZER + ORDER */}
      <section id="customizer" className="container-shell py-12 scroll-mt-24">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-sm text-brand-600 font-semibold">{T.customize}</p>
                <h2 className="text-2xl font-extrabold">{lang === "ar" ? selected?.name_ar : selected?.name_fr}</h2>
              </div>
              <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 border border-brand-200 dark:border-brand-800">5-en-1</span>
            </div>
            <div className="aspect-square max-h-[460px] mx-auto bg-[#f8faf9] dark:bg-slate-800/30 rounded-2xl overflow-hidden border border-[var(--border)]">
              <ProductMockup type={selected?.mockup_type || "mug"} color={color} logoUrl={logoUrl} text={customText} />
            </div>
            <p className="text-xs text-[var(--muted)] mt-3 text-center">{T.preview} — {lang === "ar" ? "المعاينة تقريبية للعرض" : "Aperçu indicatif"}</p>
          </div>

          <div className="card p-5 sm:p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Palette size={18} className="text-brand-600" /> {T.customize}</h3>

            {/* product selector */}
            <label className="label">{T.products}</label>
            <select className="input mb-4" value={selected?.id || ""} onChange={(e) => { const p = products.find(x => x.id === Number(e.target.value)); if (p) pickProduct(p); }}>
              {products.map(p => <option key={p.id} value={p.id}>{lang === "ar" ? p.name_ar : p.name_fr} — {formatDA(p.base_price, lang)}</option>)}
            </select>

            {/* color */}
            <label className="label">{T.color}</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {(selected?.colors || ["#ffffff"]).map((c) => (
                <button key={c} onClick={() => setColor(c)} className={`h-9 w-9 rounded-full border-2 transition ${color === c ? "border-brand-500 scale-110 ring-2 ring-brand-200" : "border-slate-300 dark:border-slate-600"}`} style={{ background: c }} aria-label={c} />
              ))}
            </div>

            {/* size */}
            <label className="label">{T.size}</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {(selected?.sizes || ["Standard"]).map((s) => (
                <button key={s} onClick={() => setSize(s)} className={`px-3 py-2 rounded-lg text-sm border transition ${size === s ? "bg-brand-600 text-white border-brand-600" : "border-[var(--border)] hover:border-brand-400"}`}>{s}</button>
              ))}
            </div>

            {/* logo upload */}
            <label className="label">{T.uploadLogo}</label>
            <div className="flex items-center gap-3 mb-1">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
              <button type="button" onClick={() => fileRef.current?.click()} className="btn-outline !py-2.5 text-sm" disabled={uploading}>
                <Upload size={16} /> {uploading ? "..." : T.uploadLogo}
              </button>
              {logoUrl && (
                <button type="button" onClick={() => setLogoUrl(null)} className="text-sm text-rose-600 hover:underline inline-flex items-center gap-1"><X size={14} />{T.removeLogo}</button>
              )}
              {logoUrl && <img src={logoUrl} alt="logo" className="h-12 w-12 object-contain rounded-lg border border-[var(--border)] bg-white" />}
            </div>
            <p className="text-xs text-[var(--muted)] mb-4">{T.uploadHint}</p>

            {/* text */}
            <label className="label"><span className="inline-flex items-center gap-1"><Type size={14} /> {T.addText}</span></label>
            <input className="input mb-4" value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder={T.textPlaceholder} maxLength={40} />

            {/* qty */}
            <label className="label">{T.quantity}</label>
            <div className="flex items-center gap-3 mb-5">
              <button type="button" className="btn-outline !px-4 !py-2" onClick={() => setQty(q => Math.max(1, q - 1))}>-</button>
              <input type="number" min={1} max={999} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(999, Number(e.target.value) || 1)))} className="input !w-24 text-center font-bold" />
              <button type="button" className="btn-outline !px-4 !py-2" onClick={() => setQty(q => Math.min(999, q + 1))}>+</button>
              {qty >= 5 && <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">{T.save} {formatDA(discount, lang)}</span>}
            </div>

            {/* price breakdown */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-[var(--border)] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-[var(--muted)]">{T.unitPrice}</span><span className="font-semibold">{formatDA(unitPrice, lang)} {qty >= 5 && <span className="text-emerald-600 text-xs">({T.pricePack5})</span>}</span></div>
              <div className="flex justify-between"><span className="text-[var(--muted)]">{T.subtotal} ({qty} {T.pieces})</span><span className="font-semibold">{formatDA(subtotal, lang)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--muted)]">{T.discount}</span><span className={`font-semibold ${discount > 0 ? "text-emerald-600" : ""}`}>- {formatDA(discount, lang)}</span></div>
              <div className="flex justify-between items-center gap-3">
                <span className="text-[var(--muted)]">{T.deliveryFee}</span>
                <span className="font-semibold">{wilaya ? formatDA(deliveryFee, lang) : <span className="text-xs text-[var(--muted)]">{T.selectWilaya}</span>}</span>
              </div>
              <div className="border-t border-[var(--border)] pt-2.5 flex justify-between items-center">
                <span className="font-bold">{T.total}</span>
                <span className="text-xl font-extrabold text-brand-700 dark:text-brand-400">{formatDA(total, lang)}</span>
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">💵 {T.codNote}</p>
            </div>

            <button onClick={() => { setOrderOpen(true); setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100); }} className="btn-primary w-full mt-5 text-base !py-3.5">
              <ShoppingBag size={18} /> {T.orderNow} — {formatDA(total, lang)}
            </button>
          </div>
        </div>
      </section>
      {/* ORDER FORM */}
      {orderOpen && (
        <section ref={formRef} className="container-shell pb-4 scroll-mt-24">
          <div className="card p-5 sm:p-6 max-w-4xl mx-auto border-brand-200 dark:border-brand-800">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-xl font-extrabold">{T.checkout}</h3>
                <p className="text-sm text-[var(--muted)]">{T.codNote}</p>
              </div>
              <button onClick={() => setOrderOpen(false)} className="btn-ghost !p-2"><X /></button>
            </div>

            {orderStatus === "success" ? (
              <div className="text-center py-10">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4"><CheckCircle2 size={34} /></div>
                <h4 className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">{T.orderSuccess}</h4>
                <p className="mt-2 text-[var(--muted)]">{T.orderCode}: <span className="font-mono font-bold text-[var(--fg)] text-lg">{orderCode}</span></p>
                <p className="text-sm text-[var(--muted)] mt-1">{T.trackHint}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a href={`/track?code=${encodeURIComponent(orderCode)}&phone=${encodeURIComponent(phone)}`} className="btn-primary">{T.trackOrder}</a>
                  <a href={waLink(settings.whatsapp, `مرحبا، أريد متابعة طلبي ${orderCode}`)} target="_blank" rel="noreferrer" className="btn-outline"><MessageCircle size={16} /> WhatsApp</a>
                </div>
              </div>
            ) : (
              <form onSubmit={submitOrder} className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2 font-semibold text-sm text-[var(--muted)]">{T.customerInfo}</div>
                <div>
                  <label className="label">{T.fullName} *</label>
                  <input className="input" value={name} onChange={e => setName(e.target.value)} required placeholder={lang === "ar" ? "الاسم واللقب" : "Nom complet"} />
                </div>
                <div>
                  <label className="label">{T.phone} *</label>
                  <input className="input" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="05 / 06 / 07 XX XX XX XX" dir="ltr" />
                </div>
                <div>
                  <label className="label">{T.email}</label>
                  <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" dir="ltr" />
                </div>
                <div>
                  <label className="label">{T.wilaya} *</label>
                  <select className="input" value={wilayaCode} onChange={e => setWilayaCode(e.target.value)}>
                    {wilayas.map(w => <option key={w.code} value={w.code}>{w.code} - {lang === "ar" ? w.name_ar : w.name_fr}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">{T.commune} *</label>
                  <input className="input" value={commune} onChange={e => setCommune(e.target.value)} required placeholder={lang === "ar" ? "البلدية" : "Commune"} />
                </div>
                <div>
                  <label className="label">{T.deliveryType} *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setDeliveryType("home")} className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${deliveryType === "home" ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300" : "border-[var(--border)]"}`}>
                      🏠 {T.homeDelivery}
                      <span className="block text-xs text-[var(--muted)] mt-0.5">{wilaya ? formatDA(wilaya.delivery_home, lang) : "-"}</span>
                    </button>
                    <button type="button" onClick={() => setDeliveryType("desk")} className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${deliveryType === "desk" ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300" : "border-[var(--border)]"}`}>
                      🏢 {T.deskDelivery}
                      <span className="block text-xs text-[var(--muted)] mt-0.5">{wilaya ? formatDA(wilaya.delivery_desk, lang) : "-"}</span>
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="label">{T.address} {deliveryType === "home" ? "*" : `(${lang === "ar" ? "اختياري" : "optionnel"})`}</label>
                  <input className="input" value={address} onChange={e => setAddress(e.target.value)} required={deliveryType === "home"} placeholder={lang === "ar" ? "الحي، الشارع، رقم المنزل..." : "Quartier, rue, n°..."} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">{T.notes}</label>
                  <textarea className="input min-h-[90px]" value={notes} onChange={e => setNotes(e.target.value)} placeholder={lang === "ar" ? "أي ملاحظة على الطلب (لون، مقاس، وقت الاستلام...)" : "Remarques (couleur, taille, disponibilité...)"} />
                </div>

                <div className="md:col-span-2 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-900 dark:text-amber-200">💵 {T.cod}</span>
                    <span className="font-extrabold text-lg text-amber-900 dark:text-amber-200">{T.total}: {formatDA(total, lang)}</span>
                  </div>
                  <p className="text-amber-800/80 dark:text-amber-300/80 mt-1">{T.codNote}</p>
                </div>

                {orderError && <div className="md:col-span-2 text-sm text-rose-600 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl px-4 py-3">{orderError}</div>}

                <div className="md:col-span-2 flex flex-wrap gap-3 items-center">
                  <button type="submit" disabled={orderStatus === "sending"} className="btn-primary !py-3.5 min-w-[240px]">
                    {orderStatus === "sending" ? T.sending : T.placeOrder}
                  </button>
                  <p className="text-xs text-[var(--muted)]">{lang === "ar" ? "بالضغط على تأكيد، سيتواصل معك صاحب الورشة لتأكيد الطلب." : "En confirmant, l'atelier vous contactera pour valider la commande."}</p>
                </div>
              </form>
            )}
          </div>
        </section>
      )}
      {/* PROMOS */}
      <section id="collections" className="container-shell py-14">
        <div className="mb-8">
          <h2 className="section-title">{T.collectionsTitle}</h2>
          <p className="section-sub">{T.collectionsSub}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {promos.map((p) => {
            const pct = Math.round((1 - p.promo_total / p.original_total) * 100);
            const product = products.find(pr => pr.slug === p.product_slug);
            return (
              <div key={p.id} className="card p-5 relative overflow-hidden">
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="badge bg-amber-400 text-amber-950 font-extrabold">-{pct}%</span>
                  <span className="badge bg-brand-600 text-white">{lang === "ar" ? p.badge_ar : p.badge_fr}</span>
                </div>
                <div className="h-40 rounded-xl bg-[#f8faf9] dark:bg-slate-800/40 mb-4 flex items-center justify-center p-4">
                  {product ? <ProductMockup type={product.mockup_type} color={product.colors?.[0] || "#fff"} text="LOGO" /> : <Package size={48} className="text-brand-300" />}
                </div>
                <h3 className="font-extrabold text-lg">{lang === "ar" ? p.title_ar : p.title_fr}</h3>
                <p className="text-sm text-[var(--muted)] mt-1">{lang === "ar" ? p.description_ar : p.description_fr}</p>
                <div className="mt-4 flex items-end gap-3">
                  <span className="text-2xl font-extrabold text-brand-700 dark:text-brand-400">{formatDA(p.promo_total, lang)}</span>
                  <span className="text-sm text-[var(--muted)] line-through mb-1">{formatDA(p.original_total, lang)}</span>
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 font-medium">{T.save} {formatDA(p.original_total - p.promo_total, lang)}</p>
                <button onClick={() => { if (product) { pickProduct(product); setQty(p.min_qty); } }} className="btn-primary w-full mt-4 !py-2.5">{T.orderBundle}</button>
              </div>
            );
          })}
        </div>
      </section>

      {/* IDEAS */}
      <section id="ideas" className="container-shell py-14 border-t border-[var(--border)]">
        <div className="mb-6">
          <h2 className="section-title">{T.ideasTitle}</h2>
          <p className="section-sub">{T.ideasSub}</p>
        </div>
        <div className="flex flex-wrap gap-2 mb-6">
          {(["all","seasonal","b2b","gifts","pro"] as const).map(cat => (
            <button key={cat} onClick={() => setIdeaCat(cat)} className={`px-4 py-2 rounded-full text-sm font-medium border transition ${ideaCat===cat ? "bg-brand-600 text-white border-brand-600" : "border-[var(--border)] hover:border-brand-400"}`}>
              {T.categories[cat]}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {filteredIdeas.map((idea, i) => (
            <button key={i} onClick={() => applyIdea(idea)} className="card p-4 text-center hover:border-brand-400 hover:-translate-y-0.5 transition">
              <div className="h-14 w-14 rounded-2xl mx-auto mb-3 flex items-center justify-center text-2xl" style={{ background: `${idea.color}18` }}>
                <span>{idea.emoji}</span>
              </div>
              <p className="font-bold text-sm leading-snug">{lang === "ar" ? idea.ar : idea.fr}</p>
              <p className="text-[10px] text-[var(--muted)] mt-1">{lang === "ar" ? idea.fr : idea.ar}</p>
            </button>
          ))}
        </div>
      </section>

      {/* VIDEOS */}
      <section id="videos" className="container-shell py-14 border-t border-[var(--border)]">
        <div className="mb-8">
          <h2 className="section-title">{T.videosTitle}</h2>
          <p className="section-sub">{T.videosSub}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {VIDEOS.map((v, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-video bg-slate-900">
                <iframe
                  src={v.url}
                  title={lang === "ar" ? v.title_ar : v.title_fr}
                  className="w-full h-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-4">
                <p className="font-semibold text-sm flex items-center gap-2"><PlayCircle size={16} className="text-brand-600" /> {lang === "ar" ? v.title_ar : v.title_fr}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--muted)] mt-4">* {lang === "ar" ? "يمكنك استبدال روابط الفيديو من لوحة الإدارة لاحقاً (قسم الإعدادات/المحتوى)." : "Vous pouvez remplacer ces vidéos plus tard depuis l'admin."}</p>
      </section>
      {/* CONTACT */}
      <section id="contact" className="container-shell py-14 border-t border-[var(--border)]">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="section-title">{T.contactTitle}</h2>
            <p className="section-sub">{T.contactSub}</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              <a href={telLink(settings.phone)} className="card p-4 hover:border-brand-400 transition flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-brand-600"><Phone size={18} /></div>
                <div><p className="font-semibold text-sm">{T.callUs}</p><p className="text-[var(--muted)] text-sm" dir="ltr">{settings.phone}</p></div>
              </a>
              <a href={waLink(settings.whatsapp, "مرحبا، أريد الاستفسار عن الطباعة الحرارية")} target="_blank" rel="noreferrer" className="card p-4 hover:border-green-400 transition flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600"><MessageCircle size={18} /></div>
                <div><p className="font-semibold text-sm">{T.whatsappUs}</p><p className="text-[var(--muted)] text-sm" dir="ltr">{settings.whatsapp}</p></div>
              </a>
              <a href={`mailto:${settings.owner_email}`} className="card p-4 hover:border-brand-400 transition flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-brand-600"><Mail size={18} /></div>
                <div><p className="font-semibold text-sm">{T.emailUs}</p><p className="text-[var(--muted)] text-sm break-all" dir="ltr">{settings.owner_email}</p></div>
              </a>
              <div className="card p-4 flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600"><MapPin size={18} /></div>
                <div><p className="font-semibold text-sm">{T.location}</p><p className="text-[var(--muted)] text-sm">{lang === "ar" ? settings.location_ar : settings.location_fr}</p></div>
              </div>
            </div>
            <div className="mt-6 card p-5 bg-brand-50/60 dark:bg-brand-900/10 border-brand-100 dark:border-brand-900">
              <p className="font-bold text-brand-800 dark:text-brand-300 mb-1">💵 {T.cod}</p>
              <p className="text-sm text-brand-900/80 dark:text-brand-200/80">{T.codNote}</p>
            </div>
          </div>

          <div className="card p-5 sm:p-6">
            <h3 className="font-bold text-lg mb-4">{T.sendMessage}</h3>
            <form onSubmit={submitContact} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">{T.fullName} *</label>
                  <input name="name" className="input" required placeholder={lang === "ar" ? "اسمك" : "Votre nom"} />
                </div>
                <div>
                  <label className="label">{T.phone} *</label>
                  <input name="phone" className="input" required placeholder="05 / 06 / 07..." dir="ltr" />
                </div>
              </div>
              <div>
                <label className="label">{T.email}</label>
                <input name="email" type="email" className="input" placeholder="email@example.com" dir="ltr" />
              </div>
              <div>
                <label className="label">{T.subject}</label>
                <input name="subject" className="input" placeholder={lang === "ar" ? "مثال: طلب 20 تيشيرت لفريق" : "Ex: 20 t-shirts pour une équipe"} />
              </div>
              <div>
                <label className="label">{T.message} *</label>
                <textarea name="message" className="input min-h-[130px]" required placeholder={lang === "ar" ? "اكتب تفاصيل طلبك أو سؤالك..." : "Décrivez votre besoin..."} />
              </div>
              <button type="submit" className="btn-primary w-full">{T.sendMessage}</button>
              <p className="text-xs text-[var(--muted)] text-center">{lang === "ar" ? "نرد عادة عبر الهاتف أو واتساب في أسرع وقت." : "Nous répondons rapidement par téléphone ou WhatsApp."}</p>
            </form>
          </div>
        </div>
      </section>

      <Footer settings={settings} />
      <WhatsAppFloat phone={settings.whatsapp} message={lang === "ar" ? "مرحبا، أريد طلب طباعة مخصصة" : "Bonjour, je veux une impression personnalisée"} />
    </div>
  );
}

async function compressImage(file: File, maxDim: number, quality: number): Promise<Blob> {
  const dataUrl = await fileToDataUrlCompressed(file, maxDim, quality);
  const res = await fetch(dataUrl);
  return await res.blob();
}

function fileToDataUrlCompressed(file: File, maxDim: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read error"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image load error"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("no canvas"));
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        // prefer webp, fallback jpeg
        let out = canvas.toDataURL("image/webp", quality);
        if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", quality);
        resolve(out);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
