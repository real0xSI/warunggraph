# AGENTS.md — WarungGraph

## relate

relate, the embedded Cypher graph database (relatedb.ai).

- Install: `curl -sSfL https://relatedb.ai/install.sh | bash` (checks the release signature and SHA-256 before it installs anything; installs to `~/.local/bin`)
- Check: `relate --version` runs
- Query: `relate --database ./data/warunggraph.rl --read-only --mode envelope "MATCH (n) RETURN count(n) AS n"`
- Pass values as `$parameters` with `--param name=<value>`, never by pasting them into the statement.
- Open stores with `--read-only` until you are asked to write.
- Exit codes: 0 success, 1 runtime failure, 2 usage error, 5 conflict or locked store, 6 rejected statement, 7 timeout.
- MCP, read-only: `relate serve --mcp stdio --database ./data/warunggraph.rl --read-only`
- Command reference for the installed version: `relate agent-context`
- Docs index: https://relatedb.ai/docs/llms.txt

## Repo conventions

- Store: single file `./data/warunggraph.rl` (persistent, committed). Seed source: `data/seed.cypher`. Never hand-edit the `.rl` file — re-run `npm run seed`.
- All Cypher goes through `src/queries.js` with bound `$parameters`. Never interpolate user input into a statement.
- API: REST, `/api/*`, standard error envelope `{error: {code, message}}`. Validate `limit`/`offset` (max 100).
- Tests: `node --test tests/` — smoke tests over the seeded store.
- Seed data is synthetic. No real customer data, ever.
