# Crypto Survivor · History leaves a mark

**[Open the live site](https://ross0nerii.github.io/crypto-survivor/)** · [TENITOKA Labs on X](https://x.com/tenitoka_eth)

![Crypto Survivor cover](docs/social.png)

A working, browser-only historical reflection and collectible passport generator. Revisit **30 curated events across six eras (2009–2026)**, mark the milestones you remember following as they happened, and obtain an exportable personal passport. No wallet, account, API key, external JavaScript, or data server is required.

## Product
- Six interactive chapters and a separately browsable archive, covering Bitcoin, Ethereum, Solana, Polygon, BNB Chain, Optimism, Arbitrum, Base, ZKsync, stablecoins, NFTs, market events and crises.
- Primary-source link on every event, original editorial summaries, English and Japanese interfaces.
- Seven archetypes determined locally; earliest selected event, marked moments, and six unique collectible stamps. Mark, unmark, navigate, edit, clear, restart, resume after reload.
- Original 1200×900 canvas PNG; share a file through the system share sheet when available, download, copy share text, or open a prefilled X composer. Sharing is optional, never a gate. X composer shares text and site link; attach the downloaded PNG manually if native file sharing is unavailable.
- Responsive layout, keyboard focus, large touch targets, reduced-motion support. No third-party analytics, cookies, advertising, wallet-signing or live price feeds. Local storage remembers selections only on your browser. GitHub Pages serves static assets and has its own hosting privacy policy.

## Methodology and limits
Selections are self-reported memories, not proof of on-chain transactions, holdings, financial loss, expertise, or an individual's start date. Archetype is the theme with the largest fraction of marked events out of available events in that theme. Ties are *Across the Ages*, no selections *New Explorer*. This design avoids bias toward themes with more cards. No global ranking or fabricated percentile. Dates are event dates, with year/month precision where relevant. The edition is fixed to December 2026 and is deliberately curated rather than an exhaustive history of every blockchain. Linked third-party sources can change independently; all essential content and passport generation remain available.

## Run locally
Requires Node 20+ and Python 3 for tests and static serving. No runtime npm dependencies or build step.
```sh
npm test
npm start
# open http://127.0.0.1:8080/
```
For browser tests (development only):
```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install --with-deps chromium webkit
npm run test:browser
```
CI runs unit tests and Chromium/WebKit E2E at 1440, 390 and 320 px with external requests blocked, verifies every archetype and real PNG dimensions, navigation, persistence, language, copy and restart. WebKit desktop/mobile-viewport emulation is not a physical iPhone test.

## Architecture
- `docs/data.mjs`: dated historical content, sources, themes, era and archetype definitions
- `docs/core.mjs`: pure state transitions, validation, storage, classification, sharing text
- `docs/art.mjs`: original SVG sigils and Canvas passport renderer
- `docs/app.mjs`: UI, localization, archive, navigation and export
- `docs/styles.css`: responsive design system
- `test/`, `e2e/`: deterministic regression and user-flow tests
- GitHub Pages from `main /docs`. No backend or secrets.

## Design direction
Inspired by the personal story format of Spotify Wrapped, editorial publication layouts and physical archive stamps. All graphic assets are original geometric art made for this project; no historical photography, product screenshots or third-party marks are reused. The comparison is a design reference, not a claim of equivalent reach or awards. This is a personal portfolio project, not an investment recommendation or commercial client deployment.
