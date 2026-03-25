// API Base URL
const API_URL = '/api';

// Global değişkenler
let products = [];
let dansites = [];

// Sayfa yüklendiğinde
window.onload = function() {
    checkAuth();
    loadDansites();
    setupExcelInputListener();
};

// ==================== AUTH FONKSİYONLARI ====================

// Oturum kontrolü
async function checkAuth() {
    try {
        const response = await fetch(`${API_URL}/auth/check`);
        const data = await response.json();
        
        if (!data.authenticated) {
            // Giriş yapılmamış, login sayfasına yönlendir
            window.location.href = '/login.html';
            return;
        }
        
        // Kullanıcı adını göster
        if (data.user && data.user.username) {
            document.getElementById('currentUsername').textContent =
                data.user.username.charAt(0).toUpperCase() + data.user.username.slice(1);
        }
    } catch (error) {
        console.error('Auth check error:', error);
        window.location.href = '/login.html';
    }
}

// Çıkış yap
async function logout() {
    if (!confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        return;
    }
    
    try {
        await fetch(`${API_URL}/auth/logout`, { method: 'POST' });
        window.location.href = '/login.html';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/login.html';
    }
}

// ==================== API Çağrıları ====================

// Dansiteleri yükle
async function loadDansites() {
    try {
        const response = await fetch(`${API_URL}/dansites`);
        dansites = await response.json();
        updateDansiteUI();
    } catch (error) {
        console.error('Dansite yükleme hatası:', error);
    }
}

// Dansite ekle
async function addDansiteAPI(value) {
    try {
        const response = await fetch(`${API_URL}/dansites`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ value })
        });
        if (!response.ok) throw new Error('Dansite eklenemedi');
        return await response.json();
    } catch (error) {
        throw error;
    }
}

