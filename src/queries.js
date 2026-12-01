"use strict";
// WarungGraph — core Cypher queries. Every value is a bound $parameter;
// no user input is ever interpolated into a statement.
const db = require("./db");

const LIMIT_MAX = 100;

function clampLimit(limit, fallback = 10) {
  const n = Number.parseInt(limit, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, LIMIT_MAX);
}

function clampOffset(offset) {
  const n = Number.parseInt(offset, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

// --- Warungs ---------------------------------------------------------------

function listWarungs() {
  return db.run(
    "MATCH (w:Warung) " +
      "RETURN w.id AS id, w.name AS name, w.owner AS owner, " +
      "w.kelurahan AS kelurahan, w.city AS city " +
      "ORDER BY w.name"
  ).rows;
}

function getWarung(warungId) {
  return db.run(
    "MATCH (w:Warung {id: $warungId}) " +
      "OPTIONAL MATCH (w)-[:STOCKS]->(p:Product) " +
      "WITH w, count(DISTINCT p) AS products " +
      "OPTIONAL MATCH (c:Customer)-[:FREQUENTS]->(w) " +
      "WITH w, products, count(DISTINCT c) AS regulars " +
      "OPTIONAL MATCH (c2:Customer)-[o:OWES]->(w) WHERE o.status = 'open' " +
      "RETURN w.id AS id, w.name AS name, w.owner AS owner, " +
      "w.kelurahan AS kelurahan, w.city AS city, " +
      "products, regulars, count(o) AS openBon, coalesce(sum(o.amount), 0) AS openBonTotal",
    { warungId }
  ).rows[0] || null;
}

// --- Customers -------------------------------------------------------------

// Most frequent buyers at a warung, by order count then total spend.
function regulars(warungId, limit = 10, offset = 0) {
  return db.run(
    "MATCH (c:Customer)-[:PLACED]->(o:Order)-[:AT]->(w:Warung {id: $warungId}) " +
      "RETURN c.id AS id, c.name AS name, count(o) AS visits, sum(o.total) AS totalSpend " +
      "ORDER BY visits DESC, totalSpend DESC " +
      "SKIP $offset LIMIT $limit",
    { warungId, offset, limit }
  ).rows;
}

// "Bu Ratna biasa beli apa?" — a customer's top products at a warung.
function customerTopProducts(customerId, warungId, limit = 5) {
  return db.run(
    "MATCH (c:Customer {id: $customerId})-[:PLACED]->(o:Order)-[:AT]->(w:Warung {id: $warungId}), " +
      "(o)-[ct:CONTAINS]->(p:Product) " +
      "RETURN p.id AS id, p.name AS name, p.unit AS unit, " +
      "sum(ct.qty) AS qty, count(o) AS times " +
      "ORDER BY qty DESC, times DESC LIMIT $limit",
    { customerId, warungId, limit }
  ).rows;
}

function customerProfile(customerId) {
  const profile = db.run(
    "MATCH (c:Customer {id: $customerId}) " +
      "OPTIONAL MATCH (c)-[:PLACED]->(o:Order) " +
      "WITH c, count(o) AS orders, coalesce(sum(o.total), 0) AS totalSpend " +
      "OPTIONAL MATCH (c)-[bon:OWES]->(w:Warung) WHERE bon.status = 'open' " +
      "RETURN c.id AS id, c.name AS name, c.phone AS phone, c.address AS address, " +
      "orders, totalSpend, " +
      "collect(DISTINCT {warung: w.name, amount: bon.amount, dueDate: toString(bon.dueDate)}) AS openBon",
    { customerId }
  ).rows[0] || null;
  if (!profile) return null;
  profile.openBon = profile.openBon.filter((b) => b.warung !== null);
  return profile;
}

function findCustomerByName(name) {
  return db.run(
    "MATCH (c:Customer) WHERE toLower(c.name) CONTAINS toLower($name) " +
      "RETURN c.id AS id, c.name AS name ORDER BY c.name LIMIT 5",
    { name }
  ).rows;
}

// --- Bon (shop credit) -----------------------------------------------------

// Open bon due within N days (incl. overdue) at a warung, soonest first.
function bonDue(warungId, dueWithinDays = 7) {
  return db.run(
    "MATCH (c:Customer)-[o:OWES]->(w:Warung {id: $warungId}) " +
      "WHERE o.status = 'open' AND o.dueDate <= date() + duration({days: $days}) " +
      "RETURN c.id AS customerId, c.name AS customer, o.amount AS amount, " +
      "toString(o.dueDate) AS dueDate, o.since AS since, duration.between(date(), o.dueDate).days AS daysLeft " +
      "ORDER BY o.dueDate",
    { warungId, days: dueWithinDays }
  ).rows;
}

// --- Restock ---------------------------------------------------------------

// Low-stock products ranked by demand (units sold) and supplier lead time.
function restockSuggestions(warungId, lowStockAt = 10) {
  return db.run(
    "MATCH (w:Warung {id: $warungId})-[st:STOCKS]->(p:Product) " +
      "WHERE st.stock <= $lowStockAt " +
      "OPTIONAL MATCH (s:Supplier)-[sup:SUPPLIES]->(p) " +
      "WITH w, p, st, collect(DISTINCT {supplier: s.name, price: sup.price, leadDays: sup.leadDays}) AS suppliers " +
      "OPTIONAL MATCH (:Order)-[ct:CONTAINS]->(p) " +
      "RETURN p.id AS id, p.name AS name, p.unit AS unit, st.stock AS stock, " +
      "coalesce(sum(ct.qty), 0) AS sold, suppliers " +
      "ORDER BY sold DESC, stock ASC",
    { warungId, lowStockAt }
  ).rows;
}

// --- Affinity & suppliers --------------------------------------------------

// Products most often bought in the same order as this product.
function productAffinity(productId, limit = 5) {
  return db.run(
    "MATCH (p:Product {id: $productId})<-[:CONTAINS]-(o:Order)-[:CONTAINS]->(other:Product) " +
      "WHERE other.id <> $productId " +
      "RETURN other.id AS id, other.name AS name, count(o) AS together " +
      "ORDER BY together DESC LIMIT $limit",
    { productId, limit }
  ).rows;
}

// Products at a warung that depend on a single supplier (fragile sourcing).
function supplierRisk(warungId) {
  return db.run(
    "MATCH (w:Warung {id: $warungId})-[:STOCKS]->(p:Product) " +
      "OPTIONAL MATCH (s:Supplier)-[:SUPPLIES]->(p) " +
      "WITH p, collect(s.name) AS suppliers " +
      "WHERE size(suppliers) <= 1 " +
      "RETURN p.id AS id, p.name AS name, suppliers ORDER BY p.name",
    { warungId }
  ).rows;
}

// --- Graph view ------------------------------------------------------------

function graphForWarung(warungId, limit = 200) {
  return db.run(
    "MATCH (w:Warung {id: $warungId}) " +
      "OPTIONAL MATCH (w)-[:STOCKS]->(p:Product) " +
      "OPTIONAL MATCH (c:Customer)-[:FREQUENTS]->(w) " +
      "OPTIONAL MATCH (s:Supplier)-[:SUPPLIES]->(p) " +
      "RETURN w AS warung, " +
      "collect(DISTINCT p) AS products, " +
      "collect(DISTINCT c) AS customers, " +
      "collect(DISTINCT s) AS suppliers, " +
      "collect(DISTINCT {from: elementId(w), to: elementId(p), type: 'STOCKS'}) AS stockEdges, " +
      "collect(DISTINCT {from: elementId(c), to: elementId(w), type: 'FREQUENTS'}) AS freqEdges, " +
      "collect(DISTINCT {from: elementId(s), to: elementId(p), type: 'SUPPLIES'}) AS supplyEdges",
    { warungId, limit }
  ).rows[0] || null;
}

module.exports = {
  LIMIT_MAX,
  clampLimit,
  clampOffset,
  listWarungs,
  getWarung,
  regulars,
  customerTopProducts,
  customerProfile,
  findCustomerByName,
  bonDue,
  restockSuggestions,
  productAffinity,
  supplierRisk,
  graphForWarung,
};
