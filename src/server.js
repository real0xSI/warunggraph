"use strict";
// WarungGraph — REST API + dashboard server.
// Backend notes (backend-developer skill): consistent endpoint naming,
// validation, pagination, standardized error envelope, per-IP rate limit,
// structured logging to stdout. No auth: demo store, synthetic data.
const express = require("express");
const path = require("node:path");
const db = require("./db");
const q = require("./queries");
const agent = require("./agent");

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: "64kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

// --- Helpers ----------------------------------------------------------------

function error(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function parsePagination(req) {
  return {
    limit: q.clampLimit(req.query.limit, 10),
    offset: q.clampOffset(req.query.offset),
  };
}

// Tiny in-memory rate limiter: 120 req/min per IP.
const hits = new Map();
app.use((req, res, next) => {
  const now = Date.now();
  const key = req.ip || "unknown";
  const windowStart = now - 60_000;
  const times = (hits.get(key) || []).filter((t) => t > windowStart);
  times.push(now);
  hits.set(key, times);
  if (times.length > 120) {
    return error(res, 429, "rate_limited", "Too many requests — slow down.");
  }
  return next();
});

app.use((req, res, next) => {
  const t0 = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - t0}ms`);
  });
  return next();
});

// Wrap handlers: RelateError / unexpected -> 500 envelope, never a stack leak.
function handle(fn) {
  return (req, res) => {
    try {
      const out = fn(req, res);
      if (out && typeof out.then === "function") {
        out.catch((err) => {
          console.error(err);
          error(res, 500, "internal", err.message || "Internal error");
        });
      }
    } catch (err) {
      console.error(err);
      error(res, 500, "internal", err.message || "Internal error");
    }
  };
}

// --- API --------------------------------------------------------------------

app.get("/api/health", handle((req, res) => {
  const counts = db.counts();
  return res.json({ status: "ok", store: db.STORE_PATH, ...counts });
}));

app.get("/api/warungs", handle((req, res) => res.json({ warungs: q.listWarungs() })));

app.get("/api/warungs/:id", handle((req, res) => {
  const w = q.getWarung(req.params.id);
  if (!w) return error(res, 404, "not_found", `Warung ${req.params.id} not found`);
  return res.json({ warung: w });
}));

app.get("/api/warungs/:id/customers", handle((req, res) => {
  const { limit, offset } = parsePagination(req);
  const rows = q.regulars(req.params.id, limit, offset);
  return res.json({ warungId: req.params.id, limit, offset, customers: rows });
}));

app.get("/api/warungs/:id/bon", handle((req, res) => {
  const days = Number.parseInt(req.query.dueWithinDays, 10);
  const rows = q.bonDue(req.params.id, Number.isFinite(days) && days > 0 ? days : 7);
  return res.json({ warungId: req.params.id, bon: rows });
}));

app.get("/api/warungs/:id/restock", handle((req, res) => {
  return res.json({ warungId: req.params.id, suggestions: q.restockSuggestions(req.params.id) });
}));

app.get("/api/customers/:id/profile", handle((req, res) => {
  const p = q.customerProfile(req.params.id);
  if (!p) return error(res, 404, "not_found", `Customer ${req.params.id} not found`);
  const top = q.customerTopProducts(req.params.id, req.query.warungId || "w1", 5);
  return res.json({ profile: p, topProducts: top });
}));

app.get("/api/products/:id/affinity", handle((req, res) => {
  return res.json({ productId: req.params.id, affinity: q.productAffinity(req.params.id, 5) });
}));

app.get("/api/warungs/:id/supplier-risk", handle((req, res) => {
  return res.json({ warungId: req.params.id, atRisk: q.supplierRisk(req.params.id) });
}));

app.get("/api/graph", handle((req, res) => {
  const warungId = req.query.warungId || "w1";
  const g = q.graphForWarung(warungId);
  if (!g || !g.warung) return error(res, 404, "not_found", `Warung ${warungId} not found`);
  const nodes = [];
  const edges = [];
  const seen = new Set();
  const pushNode = (node, group) => {
    if (!node || !node.properties) return;
    const id = node.elementId;
    if (seen.has(id)) return;
    seen.add(id);
    nodes.push({
      id,
      label: node.properties.name,
      title: `${node.labels.join(", ")} — ${JSON.stringify(node.properties)}`,
      group,
    });
  };
  pushNode(g.warung, "warung");
  (g.products || []).forEach((p) => pushNode(p, "product"));
  (g.customers || []).forEach((c) => pushNode(c, "customer"));
  (g.suppliers || []).forEach((s) => pushNode(s, "supplier"));
  const pushEdges = (list) =>
    (list || []).forEach((e) => {
      if (e && e.from && e.to && seen.has(e.from) && seen.has(e.to)) {
        edges.push({ from: e.from, to: e.to, label: e.type });
      }
    });
  pushEdges(g.stockEdges);
  pushEdges(g.freqEdges);
  pushEdges(g.supplyEdges);
  return res.json({ warungId, nodes, edges });
}));

app.post("/api/chat", handle(async (req, res) => {
  const { warungId = "w1", message } = req.body || {};
  if (!message || typeof message !== "string" || !message.trim()) {
    return error(res, 400, "bad_request", "Body must include a non-empty 'message'.");
  }
  if (!q.getWarung(warungId)) {
    return error(res, 404, "not_found", `Warung ${warungId} not found`);
  }
  const result = await agent.ask(message.trim(), warungId);
  return res.json({ warungId, ...result });
}));

app.get("/openapi.json", (req, res) => {
  return res.json({
    openapi: "3.0.3",
    info: {
      title: "WarungGraph API",
      version: "0.1.0",
      description: "Warung relationship graph on Relate (embedded Cypher). Synthetic data.",
    },
    paths: {
      "/api/health": { get: { summary: "Store status + counts" } },
      "/api/warungs": { get: { summary: "List warungs" } },
      "/api/warungs/{id}": { get: { summary: "One warung + stats" } },
      "/api/warungs/{id}/customers": { get: { summary: "Regulars, most frequent first" } },
      "/api/warungs/{id}/bon": { get: { summary: "Open bon due soon (?dueWithinDays=7)" } },
      "/api/warungs/{id}/restock": { get: { summary: "Restock suggestions" } },
      "/api/customers/{id}/profile": { get: { summary: "Customer profile + top products" } },
      "/api/products/{id}/affinity": { get: { summary: "Often bought together" } },
      "/api/warungs/{id}/supplier-risk": { get: { summary: "Single-supplier products" } },
      "/api/graph": { get: { summary: "Nodes + edges for the visualizer (?warungId=w1)" } },
      "/api/chat": { post: { summary: "Ask in Indonesian; returns answer + Cypher" } },
    },
  });
});

app.use((req, res) => error(res, 404, "not_found", "Route not found"));

app.listen(PORT, () => {
  console.log(`WarungGraph on http://localhost:${PORT}`);
  console.log(`Store: ${db.STORE_PATH}`);
  try {
    console.log("Graph:", JSON.stringify(db.counts()));
  } catch (err) {
    console.log(`Store not seeded yet — run: npm run seed (${err.message})`);
  }
});
