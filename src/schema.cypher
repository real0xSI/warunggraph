// WarungGraph schema — constraints + indexes (Cypher 25 DDL).
// Applied by src/seed.js before loading data/seed.cypher.

CREATE CONSTRAINT warung_id_unique IF NOT EXISTS
FOR (w:Warung) REQUIRE w.id IS UNIQUE;

CREATE CONSTRAINT customer_id_unique IF NOT EXISTS
FOR (c:Customer) REQUIRE c.id IS UNIQUE;

CREATE CONSTRAINT product_id_unique IF NOT EXISTS
FOR (p:Product) REQUIRE p.id IS UNIQUE;

CREATE CONSTRAINT supplier_id_unique IF NOT EXISTS
FOR (s:Supplier) REQUIRE s.id IS UNIQUE;

CREATE CONSTRAINT order_id_unique IF NOT EXISTS
FOR (o:Order) REQUIRE o.id IS UNIQUE;

CREATE INDEX customer_name IF NOT EXISTS
FOR (c:Customer) ON (c.name);

CREATE INDEX product_name IF NOT EXISTS
FOR (p:Product) ON (p.name);

CREATE INDEX owes_due_date IF NOT EXISTS
FOR ()-[o:OWES]-() ON (o.dueDate);
