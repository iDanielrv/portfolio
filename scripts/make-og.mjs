// Gera as opengraph-image.png (1200×630) no estilo da home: fundo areia,
// serifa editorial, verde-escuro nos detalhes. SVG → PNG via sharp (já no projeto).
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outs = ["(site)", "(site)/labs", "(site-pt)/pt"].map((dir) =>
  join(__dirname, "..", "app", dir, "opengraph-image.png"),
);

const PAPER = "#E5DAC5";
const INK = "#1A1814";
const INK3 = "#564E40";
const RULE = "#C2B396";
const SIGNAL = "#2A4A30";
const SERIF = "DejaVu Serif, Georgia, serif";
const MONO = "DejaVu Sans Mono, Consolas, monospace";

const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="${PAPER}"/>

  <!-- top label + rule -->
  <text x="90" y="112" font-family="${MONO}" font-size="20" letter-spacing="4" fill="${INK3}">PORTFOLIO — DANIELRIPPER.COM.BR</text>
  <line x1="90" y1="140" x2="1110" y2="140" stroke="${RULE}" stroke-width="2"/>

  <!-- name (serif display) -->
  <text x="88" y="300" font-family="${SERIF}" font-size="104" fill="${INK}">Daniel Ripper</text>
  <text x="88" y="408" font-family="${SERIF}" font-size="104" fill="${INK}">Vitorino</text>

  <!-- role -->
  <g>
    <rect x="90" y="462" width="16" height="16" fill="${SIGNAL}"/>
    <text x="120" y="478" font-family="${MONO}" font-size="30" letter-spacing="2" fill="${SIGNAL}">FULLSTACK DEVELOPER</text>
  </g>

  <!-- bottom rule + meta -->
  <line x1="90" y1="528" x2="1110" y2="528" stroke="${RULE}" stroke-width="2"/>
  <text x="90" y="572" font-family="${MONO}" font-size="21" letter-spacing="1" fill="${INK}">React · Next.js · Node.js · Nest.js · TypeScript</text>
  <text x="1110" y="572" text-anchor="end" font-family="${MONO}" font-size="19" fill="${INK3}">Americana, Brazil · Remote</text>
</svg>`;

for (const out of outs) await sharp(Buffer.from(svg)).png().toFile(out);
console.log("wrote", outs);
