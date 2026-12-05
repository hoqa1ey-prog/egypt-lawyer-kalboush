/* واجهة الموقع — رف المستندات المؤرخ، البحث والفلترة، القائمة على الموبايل. */
(function () {
  'use strict';
  var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function norm(s) {
    return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
  }
  function parts(iso) { var p = String(iso).split("-"); return { y: p[0], m: MONTHS[+p[1] - 1] || "", d: +p[2] }; }
  function fmtDate(iso) { var p = parts(iso); return p.d + " " + p.m + " " + p.y; }

  /* ---------- header ---------- */
  var hd = $(".hd"), mb = $(".mb"), nv = $(".nv");
  if (mb && nv) {
    mb.addEventListener("click", function () {
      var open = nv.classList.toggle("open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
      mb.textContent = open ? "✕" : "☰";
    });
    $$("a", nv).forEach(function (a) {
      a.addEventListener("click", function () { nv.classList.remove("open"); mb.textContent = "☰"; mb.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nv.classList.contains("open")) { nv.classList.remove("open"); mb.textContent = "☰"; mb.focus(); }
    });
  }
  if (hd) {
    var last = 0;
    window.addEventListener("scroll", function () {
      var y = window.scrollY || 0;
      if (y > 220 && y > last) hd.classList.add("off"); else hd.classList.remove("off");
      last = y;
    }, { passive: true });
  }

  /* ---------- dates / counters ---------- */
  $$("[data-updated]").forEach(function (e) { if (window.LIB_UPDATED) e.textContent = fmtDate(window.LIB_UPDATED); });

  /* ---------- shelf ---------- */
  var list = $("#shelfList");
  if (!list) return;
  var scope = list.getAttribute("data-scope") || "all";
  var LAWS = (window.LAWS || []).map(function (x) {
    return {
      kind: "law", date: x.date, tags: x.tags || [], url: x.url,
      head: "قانون " + x.no + " لسنة " + x.year,
      sub: x.title, body: x.change, cond: "",
      meta: [x.ref, x.src].filter(Boolean).join(" · "),
      text: [x.no, x.year, "قانون", x.title, x.change, x.ref, x.src, fmtDate(x.date)].join(" ")
    };
  });
  var RULINGS = (window.RULINGS || []).map(function (x) {
    return {
      kind: "ruling", date: x.date, tags: x.tags || [], url: x.url,
      head: x.ref, sub: [x.chamber, x.auth].filter(Boolean).join(" · "),
      body: x.principle, cond: x.cond || "",
      meta: x.src || "",
      text: [x.ref, x.chamber, x.auth, x.principle, x.cond, x.src, fmtDate(x.date)].join(" ")
    };
  });
  var ALL = scope === "laws" ? LAWS : scope === "rulings" ? RULINGS : LAWS.concat(RULINGS);
  ALL.sort(function (a, b) { return b.date.localeCompare(a.date) || (a.kind === "law" ? -1 : 1); });

  var qEl = $("#q"), yrEl = $("#yr"), chipsEl = $("#chips"), cntEl = $("#cnt"), rsEl = $("#rs");
  var state = { q: "", kind: "", tag: "", yr: "" };

  var params = new URLSearchParams(location.search);
  ["q", "kind", "tag", "yr"].forEach(function (k) { if (params.get(k)) state[k] = params.get(k); });

  /* year options */
  if (yrEl) {
    var years = [];
    ALL.forEach(function (x) { var y = parts(x.date).y; if (years.indexOf(y) < 0) years.push(y); });
    years.sort().reverse();
    yrEl.innerHTML = '<option value="">كل السنوات</option>' + years.map(function (y) {
      return '<option value="' + y + '">' + y + "</option>";
    }).join("");
    yrEl.value = state.yr;
  }
  if (qEl) qEl.value = state.q;
  if (qEl && window.innerWidth < 560) {
    var shortPh = { index: "ابحث برقم أو كلمة", laws: "ابحث برقم أو موضوع", rulings: "ابحث برقم أو موضوع" }[document.body.getAttribute("data-page")];
    if (shortPh) qEl.placeholder = shortPh;
  }

  /* chips */
  function buildChips() {
    if (!chipsEl) return;
    var h = "";
    if (scope === "all") {
      h += '<button class="chip" type="button" data-kind="" aria-pressed="' + (state.kind === "" ) + '">الكل<small>' + ALL.length + "</small></button>";
      h += '<button class="chip" type="button" data-kind="law" aria-pressed="' + (state.kind === "law") + '">تشريعات<small>' + LAWS.length + "</small></button>";
      h += '<button class="chip" type="button" data-kind="ruling" aria-pressed="' + (state.kind === "ruling") + '">أحكام نقض<small>' + RULINGS.length + "</small></button>";
      h += '<span class="chbreak" aria-hidden="true"></span>';
    }
    var counts = {};
    ALL.forEach(function (x) { (x.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    h += '<button class="chip" type="button" data-tag="" aria-pressed="' + (state.tag === "") + '">كل المواضيع</button>';
    h += tags.map(function (t) {
      return '<button class="chip" type="button" data-tag="' + t + '" aria-pressed="' + (state.tag === t) + '">' +
        esc((window.TAGS || {})[t] || t) + "<small>" + counts[t] + "</small></button>";
    }).join("");
    chipsEl.innerHTML = h;
    $$(".chip", chipsEl).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.hasAttribute("data-kind")) state.kind = b.getAttribute("data-kind");
        else state.tag = b.getAttribute("data-tag");
        buildChips(); render();
      });
    });
  }

  function match(x) {
    if (state.kind && x.kind !== state.kind) return false;
    if (state.tag && (x.tags || []).indexOf(state.tag) < 0) return false;
    if (state.yr && parts(x.date).y !== state.yr) return false;
    if (state.q) {
      var t = norm(x.text);
      var ws = norm(state.q).split(/\s+/).filter(Boolean);
      for (var i = 0; i < ws.length; i++) if (t.indexOf(ws[i]) < 0) return false;
    }
    return true;
  }

  function hl(text) {
    var out = esc(text);
    if (!state.q) return out;
    var ws = state.q.split(/\s+/).filter(function (w) { return w.length > 1; });
    ws.forEach(function (w) {
      var safe = esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      try { out = out.replace(new RegExp("(" + safe + ")", "gi"), '<mark class="hl">$1</mark>'); } catch (e) {}
    });
    return out;
  }

  function tagHtml(tags) {
    return (tags || []).map(function (k) { return '<span class="tg">' + esc((window.TAGS || {})[k] || k) + "</span>"; }).join("");
  }

  function rowHtml(x) {
    var p = parts(x.date);
    var head = '<h3><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + hl(x.head) + "</a>" +
      (x.sub ? " <small>" + hl(x.sub) + "</small>" : "") + "</h3>";
    var body = '<p class="' + (x.kind === "ruling" ? "pr" : "") + '">' + hl(x.body) +
      (x.cond ? ' <span class="cond"><b>شرط:</b> ' + hl(x.cond) + "</span>" : "") + "</p>";
    return '<li class="it">' +
      '<time class="dt" datetime="' + esc(x.date) + '"><b>' + p.d + "</b><span>" + p.m + "</span><i>" + p.y + "</i></time>" +
      '<div class="bd">' + head + body +
      (x.meta ? '<span class="meta">' + hl(x.meta) + tagHtml(x.tags) + "</span>" : "") +
      "</div>" +
      '<a class="go" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + (x.kind === "law" ? "النص ↗" : "الحكم ↗") + "</a>" +
      "</li>";
  }

  function render() {
    var items = ALL.filter(match);
    var h = "", year = null;
    items.forEach(function (x) {
      var y = parts(x.date).y;
      if (y !== year) { year = y; h += '<li class="yr">' + y + "</li>"; }
      h += rowHtml(x);
    });
    list.innerHTML = h || '<li class="empty">لا توجد نتائج لهذا البحث. جرّب كلمة أقصر أو امسح الفلاتر.</li>';
    if (cntEl) {
      var tot = scope === "laws" ? LAWS.length : scope === "rulings" ? RULINGS.length : ALL.length;
      var comp = scope === "all" ? " · تشريعات " + LAWS.length + " · أحكام " + RULINGS.length : "";
      cntEl.innerHTML = "معروض <b>" + items.length + "</b> من <b>" + tot + "</b>" + comp +
        ' · <button class="rs" id="rs2" type="button">مسح الفلاتر</button>';
      var r2 = $("#rs2");
      if (r2) r2.addEventListener("click", reset);
    }
    var u = new URLSearchParams();
    ["q", "kind", "tag", "yr"].forEach(function (k) { if (state[k]) u.set(k, state[k]); });
    var qs = u.toString();
    try { history.replaceState(null, "", qs ? "?" + qs : location.pathname); } catch (e) {}
  }

  function reset() {
    state = { q: "", kind: "", tag: "", yr: "" };
    if (qEl) qEl.value = "";
    if (yrEl) yrEl.value = "";
    buildChips(); render();
  }

  if (qEl) {
    var t = null;
    qEl.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () { state.q = qEl.value.trim(); render(); }, 120);
    });
    qEl.addEventListener("search", function () { state.q = qEl.value.trim(); render(); });
  }
  if (yrEl) yrEl.addEventListener("change", function () { state.yr = yrEl.value; render(); });
  if (rsEl) rsEl.addEventListener("click", reset);

  buildChips();
  render();

  /* counters in hero */
  $$("[data-count-laws]").forEach(function (e) { e.textContent = LAWS.length; });
  $$("[data-count-rulings]").forEach(function (e) { e.textContent = RULINGS.length; });
})();
