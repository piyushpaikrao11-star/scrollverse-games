# Testing ScrollVerse Games

## Reproduce locally

Use Node.js 24 from the project root. The engine tests have no package dependencies.

```sh
node tests/engines.cjs
```

The browser test uses a temporary profile and an installed Chromium browser. To reproduce with Edge, install the test-only library and run the suite. These commands do not change the game.

```sh
npm install --ignore-scripts --no-save --no-package-lock --no-audit --no-fund playwright-core@1.51.1
node tests/browser.cjs
```

Set BROWSER_CHANNEL to chrome for Google Chrome. In PowerShell use `$env:BROWSER_CHANNEL='chrome'`. PW_PATH may point to an already unpacked Playwright Core module. Screenshots default to test-results/ and are ignored by Git. Use CAPTURE_DIR to select another destination.

## Scope and observations

- The engine suite completes 234 simulated matches across the five games, scenarios, difficulties and supported modes. Bots supply both seats during simulations. Each turn checks that the state can round-trip through JSON and pass the saved-game validator.
- Extra tests cover duplicate letters, invalid words, hint deductions, exhausted guesses, all three case solutions, unopened evidence, investigation ties, blocked movement, range, commander defeat, headquarters, turn limit, resource depletion, insufficient funds and auction bids.
- The browser suite loads index.html offline. It runs five matches to completion using scripted game decisions, then exercises manual seats and UI actions including physical keyboard input, replay, private handoffs, save recovery, full-screen requests, settings, sealed bids and a computer response.
- Width checks at 320, 360, 390, 768 and 820 CSS pixels check document overflow. Desktop captures include a 1920 × 1080 viewport. A malformed saved record should leave the hub usable. Markup-like competitor names and notes must round-trip as text.
- The initial engine and Edge browser suites passed during release preparation. Chrome was used for the updated offline suite. No external AI responses, usage figures or human play counts are inferred from automated matches.

Physical phone behavior, all browser combinations, assistive technology, sound quality, frame rate and long-term competitive balance require further evaluation. A successful local run does not establish the status of GitHub Actions or the public site.
