[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) [![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/syarifuddin14okt-svg/make-fun-log-redact-01/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard) [![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/syarifuddin14okt-svg/make-fun-log-redact-01/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

# Fastest Log Secret Redactor: Mask PII & Keys

Replaces API keys, email addresses and card numbers in a log with
`[KEY]`, `[EMAIL]` and `[CARD]`, in that order, leaving every other
byte unchanged. Reads `/input/<id>.in`, writes `/output/<id>.out`.

## Approach

- The file is read and written as latin1, a 1:1 byte-to-char mapping:
  non-ASCII bytes are preserved exactly and remain non-word characters
  for the card pattern's `\b`, exactly as in the UTF-8 reading, while
  the string stays in V8's one-byte representation.
- Key and card passes are whole-text regex replacements with
  equivalent but cheaper patterns: `[sp]k_|mfk_` for the key prefixes
  and the card groups unrolled instead of `(?:\d{4}[- ]?){3}`.
- The email pass is a hand-written scanner anchored on `@` (via
  `indexOf`), exactly equivalent to the brief's email regex --
  maximal local/domain runs, rightmost usable dot, maximal letter
  TLD, leftmost non-overlapping matches -- because the regex tries a
  match at every word character and dominates the running time.

## Complexity

Three linear scans over the input; memory proportional to its size.

## Run

    node main.ts

(with the test file in `/input` and the answer written to `/output`.)
