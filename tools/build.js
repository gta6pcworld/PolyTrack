#!/usr/bin/env node
/* Writes every HTML page, game thumbnail, sitemap.xml and robots.txt from config.js + games.js.
   No dependencies. Usage: node tools/build.js   (SITE_URL=... overrides the configured address) */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const CFG = require("../assets/js/config.js");
const { GAMES, CATEGORIES } = require("../assets/js/games.js");

const SITE = (process.env.SITE_URL || CFG.url).replace(/\/+$/, "");
const BASE = new URL(SITE + "/").pathname;
const EMBED = CFG.polytrack.embedEnabled === true && !!CFG.polytrack.embedUrl;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cat = slug => CATEGORIES.find(c => c.slug === slug);
const inCat = slug => GAMES.filter(g => g.categories.includes(slug));
const gamePath = g => g.id === "polytrack" ? "index.html" : `games/${g.id}.html`;
const pageUrl = p => SITE + "/" + (p === "index.html" ? "" : p);
const written = [];

function write(file, text) {
  const full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
}

/* ---------- original thumbnail art ---------- */
const ART = {
  road: '<path d="M95 300 135 120h30l40 180z" fill="#2b2f36"/><path d="M148 140h4v25h-4zm-2 50h8v35h-8zm-3 62h14v48h-14z" fill="#fff"/><circle cx="230" cy="70" r="28" fill="#fff" opacity=".85"/>',
  kart: '<path d="M60 175h45l30-45h55l22 45h28v35H60z" fill="#fff"/><circle cx="95" cy="212" r="26" fill="#1f2328"/><circle cx="205" cy="212" r="26" fill="#1f2328"/>',
  moto: '<circle cx="90" cy="200" r="38" fill="none" stroke="#1f2328" stroke-width="14"/><circle cx="220" cy="165" r="38" fill="none" stroke="#1f2328" stroke-width="14"/><path d="M90 200l55-65 40 35 35-5M145 135l45-5 10-30" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
  run: '<path d="M40 40 115 115M260 40l-75 75M40 250l75-75M260 250l-75-75M115 115h70v60h-70z" fill="none" stroke="#fff" stroke-width="8"/><circle cx="150" cy="198" r="18" fill="#fff"/>',
  ball: '<circle cx="150" cy="135" r="72" fill="#fff"/><path d="M78 135h144M150 63v144M100 84q45 51 0 102M200 84q-45 51 0 102" fill="none" stroke="#1f2328" stroke-width="6"/>',
  arena: '<circle cx="110" cy="130" r="45" fill="#fff"/><circle cx="195" cy="165" r="45" fill="#1f2328"/><path d="M55 225h190" stroke="#fff" stroke-width="14" stroke-linecap="round"/>',
  target: '<g fill="none" stroke="#fff" stroke-width="11"><circle cx="150" cy="140" r="65"/><circle cx="150" cy="140" r="22"/><path d="M150 52v48M150 180v48M62 140h48M190 140h48"/></g>',
  blocks: '<g fill="#fff"><rect x="68" y="62" width="76" height="76" rx="10"/><rect x="156" y="62" width="76" height="76" rx="10" opacity=".6"/><rect x="68" y="150" width="76" height="76" rx="10" opacity=".6"/><rect x="156" y="150" width="76" height="76" rx="10"/></g>',
  board: '<rect x="70" y="55" width="160" height="160" fill="#fff"/><path d="M70 55h40v40H70zm80 0h40v40h-40zm-40 40h40v40h-40zm80 0h40v40h-40zM70 135h40v40H70zm80 0h40v40h-40zm-40 40h40v40h-40zm80 0h40v40h-40z" fill="#1f2328"/>',
  night: '<path d="M150 70c10 45 55 55 45 105a48 48 0 0 1-92 0c0-25 15-35 22-48 5 14 10 18 18 20-8-28-3-52 7-77z" fill="#f59f00"/><path d="M90 220l120 18M210 220 90 238" stroke="#fff" stroke-width="12" stroke-linecap="round"/>',
  clip: '<path d="M185 95v100a35 35 0 0 1-70 0V85a24 24 0 0 1 48 0v100a11 11 0 0 1-22 0V105" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>',
  sled: '<path d="M30 90C110 95 120 215 270 205" fill="none" stroke="#1f2328" stroke-width="9"/><path d="M120 135l45 30" stroke="#e03131" stroke-width="14" stroke-linecap="round"/><circle cx="160" cy="132" r="14" fill="#1f2328"/>'
};
for (const g of GAMES) {
  const size = g.title.length > 16 ? 22 : 28;
  write(`assets/images/games/${g.id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><rect width="300" height="300" fill="${g.colors[0]}"/><path d="M0 190 300 110v190H0z" fill="${g.colors[1]}" opacity=".55"/>${ART[g.art]}<rect y="246" width="300" height="54" fill="#111" opacity=".78"/><text x="150" y="282" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="#fff">${esc(g.title)}</text></svg>\n`);
}

