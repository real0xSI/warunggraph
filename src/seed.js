"use strict";
// WarungGraph — seed loader.
// Builds ./data/warunggraph.rl from src/schema.cypher + data/seed.cypher.
// Refuses to overwrite an existing store unless --force is passed.
//   npm run seed [-- --force]
const fs = require("node:fs");
const path = require("node:path");
const db = require("./db");

function splitStatements(text) {
  // Strip full-line // comments first, otherwise a statement that follows a
  // comment block would be discarded with it.
  const cleaned = text
    .split("\n")
    .filter((line) => !line.trim().startsWith("//"))
    .join("\n");
  return cleaned
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => (s.endsWith(";") ? s : s + ";"));
}

function main() {
  const force = process.argv.includes("--force");
  if (fs.existsSync(db.STORE_PATH) && !force) {
    console.error(
      `Store already exists: ${db.STORE_PATH}\nRe-run with --force to rebuild it.`
    );
    process.exit(2);
  }
  if (force && fs.existsSync(db.STORE_PATH)) fs.rmSync(db.STORE_PATH, { force: true });

  const schema = splitStatements(
    fs.readFileSync(path.join(__dirname, "schema.cypher"), "utf8")
  );
  const seed = splitStatements(
    fs.readFileSync(path.join(__dirname, "..", "data", "seed.cypher"), "utf8")
  );

  // Schema DDL is best-effort: log failures, keep going — data is the must-pass.
  const conn = db.connect();
  for (const stmt of schema) {
    try {
      conn.query(stmt);
    } catch (err) {
      console.warn(`schema skipped (${err.message}): ${stmt.slice(0, 80)}…`);
    }
  }

  const bookmark = db.runTransaction(seed);
  const counts = db.counts();
  console.log(`Seeded ${db.STORE_PATH}`);
  console.log(`Nodes: ${counts.nodes}, relationships: ${counts.relationships}`);
  if (bookmark) console.log(`Bookmark: ${bookmark}`);
}

main();
