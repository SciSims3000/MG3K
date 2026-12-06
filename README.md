# Maths Games 3000

Modular, dependency-free browser platform for SciSims3000. Serve this directory with `python3 -m http.server 8000`, then open http://localhost:8000. Run `node --test` for engine tests.

## Modules

- `src/engine.js`: pure legality, minimax, inventory, row enumeration and exact optimisation.
- `src/app.js`: catalogue, game activities, accessible card selection, browser persistence and teacher guide.
- `src/style.css`: responsive light/dark interface.

Juniper Green: first move even; later moves are unused factors or multiples of the previous value; no move loses. Solver is exact with 18 or fewer remaining numbers and explicitly labelled heuristic otherwise.

Card Pyramid: every row sums to 10, apex 10; shared physical inventory, duplicate values permitted only within deck counts. Choose height 3, 4, 5 or 6. Composition changes reset the board. Optimiser replaces the board and maximises complete pyramids; bounded searches never claim optimality.

The standard four-row deck optimum is **2 pyramids**, leaving 20 cards. Three pyramids would need 21 cards in their three-card and four-card rows, totalling 60. But the smallest 21 cards in the deck total 66 (four each of 1–5 and one 6), so three are impossible. The solver constructs two, proving the optimum.

## Deployment

GitHub Pages serves the root of `main` using branch publishing. The supplied Actions workflow runs the engine tests on pushes and pull requests. Custom Actions publishing returned a GitHub deployment error, so branch publishing is used. No build step or external runtime dependencies are required. Google Fonts is optional; system fonts are used if unavailable.

## Extending

Add a route and catalogue entry in `app.js`, keep mathematical rules in a separate pure module, and add invariant tests. No student accounts or backend; state stays in local storage.

## Verification

Seven engine tests pass using Node: rules, physical inventory limits, standard-deck optimality and conservation, impossible/custom decks, and height-three solutions. Browser checks cover catalogue routing, legal moves, analysis labelling, manual card placement, inventory updates, solver output and teacher guide. A 390px mobile viewport has no horizontal overflow. Native fullscreen depends on browser permission; a focus view is provided when it is unavailable (Escape exits).

Juniper Green includes a persisted Help on/off toggle. With help off, legal-move highlights, move counts and analysis are hidden; all unused numbers can be attempted, and illegal attempts leave the turn unchanged. Five rows fit the standard deck; six do not. Custom compositions may support six rows.

MG3K has its own SVG favicon. If the shared SciSims banner cannot load, a floating SciSims home link is available as a fallback.

The full SciSims banner menu loads the shared SciSims navigation assets and links to Stage 4, Stage 5, Stage 6, Teacher Tools, Class, MG3K and More. It collapses on mobile and hides in fullscreen/focus view.

## Expanded collection

Twelve games join Juniper Green and Card Pyramid: Nim, Target 24, Lights Out, Hex, Chomp, Euclid’s Game, Dots and Boxes, Tower of Hanoi, Peg Solitaire, Non-transitive Dice, Sprouts and Strike It Out.

Each has Play, Investigate and Challenge modes, adjustable starting conditions where appropriate, undo, analysis, and teacher/HPGE prompts. Select new settings, then press New game. New-game progress remains available while navigating this page; reloading starts these twelve games afresh. Juniper Green and Card Pyramid retain their existing browser persistence.

`src/games/catalogue.js` holds game metadata and teacher prompts; `rules.js` holds pure engines and solvers; `sprouts.js` checks planar drawing geometry; `ui.js` provides game controls; `games.css` styles the new boards. Twenty automated tests cover the original and new engines. All twelve analysis tools, suggested moves, undo and mobile routes were browser checked. The shared SciSims banner works on desktop and collapses into a working mobile menu.

Solver scope: Nim, Chomp, Euclid, Lights Out, Hanoi and Peg Solitaire use exact algorithms. Target 24 enumerates operation trees using floating-point arithmetic with tolerance. Hex is exact on 3 × 3, heuristic on larger boards. Dots and Boxes is exact with at most 12 unclaimed edges, heuristic earlier. Strike It Out uses capped exact late-game search and a reply-count heuristic otherwise. Dice probabilities enumerate every face pair. Sprouts checks drawn polylines and offers sampled legal routes; it does not prove optimal strategy or absence of moves. A player may concede when no legal route can be found. Rule explanations and interfaces were written for MG3K; the SciSims atom mark and navigation are shared ecosystem assets.

## Game illustrations

See the [illustration manifest and previews](ILLUSTRATIONS.md) for generated artwork, export dimensions and exact prompts. The game interface always comes first; illustrations appear below the controls and are hidden in fullscreen and focus modes.

## Classroom controls

Choose **Game fullscreen** inside any game's toolbar to expand just its play panel for projection. Site navigation, activity tabs, teaching notes and artwork are hidden. Choose **Exit game fullscreen** or press Escape to return without losing your game. If the browser blocks native fullscreen, the same game-only layout fills the browser window. The separate site-wide fullscreen control remains in the header.

On the catalogue, choose **Spin the wheel** to select uniformly from all fourteen games. The result is announced and a **Play** link opens the winning game when you choose it. The wheel respects the browser's reduced-motion setting.