/* ---------- shared layout ---------- */
function header(root, active) {
  const link = (href, label, key) => `<li><a href="${root}${href}"${active === key ? ' aria-current="page"' : ""}>${label}</a></li>`;
  const primary = ["driving", "racing"];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="logo" href="${root}index.html"><img src="${root}assets/icons/logo.svg" alt="" width="34" height="34"><span>PolyTrack <b>Unblocked</b></span></a>
    <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav id="site-nav" aria-label="Main">
      <ul>
        ${link("index.html", "Home", "home")}
        ${link("pages/new.html", "New", "new")}
        ${link("pages/hot.html", "Hot", "hot")}
        ${primary.map(s => link(`categories/${s}.html`, cat(s).name, s)).join("\n        ")}
        <li class="more">
          <button type="button" class="more-toggle${CATEGORIES.some(c => c.slug === active && !primary.includes(c.slug)) ? " is-active" : ""}" aria-expanded="false" aria-controls="more-menu">More <span aria-hidden="true">▾</span></button>
          <ul id="more-menu">
            ${CATEGORIES.filter(c => !primary.includes(c.slug)).map(c => link(`categories/${c.slug}.html`, c.name, c.slug)).join("\n            ")}
            ${link("pages/all-games.html", "All Games", "all")}
          </ul>
        </li>
      </ul>
    </nav>
    <form class="search" role="search" action="${root}pages/all-games.html">
      <label class="sr-only" for="q">Search games</label>
      <input id="q" name="q" type="text" placeholder="Search games" autocomplete="off">
      <button type="button" class="search-clear" aria-label="Clear search" hidden>×</button>
      <p class="sr-only" role="status"></p>
      <div class="search-results" hidden></div>
    </form>
  </div>
  <noscript><p class="wrap"><a href="${root}pages/all-games.html">Browse all games</a></p></noscript>
</header>`;
}
function footer(root) {
  const a = (h, t) => `<li><a href="${root}${h}">${t}</a></li>`;
  return `<footer class="site-footer">
  <div class="wrap">
    <ul>${a("index.html", "Home")}${a("pages/all-games.html", "All Games")}${a("pages/about.html", "About Us")}${a("pages/contact.html", "Contact")}${a("pages/privacy-policy.html", "Privacy Policy")}${a("pages/disclaimer.html", "Disclaimer")}${a("pages/dmca.html", "DMCA")}</ul>
    <p>${esc(CFG.name)} is an independent fan site. It is not the official PolyTrack website and is not affiliated with or endorsed by Kodub or any other game developer. Game names belong to their owners.</p>
  </div>
</footer>`;
}
function layout({ file, title, description, body, active = "", schema = [], scripts = [], noindex = false, root }) {
  const depth = file.split("/").length - 1;
  root = root !== undefined ? root : "../".repeat(depth);
  const url = pageUrl(file);
  const og = SITE + "/assets/images/social-card.png";
  if (!noindex) written.push(file);
  write(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(CFG.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${og}">
<meta name="theme-color" content="#1d2b45">
<link rel="icon" href="${root}assets/icons/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}assets/css/style.css">
${schema.map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body data-root="${root}">
${header(root, active)}
<main id="main" class="wrap">
${body}
</main>
${footer(root)}
${["games.js", "navigation.js", "main.js", ...scripts].map(s => `<script src="${root}assets/js/${s}" defer></script>`).join("\n")}
</body>
</html>
`);
}

