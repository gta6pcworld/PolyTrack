# PolyTrack Unblocked

Static game portal for GitHub Pages. HTML, CSS and vanilla JavaScript; no backend, packages or paid services.
This is an unofficial fan site, not affiliated with Kodub.

## Read this first: the PolyTrack player

The homepage player is enabled and uses the URL supplied by the site owner:

    https://polytrack-online.github.io/file/

The player loads only after a visitor clicks **Play PolyTrack**. It includes loading and timeout messages, Reload and Fullscreen controls. The game is hosted by a third party, not by this website. The third-party host can change its content or block iframe embedding at any time; if that happens, visitors can use the link to the developer's official page shown by the fallback message. Confirm you have the rights or permission needed to embed and display this game source.

To change the source or disable the player, edit `assets/js/config.js`, then run `node tools/build.js`.

## Before you publish

1. `assets/js/config.js`: set `contactEmail` (Contact, Privacy and DMCA pages show a marked placeholder until you do).
2. Read the Privacy Policy, Disclaimer and DMCA pages. They are plain-language templates, not legal advice.

## Preview locally

Needs [Node.js](https://nodejs.org) 18+ only if you change content.

    node tools/build.js          # regenerate pages
    python3 -m http.server 8000  # then open http://localhost:8000

## Publish on GitHub Pages

1. Create a GitHub account, then **New repository**, name it e.g. `polytrack-unblocked`, set it to **Public**.
2. Upload the files. With Git, from inside the project folder:

        git init
        git add .
        git commit -m "PolyTrack Unblocked"
        git branch -M main
        git remote add origin https://github.com/YOUR-USERNAME/polytrack-unblocked.git
        git push -u origin main

   Without Git: **Add file > Upload files** and drag in everything. Make sure the hidden
   `.github` folder and `.nojekyll` are included (show hidden files on your computer). If `.github` is
   missing, use **Add file > Create new file**, name it `.github/workflows/deploy.yml` and paste the contents.
3. **Settings > Pages > Build and deployment > Source: GitHub Actions**.
4. Open the **Actions** tab and wait for "Deploy to GitHub Pages" to turn green. If it ran before step 3,
   choose **Run workflow** to run it again.
5. Your site is at `https://gta6pcworld.github.io/PolyTrack/`.

The workflow reads the live address from GitHub and writes it into canonical tags, social tags, the sitemap
and the 404 page. If you deploy without Actions (branch deploy), set `url` in `config.js` yourself and run the build.
The committed files contain the `YOUR-USERNAME` placeholder until you do.

## Test the live site

Home page, Play button, menu and **More** on a phone, search, All Games filters, a few game links,
and a made-up address (should show the 404 page).

## Update content

- **Add or remove a game:** edit `assets/js/games.js` (copy an entry, give it a unique `id`), verify the link,
  run `node tools/build.js`, commit and push. Delete the old `games/<id>.html` and thumbnail when removing one.
- **Categories:** edit `CATEGORIES` in the same file. Keep at least two games in each.
- **Page text:** edit the templates in `tools/build.js`. Do not edit the generated HTML; the build overwrites it.
- **Colours and sizes:** variables at the top of `assets/css/style.css`.

## Search engines

Submit `.../sitemap.xml` in Google Search Console. On a project site, crawlers do not read `robots.txt`
from a subfolder; it takes effect if you use a custom domain or a `USERNAME.github.io` repository.

## Game links and artwork

Thumbnails, logo and poster are original artwork. External games are linked, not copied or embedded.
Links were opened during development, with these notes:
- Some pages gave little text to automated tools, so their controls are described generally
  (HexGL, Slow Roads, Shell Shockers, Krunker, Universal Paperclips). Play each once and refine the text.
- Developer names for Little Alchemy 2 (Recloak) and Universal Paperclips (Frank Lantz), and a few gameplay
  descriptions, come from general knowledge rather than the linked page.
- "Popular", "New" and "Hot" are hand-picked flags in `games.js`, not traffic data.

## Troubleshooting

| Problem | Fix |
|---|---|
| Workflow fails at configure-pages | Set Pages source to **GitHub Actions**, then re-run. |
| No workflow in Actions tab | `.github/workflows/deploy.yml` was not uploaded, or the branch is not `main`. |
| Site shows the README | Pages is deploying from a branch; switch the source to GitHub Actions. |
| Unstyled page | Check the `assets` folder was uploaded with the same folder names (case matters). |
| Old content | Hard refresh (Ctrl+F5) and check the latest workflow run succeeded. |
