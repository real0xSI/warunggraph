"use strict";
// WarungGraph — chat agent: Indonesian questions -> Cypher -> answers.
// Default is rule-based (no API key needed). If GEMINI_API_KEY or
// GROQ_API_KEY is set, free-form questions are translated by that LLM and
// the generated Cypher is validated read-only before it runs.
const q = require("./queries");

const HELP =
  "Aku bisa jawab soal warung ini. Coba tanya:\n" +
  "• “Bu Ratna biasa beli apa?”\n" +
  "• “Siapa bon-nya jatuh tempo minggu ini?”\n" +
  "• “Restock apa dulu?”\n" +
  "• “Siapa pelanggan paling setia?”\n" +
  "• “Produk apa yang sering dibeli bareng beras?”";

function idr(n) {
  return "Rp" + Number(n).toLocaleString("id-ID");
}

function answerWith(cypher, rows, text) {
  return { answer: text, cypher, rows };
}

// --- Rule-based intents ----------------------------------------------------

async function handleRuleBased(message, warungId) {
  const m = message.toLowerCase();

  // Bon jatuh tempo
  if (/bon|utang|tunggakan|jatuh tempo|belum bayar/.test(m)) {
    const days = /(\d+)\s*hari/.exec(m)?.[1] ?? 7;
    const rows = q.bonDue(warungId, Number(days));
    if (!rows.length)
      return answerWith(
        "MATCH (c:Customer)-[o:OWES]->(w:Warung {id: $warungId}) WHERE o.status = 'open' AND o.dueDate <= date() + duration({days: $days}) RETURN c.name, o.amount, o.dueDate ORDER BY o.dueDate",
        rows,
        `Tidak ada bon yang jatuh tempo dalam ${days} hari ke depan. Semua aman.`
      );
    const lines = rows.map(
      (r) =>
        `• ${r.customer} — ${idr(r.amount)}, jatuh tempo ${r.dueDate}` +
        (r.daysLeft < 0 ? ` (terlambat ${-r.daysLeft} hari)` : ` (${r.daysLeft} hari lagi)`)
    );
    const total = rows.reduce((s, r) => s + r.amount, 0);
    return answerWith(
      "MATCH (c:Customer)-[o:OWES]->(w:Warung {id: $warungId}) WHERE o.status = 'open' AND o.dueDate <= date() + duration({days: $days}) RETURN c.name, o.amount, o.dueDate ORDER BY o.dueDate",
      rows,
      `${rows.length} bon jatuh tempo dalam ${days} hari (total ${idr(total)}):\n${lines.join("\n")}`
    );
  }

  // Restock
  if (/restock|stok|harus beli|kurang|habis/.test(m)) {
    const rows = q.restockSuggestions(warungId);
    if (!rows.length)
      return answerWith("MATCH (w:Warung {id: $warungId})-[st:STOCKS]->(p:Product) WHERE st.stock <= 10 RETURN p.name, st.stock ORDER BY st.stock", rows, "Semua stok masih aman, tidak ada yang perlu direstock.");
    const lines = rows.slice(0, 8).map((r) => {
      const sup = (r.suppliers || []).filter((s) => s.supplier).map((s) => `${s.supplier} (${s.leadDays} hari)`).join(", ") || "tanpa supplier";
      return `• ${r.name} — sisa ${r.stock} ${r.unit}, terjual ${r.sold}; supplier: ${sup}`;
    });
    return answerWith(
      "MATCH (w:Warung {id: $warungId})-[st:STOCKS]->(p:Product) WHERE st.stock <= 10 OPTIONAL MATCH (s:Supplier)-[:SUPPLIES]->(p) RETURN p.name, st.stock ORDER BY st.stock",
      rows,
      `Restock dulu ${rows.length} produk ini:\n${lines.join("\n")}`
    );
  }

  // Pelanggan setia
  if (/setia|paling sering (datang|belanja)|pelanggan (terbaik|paling)/.test(m)) {
    const rows = q.regulars(warungId, 5, 0);
    if (!rows.length) return answerWith("MATCH (c:Customer)-[:PLACED]->(o:Order)-[:AT]->(w:Warung {id: $warungId}) RETURN c.name, count(o) AS visits ORDER BY visits DESC LIMIT 5", rows, "Belum ada data pelanggan di warung ini.");
    const lines = rows.map((r, i) => `${i + 1}. ${r.name} — ${r.visits}x belanja, total ${idr(r.totalSpend)}`);
    return answerWith(
      "MATCH (c:Customer)-[:PLACED]->(o:Order)-[:AT]->(w:Warung {id: $warungId}) RETURN c.name, count(o) AS visits, sum(o.total) AS totalSpend ORDER BY visits DESC LIMIT 5",
      rows,
      `Pelanggan paling setia:\n${lines.join("\n")}`
    );
  }

  // "Bu X biasa beli apa?" — needs a customer name; "bu/Bu" prefix tolerated.
  const biasa = /biasa beli|sering beli|kesukaan|langganan beli/.exec(m);
  if (biasa || /beli apa/.test(m)) {
    const nameMatch = /(?:bu|pak|mbak|mas)\s+([a-z]+)/i.exec(message) || /([A-Z][a-z]+)/.exec(message);
    if (!nameMatch) return { answer: "Sebut namanya — contoh: “Bu Ratna biasa beli apa?”", cypher: null, rows: [] };
    const found = q.findCustomerByName(nameMatch[1]);
    if (!found.length)
      return { answer: `Aku tidak menemukan pelanggan bernama “${nameMatch[1]}”. Coba nama lain.`, cypher: null, rows: [] };
    const cust = found[0];
    const rows = q.customerTopProducts(cust.id, warungId, 5);
    if (!rows.length)
      return answerWith(null, rows, `${cust.name} belum pernah belanja di warung ini (atau belum tercatat).`);
    const lines = rows.map((r) => `• ${r.name} — ${r.qty} ${r.unit} dalam ${r.times}x belanja`);
    return answerWith(
      "MATCH (c:Customer {id: $customerId})-[:PLACED]->(o:Order)-[:AT]->(w:Warung {id: $warungId}), (o)-[ct:CONTAINS]->(p:Product) RETURN p.name, sum(ct.qty) AS qty ORDER BY qty DESC LIMIT 5",
      rows,
      `${cust.name} biasa beli:\n${lines.join("\n")}`
    );
  }

  // Supplier
  if (/supplier|pemasok|distributor/.test(m)) {
    const rows = q.supplierRisk(warungId);
    const risky = rows.length
      ? `\nProduk yang cuma punya 1 supplier (rawan): ${rows.map((r) => r.name).join(", ")}.`
      : "\nSemua produk punya lebih dari 1 supplier. Aman.";
    return answerWith(
      "MATCH (w:Warung {id: $warungId})-[:STOCKS]->(p:Product) OPTIONAL MATCH (s:Supplier)-[:SUPPLIES]->(p) WITH p, collect(s.name) AS suppliers WHERE size(suppliers) <= 1 RETURN p.name, suppliers",
      rows,
      `Warung ini disuplai dari beberapa distributor.${risky}`
    );
  }

  return null; // no rule matched
}