const card = (root, g, filterable) => `<li${filterable ? ` data-categories="${g.categories.join(" ")}" data-search="${esc((g.title + " " + g.categories.map(s => cat(s).name).join(" ")).toLowerCase())}"` : ""}>
  <a class="card" href="${root}${gamePath(g)}">
    <img src="${root}assets/images/games/${g.id}.svg" alt="${esc(g.title)} thumbnail artwork" width="300" height="300" loading="lazy" decoding="async">
    <span class="card-info"><strong>${esc(g.title)}</strong><small>${cat(g.categories[0]).name}</small></span>
  </a>
</li>`;
const grid = (root, list, attrs = "", filterable = false) => `<ul class="grid"${attrs}>\n${list.map(g => card(root, g, filterable)).join("\n")}\n</ul>`;
const chips = root => `<ul class="chips">${CATEGORIES.map(c => `<li><a href="${root}categories/${c.slug}.html">${c.name} <span>${inCat(c.slug).length}</span></a></li>`).join("")}</ul>`;
const crumbs = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: pageUrl(p) })) });
const crumbNav = (root, items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([n, p], i) => i < items.length - 1 ? `<li><a href="${root}${p}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`).join("")}</ol></nav>`;

/* ---------- home ---------- */
const poly = GAMES.find(g => g.id === "polytrack");
const others = GAMES.filter(g => g !== poly);
const official = esc(CFG.polytrack.officialUrl);
const poster = `<img class="poster" src="assets/images/polytrack-poster.svg" alt="Illustration of a low-poly race car on a looping track" width="1280" height="720" fetchpriority="high">`;
const player = EMBED ? `<div id="player" class="player" data-embed="${esc(CFG.polytrack.embedUrl)}">
  <div class="stage">
    ${poster}
    <button type="button" id="play" class="btn btn-play">▶ Play PolyTrack</button>
    <p class="overlay loading" role="status" hidden>Loading PolyTrack…</p>
    <p class="overlay problem" role="alert" hidden>The game is taking too long or may be blocked on this network. Press Reload, or <a href="${official}" target="_blank" rel="noopener">play on the official page</a>.</p>
  </div>
  <div class="player-bar">
    <span><b>PolyTrack</b> by Kodub</span>
    <span class="actions">
      <button type="button" id="reload" class="btn btn-small" hidden>Reload</button>
      <button type="button" id="fullscreen" class="btn btn-small" hidden>Fullscreen</button>
      <a class="btn btn-small" href="${official}" target="_blank" rel="noopener">Official page<span class="sr-only"> (opens in a new tab)</span></a>
    </span>
  </div>
</div>` : `<div id="player" class="player">
  <div class="stage">
    ${poster}
    <a class="btn btn-play" href="${official}" target="_blank" rel="noopener">▶ Play PolyTrack<span class="sr-only"> on the developer's page (opens in a new tab)</span></a>
  </div>
  <div class="player-bar">
    <span><b>PolyTrack</b> by Kodub</span>
    <span class="note">The game opens on the developer's official page in a new tab.</span>
  </div>
</div>`;

const faq = [
  ["Is PolyTrack free to play?", "PolyTrack can be played in a web browser. The developer also offers downloadable builds with a name-your-own-price option on itch.io."],
  ["Does PolyTrack work on phones and tablets?", "The developer added touch controls, so it runs on many mobile browsers. A keyboard still gives the most precise steering."],
  ["What does “unblocked” mean here?", "It means a lightweight page that runs in the browser with no installation. It cannot override a school or workplace filter, and you should follow the rules of the network you are using."],
  ["Is this the official PolyTrack website?", "No. This is an independent fan site. PolyTrack is made by Kodub."]
];
layout({
  file: "index.html", active: "home", root: "", scripts: EMBED ? ["game.js"] : [],
  title: "PolyTrack Unblocked – Low-Poly Racing Game, Guide & Similar Games",
  description: "PolyTrack Unblocked: play Kodub's low-poly time-trial racer, learn the controls and driving tips, and discover more browser racing, driving and skill games.",
  schema: [
    { "@context": "https://schema.org", "@type": "WebSite", name: CFG.name, url: SITE + "/" },
    { "@context": "https://schema.org", "@type": "VideoGame", name: "PolyTrack", author: { "@type": "Person", name: "Kodub" }, genre: "Racing", gamePlatform: "Web browser", url: CFG.polytrack.officialUrl }
  ],
  body: `${player}
<section class="intro">
  <h1>PolyTrack Unblocked</h1>
  <p>PolyTrack is a low-poly racing game by Kodub where loops, jumps and high speeds meet the clock. PolyTrack Unblocked gathers the controls, driving tips and a shelf of similar browser games in one place.</p>
