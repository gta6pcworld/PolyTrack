/* Header search over game titles and categories. */
(function () {
  var form = document.querySelector(".search");
  if (!form || typeof GAMES === "undefined") return;
  var input = form.querySelector("input");
  var panel = form.querySelector(".search-results");
  var clear = form.querySelector(".search-clear");
  var status = form.querySelector("[role=status]");
  var root = document.body.getAttribute("data-root") || "";
  var names = {};
  CATEGORIES.forEach(function (c) { names[c.slug] = c.name; });

  function find(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return GAMES.filter(function (g) {
      return (g.title + " " + g.categories.map(function (s) { return names[s]; }).join(" ")).toLowerCase().indexOf(q) > -1;
    });
  }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function render() {
    var q = input.value, hits = find(q);
    clear.hidden = !q;
    panel.textContent = "";
    panel.hidden = !q.trim();
    if (panel.hidden) { status.textContent = ""; return; }
    if (!hits.length) panel.appendChild(el("p", "No games match “" + q.trim() + "”. Try “racing” or “puzzle”.", "search-empty"));
    hits.slice(0, 8).forEach(function (g) {
      var a = el("a");
      a.href = root + (g.id === "polytrack" ? "index.html" : "games/" + g.id + ".html");
      var img = el("img");
      img.src = root + "assets/images/games/" + g.id + ".svg";
      img.alt = ""; img.width = 40; img.height = 40;
      var text = el("span");
      text.appendChild(el("strong", g.title));
      text.appendChild(el("small", names[g.categories[0]]));
      a.appendChild(img); a.appendChild(text);
      panel.appendChild(a);
    });
    if (hits.length > 8) {
      var all = el("a", "See all " + hits.length + " results", "search-all");
      all.href = root + "pages/all-games.html?q=" + encodeURIComponent(q.trim());
      panel.appendChild(all);
    }
    status.textContent = hits.length + (hits.length === 1 ? " result" : " results");
  }
  function reset() { input.value = ""; render(); }

  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  clear.addEventListener("click", function () { reset(); input.focus(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (q) location.href = root + "pages/all-games.html?q=" + encodeURIComponent(q);
  });
  form.addEventListener("keydown", function (e) {
    var links = Array.prototype.slice.call(panel.querySelectorAll("a"));
    var i = links.indexOf(document.activeElement);
    if (e.key === "Escape") { reset(); input.focus(); }
    else if (e.key === "ArrowDown" && links.length) { e.preventDefault(); links[Math.min(i + 1, links.length - 1)].focus(); }
    else if (e.key === "ArrowUp" && links.length) { e.preventDefault(); if (i > 0) links[i - 1].focus(); else input.focus(); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) panel.hidden = true; });
  form.addEventListener("focusout", function (e) { if (e.relatedTarget && !form.contains(e.relatedTarget)) panel.hidden = true; });
})();
