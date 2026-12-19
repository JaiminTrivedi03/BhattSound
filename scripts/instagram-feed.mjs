// Bhatt Sound: keeps the "latest posts" grid on the home page up to date.
//
// Runs in GitHub Actions (.github/workflows/site.yml) every 6 hours, or by hand from the Actions tab.
// It reads the newest posts of the connected Instagram account through the official Instagram API,
// saves a small square image of each one to instagram/<id>.jpg and writes instagram/feed.json,
// which assets/js/main.js reads. The site itself stays fully static and the token is never published.
//
// Repository secrets (GitHub > Settings > Secrets and variables > Actions):
//   IG_ACCESS_TOKEN  long-lived Instagram User access token for @bhattsound
//                    (Instagram API with Instagram Login, generated in the Meta app dashboard)
//   IG_TOKEN_KEY     any long random password. The script renews the token about once a week and keeps the
//                    renewed token encrypted with this password in .github/instagram-token.enc, so it never
//                    runs out after 60 days. Without it the token is not renewed and must be replaced by hand.
//
// To start again with a new token, just paste it into IG_ACCESS_TOKEN: the script notices and uses it.
//
// Optional: IG_POST_COUNT (default 12), IG_API_BASE (for testing).

import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'instagram');
const FEED = path.join(OUT_DIR, 'feed.json');
const STORE = path.join(ROOT, '.github', 'instagram-token.enc');
const API = (process.env.IG_API_BASE || 'https://graph.instagram.com').replace(/\/$/, '');
const COUNT = Math.min(Math.max(parseInt(process.env.IG_POST_COUNT || '12', 10) || 12, 1), 24);
const REFRESH_EVERY = 7 * 24 * 3600 * 1000; // renew the token once a week
const SIZE = 480; // px, square tiles

const seed = (process.env.IG_ACCESS_TOKEN || '').trim();
const key = (process.env.IG_TOKEN_KEY || '').trim();

const log = (...a) => console.log('[instagram]', ...a);
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);

function seal(obj) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const k = crypto.scryptSync(key, salt, 32);
  const c = crypto.createCipheriv('aes-256-gcm', k, iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return JSON.stringify({ v: 1, salt: salt.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') }) + '\n';
}
function unseal(txt) {
  const o = JSON.parse(txt);
  const k = crypto.scryptSync(key, Buffer.from(o.salt, 'base64'), 32);
  const d = crypto.createDecipheriv('aes-256-gcm', k, Buffer.from(o.iv, 'base64'));
  d.setAuthTag(Buffer.from(o.tag, 'base64'));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(o.data, 'base64')), d.final()]).toString('utf8'));
}

async function api(p, params, token) {
  const u = new URL(API + p);
  for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
  u.searchParams.set('access_token', token);
  const r = await fetch(u, { headers: { 'user-agent': 'bhattsound-feed' } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok || body.error) {
    const e = new Error((body.error && body.error.message) || `HTTP ${r.status}`);
    e.code = body.error && body.error.code; e.status = r.status;
    throw e;
  }
  return body;
}

async function loadState() {
  let st = null;
  if (key && existsSync(STORE)) {
    try { st = unseal(await readFile(STORE, 'utf8')); }
    catch { log('could not decrypt the stored token (was IG_TOKEN_KEY changed?), starting from IG_ACCESS_TOKEN'); }
  }
  if (seed && (!st || st.seed !== sha(seed))) st = { token: seed, seed: sha(seed), refreshedAt: 0, fresh: true };
  return st;
}

async function getMedia(token) {
  const base = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp';
  try {
    return await api('/me/media', { fields: base + ',children{media_type,media_url,thumbnail_url}', limit: String(COUNT) }, token);
  } catch (e) {
    if (e.code === 100) return api('/me/media', { fields: base, limit: String(COUNT) }, token); // field not available
    throw e;
  }
}

const isMp4 = (u) => /\.mp4(\?|$)/i.test(u || '');
function coverUrl(p) {
  if (p.media_type === 'VIDEO') return p.thumbnail_url || '';
  if (p.media_url && !isMp4(p.media_url)) return p.media_url;
  const kids = (p.children && p.children.data) || [];
  for (const k of kids) {
    const u = k.media_type === 'VIDEO' ? k.thumbnail_url : k.media_url;
    if (u && !isMp4(u)) return u;
  }
  return p.thumbnail_url || '';
}

let sharp = null;
try { sharp = (await import('sharp')).default; } catch { log('sharp not installed: saving images at original size'); }

async function saveImage(url, file) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`image HTTP ${r.status}`);
  let buf = Buffer.from(await r.arrayBuffer());
  if (sharp) buf = await sharp(buf).rotate().resize(SIZE, SIZE, { fit: 'cover', position: 'attention' }).jpeg({ quality: 80, progressive: true, mozjpeg: true }).toBuffer();
  await writeFile(file, buf);
}

