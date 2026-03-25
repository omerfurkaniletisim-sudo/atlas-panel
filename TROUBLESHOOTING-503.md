# 503 Hatası Çözüm Rehberi

## 🔴 Sorun: 503 Service Unavailable

Bu hata Node.js uygulamasının çalışmadığı anlamına gelir.

---

## ✅ Çözüm Adımları

### 1. cPanel Terminal'de Uygulamayı Test Edin

1. cPanel → **Terminal** açın
2. Şu komutları çalıştırın:

```bash
# Atlas klasörüne git
cd /home/atla5558/public_html/atlas

# Node.js versiyonunu kontrol et
node --version

# Uygulamayı manuel başlat (hataları görmek için)
node server.js
```

**Eğer hata görürseniz, bana hatayı bildirin.**

**Eğer uygulama başlar ve "Sunucu çalışıyor" mesajı gelirse:**
- `Ctrl+C` ile durdurun
- cPanel Node.js App'i kontrol edin

---

### 2. npm install'in Tamamlandığını Kontrol Edin

```bash
cd /home/atla5558/public_html/atlas

# node_modules var mı?
ls -la node_modules/

# Yoksa yeniden kur
npm install
```

---

### 3. cPanel Node.js App Ayarlarını Kontrol Edin

1. cPanel → **Setup Node.js App**
2. Uygulamanızı bulun ve **Edit** tıklayın
3. Şu ayarları kontrol edin:

```
✅ Node.js version: 20.x veya 18.x
✅ Application mode: Production
✅ Application root: /home/atla5558/public_html/atlas
✅ Application URL: atlas-panel.com
✅ Application startup file: server.js
```

4. **Save Changes** tıklayın

---

### 4. Uygulamayı Yeniden Başlatın

1. cPanel → **Setup Node.js App**
2. Uygulamanızın yanındaki **Restart** tıklayın
3. Status: **Running** olmalı

---

### 5. Log Dosyalarını Kontrol Edin

#### cPanel Error Log

1. cPanel → **Metrics** → **Errors**
2. Son hataları kontrol edin

#### Terminal'de Log Görüntüleme

```bash
# cPanel error log
tail -f /home/atla5558/public_html/error_log

# Veya uygulama log'u (PM2 kullanıyorsanız)
pm2 logs atlas
```

---

### 6. Port Çakışması Kontrolü

```bash
# Çalışan Node.js işlemlerini gör
ps aux | grep node

# Tüm Node.js işlemlerini durdur
pkill -f node

# Sonra cPanel'de Restart yapın
```

---

### 7. Dosya İzinlerini Düzeltin

```bash
cd /home/atla5558/public_html/atlas

# İzinleri düzelt
chmod 755 server.js
chmod -R 755 public/
chmod 644 package.json

# Sahipliği düzelt
chown -R atla5558:atla5558 .
```

---

### 8. .htaccess Dosyasını Kontrol Edin

```bash
cd /home/atla5558/public_html/atlas

# .htaccess içeriğini gör
cat .htaccess
```

Eğer sorun varsa, .htaccess'i geçici olarak silin veya yeniden oluşturun:

```bash
# Yedek al
mv .htaccess .htaccess.backup

# Veya yeniden oluştur
cat > .htaccess << 'EOF'
# Node.js Proxy
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ http://127.0.0.1:%{ENV:PORT}/$1 [P,L]
</IfModule>
EOF
```

---

### 9. package.json Dosyasını Kontrol Edin

```bash
cd /home/atla5558/public_html/atlas

# package.json içeriğini gör
cat package.json
```

Şu script'in olduğundan emin olun:

```json
{
  "scripts": {
    "start": "node server.js"
  }
}
```

---

### 10. Alternatif: PM2 ile Çalıştırın (SSH Gerekli)

Eğer cPanel Node.js App çalışmazsa, PM2 kullanın:

```bash
# PM2 kur
npm install -g pm2

# Uygulamayı başlat
cd /home/atla5558/public_html/atlas
pm2 start server.js --name atlas

# Kaydet
pm2 save
pm2 startup
```

---

## 🐛 Yaygın Hatalar ve Çözümleri

### "Cannot find module 'express-session'"

```bash
cd /home/atla5558/public_html/atlas
npm install
```

### "Port already in use"

```bash
pkill -f node
# Sonra cPanel'de Restart
```

### "EADDRINUSE: address already in use"

server.js'de şu satır olduğundan emin olun:
```javascript
const PORT = process.env.PORT || 3000;
```

### "Permission denied"

```bash
chmod +x server.js
```

---

## 📞 Bana Bildirin

Terminal'de `node server.js` komutunu çalıştırdıktan sonra çıkan hatayı bana bildirin, düzelteyim.

---

## 🔧 Hızlı Test Komutu

```bash
cd /home/atla5558/public_html/atlas && node server.js
```

Bu komut sonrası çıkan tüm çıktıyı bana gönderin.
