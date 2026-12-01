"use strict";
// WarungGraph smoke tests — run against the seeded store (npm run seed first).
// Skipped gracefully when @relate/relate or the store is missing, so the
// suite stays green on machines that have not installed Relate yet.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

let db = null;
let q = null;
let agent = null;
try {
  db = require("../src/db");
  q = require("../src/queries");
  agent = require("../src/agent");
} catch {
  db = null;
}
const ready = Boolean(db) && fs.existsSync(db.STORE_PATH);

test("seeded store has the expected shape", { skip: !ready }, () => {
  const counts = db.counts();
  assert.ok(counts.nodes >= 80, `nodes=${counts.nodes}`);
  assert.ok(counts.relationships >= 250, `relationships=${counts.relationships}`);
});

test("regulars: Ratna is the most frequent buyer at w1", { skip: !ready }, () => {
  const rows = q.regulars("w1", 5, 0);
  assert.equal(rows[0].name, "Ratna Wijaya");
  assert.equal(rows[0].visits, 5);
});

test("bon due within 7 days at w1: 10 open, soonest first", { skip: !ready }, () => {
  const rows = q.bonDue("w1", 7);
  assert.equal(rows.length, 10);
  assert.equal(rows[0].customer, "Slamet Riyadi"); // due 2026-11-28, overdue
  assert.ok(rows.every((r) => r.amount > 0));
});

test("restock flags low-stock products (gas, minyak)", { skip: !ready }, () => {
  const rows = q.restockSuggestions("w1");
  const names = rows.map((r) => r.name);
  assert.ok(names.includes("Gas LPG 3kg"));
  assert.ok(names.includes("Minyak Goreng 2L"));
  assert.ok(rows.every((r) => r.stock <= 10));
});

test("Ratna's top products include beras and mie", { skip: !ready }, () => {
  const rows = q.customerTopProducts("c1", "w1", 5);
  assert.equal(rows[0].qty, 5);
  assert.ok(rows.some((r) => r.name === "Mie Instan Goreng"));
});

test("product affinity: beras is bought with mie and telur", { skip: !ready }, () => {
  const rows = q.productAffinity("p1", 5);
  const names = rows.map((r) => r.name);
  assert.ok(names.includes("Mie Instan Goreng"));
  assert.ok(rows.find((r) => r.name === "Mie Instan Goreng").together >= 2);
});

test("agent answers 'Bu Ratna biasa beli apa?' with data", { skip: !ready }, async () => {
  const res = await agent.ask("Bu Ratna biasa beli apa?", "w1");
  assert.match(res.answer, /Ratna/);
  assert.ok(res.rows.length > 0);
  assert.match(res.cypher, /MATCH/);
});

test("agent answers bon-due question", { skip: !ready }, async () => {
  const res = await agent.ask("Siapa bon-nya jatuh tempo minggu ini?", "w1");
  assert.match(res.answer, /bon/);
  assert.equal(res.rows.length, 10);
});

test("graph view returns nodes + edges for w1", { skip: !ready }, () => {
  const g = q.graphForWarung("w1");
  assert.ok(g.warung.properties.name === "Warung Bu Ani");
  assert.ok(g.products.filter(Boolean).length >= 25);
  assert.ok(g.customers.filter(Boolean).length === 10);
});