</section>
<section aria-labelledby="popular"><h2 id="popular">Popular Games</h2>${grid("", others.filter(g => g.popular))}</section>
<section aria-labelledby="newg"><h2 id="newg">New Games</h2>${grid("", others.filter(g => g.isNew))}<p class="more-link"><a href="pages/new.html">See all new games</a></p></section>
<section aria-labelledby="hot"><h2 id="hot">Hot Games</h2>${grid("", others.filter(g => g.hot))}<p class="more-link"><a href="pages/hot.html">See all hot games</a></p></section>
<section aria-labelledby="cats"><h2 id="cats">Game Categories</h2>${chips("")}</section>
<section aria-labelledby="like"><h2 id="like">You May Like</h2>${grid("", others.filter(g => !g.popular && !g.isNew && !g.hot))}<p class="more-link"><a href="pages/all-games.html">Browse all ${GAMES.length} games</a></p></section>
<article class="panel prose">
  <h2>About PolyTrack</h2>
  <p>PolyTrack is a time-trial racer inspired by TrackMania. Each track is short, so a run takes moments and a mistake costs very little: restart and try a better line. Small gains add up, which is why one more attempt so easily turns into twenty.</p>
  <h2>How to play</h2>
  <ol>
    <li>Choose a track from the game's menu.</li>
    <li>Accelerate from the start and follow the course to the finish.</li>
    <li>Restart as soon as a run goes wrong.</li>
    <li>Compare your time, then look for a tighter line or a faster landing.</li>
  </ol>
  <h2>Game controls</h2>
  <table>
    <caption class="sr-only">PolyTrack keyboard controls</caption>
    <thead><tr><th scope="col">Action</th><th scope="col">Keys</th></tr></thead>
    <tbody>
      <tr><th scope="row">Drive and steer</th><td><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrow keys</td></tr>
      <tr><th scope="row">Restart the track</th><td><kbd>R</kbd> or <kbd>Enter</kbd></td></tr>
      <tr><th scope="row">Editor: build</th><td>Left mouse button</td></tr>
      <tr><th scope="row">Editor: rotate / pan view</th><td>Middle / right mouse button</td></tr>
      <tr><th scope="row">Editor: move up or down</th><td><kbd>Shift</kbd> + mouse wheel</td></tr>
      <tr><th scope="row">Editor: rotate part</th><td><kbd>R</kbd></td></tr>
    </tbody>
  </table>
  <h2>Racing mechanics and driving tips</h2>
  <h3>Set up corners early</h3>
  <p>Move to the outside before a turn, cut towards the inside and drift back out. A wider path lets you keep more speed than a sharp, late turn.</p>
  <h3>Land straight</h3>
  <p>Line the car up before a ramp. A crooked take-off usually means a crooked landing, and correcting it costs time.</p>
  <h3>Learn one section at a time</h3>
  <p>On a new track, finish a clean run first. Then improve the corner or jump where you lose the most speed.</p>
  <h2>Features</h2>
  <ul>
    <li>Loops, jumps and fast low-poly circuits.</li>
    <li>A built-in track editor, with codes to export and share your designs.</li>
    <li>Multiplayer and car customisation, added in version 0.6.0.</li>
    <li>Keyboard and touch input.</li>
  </ul>
  <h2>Related games</h2>
  <p>For more speed, try <a href="games/hexgl.html">HexGL</a> or <a href="games/drift-hunters.html">Drift Hunters</a>. If stunts are the appeal, <a href="games/moto-x3m.html">Moto X3M</a> is a natural next step, and track builders may enjoy <a href="games/line-rider.html">Line Rider</a>.</p>
  <h2>Common questions</h2>
  ${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("\n  ")}
</article>`
});

/* ---------- game pages ---------- */
for (const g of others) {
  const main = cat(g.categories[0]);
  const trail = [["Home", "index.html"], [main.name, `categories/${main.slug}.html`], [g.title, gamePath(g)]];
  const related = others.filter(o => o !== g)
    .map(o => [o, o.categories.filter(c => g.categories.includes(c)).length])
    .filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
  const host = new URL(g.url).hostname.replace(/^www\./, "");
  layout({
    file: gamePath(g), active: main.slug,
    title: `${g.title} – Controls & Where to Play | PolyTrack Unblocked`,
    description: `${g.description} How to play ${g.title}, its controls and similar games.`,
    schema: [crumbs(trail), { "@context": "https://schema.org", "@type": "VideoGame", name: g.title, url: g.url, description: g.description, gamePlatform: "Web browser" }],
    body: `${crumbNav("../", trail)}
