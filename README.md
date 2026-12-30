# Bhatt Sound — bhattsound.com

Website for **Bhatt Sound**, Rajkot: specialist sound management for katha, spiritual discourse, devotional music and live events since 1988.

Static site. No build step, no backend, no database.

- `/` — main site
- `/australia/` — Bhatt Sound Australia page (shareable on its own link)

The enquiry forms open a pre-filled email to `bhattsound@gmail.com`; the WhatsApp buttons open a chat with `+91 98250 79373` (the Australia page sends an Australia greeting).

## Files

```
index.html                  home page
australia/index.html        Australia page
assets/css/style.css        all styles (both pages)
assets/js/main.js           all behaviour (both pages; each feature only runs if its section exists)
assets/js/world-dots.js     world map data (home)
assets/js/au-dots.js        Australia map data (Australia page)
img/kathakars/<name>-bhatt-sound.webp   Kathakar cards (file names are the kathakar names, for Google Images)
img/gallery/thumb, full     gallery photos (thumbnail + full size for the lightbox)
img/audience.jpg            audience band photo
img/arch.jpg                1988 archive photo (Our Story)
img/og-image.jpg            social share image
media/testimonials/         the three testimonial videos + poster frames
instagram/feed.json, *.jpg  latest Instagram posts for the home page (written by the Instagram feed Action)
scripts/instagram-feed.mjs  the script that fetches them
.github/workflows/site.yml   publishes the site on GitHub Pages and runs that script every 6 hours
favicon.svg, favicon-32.png, apple-touch-icon.png
CNAME                       custom domain for GitHub Pages (bhattsound.com)
robots.txt, sitemap.xml     for search engines
```

External libraries load from CDNs: three.js r128 (cdnjs) and Google Fonts (Rozha One, Mukta, DM Mono).

## Run locally

Serve the folder (needed for the /australia/ link and videos):

```
npx serve .
```

## Publish

The site is hosted on **GitHub Pages** at **bhattsound.com**, and published by GitHub Actions (`.github/workflows/site.yml`):

