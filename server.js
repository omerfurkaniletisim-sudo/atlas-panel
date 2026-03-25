const express = require('express');
const cors = require('cors');
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3000;

let db;
const dbPath = 'sunger_kesim.db';

// Session secret - production'da environment variable kullanılmalı
const SESSION_SECRET = process.env.SESSION_SECRET || 'atlas-sunger-kesim-2026-secret-key-change-in-production';

// Veritabanını başlat
async function initDatabase() {
  const SQL = await initSqlJs();
  
  // Eğer veritabanı dosyası varsa yükle, yoksa yeni oluştur
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Veritabanı tabloları oluştur
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME
    );

    CREATE TABLE IF NOT EXISTS dansites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      value INTEGER UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS calculations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      dansite INTEGER NOT NULL,
      results TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      olcu TEXT NOT NULL,
      adet INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS stock (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dns INTEGER NOT NULL,
      blok_no TEXT,
      blok_eni REAL NOT NULL,
      blok_boyu REAL NOT NULL,
      blok_yuksekligi REAL NOT NULL,
      uretim_tarihi DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Varsayılan admin kullanıcısı oluştur (eğer yoksa)
  await createDefaultAdmin();

  // Varsayılan dansiteleri ekle (eğer yoksa)
  const defaultDansites = [18, 20, 22, 25, 28, 30, 33, 35, 38, 40];
  defaultDansites.forEach(d => {
    try {
      db.run('INSERT OR IGNORE INTO dansites (value) VALUES (?)', [d]);
    } catch (error) {
      // Ignore duplicates
    }
  });

  // Veritabanını diske kaydet
  saveDatabase();
}

// Varsayılan admin kullanıcısı oluştur
async function createDefaultAdmin() {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  stmt.bind(['admin']);
  const existingUser = stmt.step();
  stmt.free();

  if (!existingUser) {
    // Şifre: atlas123
    const passwordHash = await bcrypt.hash('atlas123', 10);
    db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      ['admin', passwordHash, 'admin']);
    console.log('✓ Varsayılan admin kullanıcısı oluşturuldu (admin / atlas123)');
  }
}

// Veritabanını diske kaydet
function saveDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Session middleware
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 saat
    httpOnly: true,
    secure: false // Production'da HTTPS kullanılırsa true olmalı
  }
}));

// Auth middleware - oturum kontrolü
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  
  // API istekleri için 401 döndür
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({
      authenticated: false,
      message: 'Oturum gerekli'
    });
  }
  
  // Sayfa istekleri için login'e yönlendir
  return res.redirect('/login.html');
}

// Login sayfası ve auth endpoint'leri hariç her yerde auth gerekli
app.use((req, res, next) => {
  // Login sayfası, auth endpoint'leri ve statik dosyalar için auth gerekmez
  if (req.path === '/login.html' ||
      req.path.startsWith('/api/auth/') ||
      req.path.startsWith('/login.') ||
      req.path === '/') {
    return next();
  }
  return requireAuth(req, res, next);
});

// ==================== AUTH API ====================

// Login
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Kullanıcı adı ve şifre gerekli'
    });
  }

  try {
    // Kullanıcıyı bul
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    stmt.bind([username]);
    const hasRow = stmt.step();
    
    if (!hasRow) {
      stmt.free();
      return res.status(401).json({
        success: false,
        message: 'Kullanıcı adı veya şifre hatalı'
      });
    }
    
    const user = stmt.getAsObject();
    stmt.free();

    // Şifre kontrolü
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Kullanıcı adı veya şifre hatalı'
      });
    }

    // Session oluştur
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.role = user.role;

    // Son giriş zamanını güncelle
    db.run('UPDATE users SET last_login = datetime("now") WHERE id = ?', [user.id]);
    saveDatabase();

    res.json({
      success: true,
      message: 'Giriş başarılı',
      user: {
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası'
    });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Çıkış yapılamadı'
      });
    }
    res.json({
      success: true,
      message: 'Çıkış yapıldı'
    });
  });
});

// Oturum kontrolü
app.get('/api/auth/check', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({
      authenticated: true,
      user: {
        username: req.session.username,
        role: req.session.role
      }
    });
  } else {
    res.json({
      authenticated: false
    });
  }
});

// ==================== API Endpoints ====================

// Dansiteleri getir
app.get('/api/dansites', (req, res) => {
  const stmt = db.prepare('SELECT * FROM dansites ORDER BY value ASC');
  const dansites = [];
  while (stmt.step()) {
    dansites.push(stmt.getAsObject());
  }
  stmt.free();
  res.json(dansites);
});

// Dansite ekle
app.post('/api/dansites', (req, res) => {
  const { value } = req.body;
  try {
    db.run('INSERT INTO dansites (value) VALUES (?)', [value]);
    saveDatabase();
    const stmt = db.prepare('SELECT last_insert_rowid() as id');
    stmt.step();
    const result = stmt.getAsObject();
    stmt.free();
    res.json({ id: result.id, value });
  } catch (error) {
    res.status(400).json({ error: 'Dansite zaten mevcut veya hatalı değer!' });
  }
});

// Dansite sil
app.delete('/api/dansites/:value', (req, res) => {
  const { value } = req.params;
  db.run('DELETE FROM dansites WHERE value = ?', [value]);
  saveDatabase();
  res.json({ success: true });
});

