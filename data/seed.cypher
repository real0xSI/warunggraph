// WarungGraph seed — synthetic Indonesian warung data (no real people).
// 3 warungs (Cilegon), 6 suppliers, 30 products, 16 customers,
// 24 orders, 16 bon (shop credit) records. Loaded by src/seed.js.

// --- Warungs -----------------------------------------------------------------
CREATE
  (:Warung {id: 'w1', name: 'Warung Bu Ani', owner: 'Ani Sumarni', kelurahan: 'Cibeber', city: 'Cilegon', lat: -6.017, lon: 106.05}),
  (:Warung {id: 'w2', name: 'Warung Barokah', owner: 'Budi Santoso', kelurahan: 'Jombang', city: 'Cilegon', lat: -6.012, lon: 106.04}),
  (:Warung {id: 'w3', name: 'Toko Kelontong Sari Rasa', owner: 'Sari Dewi', kelurahan: 'Bendungan', city: 'Cilegon', lat: -6.02, lon: 106.06});

// --- Suppliers ---------------------------------------------------------------
CREATE
  (:Supplier {id: 's1', name: 'Distributor Sembako Cilegon Jaya', category: 'Sembako', phone: '0812-1000-0001', city: 'Cilegon'}),
  (:Supplier {id: 's2', name: 'PT Pangan Nusantara', category: 'Sembako', phone: '0812-1000-0002', city: 'Serang'}),
  (:Supplier {id: 's3', name: 'Agen Telur & Ayam Berkah', category: 'Protein', phone: '0812-1000-0003', city: 'Cilegon'}),
  (:Supplier {id: 's4', name: 'Grosir Kelontong Merdeka', category: 'Kelontong', phone: '0812-1000-0004', city: 'Cilegon'}),
  (:Supplier {id: 's5', name: 'Distributor Minyak & Gula Sinar', category: 'Sembako', phone: '0812-1000-0005', city: 'Tangerang'}),
  (:Supplier {id: 's6', name: 'Kopi & Teh Nusantara', category: 'Minuman', phone: '0812-1000-0006', city: 'Jakarta'});

// --- Categories --------------------------------------------------------------
CREATE
  (:Category {name: 'Sembako'}),
  (:Category {name: 'Minuman'}),
  (:Category {name: 'Kebersihan'}),
  (:Category {name: 'Dapur'}),
  (:Category {name: 'Lainnya'});

