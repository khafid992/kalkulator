// ============================================================
//  CALCULATOR STATE
// ============================================================
let expr     = '';
let justCalc = false;

function updateDisplay(val, exprStr) {
  document.getElementById('result').textContent = val;
  document.getElementById('expr').textContent   = exprStr || '';
}

// ============================================================
//  CALCULATOR INPUT
// ============================================================
function inputNum(n) {
  if (justCalc) { expr = ''; justCalc = false; }
  expr += n;
  updateDisplay(expr, '');
}

function inputDot() {
  if (justCalc) { expr = '0'; justCalc = false; }
  const parts = expr.split(/[+\-×÷%]/);
  const last  = parts[parts.length - 1];
  if (!last.includes('.')) { expr += '.'; updateDisplay(expr, ''); }
}

function inputOp(op) {
  justCalc = false;
  if (expr === '' && op !== '−') return;
  const last = expr.slice(-1);
  if (['+','−','×','÷','%'].includes(last)) expr = expr.slice(0,-1);
  expr += op;
  updateDisplay(expr, '');
}

function inputFunc(fn) {
  if (justCalc) { expr = ''; justCalc = false; }
  expr += fn + '(';
  updateDisplay(expr, '');
}

function toggleSign() {
  if (!expr || expr === '0') return;
  expr = expr.startsWith('−') ? expr.slice(1) : '−' + expr;
  updateDisplay(expr, '');
}

function clearAll() {
  expr = ''; justCalc = false;
  updateDisplay('0', '');
}

function clearOne() {
  expr = expr.slice(0, -1);
  updateDisplay(expr || '0', '');
}

function backspace() { clearOne(); }

