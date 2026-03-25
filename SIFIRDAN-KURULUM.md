# Atlas Panel - Sıfırdan GitHub + Vercel Kurulumu

## 📋 Gerekli Olanlar

- Windows bilgisayar
- İnternet bağlantısı
- Email adresi

---

## 🔰 ADIM 1: GitHub Hesabı Oluşturun

1. **https://github.com/signup** adresine gidin

2. **Email adresinizi** girin (örnek: serdar@example.com)

3. **Şifre** belirleyin (güçlü bir şifre)

4. **Kullanıcı adı** seçin (örnek: serdaratlas)

5. **Email doğrulama kodu** gelecek, girin

6. ✅ GitHub hesabınız hazır!

---

## 🔰 ADIM 2: GitHub'da Yeni Proje (Repository) Oluşturun

1. GitHub'da giriş yaptıktan sonra sağ üstteki **"+"** ikonuna tıklayın

2. **"New repository"** seçin

3. Ayarları yapın:
   ```
   Repository name: atlas-panel
   Description: Atlas Sünger Kesim Planlama Sistemi
   ✅ Public seçin
   ❌ Add README TIKLAMAYIN
   ❌ .gitignore TIKLAMAYIN
   ```

4. **"Create repository"** tıklayın

5. ✅ Boş bir repository oluşturuldu!

---

## 🔰 ADIM 3: Dosyaları GitHub'a Yükleyin

### Yöntem: Tarayıcıdan Yükleme (En Kolay)

1. Oluşturduğunuz repository sayfasında **"uploading an existing file"** linkini tıklayın

2. **Dosya Gezgini** açın (Windows):
   - `C:\Users\User\Desktop\atlas` klasörüne gidin

3. **Şu dosyaları SEÇİN** (Ctrl tuşuna basılı tutarak):
   ```
   ✅ public (klasör - SÜRÜKLE)
   ✅ plans (klasör - opsiyonel)
   ✅ package.json
   ✅ package-lock.json
   ✅ server.js
   ✅ vercel.json
   ✅ .gitignore
   ✅ check_db.js
   ✅ KURULUM.md
   ✅ README.md
   ✅ VERCEL-DEPLOY.md
   
   ❌ node_modules (YÜKLEME - çok büyük)
   ❌ sunger_kesim.db (YÜKLEME)
   ❌ atlas-panel-cpanel.zip (YÜKLEME)
   ```

4. Seçili dosyaları **GitHub sayfasına SÜRÜKLEYIP BIRAKIN**

5. Dosyalar yüklenirken bekleyin (2-3 dakika sürebilir)

6. Aşağıda **"Commit changes"** butonu çıkacak:
   ```
   Commit message: İlk yükleme
   ```

7. **"Commit changes"** tıklayın

8. ✅ Dosyalar GitHub'a yüklendi!

### ⚠️ SORUN: public/ Klasörü Yüklenmediyse

Eğer `public/` klasörü yüklenmediyse:

1. Repository'nizde **"Add file"** → **"Upload files"** tıklayın

2. `C:\Users\User\Desktop\atlas\public` klasörüne gidin

3. **Klasörün İÇİNDEKİ tüm dosyaları** seçin:
   ```
   index.html
   login.html
   login.css
   login.js
   app.js
   styles.css
   ```

4. GitHub'a sürükleyip bırakın

5. **Commit message**: "public klasörü eklendi"

6. **"Commit changes"** tıklayın

---

## 🔰 ADIM 4: Vercel Hesabı Oluşturun

1. **https://vercel.com/signup** adresine gidin

2. **"Continue with GitHub"** tıklayın

3. GitHub ile **yetkilendirme** yapın (Authorize tıklayın)

4. ✅ Vercel hesabınız hazır!

---

## 🔰 ADIM 5: Vercel'e Deploy Edin

1. Vercel'de **"Add New..."** → **"Project"** tıklayın

2. **"Import Git Repository"** bölümünde:
   - `atlas-panel` repository'sini görmelisiniz
   - **"Import"** tıklayın

3. **Configure Project** sayfasında:
   ```
   Project Name: atlas-panel (değiştirme)
   Framework Preset: Other
   Root Directory: ./ (değiştirme)
   Build Command: (boş bırak)
   Output Directory: (boş bırak)
   Install Command: npm install (otomatik)
   Development Command: (boş bırak)
   ```

4. **"Deploy"** tıklayın

5. Deploy başladı! İlerleme çubuğunu izleyin (2-3 dakika sürer)

6. ✅ Deploy tamamlandı!

---

## 🔰 ADIM 6: Uygulamanızı Test Edin

Deploy tamamlandığında şunu göreceksiniz:

```
🎉 Congratulations!

🔗 https://atlas-panel-XXXXX.vercel.app
```

1. Bu linke tıklayın

2. Login sayfası açılacak

3. **Giriş yapın**:
   ```
   Kullanıcı: admin
   Şifre: atlas123
   ```

4. ✅ Uygulama çalışıyor!

---

## 🔰 ADIM 7: Kendi Domain'inizi Bağlayın (Opsiyonel)

### Vercel'de Domain Ekleme

1. Vercel Dashboard → **atlas-panel** projeniz → **Settings** → **Domains**

2. `atlas-panel.com` yazın ve **Add** tıklayın

3. Vercel size DNS ayarlarını gösterecek

### cPanel'de DNS Ayarları

1. cPanel'e giriş yapın

2. **Zone Editor** veya **Advanced DNS Zone Editor** bulun

3. `atlas-panel.com` için şu kayıtları ekleyin/düzenleyin:

```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME  
Name: www
Value: cname.vercel-dns.com
```

4. **Save** tıklayın

5. DNS değişikliklerinin yayılması **10-48 saat** sürebilir

6. https://dnschecker.org adresinden kontrol edin

---

## 🎉 Tamamlandı!

Artık uygulamanız:
- ✅ https://atlas-panel-XXXXX.vercel.app adresinde
- ✅ Ücretsiz
- ✅ SSL sertifikası var (https)
- ✅ Otomatik deploy (GitHub'a her yükleme)

---

## 📞 Yardım Gerekirse

Her adımda takılırsanız ekran görüntüsü gönderin, yardımcı olayım!
