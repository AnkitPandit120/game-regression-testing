# Browser gameplay checks

Use the project's browser runner. When serving both builds locally, give them separate origins and fresh browser contexts so cached assets, saves, and service workers from one run cannot affect the other. If the scenario requires a returning player, seed the same save or storage fixture in both contexts. Load the same level with equivalent settings and wait for the game's scene-ready signal or a measurable starting state.

Send keyboard, pointer, or gamepad input through the layer used by players. Focus the gameplay surface if the game depends on focus. Advance simulation ticks through the project's test interface when available. If there is no controlled clock, wait for an observable gameplay condition with a timeout, such as the player entering the airborne state. A narrow test-only counter or snapshot can expose a missing observation. Keep new instrumentation out of production builds.

For example, confirm the player starts grounded, press Space, and check that the game received the input. Advance eight ticks and confirm the player is airborne with one accepted jump. Press Space again, confirm delivery, and read the accepted-jump count before landing can reset it. A count of two reproduces the bug. A count of one matches the expected behavior. A second press with unconfirmed delivery leaves this comparison unverified.

Retain logs or a trace when startup, input delivery, or measurement fails. Capture screenshots after reading the outcome when possible, and record any capture failure separately. The [Phaser example](https://github.com/AnkitPandit120/game-regression-testing) includes a runnable test and sample report.
