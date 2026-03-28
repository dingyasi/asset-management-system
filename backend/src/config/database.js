const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = path.join(dataDir, 'assets.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('数据库连接失败:', err);
  } else {
    console.log('数据库连接成功');
  }
});

db.serialize(() => {
  // 创建资产表
  db.run(`
    CREATE TABLE IF NOT EXISTS assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_no TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT,
      model TEXT,
      purchase_date TEXT NOT NULL,
      purchase_price REAL NOT NULL,
      location TEXT,
      status TEXT NOT NULL DEFAULT 'idle',
      remark TEXT,
      is_deleted INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建索引
  db.run(`CREATE INDEX IF NOT EXISTS idx_assets_name ON assets(name)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(category)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_assets_is_deleted ON assets(is_deleted)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_assets_purchase_date ON assets(purchase_date)`);

  // 创建操作日志表
  db.run(`
    CREATE TABLE IF NOT EXISTS operation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operation_type TEXT NOT NULL,
      asset_id INTEGER,
      asset_no TEXT,
      old_data TEXT,
      new_data TEXT,
      operator TEXT DEFAULT 'system',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;