// Hesaplama kaydet
app.post('/api/calculations', (req, res) => {
  const { date, dansite, results } = req.body;
  db.run(
    'INSERT INTO calculations (date, dansite, results) VALUES (?, ?, ?)',
    [date, dansite, JSON.stringify(results)]
  );
  saveDatabase();
  const stmt = db.prepare('SELECT last_insert_rowid() as id');
  stmt.step();
  const result = stmt.getAsObject();
  stmt.free();
  res.json({ id: result.id });
});

// Günlük hesaplamaları getir
app.get('/api/calculations/daily/:date', (req, res) => {
  const { date } = req.params;
  const stmt = db.prepare('SELECT * FROM calculations WHERE date = ?');
  stmt.bind([date]);
  const calculations = [];
  while (stmt.step()) {
    const calc = stmt.getAsObject();
    calc.results = JSON.parse(calc.results);
    calculations.push(calc);
  }
  stmt.free();
  res.json(calculations);
});

// Tüm hesaplamaları getir
app.get('/api/calculations', (req, res) => {
  const stmt = db.prepare('SELECT * FROM calculations ORDER BY created_at DESC');
  const calculations = [];
  while (stmt.step()) {
    const calc = stmt.getAsObject();
    calc.results = JSON.parse(calc.results);
    calculations.push(calc);
  }
  stmt.free();
  res.json(calculations);
});

// Geçmişi temizle
app.delete('/api/calculations', (req, res) => {
  db.run('DELETE FROM calculations');
  saveDatabase();
  res.json({ success: true });
});

// ==================== STOK API ====================

// Tüm stokları getir
app.get('/api/stock', (req, res) => {
  const stmt = db.prepare('SELECT * FROM stock ORDER BY dns ASC, blok_yuksekligi ASC');
  const stocks = [];
  while (stmt.step()) {
    stocks.push(stmt.getAsObject());
  }
  stmt.free();
  res.json(stocks);
});

// DNS'e göre stokları getir
app.get('/api/stock/dns/:dns', (req, res) => {
  const { dns } = req.params;
  const stmt = db.prepare('SELECT * FROM stock WHERE dns = ? ORDER BY blok_yuksekligi ASC');
  stmt.bind([dns]);
  const stocks = [];
  while (stmt.step()) {
    stocks.push(stmt.getAsObject());
  }
  stmt.free();
  res.json(stocks);
});

// Stok ekle
app.post('/api/stock', (req, res) => {
  const { dns, blok_no, blok_eni, blok_boyu, blok_yuksekligi, uretim_tarihi } = req.body;
  
  if (!dns || !blok_eni || !blok_boyu || !blok_yuksekligi) {
    return res.status(400).json({ error: 'Tüm alanlar zorunlu!' });
  }
  
  try {
    db.run(
      'INSERT INTO stock (dns, blok_no, blok_eni, blok_boyu, blok_yuksekligi, uretim_tarihi) VALUES (?, ?, ?, ?, ?, ?)',
      [dns, blok_no || null, blok_eni, blok_boyu, blok_yuksekligi, uretim_tarihi || null]
    );
    saveDatabase();
    const stmt = db.prepare('SELECT last_insert_rowid() as id');
    stmt.step();
    const result = stmt.getAsObject();
    stmt.free();
    res.json({ id: result.id, dns, blok_no, blok_eni, blok_boyu, blok_yuksekligi, uretim_tarihi });
  } catch (error) {
    res.status(400).json({ error: 'Stok eklenemedi!' });
  }
});

// Stok güncelle
app.put('/api/stock/:id', (req, res) => {
  const { id } = req.params;
  const { dns, blok_no, blok_eni, blok_boyu, blok_yuksekligi, uretim_tarihi } = req.body;
  
  if (!dns || !blok_eni || !blok_boyu || !blok_yuksekligi) {
    return res.status(400).json({ error: 'Tüm alanlar zorunlu!' });
  }
  
  db.run(
    'UPDATE stock SET dns = ?, blok_no = ?, blok_eni = ?, blok_boyu = ?, blok_yuksekligi = ?, uretim_tarihi = ? WHERE id = ?',
    [dns, blok_no || null, blok_eni, blok_boyu, blok_yuksekligi, uretim_tarihi || null, id]
  );
  saveDatabase();
  res.json({ success: true });
});

// Stok sil
app.delete('/api/stock/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM stock WHERE id = ?', [id]);
  saveDatabase();
  res.json({ success: true });
});

// En uygun blok yüksekliğini bul (hesaplama için)
app.get('/api/stock/best/:dns', (req, res) => {
  const { dns } = req.params;
  
  // 36 saatten eski blokları getir (kullanılabilir), üretim tarihine göre sırala (FIFO)
  const stmt = db.prepare(`
    SELECT * FROM stock
    WHERE dns = ?
      AND (
        uretim_tarihi IS NULL
        OR datetime(uretim_tarihi) <= datetime('now', '-36 hours')
      )
    ORDER BY uretim_tarihi ASC, blok_yuksekligi ASC
  `);
  stmt.bind([dns]);
  const stocks = [];
  while (stmt.step()) {
    stocks.push(stmt.getAsObject());
  }
  stmt.free();
  
  if (stocks.length === 0) {
    return res.json(null);
  }
  
  // En eski üretilmiş bloğu döndür (FIFO)
  res.json(stocks[0]);
});

// Ana sayfa
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Sunucuyu başlat
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🔷 Sünger Kesim Planlama Sistemi                        ║
║                                                            ║
║   Sunucu çalışıyor: http://localhost:${PORT}                 ║
║                                                            ║
║   Veritabanı: SQLite (sunger_kesim.db)                    ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  if (db) {
    saveDatabase();
    db.close();
  }
  process.exit(0);
});