// ============================================================
//  CALCULATE
// ============================================================
function calculate() {
  if (!expr) return;
  try {
    const saved = expr;
    let e = expr
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-')
      .replace(/sin\(/g, 'Math.sin(Math.PI/180*')
      .replace(/cos\(/g, 'Math.cos(Math.PI/180*')
      .replace(/tan\(/g, 'Math.tan(Math.PI/180*')
      .replace(/%/g, '/100');
    let result = Function('"use strict"; return (' + e + ')')();
    result = parseFloat(result.toFixed(10));
    updateDisplay(result, saved + ' =');
    expr = String(result);
    justCalc = true;
  } catch {
    updateDisplay('Error', '');
    expr = '';
  }
}

// Hitung from top input
function hitungKalimat() {
  const val = document.getElementById('math-input').value.trim();
  if (!val) return;
  expr = val
    .replace(/\//g,'÷')
    .replace(/\*/g,'×')
    .replace(/-/g,'−');
  calculate();
  document.getElementById('math-input').value = '';
}

// ============================================================
//  TAB SWITCH
// ============================================================
const PANELS = ['calc','currency','unit','soal'];

function switchTab(tab) {
  PANELS.forEach(p => {
    document.getElementById(p + '-panel').style.display = p === tab ? 'block' : 'none';
  });
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

// ============================================================
//  CURRENCY CONVERTER
// ============================================================
const RATES = {
  IDR: 1,
  USD: 0.000062,
  EUR: 0.000057,
  GBP: 0.000049,
  JPY: 0.0094,
  SGD: 0.000083,
  MYR: 0.000290,
  AUD: 0.000095,
  CNY: 0.000449,
  KRW: 0.0846
};

function convertCurrency() {
  const amount = parseFloat(document.getElementById('cur-amount').value);
  const from   = document.getElementById('cur-from').value;
  const to     = document.getElementById('cur-to').value;
  const res    = document.getElementById('cur-result');
  if (isNaN(amount)) { res.textContent = 'Masukkan angka valid'; res.classList.add('show'); return; }
  const inIDR  = amount / RATES[from];
  const result = inIDR * RATES[to];
  res.textContent = `${amount.toLocaleString()} ${from} = ${result.toLocaleString('id-ID', {maximumFractionDigits: 4})} ${to}`;
  res.classList.add('show');
}

// ============================================================
//  UNIT CONVERTER
// ============================================================
const UNIT_CATEGORIES = {
  Panjang: {
    units: ['m','km','cm','mm','inch','feet','yard','mile'],
    toBase: { m:1, km:1000, cm:0.01, mm:0.001, inch:0.0254, feet:0.3048, yard:0.9144, mile:1609.344 }
  },
  Berat: {
    units: ['kg','g','mg','ton','lb','oz'],
    toBase: { kg:1, g:0.001, mg:0.000001, ton:1000, lb:0.4536, oz:0.02835 }
  },
  Suhu: {
    units: ['Celsius','Fahrenheit','Kelvin'],
    toBase: null // handled specially
  },
  Luas: {
    units: ['m²','km²','cm²','hectare','acre'],
    toBase: { 'm²':1, 'km²':1e6, 'cm²':0.0001, 'hectare':10000, 'acre':4046.86 }
  }
};

function onUnitCategoryChange() {
  const cat  = document.getElementById('unit-cat').value;
  const data = UNIT_CATEGORIES[cat];
  ['unit-from','unit-to'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = data.units.map(u => `<option value="${u}">${u}</option>`).join('');
  });
  document.getElementById('unit-to').selectedIndex = 1;
}

function convertUnit() {
  const cat    = document.getElementById('unit-cat').value;
  const amount = parseFloat(document.getElementById('unit-amount').value);
  const from   = document.getElementById('unit-from').value;
  const to     = document.getElementById('unit-to').value;
  const res    = document.getElementById('unit-result');
  if (isNaN(amount)) { res.textContent = 'Masukkan angka valid'; res.classList.add('show'); return; }

  let result;
  if (cat === 'Suhu') {
    let celsius;
    if (from === 'Celsius')    celsius = amount;
    else if (from === 'Fahrenheit') celsius = (amount - 32) * 5/9;
    else celsius = amount - 273.15;

    if (to === 'Celsius')      result = celsius;
    else if (to === 'Fahrenheit') result = celsius * 9/5 + 32;
    else result = celsius + 273.15;
  } else {
    const tb = UNIT_CATEGORIES[cat].toBase;
    result = (amount * tb[from]) / tb[to];
  }

  result = parseFloat(result.toFixed(6));
  res.textContent = `${amount} ${from} = ${result} ${to}`;
  res.classList.add('show');
}

// ============================================================
//  SOAL CERITA
// ============================================================
let soalType = 'penjumlahan';

function selectType(btn, type) {
  soalType = type;
  document.querySelectorAll('.soal-type-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function extractNumbers(text) {
  const matches = text.match(/\d+([.,]\d+)?/g);
  if (!matches) return [];
  return matches.map(n => parseFloat(n.replace(',','.')));
}

function solveSoal() {
  const text    = document.getElementById('soal-input').value.trim();
  const resDiv  = document.getElementById('soal-result');
  const resVal  = document.getElementById('res-val');
  const resStep = document.getElementById('res-step');
  if (!text) { alert('Masukkan soal cerita terlebih dahulu!'); return; }

  const nums = extractNumbers(text);
  if (nums.length < 2) {
    resVal.textContent  = '?';
    resStep.textContent = 'Tidak cukup angka terdeteksi.\nPastikan soal memiliki minimal 2 angka.';
    resDiv.classList.add('show');
    return;
  }

  let answer, steps;
  switch (soalType) {
    case 'penjumlahan':
      answer = nums.reduce((a,b) => a+b, 0);
      steps  = `${nums.join(' + ')} = ${answer}`; break;
    case 'pengurangan':
      answer = nums.reduce((a,b) => a-b);
      steps  = `${nums.join(' − ')} = ${answer}`; break;
    case 'perkalian':
      answer = nums.reduce((a,b) => a*b, 1);
      steps  = `${nums.join(' × ')} = ${answer}`; break;
    case 'pembagian':
      if (nums.slice(1).some(n => n === 0)) {
        resVal.textContent  = 'Error';
        resStep.textContent = 'Pembagian dengan nol tidak diperbolehkan.';
        resDiv.classList.add('show'); return;
      }
      answer = parseFloat(nums.reduce((a,b) => a/b).toFixed(6));
      steps  = `${nums.join(' ÷ ')} = ${answer}`; break;
  }

  resVal.textContent  = answer;
  resStep.textContent = `Langkah:\n${steps}\n\nAngka ditemukan: [${nums.join(', ')}]\nOperasi: ${soalType}`;
  resDiv.classList.add('show');
}

// ============================================================
//  ASISTEN CERDAS — AI-like Chatbot Engine
// ============================================================

const AI_NAME    = 'ADIT';
const AI_VERSION = '2.0';

// Riwayat percakapan
let chatHistory = [];

// ---- Knowledge Base ----
const KB = [
  // === IDENTITAS ASISTEN ===
  {
    tags: ['siapa namamu','nama kamu','nama asisten','siapa kamu','kamu siapa','nama anda','anda siapa'],
    answer: () => `🤖 Nama saya **${AI_NAME}**, Asisten Kalkulator Cerdas versi ${AI_VERSION}!\nSaya bisa membantu kamu dengan:\n• Matematika & perhitungan\n• Konversi mata uang & satuan\n• Soal cerita\n• Pengetahuan umum (sains, sejarah, geografi)\n• Tips belajar matematika\n\nAda yang bisa saya bantu? 😊`
  },
  {
    tags: ['kamu apa','apa kamu','kamu robot','kamu ai','kamu buatan','dibuat oleh siapa','siapa yang buat'],
    answer: () => `🤖 Saya adalah ${AI_NAME}, sebuah Asisten AI yang tertanam di Kalkulator Pintar Lengkap ini.\nSaya dirancang untuk membantu kamu menghitung, mengkonversi, dan menjawab berbagai pertanyaan pengetahuan umum! 💡`
  },
  {
    tags: ['umur kamu','berapa umurmu','lahir kapan'],
    answer: () => `😄 Saya ${AI_NAME} lahir bersama aplikasi ini! Saya tidak menua, tapi terus belajar setiap saat. Usia saya seumur kalkulator ini! 🎂`
  },
  {
    tags: ['apa yang bisa kamu lakukan','kemampuan kamu','fitur asisten','kamu bisa apa'],
    answer: () => `✨ Saya bisa banyak hal!\n\n📐 Matematika: akar, pangkat, trig, persen\n💱 Konversi: mata uang & satuan\n📖 Soal cerita\n🌍 Pengetahuan umum: sains, sejarah, geografi, biologi\n💡 Tips & rumus matematika\n🧮 Bantu cara pakai kalkulator ini\n\nCoba tanya apa saja! 🚀`
  },

  // === SAPAAN ===
  {
    tags: ['halo','hai','hello','hi','hey','selamat pagi','selamat siang','selamat malam','selamat sore','assalamu','hei'],
    answer: () => {
      const jam = new Date().getHours();
      const salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
      return `👋 ${salam}! Saya ${AI_NAME}, asisten cerdas kamu.\nAda yang bisa saya bantu hari ini? Tanya apa saja! 😊`;
    }
  },
  {
    tags: ['terima kasih','makasih','thanks','thank you','tq','thx'],
    answer: () => `😊 Sama-sama! Senang bisa membantu kamu. Jangan ragu untuk bertanya lagi ya! 🌟`
  },
  {
    tags: ['bagus','keren','hebat','mantap','luar biasa','wow','amazing'],
    answer: () => `🎉 Wah, terima kasih! Saya senang kamu suka. Masih banyak hal yang bisa saya bantu lho! 💪`
  },
  {
    tags: ['baik','oke','ok','siap','ya'],
    answer: () => `👍 Siap! Ada lagi yang ingin kamu tanyakan?`
  },

  // === CARA PAKAI KALKULATOR ===
  {
    tags: ['cara pakai','cara menggunakan','how to','panduan','petunjuk','tutorial'],
    answer: () => `📱 Panduan Kalkulator Pintar:\n\n1️⃣ **Kalkulator** — tombol angka & operasi biasa\n2️⃣ **CUR** — konversi mata uang\n3️⃣ **UNIT** — konversi satuan (panjang/berat/suhu/luas)\n4️⃣ **Soal Cerita** — selesaikan soal dalam bentuk teks\n💬 **Asisten** — tanya apa saja di sini!\n\n📝 Tips: input ekspresi di kolom atas untuk hitung langsung!`
  },
  {
    tags: ['sin','cos','tan','trigonometri','sinus','cosinus','tangen'],
    answer: () => `📐 Trigonometri (dalam derajat):\n\n• sin(30°) = 0.5\n• cos(60°) = 0.5\n• tan(45°) = 1\n• sin(90°) = 1\n• cos(0°) = 1\n\n💡 Gunakan tombol sin/cos/tan di kalkulator, masukkan sudut dalam derajat lalu tutup kurung!`
  },
  {
    tags: ['akar','sqrt','akar kuadrat','akar pangkat'],
    answer: () => `√ Cara menghitung akar kuadrat:\n\n• Ketik: Math.sqrt(144) → hasilnya 12\n• Ketik: Math.sqrt(25) → hasilnya 5\n• Ketik: Math.sqrt(2) → hasilnya 1.4142...\n\n💡 Masukkan ekspresi di kolom input atas lalu klik Hitung!`
  },
  {
    tags: ['pangkat','kuadrat','kubik','eksponen','**'],
    answer: () => `🔢 Cara menghitung pangkat:\n\n• 2**8 = 256 (2 pangkat 8)\n• 3**3 = 27 (3 kubik)\n• 10**6 = 1.000.000\n• 5**2 = 25 (5 kuadrat)\n\n💡 Gunakan ** di input atas. Contoh: ketik 2**10 lalu klik Hitung`
  },
  {
    tags: ['persen','%','diskon','persentase'],
    answer: () => `💯 Cara hitung persen:\n\n• 200 % 15 → 15% dari 200 = 30\n• Diskon 20% dari Rp500.000 = Rp100.000\n• Rumus: (persen ÷ 100) × total\n\n💡 Gunakan tombol % di kalkulator!`
  },
  {
    tags: ['konversi mata uang','kurs','dollar','rupiah','euro','cur','currency'],
    answer: () => `💱 Konversi Mata Uang:\n\nKlik tab **CUR** di atas.\nMata uang tersedia: IDR, USD, EUR, GBP, JPY, SGD, MYR, AUD, CNY, KRW\n\n📌 Contoh: 1 USD ≈ 16.100 IDR (kurs referensi)`
  },
  {
    tags: ['konversi satuan','unit','meter','kilogram','celsius','fahrenheit','suhu','panjang','berat','luas'],
    answer: () => `📏 Konversi Satuan:\n\nKlik tab **UNIT** di atas.\nKategori yang tersedia:\n• 📐 Panjang: m, km, cm, mm, inch, feet, yard, mile\n• ⚖️ Berat: kg, g, mg, ton, lb, oz\n• 🌡️ Suhu: Celsius, Fahrenheit, Kelvin\n• 📦 Luas: m², km², cm², hectare, acre`
  },

  // === MATEMATIKA UMUM ===
  {
    tags: ['rumus luas lingkaran','luas lingkaran'],
    answer: () => `⭕ Rumus Luas Lingkaran:\n\nL = π × r²\n\nDimana:\n• π (pi) ≈ 3.14159\n• r = jari-jari lingkaran\n\nContoh: r = 7 cm → L = 3.14159 × 7² = 153.94 cm²`
  },
  {
    tags: ['rumus keliling lingkaran','keliling lingkaran'],
    answer: () => `⭕ Rumus Keliling Lingkaran:\n\nK = 2 × π × r  atau  K = π × d\n\nDimana:\n• π ≈ 3.14159\n• r = jari-jari, d = diameter\n\nContoh: r = 5 → K = 2 × 3.14159 × 5 = 31.42 cm`
  },
  {
    tags: ['rumus luas segitiga','luas segitiga'],
    answer: () => `🔺 Rumus Luas Segitiga:\n\nL = ½ × alas × tinggi\n\nContoh: alas = 8 cm, tinggi = 6 cm\nL = ½ × 8 × 6 = 24 cm²\n\n💡 Untuk segitiga siku-siku: L = ½ × a × b`
  },
  {
    tags: ['teorema pythagoras','pythagoras','sisi miring','hipotenusa'],
    answer: () => `📐 Teorema Pythagoras:\n\na² + b² = c²\n\nDimana c adalah sisi miring (hipotenusa)\n\nContoh: a=3, b=4 → c = √(9+16) = √25 = 5\n\n💡 Ketik di kalkulator: Math.sqrt(3**2 + 4**2) = 5`
  },
  {
    tags: ['nilai pi','berapa pi','pi itu','konstanta pi'],
    answer: () => `🔵 Nilai Pi (π):\n\nπ = 3.14159265358979...\n\nPi adalah perbandingan keliling lingkaran terhadap diameternya. Nilainya irasional (tidak berakhir dan tidak berulang).\n\n💡 Di kalkulator, gunakan: Math.PI`
  },
  {
    tags: ['bilangan prima','prima','prime number'],
    answer: () => `🔢 Bilangan Prima:\n\nBilangan prima adalah bilangan yang hanya habis dibagi 1 dan dirinya sendiri.\n\nContoh bilangan prima:\n2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47...\n\n📌 Catatan: 1 BUKAN bilangan prima. 2 adalah bilangan prima genap satu-satunya.`
  },
  {
    tags: ['fpb','kpk','faktor','kelipatan'],
    answer: () => `🧮 FPB & KPK:\n\n📌 FPB (Faktor Persekutuan Terbesar): Faktor terbesar yang membagi dua bilangan\nContoh: FPB(12,18) = 6\n\n📌 KPK (Kelipatan Persekutuan Terkecil): Kelipatan terkecil yang sama\nContoh: KPK(4,6) = 12\n\n💡 Gunakan pohon faktor untuk mencarinya!`
  },

  // === SAINS & FISIKA ===
  {
    tags: ['kecepatan cahaya','kecepatan sinar','kecepatan light','c fisika'],
    answer: () => `💡 Kecepatan Cahaya:\n\nc = 299.792.458 m/s (sekitar 300 juta meter per detik)\n\nSetara dengan ≈ 1,08 miliar km/jam.\nDalam 1 detik, cahaya bisa mengelilingi Bumi sekitar 7,5 kali! 🌍`
  },
  {
    tags: ['rumus fisika','hukum newton','newton','gaya','f=ma'],
    answer: () => `⚙️ Hukum Newton:\n\n1️⃣ Hukum I: Benda diam tetap diam jika tidak ada gaya (inersia)\n2️⃣ Hukum II: F = m × a (Gaya = massa × percepatan)\n3️⃣ Hukum III: Setiap aksi ada reaksi yang sama besar\n\n💡 Contoh: m=5kg, a=3m/s² → F = 5×3 = 15 Newton`
  },
  {
    tags: ['rumus energi','energi kinetik','energi potensial','e=mc'],
    answer: () => `⚡ Rumus Energi:\n\n• Energi Kinetik: Ek = ½mv²\n• Energi Potensial: Ep = mgh\n• Einstein: E = mc² (energi = massa × kecepatan cahaya²)\n\nSatuan energi: Joule (J)`
  },
  {
    tags: ['gravitasi','gaya gravitasi','percepatan gravitasi','9.8'],
    answer: () => `🌍 Gravitasi Bumi:\n\ng = 9,8 m/s² (atau sering dibulatkan 10 m/s²)\n\nRumus gaya gravitasi:\nF = G × (m₁ × m₂) / r²\n\nDimana G = 6.674 × 10⁻¹¹ N·m²/kg²\n\n💡 Di permukaan Bumi, benda jatuh bebas dipercepat 9,8 m/s setiap detiknya`
  },
  {
    tags: ['atom','elektron','proton','neutron','molekul'],
    answer: () => `⚛️ Struktur Atom:\n\n• Proton (+) → di inti atom\n• Neutron (0) → di inti atom\n• Elektron (-) → mengelilingi inti\n\nNomor Atom = jumlah proton\nMassa Atom ≈ proton + neutron\n\nContoh: Atom Karbon (C) = 6 proton, 6 neutron, 6 elektron`
  },

  // === GEOGRAFI ===
  {
    tags: ['ibukota indonesia','ibu kota indonesia','jakarta','nusantara ibukota'],
    answer: () => `🇮🇩 Ibu Kota Indonesia:\n\nIbu kota baru Indonesia adalah **Nusantara**, berlokasi di Kalimantan Timur.\n\nSebelumnya: Jakarta (DKI Jakarta) yang merupakan kota metropolitan terbesar di Indonesia.`
  },
  {
    tags: ['ibukota','ibu kota'],
    answer: () => `🌍 Beberapa Ibu Kota Negara:\n\n🇮🇩 Indonesia → Nusantara (Kalimantan Timur)\n🇺🇸 Amerika Serikat → Washington D.C.\n🇬🇧 Inggris → London\n🇫🇷 Prancis → Paris\n🇯🇵 Jepang → Tokyo\n🇨🇳 China → Beijing\n🇸🇦 Arab Saudi → Riyadh\n\nMau tahu ibu kota negara tertentu? Tanya saja! 😊`
  },
  {
    tags: ['benua','jumlah benua','berapa benua'],
    answer: () => `🌍 7 Benua di Dunia:\n\n1. Asia (terbesar)\n2. Afrika\n3. Amerika Utara\n4. Amerika Selatan\n5. Antartika\n6. Eropa\n7. Australia/Oseania (terkecil)\n\n💡 Asia adalah benua terbesar, menempati sekitar 30% luas daratan Bumi!`
  },
  {
    tags: ['gunung tertinggi','everest','gunung everest'],
    answer: () => `⛰️ Gunung Tertinggi di Dunia:\n\n1. Everest (Nepal/Tibet) — 8.848,86 m\n2. K2 (Pakistan) — 8.611 m\n3. Kangchenjunga (Nepal/India) — 8.586 m\n\n🇮🇩 Tertinggi di Indonesia: Puncak Jaya (Papua) — 4.884 m`
  },
  {
    tags: ['sungai terpanjang','nil','amazon'],
    answer: () => `🏞️ Sungai Terpanjang di Dunia:\n\n1. Nil (Afrika) — ±6.650 km\n2. Amazon (Amerika Selatan) — ±6.400 km\n3. Yangtze (China) — ±6.300 km\n\n🇮🇩 Terpanjang di Indonesia: Sungai Kapuas (Kalimantan) — ±1.143 km`
  },

  // === SEJARAH ===
  {
    tags: ['kemerdekaan indonesia','17 agustus','proklamasi','soekarno'],
    answer: () => `🇮🇩 Kemerdekaan Indonesia:\n\nIndonesia memproklamasikan kemerdekaan pada:\n📅 17 Agustus 1945\n\nDibacakan oleh:\n• Ir. Soekarno (Presiden pertama RI)\n• Drs. Mohammad Hatta (Wakil Presiden pertama RI)\n\nTempat: Jalan Pegangsaan Timur No. 56, Jakarta 🎌`
  },
  {
    tags: ['perang dunia','world war','ww1','ww2'],
    answer: () => `⚔️ Perang Dunia:\n\n🌍 Perang Dunia I (1914–1918)\n• Penyebab: Pembunuhan Archduke Franz Ferdinand\n• Korban: ±20 juta jiwa\n\n🌍 Perang Dunia II (1939–1945)\n• Penyebab: Ekspansi Nazi Jerman\n• Korban: ±70–85 juta jiwa\n• Berakhir dengan bom atom di Hiroshima & Nagasaki (1945)`
  },

  // === BIOLOGI ===
  {
    tags: ['fotosintesis','tumbuhan','klorofil'],
    answer: () => `🌿 Fotosintesis:\n\nProses tumbuhan membuat makanan menggunakan sinar matahari.\n\nRumus:\n6CO₂ + 6H₂O + cahaya → C₆H₁₂O₆ + 6O₂\n(karbon dioksida + air + sinar → glukosa + oksigen)\n\n📌 Terjadi di kloroplas daun, menggunakan pigmen klorofil (hijau)`
  },
  {
    tags: ['sel','struktur sel','membran sel','inti sel','dna'],
    answer: () => `🔬 Struktur Sel:\n\n• Membran sel → pelindung & pengatur keluar masuk zat\n• Inti sel (nukleus) → mengandung DNA & mengatur aktivitas sel\n• Sitoplasma → cairan di dalam sel\n• Mitokondria → penghasil energi (ATP)\n• Ribosom → tempat sintesis protein\n\n💡 DNA = cetak biru kehidupan yang unik pada setiap makhluk hidup`
  },

  // === TEKNOLOGI ===
  {
    tags: ['artificial intelligence','ai','kecerdasan buatan','machine learning'],
    answer: () => `🤖 Kecerdasan Buatan (AI):\n\nAI adalah simulasi kecerdasan manusia oleh mesin/komputer.\n\nJenis-jenis AI:\n• Machine Learning → belajar dari data\n• Deep Learning → neural network berlapis\n• NLP → memahami bahasa manusia\n• Computer Vision → mengenali gambar\n\n💡 Saya sendiri adalah contoh AI sederhana yang bisa menjawab pertanyaan! 😄`
  },
  {
    tags: ['internet','www','web','website'],
    answer: () => `🌐 Internet & Web:\n\n• Internet → jaringan komputer global\n• WWW (World Wide Web) → sistem dokumen di internet\n• Website → kumpulan halaman web\n• HTTP/HTTPS → protokol transfer data web\n\n📅 Internet dipublikasikan sekitar tahun 1991 oleh Tim Berners-Lee`
  },

  // === WAKTU & TANGGAL ===
  {
    tags: ['jam berapa','waktu sekarang','sekarang jam'],
    answer: () => {
      const now = new Date();
      return `🕐 Waktu sekarang:\n${now.toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit', second:'2-digit'})}\n📅 ${now.toLocaleDateString('id-ID', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}`;
    }
  },
  {
    tags: ['tanggal','hari ini','today','sekarang'],
    answer: () => {
      const now = new Date();
      return `📅 Hari ini:\n${now.toLocaleDateString('id-ID', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}`;
    }
  },

  // === MOTIVASI ===
  {
    tags: ['motivasi','semangat','kata kata','inspirasi','quotes'],
    answer: () => {
      const quotes = [
        '💪 "Matematika bukan tentang angka, melainkan tentang cara berpikir." — Unknown',
        '🌟 "Pendidikan adalah senjata paling ampuh yang bisa kamu gunakan untuk mengubah dunia." — Nelson Mandela',
        '🚀 "Jangan takut salah. Kesalahan adalah guru terbaik." — Unknown',
        '📚 "Belajarlah seolah kamu akan hidup selamanya." — Mahatma Gandhi',
        '✨ "Setiap ahli adalah pemula yang tidak pernah menyerah." — Unknown'
      ];
      return quotes[Math.floor(Math.random() * quotes.length)];
    }
  },

  // === PERTANYAAN UMUM LAINNYA ===
  {
    tags: ['berapa 2+2','dua tambah dua','berapa 1+1'],
    answer: () => `🧮 Kalau mau hitung, gunakan kalkulator di atas ya!\nTapi kalau kamu tanya saya: 2+2 = 4, dan 1+1 = 2 😄`
  },
  {
    tags: ['cuaca','weather','hujan','panas'],
    answer: () => `🌤️ Maaf, saya tidak bisa mengecek cuaca real-time.\nUntuk info cuaca terkini, coba buka BMKG (bmkg.go.id) atau aplikasi cuaca di ponselmu ya! 🌦️`
  },
  {
    tags: ['bosan','jenuh','tidak ada kerjaan','iseng'],
    answer: () => `😄 Haha, kalau bosan coba:\n• Hitung berapa detik dalam setahun di kalkulator!\n• Belajar trigonometri sin/cos/tan\n• Coba konversi suhu dari Celsius ke Fahrenheit\n• Buat soal cerita matematika yang seru!\n\nSaya siap menemanimu! 🎉`
  },
  {
    tags: ['selamat tinggal','sampai jumpa','bye','dadah','pamit'],
    answer: () => `👋 Sampai jumpa! Semoga hari kamu menyenangkan!\nJangan lupa, kalkulator ini selalu siap membantu kapan pun kamu butuh. Salam dari ${AI_NAME}! 💙`
  }
];

// ---- Cek ekspresi matematika langsung ----
function tryMathEval(q) {
  // bersihkan pertanyaan matematika sederhana: "berapa 25 * 4", "hitung 100 / 5"
  const cleaned = q
    .replace(/berapa|hitung|hasil|kalkulasi/gi, '')
    .replace(/dikali|kali/g, '*')
    .replace(/dibagi|bagi/g, '/')
    .replace(/ditambah|tambah/g, '+')
    .replace(/dikurang|kurang/g, '-')
    .replace(/pangkat/g, '**')
    .trim();
  if (/^[\d\s\+\-\*\/\.\(\)\%\*]+$/.test(cleaned)) {
    try {
      const res = Function('"use strict"; return (' + cleaned + ')')();
      if (typeof res === 'number' && isFinite(res)) {
        return `🧮 Hasil perhitungan:\n${cleaned} = **${parseFloat(res.toFixed(10))}**\n\n💡 Kamu juga bisa langsung pakai kalkulator di atas!`;
      }
    } catch {}
  }
  return null;
}

// ---- Main AI function ----
function tanyaAsisten() {
  const inputEl = document.getElementById('asisten-input');
  const res     = document.getElementById('asisten-result');
  const raw     = inputEl.value.trim();
  if (!raw) return;

  const q = raw.toLowerCase();
  chatHistory.push({ role: 'user', text: raw });

  let jawaban = null;

  // 1. Coba jawab ekspresi matematika
  jawaban = tryMathEval(q);

  // 2. Cari di knowledge base
  if (!jawaban) {
    for (const entry of KB) {
      if (entry.tags.some(tag => q.includes(tag))) {
        jawaban = entry.answer();
        break;
      }
    }
  }

  // 3. Coba cocok sebagian kata kunci
  if (!jawaban) {
    const words = q.split(/\s+/);
    for (const entry of KB) {
      if (entry.tags.some(tag => words.some(w => tag.includes(w) && w.length > 3))) {
        jawaban = entry.answer();
        break;
      }
    }
  }

  // 4. Default fallback cerdas
  if (!jawaban) {
    jawaban = `🤔 Hmm, saya belum punya jawaban pasti untuk:\n"${raw}"\n\nTapi saya bisa membantu tentang:\n📐 Matematika & Rumus\n🌍 Geografi & Sejarah\n⚗️ Sains & Fisika\n💱 Konversi Mata Uang & Satuan\n📖 Soal Cerita\n⏰ Waktu & Tanggal\n\nCoba tanya lebih spesifik ya! 😊`;
  }

  chatHistory.push({ role: 'ai', text: jawaban });

  // Render dengan format bold
  res.innerHTML = jawaban
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
  res.classList.add('show');

  inputEl.value = '';
  res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Enter key support
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('math-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') hitungKalimat();
  });
  document.getElementById('asisten-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') tanyaAsisten();
  });
  // init unit dropdowns
  onUnitCategoryChange();
});