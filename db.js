const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'leads.db');

let db = null;

function persistDatabase() {
  if (!db) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDatabase() {
  if (db) return db;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      car_class TEXT NOT NULL,
      services_json TEXT NOT NULL,
      total_price INTEGER NOT NULL,
      telegram_sent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  persistDatabase();
  return db;
}

function saveLead({ name, phone, carClass, services, totalPrice }) {
  if (!db) {
    throw new Error('Database is not initialized');
  }

  const createdAt = new Date().toISOString();
  db.run(
    `INSERT INTO leads (name, phone, car_class, services_json, total_price, telegram_sent, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`,
    [name, phone, carClass, JSON.stringify(services), totalPrice, createdAt]
  );

  const stmt = db.prepare('SELECT last_insert_rowid() AS id');
  let id = null;
  if (stmt.step()) {
    id = stmt.getAsObject().id;
  }
  stmt.free();

  persistDatabase();
  return { id, createdAt };
}

function markTelegramSent(id) {
  if (!db || id == null) return;
  db.run('UPDATE leads SET telegram_sent = 1 WHERE id = ?', [id]);
  persistDatabase();
}

module.exports = {
  DB_PATH,
  initDatabase,
  saveLead,
  markTelegramSent,
};
