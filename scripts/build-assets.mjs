// Builds the README graphics in ./assets, in the look of nathanbakare.com.
// Run: npm install && npm run build
// Text is drawn as Geist outlines because GitHub images can't load web fonts.
import fs from 'node:fs';
import opentype from 'opentype.js';
import * as icons from 'simple-icons';

const font = w => {
  const b = fs.readFileSync(`node_modules/@fontsource/geist-sans/files/geist-sans-latin-${w}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F = { 400: font(400), 500: font(500), 600: font(600) };

// colours from the site's style.css
const THEMES = {
  light: { bg: '#f8f9fc', text: '#141414', muted: '#6b6b6b', border: '#e4e6ee', tag: '#eef0f6', tagBorder: '#dde1ea',
    card: '#ffffff', bar: '#ffffff', glowA: '#bfe0fd', glowB: '#d0e8fd', glow: .6 },
  dark: { bg: '#0a0e11', text: '#e8e8e8', muted: '#8f9196', border: '#2a2c33', tag: '#1a1c22', tagBorder: '#2e3038',
    card: '#14191f', bar: '#1a222b', glowA: '#152f45', glowB: '#1c3245', glow: .8 },
};

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const width = (s, size, w = 400, ls = 0) => F[w].getAdvanceWidth(s, size) + ls * size * s.length;
const text = (s, x, y, size, fill, w = 400, ls = 0) =>
  `<path fill="${fill}" d="${F[w].getPath(s, x, y, size, { letterSpacing: ls }).toPathData(2)}"/>`;
const wrap = (s, size, max) => s.split(' ').reduce((L, word) => {
  const next = L.at(-1) ? `${L.at(-1)} ${word}` : word;
  if (width(next, size) <= max) L[L.length - 1] = next; else L.push(word);
  return L;
}, ['']);
const lines = (s, x, y, size, max, lh, fill) => wrap(s, size, max).map((l, i) => text(l, x, y + i * lh, size, fill)).join('');
const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title>${body}</svg>\n`;
const save = (name, make) => {
  for (const [k, t] of Object.entries(THEMES)) fs.writeFileSync(`assets/${name}-${k}.svg`, make(t, k));
};

const TECH = {
  python: ['siPython', '#3776AB', '#5a9fd4'], typescript: ['siTypescript', '#3178C6', '#4b93e0'], javascript: ['siJavascript', '#d9b800', '#F7DF1E'],
  html: ['siHtml5', '#E34F26'], css: ['siCss', '#663399', '#a47bd1'], react: ['siReact', '#0b93b5', '#61DAFB'], 'react native': ['siReact', '#0b93b5', '#61DAFB'],
  'next.js': ['siNextdotjs', '#141414', '#e8e8e8'], tailwind: ['siTailwindcss', '#06B6D4'], 'three.js': ['siThreedotjs', '#141414', '#e8e8e8'],
  vite: ['siVite', '#646CFF', '#8b91ff'], graphql: ['siGraphql', '#E10098', '#f04ab8'], firebase: ['siFirebase', '#DD2C00', '#ff6a3d'],
  prisma: ['siPrisma', '#2D3748', '#e8e8e8'], mysql: ['siMysql', '#4479A1', '#6ba6d3'], expo: ['siExpo', '#141414', '#e8e8e8'], ios: ['siApple', '#141414', '#e8e8e8'],
};
const pill = (name, x, y, t, k, h = 24, size = 11.5) => {
  const [id, light, dark = light] = TECH[name], ic = h * .54, w = Math.ceil(ic + width(name, size) + h * .95);
  return { w, body: `<rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}" rx="${h * .25}" fill="${t.tag}" stroke="${t.tagBorder}"/>` +
    `<path transform="translate(${x + h * .32} ${y + (h - ic) / 2}) scale(${ic / 24})" fill="${k === 'dark' ? dark : light}" d="${icons[id].path}"/>` +
    text(name, x + h * .32 + ic + h * .26, y + h / 2 + size * .34, size, t.muted) };
};
const card = (w, h, t) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="${t.card}" stroke="${t.border}"/>`;
const arrow = (x, y, c) => `<path d="M${x} ${y}l7-7m-5.5 0h5.500v5.500" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---------- header: nav, greeting, "ask" bar ----------
const PROMPTS = ['tell me about coursemate', 'where do you go to school?', 'how do i reach you?'];
save('header', t => {
  const W = 814, H = 330, X = 44, R = W - X, SLOT = 4, CYCLE = SLOT * PROMPTS.length;
  let nx = R, nav = '';
  for (const [i, s] of ['contact', 'daily log', 'show ratings', 'projects', 'home'].entries()) {
    const w = width(s, 14); nx -= w;
    nav += text(s, nx, 47, 14, i === 4 ? t.text : t.muted);
    if (i === 4) nav += `<rect x="${nx}" y="53" width="${w}" height="1.200" fill="${t.text}"/>`;
    nx -= 20;
  }
  const typed = PROMPTS.map((p, pi) => `<g class="p${pi ? '' : ' first'}" style="animation-delay:${pi * SLOT}s">` + F[400].getPaths(p, X + 22, 271, 15.5).map((g, ci) => {
    const d = g.toPathData(2);
    return d && `<path class="c${pi ? '' : ' first'}" style="animation-delay:${(pi * SLOT + ci * .05).toFixed(2)}s" d="${d}"/>`;
  }).join('') + '</g>').join('');
  const hi = "hi, i'm nathan", hiW = width(hi, 40, 600, -.03);
  return svg(W, H, "hi, i'm nathan. ece student at the university of houston.", `
<style>
.c,.p{opacity:0;animation:t ${CYCLE}s linear infinite}.p{animation-name:p}
@keyframes t{0%,50%{opacity:1}50.1%,100%{opacity:0}}
@keyframes p{0%,${(100 / PROMPTS.length - 3).toFixed(1)}%{opacity:1}${(100 / PROMPTS.length - 2.9).toFixed(1)}%,100%{opacity:0}}
.a{animation:d 14s ease-in-out infinite alternate}.b{animation:d 18s ease-in-out infinite alternate-reverse}
@keyframes d{from{transform:translate(-24px,8px)}to{transform:translate(28px,-10px)}}
@media (prefers-reduced-motion:reduce){.c,.p,.a,.b{animation:none}.first{opacity:1}}
</style>
<defs><clipPath id="r"><rect width="${W}" height="${H}" rx="20"/></clipPath>
<radialGradient id="ga"><stop stop-color="${t.glowA}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.glowA}" stop-opacity="0"/></radialGradient>
<radialGradient id="gb"><stop stop-color="${t.glowB}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.glowB}" stop-opacity="0"/></radialGradient></defs>
<g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${t.bg}"/>
<ellipse class="a" cx="110" cy="345" rx="400" ry="190" fill="url(#ga)"/><ellipse class="b" cx="770" cy="190" rx="330" ry="190" fill="url(#gb)"/></g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="${t.border}"/>
${text('nb.', X, 48, 18, t.text, 600, -.03)}${nav}<rect x="${X}" y="76" width="${R - X}" height="1" fill="${t.border}"/>
${text(hi, X, 145, 40, t.text, 600, -.03)}<text x="${X + hiW + 12}" y="143" font-size="34">👨🏾‍💻</text>
${text('ece student at the university of houston', X, 180, 17, t.text)}
${text('most recently a software developer co-op on ibm openrag', X, 206, 17, t.muted)}
<rect x="${X + .5}" y="238.500" width="${R - X - 1}" height="55" rx="27.5" fill="${t.bar}" stroke="${t.border}"/>
<g fill="${t.muted}">${typed}</g>
<rect x="${R - 78.500}" y="256.500" width="21" height="19" rx="5" fill="${t.tag}" stroke="${t.tagBorder}"/>${text('/', R - 70.500, 270.500, 12, t.muted, 500)}
<circle cx="${R - 28}" cy="266" r="18.500" fill="${t.card}" stroke="${t.border}"/>
<path d="M${R - 28} 272v-12m-5 5l5-5l5 5" fill="none" stroke="${t.text}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>`);
});

// ---------- experience cards ----------
const XP = [
  ['ibm', 'ibm', 'software developer co-op', 'aug – dec 2026', 'ibm · openrag', "built an automated testing tool for ibm's openrag that grades how accurately its ai search finds the right answers whenever the team makes changes."],
  ['jpmorgan', 'chase', 'software engineer intern', 'jun – aug 2026', 'jpmorgan chase · ai usage', "worked on tracking the usage of ai across all orgs/lob at one of the world's largest financial institutions."],
  ['colorstack', 'colorstack', 'events chair', 'present', 'colorstack uh', 'organizing tech events, workshops, and networking experiences for 300+ students in the uh cs community.'],
  ['nsbe', 'nsbe', 'career fair chair assistant', 'present', 'nsbe', 'supported planning and logistics for resume café, star interview prep, and mock interview day, impacting hundreds of engineering students.'],
];
for (const [name, logo, role, when, org, desc] of XP) save(name, t => {
  const W = 400, H = 142, x = 78, img = fs.readFileSync(`assets/logos/${logo}.png`).toString('base64');
  return svg(W, H, `${role}, ${org}, ${when}. ${desc}`, card(W, H, t) +
    `<defs><clipPath id="l"><rect x="18" y="18" width="46" height="46" rx="10"/></clipPath></defs><rect x="18" y="18" width="46" height="46" rx="10" fill="#fff"/>` +
    `<image x="18" y="18" width="46" height="46" clip-path="url(#l)" href="data:image/png;base64,${img}"/><rect x="17.500" y="17.500" width="47" height="47" rx="10.500" fill="none" stroke="${t.border}"/>` +
    text(role, x, 32, 14, t.text, 600) + text(when, W - 18 - width(when, 11.5), 31.5, 11.5, t.muted) +
    text(org, x, 54, 13, t.muted) + lines(desc, x, 80, 13, W - x - 18, 20, t.muted));
});

// ---------- project cards ----------
const PROJECTS = [
  ['coursemate', ['html', 'css', 'javascript', 'graphql'], "chrome extension that overlays professor ratings and grade distributions directly into uh's course registration system for 47,000+ students.", 'extension'],
  ['the move', ['react native', 'ios', 'typescript', 'expo'], 'an ios rsvp and event discovery app built for campus communities. browse events, rsvp, and manage your social calendar.', 'explore moves'],
  ['nathantype', ['react', 'typescript', 'css'], 'a typing speed test app with custom themes and stats tracking.', 'play here'],
];
for (const [name, tags, desc, cta] of PROJECTS) save(name.replace(' ', '-'), (t, k) => {
  const W = 264, H = 254; let x = 18, y = 48, b = '';
  for (const tag of tags) {
    let p = pill(tag, x, y, t, k);
    if (x + p.w > W - 16) { x = 18; y += 29; p = pill(tag, x, y, t, k); }
    b += p.body; x += p.w + 5;
  }
  return svg(W, H, `${name}: ${desc}`, card(W, H, t) + text(name, 18, 33, 15.5, t.text, 600, -.01) + b +
    lines(desc, 18, 126, 13, W - 36, 19.5, t.muted) + text(cta, 18, H - 18, 13, t.text) + arrow(18 + width(cta, 13) + 6, H - 18.500, t.text));
});

// ---------- toolbox pills ----------
for (const n of ['python', 'typescript', 'javascript', 'html', 'css', 'react', 'react native', 'next.js', 'tailwind', 'three.js', 'vite', 'graphql', 'firebase', 'prisma', 'mysql'])
  save(`tag-${n.replace(/[ .]/g, '-')}`, (t, k) => { const p = pill(n, 0, 0, t, k, 30, 13.5); return svg(p.w, 30, n, p.body); });
