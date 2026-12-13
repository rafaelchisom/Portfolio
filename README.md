# Raphael Ariguzor — Portfolio

A static portfolio site. The homepage is `index.html` with `home.css` and `home.js`; the case-study pages (`nicu.html`, `dhaf.html`, `oya.html`, `gym-log.html`) use `styles.css` and `script.js`. No build step and no dependencies. Fonts load from Google Fonts.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Host on Render

1. Push this folder to a GitHub repository.
2. In Render, choose **New → Static Site** and connect the repository.
3. Use these settings:
   - **Build Command:** leave empty, or `echo "no build"`
   - **Publish Directory:** `.`
4. Click **Create Static Site**. Static sites are free on Render.

Every push to the connected branch redeploys the site.

## Editing

- **Projects:** each project is an `<li class="title">` in the catalog in `index.html`. `home.js` builds the rows, the Top 10 (the first ten entries, in order) and the details pop-up from it.
  - `data-tags` (`ai`, `web`, `mobile`, `data`) decide which rows show it.
  - `data-h` is the hue (0–360) of its generated artwork, `data-mono` the big word on it, and `data-badge` the optional red label (such as `Live`).
  - Links in `.t-links` become the pop-up's buttons; mark a case study with `class="t-case"` to make it the main button. A project with no links gets an "Ask for a demo" email button.
- **Experience:** each role is an `<li class="ep">` inside a season in the Episodes section.
- **Colours and fonts:** the variables at the top of `home.css` (homepage) and `styles.css` (case studies).
