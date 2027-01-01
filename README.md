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

Independent sticky-token grammar oracle across 97,656 finite strings, exact curated fixtures and size/Unicode/NUL cases. Hosted eight Chromium journeys use all four screen widths and both motion settings, actual DOM literal table, draft/apply/undo/reset, touch/keyboard, route/overflow/local GET checks. The actual hosted run [53173535061](https://github.com/brajesh31-dev/delimited-ledger-workbench/actions/runs/53173535061) passed two model suites and all eight browser journeys on source commit `5e40fdb15e344bae4df1f17a8c0c07527b0538ec`. [CodeQL](https://github.com/brajesh31-dev/delimited-ledger-workbench/actions/runs/53173535095) succeeded for JavaScript/TypeScript and Actions. See the [verification record](docs/TESTING.md).

## Privacy and provenance

Invented data only. No uploads, persistence, analytics, formula evaluation, export or untrusted HTML interpretation. RFC 4180 is conceptual reference, not certification of full compliance. Original code and vector artwork. See [model](docs/MODEL.md), [testing](docs/TESTING.md), [accessibility](docs/ACCESSIBILITY.md), [security](SECURITY.md).

## Live exploration

[Open the workbench](https://brajesh31-dev.github.io/delimited-ledger-workbench/bench.html) or browse the [fictional specimens](https://brajesh31-dev.github.io/delimited-ledger-workbench/work.html).

1. Inventory begins at four records, twelve fields and three maximum columns. The quoted comma in `Arc, twin` remains inside its field; the doubled quotes are reduced to one literal quote.
2. Pick Multiline; the receipt deliberately stays at Inventory until **Parse draft**. The new result has three records, six fields and two maximum columns; the embedded newline remains within a single cell.
3. Select Ragged and apply. Record widths are 3, 2 and 4; three cells are missing from the rectangular preview, not empty source fields. An em dash marks a missing field; explicit empty fields stay blank.
4. Select Malformed and apply. An unterminated quoted field gives an error at source offset 21 and hides the preview. Undo restores the Ragged receipt, and Reset restores Inventory.

## Deliberate boundaries

This is a learning workbench, not a spreadsheet or a file converter. Header-looking first rows are ordinary records. There is no type conversion, dialect autodetection, network request, synchronization, export, or data persistence. The limited preview displays the first 100 records and first 40 columns while the receipt describes the entire accepted input. Use invented, non-sensitive samples only.

## Project map

| Resource | Responsibility |
| --- | --- |
| `site/model.mjs` | Pure bounded state-machine parser and width receipt |
| `site/app.mjs` | Draft/applied state, Undo, Reset, literal DOM rendering |
| `site/bench.html` | Native labeled form, receipt and table |
| `site/work.html` | Fictional specimen archive with sample links |
| `tests/model.test.mjs` | Independent grammar checks and curated regressions |
| `tests/browser.cjs` | Hosted browser geometry, keyboard, touch, route and literal-rendering verification |

[Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md) · [Design](docs/DESIGN.md)
