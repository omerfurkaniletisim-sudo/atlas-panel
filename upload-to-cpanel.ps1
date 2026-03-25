# Atlas Panel - cPanel'e Yükleme Scripti
# PowerShell ile çalıştırın

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Atlas Panel - cPanel Yükleme Aracı" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Ayarlar
$localPath = "C:\Users\User\Desktop\atlas"
$serverUser = "atla5558"
$serverHost = "atlas-panel.com"
$serverPath = "/home/atla5558/public_html/atlas"
$zipFileName = "atlas-panel-upload.zip"

Write-Host "[1/5] Temizlik yapılıyor..." -ForegroundColor Yellow
Set-Location $localPath

# node_modules ve veritabanı dosyalarını sil
if (Test-Path "node_modules") {
    Write-Host "  - node_modules siliniyor..." -ForegroundColor Gray
    Remove-Item -Recurse -Force node_modules
}

if (Test-Path "sunger_kesim.db") {
    Write-Host "  - sunger_kesim.db siliniyor..." -ForegroundColor Gray
    Remove-Item sunger_kesim.db
}

# Eski ZIP dosyalarını sil
if (Test-Path $zipFileName) {
    Remove-Item $zipFileName
}

Write-Host "[2/5] ZIP dosyası oluşturuluyor..." -ForegroundColor Yellow
# ZIP oluştur (node_modules hariç)
$files = Get-ChildItem -Exclude @("node_modules", "*.zip", "sunger_kesim.db")
Compress-Archive -Path $files -DestinationPath $zipFileName -Force
Write-Host "  ✓ ZIP oluşturuldu: $zipFileName" -ForegroundColor Green

Write-Host "[3/5] Sunucuya bağlanılıyor..." -ForegroundColor Yellow
Write-Host "  SSH: $serverUser@$serverHost" -ForegroundColor Gray
Write-Host ""
Write-Host "ŞİMDİ MANUEL OLARAK SCP İLE YÜKLEYİN:" -ForegroundColor Red
Write-Host ""
Write-Host "PowerShell'de şu komutu çalıştırın:" -ForegroundColor White
Write-Host ""
Write-Host "  scp $zipFileName ${serverUser}@${serverHost}:/tmp/" -ForegroundColor Cyan
Write-Host ""
Write-Host "Sonra SSH ile sunucuya bağlanın:" -ForegroundColor White
Write-Host ""
Write-Host "  ssh ${serverUser}@${serverHost}" -ForegroundColor Cyan
Write-Host ""
Write-Host "Ve şu komutları çalıştırın:" -ForegroundColor White
Write-Host ""
Write-Host "  cd /home/atla5558/public_html" -ForegroundColor Gray
Write-Host "  mkdir -p atlas" -ForegroundColor Gray
Write-Host "  cd atlas" -ForegroundColor Gray
Write-Host "  unzip /tmp/$zipFileName" -ForegroundColor Gray
Write-Host "  rm /tmp/$zipFileName" -ForegroundColor Gray
Write-Host "  npm install" -ForegroundColor Gray
Write-Host "  chmod 755 server.js" -ForegroundColor Gray
Write-Host "  chmod -R 755 public/" -ForegroundColor Gray
Write-Host ""
Write-Host "[4/5] cPanel Node.js App Ayarları:" -ForegroundColor Yellow
Write-Host "  1. cPanel → Setup Node.js App" -ForegroundColor Gray
Write-Host "  2. Create Application:" -ForegroundColor Gray
Write-Host "     - Node.js version: 20.x" -ForegroundColor Gray
Write-Host "     - Application mode: Production" -ForegroundColor Gray
Write-Host "     - Application root: /home/atla5558/public_html/atlas" -ForegroundColor Gray
Write-Host "     - Application URL: atlas-panel.com" -ForegroundColor Gray
Write-Host "     - Application startup file: server.js" -ForegroundColor Gray
Write-Host "  3. CREATE tıklayın" -ForegroundColor Gray
Write-Host "  4. Run NPM Install tıklayın" -ForegroundColor Gray
Write-Host "  5. START tıklayın" -ForegroundColor Gray
Write-Host ""
Write-Host "[5/5] Test:" -ForegroundColor Yellow
Write-Host "  Tarayıcıda: https://atlas-panel.com" -ForegroundColor Gray
Write-Host "  Kullanıcı: admin" -ForegroundColor Gray
Write-Host "  Şifre: atlas123" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Hazır! Yukarıdaki adımları takip edin." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
