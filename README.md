# Crypto Survivor — History Atlas

**[Open the real app →](https://ross0nerii.github.io/crypto-survivor/)** · [Original passport](https://ross0nerii.github.io/crypto-survivor/passport.html)

Independent crypto history research application by Tenitoka Labs. Not a live chain scanner, wallet connection tool, fictional profit generator, or commercial customer deployment. This is a fixed historical edition through December 2026 built as a personal portfolio project with AI-assisted development.

## Product
- **Archive:** 65 editorial milestones from 2009–2026 across six chapters, with original-source links, research context, search, topic/era/subject filters, locally saved reading list, shareable event URLs and CSV export.
- **Market observatory:** 5,110 archived BTC daily closes (2013–2026) and 2,457 ETH Chainlink daily last-valid oracle observations (2020–2026); interactive linear/log charts, exact-date inspection, observed return, high/low, max drawdown, annualized return where applicable, associated milestones and CSV export. Missing days are not filled; chart paths break across absent dates.
- **Compare eras:** six original editorial chapters comparing technological changes and lessons. Per-asset calculated historical returns, drawdown and coverage for each era; incomplete coverage is labeled.
- **Historical time machine:** input an amount, asset, date range and buy fee. Compare equally funded lump-sum and monthly allocation scenarios, inspect every scheduled/actual execution date, and export the complete monthly purchase ledger. This is a historical indicative calculation, not trading advice.
- **Passport:** original optional six-era, 30-event experience; English and Japanese, seven self-reported archetypes, downloadable PNG, native sharing where supported and X composer. Not proof of ownership or participation. Separate from research archive.

## Data and methodology

Sources: [Jon Hodl Bitcoin Price Archive](https://github.com/Jon-Hodl/Bitcoin-Price-Archive) (MIT archive from mempool.space), [Open Prices / FairOnChain](https://fair.deepmining.ch/ethereum) (Chainlink ETH/USD; derived data CC BY-SA 4.0). Both snapshots end Dec 28, 2026; no runtime API calls; no fictional prices. BTC archive close and ETH last valid oracle round are distinct indicative price conventions. See [detailed provenance](docs/market/README.txt) and [reproduction script](scripts/prepare-market.py). ETH data has 83 missing calendar days. This is not a continuous intraday market history, nor a complete list of crypto projects. Attribution of the FairOnChain data: Tovanich et al., SoK: Unified Blockchain Data Structure, BCCA 2025, [DOI](https://doi.org/10.1109/BCCA66705.2025.11229695). Derived ETH series distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Market return = closing/last observed price divided by first observed price minus 1. Drawdown = worst subsequent observed price divided by prior running maximum minus 1. Annualized return uses 365.2425 days and only reports for spans ≥365 days. Month- and year-precision event dates do not receive invented event-day prices.

Simulation uses equal total starting capital. Monthly budget splits evenly between the start date and first of all subsequent included months. Each slice uses next data point within seven days; otherwise remains as cash. Lump sum uses the first coverage point, ending value uses the last (within seven days of endpoints). Buy fees apply to each purchase. Selling fees, tax, slippage, staking, interest and execution guarantees are excluded. Results are not forecasts.

## Architecture / run locally

Static HTML, CSS, ES modules, SVG charts, localStorage and CSV; no backend, account, wallet, analytics, third-party runtime dependency, or API credential. Site hosting itself is GitHub Pages. Historical datasets are bundled. External source links and share composer are opened only by an explicit action.

```bash
npm test                        # deterministic tests
npm start                       # http://localhost:8080
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install --with-deps chromium webkit
npm run test:browser            # in another terminal, with npm start running
```

- `docs/index.html`, `atlas.mjs`, `atlas.css`: researcher UI
- `docs/archive-data.mjs` / `data.mjs`: 65-event archival edition and original 30-event passport
- `docs/research-core.mjs`: pure date, market, archive and simulation calculations
- `docs/market/`: source-attributed historical CSV files.
- `docs/passport.html`, `app.mjs`, `art.mjs`, `core.mjs`: original passport
- `test/`, `e2e/`: unit and browser coverage. Browser tests gate external network requests and verify local flows.
- `.github/workflows/ci.yml`: Node tests and Chromium/WebKit browser automation.

Mobile viewport test automation is not a physical iPhone test. The atlas UI is English; original passport is bilingual. All inputs are local, and saved archive bookmarks are separated from passport choices. No clear-wallet data is requested or stored.

## Limitations
Historical edition, not live financial data; no promises of market coverage past the snapshot, commercial production uptime, virality, or future returns. Browser storage can be unavailable or cleared. Native OS sharing varies by environment. External sources and GitHub hosting may change. The historical data's licenses are documented separately from the original application code.