- every push to `main` goes live in about a minute;
- every 6 hours it checks Instagram for new posts and republishes if there are any;
- it can be run by hand: Actions tab → **Build and deploy site** → **Run workflow**.
- if `PREVIEW_BRANCH` is set at the top of `.github/workflows/site.yml`, that branch is also published at **bhattsound.com/preview/** for review (hidden from search engines). After pushing to the preview branch, run the workflow by hand so the preview updates. Set it to `''` to switch the preview off.

Repository settings this needs (set once): Settings → Pages → Source **GitHub Actions**, custom domain `bhattsound.com`, **Enforce HTTPS** on.

DNS for bhattsound.com (Hostinger → Domains → DNS / Nameservers → DNS records):

| Type | Name | Points to |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | jaimintrivedi03.github.io |

A separate Australian domain (e.g. a `.com.au`) can later redirect to `https://bhattsound.com/australia/`.

## Editing

- **Phone / WhatsApp / email:** in `assets/js/main.js`, the constants `WA` and `MAIL` near the top; the visible numbers are in both HTML files (search for `98250`).
- **Kathakars:** the row scrolls on its own (also when the visitor's device asks for reduced motion), slows down under the mouse, pauses for a few seconds after a drag, swipe or arrow press, and has a pause button. Speed: `SPEED` in the Kathakar slider block of `assets/js/main.js`. To change a photo, replace `img/kathakars/NN.jpg` (portrait, 4:5, e.g. 480×600). Names are in the `#voices` section of `index.html`. A missing photo shows a clean placeholder card instead of a broken image.
- **Gallery:** add a `<figure class="gitem">` in the `#gallery` section, with a thumbnail in `img/gallery/thumb/` and the full image in `img/gallery/full/`. The first 12 show; "See more" reveals 12 at a time.
- **Service card photos:** add `data-photo="img/services/<file>.jpg"` to a service `<article class="card">`; the photo replaces the line illustration automatically.
- **Testimonials:** the three videos are in `media/testimonials/`. Add a name to each card's `<figcaption>` once confirmed.
- **Instagram:** the latest posts load by themselves; see "Instagram feed" below for the one-time setup.
- **International journey:** add a `<li class="rv"><b>Place</b></li>` to the `.stamps` list in `index.html`.
- **Colours and fonts:** the variables at the top of `assets/css/style.css` (`--red`, `--saffron`, `--teal`, `--accent`, `--display`, `--body`).

## Instagram feed

The Instagram section on the home page shows the latest posts of @bhattsound (12 on desktop, 9 on phones). Each tile opens that post on Instagram, and **See more on Instagram** opens the profile. Until a feed is connected, only the profile card with the Follow button shows, so nothing looks broken.

Instagram does not let a website read an account's posts without permission from that account, so the account owner has to connect it once. In both options below, **@bhattsound must be a professional account** (Business or Creator). Switching is free: in the Instagram app, Settings → Account type and tools → Switch to professional account.

The section reads the feed named in `data-feed` on `<section id="instagram">` in `index.html`.

### Option 1: built in (free, no view limits, recommended)

The site's GitHub Action fetches the posts every 6 hours, saves small copies of the images in `instagram/`, commits them and republishes the site. The access token is never put on the website.

1. Go to developers.facebook.com, log in, and create an app with the use case **Manage messaging & content on Instagram** (this is the "Instagram API with Instagram Login").
2. In the app, open **Instagram → API setup with Instagram login**. Under **Generate access tokens**, click **Add account**, log in as @bhattsound and allow access, then click **Generate token** and copy it. If Meta asks, accept the tester invitation in the Instagram app.
3. In this GitHub repository: Settings → Secrets and variables → Actions → **New repository secret**:
   - `IG_ACCESS_TOKEN`: the token from step 2
   - `IG_TOKEN_KEY`: any long random password (only the Action uses it, to keep the renewed token encrypted)
4. Open the **Actions** tab → **Build and deploy site** → **Run workflow**. After about two minutes the posts are on the site.

From then on it runs every 6 hours and only commits when there are new posts. Instagram tokens last 60 days; the Action renews the token once a week, so it keeps working on its own. If it ever stops (for example, the Instagram password was changed and access was removed), the run shows a red mark and GitHub emails the repository owner. The site keeps showing the last posts it fetched. To fix it, generate a new token (step 2) and paste it into `IG_ACCESS_TOKEN`.

### Option 2: Behold (quickest, no Meta app)

1. Sign up at behold.so, connect @bhattsound, then **Add feed** → **JSON**.
2. Copy the feed URL (`https://feeds.behold.so/...`) and put it in `data-feed` in `index.html`:
   `<section class="insta" id="instagram" data-feed="https://feeds.behold.so/YOUR_FEED_ID">`

Behold renews the token for you. Its free plan shows up to 6 posts, updates once a day and allows 1,200 views a month. When that limit is reached, the feed pauses until the next month, and the profile card shows in its place. Paid plans raise these limits. With this option leave the GitHub secrets unset; the Action then skips the Instagram step.

### December 22 update

- **Artists:** the second row under the kathakars. Photos are `img/artists/<name>-bhatt-sound.webp` (480 × 600, face-centred, named after the artist). The cards are in `index.html` and `australia/index.html` inside `<div class="ktrack" id="atrack">`; the order on the page is the order of the cards.
- **Kathakars 20 and 21** are `img/kathakars/20.jpg` and `21.jpg`.
- **Service photos** are in `img/services/` and set with `data-photo` on each service card.
- **Australia page:** its own phone, WhatsApp and email are set on `<body data-wa="61410054901" data-mail="bhattsoundaustralia@gmail.com">`, and the links in the page use the same details. The team photos are `img/team-au/01.jpg` to `04.jpg`. The "Sound Equipment Hire" description is a draft waiting for the client's approval.

## Speed, search and analytics (December 30 update)

**Speed.** The published copy is built by `scripts/build.mjs` in the deploy workflow: the stylesheet is minified and put inline in each page (with the heading font, Rozha One, embedded), scripts are minified and the HTML is minified. The files in this repository stay readable; edit them as before. To try the build locally: `npm ci --prefix scripts && node scripts/build.mjs <copy-of-the-site>`.

Other speed rules the pages now follow:
- Fonts are self-hosted in `assets/fonts` (no Google Fonts request). The Devanagari and Latin files are cut down to the characters the site uses. **If you add new Devanagari text, re-cut the Devanagari fonts** (the characters are listed in the `pyftsubset` command in the commit that added them), or new letters will show in a fallback font.
- Photos are WebP. Keep new photos in WebP too (quality about 80), with `width`, `height` and `loading="lazy"` on every `<img>` below the first screen.
- The hero sand-plate animation (three.js) loads on the visitor's first scroll, touch, mouse move or key press. On wide screens a still frame, `img/hero-plate-d.webp`, shows until then.
- Service photos, the audience photo, video posters and the world-map data load only when they come close to the screen.
- The Google tag (GTM-TCQB4444, GA4 G-GMW1ZFCG3D) loads on the first interaction or 3.5 s after the page loads. Do not move it back to a plain `<script async>` in the head.

**Search.** `sitemap.xml` lists both pages with their India/Australia language tags and every image. `llms.txt` describes the business for AI assistants. The file `<key>.txt` at the root is the IndexNow key: after every push to `main` the workflow tells Bing (and through it DuckDuckGo, Yahoo, Ecosia), Yandex, Seznam and Naver that the pages changed. `googleed8be655dbc04424.html` is the Google Search Console verification file. Do not delete either file.

**Analytics events** (GA4): `contact_click`, `generate_lead`, `social_click`, `testimonial_play`, `australia_click`, sent from `assets/js/main.js`. Mark `generate_lead` as a key event in GA4.
