# cPanel'de Atlas Sünger Kesim Planlama Sistemi Kurulumu

## 📋 Gereksinimler

- cPanel hesabı (Shared Hosting)
- Node.js desteği (cPanel v82+)
- Domain: atlas-panel.com
- En az 512MB RAM

---

## 🚀 Adım Adım Kurulum

### 1. cPanel'de Node.js Kontrolü

1. **cPanel'e giriş yapın** (örn: atlas-panel.com/cpanel)
2. Arama kutusuna **"Node.js"** yazın
3. Eğer **"Setup Node.js App"** görüyorsanız ✅ Node.js destekleniyor
4. Görmüyorsanız ❌ Hosting sağlayıcınızla iletişime geçin

---

### 2. Dosyaları Sunucuya Yükleyin

#### Yöntem A: File Manager ile (Kolay)

1. cPanel → **File Manager**
2. **public_html** klasörüne gidin
3. **atlas** adında yeni klasör oluşturun
4. Bilgisayarınızdaki `C:\Users\User\Desktop\atlas` klasöründeki **TÜM** dosyaları seçin:
   ```
   ✅ node_modules (YÜKLEMEDEN önce silin - sunucuda yeniden kurulacak)
   ✅ public/
   ✅ plans/
   ✅ package.json
   ✅ package-lock.json
   ✅ server.js
   ✅ KURULUM.md
   ✅ README.md
   ✅ check_db.js
   ❌ sunger_kesim.db (yüklemeyin - sunucuda yeni oluşturulacak)
   ```
5. Dosyaları **Sıkıştır** (ZIP yapın)
6. File Manager'dan **Upload** → ZIP dosyasını yükleyin
7. ZIP'i sağ tıklayın → **Extract** (Çıkart)

#### Yöntem B: FTP ile (İleri Seviye)

1. FileZilla gibi FTP programı kullanın
2. FTP bilgilerinizle bağlanın
3. `/public_html/atlas` dizinine dosyaları yükleyin

---

### 3. Node.js Uygulaması Oluşturun

1. cPanel → **Setup Node.js App**
2. **Create Application** tıklayın

**Ayarlar:**
```
Node.js version: 20.x veya 18.x (en güncel LTS)
Application mode: Production
Application root: public_html/atlas
Application URL: atlas-panel.com (veya subdomain)
Application startup file: server.js
```

3. **CREATE** tıklayın

---

### 4. Bağımlılıkları Kurun

Node.js uygulaması oluşturulduktan sonra:

1. Uygulamanın yanındaki **"Run NPM Install"** butonuna tıklayın
2. Veya **Terminal** açın ve şu komutları çalıştırın:

```bash
cd public_html/atlas
npm install
```

Bu işlem 2-3 dakika sürebilir.

---

### 5. Environment Variables (Opsiyonel ama Önerilen)

cPanel Node.js App ayarlarında **Environment Variables** bölümüne:

```
Name: SESSION_SECRET
Value: atlas-panel-com-super-secret-key-2026-$(date +%s)
```

($(date +%s) kısmını rastgele bir sayı ile değiştirin)

---

### 6. Port Ayarları

⚠️ **ÖNEMLİ:** cPanel otomatik port atar. server.js dosyasını güncellemelisiniz.

server.js dosyasını düzenleyin:

**Eski (10. satır):**
```javascript
const PORT = 3000;
```

**Yeni:**
```javascript
const PORT = process.env.PORT || 3000;
```

Bu değişikliği File Manager → Edit veya FTP ile yapın.

---

### 7. Uygulamayı Başlatın

1. cPanel → **Setup Node.js App**
2. Uygulamanızın yanındaki **"Start"** butonuna tıklayın
3. Status: **Running** olmalı ✅

---

### 8. Domain Ayarları

#### Ana Domain Olarak Çalıştırma

1. cPanel → **Domains** veya **Addon Domains**
2. atlas-panel.com domain'ini Node.js uygulamasına yönlendirin
3. Document Root: `/public_html/atlas/public` **DEĞİL** → `/public_html/atlas`

