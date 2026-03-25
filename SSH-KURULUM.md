# SSH ile cPanel'e Kurulum Rehberi

## 📋 Sunucu Bilgileri

- **cPanel Kullanıcı**: atla5558
- **Public HTML Yolu**: /home/atla5558/public_html
- **Domain**: atlas-panel.com

---

## 🔑 SSH Bağlantısı

### 1. SSH ile Bağlanın

Windows için **PowerShell** veya **Command Prompt** açın:

```bash
ssh atla5558@atlas-panel.com
```

Şifrenizi girin.

### 2. Alternatif: cPanel Terminal

1. cPanel → **Terminal**
2. Doğrudan komutları çalıştırabilirsiniz

---

## 📦 Dosyaları Yükleme

### Yöntem A: SCP ile Yükleme (Windows)

**PowerShell'de (bilgisayarınızda):**

```powershell
# Önce ZIP dosyası oluşturun (node_modules hariç)
cd C:\Users\User\Desktop\atlas

# node_modules ve veritabanı dosyalarını sil
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item sunger_kesim.db -ErrorAction SilentlyContinue

# ZIP oluştur
Compress-Archive -Path * -DestinationPath atlas-panel.zip -Force

# SCP ile sunucuya gönder
scp atlas-panel.zip atla5558@atlas-panel.com:/home/atla5558/public_html/
```

### Yöntem B: SFTP ile Yükleme

1. **FileZilla** veya **WinSCP** açın
2. Host: `atlas-panel.com`
3. Kullanıcı: `atla5558`
4. Port: `22` (SSH)
5. Dosyaları `/home/atla5558/public_html/atlas/` klasörüne yükleyin

---

## 🚀 SSH ile Kurulum (Sunucuda)

SSH bağlandıktan sonra şu komutları çalıştırın:

```bash
# public_html klasörüne git
cd /home/atla5558/public_html

# ZIP dosyasını çıkar (eğer SCP ile yüklediyseniz)
unzip atlas-panel.zip -d atlas

# Veya atlas klasörüne git (dosyalar zaten oradaysa)
cd atlas

# Node.js bağımlılıklarını kur
npm install

# İzinleri ayarla
chmod 755 server.js
chmod -R 755 public/

# Uygulamayı test et
node server.js
```

Uygulama başladıysa `Ctrl+C` ile durdurun ve cPanel Node.js App'i kullanın.

---

## ⚙️ cPanel Node.js App Ayarları

1. cPanel → **Setup Node.js App**
2. **Create Application**:

```
Node.js version: 20.x (veya mevcut en yüksek LTS)
Application mode: Production
Application root: /home/atla5558/public_html/atlas
Application URL: atlas-panel.com
Application startup file: server.js
```

3. **Environment Variables** (Opsiyonel):
```
Name: SESSION_SECRET
Value: atlas-panel-com-secret-2026-atla5558
```

4. **CREATE** tıklayın

5. **Run NPM Install** butonuna tıklayın

6. **START** butonuna tıklayın

---

## ✅ Test Edin

Tarayıcıda: **https://atlas-panel.com**

**Giriş Bilgileri:**
- Kullanıcı Adı: `admin`
- Şifre: `atlas123`

---

## 🔧 SSH Komutları - Hızlı Referans

```bash
# Uygulamayı durdur
pm2 stop atlas

# Uygulamayı başlat
pm2 start server.js --name atlas

# Logları görüntüle
pm2 logs atlas

# Uygulamayı yeniden başlat
pm2 restart atlas

# Port kontrolü
netstat -tulpn | grep :3000

# İşlem kontrolü
ps aux | grep node

# Disk kullanımı
du -sh /home/atla5558/public_html/atlas

# Dosya izinleri
chmod -R 755 /home/atla5558/public_html/atlas
chown -R atla5558:atla5558 /home/atla5558/public_html/atlas
```

---

## 🐛 Sorun Giderme

### "Port already in use" Hatası

```bash
# Node.js işlemlerini durdur
pkill -f node

# Veya PM2 kullanıyorsanız
pm2 stop all
pm2 delete all
```

### npm install Hatası

```bash
# Cache temizle ve yeniden kur
npm cache clean --force
npm install
```

### Permission Hatası

```bash
# İzinleri düzelt
cd /home/atla5558/public_html/atlas
chmod -R 755 .
chown -R atla5558:atla5558 .
```

### Veritabanı Hatası

```bash
# Eski veritabanını sil (yeni oluşturulacak)
cd /home/atla5558/public_html/atlas
rm -f sunger_kesim.db

# Uygulamayı yeniden başlat
# Yeni admin kullanıcısı oluşturulacak
```

---

## 📊 Log Dosyaları

```bash
# cPanel error log
tail -f /home/atla5558/public_html/error_log

# Node.js uygulama log (PM2 kullanıyorsanız)
pm2 logs atlas

# Veya uygulama log dosyası
tail -f /home/atla5558/public_html/atlas/app.log
```

---

## 🔄 Güncelleme Yaparken

Yeni versiyon yüklerken:

```bash
cd /home/atla5558/public_html/atlas

# Uygulamayı durdur
pm2 stop atlas

# Yeni dosyaları yükle (SCP/SFTP ile)

# npm install (package.json değiştiyse)
npm install

# Uygulamayı başlat
pm2 start server.js --name atlas
pm2 save
```

---

**Kurulum tamamlandıktan sonra atlas-panel.com adresinden erişebilirsiniz! 🎉**
