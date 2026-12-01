"use strict";
/* WarungGraph dashboard — fetches the Relate-backed API and renders the graph. */
const $ = (id) => document.getElementById(id);
let network = null;
let currentWarung = "w1";

const idr = (n) => "Rp" + Number(n).toLocaleString("id-ID");

async function api(path, options) {
  const res = await fetch(path, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || res.statusText);
  return data;
}

async function loadWarungs() {
  const { warungs } = await api("/api/warungs");
  const sel = $("warungSelect");
  sel.innerHTML = "";
  for (const w of warungs) {
    const opt = document.createElement("option");
    opt.value = w.id;
    opt.textContent = `${w.name} — ${w.kelurahan}, ${w.city}`;
    sel.appendChild(opt);
  }
  sel.value = currentWarung;
  sel.addEventListener("change", () => {
    currentWarung = sel.value;
    refreshAll();
  });
}

async function loadHealth() {
  try {
    const h = await api("/api/health");
    $("health").textContent = `● ${h.nodes} node · ${h.relationships} relasi`;
  } catch (e) {
    $("health").textContent = "● store belum di-seed — jalankan: npm run seed";
  }
}

async function loadGraph() {
  const { nodes, edges } = await api(`/api/graph?warungId=${currentWarung}`);
  const data = {
    nodes: new vis.DataSet(nodes),
    edges: new vis.DataSet(edges),
  };
  const options = {
    groups: {
      warung: { color: "#e8590c", shape: "diamond", size: 28 },
      customer: { color: "#1971c2", shape: "dot", size: 16 },
      product: { color: "#2f9e44", shape: "dot", size: 14 },
      supplier: { color: "#862e9c", shape: "square", size: 16 },
    },
    physics: { stabilization: { iterations: 120 } },
    interaction: { hover: true },
  };
  if (!network) {
    network = new vis.Network($("graph"), data, options);
    network.on("click", (params) => {
      const id = params.nodes && params.nodes[0];
      if (!id) return;
      const node = data.nodes.get(id);
      $("nodeDetail").textContent = node ? `${node.label}\n${node.title}` : "";
    });
  } else {
    network.setData(data);
  }
}

async function loadPanels() {
  const bon = await api(`/api/warungs/${currentWarung}/bon?dueWithinDays=7`);
  $("bonList").innerHTML = bon.bon.length
    ? bon.bon.map((b) => `<li><strong>${b.customer}</strong> — ${idr(b.amount)} · jatuh tempo ${b.dueDate}${b.daysLeft < 0 ? ` (terlambat ${-b.daysLeft} hari)` : ""}</li>`).join("")
    : "<li>Tidak ada bon jatuh tempo.</li>";

  const restock = await api(`/api/warungs/${currentWarung}/restock`);
  $("restockList").innerHTML = restock.suggestions.length
    ? restock.suggestions.slice(0, 8).map((r) => {
        const sup = (r.suppliers || []).filter((s) => s.supplier).map((s) => `${s.supplier} (${s.leadDays} hari)`).join(", ") || "tanpa supplier";
        return `<li><strong>${r.name}</strong> — sisa ${r.stock} ${r.unit} · terjual ${r.sold} · ${sup}</li>`;
      }).join("")
    : "<li>Semua stok aman.</li>";

  const regulars = await api(`/api/warungs/${currentWarung}/customers?limit=5`);
  $("regularList").innerHTML = regulars.customers.length
    ? regulars.customers.map((c) => `<li><strong>${c.name}</strong> — ${c.visits}x belanja · ${idr(c.totalSpend)}</li>`).join("")
    : "<li>Belum ada data pelanggan.</li>";
}

function addChat(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;
  $("chatLog").appendChild(div);
  $("chatLog").scrollTop = $("chatLog").scrollHeight;
}

async function askChat(message) {
  addChat("user", message);
  try {
    const res = await api("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ warungId: currentWarung, message }),
    });
    addChat("agent", res.answer);
    $("cypherBox").textContent = res.cypher ? `-- Cypher yang dijalankan:\n${res.cypher}` : "";
  } catch (e) {
    addChat("agent", `Maaf, ada galat: ${e.message}`);
  }
}

$("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("chatInput");
  const message = input.value.trim();
  if (!message) return;
  input.value = "";
  askChat(message);
});

async function refreshAll() {
  await Promise.all([loadGraph(), loadPanels()]);
}

(async () => {
  await loadWarungs();
  await loadHealth();
  await refreshAll();
  addChat("agent", "Halo! Aku agen WarungGraph. Tanya soal pelanggan, bon, atau restock — contoh: “Bu Ratna biasa beli apa?”");
})();