// --- Products ----------------------------------------------------------------
UNWIND [
  {id: 'p1', name: 'Beras Premium 5kg', category: 'Sembako', unit: 'karung', price: 65000},
  {id: 'p2', name: 'Beras Medium 5kg', category: 'Sembako', unit: 'karung', price: 58000},
  {id: 'p3', name: 'Minyak Goreng 2L', category: 'Sembako', unit: 'botol', price: 42000},
  {id: 'p4', name: 'Minyak Goreng 1L', category: 'Sembako', unit: 'botol', price: 22000},
  {id: 'p5', name: 'Gula Pasir 1kg', category: 'Sembako', unit: 'kg', price: 17500},
  {id: 'p6', name: 'Telur Ayam 1kg', category: 'Sembako', unit: 'kg', price: 28000},
  {id: 'p7', name: 'Mie Instan Goreng', category: 'Sembako', unit: 'pcs', price: 4000},
  {id: 'p8', name: 'Mie Instan Kuah', category: 'Sembako', unit: 'pcs', price: 3500},
  {id: 'p9', name: 'Kopi Sachet', category: 'Minuman', unit: 'pcs', price: 1500},
  {id: 'p10', name: 'Teh Celup', category: 'Minuman', unit: 'box', price: 8000},
  {id: 'p11', name: 'Susu Kental Manis', category: 'Minuman', unit: 'kaleng', price: 13000},
  {id: 'p12', name: 'Susu UHT 1L', category: 'Minuman', unit: 'kotak', price: 19000},
  {id: 'p13', name: 'Sabun Mandi', category: 'Kebersihan', unit: 'pcs', price: 5000},
  {id: 'p14', name: 'Sampo Sachet', category: 'Kebersihan', unit: 'pcs', price: 1000},
  {id: 'p15', name: 'Deterjen 800g', category: 'Kebersihan', unit: 'pcs', price: 22000},
  {id: 'p16', name: 'Kecap Manis 600ml', category: 'Dapur', unit: 'botol', price: 24000},
  {id: 'p17', name: 'Saus Sambal', category: 'Dapur', unit: 'botol', price: 18000},
  {id: 'p18', name: 'Biskuit Kaleng', category: 'Sembako', unit: 'kaleng', price: 35000},
  {id: 'p19', name: 'Air Mineral 600ml', category: 'Minuman', unit: 'botol', price: 4000},
  {id: 'p20', name: 'Air Mineral Galon', category: 'Minuman', unit: 'galon', price: 20000},
  {id: 'p21', name: 'Rokok Kretek', category: 'Lainnya', unit: 'bungkus', price: 25000},
  {id: 'p22', name: 'Snack Chiki', category: 'Sembako', unit: 'pcs', price: 2000},
  {id: 'p23', name: 'Gas LPG 3kg', category: 'Lainnya', unit: 'tabung', price: 22000},
  {id: 'p24', name: 'Tepung Terigu 1kg', category: 'Dapur', unit: 'kg', price: 14000},
  {id: 'p25', name: 'Garam 500g', category: 'Dapur', unit: 'pcs', price: 6000},
  {id: 'p26', name: 'Bawang Merah 500g', category: 'Dapur', unit: 'kg', price: 18000},
  {id: 'p27', name: 'Cabai Merah 250g', category: 'Dapur', unit: 'kg', price: 15000},
  {id: 'p28', name: 'Gula Merah 500g', category: 'Dapur', unit: 'kg', price: 12000},
  {id: 'p29', name: 'Sarden Kaleng', category: 'Sembako', unit: 'kaleng', price: 11000},
  {id: 'p30', name: 'Pasta Gigi', category: 'Kebersihan', unit: 'pcs', price: 12000}
] AS p
CREATE (prod:Product {id: p.id, name: p.name, unit: p.unit, price: p.price})
WITH p, prod
MATCH (cat:Category {name: p.category})
CREATE (prod)-[:IN_CATEGORY]->(cat);

// --- Customers ---------------------------------------------------------------
UNWIND [
  {id: 'c1', name: 'Ratna Wijaya', phone: '0812-2000-0001', address: 'Jl. Raya Cibeber No. 12'},
  {id: 'c2', name: 'Dewi Lestari', phone: '0812-2000-0002', address: 'Jl. Cibeber Raya No. 45'},
  {id: 'c3', name: 'Slamet Riyadi', phone: '0812-2000-0003', address: 'Kp. Cibeber Girang'},
  {id: 'c4', name: 'Joko Prasetyo', phone: '0812-2000-0004', address: 'Jl. Pahlawan No. 8'},
  {id: 'c5', name: 'Siti Aminah', phone: '0812-2000-0005', address: 'Jl. Raya Cibeber No. 77'},
  {id: 'c6', name: 'Agus Wijaya', phone: '0812-2000-0006', address: 'Kp. Jombang Wetan'},
  {id: 'c7', name: 'Rina Marlina', phone: '0812-2000-0007', address: 'Jl. Cibeber Raya No. 101'},
  {id: 'c8', name: 'Bambang Sutrisno', phone: '0812-2000-0008', address: 'Jl. Raya Cibeber No. 3'},
  {id: 'c9', name: 'Yuni Astuti', phone: '0812-2000-0009', address: 'Kp. Cibeber Girang'},
  {id: 'c10', name: 'Hendra Gunawan', phone: '0812-2000-0010', address: 'Jl. Pahlawan No. 21'},
  {id: 'c11', name: 'Maya Kusuma', phone: '0812-2000-0011', address: 'Jl. Jombang No. 15'},
  {id: 'c12', name: 'Fajar Nugroho', phone: '0812-2000-0012', address: 'Kp. Jombang Kulon'},
  {id: 'c13', name: 'Lilis Suryani', phone: '0812-2000-0013', address: 'Jl. Jombang No. 88'},
  {id: 'c14', name: 'Dedi Kurniawan', phone: '0812-2000-0014', address: 'Jl. Bendungan No. 5'},
  {id: 'c15', name: 'Nia Ramadhani', phone: '0812-2000-0015', address: 'Kp. Bendungan'},
  {id: 'c16', name: 'Eko Saputra', phone: '0812-2000-0016', address: 'Jl. Bendungan No. 19'}
] AS c
CREATE (:Customer {id: c.id, name: c.name, phone: c.phone, address: c.address, since: date('2026-01-01')});

