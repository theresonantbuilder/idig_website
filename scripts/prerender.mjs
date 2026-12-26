// Runs after `vite build`: writes a real HTML page for the index and for every published post, plus sitemap.xml and robots.txt, into dist/.
// The page is the built app's own index.html with a title, description, canonical address, social tags, article data and the full text added, so a crawler
// (or anyone with JavaScript off) gets the content; the app then mounts over it exactly as before. Vercel serves a file in dist/ before any rewrite; with cleanUrls on, <slug>.html answers at /<slug>.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://theresonantbuilders.i-dig.io';
const NAME = 'The Resonant Builders';
const AUTHOR = 'J. Paul Duplantis';
const SHOW_DESC = 'A weekly essay series, with companion audio, exploring the Observer Resonance movement. By J. Paul Duplantis.';
const IMAGE = `${SITE}/podcast-cover.jpg`;
const ENGINE = 'https://www.i-dig.io/';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
const longDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// The same front-matter reading as src/lib/posts.ts, so the page and the app agree.
function frontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { data: {}, content: raw };
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if (v.startsWith('[') && v.endsWith(']')) data[key] = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else {
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      data[key] = v;
    }
  }
  return { data, content: m[2] };
}

const dir = path.join(ROOT, 'content', 'posts');
const posts = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
  const { data, content } = frontmatter(fs.readFileSync(path.join(dir, f), 'utf8'));
  return {
    slug: f.replace(/\.md$/, ''), title: data.title || 'Untitled', date: data.date || '', type: data.type || 'essay', summary: data.summary || '',
    tags: data.tags || [], draft: data.draft === 'true' || data.draft === true, hideRecap: data.hideRecap === 'true' || data.hideRecap === true, html: marked.parse(content),
  };
}).filter((p) => !p.draft && p.date).sort((a, b) => new Date(b.date) - new Date(a.date));

const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const STYLE = '<style>#prerender{max-width:46rem;margin:0 auto;padding:1.5rem;font:18px/1.7 ui-sans-serif,system-ui,sans-serif;color:#16202e}#prerender h1{line-height:1.2}#prerender a{color:#1d4ed8}</style>';

function page({ title, description, url, type, body, ld, published }) {
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="application/rss+xml" title="${NAME}: articles" href="${SITE}/feed.xml" />`,
    `<link rel="alternate" type="application/rss+xml" title="${NAME}: podcast" href="${SITE}/podcast.xml" />`,
    `<meta property="og:site_name" content="${NAME}" />`, `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`, `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`, `<meta property="og:image" content="${IMAGE}" />`,
    ...(published ? [`<meta property="article:published_time" content="${published}" />`, `<meta property="article:author" content="${AUTHOR}" />`] : []),
    `<meta name="twitter:card" content="summary" />`, `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`, `<meta name="twitter:image" content="${IMAGE}" />`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`, STYLE,
  ].join('\n    ');
  let out = shell.replace(/<title>[^<]*<\/title>\s*(<meta name="description"[^>]*>)?/, '');
  out = out.replace('</head>', `    ${head}\n  </head>`);
  return out.replace('<div id="root"></div>', `<div id="root"><div id="prerender">${body}</div></div>`);
}

const nav = `<p><a href="/">${NAME}</a> · <a href="${ENGINE}">iDIG, the discovery engine</a></p>`;
const author = { '@type': 'Person', name: AUTHOR };

// The index.
fs.writeFileSync(path.join(DIST, 'index.html'), page({
  title: `${NAME}: essays and conversations on Observer Resonance`, description: SHOW_DESC, url: `${SITE}/`, type: 'website',
  body: `${nav}<h1>${NAME}</h1><p>${esc(SHOW_DESC)}</p><ul>` +
    posts.map((p) => `<li><a href="/${p.slug}">${esc(p.title)}</a> <small>${longDate(p.date)}</small><br>${esc(p.summary)}</li>`).join('') + '</ul>',
  ld: { '@context': 'https://schema.org', '@type': 'Blog', name: NAME, url: `${SITE}/`, description: SHOW_DESC, author,
        blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/${p.slug}`, datePublished: p.date })) },
}));

// One page per post.
for (const p of posts) {
  const url = `${SITE}/${p.slug}`;
  const description = clip(p.summary || p.title, 200);
  fs.writeFileSync(path.join(DIST, `${p.slug}.html`), page({  // served at /<slug> by vercel.json's cleanUrls
    title: `${p.title} | ${NAME}`, description, url, type: 'article', published: p.date,
    body: `${nav}<article><h1>${esc(p.title)}</h1><p><small>${longDate(p.date)} · ${AUTHOR}</small></p>${p.summary && !p.hideRecap ? `<p><em>${esc(p.summary)}</em></p>` : ''}${p.html}</article>`,
    ld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description, datePublished: p.date, dateModified: p.date, author,
          mainEntityOfPage: url, url, image: IMAGE, keywords: p.tags.join(', '), isPartOf: { '@type': 'Blog', name: NAME, url: `${SITE}/` } },
  }));
}

// Sitemap and robots.
const urls = [{ loc: `${SITE}/`, lastmod: posts[0]?.date }, ...posts.map((p) => ({ loc: `${SITE}/${p.slug}`, lastmod: p.date }))];
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerendered ${posts.length} posts, the index, sitemap.xml and robots.txt`);
