# Multiplayer 3000 — Battleship v0.1.0

## Prototype status

The standalone browser game is hosted under `multiplayer/`. Computer practice requires no server. Online room creation and joining stay disabled until the backend is configured. No student names, accounts or chat.

## Deploy for a controlled pilot

1. Create a **dedicated** Supabase project (select an Australian region if available and appropriate). Do not reuse a project containing student information. Check school approval and service terms before student use.
2. In SQL Editor, run [backend/battleship.sql](backend/battleship.sql) in full. It creates private room storage and one exposed RPC. The anonymous API role cannot read the rooms table directly.
3. In the project dashboard copy the project URL and **publishable** key (starts with `sb_publishable_`). Never use a secret key, database password or service-role key.
4. Edit [config.js](config.js) with those two public values. Keep the RPC name unchanged. Merge and publish the branch.
5. Open the MG3K Multiplayer link in two different browsers or on two computers. Create a room on one and join using its six-character code on the other. Place and lock fleets, fire, refresh one tab to resume, finish and request a rematch on both devices.
6. Test with two NSW DoE-managed computers on the school network. Confirm the GitHub Pages and Supabase HTTPS endpoints are accessible. This is polling (2 seconds while visible), not WebSocket push.

## Security and lifecycle

The server generates the room code and authenticates each seat using a random browser-generated UUID bearer token stored in sessionStorage. The code only allows joining an empty seat. The SQL function locks each room during a mutation, validates placement and turns, and projects only a player's own fleet and shot results. Unfired enemy locations and the other token are not returned. No score leaderboard or identifiable student data. Rooms expire after four hours; expired rows are deleted on the next create. Configure scheduled deletion for guaranteed removal even when no games are created.

This is a controlled pilot, **not production hardened**. A public anonymous API can be abused to occupy seats, exhaust the 300-room cap or consume quota. Before broad classroom rollout add rate limits/abuse controls, verify retention, and obtain applicable school approvals. Room codes are not passwords; don't share them publicly. Reconnection is restricted to the same browser tab session. Closing the tab or leaving intentionally may forfeit access. No server credentials are committed.

## Verification checklist

- Run `npm test` from the repository root. The new unit tests verify placement, random fleet validity, shots and sunk counts.
- In SQL Editor run [backend/smoke-test.sql](backend/smoke-test.sql) after schema installation; it rolls back its temporary changes. Verify role grants separately (anon may execute the RPC but cannot select private rooms).
- Test two separate browser sessions: hidden enemy fleet, rejection of out-of-turn and duplicate shots, reload, simultaneous rematch, expired rooms, blocked network, mobile layout and fullscreen.
- The SQL and browser networking require a deployed project to verify end-to-end; automated engine tests alone do not establish multiplayer readiness.

## Teacher prompts

Use coordinates, conditional probability, search patterns and reasoning after each hit. Compare randomly selected targets with systematic search. No forced science questions in the initial classic mode; add variants after the transport passes the school-network pilot.
