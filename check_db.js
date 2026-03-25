const initSqlJs = require('sql.js');
const fs = require('fs');

(async () => {
  const SQL = await initSqlJs();
  const buffer = fs.readFileSync('sunger_kesim.db');
  const db = new SQL.Database(buffer);
  
  const stmt = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='stock'");
  while (stmt.step()) {
    console.log(stmt.getAsObject().sql);
  }
  stmt.free();
  
  // Also check if any stock entries exist
  const stmt2 = db.prepare("SELECT COUNT(*) as count FROM stock");
  stmt2.step();
  console.log('Stock count:', stmt2.getAsObject().count);
  stmt2.free();
  
  db.close();
})();