// --- Optional free-LLM translation ------------------------------------------

const WRITE_WORDS = /\b(CREATE|MERGE|SET|DELETE|DETACH|DROP|REMOVE|CALL|LOAD|FOREACH|INSERT)\b/i;

function validateReadOnlyCypher(cypher) {
  if (typeof cypher !== "string") return null;
  const c = cypher.trim();
  if (!/^MATCH\b/i.test(c) && !/^WITH\b/i.test(c)) return null;
  if (WRITE_WORDS.test(c)) return null;
  return c;
}

async function translateWithLLM(message, warungId) {
  const schema =
    "Nodes: Warung(id,name,owner,kelurahan,city), Customer(id,name,phone,address), " +
    "Product(id,name,category,unit,price), Supplier(id,name,category,phone,city), " +
    "Order(id,date,total,status), Category(name). " +
    "Edges: STOCKS, SUPPLIES, BUYS_FROM, PLACED, CONTAINS{qty,price}, AT, " +
    "OWES{amount,dueDate,status}, IN_CATEGORY, FREQUENTS. " +
    `Current warung id is '${warungId}'. Use $warungId for it. ` +
    "Reply with ONLY one read-only Cypher query, no explanation.";
  const prompt = `${schema}\nQuestion (Indonesian): ${message}`;

  // Gemini (free tier) if key present
  if (process.env.GEMINI_API_KEY) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
    return validateReadOnlyCypher(text.replace(/```cypher|```/g, ""));
  }

  // Groq (free tier) if key present
  if (process.env.GROQ_API_KEY) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
      }),
    });
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || "";
    return validateReadOnlyCypher(text.replace(/```cypher|```/g, ""));
  }
  return null;
}

// --- Entry point ------------------------------------------------------------

async function ask(message, warungId) {
  if (!message || typeof message !== "string" || !message.trim())
    return { answer: HELP, cypher: null, rows: [] };

  const rule = await handleRuleBased(message.trim(), warungId);
  if (rule) return rule;

  // No rule matched: try the free LLM, else show help.
  try {
    const cypher = await translateWithLLM(message.trim(), warungId);
    if (cypher) {
      const db = require("./db");
      const { rows } = db.run(cypher, { warungId });
      const preview = rows.slice(0, 10).map((r) => JSON.stringify(r)).join("\n");
      return answerWith(
        cypher,
        rows,
        rows.length ? `Ketemu ${rows.length} hasil:\n${preview}` : "Tidak ada hasil untuk pertanyaan itu."
      );
    }
  } catch (err) {
    return { answer: `Aku tidak bisa menjawab itu dulu (${err.message}).\n\n${HELP}`, cypher: null, rows: [] };
  }
  return { answer: HELP, cypher: null, rows: [] };
}

module.exports = { ask, HELP };
