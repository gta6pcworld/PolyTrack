/* Mobile menu and "More" dropdown. */
(function () {
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var moreBtn = document.querySelector(".more-toggle");
  var moreList = document.getElementById("more-menu");

  function set(btn, panel, open) {
    btn.setAttribute("aria-expanded", String(open));
    panel.classList.toggle("is-open", open);
  }
  function isOpen(btn) { return btn.getAttribute("aria-expanded") === "true"; }

  if (toggle && nav) toggle.addEventListener("click", function () { set(toggle, nav, !isOpen(toggle)); });
  if (moreBtn && moreList) {
    moreBtn.addEventListener("click", function () { set(moreBtn, moreList, !isOpen(moreBtn)); });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".more")) set(moreBtn, moreList, false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (moreBtn && isOpen(moreBtn)) { set(moreBtn, moreList, false); moreBtn.focus(); }
    else if (toggle && isOpen(toggle)) { set(toggle, nav, false); toggle.focus(); }
  });
})();
