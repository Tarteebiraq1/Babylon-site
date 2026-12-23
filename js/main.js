/* Plain JavaScript, no dependencies. Runs from file:// as well as from a server. */
(() => {
  const S = window.SITE || {};
  const html = document.documentElement;
  const ar = html.lang === "ar";
  const L = ar ? "ar" : "en";
  const root = html.dataset.root || "";           // "" for Arabic pages, "../" for /en/
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const digits = n => ar ? String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const T = ar ? {
    months: ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"],
    undated: "بلا تاريخ",  all: "الكل", aim: "الهدف:",
    drive: "حملة", drives: "الحملات", now: "حملة مفتوحة الآن", give: "ادعم الحملة",
    count: n => n === 0 ? "لا نتائج" : n === 1 ? "نشاط واحد" : n === 2 ? "نشاطان" : `${digits(n)} ${n < 11 ? "نشاطات" : "نشاطاً"}`,
    copied: "تم النسخ", noCopy: "تعذّر النسخ، حدّد النص يدوياً",
    name: "اكتب اسمك.", reach: "اكتب رقم هاتف أو بريداً إلكترونياً صحيحاً حتى نتمكن من الرد.", msg: "اكتب رسالتك في عشرة أحرف على الأقل.",
    from: "الاسم", back: "للرد", photo: (i, n) => `${digits(i)} من ${digits(n)}`
  } : {
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    undated: "Undated",  all: "All", aim: "Aim:",
    drive: "Campaign", drives: "Campaigns", now: "Open now", give: "Support this campaign",
    count: n => n === 1 ? "1 activity" : `${n || "No"} activities`,
    copied: "Copied", noCopy: "Could not copy. Select the text instead.",
    name: "Enter your name.", reach: "Enter a valid phone number or email so we can reply.", msg: "Write at least ten characters.",
    from: "Name", back: "Reply to", photo: (i, n) => `${i} of ${n}`
  };

  const month = d => d.includes("-") ? T.months[d.split("-")[1] - 1] : "";
  const src = (name, small) => `${root}assets/images/${name}${small && S.photos.find(p => p[0] === name)?.[4] > 900 ? "-640" : ""}.webp`;

  /* Navigation ----------------------------------------------------------- */
  const burger = $(".burger"), nav = $(".nav");
  if (burger) {
    const set = open => { burger.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); burger.focus(); } });
    document.addEventListener("click", e => { if (!e.target.closest(".top")) set(false); });
  }

  const icon = k => `<span class="badge"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${k}"/></svg></span>`;

  /* The house: windows light up one by one, and the sign over the door names the one you point at */
  const house = $(".house");
  if (house) {
    const wins = $$(".win", house), sign = $(".sign", house), [a, b] = $$("text", sign), first = [a.textContent, b.textContent];
    const write = (x, y) => {
      a.textContent = x; b.textContent = y; a.setAttribute("y", y ? 176 : 194);
      sign.classList.toggle("long", Math.max(x.length, y.length) > 8);
    };
    wins.forEach((w, i) => calm ? w.classList.add("on") : setTimeout(() => w.classList.add("on"), 500 + i * 170));
    $$("[data-a]", house).forEach(w => {
      for (const e of ["pointerenter", "focus"]) w.addEventListener(e, () => write(w.dataset.a, w.dataset.b));
      for (const e of ["pointerleave", "blur"]) w.addEventListener(e, () => write(...first));
    });
  }

  /* One coat lights for each child, once the panel is in view */
  const coats = $(".coats");
  if (coats && !calm) {
    coats.classList.add("wait");
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { coats.classList.remove("wait"); o.disconnect(); } }, { threshold: .35 }).observe(coats);
  }

  /* Programs: the plain list of links becomes tabs; programs.html#food opens that one */
  const tabs = $("#tabs");
  if (tabs) {
    const links = $$("a", tabs), panels = links.map(l => $(l.hash));
    tabs.setAttribute("role", "tablist");
    const pick = (i, focus) => links.forEach((l, k) => {
      const on = k === i;
      l.setAttribute("aria-selected", on); l.tabIndex = on ? 0 : -1; panels[k].hidden = !on;
      if (on) { tabs.scrollTo({ left: l.offsetLeft - (tabs.clientWidth - l.offsetWidth) / 2 }); if (focus) l.focus(); }
    });
    links.forEach((l, i) => {
      l.setAttribute("role", "tab"); l.id = "tab-" + l.hash.slice(1); l.setAttribute("aria-controls", l.hash.slice(1));
      panels[i].setAttribute("role", "tabpanel"); panels[i].setAttribute("aria-labelledby", l.id);
      l.addEventListener("click", e => {
        e.preventDefault(); history.replaceState(null, "", l.hash); pick(i);
        const top = panels[i].getBoundingClientRect().top;
        if (top < 0 || top > innerHeight * .7) $(".tabs").scrollIntoView();
      });
    });
    tabs.addEventListener("keydown", e => {
      const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: ar ? -1 : 1, ArrowLeft: ar ? 1 : -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const i = (links.indexOf(document.activeElement) + step + links.length) % links.length;
      history.replaceState(null, "", links[i].hash); pick(i, true);
    });
    const byHash = () => { const i = links.findIndex(l => l.hash === location.hash); pick(Math.max(i, 0)); if (i >= 0) $(".tabs").scrollIntoView({ behavior: "instant" }); };
    byHash(); addEventListener("hashchange", byHash);
  }

  /* Counters: only figures documented in the report; the HTML already holds the final value */
  if (!calm) {
    const run = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      run.unobserve(e.target);
      const end = +e.target.dataset.count, t0 = performance.now();
      const tick = t => { const k = Math.min((t - t0) / 1200, 1); e.target.textContent = digits(Math.round(end * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: .6 });
    $$("[data-count]").forEach(n => run.observe(n));
  }

  /* Activities ------------------------------------------------------------ */
  const latest = $("#latest");
  if (latest) latest.innerHTML = S.activities.filter(a => a.date.includes("-")).slice(0, +latest.dataset.n)
    .map(a => `<li>${icon(a.cat)}<div><h3>${esc(a[L][0])}</h3><span>${month(a.date)} ${digits(a.date.slice(0, 4))}</span></div></li>`).join("");

  const list = $("#activities");
  if (list) {
    const chips = $("#cats"), sel = $("#year"), count = $("#count"), empty = $("#empty"), now = $("#open-now");
    const yearOf = a => a.date.slice(0, 4) || "none", label = y => y === "none" ? T.undated : digits(y);
    const years = [...new Set(S.activities.map(yearOf))];
    const cats = { all: T.all, campaigns: T.drives, ...Object.fromEntries(Object.entries(S.categories).map(([k, v]) => [k, v[L]])) };
    const row = a => {
      const [title, text, aim] = a[L];
      return `<details class="act"><summary>${icon(a.cat)}<div><h3>${esc(title)}</h3><span class="m">${[month(a.date), S.categories[a.cat][L]].filter(Boolean).join(ar ? "، " : ", ")}</span></div>${a.campaign ? `<span class="tag">${T.drive}</span>` : "<i></i>"}</summary>
        <div class="in"><p>${esc(text)}</p><p class="goal"><b>${T.aim}</b> ${esc(aim)}</p>${a.img ? `<img src="${src(a.img)}" alt="${esc(title)}" loading="lazy" decoding="async">` : ""}</div></details>`;
    };
    chips.innerHTML = Object.entries(cats).map(([k, v]) => `<button type="button" data-cat="${k}">${esc(v)}</button>`).join("");
    sel.insertAdjacentHTML("beforeend", years.map(y => `<option value="${y}">${label(y)}</option>`).join(""));
    now.innerHTML = S.activities.filter(a => a.open).map(a => `<div class="panel sand flow" style="margin-block-end:1.5rem"><span class="tag">${T.now}</span><h2>${esc(a[L][0])}</h2><p>${esc(a[L][1])}</p><a class="btn" href="support.html">${T.give}</a></div>`).join("");

    const draw = () => {
      const cat = cats[location.hash.slice(1)] ? location.hash.slice(1) : "all";
      const hit = S.activities.filter(a => (cat === "all" || a.cat === cat || (cat === "campaigns" && a.campaign)) && (sel.value === "all" || yearOf(a) === sel.value));
      $$("button", chips).forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
      list.innerHTML = years.map(y => {
        const set = hit.filter(a => yearOf(a) === y);
        return set.length ? `<section class="year"><h2>${label(y)}</h2><div>${set.map(row).join("")}</div></section>` : "";
      }).join("");
      count.textContent = T.count(hit.length);
      empty.hidden = hit.length > 0;
    };
    const go = cat => { history.replaceState(null, "", cat === "all" ? location.pathname + location.search : "#" + cat); draw(); };
    chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(b.dataset.cat); });
    sel.addEventListener("change", draw);
    $("#reset").addEventListener("click", () => { sel.value = "all"; go("all"); });
    addEventListener("hashchange", draw);
    draw();
    $("[aria-pressed=true]", chips).scrollIntoView({ block: "nearest", inline: "center" });
  }

  /* Gallery ----------------------------------------------------------------- */
  const shots = $("#shots");
  if (shots) {
    const chips = $("#albums"), box = $("#box"), img = $("img", box);
    let album = "all", set = [], at = 0;
    chips.insertAdjacentHTML("beforeend", [["all", T.all], ...Object.entries(S.albums).map(([k, v]) => [k, v[L]])]
      .map(([k, v]) => `<button type="button" data-album="${k}">${esc(v)}</button>`).join(""));
    const draw = () => {
      set = S.photos.filter(p => album === "all" || p[1] === album);
      $$("button", chips).forEach(b => b.setAttribute("aria-pressed", b.dataset.album === album));
      shots.innerHTML = set.map((p, i) => `<button type="button" data-i="${i}"><img src="${src(p[0], true)}" width="${p[4]}" height="${p[5]}" alt="${esc(p[ar ? 2 : 3])}" loading="lazy" decoding="async"></button>`).join("");
    };
    const show = i => {
      at = (i + set.length) % set.length;
      const p = set[at];
      const next = img.cloneNode(); next.src = src(p[0]); next.alt = p[ar ? 2 : 3]; next.width = p[4]; next.height = p[5];
      $("img", box).replaceWith(next);
      $("#box-cap").textContent = p[ar ? 2 : 3];
      $("#box-n").textContent = T.photo(at + 1, set.length);
    };
    chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { album = b.dataset.album; draw(); } });
    shots.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { show(+b.dataset.i); box.showModal(); } });
    $("#box-close").addEventListener("click", () => box.close());
    $("#box-prev").addEventListener("click", () => show(at - 1));
    $("#box-next").addEventListener("click", () => show(at + 1));
    $(".stage", box).addEventListener("click", e => { if (e.target.tagName !== "IMG") box.close(); });
    const fwd = html.dir === "rtl" ? "ArrowLeft" : "ArrowRight", rev = html.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    box.addEventListener("keydown", e => { if (e.key === fwd) show(at + 1); if (e.key === rev) show(at - 1); });
    let x0 = null;
    box.addEventListener("touchstart", e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener("touchend", e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1) * (html.dir === "rtl" ? -1 : 1));
    });
    box.addEventListener("close", () => $(`[data-i="${at}"]`, shots)?.focus());
    draw();
  }

  /* Copy buttons -------------------------------------------------------------- */
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const el = $(b.dataset.copy), label = b.dataset.label ??= b.textContent;
    try { await navigator.clipboard.writeText(el.textContent.trim()); b.textContent = T.copied; }
    catch {
      const r = document.createRange(); r.selectNodeContents(el);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      b.textContent = document.execCommand("copy") ? T.copied : T.noCopy;
    }
    setTimeout(() => { b.textContent = label; }, 2200);
  });

  /* Donation page: the confirmation email names the method and the program chosen */
  const give = $("#give");
  if (give) {
    const fill = () => {
      const way = $("[name=way]:checked", give).dataset.name, to = give.elements.for.value;
      const text = ar
        ? `السلام عليكم،\n\nحوّلت تبرعاً إلى المركز عبر ${way}.${to ? `\nأفضّل توجيهه إلى برنامج: ${to}.` : ""}\n\nالمبلغ:\nتاريخ التحويل:\nالاسم:`
        : `Hello,\n\nI have sent a donation to the Center by ${way}.${to ? `\nI would like it to go to: ${to}.` : ""}\n\nAmount:\nTransfer date:\nName:`;
      $("#give-mail").href = `mailto:${give.dataset.to}?subject=${encodeURIComponent(ar ? "تأكيد تبرع" : "Donation confirmation")}&body=${encodeURIComponent(text)}`;
    };
    give.addEventListener("change", fill);
    give.addEventListener("submit", e => e.preventDefault());
    fill();
  }

  /* Contact form: the site has no server, so it prepares an email the visitor sends */
  const form = $("#contact-form");
  if (form) {
    const okReach = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^\+?\d{8,15}$/.test(v.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s()-]/g, ""));
    const rules = { name: [v => v.length > 1, T.name], reach: [okReach, T.reach], message: [v => v.length >= 10, T.msg] };
    const check = id => {
      const f = form.elements[id], [ok, text] = rules[id], good = ok(f.value.trim()), err = $(`#${id}-err`);
      f.setAttribute("aria-invalid", !good); err.textContent = good ? "" : text; err.hidden = good;
      return good;
    };
    form.addEventListener("input", e => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target.id); });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(id => !check(id));
      if (bad.length) return form.elements[bad[0]].focus();
      const v = id => form.elements[id].value.trim();
      const text = `${v("message")}\n\n${T.from}: ${v("name")}\n${T.back}: ${v("reach")}`;
      $("#ready-text").textContent = text;
      $("#ready-link").href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(v("topic"))}&body=${encodeURIComponent(text)}`;
      const ready = $("#ready"); ready.hidden = false; ready.focus();
    });
  }
})();
