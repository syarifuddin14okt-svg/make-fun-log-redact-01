import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
// latin1 keeps a 1:1 byte<->char map, so every non-ASCII byte is preserved
// exactly and stays a non-word character for \b, as in the UTF-8 reading.
const text = readFileSync(inDir + '/' + name, 'latin1');
const out = text
  .replace(/[sp]k_[A-Za-z0-9_-]{12,}|mfk_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');
writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out, 'latin1');
