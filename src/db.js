"use strict";
// WarungGraph — Relate access layer.
// Store mode: single file ./data/warunggraph.rl (persistent, inspectable by judges).
// API shape verified against the official JS spec (docs/api/javascript/spec.md):
//   Database.open(uri[, {readOnly}]) -> db.connect() -> conn.query(cypher, params?)
//   result.rows (objects keyed by column), result.stats, result.consume().elapsedMs
//   Failures throw RelateError {code, gqlStatus, stage, retryable, message}.
const path = require("node:path");
const { Database } = require("@relate/relate");

const STORE_PATH =
  process.env.WARUNG_STORE ||
  path.join(__dirname, "..", "data", "warunggraph.rl");

let db = null;

function open(options) {
  if (!db) db = Database.open(STORE_PATH, options);
  return db;
}

function connect(options) {
  return open(options).connect();
}

// JSON-safe: Cypher INTEGER decodes to bigint past 2^53-1, which
// JSON.stringify rejects. Convert bigints (counts are small in practice).
function toJsonSafe(value) {
  if (typeof value === "bigint") {
    return value <= BigInt(Number.MAX_SAFE_INTEGER) &&
      value >= BigInt(Number.MIN_SAFE_INTEGER)
      ? Number(value)
      : value.toString();
  }
  if (Array.isArray(value)) return value.map(toJsonSafe);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = toJsonSafe(v);
    return out;
  }
  return value;
}

// Run one read statement with bound $parameters. Never interpolate input.
function run(cypher, params = {}) {
  const conn = connect();
  const result = conn.query(cypher, params);
  return {
    rows: toJsonSafe(result.rows),
    columns: result.columns,
    elapsedMs: result.consume().elapsedMs,
  };
}

// Run statements inside one explicit transaction (seed / writes).
function runTransaction(statements) {
  const conn = connect();
  conn.begin();
  try {
    for (const stmt of statements) conn.query(stmt);
    return conn.commit();
  } catch (err) {
    try {
      conn.rollback();
    } catch (_) {
      /* already failed */
    }
    throw err;
  }
}

function counts() {
  const nodes = run("MATCH (n) RETURN count(n) AS n").rows[0].n;
  const relationships = run("MATCH ()-[r]->() RETURN count(r) AS n").rows[0].n;
  return { nodes, relationships };
}

module.exports = { STORE_PATH, open, connect, run, runTransaction, counts, toJsonSafe };
