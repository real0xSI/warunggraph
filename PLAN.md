# WarungGraph — Build Plan

Relate by Neo4j Hackathon · theme "Context, Connected" · solo (real0xSI)
Deadline: **11 Dec 2026, 18:00 PST** (12 Dec 09:00 WIB) · Winners announced 17 Dec 2026
Prizes: 1st Mac Studio M5 Max ($3,799) · 2nd Mac mini M6 32GB ($1,499) · 3rd Mac mini M6 16GB ($899)

## Why this wins (vs the rubric, 100 pts)

| Criterion (pts) | How WarungGraph scores |
|---|---|
| Relate & connected context (30) | The whole product *is* traversals: bon-due, restock, affinity, regulars. Every answer shows its Cypher. Persistent single-file store judges can open. |
| Functionality & completeness (25) | Working API + dashboard + chat agent over a seeded graph; every checklist item demonstrable end-to-end. |
| Usefulness (20) | Real problem for millions of Indonesian warungs: credit (*bon*) tracking and restock memory, in Indonesian. |
| Documentation & reproducibility (15) | Devpost README template followed exactly; `npm install && npm run seed && npm start` → first result in <1 min. |
| Creativity (10) | A warung credit graph is not another movie-recommendation demo; *bon* as a first-class relationship is original. |

## Features

### MVP (must ship)
1. **Seeded graph** — 3 warungs, 6 suppliers, 30 products, 16 customers, ~30 orders, 15 bon records (`data/seed.cypher` → `data/warunggraph.rl`).
2. **Core Cypher queries** (`src/queries.js`): regulars, bon-due, restock, customer profile, product affinity, supplier risk.
3. **REST API** (`src/server.js`): 11 endpoints, validation, pagination, standard error envelope, in-memory rate limit, `/openapi.json`.
4. **Dashboard** (`public/`): vis-network graph view + warung/customer panels + bon list.
5. **Chat agent** (`src/agent.js`): Indonesian rule-based NL→Cypher for the 6 core questions; every answer cites its Cypher.
6. **README + demo video (1–2 min)** + GitHub topics `relate`, `relate-neo4j-hackathon`.

### Stretch (only after MVP is green)
7. Optional free-LLM question translation (Gemini/Groq key via env; read-only validated Cypher).
8. Supplier-risk view ("one supplier away from empty shelves").
9. `relate serve --mcp` note: expose the store over MCP so an agent can query it.
10. Second demo warung dataset (different city) to show the graph is data-driven, not hard-coded.

## Data model

Nodes: `Warung`, `Customer`, `Product`, `Supplier`, `Order`, `Category`.
Edges: `STOCKS`, `SUPPLIES`, `BUYS_FROM`, `PLACED`, `CONTAINS`, `AT`, `OWES` (bon), `IN_CATEGORY`, `FREQUENTS`.
Full property lists: `src/schema.cypher`. Seed data: `data/seed.cypher` (synthetic — no real people).

## Tech stack

- **Relate `@relate/relate` (v1.5.0)** — embedded Cypher engine, single-file store. No server, no signup, no key.
- **Backend:** Node.js 18+ · Express · plain JS (no build step, judges run it as-is).
- **Frontend:** static HTML + vanilla JS + vis-network (CDN) for the graph view.
- **Tests:** `node:test` (built-in), smoke tests over the seeded store.
- **CI:** GitHub Actions — `npm install && npm test` on push.
- **Free only:** no paid service anywhere; LLM is optional and key-less by default.

## Demo flow (judge script, ~90 s)

1. Dashboard renders the warung graph.
2. Click customer Ratna → usual products + open bon.
3. Chat: *"Bu Ratna biasa beli apa?"* → answer + Cypher shown.
4. Chat: *"Siapa bon-nya jatuh tempo minggu ini?"* → due list.
5. Chat: *"Restock apa dulu?"* → ranked suggestions with supplier + lead time.

## Milestones (10 days left)

| When | Target |
|---|---|
| 1 Dec | Planning kickoff + repo scaffold (this run). |
| 2–3 Dec | `npm install` on dev machine; seed runs; all 6 core queries verified live against Relate; API up. |
| 4–5 Dec | Chat agent + dashboard wired; end-to-end demo flow works. |
| 6–7 Dec | Polish UX; stretch #7–#8 if MVP is green; README final. |
| 8–9 Dec | Record 1–2 min demo video; full judge-script rehearsal; fix gaps. |
| 10 Dec | Submit on Devpost (repo link + video + description). Do NOT wait for the 11th. |
| 11 Dec | Buffer only — no new features. |

## Estimated effort

- Scaffold + plan: ~0.5 day (done 1 Dec).
- Core queries + API + seed verification: 1.5–2 days.
- Agent + dashboard: 2 days.
- Polish + video + submission: 2 days.
- Buffer: 1.5 days.
- **Total: ~7–8 focused days solo**, fits inside the 10 days left with margin.

## Risks

| Risk | Mitigation |
|---|---|
| `@relate/relate` native binding fails on a judge's machine | `npm install` pulls platform optional deps (no install scripts); README pins Node 18+ and the exact version; CI proves install on Linux. |
| Node param binding differs from the spec | Spec verified 1 Dec (spec.md: `query(cypher, params?)`, plain object, `$name`); verify live on 2 Dec before building on it. |
| Prize is hardware shipped internationally | Accept: portfolio + Devpost win still worth it; shipping/tax unknown until won. |
| Demo video / submission on the last day | Submit 10 Dec; 11 Dec is buffer only. |

## Open verification (from scaffold run, 1 Dec)

- Relate CLI **not installed** on this VM and the scaffold was **not executed** here — install step is part of the 2 Dec build session (`curl -sSfL https://relatedb.ai/install.sh | bash`, then `relate --version`).
- Node API shape verified from the official spec (`docs/api/javascript/spec.md`, read 1 Dec): `Database.open`, `connect().query(cypher, params)`, `result.rows`, `RelateError`.
- Registration as real0xSI (solo) already verified on the Devpost Participants page (queue item #12).
- Nothing submitted to Devpost in this run (planning + scaffold only, per task rules).
