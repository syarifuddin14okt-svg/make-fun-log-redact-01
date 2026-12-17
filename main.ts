// Redacts keys, emails and card numbers; latin1 keeps bytes 1:1.
// Clarity pass: pass order is keys, then emails, then cards, so a key
// containing '@' or digits is masked whole before the later passes run.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Email pass, exactly equivalent to
//   s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
// but anchored on '@' (found with the C-speed indexOf) instead of
// trying a match at every word character, which is where the regex
// spends almost all of its time.  For each '@', the local part is the
// maximal run of local characters before it (clipped at the resume
// point after the previous match, as the regex search would), and the
// domain is the maximal run of domain characters after it; the regex's
// greedy domain with backtracking picks the rightmost dot that still
// leaves at least two letters, and the TLD is the maximal letter run
// after that dot.  Matches are taken left to right and never overlap,
// exactly as with the g flag.
const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const LETTER = new Uint8Array(256);
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-')
  LOCAL[c.charCodeAt(0)] = 1;
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-')
  DOMAIN[c.charCodeAt(0)] = 1;
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')
  LETTER[c.charCodeAt(0)] = 1;

function emailPass(s) {
  let parts = null;
  let last = 0;
  let resume = 0;
  for (;;) {
    const at = s.indexOf('@', resume);
    if (at < 0) break;
    let start = at;
    while (start > resume && LOCAL[s.charCodeAt(start - 1)]) start--;
    if (start === at) { resume = at + 1; continue; }
    const d0 = at + 1;
    let dEnd = d0;
    while (dEnd < s.length && DOMAIN[s.charCodeAt(dEnd)]) dEnd++;
    let end = -1;
    for (let p = dEnd - 1; p > d0; p--) {
      if (s.charCodeAt(p) === 46 && p + 2 < dEnd &&
          LETTER[s.charCodeAt(p + 1)] && LETTER[s.charCodeAt(p + 2)]) {
        end = p + 3;
        while (end < dEnd && LETTER[s.charCodeAt(end)]) end++;
        break;
      }
    }
    if (end < 0) { resume = at + 1; continue; }
    if (parts === null) parts = [];
    parts.push(s.slice(last, start), '[EMAIL]');
    last = end;
    resume = end;
  }
  if (parts === null) return s;
  parts.push(s.slice(last));
  return parts.join('');
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
// latin1 keeps a 1:1 byte<->char map, so every non-ASCII byte is preserved
// exactly and stays a non-word character for \b, as in the UTF-8 reading.
const text = readFileSync(inDir + '/' + name, 'latin1');
const out = emailPass(
  text.replace(/[sp]k_[A-Za-z0-9_-]{12,}|mfk_[A-Za-z0-9_-]{12,}/g, '[KEY]')
).replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');
// Output name mirrors the input name with .in swapped for .out.
writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out, 'latin1');
