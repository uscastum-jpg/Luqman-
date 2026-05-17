import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import cors from "cors";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const db = new Database("scraptrack.db");

  // Initialize Database
  db.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'open',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      closedAt DATETIME
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_number TEXT NOT NULL,
      customer_name TEXT,
      customer_phone TEXT,
      total_weight REAL DEFAULT 0,
      grand_total REAL DEFAULT 0,
      advance REAL DEFAULT 0,
      paid_cash REAL DEFAULT 0,
      remaining REAL DEFAULT 0,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      batch_id INTEGER,
      FOREIGN KEY(batch_id) REFERENCES batches(id)
    );

    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER,
      item_name TEXT,
      weight REAL DEFAULT 0,
      rate REAL DEFAULT 0,
      total REAL DEFAULT 0,
      FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_name TEXT UNIQUE,
      total_weight REAL DEFAULT 0,
      avg_rate REAL DEFAULT 0,
      stock_value REAL DEFAULT 0,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS payment_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER,
      amount REAL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS suggested_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE
    );
  `);

  // Seed initial suggested items if empty
  const initialItems = [
    "Copper", "Petal", "Narma Silver", "Sakhth Silver", "Battery", "Jastha",
    "Thanda Thamba", "Aluminium", "Daba", "Thanba Barthan", "Steel", "Tope Daby",
    "Radiator", "AC Jally", "Compressor", "Ledar"
  ];
  const count = db.prepare("SELECT count(*) as count FROM suggested_items").get() as { count: number };
  if (count.count === 0) {
    const insert = db.prepare("INSERT INTO suggested_items (name) VALUES (?)");
    initialItems.forEach(item => insert.run(item));
  }

  // Ensure an open batch exists
  const activeBatch = db.prepare("SELECT id FROM batches WHERE status = 'open'").get() as { id: number } | undefined;
  if (!activeBatch) {
    const lastBatch = db.prepare("SELECT name FROM batches ORDER BY id DESC LIMIT 1").get() as { name: string } | undefined;
    let nextNum = 1;
    if (lastBatch) {
      const match = lastBatch.name.match(/\d+/);
      if (match) nextNum = parseInt(match[0]) + 1;
    }
    const name = `Batch ${nextNum.toString().padStart(3, '0')}`;
    db.prepare("INSERT INTO batches (name) VALUES (?)").run(name);
  }

  app.use(cors());
  app.use(express.json());

  // API Routes

  // Batches
  app.get("/api/batches", (req, res) => {
    const batches = db.prepare("SELECT * FROM batches ORDER BY id DESC").all();
    res.json(batches);
  });

  app.post("/api/batches/close", (req, res) => {
    const active = db.prepare("SELECT id, name FROM batches WHERE status = 'open'").get() as { id: number, name: string };
    if (!active) return res.status(400).json({ error: "No open batch" });

    db.prepare("UPDATE batches SET status = 'closed', closedAt = CURRENT_TIMESTAMP WHERE id = ?").run(active.id);
    
    // Create new batch
    const match = active.name.match(/\d+/);
    const nextNum = match ? parseInt(match[0]) + 1 : 1;
    const name = `Batch ${nextNum.toString().padStart(3, '0')}`;
    db.prepare("INSERT INTO batches (name) VALUES (?)").run(name);

    res.json({ message: "Batch closed and new one created" });
  });

  // Items / Suggestions
  app.get("/api/suggestions", (req, res) => {
    const items = db.prepare("SELECT name FROM suggested_items ORDER BY name ASC").all();
    res.json(items.map((i: any) => i.name));
  });

  // Invoices
  app.get("/api/invoices", (req, res) => {
    const batchId = req.query.batchId;
    const q = batchId 
      ? "SELECT * FROM invoices WHERE batch_id = ? ORDER BY id DESC"
      : "SELECT * FROM invoices ORDER BY id DESC";
    const invoices = db.prepare(q).all(batchId ? [batchId] : []);
    res.json(invoices);
  });

  app.get("/api/invoices/:id", (req, res) => {
    const invoice = db.prepare("SELECT * FROM invoices WHERE id = ?").get(req.params.id);
    const items = db.prepare("SELECT * FROM invoice_items WHERE invoice_id = ?").all(req.params.id);
    res.json({ ...invoice, items });
  });

  app.post("/api/invoices", (req, res) => {
    const { 
      customer_name, customer_phone, items, advance, paid_cash, grand_total, total_weight 
    } = req.body;

    const activeBatch = db.prepare("SELECT id FROM batches WHERE status = 'open'").get() as { id: number };
    if (!activeBatch) return res.status(400).json({ error: "No open batch" });

    // Generate Invoice Number
    const lastInv = db.prepare("SELECT invoice_number FROM invoices ORDER BY id DESC LIMIT 1").get() as { invoice_number: string } | undefined;
    let nextNum = 1;
    if (lastInv) {
      const match = lastInv.invoice_number.match(/\d+/);
      if (match) nextNum = parseInt(match[0]) + 1;
    }
    const invoice_number = `INV-${nextNum.toString().padStart(3, '0')}`;

    const remaining = grand_total - advance - paid_cash;
    const status = remaining <= 0 ? 'paid' : 'pending';

    const transaction = db.transaction(() => {
      const result = db.prepare(`
        INSERT INTO invoices (invoice_number, customer_name, customer_phone, total_weight, grand_total, advance, paid_cash, remaining, status, batch_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(invoice_number, customer_name, customer_phone, total_weight, grand_total, advance, paid_cash, remaining, status, activeBatch.id);

      const invoiceId = result.lastInsertRowid;

      // Add Payment History
      if (paid_cash > 0) {
        db.prepare("INSERT INTO payment_history (invoice_id, amount) VALUES (?, ?)").run(invoiceId, paid_cash);
      }

      items.forEach((item: any) => {
        if (!item.item_name || !item.weight) return;
        
        db.prepare(`
          INSERT INTO invoice_items (invoice_id, item_name, weight, rate, total)
          VALUES (?, ?, ?, ?, ?)
        `).run(invoiceId, item.item_name, item.weight, item.rate, item.total);

        // Update Suggested Items
        db.prepare("INSERT OR IGNORE INTO suggested_items (name) VALUES (?)").run(item.item_name);

        // Update Inventory
        const currentStock = db.prepare("SELECT * FROM inventory WHERE item_name = ?").get(item.item_name) as any;
        if (currentStock) {
          const newWeight = currentStock.total_weight + item.weight;
          const newValue = currentStock.stock_value + item.total;
          const newAvg = newValue / newWeight;
          db.prepare(`
            UPDATE inventory SET total_weight = ?, avg_rate = ?, stock_value = ?, updatedAt = CURRENT_TIMESTAMP
            WHERE item_name = ?
          `).run(newWeight, newAvg, newValue, item.item_name);
        } else {
          db.prepare(`
            INSERT INTO inventory (item_name, total_weight, avg_rate, stock_value)
            VALUES (?, ?, ?, ?)
          `).run(item.item_name, item.weight, item.rate, item.total);
        }
      });

      return invoiceId;
    });

    try {
      const id = transaction();
      res.json({ id, invoice_number });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to save invoice" });
    }
  });

  app.delete("/api/invoices/:id", (req, res) => {
    const invoiceId = req.params.id;
    const transaction = db.transaction(() => {
      const items = db.prepare("SELECT * FROM invoice_items WHERE invoice_id = ?").all(invoiceId) as any[];
      
      // Reverse Inventory
      items.forEach(item => {
        const currentStock = db.prepare("SELECT * FROM inventory WHERE item_name = ?").get(item.item_name) as any;
        if (currentStock) {
          const newWeight = Math.max(0, currentStock.total_weight - item.weight);
          const newValue = Math.max(0, currentStock.stock_value - item.total);
          const newAvg = newWeight > 0 ? newValue / newWeight : 0;
          db.prepare(`
            UPDATE inventory SET total_weight = ?, avg_rate = ?, stock_value = ? WHERE item_name = ?
          `).run(newWeight, newAvg, newValue, item.item_name);
        }
      });

      db.prepare("DELETE FROM invoices WHERE id = ?").run(invoiceId);
    });

    try {
      transaction();
      res.json({ message: "Invoice deleted" });
    } catch (err) {
      res.status(500).json({ error: "Failed to delete invoice" });
    }
  });

  // Payments
  app.get("/api/pending-payments", (req, res) => {
    const pending = db.prepare("SELECT * FROM invoices WHERE remaining > 0 ORDER BY id DESC").all();
    res.json(pending);
  });

  app.post("/api/payments", (req, res) => {
    const { invoice_id, amount } = req.body;
    const inv = db.prepare("SELECT remaining, grand_total FROM invoices WHERE id = ?").get(invoice_id) as any;
    if (!inv) return res.status(404).json({ error: "Invoice not found" });

    const newRemaining = Math.max(0, inv.remaining - amount);
    const status = newRemaining <= 0 ? 'paid' : 'pending';

    const transaction = db.transaction(() => {
      db.prepare("UPDATE invoices SET remaining = ?, status = ? WHERE id = ?").run(newRemaining, status, invoice_id);
      db.prepare("INSERT INTO payment_history (invoice_id, amount) VALUES (?, ?)").run(invoice_id, amount);
    });

    try {
      transaction();
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to record payment" });
    }
  });

  // Inventory
  app.get("/api/inventory", (req, res) => {
    const items = db.prepare("SELECT * FROM inventory ORDER BY total_weight DESC").all();
    res.json(items);
  });

  // Reports
  app.get("/api/reports", (req, res) => {
    const totalInventoryValue = db.prepare("SELECT SUM(stock_value) as total FROM inventory").get() as any;
    const totalPending = db.prepare("SELECT SUM(remaining) as total FROM invoices").get() as any;
    
    const today = new Date().toISOString().split('T')[0];
    const dailyTotal = db.prepare("SELECT SUM(grand_total) as total FROM invoices WHERE date(createdAt) = ?").get(today) as any;
    
    res.json({
      inventoryValue: totalInventoryValue.total || 0,
      pendingTotal: totalPending.total || 0,
      dailyTotal: dailyTotal.total || 0
    });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
