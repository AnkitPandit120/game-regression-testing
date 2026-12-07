---
name: game-regression-testing
description: Reproduce and verify gameplay bugs with repeatable inputs, before-and-after assertions, and pull request evidence. Use when testing a game fix, replaying a Phaser or other browser game regression, or checking an existing Godot, Unity, or Unreal gameplay test harness.
---

# Game Regression Testing

Replay the same gameplay scenario on the baseline and candidate builds. Use the project's existing test harness where possible.

1. Identify the engine, affected scene, baseline, and candidate. Confirm the build identities from runtime metadata or the exact source revisions used to build them. Record supplied labels separately from confirmed identities. If only one build is available, run the check there and report the result as single-build evidence.
2. Define one observable assertion and the point at which you will measure it. For example, immediately after a second jump press in the same airborne interval, the accepted-jump count is still one. Prefer game state exposed by a supported debug or test interface.
3. Fix the starting state and input sequence. Reset the scene or session, then check the relevant preconditions before replaying inputs. Use simulation ticks, a seed, or a checkpoint when the harness supports them. Verify input delivery independently of the gameplay rule when the harness exposes both signals.
4. Run the same assertion against both builds. Record the expected and observed values or the stage that prevented measurement. For intermittent behavior, run a bounded series with the same seeds or conditions on both builds and report matches, mismatches, and invalid attempts. If valid runs disagree, report the counts and identify the conditions needed for any narrower conclusion.

| Comparable evidence | Verdict |
| --- | --- |
| Baseline reproduces the reported mismatch and candidate matches the expected result under the stated conditions | Regression verified |
| Both builds yield valid measurements and the comparison does not demonstrate the fix | Regression not verified |
| A build is unavailable, the harness cannot confirm preconditions or measure the result, or inconsistent attempts prevent a reliable comparison | Unable to verify |

Read [browser gameplay checks](references/browser-gameplay.md) when testing Phaser or another browser game. For Godot, Unity, or Unreal, use the project's test harness and record the engine version. Label source-only findings as source review.

Report the exact rerun command, confirmed revisions or available build labels, relevant seed or fixture, expected and observed values, and verdict. Link the runnable test and any existing logs, traces, or captures. Screenshots can illustrate the observed state.
