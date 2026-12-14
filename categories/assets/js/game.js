/* In-page player: click to load, loading and slow/error states, reload and fullscreen. */
(function () {
  var box = document.getElementById("player");
  if (!box || !box.dataset.embed) return;
  var stage = box.querySelector(".stage");
  var play = document.getElementById("play");
  var loading = stage.querySelector(".loading");
  var problem = stage.querySelector(".problem");
  var full = document.getElementById("fullscreen");
  var reload = document.getElementById("reload");
  var frame, timer;

  function load() {
    clearTimeout(timer);
    if (frame) frame.remove();
    stage.classList.add("is-running");
    loading.hidden = false; problem.hidden = true;
    frame = document.createElement("iframe");
    frame.title = "PolyTrack game";
    frame.allow = "fullscreen; autoplay; gamepad";
    frame.setAttribute("allowfullscreen", "");
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.addEventListener("load", function () {
      clearTimeout(timer);
      loading.hidden = true; problem.hidden = true;
      frame.focus();
    });
    /* A blocked cross-origin frame cannot be inspected, so a timeout is the only signal. */
    timer = setTimeout(function () { loading.hidden = true; problem.hidden = false; }, 15000);
    frame.src = box.dataset.embed;
    stage.appendChild(frame);
    reload.hidden = false;
    if (stage.requestFullscreen || stage.webkitRequestFullscreen) full.hidden = false;
  }
  play.addEventListener("click", load);
  reload.addEventListener("click", load);
  full.addEventListener("click", function () {
    var request = stage.requestFullscreen || stage.webkitRequestFullscreen;
    var result = request.call(stage);
    if (result && result.catch) result.catch(function () { full.hidden = true; });
  });
})();
