# BOTARENA · NEXUS V3 CHAMPIONSHIP EDITION

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/hoohtenano/nexus/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/hoohtenano/nexus/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

**Every bid is a battle. Every decision matters.**

[Make.fun](https://make.fun/) · A local strategy game about spending scarce capacity across two sealed auctions.

## Play

Open **game/index.html** directly in desktop Chrome. No server, build, sign-in or network access is needed. The badges above are only used on GitHub. A demo opens at order 11 with both bids revealed. Press Play to continue, restart for order 1, or choose two bots and a seed and start a new duel. Space toggles playback, left and right step, and R restarts when focus is outside controls. Drag the slider to jump. Sound defaults off. Speed, sound and up to 50 recent configurations persist where local storage is available.

1. Each leg starts with 24 capacity each. There are 30 orders with independent uniform loads 1–5 and price ceilings 8–28. No bot sees the future, the rival's capacity or either sealed offer.
2. Delivery costs three points per unit. Offer an integer strictly above cost and at most the ceiling, or pass. An unaffordable load cannot win. The lowest eligible offer wins, with ties awarded to seat 1. No eligible offer leaves the load unclaimed.
3. Only the winner consumes the load and earns its own price minus cost. Scores accumulate across both legs. The order stream repeats with fresh capacity and reversed seats. Equal totals draw.

## Interface

Open the question mark for the rules and keyboard shortcuts. Bot guide lists the nine strategies. Editing duel setup or a hypothetical bid pauses playback. Hover over the played part of the chart to read both scores at an order. On narrow screens, the replay timeline uses one row per leg. The standings table can scroll sideways.

After building, run `node standalone.mjs` to create a single offline HTML file with the game, styles and portrait atlas embedded. Local file storage can differ by path. Export important replays before switching files.

## Analyze

- **Replay Lab** opens from the auction feed, league, version comparison or history. The 60 bars encode profit, with a minimum height for zero. Choose a bar to inspect bids and capacities. Leave the alternative price blank to pass. This runs a separate simulation from the original seed with that one override. The final difference measures the opportunity cost under that scenario.
- **Global League** plays every unordered pair once per seed, two legs per duel. A win earns three league points and a draw one. Ties in rank use total profit then name. The matrix counts row wins against each column. Click to filter match history.
- **Strategy Evolution** compares Nexus I and II by default. Each plays three shared opponents over the same seeds, always starting in seat 1. Additional seeds append -2, -3 and so on. A change is a difference in winner, profit or tie status. Improved and regressed refer to the focal player's immediate profit. Inspect X or Y at that order, then return via the navigation. Win rate differences use percentage points.
- **Developer Hub** exports the selected match and verifies imported records. Stress tests show aggregate profit per seed and population standard deviation. DNA measures mean discount as a fraction of available margin, profit per spent unit divided by the maximum 25, unused capacity fraction, passes among feasible loads, absolute early vs late discount difference, and one minus coefficient of variation floored at zero. Empty offer groups have zero mean discount.

## Championship workflow

Open **Evolution → Strategy Laboratory**. Choose the same bot twice for a controlled experiment, change Y, then release the slider. Both sides keep the same order sequences, opponents and seats. Compare applies an edited seed or run count. Use Play X/Y for a single chosen opponent. Save stores up to 40 numbered configurations on this device. Load a version on either side. Reset restores that side to the default parameters. JSON exports settings or all paired results. The opponent and seed chart labels open the first changed outcome for that group.

- Price risk changes the base bid by up to 40% of available margin, rounded and clamped to a legal price. Space reserve sets an additional acceptance threshold from zero at 50 to twice modeled opportunity cost at 100. Min profit sets an absolute minimum. A strategic pass stays a pass.
- The paired table counts orders won across both legs. Average bid excludes passes. Variance uses population scores across duels. League P/u measures total profit per used unit and SD is population standard deviation in points. League jobs yield between seeds and stop if you leave the page. JSON contains the matches behind the ranking.
- **Replay** shows a frozen decision record. Click a leg total to switch to the same load in the other leg. Toggle Running score to see remaining capacity. A diamond marks a new leader after the first event. Open View inputs for model details. Verify ×5 regenerates and compares the entire canonical log five times. Export JSON includes the full hash and decision history. Developer imports these files, including legacy schema 1 with the original strategies. Starting a fresh match uses V3. The original remains in history.
- To try examples, run the championship test and import a file in out/examples via Developer. NEXUS-29 shows the opening duel, FINAL a tuned Oracle, and LEGACY the prior format.

## Add a strategy

In src/bots.ts before the names list, add a new version with a unique, short trusted name. Use plain letters, numbers and spaces. The generator only calls strategies on feasible orders. A pure function receives frozen {size, ceiling, capacity, left} with the number of orders left including the current one. Its second argument returns the next deterministic random fraction. A pass is null.

```js
registerBot('Courier', 'Small loads', 'Efficient but misses large orders',
  ({size, ceiling, capacity, left}, random) => {
    const price = 3 * size + 1
    return size <= 2 && size <= capacity && price <= ceiling ? price : null
  })
```

Use a new identity for each behavior change. Never use globals, the clock or Math.random. These are trusted local functions, with no sandbox for third-party code. JSON import cannot register bots. Nexus I reserves two points per unit plus pressure, dropping the reserve in the last five orders. Nexus II computes V(t,c) over remaining loads and capacity by backward induction. It compares holding space with bidding for each uniform load and ceiling. For margin m and available margin M, estimated win probability is 1 − 0.91m/(M+1). It maximizes positive expected incremental profit after subtracting the continuation value lost if awarded. This is a modeling assumption, independent of the rival and actual generated orders.

## Model assumptions

The V3 dispatcher in src/bots.ts retains the original registered functions for legacy imports. New registered names use their function as the base quote. Feasible orders are priced using only current load, ceiling, own capacity, time left and deterministic randomness. Oracle and Nexus II also use prior own offers and fills within this leg, information recoverable from their own capacity changes. Smoothed fill rate is (fills + 2) / (offers + 4). Oracle adjusts price directly, while Nexus II adjusts a dynamic bid after three offers. No rival price, rival capacity, seat, future order, score or previous leg history is used.

Pressure is orders left divided by orders left plus own capacity. The inspector shows a common estimated win probability times margin before deducting opportunity cost, with loss risk equal to one minus that probability. These are model estimates, not measured win frequencies. Opportunity cost is the dynamic table value of retaining the load's capacity for subsequent tasks. What If replaces a single offer and replays later decisions with updated capacity and fill history. Its output never enters the original log.

## Replay format and architecture

src/duel.ts contains the pure simulation and verification. src/analytics.ts builds paired trials and standings. src/art.ts draws the SVG interface and selects portraits from the AI-generated local atlas in game/assets/roster.png. src/app.ts handles storage, controls, optional Web Audio and rendering. The committed game/*.js files are classic scripts generated from TypeScript for local-file compatibility. There are no runtime packages.

Schema 3, delivery-1.0 logs include the seed, ordered identities and versions, all 60 events (zero-based player and order indices, winner −1 for unclaimed), leg scores, totals, winner and hash. Orders use a 32-bit FNV-style seed fold over UTF-16 code units and Mulberry32. Bot streams are keyed separately by seed, identity and order within the leg. No clock or playback state enters a record. The SHA-256 input is compact UTF-8 JSON with recursively sorted object keys and preserved array order, excluding the hash field. The UI displays the first 12 hexadecimal characters. Import reruns the entire duel, checks the full canonical record and rejects unknown identities, versions, fields or altered events. This verifies consistency, not authorship.

## Rebuild and test

Use Node.js 22.23.4 or compatible recent Node 22. From the repository root run

```sh
node build.mjs
node tests/engine.mjs
node tests/championship.mjs
# Browser QA uses Playwright and installed Chrome as development tools
node tests/browser.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The browser test uses an offline context at 1280 × 990. With QA_DIR pointing to a tooling directory containing Playwright and @sparticuz/chromium, it uses that local Chromium instead. The program defaults to /output and copies game and screenshots before generating dossier.json with the unchanged kit vendor library. Game code and original artwork are MIT licensed. The vendored helper retains its original notices.
