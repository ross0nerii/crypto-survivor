# Crypto Survivor — Survival Simulator & History Atlas

**[Play the Survival Simulator →](https://ross0nerii.github.io/crypto-survivor/replay.html)** · [History Atlas](https://ross0nerii.github.io/crypto-survivor/) · [Original passport](https://ross0nerii.github.io/crypto-survivor/passport.html)

Independent crypto history research application by Tenitoka Labs. Not a live chain scanner, wallet connection tool, fictional profit generator, or commercial customer deployment. This is a fixed historical edition through December 2026 built as a personal portfolio project with AI-assisted development.

## Product
- **Survival Simulator:** replay thirteen real historical BTC/ETH market windows (2014–2026), a fixed daily UTC challenge, or a deterministic random window. Start with virtual cash; reveal recorded prices one, seven or thirty observations at a time; buy or sell fractions of the available position. Blind mode hides date, asset, absolute price and event feed until completion. Story mode releases sourced archive headlines and eight additional exact-date crisis notes after their documented dates (approximate month/year events at period end). Compare equity, return, fees and observed max drawdown with an equally funded buy-and-hold benchmark. Inspect price/equity charts, export every simulated trade as CSV, download a shareable PNG, share a link that reproduces the same challenge and settings, save a run and local history. No registration, wallet, live order, leverage, global leaderboard or verified score. Daily challenges are repeatable and offline, with a consistent $10,000 and 0.1% simulated fee, but no server-side anti-cheat. The data is not live, and a single replay is not evidence of profitable trading skill.
- **Archive:** 65 editorial milestones from 2009–2026 across six chapters, with original-source links, research context, search, topic/era/subject filters, locally saved reading list, shareable event URLs and CSV export.
- **Market observatory:** 5,110 archived BTC daily closes (2013–2026) and 2,457 ETH Chainlink daily last-valid oracle observations (2020–2026); interactive linear/log charts, exact-date inspection, observed return, high/low, max drawdown, annualized return where applicable, associated milestones and CSV export. Missing days are not filled; chart paths break across absent dates.
- **Compare eras:** six original editorial chapters comparing technological changes and lessons. Per-asset calculated historical returns, drawdown and coverage for each era; incomplete coverage is labeled.
- **Historical time machine:** input an amount, asset, date range and buy fee. Compare equally funded lump-sum and monthly allocation scenarios, inspect every scheduled/actual execution date, and export the complete monthly purchase ledger. This is a historical indicative calculation, not trading advice.
- **Passport:** original optional six-era, 30-event experience; English and Japanese, seven self-reported archetypes, downloadable PNG, native sharing where supported and X composer. Not proof of ownership or participation. Separate from research archive.

## Data and methodology

Sources: [Jon Hodl Bitcoin Price Archive](https://github.com/Jon-Hodl/Bitcoin-Price-Archive) (MIT archive from mempool.space), [Open Prices / FairOnChain](https://fair.deepmining.ch/ethereum) (Chainlink ETH/USD; derived data CC BY-SA 4.0). Both snapshots end Dec 28, 2026; no runtime API calls; no fictional prices. BTC archive close and ETH last valid oracle round are distinct indicative price conventions. See [detailed provenance](docs/market/README.txt) and [reproduction script](scripts/prepare-market.py). ETH data has 83 missing calendar days. This is not a continuous intraday market history, nor a complete list of crypto projects. Attribution of the FairOnChain data: Tovanich et al., SoK: Unified Blockchain Data Structure, BCCA 2025, [DOI](https://doi.org/10.1109/BCCA66705.2025.11229695). Derived ETH series distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Market return = closing/last observed price divided by first observed price minus 1. Drawdown = worst subsequent observed price divided by prior running maximum minus 1. Annualized return uses 365.2425 days and only reports for spans ≥365 days. Month- and year-precision event dates do not receive invented event-day prices.

Simulation uses equal total starting capital. Monthly budget splits evenly between the start date and first of all subsequent included months. Each slice uses next data point within seven days; otherwise remains as cash. Lump sum uses the first coverage point, ending value uses the last (within seven days of endpoints). Buy fees apply to each purchase. Selling fees, tax, slippage, staking, interest and execution guarantees are excluded. Results are not forecasts.

Replay methodology: one simulated market trade per observed reference price, including a configurable fee. Buys spend a fraction of available cash, sells dispose of a fraction of held units. Buy-and-hold buys once at the first observation with the same fee. Equity is marked at revealed prices, no forced exit/sell fee, no taxes, order-book execution, slippage, liquidation, borrowing or cash interest. Missing observations are never invented, and historical event links are descriptive, not causal. Named windows overlap intentionally; randomly sampled windows are not a statistical out-of-sample test. Results are educational.

## Architecture / run locally

Static HTML, CSS, ES modules, SVG charts, localStorage and CSV; no backend, account, wallet, analytics, third-party runtime dependency, or API credential. Site hosting itself is GitHub Pages. Historical datasets are bundled. External source links and share composer are opened only by an explicit action.

```bash
npm test                        # deterministic tests
npm start                       # http://localhost:8080
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install --with-deps chromium webkit
npm run test:browser            # in another terminal, with npm start running
```

- `docs/replay.html`, `replay.css`, `replay.mjs`, `replay-core.mjs`: simulation UI and deterministic engine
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
