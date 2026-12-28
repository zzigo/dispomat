// Reads the notes and writes manifest.json: one for the whole vault, one for each folder that has techniques.
// node build.mjs writes; node build.mjs --check only reports.
import {readdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)), problems = [], LANGS = ['en', 'es', 'nb', 'de'];
const SIGNS = ['native', 'word', 'glyph', 'dress', 'staff', 'regime'], AUDIO = /\.(ogg|mp3|wav|m4a|flac|mp4|webm)$/i;
const scalar = v => { const s = v.trim().replace(/^(["'])(.*)\1$/, '$2'); return s === '' ? undefined : s === 'true' ? true : s === 'false' ? false : s; };

/** The part of YAML the notes use: key: value, key: [a, b], and lists of "- item". */
function frontmatter(text, where) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/), data = {};
  if (!m) return {data, body: text};
  let list;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const item = line.match(/^\s+-\s+(.*)$/), pair = line.match(/^([\w-]+):\s*(.*)$/);
    if (item && list) (data[list] ??= []).push(scalar(item[1]));
    else if (pair) { const a = pair[2].match(/^\[(?!\[)(.*)\]$/); data[pair[1]] = a ? a[1].split(',').map(scalar).filter(x => x !== undefined) : scalar(pair[2]); list = pair[2] ? undefined : pair[1]; }
    else problems.push(`${where}: cannot read "${line}"`);
  }
  return {data, body: text.slice(m[0].length)};
}
const sections = body => Object.fromEntries(body.split(/^## /m).slice(1).map(s => [s.split('\n', 1)[0].trim(), s.slice(s.indexOf('\n') + 1).trim()]));
const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)));

/** The states in the order the note gives them, so ○ ◑ ● reads from open to closed. */
const inOrder = (files, states = []) => [...files].sort((a, b) => states.findIndex(s => a.includes(`-${s}.`)) - states.findIndex(s => b.includes(`-${s}.`)));

/** The rows of the first table of a note, by the names of its columns; an empty cell is left out. */
function rowsOf(body, where) {
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()), lines = body.split(/\r?\n/).filter(l => l.trim().startsWith('|')), names = cells(lines[0] ?? '').map(n => n.toLowerCase());
  const rows = lines.slice(2).map(cells);
  if (!rows.length) problems.push(`${where}: a table note needs a table`);
  rows.forEach((r, i) => { if (r.length !== names.length) problems.push(`${where}: row ${i + 1} has ${r.length} cells, not ${names.length}`); });
  return rows.map(r => Object.fromEntries(names.map((n, i) => [n, r[i]]).filter(([, v]) => v)));
}

