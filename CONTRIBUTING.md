# Contributing to ScrollVerse Games

Start with a game you can play locally. Open index.html and reproduce the behavior before changing it. For a bug report, include the game, scenario, mode, difficulty, browser, viewport and shortest sequence that reproduces the issue. Remove player names and private notes from screenshots. Follow [SECURITY.md](SECURITY.md) for sensitive reports.

## Pull requests

1. Fork the project and branch from main. Keep one rule or interface change per pull request.
2. Preserve offline play. Keep scenario data and legal actions in the relevant games/ module. Bots may use public clues and their own history. Keep hidden answers, opponent orders and unopened evidence out of copied state.
3. Add a reproducible test for the behavior. Run `node tests/engines.cjs` and the [browser checks](TESTS.md). For interface changes include narrow and wide screenshots and check reduced motion.
4. Document scoring changes. Describe what changed, what you tested and any remaining trade-offs. Include the source, creator and redistribution terms for new assets.

Submit only material you have permission to distribute under the project licence. Keep dependencies small and explain any new network requirement. Do not commit credentials, browser profiles, local saves or temporary captures.
