// Reads the notes and writes manifest.json: one for the whole vault, one for each folder that has techniques.
// node build.mjs writes; node build.mjs --check only reports.
import {readdirSync, readFileSync, writeFileSync, existsSync, unlinkSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {VRM_BONE_SET, VIEWS, quatNorm, mergePose} from './tools/pose.mjs';

const MAX_GLB_BYTES = 1_000_000;
const isVec = (v, n) => Array.isArray(v) && v.length === n && v.every(x => typeof x === 'number' && Number.isFinite(x));
const isUnitQuat = q => isVec(q, 4) && Math.abs(quatNorm(q) - 1) <= 1e-3;

function readPose(folder, file, where) {
  const full = join(root, folder, file);
  if (!existsSync(full)) { problems.push(`${where}: pose file ${folder}/${file} does not exist`); return undefined; }
  let p;
  try { p = JSON.parse(readFileSync(full, 'utf8')); }
  catch (e) { problems.push(`${where}: cannot parse ${folder}/${file}: ${e.message}`); return undefined; }
  if (!p || typeof p !== 'object') { problems.push(`${where}: ${file} must be a JSON object`); return undefined; }
  if (typeof p.version !== 'string' || !p.version) problems.push(`${where}: ${file} needs a version`);
  if (p.root !== undefined && !isVec(p.root, 3)) problems.push(`${where}: ${file} root must be [x,y,z] numbers in metres`);
  if (p.joints !== undefined) {
    if (!p.joints || typeof p.joints !== 'object' || Array.isArray(p.joints)) problems.push(`${where}: ${file} joints must be an object`);
    else for (const [bone, q] of Object.entries(p.joints)) {
      if (!VRM_BONE_SET.has(bone)) problems.push(`${where}: ${file} unknown VRM bone "${bone}"`);
      else if (!isUnitQuat(q)) problems.push(`${where}: ${file} bone "${bone}" must be a unit quaternion [x,y,z,w]`);
    }
  }
  if (p.view !== undefined) {
    if (!p.view || typeof p.view !== 'object') problems.push(`${where}: ${file} view must be an object`);
    else {
      if (p.view.preset !== undefined && !VIEWS.includes(p.view.preset)) problems.push(`${where}: ${file} view.preset is one of ${VIEWS.join(' ')}`);
      if (p.view.azimuth !== undefined && (typeof p.view.azimuth !== 'number' || !Number.isFinite(p.view.azimuth))) problems.push(`${where}: ${file} view.azimuth must be a number`);
      if (p.view.elevation !== undefined && (typeof p.view.elevation !== 'number' || !Number.isFinite(p.view.elevation))) problems.push(`${where}: ${file} view.elevation must be a number`);
    }
  }
  if (p.props !== undefined) {
    if (!Array.isArray(p.props)) problems.push(`${where}: ${file} props must be an array`);
    else for (const [i, item] of p.props.entries()) {
      if (!item || typeof item.prop !== 'string') problems.push(`${where}: ${file} props[${i}] needs a prop id`);
      if (typeof item.bone !== 'string' || !VRM_BONE_SET.has(item.bone)) problems.push(`${where}: ${file} props[${i}] unknown VRM bone "${item?.bone}"`);
      if (item.position !== undefined && !isVec(item.position, 3)) problems.push(`${where}: ${file} props[${i}] position must be [x,y,z]`);
      if (item.rotation !== undefined && !isUnitQuat(item.rotation)) problems.push(`${where}: ${file} props[${i}] rotation must be a unit quaternion [x,y,z,w]`);
    }
  }
  return p;
}

const root = dirname(fileURLToPath(import.meta.url)), problems = [], LANGS = ['en', 'es', 'nb', 'de'], HOME = 'https://glip.zztt.org';
const LEGEND = ['full', 'name', 'hide'];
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

/** Practical lists in the languages written: needs, do (English), needs-es, do-es, do-nb, do-de. */
const listsOf = (d, key, where) => {
  const out = clean(Object.fromEntries(LANGS.map(l => [l, d[l === 'en' ? key : `${key}-${l}`]])));
  for (const [l, v] of Object.entries(out)) if (!Array.isArray(v)) problems.push(`${where}: ${key}${l === 'en' ? '' : `-${l}`} is a list`);
  if (Object.keys(out).length && !out.en) problems.push(`${where}: ${key} needs its English list`);
  return Object.keys(out).length ? out : undefined;
};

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

/** A note as it is written, before its parent is read: kept apart, so an instance can be told from what it takes. */
const written = new Map();
const folders = {}, techniques = [], phrases = [], tables = [], datasets = [];
for (const folder of readdirSync(root).filter(f => /^\d\d-/.test(f)).sort()) {
  const files = readdirSync(join(root, folder)).sort(), taken = new Map();
  for (const file of files.filter(f => f.endsWith('.md') && !/\.(notes|sources)\.md$/.test(f))) {
    const where = `${folder}/${file}`, {data: d, body} = frontmatter(readFileSync(join(root, where), 'utf8'), where);
    if (d.type === 'family' || d.type === 'instrument') {
      const entry = clean({code: d.code, key: d.key, instrument: d.instrument, abrev: d.abrev, family: d.family, sco: d.sco, path: d.path, inherits: d.inherits, names: clean({es: d.es, nb: d.nb, de: d.de})});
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
    // Many items kept elsewhere (411 multiphonics): the note says what they are and where they are read.
    if (d.type === 'dataset') {
      if (file !== `${d.key}.md` || !/^https:\/\//.test(d.data ?? '') || !d.license || !d.source) problems.push(`${where}: a dataset is named by its key and has data (https), source and license`);
      datasets.push(clean({id: `${folder}/${d.key}`, key: d.key, name: d.name, technique: d.technique, data: d.data, media: d.media, drawn: d.drawn, count: Number(d.count) || undefined, unit: d.unit, source: d.source, license: d.license}));
      continue;
    }
    if (d.type !== 'technique') { problems.push(`${where}: type is technique, phrase, table, dataset, instrument or family`); continue; }
    if (!d.key || !/^\w[\w-]*$/.test(d.key)) problems.push(`${where}: key is one word, e.g. msp`);
    if (file !== `${d.key}.md`) problems.push(`${where}: a technique is named by its key`);
    for (const k of [d.key, ...(d.alias ?? [])]) { if (taken.has(k)) problems.push(`${where}: "${k}" is already ${taken.get(k)}`); taken.set(k, file); }
    const s = sections(body), text = clean(Object.fromEntries(LANGS.map(l => [l, s[l] || undefined])));
    // Files that share the note's name belong to it: bisel.md, bisel-half.svg, bisel.mp3. A longer key takes its own first: air.md, air-pressure.svg.
    const longer = files.filter(f => f.endsWith('.md') && f.startsWith(`${d.key}-`)).map(f => f.slice(0, -3));
    const own = files.filter(f => f !== file && new RegExp(`^${d.key}(-[\\w-]+)?\\.\\w+$`).test(f) && !longer.some(k => f === `${k}${f.slice(f.lastIndexOf('.'))}` || f.startsWith(`${k}-`)));
    const symbols = own.filter(f => /\.svg$/i.test(f)), media = own.filter(f => AUDIO.test(f));
    for (const f of symbols) if (/<script|\son\w+=|<foreignObject|javascript:|(?:href|src)=["'](?!#)/i.test(readFileSync(join(root, folder, f), 'utf8'))) problems.push(`${folder}/${f}: an SVG holds shapes only, no scripts or outside links`);
    if (d.view && !VIEWS.includes(d.view)) problems.push(`${where}: view is one of ${VIEWS.join(' ')}`);
    if (d.mirror && !d.of) problems.push(`${where}: mirror: true requires of:`);
    const pose = d.pose ? readPose(folder, d.pose, where) : undefined;
    let model;
    if (d.model) {
      const mPath = join(root, folder, d.model);
      if (!/\.glb$/i.test(d.model)) problems.push(`${where}: model must be a .glb file`);
      else if (!existsSync(mPath)) problems.push(`${where}: model file ${folder}/${d.model} does not exist`);
      else if (statSync(mPath).size > MAX_GLB_BYTES) problems.push(`${where}: model ${folder}/${d.model} exceeds 1 MB (${statSync(mPath).size} bytes)`);
      else model = `${folder}/${d.model}`;
      if (!d.source) problems.push(`${where}: a model needs a source`);
    }
    written.set(`${folder}/${d.key}`, {where, folder, d, text, example: s.example?.match(/^```\w*\n([\s\S]*?)\n```/)?.[1] ?? s.example, symbols: symbols.map(f => ({file: f, svg: readFileSync(join(root, folder, f), 'utf8').trim()})), media: media.map(f => `${folder}/${f}`), pose, model});
  }
  if (!folders[folder]?.key) problems.push(`${folder}: needs ${folder}.md`);
}
const paths = new Map();
for (const [f, v] of Object.entries(folders)) if (v.path) {
  if (!/^[a-z][a-z-]*(\/[a-z][a-z-]*)*$/.test(v.path)) problems.push(`${f}: path is words with /, e.g. perc/timpani`);
  if (paths.has(v.path)) problems.push(`${f}: path ${v.path} is already ${paths.get(v.path)}`);
  paths.set(v.path, f);
}
for (const [f, v] of Object.entries(folders)) if (v.inherits && !folders[v.inherits]) problems.push(`${f}: inherits from ${v.inherits}, which does not exist`);

/**
 * of: folder/key makes a note an instance: it takes what it does not write. The picture is one thing (SVG files, print, glyph or example):
 * one of its own replaces the whole picture of the parent; states: chooses among the parent's drawings, and a drawing of its own wins state by state.
 * Never taken: key, alias, sco, legend, link, and what is its parent's own business.
 */
const resolved = new Map();
function resolve(id, from = []) {
  if (resolved.has(id)) return resolved.get(id);
  const n = written.get(id);
  if (!n) return undefined;
  const {d, where} = n;
  if (from.includes(id)) { problems.push(`${where}: of runs in a circle (${[...from, id].join(' > ')})`); return undefined; }
  const up = d.of ? resolve(d.of, [...from, id]) : undefined;
  if (d.of && !up) { if (!written.has(d.of)) problems.push(`${where}: of names ${d.of}, which does not exist`); }
  const taken = LANGS.filter(l => !n.text[l] && up?.text[l]), text = clean(Object.fromEntries(LANGS.map(l => [l, n.text[l] ?? up?.text[l]])));
  const states = d.states ?? (n.symbols.length || d.print || d.glyph || n.example ? undefined : up?.states);
  const ofState = (list, st) => list?.find(x => x.file.replace(/\.svg$/i, '').endsWith(`-${st}`));
  let symbols = n.symbols;
  if (d.states) symbols = d.states.map(st => ofState(n.symbols, st) ?? ofState(up?.symbols, st) ?? (problems.push(`${where}: no symbol for the state "${st}"`), undefined)).filter(Boolean);
  else if (!symbols.length && !d.print && !d.glyph && !n.example) symbols = up?.symbols ?? [];
  const drawn = symbols.length || d.print || d.glyph, sign = d.sign ?? up?.sign;
  const pose = (n.pose || up?.pose) ? mergePose(up?.pose, n.pose, Boolean(d.mirror)) : undefined;
  const model = n.model ?? (n.symbols.length ? undefined : up?.model);
  const view = d.view ?? pose?.view?.preset ?? up?.view;
  if (pose?.props) for (const item of pose.props) {
    if (!item.prop.startsWith('00-props/') || !written.has(item.prop)) problems.push(`${where}: prop "${item.prop}" does not exist in 00-props/`);
  }
  const t = clean({
    id, key: d.key, of: d.of, alias: d.alias, name: d.name ?? up?.name, term: d.term ?? up?.term, order: Number(d.order ?? up?.order) || undefined, axis: d.axis ?? up?.axis, sign,
    print: d.print ?? (n.symbols.length || d.glyph || n.example || d.states ? undefined : up?.print), states, sco: d.sco, legend: d.legend === 'full' ? undefined : d.legend,
    // The readers written before legend: know only this.
    common: d.legend === 'hide',
    glyph: d.glyph ? {set: d.glyph.split(' ')[0], code: d.glyph.split(' ')[1]} : drawn || n.example ? undefined : up?.glyph,
    symbols: symbols.length ? symbols : undefined, media: n.media.length ? n.media : undefined, syno: d.syno,
    pose, model, view, mirror: d.mirror ? true : undefined,
    needs: listsOf(d, 'needs', where), do: listsOf(d, 'do', where),
    // A documented technique has a page of its own in glip, by the path of its folder: perc/timpani/triangle. A legend prints it.
    link: d.link ?? (folders[n.folder]?.path && (n.media.length || d.do) ? `${HOME}/${folders[n.folder].path}/${d.key}` : undefined), example: n.example ?? (drawn ? undefined : up?.example), source: d.source, license: d.license ?? (n.symbols.length ? undefined : up?.license),
    text, draft: [...new Set([...(d.draft ?? []).filter(l => !taken.includes(l)), ...(up?.draft ?? []).filter(l => taken.includes(l))])],
  });
  if (d.common !== undefined) problems.push(`${where}: common: is now legend: hide`);
  if (d.legend !== undefined && !LEGEND.includes(d.legend)) problems.push(`${where}: legend is one of ${LEGEND.join(' ')}`);
  if (d.legend === 'name' && !t.term && !t.name) problems.push(`${where}: legend: name needs a name`);
  if (!SIGNS.includes(sign)) problems.push(`${where}: sign is one of ${SIGNS.join(' ')}`);
  if (!text.en) problems.push(`${where}: needs an ## en section, its own or its parent's`);
  if (sign === 'glyph' && !symbols.length && !t.glyph) problems.push(`${where}: a glyph needs ${d.key}.svg or glyph: set code`);
  if ((pose || model) && !symbols.length) problems.push(`${where}: a pose or prop needs a flat ${d.key}.svg`);
  if (d.mirror && !n.symbols.length) problems.push(`${where}: a mirrored instance needs its own mirrored ${d.key}.svg`);
  if (up) for (const l of LANGS) if (n.text[l] && n.text[l] === up.text[l]) problems.push(`${where}: ## ${l} repeats ${d.of}; delete it, an instance writes only what changes`);
  resolved.set(id, t);
  return t;
}
for (const id of written.keys()) { const t = resolve(id); if (t) techniques.push(t); }
// The same drawing or the same words in two notes that do not know each other is a copy waiting to drift apart.
const seen = new Map(), family = id => { let at = id; for (const been = new Set(); written.get(at)?.d.of && !been.has(at); at = written.get(at).d.of) been.add(at); return at; };
const warnings = [];
for (const [id, n] of written) for (const [what, value] of [...n.symbols.map(x => [x.file, x.svg]), ...LANGS.filter(l => n.text[l]).map(l => [`## ${l}`, n.text[l]])]) {
  const first = seen.get(value);
  if (!first) seen.set(value, {id, what});
  else if (first.id !== id) warnings.push(`${id} ${what} repeats ${first.id} ${first.what}${family(first.id) === family(id) ? '' : ': one should be an instance (of:) of the other'}`);
}

phrases.sort((a, b) => a.order - b.order);
const out = {'manifest.json': {version: 'dispomat/0', folders, techniques, phrases, ...(tables.length ? {tables} : {}), ...(datasets.length ? {datasets} : {})}};
if (phrases.length) out['00-globals/manifest.json'] = {version: 'dispomat/0', folders: {'00-globals': folders['00-globals']}, techniques: [], phrases};
for (const f of new Set(techniques.map(t => t.id.split('/')[0]))) out[`${f}/manifest.json`] = {version: 'dispomat/0', folders: {[f]: folders[f]}, techniques: techniques.filter(t => t.id.startsWith(f + '/')), ...(tables.some(t => t.id.startsWith(f + '/')) ? {tables: tables.filter(t => t.id.startsWith(f + '/'))} : {}), ...(datasets.some(t => t.id.startsWith(f + '/')) ? {datasets: datasets.filter(t => t.id.startsWith(f + '/'))} : {})};
// How SCO draws the techniques that have no drawing of their own (tools/, npm run draw), for whoever shows the catalogue without SCO.
const pictured = techniques.filter(t => !t.symbols && !t.print && !t.glyph && t.example), checking = process.argv.includes('--check');
const drawings = (existsSync(join(root, 'previews')) ? readdirSync(join(root, 'previews')).filter(f => f.endsWith('.svg')).sort() : []).filter(f => {
  if (pictured.some(t => `${t.id.replace('/', '--')}.svg` === f)) return true;
  // A generated picture nobody needs any more.
  if (checking) problems.push(`previews/${f}: no technique needs it, run npm run build`); else unlinkSync(join(root, 'previews', f));
  return false;
});
for (const t of pictured) if (!drawings.includes(`${t.id.replace('/', '--')}.svg`)) warnings.push(`${t.id} has no preview: npm run draw`);
out['previews.json'] = Object.fromEntries(drawings.map(f => [f.slice(0, -4).replace('--', '/'), readFileSync(join(root, 'previews', f), 'utf8').trim()]));
for (const [p, v] of Object.entries(out)) {
  const text = JSON.stringify(v, null, 1) + '\n', at = join(root, p);
  if (checking) { if (!existsSync(at) || readFileSync(at, 'utf8') !== text) problems.push(`${p}: out of date, run npm run build`); }
  else if (!problems.length) writeFileSync(at, text);
}
for (const p of problems) console.error(p);
for (const w of warnings) console.error(`? ${w}`);
console.log(`${Object.keys(folders).length} folders, ${techniques.length} techniques, ${phrases.length} phrases, ${tables.length} tables, ${datasets.length} datasets, ${techniques.filter(t => t.of).length} instances, ${warnings.length} warnings, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
