# 🔷 Sünger Kesim Planlama Sistemi

Profesyonel 3 Boyutlu Kesim Optimizasyonu - Lokalde Çalışan Web Uygulaması

## 📋 Özellikler

- ✅ **Dansite Yönetimi**: Özel dansite değerleri ekleyin ve yönetin
- ✅ **Excel Entegrasyonu**: Excel'den toplu ürün aktarımı
- ✅ **Optimal Kesim Hesaplama**: 6 farklı yönelim kontrolü ile en verimli kesim planı
- ✅ **İş Emri Oluşturma**: Detaylı, adım adım kesim talimatları
- ✅ **Fire Analizi**: Gerçek zamanlı fire oranı hesaplama
- ✅ **Günlük Raporlama**: PDF formatında günlük kesim raporları
- ✅ **Veritabanı**: SQLite ile kalıcı veri saklama
- ✅ **Modern UI**: Responsive, kullanıcı dostu arayüz

## 🚀 Kurulum

### Gereksinimler

Bu uygulamayı çalıştırmak için **Node.js** gereklidir.

#### Node.js Kurulumu

1. **Node.js İndirin**:
   - [Node.js Resmi Sitesi](https://nodejs.org/)
   - **LTS (Long Term Support)** sürümünü indirin (önerilen)
   - Windows için: `node-vXX.X.X-x64.msi` dosyasını indirin

2. **Node.js Kurun**:
   - İndirdiğiniz `.msi` dosyasını çalıştırın
   - Kurulum sihirbazını takip edin
   - "Add to PATH" seçeneğinin işaretli olduğundan emin olun
   - Kurulum tamamlandıktan sonra bilgisayarınızı **yeniden başlatın**

3. **Kurulumu Kontrol Edin**:
   ```bash
   node --version
   npm --version
   ```
   Versiyon numaralarını görebiliyorsanız kurulum başarılı demektir.

### Proje Kurulumu

1. **Bağımlılıkları Yükleyin**:
   ```bash
   cd atlas
   npm install
   ```

2. **Uygulamayı Başlatın**:
   ```bash
   npm start
   ```

3. **Tarayıcıda Açın**:
   - Otomatik olarak `http://localhost:3000` adresine gidin
   - Manuel: Tarayıcınıza `http://localhost:3000` yazın

## 📁 Proje Yapısı

```
atlas/
├── server.js              # Express backend sunucusu
├── package.json           # Proje bağımlılıkları
├── sunger_kesim.db       # SQLite veritabanı (otomatik oluşur)
└── public/               # Frontend dosyaları
    ├── index.html        # Ana sayfa
    ├── styles.css        # Stil dosyası
    └── app.js            # JavaScript mantığı
```

## 🎯 Kullanım

### 1. Dansite Seçimi
- Açılır menüden mevcut dansiteleri seçin
- Yeni dansite eklemek için "+ Yeni Dansite Ekle" butonuna tıklayın

### 2. Blok Ölçüleri
- **Blok Boyu**: Ana bloğun uzunluğu (cm)
- **Blok Yüksekliği**: Ana bloğun yüksekliği (cm)
- **Maksimum En**: Maksimum izin verilen genişlik (cm)

### 3. Ürün Girişi

#### Excel'den Aktarma:
1. Excel'de iki sütun hazırlayın: `Ölçü` ve `Adet`
2. Örnek: `70x100x10 [TAB] 39`
3. Verileri kopyalayın ve textarea'ya yapıştırın
4. "Excel'den Aktar" butonuna tıklayın

#### Manuel Giriş:
1. "+ Manuel Ürün Ekle" butonuna tıklayın
2. Ölçü formatı: `EnxBoyxKalınlık` (örn: 70x100x10)
3. Adet girin ve "Ekle"ye tıklayın

### 4. Hesaplama
- "🚀 HESAPLA" butonuna tıklayın
- Sistem otomatik olarak:
  - En optimal kesim yönelimini bulur
  - Gereken blok sayısını hesaplar
  - Fire oranını analiz eder
  - Detaylı iş emri oluşturur

### 5. Raporlama
- **Yazdır**: Hesaplama sonuçlarını yazdırın
- **Günlük Rapor**: Günün tüm hesaplamalarını PDF olarak indirin
- **Geçmişi Temizle**: Veritabanındaki tüm kayıtları silin

## 🔧 API Endpoints

Backend API uç noktaları:

```
GET    /api/dansites              # Tüm dansiteleri listele
POST   /api/dansites              # Yeni dansite ekle
DELETE /api/dansites/:value       # Dansite sil

POST   /api/calculations          # Hesaplama kaydet
GET    /api/calculations          # Tüm hesaplamaları getir
GET    /api/calculations/daily/:date  # Günlük hesaplamaları getir
DELETE /api/calculations          # Geçmişi temizle
```

## 🛠️ Teknolojiler

### Backend
- **Node.js**: JavaScript runtime
- **Express**: Web framework
- **better-sqlite3**: SQLite veritabanı
- **CORS**: Cross-origin desteği

### Frontend
- **Vanilla JavaScript**: Framework'süz, saf JS
- **HTML5 & CSS3**: Modern web standartları
- **jsPDF**: PDF oluşturma

## 📊 Veritabanı Şeması

### Dansites Tablosu
```sql
CREATE TABLE dansites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    value INTEGER UNIQUE NOT NULL
);
```

### Calculations Tablosu
```sql
CREATE TABLE calculations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    dansite INTEGER NOT NULL,
    results TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🐛 Sorun Giderme

### Port 3000 kullanımda
Eğer port 3000 başka bir uygulama tarafından kullanılıyorsa:
1. [`server.js`](server.js) dosyasını açın
2. `const PORT = 3000;` satırını bulun
3. 3000'i başka bir port numarasıyla değiştirin (örn: 3001, 8080)

### Veritabanı sorunları
Veritabanı hata veriyorsa:
1. [`sunger_kesim.db`](sunger_kesim.db) dosyasını silin
2. Uygulamayı yeniden başlatın (otomatik oluşturulur)

### npm hataları
```bash
# node_modules klasörünü ve package-lock.json'ı silin
rm -rf node_modules package-lock.json

# Yeniden yükleyin
npm install
```

## 📝 Geliştirme Modu

Geliştirme sırasında otomatik yeniden başlatma için:

```bash
npm run dev
```

Bu komut `nodemon` kullanarak kod değişikliklerinde sunucuyu otomatik yeniler.

## 📄 Lisans

MIT License - İstediğiniz gibi kullanabilirsiniz.

## 🤝 Destek

Sorunlar veya öneriler için GitHub Issues kullanın.

---

**Geliştirici Notu**: Bu uygulama localhost'ta çalışacak şekilde tasarlanmıştır. İnternet bağlantısı sadece jsPDF CDN'i için gereklidir.
