# ScrollVerse Games

Five browser games for solo play, same-device competition and human versus AI matches. Each game runs its own rules locally. You can play through a whole match without a network connection or an API key.

![ScrollVerse game selection showing all five games](shots/home-hd.jpg)

## Quick start

Download the playable ZIP from [Releases](https://github.com/piyushpaikrao11-star/scrollverse-games/releases) or use a source checkout. Extract the archive, keep the directories together and open **index.html**. On Windows you can also double-click **Play ScrollVerse.cmd**.

A clone works without a build step.

```sh
git clone https://github.com/piyushpaikrao11-star/scrollverse-games.git
cd scrollverse-games
```

Open index.html in a modern desktop browser. For a local HTTP origin, run `python -m http.server 8000 --bind 127.0.0.1` from the checkout and visit [localhost](http://127.0.0.1:8000). The hosted version requires connectivity to load its files. Download a copy for offline use.

## Choose a game

| Game | First decision | Goal |
| --- | --- | --- |
| [Decode](shots/decode.jpg) | Try a word using the physical or on-screen keyboard | Solve it with the fewest guesses and hints |
| [Blackfile](shots/blackfile.jpg) | Interview a suspect or open a record | Identify the culprit, motive and decisive evidence |
| [Checkmate](shots/checkmate.jpg) | Select a blue unit and move or attack | Capture headquarters or eliminate the commander |
| [The Last 72](shots/survival.jpg) | Spend your starting credits on equipment | Survive three days with resources to spare |
| [Tycoon](shots/tycoon.jpg) | Buy a business or hold cash | Finish with the highest net worth |

| A private investigation | A tactical turn |
| --- | --- |
| ![Blackfile suspect and evidence panels](shots/blackfile.jpg) | ![Checkmate map with possible moves highlighted](shots/checkmate.jpg) |

[Match setup](shots/setup.jpg) · [Mobile board](shots/checkmate-mobile.jpg) · [Example result](shots/victory.jpg)

## Play and record

1. Choose a cover, select the mode and enter competitor names. Choose difficulty and scenario. Read the game rules using the book icon.
2. Use the camera button during play to request full screen and hide navigation. The gear menu offers a timer, reduced motion, music and effects. The speaker mutes everything. The timer counts active screen time. It does not limit turns. Recording layout can also be switched on in settings independently of browser full screen. Capture video with your own recorder.
3. For local play, pass the device at the private turn screen. A computer competitor acts locally. For external AI, use Copy state, paste it in a separate conversation and enter the chosen action. Use separate conversations for opponents. Checkmate is public. In Tycoon, worth is public while trades and bids remain sealed until both sides commit. Decode, Blackfile and survival use independent runs. Keep the other competitor away from the display during private turns.
4. Results show both histories. Copy summary exports the result. Replay uses the same configuration with fresh randomisation where applicable. Leaving via the back arrow abandons a match after confirmation. Closing the tab preserves the last saved action for Resume.
5. Records and preferences use browser local storage. Use the same browser profile and file location. Private windows and some file URL policies can disable persistence. Scores are local and editable through developer tools. This is a trust-based local game. Reset local data erases this platform's records in the current storage area.

## Rules

Match scores come from the engines. Draws stand if the specified tie-breakers are exhausted. Solo games report performance without a competitive win. Checkmate always needs two sides. Difficulty in Checkmate affects the local computer only.

### Decode

Guess a dictionary word in six attempts. Green = exact (2), gold = misplaced (1), slate = absent or extra (0). Exact letters count first. Reveal up to two positions. Solve for 100 minus 10 per earlier guess and 15 per hint. Failure earns zero. Both sides play the same word privately. Highest total wins. Easy, medium and hard use 4, 5 and 6 letters respectively.

### Blackfile

Read the briefing and timeline. Spend one point per interview or record. Find the culprit (60), motive (20) and the strongest direct proof of the act (20). Submit one accusation using an opened record. Keep at least one point for evidence. More unspent points break ties. Easy gives 10 investigation points, medium 8 and hard 6.

### Checkmate

Blue opens at D8, red at E1. One move OR attack per turn. Select a unit then a blue destination or red target. Distances count horizontal and vertical steps. Water and units block movement. Attacks ignore intervening terrain and units. Damage = attack minus defence, minimum 1. Forest adds one defence, hill adds one attack. Enter enemy HQ or eliminate their commander to win immediately. After 60 turns compare remaining HP, equal HP draws. Unit stats in HP / move / attack / range / defence order. Infantry 8/2/4/1/1 • Cavalry 9/3/4/1/1 • Archer 6/2/3/3/0 • Guardian 12/1/4/1/2 • Commander 10/2/5/1/1 Two armies required. Difficulty changes computer tactics only.

### The Last 72

Spend up to 100 credits before departure. Each action advances six hours. Displayed changes include consumption. Use consumables before acting for +35 each. Shelter protects rest in hazards and a compass improves route events. Each empty need costs 16 health after each action. Zero health ends a run. Rank by hours, then health, then total other bars plus 10 per unused consumable. Fictional simulation. Higher difficulty raises consumption. Both players face the same sequence.

### Tycoon

One trade per round. Buy or sell one unit at its displayed value, or hold. After trading, every unit pays income less costs. News changes values before decisions. Every third round is a sealed auction for one extra lot. Bid in $1,000 steps from the reserve up to cash, or pass. Highest bid pays its bid, ties cancel. Solo bids at reserve or higher win. Highest cash plus portfolio wins. Difficulty increases price swings. All currency is fictional.

## Contents

- 40,599 dictionary entries and 192 curated answers across four categories. Multiple English variants and uncommon words can be valid guesses. Hints appear in lower case on the input row.
- Three fictional investigations with four suspects and eight documents each. Interviews and evidence cost one point each. No case depends on random guilt.
- Two rotationally symmetric battlefields. Coordinates begin at A1 in the top left. Water and figures block movement. Attacks use Manhattan distance.
- Three fictional survival settings, each with twelve events and five equipment types. The event order is seeded once per match. Final numeric leaderboard score is completed six-hour steps × 100,000 + health × 500 + reserves. The result panel shows the readable components.
- Six fictional business assets. The risk tier sets the normal absolute size of a market move at 10%, 15% or 25%. Medium and hard multiply that by 1.2 and 1.4. Values round to the nearest thousand and have a $5,000 floor. Growth and bear cycles change the chance of favourable news to 70% and 30%. All businesses and currencies are fictional.

Home statistics count the first seat in competitive matches for wins and win rate. Leaderboards group by exact name and game across settings. Computer decisions use local heuristics. There is no live AI, financial service or recording engine.

## Architecture

The site uses classic browser scripts so a downloaded copy works from a file URL. It has no backend, analytics, third-party runtime dependency or embedded AI service.

| Component | Responsibility |
| --- | --- |
| index.html and style.css | Entry point, responsive layouts, motion and recording presentation |
| core.js and app.js | Shared controls, match lifecycle, Web Audio and rendering |
| storage.js | Local preferences, saved game validation and history |
| games/ | Five independent rule sets, decision strategies, scenarios and views |
| art/ and words.js | Local visuals and dictionary |
| tests/ | Seeded engine simulations and offline browser workflows |
| scripts/site.cjs | Copies runtime files and licence notices into dist/site for GitHub Pages |

## Development

Use Node.js 24 for the tests. Run `node tests/engines.cjs` for the dependency-free suite. See [browser instructions and coverage](TESTS.md) for the UI suite. Pull requests run tests. The Pages job deploys verified main branch builds only in the project repository after GitHub Pages is enabled.

Read the [contribution guide](CONTRIBUTING.md), [security policy](SECURITY.md) and [changelog](CHANGELOG.md). The games were developed with Codex assistance and use generated artwork. The code and project contributions are distributed under the [MIT licence](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) and the [asset register](ASSETS.md) for the dictionary, imagery and audio.