#### Subdomain Olarak Çalıştırma (Alternatif)

1. cPanel → **Subdomains**
2. Yeni subdomain oluşturun: `panel.atlas-panel.com`
3. Document Root: `/public_html/atlas`

---

### 9. .htaccess Ayarları (Gerekiyorsa)

Eğer Node.js uygulaması düzgün çalışmıyorsa, `public_html/atlas` içine `.htaccess` ekleyin:

```apache
# Node.js Proxy
RewriteEngine On
RewriteRule ^$ http://127.0.0.1:PORT_NUMARASI/ [P,L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://127.0.0.1:PORT_NUMARASI/$1 [P,L]
```

**PORT_NUMARASI** yerine cPanel'in atadığı portu yazın (Node.js App'te gösterilir).

---

### 10. Test Edin

1. Tarayıcıda **atlas-panel.com** adresine gidin
2. Login sayfası görmelisiniz ✅
3. **Giriş Bilgileri:**
   - Kullanıcı Adı: `admin`
   - Şifre: `atlas123`

---

## 🔧 Sorun Giderme

### "Application Not Found" Hatası
- Node.js App'in **Running** olduğundan emin olun
- **Restart** butonuna tıklayın

### "Port Already in Use" Hatası
- server.js'de `process.env.PORT` kullandığınızdan emin olun
- Node.js App'i **Stop** → **Start** yapın

### "Cannot GET /" Hatası
- Application startup file: `server.js` olmalı (index.js değil)
- Application root doğru mu kontrol edin

### 500 Internal Server Error
1. cPanel → **Errors** bölümünden log'lara bakın
2. Terminal'de kontrol:
```bash
cd public_html/atlas
node server.js
```
3. Hataları okuyun ve düzeltin

### npm install Başarısız
- Node.js versiyonunu değiştirin (18.x veya 20.x)
- SSH ile manuel kurulum:
```bash
cd public_html/atlas
npm cache clean --force
npm install
```

### Login Sayfası Açılmıyor
- Browser cache temizleyin
- Farklı tarayıcıda deneyin
- SSL sertifikası varsa https:// kullanın

---

## 📊 Performans İyileştirme

### 1. PM2 ile Çalıştırma (SSH Erişimi Gerekir)

```bash
npm install -g pm2
cd public_html/atlas
pm2 start server.js --name atlas-panel
pm2 save
pm2 startup
```

### 2. Gzip Compression Aktif Edin

.htaccess'e ekleyin:
```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>
```

### 3. Static Dosyaları CDN'e Taşıyın (İleri Seviye)
- public/ klasöründeki CSS/JS dosyalarını CloudFlare gibi CDN'e yükleyin

---

## 🔐 Güvenlik Ayarları

### 1. Varsayılan Şifreyi Değiştirin

İlk giriş yaptıktan sonra veritabanını silin ve yeni şifre ile tekrar oluşturun:

```bash
cd public_html/atlas
rm sunger_kesim.db
# Uygulamayı restart edin - yeni admin oluşturulacak
```

Sonra server.js'de şifreyi değiştirin (103. satır):
```javascript
const passwordHash = await bcrypt.hash('YENİ_ŞİFRENİZ', 10);
```

### 2. HTTPS Kullanın

cPanel → **SSL/TLS Status** → Let's Encrypt sertifikası kurun (ÜCRETSİZ)

### 3. IP Kısıtlaması (Opsiyonel)

.htaccess ile sadece belirli IP'lere izin verin:
```apache
Order Deny,Allow
Deny from all
Allow from 123.456.789.0/24
```

---

## 📞 Destek

Sorun yaşarsanız:
1. Hosting sağlayıcınızın Node.js desteğini doğrulayın
2. cPanel log dosyalarını kontrol edin
3. SSH erişimi varsa `node server.js` ile manuel test edin

---

**Kurulum başarılı olursa: atlas-panel.com adresinden uygulamanızı kullanabilirsiniz! 🎉**
