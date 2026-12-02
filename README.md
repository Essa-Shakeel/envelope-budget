# Envelope Budget

The cash-envelope method, digital. Log spending and watch each envelope empty.

**Live demo: [essa-shakeel.github.io/envelope-budget/](https://essa-shakeel.github.io/envelope-budget/)**

[![Envelope Budget screenshot](assets/preview.png)](https://essa-shakeel.github.io/envelope-budget/)

[![tests](https://github.com/Essa-Shakeel/envelope-budget/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/envelope-budget/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #2 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Budgeting & Cash Flow.

## Features

- Create envelopes with a monthly amount and log each spend against one
- Every envelope shows spent, remaining and a progress bar
- Overspent envelopes are flagged and shown as negative balances
- Start new month with optional carry-forward of unspent and overspent balances
- Saves everything in your browser, nothing is sent anywhere

## How it works

Remaining money is `budget + carry - spent`. The bar fills as `spent / (budget + carry)`. Starting a new month with carry-forward sets each envelope's carry to its remaining balance, which is negative if it was overspent.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/envelope-budget.git
cd envelope-budget
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