// --- STOCKS (warung -> product, some deliberately low) -----------------------
UNWIND [
  {w: 'w1', p: 'p1', stock: 12}, {w: 'w1', p: 'p2', stock: 9}, {w: 'w1', p: 'p3', stock: 3},
  {w: 'w1', p: 'p4', stock: 15}, {w: 'w1', p: 'p5', stock: 20}, {w: 'w1', p: 'p6', stock: 8},
  {w: 'w1', p: 'p7', stock: 5}, {w: 'w1', p: 'p8', stock: 22}, {w: 'w1', p: 'p9', stock: 40},
  {w: 'w1', p: 'p10', stock: 18}, {w: 'w1', p: 'p11', stock: 11}, {w: 'w1', p: 'p12', stock: 7},
  {w: 'w1', p: 'p13', stock: 4}, {w: 'w1', p: 'p14', stock: 60}, {w: 'w1', p: 'p15', stock: 9},
  {w: 'w1', p: 'p16', stock: 14}, {w: 'w1', p: 'p17', stock: 10}, {w: 'w1', p: 'p18', stock: 6},
  {w: 'w1', p: 'p19', stock: 4}, {w: 'w1', p: 'p20', stock: 8}, {w: 'w1', p: 'p21', stock: 13},
  {w: 'w1', p: 'p22', stock: 30}, {w: 'w1', p: 'p23', stock: 2}, {w: 'w1', p: 'p24', stock: 16},
  {w: 'w1', p: 'p25', stock: 25}, {w: 'w1', p: 'p26', stock: 6}, {w: 'w1', p: 'p27', stock: 5},
  {w: 'w1', p: 'p28', stock: 12}, {w: 'w1', p: 'p29', stock: 9}, {w: 'w1', p: 'p30', stock: 17},
  {w: 'w2', p: 'p1', stock: 10}, {w: 'w2', p: 'p2', stock: 7}, {w: 'w2', p: 'p3', stock: 6},
  {w: 'w2', p: 'p5', stock: 14}, {w: 'w2', p: 'p6', stock: 10}, {w: 'w2', p: 'p7', stock: 18},
  {w: 'w2', p: 'p9', stock: 25}, {w: 'w2', p: 'p11', stock: 8}, {w: 'w2', p: 'p19', stock: 20},
  {w: 'w2', p: 'p21', stock: 9},
  {w: 'w3', p: 'p1', stock: 8}, {w: 'w3', p: 'p2', stock: 11}, {w: 'w3', p: 'p4', stock: 9},
  {w: 'w3', p: 'p5', stock: 12}, {w: 'w3', p: 'p6', stock: 7}, {w: 'w3', p: 'p7', stock: 15},
  {w: 'w3', p: 'p10', stock: 10}, {w: 'w3', p: 'p14', stock: 40}, {w: 'w3', p: 'p19', stock: 12}
] AS s
MATCH (w:Warung {id: s.w}), (p:Product {id: s.p})
CREATE (w)-[:STOCKS {stock: s.stock, price: p.price}]->(p);

