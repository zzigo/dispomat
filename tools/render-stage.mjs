// Generates clean, dispomat-compliant, <1 KB top-plan B/W SVGs and .md notes for 00-stage/ and 00-lighting/.
// All geometry is original (CC BY 4.0), facing toward the top of the viewBox (0 deg = facing -Y / downstage toward audience).
import {writeFileSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const wrap = (body, anchorY = 50) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-anchor-x="50" data-anchor-y="${anchorY}">\n${body}\n</svg>\n`;

// Shared overhead musician silhouette (chair + shoulders + head, facing -Y / up in viewBox)
const SEATED = [
  '  <rect x="26" y="54" width="48" height="32" rx="8" fill="#fff" stroke="#000" stroke-width="3.5"/>',
  '  <path d="M22 52 Q50 36 78 52 L74 68 Q50 74 26 68 Z" fill="#fff" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>',
  '  <circle cx="50" cy="54" r="13" fill="#fff" stroke="#000" stroke-width="3.5"/>',
].join('\n');

const STANDING = [
  '  <path d="M20 50 Q50 34 80 50 L74 66 Q50 72 26 66 Z" fill="#fff" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>',
  '  <circle cx="50" cy="52" r="13.5" fill="#fff" stroke="#000" stroke-width="3.5"/>',
].join('\n');

const STAGE_ITEMS = [
  {
    key: 'conductor', name: 'conductor', order: 1,
    en: 'Conductor on podium, facing the ensemble.', es: 'Director en tarima, de frente al orgánico.',
    nb: 'Dirigent på podium, vendt mot ensemblet.', de: 'Dirigent auf dem Podium, dem Ensemble zugewandt.',
    svg: wrap([
      '  <rect x="14" y="16" width="72" height="70" fill="#fff" stroke="#000" stroke-width="3"/>',
      '  <line x1="28" y1="24" x2="72" y2="24" stroke="#000" stroke-width="4.5" stroke-linecap="round"/>',
      STANDING,
      '  <line x1="66" y1="42" x2="84" y2="24" stroke="#000" stroke-width="3" stroke-linecap="round"/>',
    ].join('\n')),
  },
  {
    key: 'seated', name: 'seated musician', order: 2,
    en: 'Seated performer (top plan).', es: 'Intérprete sentado (planta cenital).',
    nb: 'Sittende utøver (plan).', de: 'Sitzender Musiker (Draufsicht).',
    svg: wrap(SEATED),
  },
  {
    key: 'standing', name: 'standing musician', order: 3,
    en: 'Standing performer (top plan).', es: 'Intérprete de pie (planta cenital).',
    nb: 'Stående utøver (plan).', de: 'Stehender Musiker (Draufsicht).',
    svg: wrap(STANDING),
  },
  {
    key: 'stand', name: 'music stand', order: 4,
    en: 'Music stand (top plan).', es: 'Atril de partitura (planta cenital).',
    nb: 'Notestativ (plan).', de: 'Notenpult (Draufsicht).',
    svg: wrap([
      '  <rect x="18" y="36" width="64" height="18" fill="#fff" stroke="#000" stroke-width="4"/>',
      '  <line x1="50" y1="54" x2="50" y2="70" stroke="#000" stroke-width="4" stroke-linecap="round"/>',
      '  <circle cx="50" cy="54" r="4" fill="#000"/>',
    ].join('\n')),
  },
  {
    key: 'vl', name: 'violin / viola', order: 10,
    en: 'Violin or viola player, seated (top plan).', es: 'Violín o viola, sentado (planta cenital).',
    nb: 'Fiolin eller bratsj, sittende (plan).', de: 'Violine oder Viola, sitzend (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <path d="M40 42 L20 14 L27 10 L46 38 Z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/>',
      '  <line x1="22" y1="30" x2="68" y2="20" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>',
    ].join('\n')),
  },
  {
    key: 'vc', name: 'cello', order: 11,
    en: 'Cellist, seated (top plan).', es: 'Violonchelista, sentado (planta cenital).',
    nb: 'Cellist, sittende (plan).', de: 'Cellist, sitzend (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <path d="M42 36 Q50 12 58 36 Q54 46 50 48 Q46 46 42 36 Z" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <line x1="24" y1="26" x2="78" y2="26" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>',
    ].join('\n')),
  },
  {
    key: 'cb', name: 'double bass', order: 12,
    en: 'Double bass player, standing or high stool (top plan).', es: 'Contrabajista (planta cenital).',
    nb: 'Kontrabassist (plan).', de: 'Kontrabassist (Draufsicht).',
    svg: wrap([
      STANDING,
      '  <path d="M32 34 Q44 6 58 28 Q52 44 40 46 Q32 42 32 34 Z" fill="#fff" stroke="#000" stroke-width="3.4"/>',
      '  <line x1="20" y1="22" x2="74" y2="30" stroke="#000" stroke-width="2.8" stroke-linecap="round"/>',
    ].join('\n')),
  },
  {
    key: 'harp', name: 'concert harp', order: 13,
    en: 'Concert harp and harpist (top plan).', es: 'Arpa de concierto y arpista (planta cenital).',
    nb: 'Konsertharpe og harpist (plan).', de: 'Konzertharfe und Harfenist (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <path d="M44 46 L52 10 L62 12 L54 48 Z" fill="#fff" stroke="#000" stroke-width="3.4" stroke-linejoin="round"/>',
    ].join('\n')),
  },
  {
    key: 'fl', name: 'flute', order: 20,
    en: 'Flutist, instrument transverse to the right (top plan).', es: 'Flautista, instrumento transversal hacia la derecha (planta cenital).',
    nb: 'Fløytist, tverrfløyte mot høyre (plan).', de: 'Flötist, Querflöte nach rechts (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <line x1="42" y1="36" x2="88" y2="32" stroke="#000" stroke-width="4.5" stroke-linecap="round"/>',
    ].join('\n')),
  },
  {
    key: 'ob', name: 'oboe', order: 21,
    en: 'Oboist (top plan).', es: 'Oboísta (planta cenital).',
    nb: 'Oboist (plan).', de: 'Oboist (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <line x1="50" y1="40" x2="50" y2="14" stroke="#000" stroke-width="4.2" stroke-linecap="round"/>',
      '  <polygon points="46,16 54,16 52,11 48,11" fill="#000"/>',
    ].join('\n')),
  },
  {
    key: 'cl', name: 'clarinet', order: 22,
    en: 'Clarinettist (top plan).', es: 'Clarinetista (planta cenital).',
    nb: 'Klarinettist (plan).', de: 'Klarinettist (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <line x1="50" y1="40" x2="50" y2="12" stroke="#000" stroke-width="4.5" stroke-linecap="round"/>',
      '  <polygon points="44,14 56,14 53,9 47,9" fill="#fff" stroke="#000" stroke-width="2.5"/>',
    ].join('\n')),
  },
  {
    key: 'fg', name: 'bassoon', order: 23,
    en: 'Bassoonist (top plan).', es: 'Fagotista (planta cenital).',
    nb: 'Fagottist (plan).', de: 'Fagottist (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <line x1="56" y1="44" x2="40" y2="10" stroke="#000" stroke-width="5.5" stroke-linecap="round"/>',
      '  <circle cx="40" cy="10" r="4" fill="#fff" stroke="#000" stroke-width="2.5"/>',
    ].join('\n')),
  },
  {
    key: 'sx', name: 'saxophone', order: 24,
    en: 'Saxophonist (top plan).', es: 'Saxofonista (planta cenital).',
    nb: 'Saksofonist (plan).', de: 'Saxophonist (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <path d="M50 40 L54 20 Q56 12 64 16" fill="none" stroke="#000" stroke-width="4.5" stroke-linecap="round"/>',
      '  <circle cx="65" cy="18" r="6" fill="#fff" stroke="#000" stroke-width="3"/>',
    ].join('\n')),
  },
  {
    key: 'crfr', name: 'french horn', order: 30,
    en: 'Horn player, bell angled back-right (top plan).', es: 'Cornista, campana hacia atrás-derecha (planta cenital).',
    nb: 'Hornist, sjallstykke mot høyre bak (plan).', de: 'Hornist, Schalltrichter nach rechts hinten (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <circle cx="64" cy="36" r="11" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <polygon points="72,42 86,52 78,58" fill="#fff" stroke="#000" stroke-width="2.8" stroke-linejoin="round"/>',
    ].join('\n')),
  },
  {
    key: 'tp', name: 'trumpet', order: 31,
    en: 'Trumpet player (top plan).', es: 'Trompetista (planta cenital).',
    nb: 'Trompetist (plan).', de: 'Trompeter (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <line x1="50" y1="40" x2="50" y2="12" stroke="#000" stroke-width="4"/>',
      '  <polygon points="42,10 58,10 52,20 48,20" fill="#fff" stroke="#000" stroke-width="2.8" stroke-linejoin="round"/>',
    ].join('\n')),
  },
  {
    key: 'trb', name: 'trombone', order: 32,
    en: 'Trombonist, slide extending forward (top plan).', es: 'Trombonista, vara extendida hacia adelante (planta cenital).',
    nb: 'Trombonist, trekk fremover (plan).', de: 'Posaunist, Zug nach vorn (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <line x1="54" y1="46" x2="54" y2="6" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>',
      '  <line x1="46" y1="44" x2="46" y2="14" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>',
      '  <polygon points="38,14 52,14 47,22 43,22" fill="#fff" stroke="#000" stroke-width="2.6"/>',
    ].join('\n')),
  },
  {
    key: 'tu', name: 'tuba', order: 33,
    en: 'Tuba player (top plan).', es: 'Tubista (planta cenital).',
    nb: 'Tubist (plan).', de: 'Tubist (Draufsicht).',
    svg: wrap([
      SEATED,
      '  <circle cx="44" cy="28" r="14" fill="#fff" stroke="#000" stroke-width="3.5"/>',
      '  <circle cx="44" cy="28" r="6" fill="none" stroke="#000" stroke-width="2.4"/>',
    ].join('\n')),
  },
  {
    key: 'pno', name: 'grand piano', order: 40,
    en: 'Concert grand piano and pianist (top plan).', es: 'Piano de cola y pianista (planta cenital).',
    nb: 'Flygel og pianist (plan).', de: 'Konzertflügel und Pianist (Draufsicht).',
    svg: wrap([
      '  <path d="M14 70 L14 26 Q14 10 32 10 L58 10 Q74 10 74 28 Q74 44 86 52 L86 70 Z" fill="#fff" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>',
      '  <rect x="20" y="64" width="60" height="8" fill="#000"/>',
      '  <rect x="34" y="78" width="32" height="12" rx="3" fill="#fff" stroke="#000" stroke-width="3"/>',
    ].join('\n')),
  },
  {
    key: 'kb', name: 'keyboard', order: 41,
    en: 'Keyboard or synthesizer on stand (top plan).', es: 'Teclado o sintetizador sobre pie (planta cenital).',
    nb: 'Keyboard på stativ (plan).', de: 'Keyboard auf Ständer (Draufsicht).',
    svg: wrap([
      '  <rect x="12" y="22" width="76" height="22" fill="#fff" stroke="#000" stroke-width="3.5"/>',
      '  <rect x="16" y="34" width="68" height="6" fill="#000"/>',
      SEATED,
    ].join('\n')),
  },
  {
    key: 'timpani', name: 'timpani', order: 50,
    en: 'Set of four orchestral timpani (top plan).', es: 'Juego de cuatro timbales orquestales (planta cenital).',
    nb: 'Sett med fire pauker (plan).', de: 'Vier Orchesterpauken (Draufsicht).',
    svg: wrap([
      '  <circle cx="20" cy="48" r="14" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <circle cx="38" cy="24" r="15" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <circle cx="64" cy="24" r="14" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <circle cx="80" cy="48" r="13" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <circle cx="50" cy="62" r="10" fill="#fff" stroke="#000" stroke-width="3"/>',
    ].join('\n')),
  },
  {
    key: 'perc', name: 'percussion setup', order: 51,
    en: 'Percussionist with trap table / mallet instrument (top plan).', es: 'Percusionista con mesa / láminas (planta cenital).',
    nb: 'Slagverker med bord / stavspill (plan).', de: 'Schlagzeuger mit Tisch / Stabspiel (Draufsicht).',
    svg: wrap([
      '  <rect x="12" y="14" width="76" height="26" fill="#fff" stroke="#000" stroke-width="3.5"/>',
      '  <line x1="28" y1="14" x2="28" y2="40" stroke="#000" stroke-width="2"/>',
      '  <line x1="44" y1="14" x2="44" y2="40" stroke="#000" stroke-width="2"/>',
      '  <line x1="60" y1="14" x2="60" y2="40" stroke="#000" stroke-width="2"/>',
      '  <line x1="76" y1="14" x2="76" y2="40" stroke="#000" stroke-width="2"/>',
      STANDING,
    ].join('\n')),
  },
  {
    key: 'drumset', name: 'drum kit', order: 52,
    en: 'Drum kit (top plan).', es: 'Batería (planta cenital).',
    nb: 'Trommesett (plan).', de: 'Schlagzeug (Draufsicht).',
    svg: wrap([
      '  <rect x="38" y="16" width="24" height="22" rx="4" fill="#fff" stroke="#000" stroke-width="3.2"/>',
      '  <circle cx="24" cy="36" r="12" fill="#fff" stroke="#000" stroke-width="3"/>',
      '  <circle cx="76" cy="38" r="13" fill="#fff" stroke="#000" stroke-width="3"/>',
      '  <circle cx="34" cy="54" r="10" fill="#fff" stroke="#000" stroke-width="3"/>',
      '  <circle cx="72" cy="60" r="11" fill="#fff" stroke="#000" stroke-width="3"/>',
      '  <circle cx="52" cy="72" r="10" fill="#fff" stroke="#000" stroke-width="3"/>',
    ].join('\n')),
  },
  {
    key: 'spk', name: 'loudspeaker / monitor', order: 60,
    en: 'Stage loudspeaker or floor monitor, arrow facing acoustic axis (top plan).', es: 'Parlante o monitor de escenario, frente hacia el eje acústico (planta cenital).',
    nb: 'Høyttaler eller scenemonitor (plan).', de: 'Lautsprecher oder Bühnenmonitor (Draufsicht).',
    svg: wrap([
      '  <polygon points="22,30 78,30 68,74 32,74" fill="#fff" stroke="#000" stroke-width="4" stroke-linejoin="round"/>',
      '  <line x1="22" y1="30" x2="78" y2="30" stroke="#000" stroke-width="7"/>',
      '  <polyline points="42,20 50,10 58,20" fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
    ].join('\n')),
  },
  {
    key: 'mic', name: 'microphone stand', order: 61,
    en: 'Microphone on boom stand (top plan).', es: 'Micrófono en pie jirafa (planta cenital).',
    nb: 'Mikrofon på stativ (plan).', de: 'Mikrofon auf Stativ (Draufsicht).',
    svg: wrap([
      '  <circle cx="50" cy="66" r="12" fill="#fff" stroke="#000" stroke-width="3.5"/>',
      '  <line x1="50" y1="66" x2="50" y2="24" stroke="#000" stroke-width="3.5" stroke-linecap="round"/>',
      '  <circle cx="50" cy="20" r="6" fill="#000"/>',
    ].join('\n')),
  },
  {
    key: 'el', name: 'electronics desk', order: 62,
    en: 'Live electronics desk / mixing console (top plan).', es: 'Mesa de electrónica en vivo / consola (planta cenital).',
    nb: 'Elektronikkbord / miksepult (plan).', de: 'Elektronik-Tisch / Mischpult (Draufsicht).',
    svg: wrap([
      '  <rect x="10" y="20" width="80" height="40" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <rect x="20" y="28" width="26" height="16" fill="none" stroke="#000" stroke-width="2.5"/>',
      '  <line x1="56" y1="28" x2="56" y2="50" stroke="#000" stroke-width="3"/>',
      '  <line x1="66" y1="28" x2="66" y2="50" stroke="#000" stroke-width="3"/>',
      '  <line x1="76" y1="28" x2="76" y2="50" stroke="#000" stroke-width="3"/>',
      '  <circle cx="50" cy="76" r="10" fill="#fff" stroke="#000" stroke-width="3.2"/>',
    ].join('\n')),
  },
];

const LIGHTING_ITEMS = [
  {
    key: 'profile', name: 'profile / ellipsoidal spot', order: 1,
    en: 'Profile / ellipsoidal spotlight (USITT RP-2 top plan, e.g. 25–50 deg zoom).',
    es: 'Recorte / elipsoidal (planta cenital USITT RP-2, p. ej. zoom 25–50°).',
    nb: 'Profillyskaster (USITT RP-2 plan, f.eks. 25–50° zoom).',
    de: 'Profilscheinwerfer (USITT RP-2 Draufsicht, z. B. 25–50° Zoom).',
    svg: wrap([
      '  <rect x="30" y="54" width="40" height="34" rx="5" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <polygon points="34,54 66,54 60,18 40,18" fill="#fff" stroke="#000" stroke-width="3.8" stroke-linejoin="round"/>',
      '  <line x1="36" y1="14" x2="64" y2="14" stroke="#000" stroke-width="5" stroke-linecap="round"/>',
      '  <line x1="22" y1="68" x2="78" y2="68" stroke="#000" stroke-width="2.8"/>',
    ].join('\n')),
  },
  {
    key: 'fresnel', name: 'fresnel spotlight', order: 2,
    en: 'Fresnel spotlight (USITT RP-2 top plan).',
    es: 'Fresnel (planta cenital USITT RP-2).',
    nb: 'Fresnellyskaster (USITT RP-2 plan).',
    de: 'Stufenlinsenscheinwerfer / Fresnel (USITT RP-2 Draufsicht).',
    svg: wrap([
      '  <rect x="24" y="24" width="52" height="56" rx="4" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <path d="M24 24 Q50 10 76 24" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <line x1="32" y1="40" x2="68" y2="40" stroke="#000" stroke-width="2.6"/>',
      '  <line x1="32" y1="54" x2="68" y2="54" stroke="#000" stroke-width="2.6"/>',
      '  <line x1="32" y1="68" x2="68" y2="68" stroke="#000" stroke-width="2.6"/>',
    ].join('\n')),
  },
  {
    key: 'pc', name: 'plano-convex (PC) spotlight', order: 3,
    en: 'Plano-convex (PC) spotlight (top plan).',
    es: 'Foco plano-convexo / PC (planta cenital).',
    nb: 'Plano-konveks (PC) lyskaster (plan).',
    de: 'PC-Scheinwerfer (Draufsicht).',
    svg: wrap([
      '  <rect x="24" y="26" width="52" height="54" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <path d="M24 26 Q50 12 76 26" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <circle cx="50" cy="54" r="12" fill="none" stroke="#000" stroke-width="2.8"/>',
    ].join('\n')),
  },
  {
    key: 'par', name: 'PAR can', order: 4,
    en: 'PAR can fixture (USITT RP-2 top plan).',
    es: 'PAR 64 / reflector parabólico (planta cenital USITT RP-2).',
    nb: 'PAR-kanne (USITT RP-2 plan).',
    de: 'PAR-Scheinwerfer (USITT RP-2 Draufsicht).',
    svg: wrap([
      '  <path d="M26 22 L74 22 L74 62 Q74 84 50 84 Q26 84 26 62 Z" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <line x1="26" y1="22" x2="74" y2="22" stroke="#000" stroke-width="6"/>',
    ].join('\n')),
  },
  {
    key: 'flood', name: 'cyc / floodlight', order: 5,
    en: 'Asymmetric floodlight or cyclorama luminaire (top plan).',
    es: 'Panorama / asimétrico de ciclorama (planta cenital).',
    nb: 'Flomlys / rundhorisont (plan).',
    de: 'Fluter / Horizontleuchte (Draufsicht).',
    svg: wrap([
      '  <polygon points="14,22 86,22 74,78 26,78" fill="#fff" stroke="#000" stroke-width="3.8" stroke-linejoin="round"/>',
      '  <line x1="22" y1="36" x2="78" y2="36" stroke="#000" stroke-width="2.6" stroke-dasharray="6 4"/>',
    ].join('\n')),
  },
  {
    key: 'moving-head', name: 'moving head', order: 6,
    en: 'Automated moving-head fixture (USITT RP-2 top plan).',
    es: 'Cabeza móvil automatizada (planta cenital USITT RP-2).',
    nb: 'Bevegelig lyskaster (USITT RP-2 plan).',
    de: 'Moving Head (USITT RP-2 Draufsicht).',
    svg: wrap([
      '  <rect x="18" y="18" width="64" height="64" rx="10" fill="#fff" stroke="#000" stroke-width="3.8"/>',
      '  <circle cx="50" cy="50" r="20" fill="#fff" stroke="#000" stroke-width="3.5"/>',
      '  <polygon points="44,24 50,12 56,24" fill="#000"/>',
    ].join('\n')),
  },
];

function writeCollection(folder, axis, items, source) {
  let maxBytes = 0;
  for (const it of items) {
    const svgPath = join(root, folder, `${it.key}.svg`);
    writeFileSync(svgPath, it.svg, 'utf8');
    maxBytes = Math.max(maxBytes, Buffer.byteLength(it.svg, 'utf8'));
    const mdPath = join(root, folder, `${it.key}.md`);
    if (!existsSync(mdPath)) {
      const md = [
        '---',
        'type: technique',
        `key: ${it.key}`,
        `name: ${it.name}`,
        `axis: ${axis}`,
        `order: ${it.order}`,
        'sign: glyph',
        'view: top',
        'common: false',
        `source: ${source}`,
        'license: CC-BY-4.0',
        'draft: [en, es, nb, de]',
        `tags: [orq/${folder.slice(3)}]`,
        '---',
        '',
        '## en', '', it.en, '',
        '## es', '', it.es, '',
        '## nb', '', it.nb, '',
        '## de', '', it.de, '',
      ].join('\n');
      writeFileSync(mdPath, md, 'utf8');
    }
  }
  console.log(`${folder}: ${items.length} symbols written (max ${maxBytes} bytes)`);
}

writeCollection('00-stage', 'stage', STAGE_ITEMS, 'dispomat original top-plan geometry');
writeCollection('00-lighting', 'lighting', LIGHTING_ITEMS, 'dispomat original top-plan geometry (USITT RP-2)');