<article class="panel prose game-detail">
  <img src="../assets/images/games/${g.id}.svg" alt="${esc(g.title)} thumbnail artwork" width="300" height="300">
  <div>
    <h1>${esc(g.title)}</h1>
    <p class="note">By ${esc(g.developer)}</p>
    <p>${esc(g.about)}</p>
    <h2>How to play</h2>
    <p>${esc(g.howTo)}</p>
    <p><a class="btn" href="${esc(g.url)}" target="_blank" rel="noopener">▶ Play on ${esc(host)}<span class="sr-only"> (opens in a new tab)</span></a></p>
    <p class="note">This link leaves ${esc(CFG.name)}. The destination site may show ads and has its own privacy policy.</p>
    <p>Categories: ${g.categories.map(s => `<a href="../categories/${s}.html">${cat(s).name}</a>`).join(", ")}</p>
  </div>
</article>
<section aria-labelledby="rel"><h2 id="rel">Related games</h2>${grid("../", [...related, poly])}</section>`
  });
}

/* ---------- category, new, hot, all ---------- */
function listPage(file, active, name, heading, intro, list, description) {
  const trail = [["Home", "index.html"], [name, file]];
  layout({
    file, active, title: `${heading} | PolyTrack Unblocked`, description, schema: [crumbs(trail)],
    body: `${crumbNav("../", trail)}
<section class="intro"><h1>${heading}</h1><p>${intro}</p></section>
<section aria-labelledby="list"><h2 id="list">${list.length} games to try</h2>${grid("../", list)}</section>
<section aria-labelledby="cats"><h2 id="cats">More categories</h2>${chips("../")}</section>
<p class="more-link"><a href="../index.html">Back to PolyTrack</a></p>`
  });
}
for (const c of CATEGORIES) {
  const list = inCat(c.slug);
  if (list.length < 2) { console.warn(`Warning: category "${c.name}" has fewer than 2 games.`); }
  const names = list.slice(0, 3).map(g => g.title).join(", ");
  listPage(`categories/${c.slug}.html`, c.slug, c.name, `${c.name} Games`, c.intro, list,
    `${c.name} games in your browser, including ${names}. Short descriptions, controls and links to play.`);
}
listPage("pages/new.html", "new", "New", "New Games", "Recently added picks on PolyTrack Unblocked.", GAMES.filter(g => g.isNew),
  "The most recently added browser games on PolyTrack Unblocked, with controls and links to play.");
listPage("pages/hot.html", "hot", "Hot", "Hot Games", "Our current favourites, chosen by hand rather than by traffic figures.", GAMES.filter(g => g.hot),
  "Hand-picked hot browser games, from PolyTrack to drifting, karts and stunt bikes.");

layout({
  file: "pages/all-games.html", active: "all", scripts: ["categories.js"],
  title: "All Games – Filter by Category | PolyTrack Unblocked",
  description: "Browse every game on PolyTrack Unblocked and filter by racing, driving, moto, puzzle, multiplayer and more.",
  body: `<section class="intro"><h1>All Games</h1><p>Pick a category or type a name to narrow the list.</p></section>
<div class="filters">
  <label for="filter-text">Filter by name</label> <input id="filter-text" type="text">
  <button type="button" class="btn btn-small" id="filter-reset">Clear filters</button>
  <div class="filter-buttons" role="group" aria-label="Category">
    <button type="button" data-filter="all" aria-pressed="true">All</button>
    ${CATEGORIES.map(c => `<button type="button" data-filter="${c.slug}" aria-pressed="false">${c.name}</button>`).join("")}
  </div>
  <p id="filter-count" role="status">${GAMES.length} games</p>
