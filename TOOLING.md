# Building the offline station

A one-button game is only one part of a booth. The current player and a second display also need a shared origin that stays up when venue Wi-Fi drops. The local Java server is the bridge. The browser handles timing and score updates, and the server delivers the five game resources on loopback.

## JetBrains workflow

We used IntelliJ IDEA Community 2025.2.4 (IC-252.27397.103) from its command line. The formatter processed Booth.java, BoothCheck.java and index.html. A separate web inspection ran against a copy of the five served resources with the Booth inspection profile. Its spelling report flagged tokens including hexadecimal colors and browser event handlers. We kept their valid spellings.

The combined headless inspection could not resolve the Java SDK. The separate web inspection completed with plugin diagnostics. We do not treat it as a full Java or JavaScript correctness check. For executable verification we used the JDK shipped with IntelliJ (JetBrains Runtime 21.0.8) to compile for Java 17 and to run the server checks. We independently ran the same checks under JDK 17.

To reproduce on Windows in PowerShell from the repository, set IDEA_HOME to the extracted IntelliJ installation. The formatter edits source files. Run it on a clean checkout to review the diff.

```powershell
& "$env:IDEA_HOME/bin/idea.bat" format -allowDefaults Booth.java BoothCheck.java index.html
& "$env:IDEA_HOME/jbr/bin/javac.exe" --release 17 -Xlint:all -d out Booth.java BoothCheck.java
& "$env:IDEA_HOME/jbr/bin/java.exe" -cp out BoothCheck
```

For interactive use, select a local JDK 17 in Project Structure. The repository includes the module, inspection profile and two shared run configurations in .idea, OrbitRush.iml and .run.

## What changed during development

The first prototype moved the next gate according to the number of successful hits. A miss could put two pilots on different courses, which made a comparison against the leader misleading. Codex assisted with moving the schedule into a deterministic engine and building tests for misses, repeated presses and score boundaries. We also moved the decorative planet after a 375 × 667 browser capture showed it behind the target.

The test suite combines 1,000 engine simulations, a temporary HTTP server and an accelerated browser test with a real second window. A separate real-time screen capture uses scripted inputs to show a full run and the next player. These checks do not measure real booth traffic or human reaction times.

## Booth recap update

The IntelliJ application starter introduced in commit 1e727cb generated the daily recap panel in the shipped HTML. See [AI_SHOWCASE.md](AI_SHOWCASE.md) for the implementation, division of work, limitations and reproduction steps. The earlier inspection limitation above concerns the Java module, separate from the successful plugin runs.