async function main() {
  if (!seed && !existsSync(STORE)) { log('IG_ACCESS_TOKEN is not set yet: nothing to do. The site shows the profile card until it is.'); return; }
  if (!key) log('IG_TOKEN_KEY is not set: the token will not be renewed and stops working 60 days after it was made.');

  let st = await loadState();
  if (!st) { log('no token available'); process.exitCode = 1; return; }
  let dirty = !!st.fresh; delete st.fresh;

  // renew the long-lived token about once a week (Instagram only allows it once the token is 24 hours old)
  if (key && Date.now() - (st.refreshedAt || 0) > REFRESH_EVERY) {
    try {
      const r = await api('/refresh_access_token', { grant_type: 'ig_refresh_token' }, st.token);
      if (r.access_token) { st.token = r.access_token; st.refreshedAt = Date.now(); dirty = true; log('token renewed, valid for another', Math.round((r.expires_in || 0) / 86400), 'days'); }
    } catch (e) { log('token not renewed this time:', e.message); }
  }

  let me, media;
  try {
    me = await api('/me', { fields: 'username' }, st.token);
    media = await getMedia(st.token);
  } catch (e) {
    if (seed && st.token !== seed) {
      log('stored token failed (' + e.message + '), trying IG_ACCESS_TOKEN');
      st = { token: seed, seed: sha(seed), refreshedAt: 0 }; dirty = true;
      me = await api('/me', { fields: 'username' }, st.token);
      media = await getMedia(st.token);
    } else {
      throw new Error(e.message + ' (if the token has expired, generate a new one in the Meta app dashboard and paste it into the IG_ACCESS_TOKEN secret)');
    }
  }

  await mkdir(OUT_DIR, { recursive: true });
  const posts = [];
  for (const p of (media.data || []).slice(0, COUNT)) {
    const src = coverUrl(p);
    if (!src || !p.permalink) continue;
    const name = String(p.id).replace(/[^\w-]/g, '') + '.jpg';
    const file = path.join(OUT_DIR, name);
    if (!existsSync(file)) {
      try { await saveImage(src, file); } catch (e) { log('skipped post', p.id, e.message); continue; }
    }
    posts.push({
      id: String(p.id),
      permalink: p.permalink,
      mediaType: p.media_type,
      isReel: p.media_product_type === 'REELS',
      caption: (p.caption || '').slice(0, 600),
      timestamp: p.timestamp,
      image: 'instagram/' + name,
    });
  }

  // tidy away images of posts that are no longer among the latest
  const keep = new Set(posts.map((p) => path.basename(p.image)));
  for (const f of await readdir(OUT_DIR)) if (f.endsWith('.jpg') && !keep.has(f)) await unlink(path.join(OUT_DIR, f));

  // write feed.json only when something changed, so a quiet week makes no commits
  let old = null;
  try { old = JSON.parse(await readFile(FEED, 'utf8')); } catch {}
  const same = old && JSON.stringify(old.posts) === JSON.stringify(posts) && old.username === me.username;
  if (!same) {
    const feed = { username: me.username, profile: `https://www.instagram.com/${me.username}/`, updated: new Date().toISOString(), posts };
    await writeFile(FEED, JSON.stringify(feed, null, 2) + '\n');
    log('feed updated with', posts.length, 'posts');
  } else log('no new posts');

  if (dirty && key) { await writeFile(STORE, seal(st)); log('stored token updated'); }
}

main().catch((e) => { console.error('[instagram] failed:', e.message); process.exitCode = 1; });
