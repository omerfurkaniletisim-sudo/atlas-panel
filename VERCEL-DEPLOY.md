# Atlas Sünger Kesim Planlama - Vercel'e Deploy Rehberi

## 🚀 Adım Adım Vercel Kurulumu

### Adım 1: GitHub Hesabı Oluşturun (Yoksa)

1. https://github.com/signup adresine gidin
2. Email, şifre ve kullanıcı adı girin
3. Hesabı doğrulayın

---

### Adım 2: Vercel Hesabı Oluşturun

1. https://vercel.com/signup adresine gidin
2. **"Continue with GitHub"** tıklayın
3. GitHub ile yetkilendirme yapın

---

### Adım 3: GitHub'a Kod Yükleyin

#### Yöntem A: GitHub Web Arayüzü (Kolay)

1. GitHub'da yeni repository oluşturun:
   - https://github.com/new adresine gidin
   - Repository name: `atlas-panel`
   - **Public** seçin
   - **Create repository** tıklayın

2. Dosyaları yükleyin:
   - "uploading an existing file" linkine tıklayın
   - `C:\Users\User\Desktop\atlas` klasöründeki tüm dosyaları sürükleyin:
     ```
     ✅ public/ (klasör)
     ✅ package.json
     ✅ server.js
     ✅ vercel.json
     ✅ .gitignore
     
     ❌ node_modules/ (YÜKLEME)
     ❌ sunger_kesim.db (YÜKLEME)
     ```
   - **Commit changes** tıklayın

#### Yöntem B: Git Komutları (Teknik)

Windows PowerShell'de:

```powershell
cd C:\Users\User\Desktop\atlas

# Git başlat
git init

# Dosyaları ekle
git add .

# Commit yap
git commit -m "Atlas Panel ilk versiyon"

# GitHub repo'suna bağla
git remote add origin https://github.com/KULLANICI_ADINIZ/atlas-panel.git

# Yükle
git push -u origin main
```

---

### Adım 4: Vercel'e Deploy

1. https://vercel.com/dashboard adresine gidin
2. **"Add New..."** → **"Project"** tıklayın
3. **"Import Git Repository"** bölümünde GitHub'ınızı bağlayın
4. `atlas-panel` repository'sini seçin
5. Ayarları kontrol edin:
   ```
   Framework Preset: Other
   Root Directory: ./
   Build Command: (boş bırakın)
   Output Directory: (boş bırakın)
   Install Command: npm install
   ```
6. **"Deploy"** tıklayın

---

### Adım 5: Deploy Sonrası

Deploy tamamlandığında şunu göreceksiniz:

```
✅ Congratulations! Your project is now deployed.

🔗 https://atlas-panel-XXXXX.vercel.app
```

Bu URL'yi tarayıcıda açın ve test edin!

---

## 🔐 Giriş Bilgileri

Deploy sonrası:
- **URL**: https://atlas-panel-XXXXX.vercel.app
- **Kullanıcı**: admin
- **Şifre**: atlas123

---

## 🌐 Kendi Domain'inizi Bağlama (atlas-panel.com)

### Vercel'de Domain Ekleme

1. Vercel Dashboard → Projeniz → **Settings** → **Domains**
2. `atlas-panel.com` yazın ve **Add** tıklayın
3. Vercel size DNS ayarlarını gösterecek

### cPanel'de DNS Ayarları

1. cPanel → **Zone Editor** veya **DNS Zone Editor**
2. `atlas-panel.com` için şu kayıtları ekleyin/düzenleyin:

```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com.
```

3. Değişikliklerin yayılması 10-48 saat sürebilir

### DNS Propagation Kontrolü

https://dnschecker.org/#A/atlas-panel.com adresinden kontrol edin.

---

## ⚠️ Vercel'de SQLite Limitleri

**ÖNEMLİ:** Vercel serverless platformdur ve dosya sistemi kalıcı değildir. Her deploy'da veritabanı sıfırlanır.

### Çözüm: Vercel Storage (Ücretli) veya Turso (Ücretsiz)

#### Turso ile SQLite (Ücretsiz)

1. https://turso.tech adresinde hesap oluşturun
2. Veritabanı oluşturun
3. Bağlantı bilgilerini Vercel Environment Variables'a ekleyin

**Not:** Basit kullanım için mevcut sistem çalışır, ancak her deploy'da yeni admin kullanıcısı oluşturulur.

---

## 🔧 Sorun Giderme

### "Build Failed" Hatası

1. `vercel.json` dosyasının doğru olduğundan emin olun
2. `package.json`'da tüm bağımlılıklar olmalı:
   ```json
   "dependencies": {
     "express": "^4.18.2",
     "sql.js": "^1.10.3",
     "cors": "^2.8.5",
     "express-session": "^1.18.0",
     "bcrypt": "^5.1.1"
   }
   ```

### "500 Internal Server Error"

1. Vercel Dashboard → Projeniz → **Logs** kontrol edin
2. Hata mesajını bana gönderin

### Login Çalışmıyor

1. Tarayıcı cache temizleyin
2. Farklı tarayıcıda deneyin
3. Session sorunu olabilir - Vercel'de çerezler sınırlı

---

## 📊 Vercel Limitleri (Ücretsiz Plan)

- ✅ Sınırsız deploy
- ✅ 100 GB bandwidth/ay
- ✅ SSL sertifikası otomatik
- ✅ Custom domain
- ⚠️ Serverless function timeout: 10 saniye
- ⚠️ Dosya sistemi kalıcı değil

---

## 📞 Yardım

Deploy sırasında hata alırsanız:
1. Hata ekran görüntüsünü bana gönderin
2. Vercel Dashboard → Logs bölümündeki hataları paylaşın

---

**Başarıyla deploy ettikten sonra atlas-panel.com'a bağlayabilirsiniz! 🎉**
