# Test strategy

Independent regex token oracle enumerates 97,656 bounded strings over a, comma, quote, CR and LF up to length seven. Model tests cover quoted literals, ragged widths, NUL, Unicode and ceiling. Eight hosted browser journeys cover 320,390,768,1280 × reduced/no preference, apply through keyboard and touch, native local editor, DOM rows, malformed/undo, preview limits, route checks, local GET-only and overflow. 

## Verified evidence — 2027-01-01 UTC

Source tested: `5e40fdb15e344bae4df1f17a8c0c07527b0538ec`.

| Gate | Recorded result |
| --- | --- |
| [Hosted Pages workflow](https://github.com/brajesh31-dev/delimited-ledger-workbench/actions/runs/53173535061) | Success; verify job 164660859117, deploy job 164661088604 |
| Node model suites | 2 passed; zero failures |
| Browser journeys | Eight passed, four widths × two motion preferences |
| [CodeQL](https://github.com/brajesh31-dev/delimited-ledger-workbench/actions/runs/53173535095) | Actions and JavaScript/TypeScript analyses successfully uploaded |
| Additional independent round-trip oracle | 295,943 inputs and 1,479,687 assertions, including empty/quoted/Unicode/newline fields and separate width/count invariants |

The initial browser test failed because the archive link navigation completed before the new page's module populated the native table. A test-only correction waits for the exact URL, expected receipt and attached cell before the unchanged exact multiline field assertion. No implementation was changed and no assertion was removed or skipped.

## Actual deployed interaction

The deployed bench was opened in a real browser. Inventory showed 4 records / 12 fields / 3 max columns. Selecting Multiline changed only the draft; applying produced 3 records / 6 fields / 2 max columns and a literal newline. Ragged showed 3 records / 9 fields / 4 max columns, widths 3, 2, 4 and three missing cells. Malformed hid the table with an unterminated quoted field at offset 21; Undo restored Ragged, and Reset restored Inventory. No application console error or root horizontal overflow was observed. Browser extension messages are not application errors.

GitHub showed zero open vulnerability, malware, code-scanning and secret-scanning alerts at verification, one main branch, zero open pull requests and zero open issues. These are observed counts, not a guarantee of absence of vulnerabilities.

## Reproducing evidence

Run `npm test`, then install the pinned development-only test runner as documented in the README and set `CHROMIUM_PATH` to an available Chromium executable before `npm run test:browser`. The harness serves only repository test fixtures on loopback, blocks nonlocal requests and does not need personal data. It tests both draft/apply state separation and restoration via Undo/Reset. It verifies navigation to archive-provided query presets and checks that literal text is not interpreted as HTML or spreadsheet formulas.
