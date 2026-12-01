#!/usr/bin/env node
// Render Mermaid sources with Pele and the Avanade tokens in ../assets/pele-avanade/tokens.json.
// Usage: node render-pele.mjs <file.mmd|directory> [--out <dir>] [--no-png] [--forbid a,b,c]
import { readdir, readFile, stat, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from 'pele';

const here = path.dirname(fileURLToPath(import.meta.url));
const tokensPath = path.join(here, '..', 'assets', 'pele-avanade', 'tokens.json');
const presentationAttributes = new Set(
  `alignment-baseline baseline-shift clip clip-path clip-rule color color-interpolation color-interpolation-filters color-rendering cursor direction display dominant-baseline fill fill-opacity fill-rule filter flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-orientation-horizontal glyph-orientation-vertical image-rendering letter-spacing lighting-color marker-end marker-mid marker-start mask opacity overflow paint-order pointer-events shape-rendering stop-color stop-opacity stroke stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering transform unicode-bidi vector-effect visibility word-spacing writing-mode`.split(
    ' ',
  ),
);

function parseArgs(argv) {
  const options = { input: null, out: null, png: true, forbid: ['*** Begin Patch', '*** End Patch', 'DUMMY'] };
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === '--out') options.out = argv[++index];
    else if (arg === '--no-png') options.png = false;
    else if (arg === '--forbid') options.forbid = argv[++index].split(',').filter(Boolean);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (!options.input) options.input = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

function assertClean(content, name, kind, forbid) {
  const token = forbid.find((candidate) => content.includes(candidate));
  if (token) throw new Error(`Unexpected token "${token}" in ${kind} of ${name}`);
}

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((value) => parseInt(value, 16) / 255);
  const linear = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

// Pele draws white labels on series fills; darken a series until white text reaches WCAG AA (4.5:1).
function darkenForWhiteText(hex) {
  if (1.05 / (luminance(hex) + 0.05) >= 4.5) return hex;
  const channels = hex.slice(1).match(/.{2}/g).map((value) => parseInt(value, 16));
  for (let factor = 0.99; factor > 0; factor -= 0.01) {
    const candidate = `#${channels.map((value) => Math.round(value * factor).toString(16).padStart(2, '0')).join('')}`;
    if (1.05 / (luminance(candidate) + 0.05) >= 4.5) return candidate;
  }
  throw new Error(`Cannot derive a contrast-safe colour from ${hex}`);
}

async function loadTheme() {
  const tokens = JSON.parse(await readFile(tokensPath, 'utf8'));
  const variables = {};
  for (const [name, token] of Object.entries(tokens.pele)) {
    const value = tokens.palette[token];
    if (!value) throw new Error(`Unknown palette token "${token}" for ${name}`);
    variables[name] = value;
    if (name === '--pele-accent') variables['--pele-font'] = `"${tokens.font}", sans-serif`;
  }
  return { font: tokens.font, variables };
}

function themedStyle(variables, type) {
  return Object.entries(variables)
    .map(([name, value]) => {
      const needsContrast =
        /^--pele-series-\d+$/.test(name) ||
        (['gantt', 'kanban', 'treemap'].includes(type) && name === '--pele-accent');
      return `${name}:${needsContrast ? darkenForWhiteText(value) : value}`;
    })
    .join(';')
    .replaceAll('"', '&quot;');
}

// Sharp/librsvg does not resolve CSS custom properties, so inline them before rasterising.
function resolveVariables(svg) {
  const rootStyle = svg.match(/<svg\b[^>]*\bstyle="([^"]*)"/)?.[1];
  if (!rootStyle) throw new Error('Pele SVG has no root style');
  const variables = new Map(
    rootStyle
      .replaceAll('&quot;', '"')
      .split(';')
      .map((declaration) => declaration.trim())
      .filter(Boolean)
      .map((declaration) => {
        const separator = declaration.indexOf(':');
        return [declaration.slice(0, separator), declaration.slice(separator + 1)];
      }),
  );
  const pattern = /var\((--[\w-]+)(?:,\s*([^()]*))?\)/g;
  const resolve = (value, seen) =>
    value.replace(pattern, (_, name, fallback) => {
      if (seen.has(name)) throw new Error(`Cyclic theme variable: ${name}`);
      const replacement = variables.get(name) ?? fallback;
      if (replacement === undefined) throw new Error(`Unresolved theme variable: ${name}`);
      return resolve(replacement, new Set([...seen, name]));
    });
  const tags = /<(?:[^>"']|"[^"]*"|'[^']*')*>/gs;
  const attributes = /(\s)([\w:-]+)(\s*=\s*)(["'])(.*?)\4/gs;
  return svg.replace(tags, (tag) => {
    if (tag.startsWith('<!--') || tag.startsWith('<![CDATA[') || tag.startsWith('<?')) return tag;
    return tag.replace(attributes, (match, space, name, equals, quote, value) => {
      if (name !== 'style' && !presentationAttributes.has(name)) return match;
      return `${space}${name}${equals}${quote}${resolve(value, new Set()).replaceAll('"', '&quot;')}${quote}`;
    });
  });
}

async function listSources(input) {
  const info = await stat(input);
  if (info.isFile()) return [input];
  const names = (await readdir(input)).filter((name) => name.endsWith('.mmd')).sort();
  return names.map((name) => path.join(input, name));
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help || !options.input) {
    console.log('Usage: node render-pele.mjs <file.mmd|directory> [--out <dir>] [--no-png] [--forbid a,b,c]');
    process.exit(options.help ? 0 : 1);
  }
  const { font, variables } = await loadTheme();
  const files = await listSources(options.input);
  if (files.length === 0) throw new Error(`No .mmd files in ${options.input}`);
  const sharp = options.png ? (await import('sharp')).default : null;

  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const name = path.basename(file);
    assertClean(source, name, 'source', options.forbid);

    const result = render(source, { fontFamily: font });
    const svg = result.svg.replace(/^(<svg\b[^>]*\bstyle=")/, `$1${themedStyle(variables, result.type)};`);
    if (!svg.includes('--pele-border:')) throw new Error(`Pele SVG for ${name} has no root style attribute`);
    assertClean(svg.replace(/<[^>]*>/g, ' '), name, 'SVG text', options.forbid);

    const outDir = options.out ?? path.dirname(file);
    await mkdir(outDir, { recursive: true });
    const base = path.join(outDir, path.basename(file, '.mmd'));
    await writeFile(`${base}.svg`, svg, 'utf8');
    if (sharp) {
      await sharp(Buffer.from(resolveVariables(svg))).flatten({ background: '#ffffff' }).png().toFile(`${base}.png`);
    }
    console.log(`${result.type.padEnd(14)} ${result.width}x${result.height} ${name}`);
  }
  console.log(`Rendered ${files.length} diagram(s) with Pele and Avanade tokens.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
