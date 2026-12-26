(() => {
  const ORGS = window.ORGS || [], SCHEMES = window.SCHEMES || [], SITE = window.SITE || {};
  const DISTRICTS = ["East", "South", "Central", "Korangi", "Malir", "West", "Keamari"];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || "") ? esc(u) : "";
  let lang = store.get("lang", "en") === "ur" ? "ur" : "en";
  let T = I18N[lang];
  let saved = store.get("shortlist", []).filter(id => ORGS.some(o => o.id === id));
  const page = document.body.dataset.page;
  const main = $("#main");

  const I = {
    phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A16 16 0 0 1 4.500 5.500a2 2 0 0 1 2-2Z"/>',
    chat: '<path d="M4 20l1.300-4A8 8 0 1 1 8 18.700Z"/><path d="M9 10.500c.500 2 2.500 4 4.500 4.500"/>',
    mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
    pin: '<path d="M12 21c5-5.500 7-8.500 7-11.500a7 7 0 0 0-14 0C5 12.500 7 15.500 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    save: '<path d="M6.500 4h11v16L12 16l-5.500 4Z"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
    check: '<circle cx="12" cy="12" r="8.500"/><path d="m8 12.300 2.700 2.700L16 9.500"/>',
    ask: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v5.500M12 16.200v.100"/>',
    bank: '<path d="M3.500 9.500 12 4l8.500 5.500ZM5.500 9.500V18M10 9.500V18M14 9.500V18M18.500 9.500V18M3.500 20h17"/>',
    autism: '<path d="M4 8h5a2.200 2.200 0 1 1 4 0h5v4.500a2.200 2.200 0 1 0 0 4V20H4Z"/>',
    down: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c0-4 3-6.500 7.500-6.500s7.500 2.500 7.500 6.500"/><path d="M10.500 8.700q1.500 1.300 3 0"/>',
    hearing: '<path d="M7 10a5 5 0 0 1 10 0c0 4-4 4-4 8a2.800 2.800 0 0 1-5 1.500"/><path d="M9.800 10.500a2.200 2.200 0 1 1 4 1.200"/>',
    visual: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>',
    physical: '<circle cx="10" cy="4.500" r="1.800"/><path d="M10 8v6h6l2.500 5.500"/><path d="M10 10.500h5"/><path d="M7 11.500a5 5 0 1 0 7.500 6"/>',
    learning: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500ZM12 6.500v13"/>',
    mental: '<path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11Z"/>'
  };
  const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  // Karachi landlines and UANs need +92 21 to work from any phone; short codes are dialled as they are.
  const tel = p => {
    const d = p.replace(/[^\d+]/g, "");
    if (d.startsWith("+")) return d;
    if (d.length <= 5 || d.startsWith("0800")) return d;
    if (d.startsWith("0")) return "+92" + d.slice(1);
    if (d.startsWith("92")) return "+" + d;
    return "+9221" + d;
  };
  const wa = p => tel(p).replace("+", "");
  const mapUrl = o => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([o.name, o.address || o.area, "Karachi"].filter(Boolean).join(", "));
  const orgUrl = o => "organization.html?id=" + encodeURIComponent(o.id);
  const ltr = s => `<bdi dir="ltr" lang="en">${esc(s)}</bdi>`;
  const siblings = {}; ORGS.forEach(o => { if (o.parent) siblings[o.parent] = (siblings[o.parent] || 0) + 1; });
  const place = d => d === "Other" ? T.d.Other : T.dn(T.d[d]);
  const count = f => ORGS.filter(f).length;

  function setLang(l) {
    lang = l; T = I18N[l]; store.set("lang", l);
    document.documentElement.lang = l; document.documentElement.dir = l === "ur" ? "rtl" : "ltr";
    chrome(); pages[page]();
  }

  function chrome() {
    const nav = [["index.html", "home", T.navHome], ["directory.html", "directory", T.navDir], ["schemes.html", "schemes", T.navSchemes], ["shortlist.html", "shortlist", T.navShort]];
    $("#header").innerHTML = `<div class="wrap bar">
      <a class="brand" href="index.html"><img src="assets/icon.svg" alt="" width="40" height="40"><span>${T.siteName}</span></a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="nav">${T.menu}</button>
      <nav id="nav" aria-label="${T.menu}">${nav.map(([h, p, t]) => `<a href="${h}"${p === (page === "organization" ? "directory" : page) ? ' aria-current="page"' : ""}>${t}${p === "shortlist" ? ` <b class="count" id="saved-n"></b>` : ""}</a>`).join("")}
      <button class="lang" type="button" lang="${lang === "en" ? "ur" : "en"}" aria-label="${T.langLabel}">${T.langBtn}</button></nav></div>`;
    $(".lang").onclick = () => setLang(lang === "en" ? "ur" : "en");
    $(".menu").onclick = e => { const o = $("#header").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };
    $("#footer").innerHTML = `<div class="wrap foot">
      <div><p class="brand"><img src="assets/icon.svg" alt="" width="36" height="36"><span>${T.siteName}</span></p><p>${T.footAbout}</p></div>
      <nav aria-label="${T.fDistrict}"><h2>${T.fDistrict}</h2>${DISTRICTS.map(d => `<a href="directory.html?district=${d}">${T.dn(T.d[d])}</a>`).join("")}</nav>
      <nav aria-label="${T.fNeed}"><h2>${T.fNeed}</h2>${Object.entries(T.cond).map(([k, v]) => `<a href="directory.html?need=${k}">${v}</a>`).join("")}</nav>
      </div><div class="wrap credit"><span>${T.footUpdated}</span><button type="button" class="link" data-correct="">${T.suggest}</button><span>${T.design} <a href="${safeUrl(SITE.designer.url)}" target="_blank" rel="noopener">${ltr(SITE.designer.name)}</a></span></div>`;
    badge();
  }
  function badge() { const n = $("#saved-n"); if (n) { n.textContent = saved.length; n.hidden = !saved.length; } }

  const status = o => `<span class="status ${o.status}">${icon(o.status === "confirmed" ? "check" : "ask")}${T[o.status]}</span>`;
  const saveBtn = o => { const on = saved.includes(o.id); return `<button type="button" class="btn ghost save" data-save="${esc(o.id)}" aria-pressed="${on}">${icon("save")}<span>${on ? T.saved : T.save}</span></button>`; };
  const callBtn = o => o.phones[0] ? `<a class="btn" href="tel:${tel(o.phones[0])}">${icon("phone")}<span>${T.call1}</span> ${ltr(o.phones[0])}</a>` : `<span class="nophone">${T.noPhone}</span>`;
  const waBtn = o => o.whatsapp ? `<a class="btn wa" href="https://wa.me/${wa(o.whatsapp)}" target="_blank" rel="noopener">${icon("chat")}${T.whatsapp}</a>` : "";

  const row = o => `<li class="org">
    <div class="org-main"><h3><a href="${orgUrl(o)}">${ltr(o.name)}</a></h3>
      <p class="meta"><span>${ltr(o.area || "Karachi")}</span><span>${T.type[o.type]}</span><span>${T.fees[o.fees]}</span>${o.parent && siblings[o.parent] > 1 ? `<span>${T.nBranches(siblings[o.parent])}</span>` : ""}</p>
      <p class="serv">${(o.services.length ? o.services.slice(0, 4).map(s => T.serv[s]) : o.conditions.slice(0, 3).map(s => T.cond[s])).map(x => `<span>${x}</span>`).join("")}</p></div>
    <div class="org-act">${status(o)}<div class="btns">${callBtn(o)}${waBtn(o)}${saveBtn(o)}</div></div></li>`;

  const scheme = (s, open) => {
    const g = k => lang === "ur" && s[k + "_ur"] && s[k + "_ur"].length ? s[k + "_ur"] : s[k];
    const list = (a, tag) => a && a.length ? `<${tag}>${a.map(x => `<li>${esc(x)}</li>`).join("")}</${tag}>` : "";
    return `<details class="scheme" id="${esc(s.id)}"${open ? " open" : ""}><summary><span><strong>${esc(g("title"))}</strong><small>${esc(g("agency"))}</small></span></summary>
      <div class="scheme-body"><div><h4>${T.benefit}</h4><p>${esc(g("benefit"))}</p><h4>${T.who}</h4><p>${esc(g("who"))}</p>${s.note ? `<p class="caution">${esc(g("note"))}</p>` : ""}</div>
      <div>${s.how && s.how.length ? `<h4>${T.how}</h4>${list(g("how"), "ol")}` : ""}${s.documents && s.documents.length ? `<h4>${T.documents}</h4>${list(g("documents"), "ul")}` : ""}</div>
      <div class="btns">${s.phones.map(p => `<a class="btn" href="tel:${tel(p)}">${icon("phone")}${ltr(p)}</a>`).join("")}${s.website ? `<a class="btn ghost" href="${safeUrl(s.website)}" target="_blank" rel="noopener">${icon("globe")}${T.website}</a>` : ""}
      <span class="asof">${T.asOf}: ${ltr(s.as_of)}. ${T[s.confidence]}: <a href="${safeUrl(s.source)}" target="_blank" rel="noopener">${T.readSource}</a></span></div></div></details>`;
  };

  const pages = {
    home() {
      const sp = ORGS.filter(o => o.group === "special");
      const pick = ["disability-certificate", "depd-special-schools", "pbm-special-friends", "bisp-kafaalat"].map(id => SCHEMES.find(s => s.id === id)).filter(Boolean);
      const quick = ["autism", "hearing", "learning", "physical"];
      main.innerHTML = `<section class="hero"><div class="wrap"><div class="hero-text"><h1>${T.heroTitle}</h1><p>${T.heroSub}</p>
        <form class="find" action="directory.html" role="search"><label class="sr" for="hq">${T.searchLabel}</label><input id="hq" name="q" type="search" placeholder="${T.searchPh}"><button class="btn">${icon("search")}${T.search}</button></form>
        <ul class="quick">${quick.map(k => `<li><a href="directory.html?need=${k}">${icon(k)}${T.condShort[k]}</a></li>`).join("")}</ul></div>
        <div class="hero-pics"><img class="arch big" src="assets/therapy.jpg" alt="${T.altTherapy}" width="1300" height="867"><img class="arch small" src="assets/school.jpg" alt="${T.altSchool}" width="900" height="544">
        <p class="tally"><b>${ORGS.length}</b><span>${T.tally}</span></p></div></div></section>
      <section class="sec" id="districts"><div class="wrap"><div class="head"><h2 class="title">${T.districtsTitle}</h2><p class="lead">${T.districtsSub}</p></div>
        <ul class="districts"><li class="pic"><img src="assets/mazar.jpg" alt="${T.altMazar}" loading="lazy"></li>${DISTRICTS.map(d => `<li><a href="directory.html?district=${d}"><strong>${T.d[d]}</strong><span>${T.da[d]}</span><em><b>${count(o => o.district === d)}</b> ${T.listings}</em></a></li>`).join("")}</ul></div></section>
      <section class="sec mist" id="needs"><div class="wrap split"><img class="arch" src="assets/physio.jpg" alt="${T.altPhysio}" loading="lazy"><div><h2 class="title">${T.needsTitle}</h2><p class="lead">${T.needsSub}</p>
        <ul class="needs">${Object.entries(T.cond).map(([k, v]) => `<li><a href="directory.html?need=${k}">${icon(k)}<strong>${v}</strong><span>${sp.filter(o => o.conditions.includes(k)).length}</span></a></li>`).join("")}</ul></div></div></section>
      <section class="sec green"><div class="wrap"><div class="head"><h2 class="title">${T.schemesTitle}</h2><p class="lead">${T.schemesSub}</p></div><div class="picks">${pick.map(s => `<a href="schemes.html#${esc(s.id)}">${icon("bank")}<strong>${esc(lang === "ur" && s.title_ur || s.title)}</strong><span>${esc(lang === "ur" && s.benefit_ur || s.benefit)}</span></a>`).join("")}</div><a class="btn sun" href="schemes.html">${T.allSchemes}</a></div></section>
      <section class="sec"><div class="wrap"><div class="head"><h2 class="title">${T.trustTitle}</h2><p class="lead">${T.trustSub}</p></div>
        <dl class="trust"><div class="ok"><dt>${icon("check")}${T.confirmed}</dt><dd>${T.confirmedT}</dd></div><div class="ask"><dt>${icon("ask")}${T.call}</dt><dd>${T.callT}</dd></div></dl></div></section>
      <section class="cta"><div class="wrap"><h2 class="title">${T.supportTitle}</h2><p class="lead">${T.supportSub}</p><a class="btn" href="directory.html?group=support">${T.supportBtn}</a></div><img class="scene" src="assets/hero.svg" alt="" loading="lazy"></section>`;
    },

    directory() {
      const q = new URLSearchParams(location.search);
      const opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}"${v === k ? " selected" : ""}>${t}</option>`).join("");
      const sel = (n, l, o) => `<label>${l}<select name="${n}"><option value="">${T.any}</option>${opt(o, q.get(n))}</select></label>`;
      main.innerHTML = `<section class="page-head"><div class="wrap"><h1>${T.dirTitle}</h1></div></section><div class="wrap dir">
        <form id="f" role="search"><div class="find"><label class="sr" for="q">${T.searchLabel}</label><input id="q" name="q" type="search" value="${esc(q.get("q") || "")}" placeholder="${T.searchPh}"><button class="btn">${icon("search")}${T.search}</button></div>
        <details class="filters"${matchMedia("(min-width:900px)").matches ? " open" : ""}><summary>${T.filters}</summary><div>
        <label>${T.fGroup}<select name="group"><option value="">${T.gAll}</option>${opt({ special: T.gSpecial, support: T.gSupport }, q.get("group"))}</select></label>
        ${sel("district", T.fDistrict, T.d)}${sel("need", T.fNeed, T.cond)}${sel("service", T.fService, T.serv)}${sel("age", T.fAge, T.age)}${sel("fees", T.fFees, { free: T.fees.free, subsidized: T.fees.subsidized, paid: T.fees.paid })}${sel("type", T.fType, T.type)}
        <label class="tick"><input type="checkbox" name="ok" value="1"${q.get("ok") ? " checked" : ""}>${T.fConfirmed}</label></div></details></form>
        <div class="results"><div class="res-head"><p id="n" role="status"></p><button type="button" class="link" id="clear">${T.clear}</button></div><div id="res"></div></div></div>`;
      const f = $("#f");
      // Searching matches English and Urdu labels, so "speech therapy" and "اسپیچ تھراپی" both work.
      const hay = o => [o.name, o.parent, o.area, o.address, o.summary, o.district, I18N.ur.d[o.district], ...["en", "ur"].flatMap(l => [I18N[l].type[o.type], ...o.services.map(s => I18N[l].serv[s]), ...o.conditions.map(s => I18N[l].cond[s])])].join(" ").toLowerCase();
      const cache = ORGS.map(o => [o, hay(o)]);
      const run = () => {
        const v = Object.fromEntries([...new FormData(f)].filter(([, x]) => x.trim()));
        history.replaceState(null, "", location.pathname + (Object.keys(v).length ? "?" + new URLSearchParams(v) : ""));
        const words = (v.q || "").toLowerCase().split(/\s+/).filter(Boolean);
        const hit = cache.filter(([o, h]) => (!v.group || o.group === v.group) && (!v.district || o.district === v.district) && (!v.need || o.conditions.includes(v.need)) && (!v.service || o.services.includes(v.service)) && (!v.age || o.ages.includes(v.age)) && (!v.fees || o.fees === v.fees) && (!v.type || o.type === v.type) && (!v.ok || o.status === "confirmed") && words.every(w => h.includes(w))).map(x => x[0]);
        $("#n").textContent = T.results(hit.length);
        $("#clear").hidden = !Object.keys(v).length;
        $("#res").innerHTML = hit.length ? [...DISTRICTS, "Other"].map(d => { const a = hit.filter(o => o.district === d); return a.length ? `<section class="group"><h2>${place(d)} <span>${a.length}</span></h2><ul>${a.map(row).join("")}</ul></section>` : ""; }).join("") : `<div class="empty"><h2>${T.none}</h2><p>${T.noneT}</p></div>`;
      };
      let timer; f.oninput = () => { clearTimeout(timer); timer = setTimeout(run, 120); };
      f.onsubmit = e => { e.preventDefault(); run(); };
      $("#clear").onclick = () => { $$("input,select", f).forEach(e => e.type === "checkbox" ? e.checked = false : e.value = ""); run(); $("#q").focus(); };
      run();
    },

    organization() {
      const o = ORGS.find(x => x.id === new URLSearchParams(location.search).get("id"));
      if (!o) { main.innerHTML = `<div class="wrap empty"><h1>${T.notFound}</h1><a class="btn" href="directory.html">${T.back}</a></div>`; return; }
      document.title = o.name + " | " + I18N.en.siteName;
      const tags = (a, m) => a.length ? `<ul class="tags">${a.map(k => `<li>${m[k]}</li>`).join("")}</ul>` : `<p class="muted">${T.unknown}</p>`;
      const branches = o.parent ? ORGS.filter(x => x.id !== o.id && x.parent === o.parent) : [];
      const near = ORGS.filter(x => x.id !== o.id && !branches.includes(x) && x.district === o.district && x.group === o.group).sort((a, b) => b.conditions.filter(c => o.conditions.includes(c)).length - a.conditions.filter(c => o.conditions.includes(c)).length).slice(0, 3);
      main.innerHTML = `<section class="page-head"><div class="wrap"><a class="back" href="directory.html?district=${o.district}">${T.back}</a><h1>${ltr(o.name)}</h1><p>${o.area ? ltr(o.area) + ", " : ""}${place(o.district)}</p></div></section>
      <div class="wrap detail"><article>
        ${o.summary ? `<h2>${T.about}</h2>${T.englishNote ? `<p class="muted">${T.englishNote}</p>` : ""}<p class="summary" lang="en" dir="ltr">${esc(o.summary)}</p>` : ""}
        <h2>${T.services}</h2>${tags(o.services, T.serv)}
        ${o.group === "special" ? `<h2>${T.needs}</h2>${tags(o.conditions, T.cond)}<h2>${T.ages}</h2>${tags(o.ages, T.age)}` : ""}
        ${o.note ? `<p class="caution" lang="en" dir="ltr">${esc(o.note)}</p>` : ""}</article>
      <aside><h2>${T.contact}</h2>${status(o)}<p class="muted small">${T[o.status + "T"]}</p>
        <dl><dt>${T.phone}</dt><dd>${o.phones.length ? o.phones.map(p => `<a class="big" href="tel:${tel(p)}">${ltr(p)}</a>`).join("") : T.noPhone}</dd>
        ${o.email ? `<dt>${T.email}</dt><dd><a href="mailto:${esc(o.email)}">${ltr(o.email)}</a></dd>` : ""}
        ${safeUrl(o.website) ? `<dt>${T.website}</dt><dd><a href="${safeUrl(o.website)}" target="_blank" rel="noopener">${ltr(o.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a></dd>` : ""}
        <dt>${T.address}</dt><dd>${o.address ? ltr(o.address) : T.noAddress}<br><a href="${mapUrl(o)}" target="_blank" rel="noopener">${T.map}</a></dd>
        <dt>${T.fType}</dt><dd>${T.type[o.type]}</dd><dt>${T.cost}</dt><dd>${T.fees[o.fees]}</dd>
        ${safeUrl(o.source) ? `<dt>${T.source}</dt><dd><a href="${safeUrl(o.source)}" target="_blank" rel="noopener">${ltr(new URL(o.source).hostname.replace("www.", ""))}</a></dd>` : ""}</dl>
        <div class="btns">${callBtn(o)}${waBtn(o)}${saveBtn(o)}</div><button type="button" class="link" data-correct="${esc(o.id)}">${T.suggest}</button></aside></div>
      ${branches.length ? `<div class="wrap branches"><h2>${T.branches} <span>${branches.length}</span></h2><ul>${branches.map(b => `<li><a href="${orgUrl(b)}"><strong>${b.area ? ltr(b.area) : ltr(b.name)}</strong><span>${place(b.district)}</span>${b.phones[0] ? ltr(b.phones[0]) : ""}</a></li>`).join("")}</ul></div>` : ""}
      ${near.length ? `<div class="wrap group near"><h2>${T.near}</h2><ul>${near.map(row).join("")}</ul></div>` : ""}`;
    },

    schemes() {
      const hash = decodeURIComponent(location.hash.slice(1));
      main.innerHTML = `<section class="page-head"><div class="wrap"><h1>${T.schemesPage}</h1><p>${T.schemesPageSub}</p></div></section><div class="wrap schemes">
        ${Object.entries(T.kinds).map(([k, t]) => { const a = SCHEMES.filter(s => s.kind === k); return a.length ? `<section><h2>${t}</h2><div>${a.map(s => scheme(s, s.id === hash)).join("")}</div></section>` : ""; }).join("")}</div>`;
      const el = hash && document.getElementById(hash); if (el) el.scrollIntoView();
    },

    shortlist() {
      const a = ORGS.filter(o => saved.includes(o.id));
      main.innerHTML = `<section class="page-head"><div class="wrap"><h1>${T.shortTitle}</h1><p>${T.shortSub}</p></div></section><div class="wrap">${a.length ? `<div class="res-head"><p>${T.results(a.length)}</p><div class="btns"><button type="button" class="btn" id="print">${T.print}</button><button type="button" class="btn ghost" id="wipe">${T.removeAll}</button></div></div>
        <ul class="sheet">${a.map(o => `<li><div><h2><a href="${orgUrl(o)}">${ltr(o.name)}</a></h2><p>${o.address || o.area ? ltr(o.address || o.area) + ", " : ""}${place(o.district)}</p><p><strong>${o.phones.map(p => `<a href="tel:${tel(p)}">${ltr(p)}</a>`).join(", ") || T.noPhone}</strong>${o.email ? ` ${ltr(o.email)}` : ""}</p>${status(o)}<p class="muted">${o.services.map(s => T.serv[s]).join(lang === "ur" ? "، " : ", ")}</p></div><div class="note-box">${T.notes}</div>${saveBtn(o)}</li>`).join("")}</ul>` : `<div class="empty"><h2>${T.shortEmpty}</h2><p>${T.shortEmptyT}</p><a class="btn" href="directory.html">${T.navDir}</a></div>`}</div>`;
      if (a.length) { $("#print").onclick = () => print(); $("#wipe").onclick = () => { saved = []; store.set("shortlist", saved); badge(); pages.shortlist(); }; }
    }
  };

  function correction(id) {
    const o = ORGS.find(x => x.id === id), d = document.createElement("dialog");
    d.setAttribute("aria-labelledby", "ct");
    d.innerHTML = `<form method="dialog"><h2 id="ct">${T.corrTitle}</h2>${o ? `<p>${ltr(o.name)}</p>` : ""}<label>${T.corrWhat}<select>${T.corrOpts.map(x => `<option>${x}</option>`).join("")}</select></label><label>${T.corrDetail}<textarea rows="4"></textarea></label>
      <div class="btns">${SITE.correctionEmail ? `<button type="button" class="btn" data-a="mail">${T.corrSend}</button>` : ""}<button type="button" class="btn${SITE.correctionEmail ? " ghost" : ""}" data-a="copy">${T.corrCopy}</button><button class="btn ghost">${T.corrClose}</button></div><p role="status"></p></form>`;
    document.body.append(d); d.onclose = () => d.remove(); d.showModal();
    const text = () => [o ? o.name + " (" + o.id + ")" : I18N.en.siteName, $("select", d).value, $("textarea", d).value].join("\n");
    d.onclick = async e => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (a === "mail") location.href = `mailto:${SITE.correctionEmail}?subject=${encodeURIComponent("Directory correction: " + (o ? o.name : "website"))}&body=${encodeURIComponent(text())}`;
      if (a === "copy") {
        try { await navigator.clipboard.writeText(text()); $("[role=status]", d).textContent = T.corrCopied; }
        catch { const t = $("textarea", d); t.value = text(); t.select(); if (document.execCommand("copy")) $("[role=status]", d).textContent = T.corrCopied; }
      }
    };
  }

  document.addEventListener("click", e => {
    const s = e.target.closest("[data-save]"), c = e.target.closest("[data-correct]");
    if (s) {
      const id = s.dataset.save, on = !saved.includes(id);
      saved = on ? [...saved, id] : saved.filter(x => x !== id);
      store.set("shortlist", saved); badge();
      if (page === "shortlist") return pages.shortlist();
      $$("[data-save]").filter(b => b.dataset.save === id).forEach(b => { b.setAttribute("aria-pressed", on); $("span", b).textContent = on ? T.saved : T.save; });
    }
    if (c) correction(c.dataset.correct);
  });

  setLang(lang);
  // Sections are drawn by script, so jump to a linked section once it exists.
  if (page === "home" && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
