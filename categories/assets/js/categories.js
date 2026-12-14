/* Filtering on the All Games page (category buttons + text query). */
(function () {
  var grid = document.getElementById("filter-grid");
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.children);
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var input = document.getElementById("filter-text");
  var count = document.getElementById("filter-count");
  var empty = document.getElementById("filter-empty");
  var params = new URLSearchParams(location.search);
  var active = params.get("category") || "all";
  if (!buttons.some(function (b) { return b.dataset.filter === active; })) active = "all";
  input.value = params.get("q") || "";

  function apply() {
    var q = input.value.trim().toLowerCase(), shown = 0;
    cards.forEach(function (card) {
      var ok = (active === "all" || card.dataset.categories.split(" ").indexOf(active) > -1) &&
               (!q || card.dataset.search.indexOf(q) > -1);
      card.hidden = !ok;
      if (ok) shown++;
    });
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === active)); });
    count.textContent = shown + (shown === 1 ? " game" : " games");
    empty.hidden = shown > 0;
  }
  buttons.forEach(function (b) { b.addEventListener("click", function () { active = b.dataset.filter; apply(); }); });
  input.addEventListener("input", apply);
  document.getElementById("filter-reset").addEventListener("click", function () { active = "all"; input.value = ""; apply(); input.focus(); });
  apply();
})();
