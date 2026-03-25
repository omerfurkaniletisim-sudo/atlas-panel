# Atlas Sünger Kesim Planlama Sistemi - Hızlı Başlangıç

## ⚠️ ÖNEMLİ: İlk Kurulum

Bu uygulamayı çalıştırmadan önce **Node.js** kurulu olmalıdır!

### 1. Node.js Kurulumu (Tek Seferlik)

#### Adım 1: Node.js İndir
1. [https://nodejs.org/](https://nodejs.org/) adresine gidin
2. **LTS (Önerilen)** sürümü indirin
3. Windows için: yeşil "Download Node.js (LTS)" butonuna tıklayın

#### Adım 2: Node.js Kur
1. İndirilen `.msi` dosyasını çalıştırın
2. Kurulum sihirbazında "Next" ile ilerleyin
3. Tüm seçenekleri varsayılan bırakın
4. "Install" butonuna tıklayın
5. Kurulum tamamlandıktan sonra **BİLGİSAYARI YENİDEN BAŞLATIN**

#### Adım 3: Kurulumu Doğrula
Terminal/Command Prompt'u açın ve yazın:
```bash
node --version
npm --version
```
Versiyon numaraları göründüyse kurulum başarılı! ✅

### 2. Proje Kurulumu

#### Adım 1: Bağımlılıkları Yükle
Terminal'i açın ve atlas klasörüne gidin:
```bash
cd C:\Users\User\Desktop\atlas
npm install
```

Bu komut gerekli tüm paketleri indirecek (1-2 dakika sürebilir).

#### Adım 2: Uygulamayı Başlat
```bash
npm start
```

Başarılı olursa şu mesajı göreceksiniz:
```
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🔷 Sünger Kesim Planlama Sistemi                        ║
║                                                            ║
║   Sunucu çalışıyor: http://localhost:3000                 ║
║                                                            ║
║   Veritabanı: SQLite (sunger_kesim.db)                    ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
```

#### Adım 3: Tarayıcıda Aç
Tarayıcınıza gidin ve yazın:
```
http://localhost:3000
```

## 🔐 Giriş Bilgileri

Uygulama ilk çalıştırıldığında otomatik olarak bir admin kullanıcısı oluşturulur:

| Alan | Değer |
|------|-------|
| **Kullanıcı Adı** | `admin` |
| **Şifre** | `atlas123` |

⚠️ **Güvenlik Notu**: Production ortamında şifreyi değiştirmeniz önerilir.

## 🎉 Tamamlandı!

Uygulama artık çalışıyor ve kullanıma hazır!

### Uygulamayı Durdurmak
Terminal'de `Ctrl + C` tuşlarına basın.

### Uygulamayı Tekrar Başlatmak
```bash
cd C:\Users\User\Desktop\atlas
npm start
```

## 📱 Hızlı Kullanım

1. **Giriş Yap** (Kullanıcı adı: admin, Şifre: atlas123)
2. **Dansite seç** (üst menüden)
3. **Blok ölçülerini gir** (varsayılan: 240x240)
4. **Ürünleri ekle** (Excel'den yapıştır veya manuel)
5. **HESAPLA** butonuna tıkla
6. Sonuçları gör ve yazdır!
7. **Çıkış Yap** (sağ üst köşeden)

## 📋 Excel'den Ürün Aktarma

Sistem şu formatlardaki verileri otomatik olarak işler:

| Excel'deki Veri | Sistem Algılar |
|-----------------|----------------|
| `70x100x10 TAB 39` | 70x100x10 - 39 adet |
| `22 DNS SÜNGER 70X70X5 TAB 50` | 70x70x5 - 50 adet |
| `YATAK SÜNGERI 80X100X10 TAB 30` | 80x100x10 - 30 adet |
| `20 DNS 60*90*15 TAB 25` | 60x90x15 - 25 adet |

**Not:** DNS, SÜNGER, YATAK gibi ekstra yazılar otomatik olarak temizlenir.

## 🆕 Yeni Özellikler (v2.0)

- **🔐 Giriş Sistemi**: Güvenli kullanıcı girişi
- **📊 Akıllı Excel İşleme**: DNS ve ürün adlarını otomatik temizler
- **👁️ Gerçek Zamanlı Önizleme**: Yapıştırırken verileri anında görün
- **🎨 Modern Arayüz**: Profesyonel ve kullanıcı dostu tasarım
- **🚪 Çıkış Butonu**: Güvenli oturum sonlandırma

## ❓ Sorun mu Yaşıyorsunuz?

### "npm" tanınmıyor hatası
- Node.js'i kurmadınız veya kurulum eksik
- Bilgisayarı yeniden başlatın
- Node.js'i tekrar kurun

### Port 3000 kullanımda
- server.js dosyasında PORT numarasını değiştirin (örn: 3001)

### Şifreyi unuttum
- `sunger_kesim.db` dosyasını silin
- `npm start` ile yeniden başlatın
- Varsayılan admin kullanıcısı tekrar oluşturulacak

### Giriş yapamıyorum
- Kullanıcı adı: `admin`
- Şifre: `atlas123`
- Caps Lock kapalı olduğundan emin olun

### Diğer sorunlar
- README.md dosyasındaki "Sorun Giderme" bölümüne bakın
- node_modules klasörünü silip `npm install` komutunu tekrar çalıştırın

---

**İyi Çalışmalar! 🚀**