</div>
${grid("../", GAMES, ' id="filter-grid"', true)}
<p id="filter-empty" class="panel" hidden>No games match those filters. Clear them to see everything.</p>`
});

/* ---------- information pages ---------- */
const email = CFG.contactEmail
  ? `<a href="mailto:${esc(CFG.contactEmail)}">${esc(CFG.contactEmail)}</a>`
  : `<mark>[CONTACT EMAIL NOT CONFIGURED – set contactEmail in assets/js/config.js]</mark>`;
function info(slug, heading, description, html) {
  layout({ file: `pages/${slug}.html`, title: `${heading} | PolyTrack Unblocked`, description,
    body: `<article class="panel prose"><h1>${heading}</h1>\n${html}\n</article>` });
}
info("about", "About Us", "What PolyTrack Unblocked is, how games are chosen and how it relates to the developers.", `
<p>PolyTrack Unblocked is an independent fan site about PolyTrack and other games that run in a web browser.</p>
<h2>What you will find here</h2>
<p>A PolyTrack guide with controls and driving tips, plus short pages for related games with links to where they are published. We do not copy game files onto this site.</p>
<h2>How games are chosen</h2>
<p>Games are picked by hand for being playable in a browser and being a good match for people who enjoy racing and skill games. “Popular” and “Hot” are editorial choices, not measured statistics.</p>
<h2>Who makes the games</h2>
<p>Each game belongs to its developer. PolyTrack is made by Kodub. We are not affiliated with or endorsed by Kodub or the other developers listed.</p>`);
info("contact", "Contact", "How to contact PolyTrack Unblocked about corrections, game suggestions or rights concerns.", `
<p>Write to us about broken links, corrections, game suggestions or rights concerns.</p>
<p>Email: ${email}</p>
<p>For problems inside a game, such as saved times or accounts, contact that game's developer.</p>`);
info("privacy-policy", "Privacy Policy", "How PolyTrack Unblocked handles information, hosting logs and links to third-party games.", `
<p>Last updated: 14 December 2026.</p>
<h2>What this site collects</h2>
<p>This site has no accounts, forms, database, analytics or advertising scripts, and it does not set cookies. Search and filtering run in your browser.</p>
<h2>Hosting</h2>
<p>The site is hosted on GitHub Pages. GitHub may record technical information such as your IP address for security and operation, under the GitHub Privacy Statement.</p>
<h2>Third-party games</h2>
<p>Game links open other websites, which may use cookies, show ads or collect data under their own policies.${EMBED ? " When you press Play on the PolyTrack player, content from a third-party host loads inside this page and that host may receive your IP address and store data in your browser." : ""}</p>
<h2>Younger players</h2>
<p>We do not knowingly collect personal information from anyone. Some linked games include online chat or shooting and may not suit children.</p>
<h2>Changes and contact</h2>
<p>If analytics or ads are ever added, this page must be updated first. Questions: ${email}</p>`);
info("disclaimer", "Disclaimer", "PolyTrack Unblocked is an unofficial fan site. Read about trademarks, external links and availability.", `
<p>PolyTrack Unblocked is <strong>not</strong> the official PolyTrack website. PolyTrack is created by Kodub. This site is not affiliated with, sponsored by or endorsed by Kodub or any other developer or publisher.</p>
<h2>External content</h2>
<p>We link to games on other websites and do not control their content, availability, advertising or safety.</p>
<h2>Accuracy</h2>
<p>Controls and features change between game versions. The information here is provided as is.</p>
<h2>Network rules</h2>
<p>Nothing on this site is meant to defeat network security. Follow the rules of your school, employer and network.</p>`);
info("dmca", "DMCA / Copyright Notice", "How rights holders can ask PolyTrack Unblocked to remove a link or content.", `
<p>We respect the rights of creators. If you own a work and believe this site links to or displays it without permission, send a notice to: ${email}</p>
<h2>Include in your notice</h2>
<ol>
  <li>The work you own and your authority to act for the owner.</li>
  <li>The exact address of the page or link on this site.</li>
  <li>Your name and a way to reach you.</li>
  <li>A statement that you believe in good faith the use is not authorised.</li>
  <li>A statement that the notice is accurate, made under penalty of perjury.</li>
  <li>Your physical or electronic signature.</li>
</ol>
<p>Valid requests are reviewed and the material removed where appropriate.</p>`);

/* ---------- 404, sitemap, robots ---------- */
/* GitHub Pages serves 404.html from any depth, so it uses the site's base path. */
layout({ file: "404.html", noindex: true, root: BASE, title: "Page Not Found | PolyTrack Unblocked",
  description: "This page does not exist. Head back to PolyTrack or browse all games.",
  body: `<section class="panel prose"><h1>Page not found</h1><p>That track does not exist. Restart from the line.</p><p><a class="btn" href="${BASE}index.html">Back to PolyTrack</a> <a class="btn" href="${BASE}pages/all-games.html">All games</a></p></section>` });
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map(f => `  <url><loc>${pageUrl(f)}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write(".nojekyll", "");
console.log(`Built ${written.length + 1} pages for ${SITE} (player: ${EMBED ? "embedded" : "official link"}).`);
