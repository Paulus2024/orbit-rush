# How a booth question became an IntelliJ build step

After a round of Orbit Rush, a fan sees how they did. A booth host has a different question. Where are people missing the most gates today? A list of high scores can't answer it. We added a daily recap for the three stages, along with a CSV the host can take away when the event ends.

[Play the game](https://paulus2024.github.io/orbit-rush/) · [Feature commit](https://github.com/Paulus2024/orbit-rush/commit/1e727cbe13f8499b58ea305937118a8fe9109833) · [Build output](ide/build-result.txt)

## What Codex did

We used standalone Codex to write and revise the plugin, the browser logic and the tests. We did not use Junie, JetBrains Air or a Codex session embedded in the IDE. Early in the project we used IntelliJ mainly for formatting and inspection. For the new feature we wanted a development step that produced part of the working game.

## What ran inside IntelliJ IDEA

We built a small project-specific plugin for IntelliJ IDEA Community 2025.2.4. Its [application starter](ide/BoothBuilder.java) runs in a separate, headless IDEA process. We invoked it from PowerShell. The [template](ide/station.html) has a slot on the leaderboard. IDEA's Program Structure Interface (PSI) parses that page, and a write command replaces the slot with a new HTML subtree containing three labeled progress meters, a run count and an export button.

The builder checks for duplicate IDs in the template, requires the slot to be a direct child of the scoreboard and counts the meters before writing [index.html](index.html). This catches a misplaced slot even if the template still looks like valid HTML. We commit the generated page so a venue laptop does not need the IDE.

The [game](game.js) calculates rates in the browser. Each increase in cumulative points means one hit, even when a perfect hit doubles the points. Nine gates per stage give us a denominator of nine times the number of completed runs. This lets the feature work with the earlier score records. The export contains a pilot number, score and hit counts. It excludes names and raw timing traces.

## What failed and what we checked

Our first launch failed during startup. We isolated the IDE configuration, corrected Windows path handling and used a headless launch. The plugin then generated the panel twice with byte-identical output on our machine. The earlier combined Java inspection still had a JDK configuration issue, documented in [TOOLING.md](TOOLING.md). The plugin build is independent of that inspection.

In the [browser test](browser-test.cjs), one scripted hit in the opening stage must show 11% on the spectator screen and one hit in the exported CSV. We also check that the export is hidden from spectators and disabled after a day change. These checks passed in Edge. They verify the feature, not whether a first-time visitor understands the game.

## Reproduce the build

Use Windows PowerShell 7, a JDK with jar.exe on PATH and IntelliJ IDEA Community 2025.2.4 for Windows with its bundled runtime. Run from a clean checkout in a short ASCII-only path. The plugin targets build 252 and uses a version-specific application starter API. The build overwrites index.html.

```powershell
./ide/build.ps1 -IdeaHome 'C:\Tools\ideaIC-2025.2.4'
git diff --ignore-space-at-eol -- index.html
```

The script packages the plugin and stores its IDE profile under the ignored out/booth directory. The build log excerpt and SHA-256 in the repository refer to our local copy. Git line-ending conversion can change the raw hash. To see the result without building, finish a run and open **Top 10 → Download recap · CSV** on the station.
