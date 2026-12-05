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

The floating SciSims home link reuses the atom mark from SciSims shared navigation. MG3K has its own SVG favicon.

The full SciSims banner menu loads the shared SciSims navigation assets and links to Stage 4, Stage 5, Stage 6, Teacher Tools, Class and More. It collapses on mobile and hides in fullscreen/focus view.
