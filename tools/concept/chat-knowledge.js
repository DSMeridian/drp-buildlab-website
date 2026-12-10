#!/usr/bin/env node
/* Chat assistant knowledge: the text of the site's English pages, for the
 * system prompt of /api/chat (netlify/edge-functions/chat.js).
 *
 *   node tools/concept/chat-knowledge.js
 *
 * Run it after tools/concept/build.js + localize.js, whenever page copy
 * changes, and commit data/chat-knowledge.json with the rebuild. It reads the
 * built gb pages (English) because those carry the final, approved copy; the
 * assistant answers in the visitor's own language from this English source.
 *
 * Paths are stored without the market prefix (/prijzen/, not /gb/prijzen/):
 * the edge function tells the model the visitor's market, so links point to
 * the visitor's own language.
 *
 * Left out on purpose: legal pages (privacy, terms, offers terms). The
 * assistant sends those questions to the page itself, not a paraphrase.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(ROOT, 'concept', 'gb');
const OUT = path.join(ROOT, 'data', 'chat-knowledge.json');

const SKIP = new Set(['privacy', 'algemene-voorwaarden', 'offers-terms']);
const SKIP_BLOG = new Set(['/blog/offers/', '/blog/subscribe/']);

function decode(s) {
  return s
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function pageText(html) {
  const main = (html.match(/<main[\s\S]*?<\/main>/) || [html])[0];
  return decode(main
    .replace(/<(script|style|svg|form|noscript|template)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<\/(p|h[1-6]|li|div|section|tr|dt|dd|blockquote)>/g, '. ')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/(\.\s*){2,}/g, '. ')
    .replace(/([!?:])\s*\./g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function title(html) {
  const t = (html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1];
  return decode(t).replace(/\s*[|·–-]\s*DRP BuildLab\s*$/i, '').trim();
}

function walk(dir, rel, out) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (!fs.statSync(full).isDirectory()) continue;
    if (!rel && SKIP.has(name)) continue;
    walk(full, rel + '/' + name, out);
  }
  const index = path.join(dir, 'index.html');
  if (fs.existsSync(index)) out.push({ path: (rel || '') + '/', file: index });
  return out;
}

const pages = walk(SRC, '', []).sort((a, b) => a.path.localeCompare(b.path));
const result = { generated: new Date().toISOString().slice(0, 10), pages: [], blog: [] };

for (const p of pages) {
  const html = fs.readFileSync(p.file, 'utf8');
  if (SKIP_BLOG.has(p.path)) continue;
  if (p.path.startsWith('/blog/') && p.path !== '/blog/') {
    /* Articles: title and opening only. The model links to them; it does not
       need every word, and the system prompt stays small and cacheable. */
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1];
    result.blog.push({ path: p.path, title: title(html), summary: decode(desc) });
    continue;
  }
  result.pages.push({ path: p.path, title: title(html), text: pageText(html) });
}

fs.writeFileSync(OUT, JSON.stringify(result, null, 1) + '\n');
const chars = result.pages.reduce((n, p) => n + p.text.length, 0) +
  result.blog.reduce((n, b) => n + b.title.length + b.summary.length, 0);
console.log(`chat knowledge: ${result.pages.length} pages, ${result.blog.length} articles, ~${Math.round(chars / 4)} tokens -> ${path.relative(ROOT, OUT)}`);