// Dansite sil
async function deleteDansiteAPI(value) {
    try {
        const response = await fetch(`${API_URL}/dansites/${value}`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        throw error;
    }
}

// Hesaplama kaydet
async function saveCalculation(date, dansite, results) {
    try {
        const response = await fetch(`${API_URL}/calculations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date, dansite, results })
        });
        return await response.json();
    } catch (error) {
        console.error('Kaydetme hatası:', error);
    }
}

// Günlük hesaplamaları getir
async function getDailyCalculations(date) {
    try {
        const response = await fetch(`${API_URL}/calculations/daily/${date}`);
        return await response.json();
    } catch (error) {
        console.error('Rapor alma hatası:', error);
        return [];
    }
}

// Geçmişi temizle
async function clearHistoryAPI() {
    try {
        const response = await fetch(`${API_URL}/calculations`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        throw error;
    }
}

// ==================== UI Fonksiyonları ====================

// Dansite UI güncelle
function updateDansiteUI() {
    const select = document.getElementById('dansiteSelect');
    const list = document.getElementById('dansiteList');
    
    select.innerHTML = '<option value="">Dansite Seçin...</option>';
    dansites.sort((a, b) => a.value - b.value).forEach(d => {
        select.innerHTML += `<option value="${d.value}">${d.value} DNS</option>`;
    });

    list.innerHTML = '';
    dansites.forEach(d => {
        list.innerHTML += `
            <span class="dansite-tag">
                ${d.value} DNS
                <button onclick="removeDansite(${d.value})">×</button>
            </span>
        `;
    });
}

// Modal aç/kapa
function showAddDansiteModal() {
    document.getElementById('addDansiteModal').style.display = 'flex';
}

function showAddProductModal() {
    document.getElementById('addProductModal').style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Dansite ekle
async function addDansite() {
    const value = parseInt(document.getElementById('newDansiteValue').value);
    if (!value || isNaN(value)) {
        alert('Lütfen geçerli bir dansite değeri girin!');
        return;
    }
    
    try {
        await addDansiteAPI(value);
        await loadDansites();
        document.getElementById('newDansiteValue').value = '';
        closeModal('addDansiteModal');
    } catch (error) {
        alert('Bu dansite zaten mevcut veya hatalı değer!');
    }
}

// Dansite sil
async function removeDansite(value) {
    if (confirm(`${value} DNS silinsin mi?`)) {
        await deleteDansiteAPI(value);
        await loadDansites();
    }
}

// ==================== EXCEL İŞLEME ====================

// Gerçek zamanlı önizleme için event listener
function setupExcelInputListener() {
    const excelInput = document.getElementById('excelInput');
    if (excelInput) {
        excelInput.addEventListener('input', debounce(previewExcelData, 300));
    }
}

// Debounce fonksiyonu - çok sık işlem yapmayı önler
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Akıllı metin temizleme - DNS, SÜNGER gibi kelimeleri temizler
function cleanProductDimension(text) {
    if (!text) return null;
    
    // 1. Tüm gereksiz kelimeleri temizle
    let cleaned = text
        .replace(/\d+\s*DNS/gi, '')                     // "22 DNS", "20DNS" gibi
        .replace(/S[ÜU]NGER[İI]?/gi, '')                // "SÜNGER", "SUNGERİ", "SUNGER"
        .replace(/YATAK/gi, '')                         // "YATAK"
        .replace(/YUMUSAK|YUMU[ŞS]AK/gi, '')           // "YUMUŞAK", "YUMUSAK"
        .replace(/FOAM/gi, '')                          // "FOAM"
        .replace(/MAT/gi, '')                           // "MAT"
        .trim();
    
    // 2. * karakterlerini x'e çevir
    cleaned = cleaned.replace(/\*/g, 'x');
    
    // 3. X'leri küçük x'e çevir
    cleaned = cleaned.replace(/X/g, 'x');
    
    // 4. Ölçüleri bul (regex ile) - virgül veya nokta destekli
    // Örnek formatlar: 70x100x10, 70 x 100 x 10, 70.5x100.5x10
    const pattern = /(\d+(?:[.,]\d+)?)\s*[xX*]\s*(\d+(?:[.,]\d+)?)\s*[xX*]\s*(\d+(?:[.,]\d+)?)/;
    const match = cleaned.match(pattern);
    
    if (match) {
        const en = match[1].replace(',', '.');
        const boy = match[2].replace(',', '.');
        const kalinlik = match[3].replace(',', '.');
        return `${en}x${boy}x${kalinlik}`;
    }
    
    return null; // Geçersiz format
}

// Excel verisini önizle
function previewExcelData() {
    const text = document.getElementById('excelInput').value.trim();
    const previewDiv = document.getElementById('excelPreview');
    const previewBody = document.getElementById('previewTableBody');
    
    if (!text) {
        previewDiv.style.display = 'none';
        return;
    }
    
    // Satırları akıllı şekilde parse et
    const parsedLines = parseExcelData(text);
    if (parsedLines.length === 0) {
        previewDiv.style.display = 'none';
        return;
    }
    
    previewDiv.style.display = 'block';
    previewBody.innerHTML = '';
    
    let validCount = 0;
    let invalidCount = 0;
    
    parsedLines.forEach((item, index) => {
        const cleanedOlcu = cleanProductDimension(item.rawOlcu);
        const isValid = cleanedOlcu && !isNaN(item.adet) && item.adet > 0;
        
        if (isValid) validCount++;
        else invalidCount++;
        
        const statusText = isValid ? '✓ Geçerli' : '✗ Hatalı';
        const statusClass = isValid ? 'preview-status-valid' : 'preview-status-invalid';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${index + 1}</strong></td>
            <td><span class="preview-raw-data">${item.rawOlcu}</span></td>
            <td><span class="preview-cleaned">${cleanedOlcu || '-'}</span></td>
            <td>${!isNaN(item.adet) ? item.adet : '-'}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
        `;
        previewBody.appendChild(tr);
    });
    
    // Özet bilgi
    if (validCount > 0 || invalidCount > 0) {
        const summaryRow = document.createElement('tr');
        summaryRow.style.background = '#f0f9ff';
        summaryRow.style.fontWeight = 'bold';
        summaryRow.innerHTML = `
            <td colspan="5" style="text-align: center; padding: 12px;">
                <span style="color: var(--success);">✓ ${validCount} Geçerli</span>
                <span style="margin: 0 15px;">|</span>
                <span style="color: var(--danger);">✗ ${invalidCount} Hatalı</span>
            </td>
        `;
        previewBody.appendChild(summaryRow);
    }
}

// Akıllı Excel verisi parse fonksiyonu
// Her türlü formatı kabul eder: TAB ayrılmış, boşluk ayrılmış, veya hepsi bir arada
function parseExcelData(text) {
    const result = [];
    
    // Önce satırlara böl
    const lines = text.split('\n').filter(line => line.trim());
    
    lines.forEach(line => {
        line = line.trim();
        if (!line) return;
        
        // Yöntem 1: TAB ile ayrılmış (standart Excel kopyalama)
        if (line.includes('\t')) {
            const parts = line.split('\t');
            for (let i = 0; i < parts.length - 1; i++) {
                const rawOlcu = parts[i].trim();
                const adet = parseInt(parts[i + 1].trim());
                if (rawOlcu && !isNaN(adet)) {
                    result.push({ rawOlcu, adet });
                }
            }
            return;
        }
        
        // Yöntem 2: Çoklu boşluk ile ayrılmış
        const multiSpaceParts = line.split(/\s{2,}/);
        if (multiSpaceParts.length >= 2) {
            const rawOlcu = multiSpaceParts[0].trim();
            const adet = parseInt(multiSpaceParts[multiSpaceParts.length - 1].trim());
            if (rawOlcu && !isNaN(adet)) {
                result.push({ rawOlcu, adet });
            }
            return;
        }
        
        // Yöntem 3: Tüm kelimeler ayrı - ölçü ve adet bul
        // Önce tüm sayıları bul
        const numbers = line.match(/\d+/g);
        if (numbers && numbers.length >= 4) {
            // En az 4 sayı var: 3 tanesi ölçü, 1 tanesi adet
            // Son sayı genellikle adettir
            const adet = parseInt(numbers[numbers.length - 1]);
            
            // Ölçü desenini bul (örn: 70x100x10 veya 70 100 10)
            const dimensionPattern = /(\d+(?:[.,]\d+)?)\s*[xX*]\s*(\d+(?:[.,]\d+)?)\s*[xX*]\s*(\d+(?:[.,]\d+)?)/;
            const match = line.match(dimensionPattern);
            
            if (match) {
                result.push({ rawOlcu: match[0], adet });
                return;
            }
            
            // Desen bulunamadıysa, son 3 sayıyı ölçü olarak al
            if (numbers.length >= 4) {
                const olcu = `${numbers[numbers.length - 4]}x${numbers[numbers.length - 3]}x${numbers[numbers.length - 2]}`;
                result.push({ rawOlcu: olcu, adet });
            }
        }
    });
    
    return result;
}

// Excel'den aktar - güncellenmiş versiyon
function importFromExcel() {
    const text = document.getElementById('excelInput').value.trim();
    if (!text) {
        alert('Lütfen Excel verisi yapıştırın!');
        return;
    }

    const parsedLines = parseExcelData(text);
    let importedCount = 0;
    let skippedCount = 0;
    
    parsedLines.forEach(item => {
        const cleanedOlcu = cleanProductDimension(item.rawOlcu);
        
        if (cleanedOlcu && !isNaN(item.adet) && item.adet > 0) {
            products.push({ olcu: cleanedOlcu, adet: item.adet });
            importedCount++;
        } else {
            skippedCount++;
        }
    });

    // Önizleme ve input alanını temizle
    document.getElementById('excelInput').value = '';
    document.getElementById('excelPreview').style.display = 'none';
    
    updateProductTable();
    
    // Bilgi mesajı
    let message = `✓ ${importedCount} ürün başarıyla eklendi.`;
    if (skippedCount > 0) {
        message += `\n⚠ ${skippedCount} geçersiz satır atlandı.`;
    }
    alert(message);
}

// Manuel ürün ekle
function addManualProduct() {
    const olcu = document.getElementById('manualOlcu').value.trim();
    const adet = parseInt(document.getElementById('manualAdet').value);

    if (!olcu || !adet || isNaN(adet)) {
        alert('Lütfen tüm alanları doldurun!');
        return;
    }

    products.push({ olcu, adet });
    document.getElementById('manualOlcu').value = '';
    document.getElementById('manualAdet').value = '';
    closeModal('addProductModal');
    updateProductTable();
}

// Ürün tablosu güncelle
function updateProductTable() {
    const tbody = document.getElementById('productTableBody');
    const container = document.getElementById('productTableContainer');

    if (products.length === 0) {
        container.style.display = 'none';
        return;
    }

    container.style.display = 'block';
    tbody.innerHTML = '';

    products.forEach((p, i) => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${p.olcu}</strong></td>
                <td>${p.adet}</td>
                <td><button class="btn btn-danger" style="padding: 8px 15px;" onclick="removeProduct(${i})">Sil</button></td>
            </tr>
        `;
    });
}

// Ürün sil
function removeProduct(index) {
    products.splice(index, 1);
    updateProductTable();
}

// Hepsini temizle
function clearAll() {
    if (confirm('Tüm ürünler temizlensin mi?')) {
        products = [];
        document.getElementById('resultsContainer').innerHTML = '';
        updateProductTable();
    }
}

// Hesapla
async function calculateAll() {
    const dansite = document.getElementById('dansiteSelect').value;
    const blokBoy = parseInt(document.getElementById('blokBoy').value);
    const maxEn = parseInt(document.getElementById('maxEn').value);

    if (!dansite) {
        alert('Lütfen dansite seçin!');
        return;
    }

    if (!blokBoy || !maxEn) {
        alert('Lütfen blok ölçülerini girin!');
        return;
    }

    if (products.length === 0) {
        alert('Lütfen en az bir ürün ekleyin!');
        return;
    }

    // Stoktan tüm blok yüksekliklerini al
    let stocks = [];
    try {
        stocks = await fetch(`/api/stock/dns/${dansite}`).then(r => r.json());
    } catch (error) {
        console.error('Stok sorgulama hatası:', error);
    }

    if (!stocks || stocks.length === 0) {
        alert(`Bu DNS (${dansite}) için stokta blok bulunamadı! Lütfen stok ekleyin.`);
        return;
    }

    const results = [];
    
    // Adım 1: Tüm ürünler için tüm blok yüksekliklerini hesapla
    const allCalculations = []; // { product, blokYukseklik, result, yieldPct }
    
    products.forEach(product => {
        // Virgülleri noktaya çevir ve ondalıklı sayıları parse et
        const parts = product.olcu.split('x').map(p => {
            const cleaned = p.trim().replace(',', '.');
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
        });
        if (parts.length !== 3 || parts.some(p => p === 0)) return;

        // Her stok yüksekliği için hesapla
        for (const stock of stocks) {
            const result = calculateOptimalCutting(parts, product.adet, blokBoy, stock.blok_yuksekligi, maxEn);
            if (result && result.yieldPct) {
                allCalculations.push({
                    product,
                    blokYukseklik: stock.blok_yuksekligi,
                    stockId: stock.id,
                    result,
                    yieldPct: parseFloat(result.yieldPct)
                });
            }
        }
    });
    
    // Adım 2: Her blok yüksekliği için kaç ürünün en iyi sonucu verdiğini say
    const blokUsageCount = {};
    allCalculations.forEach(calc => {
        const key = calc.blokYukseklik;
        if (!blokUsageCount[key]) {
            blokUsageCount[key] = { count: 0, totalYield: 0 };
        }
        blokUsageCount[key].count++;
        blokUsageCount[key].totalYield += calc.yieldPct;
    });
    
    // Adım 3: En çok kullanılan blok yüksekliğini bul
    let mostUsedBlokYukseklik = null;
    let maxCount = 0;
    let maxTotalYield = 0;
    
    for (const [blokYukseklik, data] of Object.entries(blokUsageCount)) {
        const yukseklikNum = parseFloat(blokYukseklik);
        // Önce kullanım sayısına göre, sonra toplam verime göre sırala
        if (data.count > maxCount || (data.count === maxCount && data.totalYield > maxTotalYield)) {
            maxCount = data.count;
            maxTotalYield = data.totalYield;
            mostUsedBlokYukseklik = yukseklikNum;
        }
    }
    
    // Adım 4: Her ürün için sonuç belirle
    products.forEach(product => {
        const parts = product.olcu.split('x').map(p => {
            const cleaned = p.trim().replace(',', '.');
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
        });
        if (parts.length !== 3 || parts.some(p => p === 0)) return;

        // Önce en çok kullanılan blok yüksekliğini dene
        let bestResult = null;
        let bestYield = -1;
        
        if (mostUsedBlokYukseklik !== null) {
            const stock = stocks.find(s => s.blok_yuksekligi === mostUsedBlokYukseklik);
            if (stock) {
                const result = calculateOptimalCutting(parts, product.adet, blokBoy, stock.blok_yuksekligi, maxEn);
                if (result && result.yieldPct) {
                    const yieldVal = parseFloat(result.yieldPct);
                    bestResult = {
                        ...result,
                        blokYukseklik: stock.blok_yuksekligi,
                        stockId: stock.id
                    };
                    bestYield = yieldVal;
                }
            }
        }
        
        // Eğer en çok kullanılan blok için sonuç yoksa veya verim çok düşükse, diğer blokları dene
        if (!bestResult || bestYield < 50) {
            for (const stock of stocks) {
                if (stock.blok_yuksekligi === mostUsedBlokYukseklik) continue; // Zaten denedik
                const result = calculateOptimalCutting(parts, product.adet, blokBoy, stock.blok_yuksekligi, maxEn);
                if (result && result.yieldPct) {
                    const yieldVal = parseFloat(result.yieldPct);
                    if (yieldVal > bestYield) {
                        bestYield = yieldVal;
                        bestResult = {
                            ...result,
                            blokYukseklik: stock.blok_yuksekligi,
                            stockId: stock.id
                        };
                    }
                }
            }
        }

        if (bestResult) {
            results.push({
                ...product,
                ...bestResult
            });
        }
    });

    displayResults(results, dansite);
    
    // Geçmişe kaydet
    const today = new Date().toISOString().split('T')[0];
    await saveCalculation(today, dansite, results);
}

// Optimal kesim hesabı - Excel makrosundaki ChooseBestEn mantığı
function calculateOptimalCutting(dimensions, orderQty, blokBoy, blokYukseklik, maxEn) {
    const MAX_DILIMLEME_YUKSEKLIGI = 120;
    const [pA, pB, pT] = dimensions;
    
    // Dilimleme yüksekliği kontrolü - 120 cm'den büyükse bu ürün işlenemez
    if (pA > MAX_DILIMLEME_YUKSEKLIGI && pB > MAX_DILIMLEME_YUKSEKLIGI && pT > MAX_DILIMLEME_YUKSEKLIGI) {
        return null;
    }
    
    let bestOption = null;
    let bestYield = -1;
    const pieceVol = (pA * pB * pT) / 1000000;
    
    // Excel'deki gibi pA ve pB'yi En olarak dene
    [pA, pB].forEach(enVal => {
        const result = maxPiecesWithLeftoverFlex(enVal, blokBoy, blokYukseklik, pA, pB, pT);
        
        if (result.total > 0) {
            const blockVol = (enVal * blokBoy * blokYukseklik) / 1000000;
            const totalVol = result.total * pieceVol;
            const yieldPct = (totalVol / blockVol);
            
            // Fire oranı = (Blok hacmi - Ürün hacmi) / Blok hacmi * 100
            let firePctVol = 0;
            if (blockVol > 0) {
                firePctVol = ((blockVol - totalVol) / blockVol) * 100;
            }
             
            // Seçim kriteri: yield en yüksek (en az fire), eşitlik durumunda kalan daha azsa seç
            if (yieldPct > bestYield + 0.000000001 ||
                (Math.abs(yieldPct - bestYield) <= 0.000000001 && result.leftPrimary < (bestOption?.leftBoy || Infinity))) {
                 
                const blocksNeeded = Math.ceil(orderQty / result.total);
                 
                bestYield = yieldPct;
                bestOption = {
                    enOlcu: enVal,
                    boyOlcu: result.boyOlcu,
                    yukseklikOlcu: result.yukseklikOlcu,
                    optimalEn: enVal,
                    boyKat: result.boyKat,
                    yukseklikKat: result.yukseklikKat,
                    enKat: 1,
                    perBlock: result.total,
                    fireAdet: result.ekAdet,
                    blocksNeeded: blocksNeeded,
                    totalOutput: blocksNeeded * result.total,
                    fireOrani: firePctVol.toFixed(2),
                    boyKalan: result.leftPrimary,
                    yukseklikKalan: 0,
                    usedBoy: result.usedPrimary,
                    leftBoy: result.leftPrimary,
                    primaryAxis: result.primaryAxis,
                    yieldPct: (yieldPct * 100).toFixed(1)
                };
            }
        }
    });
    
    return bestOption;
}

// Excel'deki MaxPiecesWithLeftoverFlex fonksiyonu
function maxPiecesWithLeftoverFlex(En, Boy, Yuk, a, b, c) {
    const permutations = [
        [a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]
    ];
    
    let bestTotal = -1;
    let bestResult = null;
    
    // Boy ekseni (axis=0)
    permutations.forEach(perm => {
        const [d1, d2, d3] = perm;
        const nAlongBoy = Math.floor(Boy / d2);
        const cntCore = Math.floor(En / d1) * nAlongBoy * Math.floor(Yuk / d3);
        let leftLenBoy = Boy - (nAlongBoy * d2);
        
        if (leftLenBoy < 0.000001) leftLenBoy = 0;
        
        const cntLeft = leftLenBoy > 0 ? bestInStrip(En, leftLenBoy, Yuk, a, b, c) : 0;
        const total = cntCore + cntLeft;
        
        if (total > bestTotal) {
            bestTotal = total;
            bestResult = {
                total: total,
                coreAdet: cntCore,
                ekAdet: cntLeft,
                usedPrimary: Boy - leftLenBoy,
                leftPrimary: leftLenBoy,
                primaryAxis: 'Boy',
                boyOlcu: d2,
                yukseklikOlcu: d3,
                boyKat: nAlongBoy,
                yukseklikKat: Math.floor(Yuk / d3)
            };
        }
    });
    
    // En ekseni (axis=1)
    permutations.forEach(perm => {
        const [d1, d2, d3] = perm;
        const nAlongEn = Math.floor(En / d1);
        const cntCore = nAlongEn * Math.floor(Boy / d2) * Math.floor(Yuk / d3);
        let leftLenEn = En - (nAlongEn * d1);
        
        if (leftLenEn < 0.000001) leftLenEn = 0;
        
        const cntLeft = leftLenEn > 0 ? bestInStrip(leftLenEn, Boy, Yuk, a, b, c) : 0;
        const total = cntCore + cntLeft;
        
        if (total > bestTotal) {
            bestTotal = total;
            bestResult = {
                total: total,
                coreAdet: cntCore,
                ekAdet: cntLeft,
                usedPrimary: En - leftLenEn,
                leftPrimary: leftLenEn,
                primaryAxis: 'En',
                boyOlcu: d2,
                yukseklikOlcu: d3,
                boyKat: Math.floor(Boy / d2),
                yukseklikKat: Math.floor(Yuk / d3)
            };
        }
    });
    
    return bestResult || { total: 0, coreAdet: 0, ekAdet: 0, usedPrimary: 0, leftPrimary: 0, primaryAxis: 'Boy', boyOlcu: a, yukseklikOlcu: c, boyKat: 0, yukseklikKat: 0 };
}

// BestInStrip fonksiyonu
function bestInStrip(En, Boy, Yuk, a, b, c) {
    const permutations = [
        [a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]
    ];
    
    let best = 0;
    if (En <= 0 || Boy <= 0 || Yuk <= 0) return 0;
    
    permutations.forEach(perm => {
        const [d1, d2, d3] = perm;
        const count = Math.floor(En / d1) * Math.floor(Boy / d2) * Math.floor(Yuk / d3);
        if (count > best) best = count;
    });
    
    return best;
}

// Sonuçları göster
function displayResults(results, dansite) {
    const container = document.getElementById('resultsContainer');
    const blokBoy = document.getElementById('blokBoy').value;
    
    // Ekran görünümü
    const screenView = `
        <div class="card no-print">
            <h2 class="card-title">📊 Hesaplama Sonuçları - ${dansite} DNS</h2>
            <div class="result-card">
                ${results.map((r, i) => `
                    <div class="result-item">
                        <div class="result-title">Ürün ${i + 1}: ${r.olcu} cm - ${r.adet} adet</div>
                        <div class="result-detail">
                            <div class="detail-box">
                                <div class="detail-label">Optimal Blok Eni</div>
                                <div class="detail-value">${r.optimalEn} cm</div>
                            </div>
                            <div class="detail-box">
                                <div class="detail-label">Blok Sayısı</div>
                                <div class="detail-value">${r.blocksNeeded} adet</div>
                            </div>
                            <div class="detail-box">
                                <div class="detail-label">Toplam Çıkan</div>
                                <div class="detail-value">${r.totalOutput} adet</div>
                            </div>
                            <div class="detail-box">
                                <div class="detail-label">Fire Oranı</div>
                                <div class="detail-value">%${r.fireOrani}</div>
                            </div>
                        </div>
                        
                        <div class="work-order">
                            <div class="work-order-title">📋 İş Emri Özeti</div>
                            <p><strong>Ürün:</strong> ${r.olcu} cm | <strong>Sipariş:</strong> ${r.adet} adet | <strong>Blok Sayısı:</strong> ${r.blocksNeeded}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="button-group">
                <button class="btn btn-success" onclick="window.print()">🖨️ Tüm İş Emirlerini Yazdır</button>
            </div>
        </div>
    `;
    
    // Yazdırma görünümü - her ürün ve her blok için ayrı sayfa
    const printView = results.map((r, productIndex) => {
        // Her blok için ayrı iş emri oluştur
        const workOrders = [];
        for (let blokNo = 1; blokNo <= r.blocksNeeded; blokNo++) {
            const isLastBlock = blokNo === r.blocksNeeded;
            const totalSoFar = blokNo * r.perBlock;
            const remaining = r.adet - ((blokNo - 1) * r.perBlock);
            const thisBlockOutput = Math.min(r.perBlock, remaining);
            
            workOrders.push(`
                <div class="card print-area">
                    <div class="work-order">
                        <div class="work-order-title">📋 İŞ EMRİ</div>
                        <p style="font-size: 1.2em; margin-bottom: 15px;">
                            <strong>Ürün:</strong> ${r.olcu} cm<br>
                            <strong>Dansite:</strong> ${dansite} DNS<br>
                            <strong>Toplam Sipariş:</strong> ${r.adet} adet<br>
                            <strong>Blok No:</strong> ${blokNo} / ${r.blocksNeeded}<br>
                            <strong>Bu Bloktan Çıkacak:</strong> ${thisBlockOutput} adet
                        </p>
                        <hr style="margin: 15px 0; border: 1px solid #333;">
                        <ol style="font-size: 1.1em;">
                            <li><strong>Bloğu hazırla:</strong> ${blokBoy} x ${r.blokYukseklik} x ${r.optimalEn} cm ebatında blok al.</li>
                            <li><strong>1. Kesim (Boy):</strong> ${blokBoy} cm'lik kısımdan ${r.boyKat} adet ${r.boyOlcu} cm ebatla kes. ${r.boyKalan > 0 ? `Kalan ${r.boyKalan} cm'lik kısmı ayır.` : ''}</li>
                            <li><strong>2. Kesim (Yükseklik/Dilimleme):</strong> Her ${r.boyOlcu} cm parçayı ${r.yukseklikOlcu} cm kalınlıkta dilimle. ${r.yukseklikKat} kat yükseklik × ${r.enKat} kat en = ${r.boyKat * r.yukseklikKat * r.enKat} adet ana ürün çıkar.</li>
                            ${r.fireAdet > 0 ? `<li><strong>3. Kesim (Fire Bloğu):</strong> Kalan ${r.boyKalan} cm'lik parçadan ${r.fireAdet} adet daha ${r.olcu} cm ürün kes. Geriye kalan fire alanına gönder.</li>` : '<li><strong>3. Fire İşlemi:</strong> Kalan parçaları fire alanına gönder.</li>'}
                            <li><strong>Kalite Kontrol:</strong> Bu bloktan toplam ${r.perBlock} adet ürün çıkmalı. ${isLastBlock ? `<strong>SON BLOK:</strong> Toplam ${r.adet} adet siparişi tamamlamak için ${thisBlockOutput} adedini kullan.` : ''}</li>
                        </ol>
                        <hr style="margin: 15px 0; border: 1px solid #333;">
                        <p style="font-size: 0.9em; color: #666;">
                            <strong>Not:</strong> Bu blok tamamlandığında ${Math.min(totalSoFar, r.adet)} / ${r.adet} adet sipariş tamamlanmış olacak. Fire Oranı: %${r.fireOrani}
                        </p>
                    </div>
                </div>
            `);
        }
        return workOrders.join('');
    }).join('');
    
    container.innerHTML = screenView + printView;
}

// Günlük rapor
// Turkce karakter donusumu (jsPDF standart fontlar icin)
function turkishToAscii(text) {
    if (!text) return '';
    const str = String(text);
    return str
        .replace(/ğ/g, 'g').replace(/Ğ/g, 'G')
        .replace(/ü/g, 'u').replace(/Ü/g, 'U')
        .replace(/ş/g, 's').replace(/Ş/g, 'S')
        .replace(/ı/g, 'i').replace(/İ/g, 'I')
        .replace(/ö/g, 'o').replace(/Ö/g, 'O')
        .replace(/ç/g, 'c').replace(/Ç/g, 'C');
}

async function showDailyReport() {
    const today = new Date().toISOString().split('T')[0];
    const todayCalcs = await getDailyCalculations(today);

    if (todayCalcs.length === 0) {
        alert('Bugun henuz hesaplama yapilmamis!');
        return;
    }

    // Dansite bazinda grupla
    const grouped = {};
    todayCalcs.forEach(calc => {
        if (!grouped[calc.dansite]) grouped[calc.dansite] = [];
        grouped[calc.dansite].push(...calc.results);
    });

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape', 'mm', 'a4');
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 15;
    const t = turkishToAscii;
    
    // ---- BASLIK ALANI ----
    // Ust cizgi
    doc.setDrawColor(102, 126, 234);
    doc.setLineWidth(2);
    doc.line(margin, 12, pageW - margin, 12);
    
    // Baslik
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50, 50, 50);
    doc.text(t('GUNLUK KESIM RAPORU'), pageW / 2, 22, { align: 'center' });
    
    // Tarih ve bilgi
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    const tarihStr = new Date().toLocaleDateString('tr-TR', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    doc.text(t(`Tarih: ${tarihStr}`), pageW / 2, 30, { align: 'center' });
    
    // Alt cizgi
    doc.setLineWidth(0.5);
    doc.line(margin, 34, pageW - margin, 34);
    
    let yPos = 42;
    let siraNo = 0;
    
    // ---- DANSITE BAZINDA TABLOLAR ----
    Object.keys(grouped).sort((a, b) => Number(a) - Number(b)).forEach(dansite => {
        const items = grouped[dansite];
        
        // Dansite baslik
        if (yPos > pageH - 50) {
            doc.addPage();
            yPos = 20;
        }
        
        doc.setFillColor(102, 126, 234);
        doc.rect(margin, yPos - 5, pageW - margin * 2, 10, 'F');
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text(t(`${dansite} DNS - KESIM PLANI`), margin + 5, yPos + 2);
        yPos += 12;
        
        // Tablo verileri
        const tableData = items.map(item => {
            siraNo++;
            const blokOlcu = `${item.optimalEn || '-'} x ${document.getElementById('blokBoy').value} x ${item.blokYukseklik || '-'}`;
            const blokHacim = item.optimalEn && item.blokYukseklik ?
                ((item.optimalEn * parseInt(document.getElementById('blokBoy').value) * parseInt(item.blokYukseklik)) / 1000000).toFixed(3) : '-';
            
            return [
                String(siraNo),
                t(item.olcu || '-'),
                String(item.adet || '-'),
                t(blokOlcu),
                blokHacim,
                String(item.perBlock || '-'),
                String(item.blocksNeeded || '-'),
                String(item.totalOutput || '-'),
                `%${item.fireOrani || '-'}`,
                `%${item.yieldPct || '-'}`
            ];
        });
        
        doc.autoTable({
            startY: yPos,
            margin: { left: margin, right: margin },
            head: [[
                t('No'),
                t('Urun Olcusu'),
                t('Siparis'),
                t('Blok Olcusu (cm)'),
                t('Blok Hacmi (m3)'),
                t('Adet/Blok'),
                t('Blok Sayisi'),
                t('Toplam Cikan'),
                t('Fire %'),
                t('Verim %')
            ]],
            body: tableData,
            theme: 'grid',
            styles: {
                fontSize: 9,
                cellPadding: 3,
                halign: 'center',
                valign: 'middle',
                lineColor: [200, 200, 200],
                lineWidth: 0.3
            },
            headStyles: {
                fillColor: [60, 60, 80],
                textColor: [255, 255, 255],
                fontSize: 9,
                fontStyle: 'bold',
                halign: 'center'
            },
            alternateRowStyles: {
                fillColor: [245, 247, 250]
            },
            columnStyles: {
                0: { cellWidth: 12 },
                1: { cellWidth: 30, halign: 'left' },
                2: { cellWidth: 18 },
                3: { cellWidth: 45, halign: 'left' },
                4: { cellWidth: 25 },
                5: { cellWidth: 22 },
                6: { cellWidth: 22 },
                7: { cellWidth: 25 },
                8: { cellWidth: 20 },
                9: { cellWidth: 20 }
            },
            didDrawPage: function(data) {
                // Alt bilgi her sayfaya
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.setFont('helvetica', 'normal');
                doc.text(
                    t(`Sunger Kesim Planlama Sistemi - Sayfa ${doc.internal.getNumberOfPages()}`),
                    pageW / 2, pageH - 8,
                    { align: 'center' }
                );
            }
        });
        
        yPos = doc.lastAutoTable.finalY + 15;
    });
    
    // ---- OZET ALANI ----
    if (yPos > pageH - 60) {
        doc.addPage();
        yPos = 20;
    }
    
    doc.setDrawColor(102, 126, 234);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageW - margin, yPos);
    yPos += 8;
    
    // Toplam istatistikler
    let toplamSiparis = 0;
    let toplamBlok = 0;
    let toplamUrun = 0;
    
    Object.values(grouped).forEach(items => {
        items.forEach(item => {
            toplamSiparis += (item.adet || 0);
            toplamBlok += (item.blocksNeeded || 0);
            toplamUrun += (item.totalOutput || 0);
        });
    });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50, 50, 50);
    doc.text(t('GUNLUK OZET'), margin, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const ozetData = [
        [t('Toplam Urun Cesidi'), String(siraNo)],
        [t('Toplam Siparis Adedi'), String(toplamSiparis)],
        [t('Toplam Blok Sayisi'), String(toplamBlok)],
        [t('Toplam Uretim Adedi'), String(toplamUrun)]
    ];
    
    doc.autoTable({
        startY: yPos,
        margin: { left: margin, right: pageW / 2 + 20 },
        body: ozetData,
        theme: 'plain',
        styles: {
            fontSize: 10,
            cellPadding: 3
        },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 60 },
            1: { halign: 'left', cellWidth: 40 }
        }
    });
    
    doc.save(t(`kesim-raporu-${today}.pdf`));
}

// Geçmişi temizle
async function clearHistory() {
    if (confirm('Tüm geçmiş kayıtlar silinecek. Emin misiniz?')) {
        await clearHistoryAPI();
        alert('Geçmiş temizlendi!');
    }
}

// ==================== STOK YÖNETİMİ ====================

// Stok modalını göster
async function showStockModal() {
    // DNS listesini yükle
    const response = await fetch('/api/dansites');
    const dansites = await response.json();
    const selectDns = document.getElementById('stockDnsSelect');
    selectDns.innerHTML = '<option value="">Tüm DNS Değerleri</option>';
    dansites.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.value;
        opt.textContent = `${d.value} DNS`;
        selectDns.appendChild(opt);
    });
    
    document.getElementById('stockModal').style.display = 'flex';
    
    // Tüm stokları yükle
    await loadStockTable();
}

// Stok tablosunu yükle
async function loadStockTable() {
    const dns = document.getElementById('stockDnsSelect').value;
    const stocksContainer = document.getElementById('stockTableContainer');
    const emptyState = document.getElementById('stockEmptyState');
    const statsContainer = document.getElementById('stockStatsContainer');
    
    // Tüm stokları al (filtre için)
    const allStocks = await fetch('/api/stock').then(r => r.json());
    
    // İstatistikleri hesapla ve göster
    let totalBlocks = allStocks.length;
    let totalVolume = 0;
    let readyBlocks = 0;
    let waitingBlocks = 0;
    
    const now = new Date();
    allStocks.forEach(stock => {
        const volume = (stock.blok_eni * stock.blok_boyu * stock.blok_yuksekligi) / 1000000; // m³
        totalVolume += volume;
        
        const uretimTarihi = stock.uretim_tarihi ? new Date(stock.uretim_tarihi) : null;
        const hoursDiff = uretimTarihi ? (now - uretimTarihi) / (1000 * 60 * 60) : 999;
        if (hoursDiff >= 36) {
            readyBlocks++;
        } else {
            waitingBlocks++;
        }
    });
    
    // İstatistik kartlarını göster
    statsContainer.innerHTML = `
        <div class="stock-stat-card">
            <div class="stock-stat-icon">📦</div>
            <div class="stock-stat-value">${totalBlocks}</div>
            <div class="stock-stat-label">Toplam Blok</div>
        </div>
        <div class="stock-stat-card">
            <div class="stock-stat-icon">✅</div>
            <div class="stock-stat-value">${readyBlocks}</div>
            <div class="stock-stat-label">Kullanılabilir</div>
        </div>
        <div class="stock-stat-card">
            <div class="stock-stat-icon">⏳</div>
            <div class="stock-stat-value">${waitingBlocks}</div>
            <div class="stock-stat-label">Beklemede</div>
        </div>
        <div class="stock-stat-card">
            <div class="stock-stat-icon">📊</div>
            <div class="stock-stat-value">${totalVolume.toFixed(2)}</div>
            <div class="stock-stat-label">Toplam Hacim (m³)</div>
        </div>
    `;
    
    // DNS filtresine göre stokları al
    let stocks = dns ? allStocks.filter(s => s.dns == dns) : allStocks;
    
    const tbody = document.getElementById('stockTableBody');
    tbody.innerHTML = '';
    
    if (stocks.length === 0) {
        stocksContainer.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        stocksContainer.style.display = 'block';
        
        stocks.forEach(stock => {
            const uretimTarihi = stock.uretim_tarihi ? new Date(stock.uretim_tarihi) : null;
            const hoursDiff = uretimTarihi ? (now - uretimTarihi) / (1000 * 60 * 60) : 999;
            const isReady = hoursDiff >= 36;
            const durumText = isReady ? '✅ Kullanılabilir' : `⏳ ${(36 - hoursDiff).toFixed(1)} saat`;
            const statusClass = isReady ? 'stock-status-ready' : 'stock-status-waiting';
            
            // Hacmi hesapla (cm³'ten m³'e çevir)
            const volume = (stock.blok_eni * stock.blok_boyu * stock.blok_yuksekligi) / 1000000;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${stock.dns}</strong></td>
                <td>${stock.blok_no || '-'}</td>
                <td>${stock.blok_eni}</td>
                <td>${stock.blok_boyu}</td>
                <td>${stock.blok_yuksekligi}</td>
                <td><strong>${volume.toFixed(3)}</strong></td>
                <td>${uretimTarihi ? uretimTarihi.toLocaleString('tr-TR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                }) : '-'}</td>
                <td><span class="${statusClass}">${durumText}</span></td>
                <td>
                    <button class="stock-btn-delete" onclick="deleteStock(${stock.id})">🗑️ Sil</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

// Yeni stok ekle modalını göster
async function showAddStockModal() {
    const response = await fetch('/api/dansites');
    const dansites = await response.json();
    const select = document.getElementById('newStockDns');
    select.innerHTML = '<option value="">DNS Seçin...</option>';
    dansites.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.value;
        opt.textContent = `${d.value} DNS`;
        select.appendChild(opt);
    });
    
    document.getElementById('addStockModal').style.display = 'flex';
}

// Stok ekle
async function addStock() {
    const dns = document.getElementById('newStockDns').value;
    const blok_no = document.getElementById('newStockBlokNo').value;
    const blok_eni = parseFloat(document.getElementById('newStockEn').value);
    const blok_boyu = parseFloat(document.getElementById('newStockBoy').value);
    const blok_yuksekligi = parseFloat(document.getElementById('newStockYuk').value);
    const uretim_tarihi = document.getElementById('newStockUretimTarihi').value;
    
    if (!dns || !blok_eni || !blok_boyu || !blok_yuksekligi) {
        alert('Lütfen tüm zorunlu alanları doldurun!');
        return;
    }
    
    try {
        await fetch('/api/stock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                dns: parseInt(dns),
                blok_no,
                blok_eni,
                blok_boyu,
                blok_yuksekligi,
                uretim_tarihi: uretim_tarihi || null
            })
        });
        
        // Eklenen DNS'i seç
        document.getElementById('stockDnsSelect').value = dns;
        
        // Form temizle
        document.getElementById('newStockDns').value = '';
        document.getElementById('newStockBlokNo').value = '';
        document.getElementById('newStockEn').value = '';
        document.getElementById('newStockBoy').value = '';
        document.getElementById('newStockYuk').value = '';
        document.getElementById('newStockUretimTarihi').value = '';
        
        closeModal('addStockModal');
        
        // Tabloyu yükle
        await loadStockTable();
        
        alert('Stok eklendi!');
    } catch (error) {
        alert('Stok eklenirken hata oluştu!');
    }
}

// Stok sil
async function deleteStock(id) {
    if (!confirm('Bu stok kaydı silinecek. Emin misiniz?')) return;
    
    await fetch(`/api/stock/${id}`, { method: 'DELETE' });
    loadStockTable();
    alert('Stok silindi!');
}
