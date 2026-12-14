/* Site settings. After editing, run:  node tools/build.js  (GitHub Actions does this on deploy). */
const SITE_CONFIG = {
  name: "PolyTrack Unblocked",

  /* Public address without a trailing slash. GitHub Actions overrides it automatically. */
  url: "https://gta6pcworld.github.io/PolyTrack",

  /* Leave empty until you have a real address. Pages then show a visible placeholder. */
  contactEmail: "",

  polytrack: {
    /* The developer's own page. Used by the Play button. */
    officialUrl: "https://www.kodub.com/apps/polytrack",

    /* In-page player requested by the site owner. The external host may block framing. */
    embedEnabled: true,
    embedUrl: "https://polytrack-online.github.io/file/"
  }
};

if (typeof module !== "undefined") module.exports = SITE_CONFIG;
