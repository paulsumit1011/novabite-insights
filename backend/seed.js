const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { parse } = require('csv-parse/sync');

const DB_PATH = path.join(__dirname, 'novabite.db');
const CSV_PATH = path.join(__dirname, '../data/novabite_sales_data.csv');

function seed() {
  if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

  const db = new Database(DB_PATH);

  db.exec(`
    CREATE TABLE IF NOT EXISTS sales (
      transaction_id TEXT PRIMARY KEY,
      date TEXT,
      month TEXT,
      quarter TEXT,
      sku TEXT,
      product_name TEXT,
      category TEXT,
      subcategory TEXT,
      region TEXT,
      channel TEXT,
      sales_rep TEXT,
      units_sold REAL,
      unit_price_usd REAL,
      gross_revenue_usd REAL,
      discount_pct REAL,
      net_revenue_usd REAL,
      cogs_usd REAL,
      gross_profit_usd REAL
    )
  `);

  const csv = fs.readFileSync(CSV_PATH, 'utf-8');
  const rows = parse(csv, { columns: true, skip_empty_lines: true });

  const insert = db.prepare(`
    INSERT OR IGNORE INTO sales VALUES (
      @transaction_id, @date, @month, @quarter, @sku, @product_name,
      @category, @subcategory, @region, @channel, @sales_rep,
      @units_sold, @unit_price_usd, @gross_revenue_usd, @discount_pct,
      @net_revenue_usd, @cogs_usd, @gross_profit_usd
    )
  `);

  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  });

  insertMany(rows);
  console.log(`✅ Seeded ${rows.length} rows into novabite.db`);
  db.close();
}

seed();