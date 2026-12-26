(function(){
  var G = window.__guide;
  if (!G) return;
  var META = JSON.parse(document.getElementById("docmeta").textContent);
  var BYID = {};
  META.forEach(function(m){ BYID[m.id] = m; });
  var CHAIN = META.filter(function(m){ return !m.companion; }).map(function(m){ return m.id; });
  var home = document.getElementById("home"), reader = document.getElementById("reader");
  var body = document.getElementById("rbody"), toc = document.getElementById("rtoc");
  var sel = document.getElementById("rsel"), rnav = document.getElementById("rnav");
  var rprog = document.getElementById("rprog"), tocwrap = document.getElementById("rtocwrap");
  var cur = null, from = null;

  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function safeDecode(t){ try { return decodeURIComponent(t); } catch (e) { return t; } }
  function label(m){ return m.id === "README" ? "Guide index" : m.companion ? m.title : "Section " + m.id + " · " + m.title; }
  function top(){ try { window.scrollTo(0, 0); } catch (e) {} }
  function into(el){ try { el.scrollIntoView({block: "start"}); } catch (e) { top(); } }

  // ── navigation: direct routing first, history second ─────────────────
  function go(h){
    route(h);
    try { history.pushState(null, "", h); } catch (e) { /* sandboxed — routing already happened */ }
  }
  function route(h){
    var m = /^#r\/([^\/]+)(?:\/(.*))?$/.exec(h || "");
    if (m && BYID[m[1]]) { openDoc(m[1], m[2] ? safeDecode(m[2]) : ""); return true; }
    if (!reader.hidden) closeReader(h);
    return false;
  }
  function closeReader(h){
    reader.hidden = true; home.hidden = false; cur = null;
    var id = h && h.length > 1 && h !== "#home" ? h.slice(1) : "";
    var t = (id && document.getElementById(id)) || from;
    if (t) into(t); else top();
  }
  document.addEventListener("click", function(e){
    var a = e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("#r/") === 0) {
      e.preventDefault();
      if (reader.hidden) from = a.closest(".sec-card") || a;
      go(h);
    } else if (!reader.hidden && h.charAt(0) === "#") {
      e.preventDefault();
      if (h === "#home") from = null;
      go(h);
    }
  });
  window.addEventListener("hashchange", function(){ route(location.hash); });
  window.addEventListener("popstate", function(){ route(location.hash); });

  // ── the reader ──────────────────────────────────────────────────────
  function decode(id){ return document.getElementById("doc-" + id).textContent; }
  function openDoc(id, frag){
    if (reader.hidden) { home.hidden = true; reader.hidden = false; }
    var m = BYID[id];
    if (cur !== id) {
      body.innerHTML = decode(id);
      cur = id;
      buildToc(m);
      buildNav(m);
      sel.value = id;
      diagrams();
      document.title = (m.companion ? (id === "README" ? "Guide index" : m.title) : "§" + id + " " + m.title) + " — Insurance AI Product & Strategy Guide";
      if (window.innerWidth <= 900) tocwrap.open = false; else tocwrap.open = true;
    }
    var t = frag ? document.getElementById("h-" + frag) : null;
    if (t) into(t); else { top(); into(body.querySelector("h1") || reader); }
    G.render();
  }
  function buildToc(m){
    toc.innerHTML = m.heads.filter(function(h){ return h[0] >= 2 && h[0] <= 3; }).map(function(h){
      return '<a href="#r/' + m.id + '/' + encodeURIComponent(h[1]) + '" data-lvl="' + h[0] + '">' + esc(h[2]) + '</a>';
    }).join("");
  }
  function buildNav(m){
    var i = CHAIN.indexOf(m.id), out = "";
    if (m.companion) i = -1;
    var prev = i > 0 ? BYID[CHAIN[i - 1]] : null;
    var next = m.id === "README" ? BYID[CHAIN[0]] : m.companion ? BYID.README : BYID[CHAIN[(i + 1) % CHAIN.length]];
    if (prev) out += '<a class="prev" href="#r/' + prev.id + '"><small>← Previous</small><b>' + esc(label(prev)) + '</b></a>';
    if (next) out += '<a class="next" href="#r/' + next.id + '"><small>Next →</small><b>' + esc(label(next)) + '</b></a>';
    rnav.innerHTML = out;
  }
  sel.innerHTML = META.map(function(m){ return '<option value="' + m.id + '">' + esc(label(m)) + '</option>'; }).join("");
  sel.addEventListener("change", function(){ go("#r/" + sel.value); });

  G.hooks.push(function(){
    if (reader.hidden || !cur || BYID[cur].companion) { rprog.textContent = ""; return; }
    var s = G.sections.filter(function(x){ return x.n === cur; })[0];
    if (s) rprog.textContent = G.ticked(cur) + " of " + s.checks.length + " checkpoints ticked";
  });

  // ── diagrams: mermaid, loaded once, only if a section has one ───────
  var mmP = null;
  function loadMermaid(){
    if (mmP) return mmP;
    mmP = new Promise(function(res, rej){
      if (window.mermaid) return res(window.mermaid);
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/mermaid@10.9.3/dist/mermaid.min.js";
      s.onload = function(){ window.mermaid ? res(window.mermaid) : rej(new Error("no mermaid")); };
      s.onerror = function(){ rej(new Error("load failed")); };
      setTimeout(function(){ rej(new Error("timeout")); }, 25000);
      document.head.appendChild(s);
    });
    mmP.catch(function(){ mmP = null; });
    return mmP;
  }
  function isDark(){
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function diagrams(){
    var nodes = Array.prototype.slice.call(body.querySelectorAll("pre.mermaid"));
    if (!nodes.length) return;
    nodes.forEach(function(n){ n.title = "Click to enlarge or fit"; });
    loadMermaid().then(function(m){
      m.initialize({startOnLoad: false, theme: isDark() ? "dark" : "default", securityLevel: "strict"});
      return m.run({nodes: nodes.filter(function(n){ return document.contains(n); }), suppressErrors: true});
    }).catch(function(){
      nodes.forEach(function(n){ if (!n.getAttribute("data-processed")) n.classList.add("nomermaid"); });
    });
  }

  // a wide diagram is scaled to fit; click to show it at natural size, click again to fit
  body.addEventListener("click", function(e){
    var pre = e.target.closest ? e.target.closest("pre.mermaid") : null;
    var svg = pre && pre.querySelector("svg");
    if (!svg) return;
    if (pre.classList.toggle("zoom")) {
      var vb = svg.viewBox && svg.viewBox.baseVal;
      svg.style.maxWidth = "none";
      svg.style.width = Math.max(vb ? vb.width : 0, pre.clientWidth) + "px";
    } else { svg.style.maxWidth = ""; svg.style.width = ""; }
  });

  // ── full-text search of the embedded sections ───────────────────────
  var index = null, hits = document.createElement("div");
  hits.id = "hits";
  var filter = document.querySelector(".filter");
  if (filter) filter.parentNode.insertBefore(hits, filter.nextSibling);
  function buildIndex(){
    index = [];
    META.forEach(function(m){
      var box = document.createElement("div");
      box.innerHTML = decode(m.id);
      var h = {id: "", text: m.title}, buf = [];
      function flush(){
        var t = buf.join(" ").replace(/\s+/g, " ").trim();
        if (t) index.push({doc: m.id, hid: h.id, head: h.text, text: t, lc: (h.text + " " + t).toLowerCase()});
        buf = [];
      }
      Array.prototype.forEach.call(box.children, function(el){
        if (/^H[1-3]$/.test(el.tagName)) { flush(); h = {id: (el.id || "").replace(/^h-/, ""), text: el.textContent}; }
        else buf.push(el.textContent);
      });
      flush();
    });
  }
  function runSearch(){
    var term = q().value.trim().toLowerCase();
    if (term.length < 3) { hits.innerHTML = ""; return; }
    if (!index) buildIndex();
    var terms = term.split(/\s+/), found = [];
    for (var i = 0; i < index.length && found.length < 40; i++) {
      var e = index[i], ok = true;
      for (var k = 0; k < terms.length; k++) if (e.lc.indexOf(terms[k]) === -1) { ok = false; break; }
      if (ok) found.push(e);
    }
    if (!found.length) { hits.innerHTML = '<h5>In the text</h5><p class="note">No section text matches.</p>'; return; }
    hits.innerHTML = '<h5>In the text — ' + found.length + (found.length === 40 ? "+" : "") + ' place' + (found.length === 1 ? "" : "s") + '</h5>' + found.map(function(e){
      var at = e.text.toLowerCase().indexOf(terms[0]);
      var from0 = Math.max(0, at - 70), snip = e.text.slice(from0, from0 + 190);
      var html = esc(snip);
      terms.forEach(function(t){ html = html.replace(new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
      return '<a href="#r/' + e.doc + (e.hid ? "/" + encodeURIComponent(e.hid) : "") + '"><b>' + esc(label(BYID[e.doc])) + (e.head && e.hid ? " › " + esc(e.head) : "") + '</b><span>' + (from0 ? "…" : "") + html + '…</span></a>';
    }).join("");
  }
  function q(){ return document.getElementById("q"); }
  var timer = null;
  q().addEventListener("input", function(){ clearTimeout(timer); timer = setTimeout(runSearch, 180); });
  var clr = document.getElementById("clearq");
  if (clr) clr.addEventListener("click", function(){ hits.innerHTML = ""; });

  // arrival by link: #r/...
  if (location.hash.indexOf("#r/") === 0) route(location.hash);
})();