// --- SUPPLIES (supplier -> product) -----------------------------------------
UNWIND [
  {s: 's1', p: 'p1', price: 60000, lead: 2}, {s: 's1', p: 'p2', price: 53000, lead: 2},
  {s: 's1', p: 'p5', price: 16000, lead: 2}, {s: 's1', p: 'p24', price: 12500, lead: 3},
  {s: 's1', p: 'p25', price: 5000, lead: 3}, {s: 's1', p: 'p28', price: 10500, lead: 3},
  {s: 's1', p: 'p23', price: 19500, lead: 1},
  {s: 's2', p: 'p1', price: 61000, lead: 3}, {s: 's2', p: 'p2', price: 54000, lead: 3},
  {s: 's2', p: 'p3', price: 39000, lead: 3}, {s: 's2', p: 'p4', price: 20000, lead: 3},
  {s: 's2', p: 'p5', price: 16200, lead: 3}, {s: 's2', p: 'p18', price: 32000, lead: 4},
  {s: 's2', p: 'p29', price: 9500, lead: 4}, {s: 's2', p: 'p26', price: 16000, lead: 2},
  {s: 's2', p: 'p27', price: 13000, lead: 2},
  {s: 's3', p: 'p6', price: 25000, lead: 1},
  {s: 's4', p: 'p7', price: 3400, lead: 1}, {s: 's4', p: 'p8', price: 3000, lead: 1},
  {s: 's4', p: 'p13', price: 4200, lead: 2}, {s: 's4', p: 'p14', price: 800, lead: 2},
  {s: 's4', p: 'p15', price: 19500, lead: 2}, {s: 's4', p: 'p22', price: 1600, lead: 1},
  {s: 's4', p: 'p30', price: 10000, lead: 2}, {s: 's4', p: 'p21', price: 22500, lead: 2},
  {s: 's5', p: 'p3', price: 39500, lead: 2}, {s: 's5', p: 'p4', price: 20500, lead: 2},
  {s: 's5', p: 'p5', price: 16500, lead: 2}, {s: 's5', p: 'p16', price: 21000, lead: 3},
  {s: 's5', p: 'p17', price: 15500, lead: 3},
  {s: 's6', p: 'p9', price: 1200, lead: 2}, {s: 's6', p: 'p10', price: 6500, lead: 2},
  {s: 's6', p: 'p11', price: 11000, lead: 3}, {s: 's6', p: 'p12', price: 16500, lead: 3},
  {s: 's6', p: 'p19', price: 3200, lead: 1}, {s: 's6', p: 'p20', price: 17500, lead: 1}
] AS s
MATCH (sup:Supplier {id: s.s}), (p:Product {id: s.p})
CREATE (sup)-[:SUPPLIES {price: s.price, leadDays: s.lead}]->(p);

// --- BUYS_FROM (warung -> supplier) -----------------------------------------
UNWIND [
  {w: 'w1', s: 's1', since: '2024-01-15'}, {w: 'w1', s: 's2', since: '2024-03-02'},
  {w: 'w1', s: 's4', since: '2024-01-15'}, {w: 'w2', s: 's1', since: '2024-06-10'},
  {w: 'w2', s: 's3', since: '2024-06-10'}, {w: 'w2', s: 's5', since: '2025-02-01'},
  {w: 'w3', s: 's2', since: '2025-01-20'}, {w: 'w3', s: 's4', since: '2025-01-20'},
  {w: 'w3', s: 's6', since: '2025-04-11'}
] AS b
MATCH (w:Warung {id: b.w}), (s:Supplier {id: b.s})
CREATE (w)-[:BUYS_FROM {since: date(b.since)}]->(s);

// --- FREQUENTS (customer -> warung) -----------------------------------------
UNWIND [
  {c: 'c1', w: 'w1'}, {c: 'c2', w: 'w1'}, {c: 'c3', w: 'w1'}, {c: 'c4', w: 'w1'},
  {c: 'c5', w: 'w1'}, {c: 'c6', w: 'w1'}, {c: 'c7', w: 'w1'}, {c: 'c8', w: 'w1'},
  {c: 'c9', w: 'w1'}, {c: 'c10', w: 'w1'},
  {c: 'c11', w: 'w2'}, {c: 'c12', w: 'w2'}, {c: 'c13', w: 'w2'},
  {c: 'c14', w: 'w3'}, {c: 'c15', w: 'w3'}, {c: 'c16', w: 'w3'}
] AS f
MATCH (c:Customer {id: f.c}), (w:Warung {id: f.w})
CREATE (c)-[:FREQUENTS]->(w);

