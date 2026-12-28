# Orbit Rush

**One button. 27 gates. 30 seconds to beat the best run in the room.**

[Play in the browser](https://paulus2024.github.io/orbit-rush/) · [Spectator view](https://paulus2024.github.io/orbit-rush/#scores) · [MIT license](LICENSE)

![Orbit Rush start screen](cover.png)

## Play

Press Space or choose Start run. Tap the play area, click, or press Space once as the white comet enters each green gate. Aim for the dark stripe to double your points. Sound is optional. Each row of nine indicators is one stage.

A hit starts at 100 points and adds 10 for each preceding consecutive hit, up to a base of 200. Early attempts consume a gate. Skipping a gate or missing breaks the streak. Repeated taps during the gap between gates do nothing. A perfect run earns 9,700 points.

Lime means perfect, cyan means hit and pink means missed. Negative offsets mean early. After the first completed run, a gold diamond marks the daily leader’s successful tap on the current gate. The signed split compares your score with theirs at the same gate. Equal scores keep the earlier pilot ahead.

## Run the booth offline

1. Download and extract the repository. On a machine with JDK 17 or later, open a terminal in the project folder and run `java Booth.java`.
2. Open [the local station](http://127.0.0.1:8709/) in a modern browser. Choose **Top 10 → Open second screen**, move that window to a connected display, then return to the arena. Use the same browser profile on one computer with a single active game station.
3. Finish a round, check the spectator score, then choose **Next pilot** or wait 12 seconds. The next run starts with a fresh score. The spectator view also works on the same screen via Top 10.
4. Stop the server with Ctrl+C. To run without Java, open index.html directly for solo play or use a static web server. File URL storage and cross-window behavior vary by browser.

There are no remote dependencies or sign-ins. The loopback server serves only the five game files. Anonymous pilot numbers, scores, splits and successful tap offsets use browser storage. Standings roll over on the local calendar day. Memory-only mode lasts until reload. Scores are intended for a supervised, friendly booth competition. A locally editable scoreboard is unsuitable for prize verification without staff oversight.

## Method

Each stage tightens the timing window, from ±205 to ±160 to ±120 ms. The gate schedule is identical for every pilot. Both drawing and scoring use the same elapsed-time curve so frame rate does not set game speed. The center quarter of each window earns double points. At the end, the median signed offset across successful taps gives the player a concrete adjustment to try on the next run. It includes hardware and browser latency.

## Development and testing

- `engine.js` contains the deterministic simulation. Run `node test.cjs` with Node 18+ for 1,000 simulated runs and boundary tests.
- `arena.js` renders original Canvas scenery, the comet and timing effects. `game.js` handles input, feedback, generated Web Audio effects and local leaderboard events.
- `Booth.java` provides a stable local origin without external dependencies.
- To check a release, complete two rounds with the spectator window visible. Verify a score and split comparison on run two, reload to check persistence, then leave a round idle to verify automatic recovery.

Created for the Event Mini Game category of the Cloud9 x JetBrains hackathon. No third-party game assets or music are included.

## Reproduce the booth checks

Open this folder as an IntelliJ IDEA project and select JDK 17 in Project Structure. The shared **LocalBooth** run configuration starts the game server. **BoothChecks** starts an ephemeral loopback server, compares the served game files byte for byte, checks that other paths are excluded and verifies the server rejects POST. The equivalent terminal commands from the project root are:

```sh
javac -d out Booth.java BoothCheck.java
java -cp out BoothCheck
node test.cjs
```

The optional browser regression test requires Playwright with its bundled Chromium. Run `npm install --no-save --package-lock=false playwright`, `npx playwright install chromium`, then `node browser-test.cjs`. To use an installed Edge browser, set the environment variable `BROWSER_CHANNEL` to `msedge` instead of installing Chromium. By default the test uses the local HTML file. You can point `GAME_URL` at a running booth station instead. It launches a temporary browser profile and advances a simulated clock through 60 rounds and a date change. No test records are added to the actual booth browser.

[JetBrains workflow, inspection limits and test methodology](TOOLING.md)

## Cloud9 booth challenge

An independent fan game for the hackathon. All artwork is original. There are no official logos or Riot game assets.

Finish a run, open **Top 10**, then choose **Download recap · CSV**. The station exports all completed runs for the current local day, including runs outside the top ten. Opening, Pressure and Clutch each contain nine gates. The daily meters show the share of successful gates across all runs, including idle rounds. A run is not a unique visitor. The spectator view shows the same rates without a download button. Export before midnight if you want to keep the day’s recap.

Read the [JetBrains and AI workflow story](AI_SHOWCASE.md) for the IntelliJ plugin, build evidence and instructions. Edit ide/station.html to change the page template. The plugin generates index.html.

## Optional first-play study

[Indonesian participant page](https://paulus2024.github.io/orbit-rush/playtest.html) · Use the HTTPS page in a modern browser. The optional study is separate from the offline Java booth launcher.

The participant opens a fresh run after reading the consent screen. The page records elapsed time from display of the game to start, input method, hits and score in memory. A participant who cannot start can report that after 15 seconds. The page asks for a timing explanation and self-reported assistance. It lets the participant edit and copy a short JSON report. No survey response is posted to a server. Sharing is manual. The study neither reads nor updates the daily leaderboard.

Run `node playtest-test.cjs` with the same Playwright setup as the browser checks to reproduce the automated keyboard and non-start tests. Scripted runs are excluded from any human results.