const folders = {}, techniques = [], phrases = [], tables = [];
for (const folder of readdirSync(root).filter(f => /^\d\d-/.test(f)).sort()) {
  const files = readdirSync(join(root, folder)).sort(), taken = new Map();
  for (const file of files.filter(f => f.endsWith('.md') && !/\.(notes|sources)\.md$/.test(f))) {
    const where = `${folder}/${file}`, {data: d, body} = frontmatter(readFileSync(join(root, where), 'utf8'), where);
    if (d.type === 'family' || d.type === 'instrument') {
      const entry = clean({code: d.code, key: d.key, instrument: d.instrument, abrev: d.abrev, family: d.family, sco: d.sco, inherits: d.inherits, names: clean({es: d.es, nb: d.nb, de: d.de})});
      if (file === `${folder}.md`) folders[folder] = {...entry, ...(folders[folder] ?? {})};
      else ((folders[folder] ??= {}).variants ??= []).push(entry);
      continue;
    }
    if (d.type === 'phrase') {
      const s = sections(body), text = clean(Object.fromEntries(LANGS.map(l => [l, s[l] || undefined])));
      if (file !== `${d.key}.md` || !text.en) problems.push(`${where}: a phrase is named by its key and needs an ## en section`);
      if (d.only && d.only !== 'score') problems.push(`${where}: only is score or nothing`);
      phrases.push(clean({key: d.key, order: Number(d.order ?? 99), only: d.only, rule: d.rule, text, draft: d.draft}));
      continue;
    }
    if (d.type === 'table') {
      if (file !== `${d.key}.md`) problems.push(`${where}: a table is named by its key`);
      // publish: false stays in the local vault and out of the manifest, which is public.
      if (String(d.publish) !== 'false') tables.push(clean({id: `${folder}/${d.key}`, key: d.key, name: d.name, source: d.source, rows: rowsOf(body, where)}));
      continue;
    }
    if (d.type !== 'technique') { problems.push(`${where}: type is technique, phrase, table, instrument or family`); continue; }
    if (!d.key || !/^\w[\w-]*$/.test(d.key)) problems.push(`${where}: key is one word, e.g. msp`);
    if (!SIGNS.includes(d.sign)) problems.push(`${where}: sign is one of ${SIGNS.join(' ')}`);
    for (const k of [d.key, ...(d.alias ?? [])]) { if (taken.has(k)) problems.push(`${where}: "${k}" is already ${taken.get(k)}`); taken.set(k, file); }
    const s = sections(body), text = clean(Object.fromEntries(LANGS.map(l => [l, s[l] || undefined])));
    if (!text.en) problems.push(`${where}: needs an ## en section`);
    // Files that share the note's name belong to it: bisel.md, bisel-half.svg, bisel.mp3.
    const own = files.filter(f => f !== file && new RegExp(`^${d.key}(-[\\w]+)?\\.\\w+$`).test(f));
    const symbols = own.filter(f => /\.svg$/i.test(f)), media = own.filter(f => AUDIO.test(f));
    for (const st of d.states ?? []) if (!symbols.some(f => f.startsWith(`${d.key}-${st}.`))) problems.push(`${where}: no symbol for the state "${st}"`);
    if (d.sign === 'glyph' && !symbols.length) problems.push(`${where}: a glyph needs ${d.key}.svg`);
    for (const f of symbols.filter(f => /\.svg$/i.test(f))) if (/<script|\son\w+=|<foreignObject|javascript:|(?:href|src)=["'](?!#)/i.test(readFileSync(join(root, folder, f), 'utf8'))) problems.push(`${folder}/${f}: an SVG holds shapes only, no scripts or outside links`);
    techniques.push(clean({id: `${folder}/${d.key}`, key: d.key, alias: d.alias, name: d.name, term: d.term, order: d.order ? Number(d.order) : undefined, axis: d.axis, sign: d.sign, print: d.print, states: d.states, sco: d.sco, common: d.common, symbols: symbols.length ? inOrder(symbols, d.states).map(f => ({file: f, svg: readFileSync(join(root, folder, f), 'utf8').trim()})) : undefined, media, link: d.link, text, draft: d.draft, example: s.example?.match(/```sco\n([\s\S]*?)```/)?.[1].trim(), source: d.source, license: d.license}));
  }
  if (!folders[folder]?.key) problems.push(`${folder}: needs ${folder}.md`);
}
for (const [f, v] of Object.entries(folders)) if (v.inherits && !folders[v.inherits]) problems.push(`${f}: inherits from ${v.inherits}, which does not exist`);

phrases.sort((a, b) => a.order - b.order);
const out = {'manifest.json': {version: 'dispomat/0', folders, techniques, phrases, ...(tables.length ? {tables} : {})}};
if (phrases.length) out['00-globals/manifest.json'] = {version: 'dispomat/0', folders: {'00-globals': folders['00-globals']}, techniques: [], phrases};
for (const f of new Set(techniques.map(t => t.id.split('/')[0]))) out[`${f}/manifest.json`] = {version: 'dispomat/0', folders: {[f]: folders[f]}, techniques: techniques.filter(t => t.id.startsWith(f + '/')), ...(tables.some(t => t.id.startsWith(f + '/')) ? {tables: tables.filter(t => t.id.startsWith(f + '/'))} : {})};
const check = process.argv.includes('--check');
for (const [p, v] of Object.entries(out)) {
  const text = JSON.stringify(v, null, 1) + '\n', at = join(root, p);
  if (check) { if (!existsSync(at) || readFileSync(at, 'utf8') !== text) problems.push(`${p}: out of date, run npm run build`); }
  else if (!problems.length) writeFileSync(at, text);
}
for (const p of problems) console.error(p);
console.log(`${Object.keys(folders).length} folders, ${techniques.length} techniques, ${phrases.length} phrases, ${tables.length} tables, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
