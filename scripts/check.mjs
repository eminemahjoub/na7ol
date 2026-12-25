// Bee Clean — vérification statique du site (aucune dépendance)
// node scripts/check.mjs

import { readFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = await readFile(resolve(root, 'index.html'), 'utf8');

const errors = [];
const warnings = [];

const exists = (path) =>
  access(resolve(root, path)).then(
    () => true,
    () => false
  );

/* 1 · Unicité des id */
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const seen = new Set();
for (const id of ids) {
  if (seen.has(id)) errors.push(`id dupliqué : #${id}`);
  seen.add(id);
}

/* 2 · Ancres internes résolues */
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
for (const anchor of anchors) {
  if (anchor === 'top') continue; /* body id */
  if (!ids.includes(anchor)) errors.push(`ancre orpheline : #${anchor}`);
}

/* 3 · Ressources locales existantes */
const refs = [
  ...html.matchAll(/(?:src|href)="((?!https?:|mailto:|tel:|#|data:)[^"]+)"/g)
].map((m) => m[1]);
const srcsetRefs = [...html.matchAll(/\bsrcset="([^"]+)"/g)]
  .flatMap((m) => m[1].split(','))
  .map((candidate) => candidate.trim().split(/\s+/)[0])
  .filter((ref) => ref && !/^(?:https?:|data:)/.test(ref));
refs.push(...srcsetRefs);
for (const ref of new Set(refs)) {
  if (!(await exists(ref))) errors.push(`ressource manquante : ${ref}`);
}

/* 4 · Images : alt présent */
const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
for (const tag of imgs) {
  if (!/\salt="/.test(tag)) errors.push(`img sans alt : ${tag.slice(0, 80)}…`);
  const src = /\bsrc="([^"]+)"/.exec(tag)?.[1];
  if (src && !(await exists(src))) errors.push(`image manquante : ${src}`);
}

/* 5 · JSON-LD valide */
const jsonlds = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
for (const [, raw] of jsonlds) {
  try {
    JSON.parse(raw);
  } catch (error) {
    errors.push(`JSON-LD invalide : ${error.message}`);
  }
}

/* 6 · Langue & title */
if (!/<html[^>]+lang="fr/.test(html)) errors.push('attribut lang absent ou incorrect');
if (!/<title>[^<]+<\/title>/.test(html)) errors.push('balise title absente');

/* 7 · CSS & JS référencés */
for (const href of [...html.matchAll(/href="(css\/[^"]+)"/g)].map((m) => m[1])) {
  if (!(await exists(href))) errors.push('feuille de style manquante : ' + href);
}
for (const src of [...html.matchAll(/src="(js\/[^"]+)"/g)].map((m) => m[1])) {
  if (!(await exists(src))) errors.push('module manquant : ' + src);
}

/* 8 · Imbrication HTML (balises non fermées, fermetures parasites) */
const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'text', 'g',
  'use', 'stop', 'line', 'polyline', 'polygon', 'ellipse'
]);
{
  const stack = [];
  const tagRe = /<(\/)?([a-zA-Z][\w-]*)[^>]*?(\/)?>/g;
  let match;
  while ((match = tagRe.exec(html))) {
    const [, closing, tag, selfClose] = match;
    if (VOID_TAGS.has(tag.toLowerCase()) || selfClose) continue;
    if (!closing) {
      stack.push(tag);
    } else if (stack.length && stack[stack.length - 1] === tag) {
      stack.pop();
    } else {
      errors.push(`imbrication HTML : </${tag}> alors que <${stack.at(-1) ?? 'vide'}> est ouvert`);
      break;
    }
  }
  for (const open of stack) errors.push(`balise non fermée : <${open}>`);
}

/* 9 · Équilibre des accolades CSS */
const cssFiles = [...html.matchAll(/href="(css\/[^"]+)"/g)].map((m) => m[1]);
for (const file of cssFiles) {
  if (!(await exists(file))) continue;
  const css = (await readFile(resolve(root, file), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const balance = [...css].reduce((n, ch) => n + (ch === '{' ? 1 : ch === '}' ? -1 : 0), 0);
  if (balance !== 0) errors.push(`accolades déséquilibrées : ${file} (${balance})`);
}

/* 10 · Avertissements mineurs */
if (imgs.length < 8) warnings.push(`peu d'images (${imgs.length})`);
if (!/og:image/.test(html)) warnings.push('balise og:image absente');

/* — Rapport — */
for (const warning of warnings) console.log('⚠ ', warning);
if (errors.length) {
  for (const error of errors) console.error('✖ ', error);
  console.error(`\n${errors.length} erreur(s).`);
  process.exit(1);
}
console.log(`✓ index.html sain — ${ids.length} ids, ${anchors.length} ancres, ${refs.length} ressources, ${imgs.length} images.`);
