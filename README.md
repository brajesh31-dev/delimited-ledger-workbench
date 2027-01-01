# Delimited Ledger Workbench

An original fictional print-inventory archive and a working local CSV grammar learning desk.

![Original ledger artwork](site/art/cover.svg)

## What it does

Edit bounded fictional source, choose a specimen, then apply with Parse draft. A separate applied value feeds the literal table, widths and record/field counts. Undo restores up to 20 applied sources and Reset returns inventory. Archive links initialize exact samples. No automatic submission or CSV export.

| Source feature | Behavior |
| --- | --- |
| Comma | Field delimiter outside quotes |
| Quoted comma/newline | Literal content |
| Doubled quote | One literal quote within a quoted field |
| CRLF or LF | Record separator outside quotes |
| Empty input | Zero records |
| Empty field | Preserved |
| Unequal widths | Reported, not rejected |
| Bare CR / unexpected quote / NUL | Syntax error |

## Implementation

```mermaid
flowchart LR
 A[Local draft] --> B[Apply]
 B --> C[Bounded parser]
 C --> D[Literal field rows]
 C --> E[Syntax error offset]
 D --> F[Width and count receipt]
 D --> G[Native table preview]
```

The parser state distinguishes field start, unquoted, quoted and closed. Outside a quoted field CRLF/LF end records; EOF completes the final record unless a separator already ended it. No header inference, Unicode normalization or type coercion; offsets are UTF-16 code units. Limits: 4096 code units, 100 displayed rows and 40 displayed columns, exact receipt counts all accepted fields. Browser textarea normalizes line endings; model tests explicitly cover CRLF. A quoted bare CR is literal; an outside bare CR is rejected.

## Verify
```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Independent sticky-token grammar oracle across 97,656 finite strings, exact curated fixtures and size/Unicode/NUL cases. Hosted eight Chromium journeys use all four screen widths and both motion settings, actual DOM literal table, draft/apply/undo/reset, touch/keyboard, route/overflow/local GET checks. Hosted status pending.

## Privacy and provenance

Invented data only. No uploads, persistence, analytics, formula evaluation, export or untrusted HTML interpretation. RFC 4180 is conceptual reference, not certification of full compliance. Original code and vector artwork. See [model](docs/MODEL.md), [testing](docs/TESTING.md), [accessibility](docs/ACCESSIBILITY.md), [security](SECURITY.md).
