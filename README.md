# Game Regression Testing

An Agent Skill for **game regression testing, gameplay bug reproduction, and Phaser playtesting**. Run the same game inputs before and after a fix and capture a pull request report that shows what changed.

**Try the [playable Phaser demo](https://ankitpandit120.github.io/game-regression-testing/).** Press Space twice without landing. The buggy build accepts two jumps. The fixed build accepts one.

[Skills.sh listing](https://skills.sh/ankitpandit120/game-regression-testing/game-regression-testing) · [Demo proof downloads](https://github.com/AnkitPandit120/game-regression-testing/releases/tag/v0.1.0) · [Phaser playtesting walkthrough](https://dev.to/techsfc/playtest-a-phaser-regression-with-the-same-inputs-on-two-builds-3i6m)

## Install the skill

```sh
npx skills add AnkitPandit120/game-regression-testing --skill game-regression-testing
```

Use the same SKILL.md in agents that implement the Agent Skills format. To target Codex, Claude Code, and Cursor:

```sh
npx skills add AnkitPandit120/game-regression-testing --skill game-regression-testing --agent codex claude-code cursor
```

Example request: “Use Game Regression Testing to prove the player cannot jump again while airborne. Run the same input on both commits, capture the actual jump count, and give me a PR report.”

### Install through the Claude Code marketplace

```sh
claude plugin marketplace add AnkitPandit120/game-regression-testing
claude plugin install game-regression-testing@game-regression-testing
```

## Run the proof locally

Tested with Node 22+, Phaser 4.2.1, and Chromium.

```sh
npm ci
npx bug-to-test install-browser
npm run demo
npm test
```

The demo sends two actual keyboard inputs through Phaser. A test-only clock controls the eight simulation steps between presses. [Bug to Test](https://github.com/AnkitPandit120/bug-to-test) runs the same test on both origins in fresh browser contexts and writes `proof/report.md`, `proof/report.json`, and screenshots. To repeat, give `npm run demo -- --output another-proof` a fresh destination.

| Result | What it means |
| --- | --- |
| Verified | The intended assertion measured a mismatch on the baseline and a match on the candidate. |
| Regression not verified | Both sides produced a measurement and the pair did not show a fix. |
| Unable to verify | A build, browser, input, or observer failed before a comparable measurement. |

The packaged demo uses two intentional variants of one original scene. For a real fix, the skill asks the agent to identify the exact revisions tested. The native-engine guidance uses the project's own harness. The bundled demo and automated engine coverage are for Phaser.

## Frequently asked questions

**What is gameplay regression testing?** Run the same gameplay assertion on two builds to see whether a bug was reproduced and fixed. Keep the input sequence, starting state, and expected outcome comparable.

**Does the skill work with Godot, Unity, or Unreal?** The skill guides agents through existing native engine tests. The included runnable demo is for Phaser and Chromium.

**Can I use the report in a pull request?** Yes. Keep the Markdown report, JSON, and screenshots together, then link them alongside the exact command and revision IDs.

## License

MIT. The demo redistributes Phaser under its included license. The skill is an independent project inspired by the discovery model of [Awesome Gamedev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills).