// --- Orders ------------------------------------------------------------------
UNWIND [
  {id: 'o1', c: 'c1', w: 'w1', d: '2026-11-03', total: 88000, status: 'paid', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p7', qty: 5, price: 4000}, {p: 'p9', qty: 2, price: 1500}]},
  {id: 'o2', c: 'c1', w: 'w1', d: '2026-11-10', total: 64500, status: 'paid', items: [{p: 'p5', qty: 1, price: 17500}, {p: 'p6', qty: 1, price: 28000}, {p: 'p19', qty: 2, price: 4000}, {p: 'p22', qty: 3, price: 2000}, {p: 'p14', qty: 5, price: 1000}]},
  {id: 'o3', c: 'c1', w: 'w1', d: '2026-11-17', total: 69000, status: 'paid', items: [{p: 'p3', qty: 1, price: 42000}, {p: 'p8', qty: 4, price: 3500}, {p: 'p13', qty: 1, price: 5000}, {p: 'p10', qty: 1, price: 8000}]},
  {id: 'o4', c: 'c1', w: 'w1', d: '2026-11-24', total: 110000, status: 'paid', items: [{p: 'p2', qty: 1, price: 58000}, {p: 'p6', qty: 1, price: 28000}, {p: 'p16', qty: 1, price: 24000}]},
  {id: 'o5', c: 'c2', w: 'w1', d: '2026-11-04', total: 97000, status: 'paid', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p11', qty: 1, price: 13000}, {p: 'p12', qty: 1, price: 19000}]},
  {id: 'o6', c: 'c2', w: 'w1', d: '2026-11-11', total: 79500, status: 'paid', items: [{p: 'p4', qty: 1, price: 22000}, {p: 'p5', qty: 1, price: 17500}, {p: 'p7', qty: 10, price: 4000}]},
  {id: 'o7', c: 'c2', w: 'w1', d: '2026-11-18', total: 61000, status: 'paid', items: [{p: 'p6', qty: 1, price: 28000}, {p: 'p26', qty: 1, price: 18000}, {p: 'p27', qty: 1, price: 15000}]},
  {id: 'o8', c: 'c3', w: 'w1', d: '2026-11-05', total: 75000, status: 'paid', items: [{p: 'p7', qty: 10, price: 4000}, {p: 'p9', qty: 10, price: 1500}, {p: 'p19', qty: 5, price: 4000}]},
  {id: 'o9', c: 'c3', w: 'w1', d: '2026-11-12', total: 107000, status: 'paid', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p3', qty: 1, price: 42000}]},
  {id: 'o10', c: 'c4', w: 'w1', d: '2026-11-06', total: 55500, status: 'paid', items: [{p: 'p21', qty: 2, price: 25000}, {p: 'p9', qty: 1, price: 1500}, {p: 'p19', qty: 1, price: 4000}]},
  {id: 'o11', c: 'c5', w: 'w1', d: '2026-11-07', total: 90000, status: 'paid', items: [{p: 'p2', qty: 1, price: 58000}, {p: 'p24', qty: 1, price: 14000}, {p: 'p25', qty: 1, price: 6000}, {p: 'p28', qty: 1, price: 12000}]},
  {id: 'o12', c: 'c6', w: 'w1', d: '2026-11-08', total: 78000, status: 'paid', items: [{p: 'p6', qty: 2, price: 28000}, {p: 'p15', qty: 1, price: 22000}]},
  {id: 'o13', c: 'c7', w: 'w1', d: '2026-11-09', total: 65000, status: 'paid', items: [{p: 'p18', qty: 1, price: 35000}, {p: 'p29', qty: 1, price: 11000}, {p: 'p12', qty: 1, price: 19000}]},
  {id: 'o14', c: 'c8', w: 'w1', d: '2026-11-13', total: 61000, status: 'paid', items: [{p: 'p4', qty: 1, price: 22000}, {p: 'p17', qty: 1, price: 18000}, {p: 'p8', qty: 6, price: 3500}]},
  {id: 'o15', c: 'c9', w: 'w1', d: '2026-11-14', total: 87000, status: 'paid', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p13', qty: 2, price: 5000}, {p: 'p30', qty: 1, price: 12000}]},
  {id: 'o16', c: 'c10', w: 'w1', d: '2026-11-15', total: 57500, status: 'paid', items: [{p: 'p5', qty: 1, price: 17500}, {p: 'p6', qty: 1, price: 28000}, {p: 'p19', qty: 3, price: 4000}]},
  {id: 'o17', c: 'c11', w: 'w2', d: '2026-11-06', total: 85000, status: 'paid', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p7', qty: 5, price: 4000}]},
  {id: 'o18', c: 'c12', w: 'w2', d: '2026-11-12', total: 49500, status: 'paid', items: [{p: 'p3', qty: 1, price: 42000}, {p: 'p9', qty: 5, price: 1500}]},
  {id: 'o19', c: 'c13', w: 'w2', d: '2026-11-18', total: 71000, status: 'paid', items: [{p: 'p2', qty: 1, price: 58000}, {p: 'p11', qty: 1, price: 13000}]},
  {id: 'o20', c: 'c14', w: 'w3', d: '2026-11-07', total: 40000, status: 'paid', items: [{p: 'p4', qty: 1, price: 22000}, {p: 'p10', qty: 1, price: 8000}, {p: 'p14', qty: 10, price: 1000}]},
  {id: 'o21', c: 'c15', w: 'w3', d: '2026-11-13', total: 93000, status: 'paid', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p6', qty: 1, price: 28000}]},
  {id: 'o22', c: 'c16', w: 'w3', d: '2026-11-19', total: 48000, status: 'paid', items: [{p: 'p7', qty: 8, price: 4000}, {p: 'p19', qty: 4, price: 4000}]},
  {id: 'o23', c: 'c1', w: 'w1', d: '2026-11-27', total: 135000, status: 'bon', items: [{p: 'p1', qty: 1, price: 65000}, {p: 'p3', qty: 1, price: 42000}, {p: 'p6', qty: 1, price: 28000}]},
  {id: 'o24', c: 'c5', w: 'w1', d: '2026-11-28', total: 78000, status: 'bon', items: [{p: 'p2', qty: 1, price: 58000}, {p: 'p7', qty: 5, price: 4000}]}
] AS o
MATCH (c:Customer {id: o.c}), (w:Warung {id: o.w})
CREATE (c)-[:PLACED]->(ord:Order {id: o.id, date: date(o.d), total: o.total, status: o.status})-[:AT]->(w)
WITH o, ord
UNWIND o.items AS it
MATCH (p:Product {id: it.p})
CREATE (ord)-[:CONTAINS {qty: it.qty, price: it.price}]->(p);

// --- OWES / bon (customer -> warung) -----------------------------------------
UNWIND [
  {c: 'c1', w: 'w1', amount: 135000, since: '2026-11-27', due: '2026-12-04', status: 'open'},
  {c: 'c5', w: 'w1', amount: 78000, since: '2026-11-28', due: '2026-12-05', status: 'open'},
  {c: 'c2', w: 'w1', amount: 45000, since: '2026-11-15', due: '2026-11-29', status: 'open'},
  {c: 'c3', w: 'w1', amount: 62000, since: '2026-11-10', due: '2026-11-28', status: 'open'},
  {c: 'c4', w: 'w1', amount: 30000, since: '2026-11-20', due: '2026-12-03', status: 'open'},
  {c: 'c6', w: 'w1', amount: 55000, since: '2026-11-18', due: '2026-12-02', status: 'open'},
  {c: 'c7', w: 'w1', amount: 40000, since: '2026-11-22', due: '2026-12-06', status: 'open'},
  {c: 'c8', w: 'w1', amount: 25000, since: '2026-11-25', due: '2026-12-08', status: 'open'},
  {c: 'c9', w: 'w1', amount: 87000, since: '2026-11-14', due: '2026-11-30', status: 'open'},
  {c: 'c10', w: 'w1', amount: 33000, since: '2026-11-21', due: '2026-12-07', status: 'open'},
  {c: 'c11', w: 'w2', amount: 50000, since: '2026-11-19', due: '2026-12-01', status: 'open'},
  {c: 'c12', w: 'w2', amount: 28000, since: '2026-11-23', due: '2026-12-09', status: 'open'},
  {c: 'c14', w: 'w3', amount: 41000, since: '2026-11-17', due: '2026-12-04', status: 'open'},
  {c: 'c15', w: 'w3', amount: 66000, since: '2026-11-12', due: '2026-11-27', status: 'open'},
  {c: 'c16', w: 'w3', amount: 22000, since: '2026-11-26', due: '2026-12-20', status: 'open'},
  {c: 'c2', w: 'w1', amount: 38000, since: '2026-11-02', due: '2026-11-16', status: 'paid'}
] AS b
MATCH (c:Customer {id: b.c}), (w:Warung {id: b.w})
CREATE (c)-[:OWES {amount: b.amount, since: date(b.since), dueDate: date(b.due), status: b.status}]->(w);
