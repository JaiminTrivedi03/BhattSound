# Bhatt Sound — bhattsound.com

Website for **Bhatt Sound**, Rajkot: specialist sound management for katha, spiritual discourse, devotional music and live events since 1988.

A single static page. No build step, no backend, no database.

- The enquiry form opens a pre-filled email to `bhattsound@gmail.com`.
- The WhatsApp buttons open a chat with `+91 98250 79373`.

## Files

```
index.html               the page
assets/css/style.css     all styles
assets/js/main.js        loader, scroll animations, hero, pandal scene, gallery, map, form
img/                     photos and the social share image (og-image.jpg)
favicon.svg, favicon-32.png, apple-touch-icon.png
CNAME                    custom domain for GitHub Pages (bhattsound.com)
robots.txt, sitemap.xml  for search engines
```

External libraries load from CDNs: three.js r128 (cdnjs) and Google Fonts (Rozha One, Mukta, DM Mono).

## Run locally

Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Publish

**Vercel:** import this repository, framework preset "Other", no build command, output directory `.` (the root). Then add `bhattsound.com` under Project → Settings → Domains.

**GitHub Pages:** Settings → Pages → Deploy from branch → `main` / root. The `CNAME` file already points the site at `bhattsound.com`.

Either way, point the domain's DNS at the host as that host's domain settings page instructs.

## Editing

- **Phone / WhatsApp / email:** in `assets/js/main.js`, the constants `WA` and `MAIL` near the top; the visible numbers and links are in `index.html` (search for `98250`).
- **Photos:** replace files in `img/` with the same names, or edit the `<figure>` entries in the gallery section of `index.html`.
- **Colours and fonts:** the variables at the top of `assets/css/style.css` (`--red`, `--saffron`, `--teal`, `--accent`, `--display`, `--body`).
