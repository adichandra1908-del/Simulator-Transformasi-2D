
// ====================================
// 1. MENGAMBIL DUA ELEMEN CANVAS
// ====================================

// Canvas sebelah kiri: bentuk asli
const canvasAsli = document.getElementById("canvasTransformasi");
const ctxAsli = canvasAsli.getContext("2d");

// Canvas sebelah kanan: hasil transformasi
const canvasHasil = document.getElementById("canvasHasilTransformasi");
const ctxHasil = canvasHasil.getContext("2d");


// ====================================
// 2. MATRIKS KOORDINAT HURUF F
// ====================================

// Baris pertama = koordinat X
// Baris kedua   = koordinat Y

let matriksF = [
    [0, 1, 1, 3, 3, 1, 1, 4, 4, 0],
    [0, 0, 2, 2, 3, 3, 4, 4, 5, 5]
];

let namaBangunAktif = "Huruf F";

// Menyimpan semua transformasi yang diterapkan
let daftarTransformasi = [];

// Matriks hasil gabungan
let matriksTransformasi = [
    [1, 0],
    [0, 1]
];


// Format angka bersama agar nilai kecil tidak tampil keliru sebagai 0.
function formatNilaiNumerik(nilai, digit = 6) {
    if (!Number.isFinite(nilai)) return String(nilai);
    if (nilai === 0 || Object.is(nilai, -0)) return "0";
    const absolut = Math.abs(nilai);
    if (absolut < 1e-5 || absolut >= 1e7) {
        return nilai.toExponential(4);
    }
    return String(Number(nilai.toFixed(digit)));
}


// ====================================
// 3. PENGATURAN BIDANG KOORDINAT
// ====================================

let skala = 55;
const skalaAwal = 55;


// Mengatur ukuran satu canvas
function aturUkuranSatuCanvas(canvasTarget, context) {

    const ukuran = canvasTarget.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvasTarget.width = Math.round(ukuran.width * dpr);
    canvasTarget.height = Math.round(ukuran.height * dpr);

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
}


// Mengatur kedua canvas sekaligus
function aturUkuranCanvas() {

    aturUkuranSatuCanvas(canvasAsli, ctxAsli);
    aturUkuranSatuCanvas(canvasHasil, ctxHasil);

    gambarKoordinat();
}


// Mengubah koordinat matematika ke posisi Canvas
function keCanvas(x, y) {

    const pusatX = 300;
    const pusatY = 450;

    return {
        x: pusatX + x * skala,
        y: pusatY - y * skala
    };
}


// ====================================
// 4. MENGGAMBAR GRID
// ====================================

function gambarGrid(context, canvasTarget) {

    const lebar = canvasTarget.clientWidth;
    const tinggi = canvasTarget.clientHeight;

    const pusatX = 300;
    const pusatY = 450;

    context.strokeStyle = "#E5EAF1";
    context.lineWidth = 1;

    // Garis vertikal
    const minX = Math.ceil(-pusatX / skala);
    const maxX = Math.floor((lebar - pusatX) / skala);

    for (let i = minX; i <= maxX; i++) {

        const x = pusatX + i * skala;

        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, tinggi);
        context.stroke();
    }

    // Garis horizontal
    const minY = Math.ceil((pusatY - tinggi) / skala);
    const maxY = Math.floor(pusatY / skala);

    for (let i = minY; i <= maxY; i++) {

        const y = pusatY - i * skala;

        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(lebar, y);
        context.stroke();
    }
}


// ====================================
// 5. MENGGAMBAR SUMBU X DAN Y
// ====================================

function gambarSumbu(context, canvasTarget) {

    const lebar = canvasTarget.clientWidth;
    const tinggi = canvasTarget.clientHeight;

    const pusatX = 300;
    const pusatY = 450;

    context.strokeStyle = "#526174";
    context.lineWidth = 2;

    // Sumbu X
    context.beginPath();
    context.moveTo(0, pusatY);
    context.lineTo(lebar, pusatY);
    context.stroke();

    // Sumbu Y
    context.beginPath();
    context.moveTo(pusatX, 0);
    context.lineTo(pusatX, tinggi);
    context.stroke();

    // Angka koordinat dinamis sesuai ukuran canvas & skala
    context.fillStyle = "#68778A";
    context.font = "12px Arial";

    const minX = Math.ceil(-pusatX / skala);
    const maxX = Math.floor((lebar - pusatX) / skala);
    const minY = Math.ceil((pusatY - tinggi) / skala);
    const maxY = Math.floor(pusatY / skala);

    const stepLabel = skala < 30 ? 2 : 1;

    for (let i = minX; i <= maxX; i++) {
        if (i !== 0 && i % stepLabel === 0) {
            context.textAlign = "center";
            context.fillText(i, pusatX + i * skala, pusatY + 18);
        }
    }

    for (let i = minY; i <= maxY; i++) {
        if (i !== 0 && i % stepLabel === 0) {
            context.textAlign = "right";
            context.fillText(i, pusatX - 12, pusatY - i * skala + 4);
        }
    }

    // Label sumbu
    context.fillStyle = "#263449";
    context.font = "bold 14px Arial";

    context.textAlign = "center";
    context.fillText("X", lebar - 15, pusatY - 12);
    context.fillText("Y", pusatX + 15, 15);
    context.fillText("0", pusatX - 12, pusatY + 18);
}


// ====================================
// 6. MENGHITUNG HASIL TRANSFORMASI
// ====================================

function hitungHasilTransformasi() {

    const hasilTransformasi = [[], []];

    for (let i = 0; i < matriksF[0].length; i++) {

        const x = matriksF[0][i];
        const y = matriksF[1][i];

        const xBaru =
            matriksTransformasi[0][0] * x +
            matriksTransformasi[0][1] * y;

        const yBaru =
            matriksTransformasi[1][0] * x +
            matriksTransformasi[1][1] * y;

        hasilTransformasi[0].push(xBaru);
        hasilTransformasi[1].push(yBaru);
    }

    return hasilTransformasi;
}


// ====================================
// 7. MENGGAMBAR BANGUN
// ====================================

function gambarBangun(context, data, warna, warnaIsi) {

    context.beginPath();

    for (let i = 0; i < data[0].length; i++) {

        const titik = keCanvas(data[0][i], data[1][i]);

        if (i === 0) {
            context.moveTo(titik.x, titik.y);
        } else {
            context.lineTo(titik.x, titik.y);
        }
    }

    context.closePath();

    context.fillStyle = warnaIsi;
    context.fill();

    context.strokeStyle = warna;
    context.lineWidth = 3;
    context.setLineDash([]);

    context.stroke();

    // Menggambar titik sudut
    for (let i = 0; i < data[0].length; i++) {

        const titik = keCanvas(data[0][i], data[1][i]);

        context.beginPath();
        context.arc(titik.x, titik.y, 4, 0, Math.PI * 2);

        context.fillStyle = warna;
        context.fill();
    }
}


// ====================================
// 8. MENJALANKAN SEMUA GAMBAR
// ====================================

function gambarKoordinat() {

    const lebarAsli = canvasAsli.clientWidth;
    const tinggiAsli = canvasAsli.clientHeight;

    const lebarHasil = canvasHasil.clientWidth;
    const tinggiHasil = canvasHasil.clientHeight;

    // Bersihkan kedua canvas
    ctxAsli.clearRect(0, 0, lebarAsli, tinggiAsli);
    ctxHasil.clearRect(0, 0, lebarHasil, tinggiHasil);

    // Gambar grid dan sumbu di kedua canvas
    gambarGrid(ctxAsli, canvasAsli);
    gambarSumbu(ctxAsli, canvasAsli);

    gambarGrid(ctxHasil, canvasHasil);
    gambarSumbu(ctxHasil, canvasHasil);

    // Canvas kiri: hanya huruf F asli
    gambarBangun(
        ctxAsli,
        matriksF,
        "#64748B",
        "rgba(100, 116, 139, 0.15)"
    );

    // Hitung hasil transformasi
    const hasilTransformasi = hitungHasilTransformasi();

    // Canvas kanan: hanya hasil transformasi
    gambarBangun(
        ctxHasil,
        hasilTransformasi,
        "#3979D6",
        "rgba(57, 121, 214, 0.25)"
    );
}


// ====================================
// 9. RESPONSIVE CANVAS
// ====================================

window.addEventListener("resize", aturUkuranCanvas);

aturUkuranCanvas();


// ====================================
// PILIHAN BANGUN DAN TITIK CUSTOM
// ====================================

const shapePreset = document.getElementById("shapePreset");
const customPointPanel = document.getElementById("customPointPanel");
const customPointCount = document.getElementById("customPointCount");
const customPointsInputs = document.getElementById("customPointsInputs");
const shapeInfo = document.getElementById("shapeInfo");
const shapeCoordinateMatrix = document.getElementById("shapeCoordinateMatrix");

const daftarBangunBawaan = {
    "huruf-f": {
        nama: "Huruf F",
        koordinat: [
            [0, 1, 1, 3, 3, 1, 1, 4, 4, 0],
            [0, 0, 2, 2, 3, 3, 4, 4, 5, 5]
        ]
    },
    "triangle": {
        nama: "Segitiga",
        koordinat: [
            [0, 4, 2],
            [0, 0, 3]
        ]
    },
    "square": {
        nama: "Persegi",
        koordinat: [
            [0, 4, 4, 0],
            [0, 0, 4, 4]
        ]
    }
};

function salinMatriksKoordinat(matriks) {
    return matriks.map(baris => [...baris]);
}

function tampilkanInformasiBangun() {
    shapeInfo.textContent = `Bangun aktif: ${namaBangunAktif} | Matriks koordinat berukuran 2 × ${matriksF[0].length}.`;
    shapeCoordinateMatrix.textContent = `X = [${matriksF[0].map(formatAngkaUmum).join(", ")}] | Y = [${matriksF[1].map(formatAngkaUmum).join(", ")}]`;
    const leftDescription = document.getElementById("canvasOriginalDescription");
    const rightDescription = document.getElementById("canvasResultDescription");
    if (leftDescription) leftDescription.textContent = `${namaBangunAktif} sebelum transformasi.`;
    if (rightDescription) rightDescription.textContent = `${namaBangunAktif} setelah transformasi matriks.`;
}

function formatAngkaUmum(nilai) {
    return formatNilaiNumerik(Number(nilai), 4);
}

function pilihBangunBawaan(kunci) {
    const bangun = daftarBangunBawaan[kunci];
    if (!bangun) return;
    matriksF = salinMatriksKoordinat(bangun.koordinat);
    namaBangunAktif = bangun.nama;
    tampilkanInformasiBangun();
    gambarKoordinat();
}

function buatInputTitikCustom() {
    const jumlah = Number(customPointCount.value);
    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 12) {
        alert("Jumlah titik harus antara 1 sampai 12.");
        return;
    }

    customPointsInputs.innerHTML = "";
    customPointsInputs.style.gridTemplateColumns = "repeat(3, minmax(75px, 1fr))";

    ["Titik", "X", "Y"].forEach(teks => {
        const head = document.createElement("strong");
        head.textContent = teks;
        customPointsInputs.appendChild(head);
    });

    const nilaiAwal = [
        [0, 0], [4, 0], [3, 3], [1, 4]
    ];

    for (let i = 0; i < jumlah; i++) {
        const label = document.createElement("span");
        label.textContent = `P${i + 1}`;
        customPointsInputs.appendChild(label);

        for (let j = 0; j < 2; j++) {
            const input = document.createElement("input");
            input.type = "number";
            input.step = "any";
            input.id = `customPoint_${i}_${j}`;
            input.value = nilaiAwal[i] ? nilaiAwal[i][j] : 0;
            input.setAttribute("aria-label", `Titik P${i + 1} komponen ${j === 0 ? "X" : "Y"}`);
            customPointsInputs.appendChild(input);
        }
    }
}

function terapkanTitikCustom() {
    try {
        const jumlah = Number(customPointCount.value);
        if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 12) {
            throw new Error("Jumlah titik harus bilangan bulat antara 1 sampai 12.");
        }
        const xs = [];
        const ys = [];

        for (let i = 0; i < jumlah; i++) {
            const inputX = document.getElementById(`customPoint_${i}_0`);
            const inputY = document.getElementById(`customPoint_${i}_1`);
            if (!inputX || !inputY || inputX.value.trim() === "" || inputY.value.trim() === "") {
                throw new Error(`Koordinat titik P${i + 1} belum lengkap.`);
            }
            const x = Number(inputX.value);
            const y = Number(inputY.value);
            if (!Number.isFinite(x) || !Number.isFinite(y)) {
                throw new Error(`Koordinat titik P${i + 1} tidak valid.`);
            }
            xs.push(x);
            ys.push(y);
        }

        matriksF = [xs, ys];
        namaBangunAktif = `Titik Custom (${jumlah} titik)`;
        tampilkanInformasiBangun();
        gambarKoordinat();
    } catch (error) {
        alert(error.message);
    }
}

shapePreset.addEventListener("change", function () {
    const preset = this.value;
    customPointPanel.hidden = preset !== "custom";
    if (preset === "custom") {
        buatInputTitikCustom();
    } else {
        pilihBangunBawaan(preset);
    }
});

document.getElementById("generateCustomPoints").addEventListener("click", buatInputTitikCustom);
document.getElementById("applyCustomPoints").addEventListener("click", terapkanTitikCustom);

// Inisialisasi informasi bangun awal
tampilkanInformasiBangun();


// ====================================
// 9. FITUR ZOOM
// ====================================

// Zoom In
document.getElementById("zoomIn").addEventListener("click", function () {

    skala += 10;

    if (skala > 105) {
        skala = 105;
    }

    perbaruiZoom();
});

// Zoom Out
document.getElementById("zoomOut").addEventListener("click", function () {

    skala -= 10;

    if (skala < 25) {
        skala = 25;
    }

    perbaruiZoom();
});

// Reset Zoom
document.getElementById("resetZoom").addEventListener("click", function () {

    skala = skalaAwal;

    perbaruiZoom();
});

// Memperbarui tampilan setelah zoom
function perbaruiZoom() {

    const persentase = Math.round(
        (skala / skalaAwal) * 100
    );

    document.getElementById("zoomLevel").textContent =
        persentase + "%";

    gambarKoordinat();
}

// ====================================
// PERKALIAN MATRIKS 2 x 2
// ====================================

function kaliMatriks(A, B) {
    return [
        [
            A[0][0] * B[0][0] + A[0][1] * B[1][0],
            A[0][0] * B[0][1] + A[0][1] * B[1][1]
        ],
        [
            A[1][0] * B[0][0] + A[1][1] * B[1][0],
            A[1][0] * B[0][1] + A[1][1] * B[1][1]
        ]
    ];
}

// ====================================
// MENGHITUNG MATRIKS GABUNGAN
// ====================================

function perbaruiMatriksGabungan() {

    // Mulai dari matriks identitas
    matriksTransformasi = [
        [1, 0],
        [0, 1]
    ];

    // Kalikan transformasi sesuai urutan penerapan
    for (const transformasi of daftarTransformasi) {

        matriksTransformasi = kaliMatriks(
            transformasi.matriks,
            matriksTransformasi
        );
    }

    // Perbarui tampilan informasi dan analisis geometris
    tampilkanMatriksGabungan();
    tampilkanAnalisisTransformasi();

    // Gambar ulang bangun
    gambarKoordinat();
}

// ====================================
// 10. KONTROL TRANSFORMASI SCALING
// ====================================

// ====================================
// KONTROL SCALING
// ====================================

document.getElementById("applyScaling")
    .addEventListener("click", function () {

        const sx = Number(
            document.getElementById("scaleX").value
        );

        const sy = Number(
            document.getElementById("scaleY").value
        );

        if (
            !Number.isFinite(sx) ||
            !Number.isFinite(sy) ||
            sx === 0 ||
            sy === 0 ||
            Math.abs(sx) > 5 ||
            Math.abs(sy) > 5
        ) {
            alert("Masukkan angka selain 0 dengan nilai antara -5 dan 5.");
            return;
        }

        // Simpan matriks scaling
        daftarTransformasi.push({
            jenis: "scaling",
            matriks: [
                [sx, 0],
                [0, sy]
            ]
        });

        perbaruiMatriksGabungan();
    });


// Menghapus seluruh transformasi scaling
document.getElementById("resetScaling")
    .addEventListener("click", function () {

        daftarTransformasi = daftarTransformasi.filter(
            item => item.jenis !== "scaling"
        );

        document.getElementById("scaleX").value = 1;
        document.getElementById("scaleY").value = 1;

        perbaruiMatriksGabungan();
    });
/* =================================
   11. KONTROL TRANSFORMASI ROTASI
================================= */

document.getElementById("applyRotation")
    .addEventListener("click", function () {

        const derajat = Number(
            document.getElementById("rotationAngle").value
        );

        if (
            !Number.isFinite(derajat) ||
            Math.abs(derajat) > 3600
        ) {
            alert("Masukkan sudut antara -3600 dan 3600 derajat.");
            return;
        }

        const radian = derajat * Math.PI / 180;

        const cos = Math.cos(radian);
        const sin = Math.sin(radian);

        // Simpan matriks rotasi
        daftarTransformasi.push({
            jenis: "rotasi",
            matriks: [
                [cos, -sin],
                [sin, cos]
            ]
        });

        perbaruiMatriksGabungan();
    });


// Menghapus seluruh transformasi rotasi
document.getElementById("resetRotation")
    .addEventListener("click", function () {

        daftarTransformasi = daftarTransformasi.filter(
            item => item.jenis !== "rotasi"
        );

        document.getElementById("rotationAngle").value = 0;

        perbaruiMatriksGabungan();
    });


    /* ============================= */
/* TRANSFORMASI REFLEKSI */
/* ============================= */

// Refleksi terhadap sumbu X
document.getElementById("reflectX").addEventListener("click", function () {

    const matriksRefleksiX = [
        [1, 0],
        [0, -1]
    ];

    daftarTransformasi.push({
        jenis: "refleksi",
        matriks: matriksRefleksiX
    });

    perbaruiMatriksGabungan();

    document.getElementById("reflectionInfo").innerText =
        "Refleksi terhadap sumbu X berhasil diterapkan.";
});


// Refleksi terhadap sumbu Y
document.getElementById("reflectY").addEventListener("click", function () {

    const matriksRefleksiY = [
        [-1, 0],
        [0, 1]
    ];

    daftarTransformasi.push({
        jenis: "refleksi",
        matriks: matriksRefleksiY
    });

    perbaruiMatriksGabungan();

    document.getElementById("reflectionInfo").innerText =
        "Refleksi terhadap sumbu Y berhasil diterapkan.";
});


// Reset seluruh refleksi
document.getElementById("resetReflection").addEventListener("click", function () {

    daftarTransformasi = daftarTransformasi.filter(function (transformasi) {
        return transformasi.jenis !== "refleksi";
    });

    perbaruiMatriksGabungan();

    document.getElementById("reflectionInfo").innerText =
        "Seluruh transformasi refleksi telah di-reset.";
});

// ====================================
// MENAMPILKAN MATRIKS GABUNGAN
// ====================================

function tampilkanMatriksGabungan() {

    const A = matriksTransformasi;

    const a = A[0][0].toFixed(3);
    const b = A[0][1].toFixed(3);
    const c = A[1][0].toFixed(3);
    const d = A[1][1].toFixed(3);

    document.getElementById("matrixInfo").textContent =
        `Matriks Gabungan: [ ${a}, ${b} ; ${c}, ${d} ]`;

    document.getElementById("rotationInfo").textContent =
        `Jumlah transformasi aktif: ${daftarTransformasi.length}`;
    const activeCountEl = document.getElementById("activeTransformCount");
    if (activeCountEl) {
        activeCountEl.textContent = `Jumlah transformasi aktif: ${daftarTransformasi.length}`;
    }
}


// ====================================
// ANALISIS DETERMINAN TRANSFORMASI AKTIF
// ====================================

function rankMatriksTransformasi2x2(A) {
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const maksimum = Math.max(...A.flat().map(Math.abs));
    if (maksimum === 0) return 0;
    const eps = 1e-10 * maksimum * maksimum;
    if (Math.abs(det) > eps) return 2;
    return 1;
}

function tampilkanAnalisisTransformasi() {
    const target = document.getElementById("transformationAnalysis");
    if (!target) return;

    const det = matriksTransformasi[0][0] * matriksTransformasi[1][1]
        - matriksTransformasi[0][1] * matriksTransformasi[1][0];
    const rank = rankMatriksTransformasi2x2(matriksTransformasi);
    const luas = Math.abs(det);

    let orientasi;
    let dampak;
    const skalaRelatif = Math.max(...matriksTransformasi.flat().map(Math.abs));
    const toleransiDet = skalaRelatif === 0 ? 0 : 1e-10 * skalaRelatif * skalaRelatif;
    if (Math.abs(det) <= toleransiDet) {
        orientasi = "Tidak terdefinisi setelah kolaps (det(A) = 0)";
        dampak = "Bangun kehilangan dimensi: hasil transformasi berada pada garis atau titik.";
    } else if (det < 0) {
        orientasi = "Terbalik / tercermin (det(A) < 0)";
        dampak = "Orientasi bangun berubah arah.";
    } else {
        orientasi = "Dipertahankan (det(A) > 0)";
        dampak = "Orientasi bangun tetap.";
    }

    const dimensi = rank === 2 ? "2 dimensi (bidang)" : rank === 1 ? "1 dimensi (garis)" : "0 dimensi (titik)";
    target.innerHTML = `
        <div class="analysis-item"><span>Matriks gabungan</span><strong>[${matriksTransformasi[0].map(v => Number(v.toFixed(3))).join(", ")}]<br>[${matriksTransformasi[1].map(v => Number(v.toFixed(3))).join(", ")}]</strong></div>
        <div class="analysis-item"><span>Determinan det(A)</span><strong>${formatAngkaUmum(det)}</strong></div>
        <div class="analysis-item"><span>Faktor skala luas |det(A)|</span><strong>${formatAngkaUmum(luas)}×</strong></div>
        <div class="analysis-item"><span>Orientasi</span><strong>${orientasi}</strong></div>
        <div class="analysis-item"><span>Rank / dimensi hasil</span><strong>${rank} / ${dimensi}</strong></div>
        <p class="analysis-note">${dampak} Faktor luas berlaku untuk bangun 2D yang luasnya tidak nol.</p>
    `;
}


document.getElementById("resetAllTransforms").addEventListener("click", function () {
    daftarTransformasi = [];
    document.getElementById("scaleX").value = 1;
    document.getElementById("scaleY").value = 1;
    document.getElementById("rotationAngle").value = 0;
    document.getElementById("shearFactor").value = 1;
    document.getElementById("customA11").value = 1;
    document.getElementById("customA12").value = 0;
    document.getElementById("customA21").value = 0;
    document.getElementById("customA22").value = 1;
    ["reflectionInfo", "shearInfo", "customMatrixInfo"].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = "Belum ada transformasi diterapkan.";
    });
    perbaruiMatriksGabungan();
});


/* ============================= */
/* TRANSFORMASI SHEARING */
/* ============================= */

// Horizontal Shear
document.getElementById("applyShearX").addEventListener("click", function () {

    const k = parseFloat(document.getElementById("shearFactor").value);

    if (!Number.isFinite(k)) {
        alert("Masukkan faktor shear yang valid!");
        return;
    }

    const matriksShearX = [
        [1, k],
        [0, 1]
    ];

    daftarTransformasi.push({
        jenis: "shear",
        matriks: matriksShearX
    });

    perbaruiMatriksGabungan();

    document.getElementById("shearInfo").innerText =
        "Horizontal Shear berhasil diterapkan dengan k = " + k;
});


// Vertical Shear
document.getElementById("applyShearY").addEventListener("click", function () {

    const k = parseFloat(document.getElementById("shearFactor").value);

    if (!Number.isFinite(k)) {
        alert("Masukkan faktor shear yang valid!");
        return;
    }

    const matriksShearY = [
        [1, 0],
        [k, 1]
    ];

    daftarTransformasi.push({
        jenis: "shear",
        matriks: matriksShearY
    });

    perbaruiMatriksGabungan();

    document.getElementById("shearInfo").innerText =
        "Vertical Shear berhasil diterapkan dengan k = " + k;
});


// Reset seluruh Shearing
document.getElementById("resetShear").addEventListener("click", function () {

    daftarTransformasi = daftarTransformasi.filter(function (transformasi) {
        return transformasi.jenis !== "shear";
    });

    perbaruiMatriksGabungan();

    document.getElementById("shearInfo").innerText =
        "Seluruh transformasi Shearing telah di-reset.";
});


/* ============================= */
/* MATRIKS TRANSFORMASI CUSTOM */
/* ============================= */

document.getElementById("applyCustomMatrix").addEventListener("click", function () {

    const a11 = parseFloat(document.getElementById("customA11").value);
    const a12 = parseFloat(document.getElementById("customA12").value);
    const a21 = parseFloat(document.getElementById("customA21").value);
    const a22 = parseFloat(document.getElementById("customA22").value);

    if (![a11, a12, a21, a22].every(Number.isFinite)) {
        alert("Semua elemen matriks harus diisi dengan angka yang valid!");
        return;
    }

    const matriksCustom = [
        [a11, a12],
        [a21, a22]
    ];

    daftarTransformasi.push({
        jenis: "custom",
        matriks: matriksCustom
    });

    perbaruiMatriksGabungan();

    document.getElementById("customMatrixInfo").innerText =
        "Matriks custom berhasil diterapkan.";
});


// Reset matriks custom
document.getElementById("resetCustomMatrix").addEventListener("click", function () {

    daftarTransformasi = daftarTransformasi.filter(function (transformasi) {
        return transformasi.jenis !== "custom";
    });

    perbaruiMatriksGabungan();

    document.getElementById("customMatrixInfo").innerText =
        "Seluruh transformasi custom telah di-reset.";
});


// ====================================
// NAVIGASI SIDEBAR
// ====================================

const menuNavigasi = document.querySelectorAll("#mainNavigation a");
const bagianNavigasi = Array.from(menuNavigasi)
    .map(menu => document.querySelector(menu.getAttribute("href")))
    .filter(Boolean);

function setMenuAktif(id) {
    menuNavigasi.forEach(menu => {
        menu.classList.toggle("active", menu.getAttribute("href") === `#${id}`);
    });
}

menuNavigasi.forEach(menu => {
    menu.addEventListener("click", function () {
        setMenuAktif(this.getAttribute("href").slice(1));
    });
});

document.querySelectorAll(".dashboard-card[href^='#']").forEach(kartu => {
    kartu.addEventListener("click", function () {
        setMenuAktif(this.getAttribute("href").slice(1));
    });
});

if ("IntersectionObserver" in window) {
    const observerNavigasi = new IntersectionObserver(entries => {
        const terlihat = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (terlihat[0]) setMenuAktif(terlihat[0].target.id);
    }, { rootMargin: "-15% 0px -70% 0px", threshold: [0, 0.1, 0.25, 0.5] });
    bagianNavigasi.forEach(bagian => observerNavigasi.observe(bagian));
}

window.addEventListener("hashchange", function () {
    const id = window.location.hash.slice(1);
    if (id) setMenuAktif(id);
});



// ====================================
// OPERASI MATRIKS
// ====================================

// Mengambil elemen HTML
const pilihanOperasiMatriks =
    document.getElementById("matrixOperation");

const barisA = document.getElementById("matrixARows");
const kolomA = document.getElementById("matrixACols");

const barisB = document.getElementById("matrixBRows");
const kolomB = document.getElementById("matrixBCols");

const inputMatriksA =
    document.getElementById("matrixAInputs");

const inputMatriksB =
    document.getElementById("matrixBInputs");

const konfigurasiMatriksB =
    document.getElementById("matrixBConfig");

const bagianMatriksB =
    document.getElementById("matrixBSection");

const konfigurasiSkalar =
    document.getElementById("scalarConfig");

const hasilMatriks =
    document.getElementById("matrixResult");


// ====================================
// 1. MEMBUAT INPUT MATRIKS OTOMATIS
// ====================================

function buatInputMatriks(container, jumlahBaris, jumlahKolom, nama) {

    container.innerHTML = "";

    // Mengatur jumlah kolom pada tampilan CSS
    container.style.gridTemplateColumns =
        `repeat(${jumlahKolom}, minmax(65px, 85px))`;

    for (let i = 0; i < jumlahBaris; i++) {

        for (let j = 0; j < jumlahKolom; j++) {

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.value = "0";

            input.id = `${nama}_${i}_${j}`;
            input.setAttribute(
                "aria-label",
                `${nama} baris ${i + 1} kolom ${j + 1}`
            );

            container.appendChild(input);
        }
    }
}


// ====================================
// 2. MENGATUR TAMPILAN SESUAI OPERASI
// ====================================

function aturTampilanOperasiMatriks() {

    const operasi = pilihanOperasiMatriks.value;

    const membutuhkanB =
        operasi === "addition" ||
        operasi === "multiplication";

    const membutuhkanSkalar =
        operasi === "scalar";

    konfigurasiMatriksB.style.display =
        membutuhkanB ? "flex" : "none";

    bagianMatriksB.style.display =
        membutuhkanB ? "block" : "none";

    konfigurasiSkalar.style.display =
        membutuhkanSkalar ? "flex" : "none";

    hasilMatriks.innerHTML =
        "Silakan masukkan elemen matriks, kemudian tekan tombol Hitung.";
}


// ====================================
// 3. MEMBUAT MATRIKS A DAN B
// ====================================

function buatSemuaInputMatriks() {

    const jumlahBarisA = Number(barisA.value);
    const jumlahKolomA = Number(kolomA.value);

    const jumlahBarisB = Number(barisB.value);
    const jumlahKolomB = Number(kolomB.value);

    const operasi = pilihanOperasiMatriks.value;

    const membutuhkanB =
        operasi === "addition" ||
        operasi === "multiplication";

    // Validasi ukuran matriks A
    if (
        !Number.isInteger(jumlahBarisA) ||
        !Number.isInteger(jumlahKolomA) ||
        jumlahBarisA < 1 ||
        jumlahBarisA > 5 ||
        jumlahKolomA < 1 ||
        jumlahKolomA > 5
    ) {
        alert("Ukuran Matriks A harus antara 1 sampai 5.");
        return;
    }

    // Validasi ukuran matriks B jika diperlukan
    if (
        membutuhkanB &&
        (
            !Number.isInteger(jumlahBarisB) ||
            !Number.isInteger(jumlahKolomB) ||
            jumlahBarisB < 1 ||
            jumlahBarisB > 5 ||
            jumlahKolomB < 1 ||
            jumlahKolomB > 5
        )
    ) {
        alert("Ukuran Matriks B harus antara 1 sampai 5.");
        return;
    }

    // Membuat input Matriks A
    buatInputMatriks(
        inputMatriksA,
        jumlahBarisA,
        jumlahKolomA,
        "matrixA"
    );

    // Membuat input Matriks B jika diperlukan
    if (membutuhkanB) {

        buatInputMatriks(
            inputMatriksB,
            jumlahBarisB,
            jumlahKolomB,
            "matrixB"
        );
    }

    hasilMatriks.innerHTML =
        "Matriks berhasil dibuat. Silakan masukkan angka.";
}


// ====================================
// 4. MEMBACA NILAI MATRIKS
// ====================================

function bacaNilaiMatriks(nama, jumlahBaris, jumlahKolom) {

    const matriks = [];

    for (let i = 0; i < jumlahBaris; i++) {

        const baris = [];

        for (let j = 0; j < jumlahKolom; j++) {

            const input = document.getElementById(
                `${nama}_${i}_${j}`
            );

            if (!input || input.value.trim() === "") {
                throw new Error(
                    `Elemen ${nama} baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Masukkan angka yang valid.");
            }

            baris.push(nilai);
        }

        matriks.push(baris);
    }

    return matriks;
}


// ====================================
// 5. PENJUMLAHAN MATRIKS A + B
// ====================================

function hitungPenjumlahan(A, B) {

    if (
        A.length !== B.length ||
        A[0].length !== B[0].length
    ) {
        throw new Error(
            "Penjumlahan tidak bisa dilakukan karena ukuran A dan B berbeda."
        );
    }

    const hasil = [];

    for (let i = 0; i < A.length; i++) {

        const baris = [];

        for (let j = 0; j < A[0].length; j++) {

            baris.push(A[i][j] + B[i][j]);
        }

        hasil.push(baris);
    }

    return hasil;
}


// ====================================
// 6. PERKALIAN SKALAR kA
// ====================================

function hitungPerkalianSkalar(A, skalar) {

    const hasil = [];

    for (let i = 0; i < A.length; i++) {

        const baris = [];

        for (let j = 0; j < A[0].length; j++) {

            baris.push(A[i][j] * skalar);
        }

        hasil.push(baris);
    }

    return hasil;
}


// ====================================
// 7. TRANSPOSE MATRIKS
// ====================================

function hitungTranspose(A) {

    const hasil = [];

    for (let j = 0; j < A[0].length; j++) {

        const baris = [];

        for (let i = 0; i < A.length; i++) {

            baris.push(A[i][j]);
        }

        hasil.push(baris);
    }

    return hasil;
}


// ====================================
// 8. PERKALIAN MATRIKS A x B
// ====================================

function hitungPerkalianMatriks(A, B) {

    const jumlahBarisA = A.length;
    const jumlahKolomA = A[0].length;

    const jumlahBarisB = B.length;
    const jumlahKolomB = B[0].length;

    // Validasi kolom A harus sama dengan baris B
    if (jumlahKolomA !== jumlahBarisB) {

        throw new Error(
            "Perkalian tidak bisa dilakukan. Jumlah kolom A harus sama dengan jumlah baris B."
        );
    }

    const hasil = [];

    for (let i = 0; i < jumlahBarisA; i++) {

        const baris = [];

        for (let j = 0; j < jumlahKolomB; j++) {

            let total = 0;

            for (let k = 0; k < jumlahKolomA; k++) {

                total += A[i][k] * B[k][j];
            }

            baris.push(total);
        }

        hasil.push(baris);
    }

    return hasil;
}


// ====================================
// 9. MENAMPILKAN HASIL MATRIKS
// ====================================

function tampilkanHasilMatriks(matriks, judul) {

    hasilMatriks.innerHTML = "";

    const keterangan = document.createElement("h4");
    keterangan.textContent = judul;

    hasilMatriks.appendChild(keterangan);

    const tampilan = document.createElement("div");

    tampilan.className = "matrix-result-grid";

    tampilan.style.gridTemplateColumns =
        `repeat(${matriks[0].length}, minmax(48px, auto))`;

    for (let i = 0; i < matriks.length; i++) {

        for (let j = 0; j < matriks[0].length; j++) {

            const elemen = document.createElement("span");

            elemen.textContent =
                formatNilaiNumerik(matriks[i][j], 6);

            tampilan.appendChild(elemen);
        }
    }

    hasilMatriks.appendChild(tampilan);

    const ukuran = document.createElement("p");

    ukuran.textContent =
        `Ukuran hasil: ${matriks.length} × ${matriks[0].length}`;

    hasilMatriks.appendChild(ukuran);
}


// ====================================
// 10. MENJALANKAN OPERASI MATRIKS
// ====================================

function jalankanOperasiMatriks() {

    try {

        const operasi = pilihanOperasiMatriks.value;

        const A = bacaNilaiMatriks(
            "matrixA",
            Number(barisA.value),
            Number(kolomA.value)
        );

        let hasil;
        let judul;

        if (operasi === "addition") {

            const B = bacaNilaiMatriks(
                "matrixB",
                Number(barisB.value),
                Number(kolomB.value)
            );

            hasil = hitungPenjumlahan(A, B);
            judul = "Hasil Penjumlahan A + B";

        } else if (operasi === "scalar") {

            const skalarInput =
                document.getElementById("matrixScalar");

            if (skalarInput.value.trim() === "") {
                throw new Error("Masukkan nilai skalar.");
            }

            const skalar = Number(skalarInput.value);

            if (!Number.isFinite(skalar)) {
                throw new Error("Nilai skalar tidak valid.");
            }

            hasil = hitungPerkalianSkalar(A, skalar);
            judul = `Hasil Perkalian ${skalar} × A`;

        } else if (operasi === "transpose") {

            hasil = hitungTranspose(A);
            judul = "Hasil Transpose Matriks A";

        } else if (operasi === "multiplication") {

            const B = bacaNilaiMatriks(
                "matrixB",
                Number(barisB.value),
                Number(kolomB.value)
            );

            hasil = hitungPerkalianMatriks(A, B);
            judul = "Hasil Perkalian Matriks A × B";
        }

        tampilkanHasilMatriks(hasil, judul);

    } catch (error) {

        hasilMatriks.innerHTML = "";

        const pesan = document.createElement("p");

        pesan.className = "matrix-error";
        pesan.textContent = error.message;

        hasilMatriks.appendChild(pesan);
    }
}


// ====================================
// 11. EVENT LISTENER OPERASI MATRIKS
// ====================================

document.getElementById("generateMatrices")
    .addEventListener("click", function () {

        buatSemuaInputMatriks();
    });


document.getElementById("calculateMatrix")
    .addEventListener("click", function () {

        jalankanOperasiMatriks();
    });


pilihanOperasiMatriks.addEventListener("change", function () {

    aturTampilanOperasiMatriks();
    buatSemuaInputMatriks();
});


// ====================================
// 12. INISIALISASI AWAL
// ====================================

aturTampilanOperasiMatriks();
buatSemuaInputMatriks();



// ====================================
// MODUL DETERMINAN
// ====================================

// Mengambil elemen HTML
const pilihanOrdoDet = document.getElementById("detOrder");

const inputDeterminan =
    document.getElementById("detMatrixInputs");

const hasilDeterminan =
    document.getElementById("determinantResult");


// ====================================
// 1. MEMBUAT INPUT MATRIKS
// ====================================

function buatInputDeterminan() {

    const ordo = Number(pilihanOrdoDet.value);

    // Validasi ordo matriks
    if (
        !Number.isInteger(ordo) ||
        ordo < 2 ||
        ordo > 4
    ) {
        alert("Ordo matriks harus 2, 3, atau 4.");
        return;
    }

    inputDeterminan.innerHTML = "";

    // Menentukan jumlah kolom input
    inputDeterminan.style.gridTemplateColumns =
        `repeat(${ordo}, minmax(65px, 85px))`;

    // Membuat input sebanyak ordo × ordo
    for (let i = 0; i < ordo; i++) {

        for (let j = 0; j < ordo; j++) {

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.value = "0";

            input.id = `det_${i}_${j}`;

            input.setAttribute(
                "aria-label",
                `Matriks A baris ${i + 1} kolom ${j + 1}`
            );

            inputDeterminan.appendChild(input);
        }
    }

    hasilDeterminan.textContent =
        "Masukkan elemen matriks, lalu klik Hitung Determinan.";
}


// ====================================
// 2. MEMBACA NILAI MATRIKS
// ====================================

function bacaMatriksDeterminan() {

    const ordo = Number(pilihanOrdoDet.value);

    const matriks = [];

    for (let i = 0; i < ordo; i++) {

        const baris = [];

        for (let j = 0; j < ordo; j++) {

            const input = document.getElementById(
                `det_${i}_${j}`
            );

            if (!input || input.value.trim() === "") {
                throw new Error(
                    `Elemen baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Terdapat angka yang tidak valid.");
            }

            baris.push(nilai);
        }

        matriks.push(baris);
    }

    return matriks;
}


// ====================================
// 3. MEMBUAT MINOR MATRIKS
// ====================================

function buatMinorDeterminan(matriks, barisHapus, kolomHapus) {

    const minor = [];

    for (let i = 0; i < matriks.length; i++) {

        if (i === barisHapus) {
            continue;
        }

        const barisMinor = [];

        for (let j = 0; j < matriks[i].length; j++) {

            if (j === kolomHapus) {
                continue;
            }

            barisMinor.push(matriks[i][j]);
        }

        minor.push(barisMinor);
    }

    return minor;
}


// ====================================
// 4. MENGHITUNG DETERMINAN
// METODE EKSPANSI KOFAKTOR
// ====================================

function hitungDeterminan(matriks) {

    const ordo = matriks.length;

    // Kasus matriks 1 × 1
    if (ordo === 1) {
        return matriks[0][0];
    }

    // Kasus matriks 2 × 2
    if (ordo === 2) {

        return (
            matriks[0][0] * matriks[1][1] -
            matriks[0][1] * matriks[1][0]
        );
    }

    // Kasus matriks 3 × 3 atau lebih
    let determinan = 0;

    for (let j = 0; j < ordo; j++) {

        const minor = buatMinorDeterminan(
            matriks,
            0,
            j
        );

        const tanda = j % 2 === 0 ? 1 : -1;

        determinan +=
            tanda *
            matriks[0][j] *
            hitungDeterminan(minor);
    }

    return determinan;
}


// ====================================
// 5. FORMAT ANGKA
// ====================================

function formatDeterminan(nilai) {
    return formatNilaiNumerik(nilai, 6);
}


// ====================================
// 6. MENAMPILKAN PROSES PERHITUNGAN
// ====================================

function tampilkanProsesDeterminan(matriks, hasil) {

    const ordo = matriks.length;
    let proses = "";

    if (ordo === 2) {

        const a = matriks[0][0];
        const b = matriks[0][1];
        const c = matriks[1][0];
        const d = matriks[1][1];

        const sukuAD = a * d;
        const sukuBC = b * c;

        proses = `
            <p><strong>Rumus determinan 2 × 2:</strong></p>
            <p>det(A) = (a × d) - (b × c)</p>
            <p>det(A) = (${a} × ${d}) - (${b} × ${c})</p>
            <p>det(A) = ${formatDeterminan(sukuAD)} - (${formatDeterminan(sukuBC)})</p>
            <p>det(A) = ${formatDeterminan(hasil)}</p>
        `;

    } else {

        const daftarMinor = [];
        const sukuEkspansi = [];
        const sukuNumerik = [];

        for (let j = 0; j < ordo; j++) {

            const minor = buatMinorDeterminan(matriks, 0, j);
            const nilaiMinor = hitungDeterminan(minor);
            const tanda = j % 2 === 0 ? 1 : -1;
            const suku = tanda * matriks[0][j] * nilaiMinor;

            const operator = j === 0 ? "" : (tanda > 0 ? " + " : " - ");
            sukuEkspansi.push(
                `${operator}(${formatDeterminan(matriks[0][j])} × (${formatDeterminan(nilaiMinor)}))`
            );

            const nilaiSuku = Math.abs(matriks[0][j] * nilaiMinor);
            const operatorNumerik = sukuNumerik.length === 0
                ? (suku < 0 ? "-" : "")
                : (suku < 0 ? " - " : " + ");
            sukuNumerik.push(
                `${operatorNumerik}${formatDeterminan(nilaiSuku)}`
            );

            daftarMinor.push(`
                <p><strong>Minor M₁${j + 1}:</strong> det(M₁${j + 1}) = ${formatDeterminan(nilaiMinor)}</p>
            `);

            if (minor.length === 2) {
                const uraianMinor =
                    `(${formatDeterminan(minor[0][0])} × ${formatDeterminan(minor[1][1])}) - ` +
                    `(${formatDeterminan(minor[0][1])} × ${formatDeterminan(minor[1][0])})`;

                daftarMinor.push(`
                    <p class="det-explanation">Perhitungan minor: ${uraianMinor} = ${formatDeterminan(nilaiMinor)}</p>
                `);
            }
        }

        proses = `
            <p><strong>Metode ekspansi kofaktor baris pertama:</strong></p>
            <p>det(A) = ${sukuEkspansi.join("")}</p>
            <p><strong>Nilai setiap suku:</strong></p>
            <p>det(A) = ${sukuNumerik.join("")}</p>
            <p>det(A) = ${formatDeterminan(hasil)}</p>
            <p><strong>Determinan minor:</strong></p>
            ${daftarMinor.join("")}
        `;
    }

    hasilDeterminan.innerHTML = `
        ${proses}
        <hr>
        <p><strong>Hasil akhir:</strong></p>
        <p class="det-value">det(A) = ${formatDeterminan(hasil)}</p>
    `;
}

// ====================================
// 7. MENAMPILKAN STATUS MATRIKS
// ====================================

function tampilkanStatusDeterminan(hasil, matriks) {

    const status = document.createElement("p");

    status.className = "det-status";

    const skala = Math.max(...matriks.flat().map(nilai => Math.abs(nilai)));
    const toleransi = skala === 0 ? 0 : 1e-10 * Math.pow(skala, matriks.length);

    if (Math.abs(hasil) <= toleransi) {

        status.textContent =
            "Matriks Singular (determinan = 0).";

        status.style.color = "#DC2626";

        const penjelasan = document.createElement("p");

        penjelasan.className = "det-explanation";

        penjelasan.textContent =
            "Matriks tidak memiliki invers. Baris atau kolom matriks saling bergantung secara linier.";

        hasilDeterminan.appendChild(status);
        hasilDeterminan.appendChild(penjelasan);

    } else {

        status.textContent =
            "Matriks Nonsingular (determinan ≠ 0).";

        status.style.color = "#16A34A";

        const penjelasan = document.createElement("p");

        penjelasan.className = "det-explanation";

        penjelasan.textContent =
            "Matriks memiliki invers dan semua baris serta kolomnya bebas linier.";

        hasilDeterminan.appendChild(status);
        hasilDeterminan.appendChild(penjelasan);
    }
}


// ====================================
// 8. MENJALANKAN PERHITUNGAN
// ====================================

function jalankanDeterminan() {

    try {
        hasilDeterminan.style.color = "";

        const matriks = bacaMatriksDeterminan();

        const hasil = hitungDeterminan(matriks);

        tampilkanProsesDeterminan(matriks, hasil);

        tampilkanStatusDeterminan(hasil, matriks);

    } catch (error) {

        hasilDeterminan.textContent = error.message;

        hasilDeterminan.style.color = "#DC2626";
    }
}


// ====================================
// 9. EVENT LISTENER
// ====================================

// Tombol Buat Matriks
document.getElementById("generateDetMatrix")
    .addEventListener("click", function () {

        buatInputDeterminan();
    });


// Pilihan ordo matriks
pilihanOrdoDet.addEventListener("change", function () {

    buatInputDeterminan();
});


// Tombol Hitung Determinan
document.getElementById("calculateDeterminant")
    .addEventListener("click", function () {

        jalankanDeterminan();
    });


// ====================================
// 10. INISIALISASI
// ====================================

buatInputDeterminan();

// Isi kalkulator determinan dengan matriks gabungan Simulator 2D.
document.getElementById("loadSimulatorMatrixDet").addEventListener("click", function () {
    pilihanOrdoDet.value = "2";
    buatInputDeterminan();
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            document.getElementById(`det_${i}_${j}`).value = matriksTransformasi[i][j];
        }
    }
    document.getElementById("detSimulatorMatrixInfo").textContent =
        "Matriks yang dimuat berasal dari transformasi gabungan Simulator 2D saat tombol ditekan.";
    jalankanDeterminan();
});


// ====================================
// MODUL OPERASI BARIS ELEMENTER (OBE)


// Mengambil elemen HTML
const obeRowsInput = document.getElementById("obeRows");
const obeColsInput = document.getElementById("obeCols");

const obeMatrixInputs =
    document.getElementById("obeMatrixInputs");

const obeFinalResult =
    document.getElementById("obeFinalResult");

const obeSteps =
    document.getElementById("obeSteps");

const OBE_EPSILON = 1e-10;


// ====================================
// 1. MEMBUAT INPUT MATRIKS OBE
// ====================================

function buatInputOBE() {

    const jumlahBaris = Number(obeRowsInput.value);
    const jumlahKolom = Number(obeColsInput.value);

    // Validasi ukuran matriks
    if (
        !Number.isInteger(jumlahBaris) ||
        !Number.isInteger(jumlahKolom) ||
        jumlahBaris < 1 ||
        jumlahBaris > 5 ||
        jumlahKolom < 1 ||
        jumlahKolom > 5
    ) {
        alert("Ukuran matriks harus antara 1 sampai 5.");
        return;
    }

    obeMatrixInputs.innerHTML = "";

    obeMatrixInputs.style.gridTemplateColumns =
        `repeat(${jumlahKolom}, minmax(65px, 85px))`;

    for (let i = 0; i < jumlahBaris; i++) {

        for (let j = 0; j < jumlahKolom; j++) {

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.value = "0";

            input.id = `obe_${i}_${j}`;

            input.setAttribute(
                "aria-label",
                `Matriks OBE baris ${i + 1} kolom ${j + 1}`
            );

            obeMatrixInputs.appendChild(input);
        }
    }

    obeFinalResult.textContent =
        "Masukkan nilai matriks, lalu tekan Proses Operasi Baris Elementer.";

    obeSteps.textContent =
        "Langkah-langkah OBE akan ditampilkan di sini.";
}


// ====================================
// 2. MEMBACA MATRIKS INPUT
// ====================================

function bacaMatriksOBE() {

    const jumlahBaris = Number(obeRowsInput.value);
    const jumlahKolom = Number(obeColsInput.value);

    const matriks = [];

    for (let i = 0; i < jumlahBaris; i++) {

        const baris = [];

        for (let j = 0; j < jumlahKolom; j++) {

            const input = document.getElementById(
                `obe_${i}_${j}`
            );

            if (!input || input.value.trim() === "") {

                throw new Error(
                    `Elemen baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Masukkan angka yang valid.");
            }

            baris.push(nilai);
        }

        matriks.push(baris);
    }

    return matriks;
}


// ====================================
// 3. FORMAT ANGKA
// ====================================

function formatAngkaOBE(nilai) {
    return formatNilaiNumerik(nilai, 6);
}


// ====================================
// 4. MENYIMPAN LANGKAH OBE
// ====================================

function simpanLangkahOBE(daftarLangkah, keterangan, matriks) {

    daftarLangkah.push({

        keterangan: keterangan,

        matriks: matriks.map(function (baris) {
            return [...baris];
        })

    });
}


// ====================================
// 5. ALGORITMA GAUSS-JORDAN
// ====================================

function hitungOBE(matriksInput) {

    // Salin matriks agar input asli tidak berubah
    const matriks = matriksInput.map(function (baris) {
        return [...baris];
    });

    const jumlahBaris = matriks.length;
    const jumlahKolom = matriks[0].length;

    let maxAbsOBE = 0;
    for (let i = 0; i < jumlahBaris; i++) {
        for (let j = 0; j < jumlahKolom; j++) {
            const v = Math.abs(matriks[i][j]);
            if (v > maxAbsOBE) maxAbsOBE = v;
        }
    }
    const epsOBE = maxAbsOBE === 0 ? 0 : Math.max(Number.EPSILON * 10, OBE_EPSILON * maxAbsOBE);

    let barisPivot = 0;

    const daftarLangkah = [];

    // Simpan matriks awal
    simpanLangkahOBE(
        daftarLangkah,
        "Matriks awal sebelum dilakukan operasi baris elementer.",
        matriks
    );


    // Memeriksa setiap kolom untuk mencari pivot
    for (
        let kolom = 0;
        kolom < jumlahKolom && barisPivot < jumlahBaris;
        kolom++
    ) {

        // Mencari pivot terbesar berdasarkan nilai absolut
        let barisTerbaik = barisPivot;

        for (let i = barisPivot + 1; i < jumlahBaris; i++) {

            if (
                Math.abs(matriks[i][kolom]) >
                Math.abs(matriks[barisTerbaik][kolom])
            ) {
                barisTerbaik = i;
            }
        }


        // Jika seluruh kandidat pivot mendekati nol,
        // lewati kolom tersebut
        if (
            Math.abs(matriks[barisTerbaik][kolom]) <=
            epsOBE
        ) {
            continue;
        }


        // --------------------------------
        // A. PERTUKARAN BARIS
        // --------------------------------

        if (barisTerbaik !== barisPivot) {

            const sementara = matriks[barisPivot];

            matriks[barisPivot] = matriks[barisTerbaik];

            matriks[barisTerbaik] = sementara;

            simpanLangkahOBE(
                daftarLangkah,
                `Tukar baris R${barisPivot + 1} dengan R${barisTerbaik + 1}.`,
                matriks
            );
        }


        // --------------------------------
        // B. MEMBUAT PIVOT MENJADI 1
        // --------------------------------

        const nilaiPivot = matriks[barisPivot][kolom];

        if (Math.abs(nilaiPivot - 1) >= OBE_EPSILON) {

            for (let j = 0; j < jumlahKolom; j++) {

                matriks[barisPivot][j] /= nilaiPivot;

            }

            // Bersihkan nilai sangat kecil
            for (let j = 0; j < jumlahKolom; j++) {

                if (Math.abs(matriks[barisPivot][j]) <= epsOBE) {
                    matriks[barisPivot][j] = 0;
                }
            }

            simpanLangkahOBE(
                daftarLangkah,
                `R${barisPivot + 1} → R${barisPivot + 1} / ${formatAngkaOBE(nilaiPivot)}.`,
                matriks
            );
        }


        // --------------------------------
        // C. MENGHILANGKAN NILAI
        // DI ATAS DAN DI BAWAH PIVOT
        // --------------------------------

        for (let i = 0; i < jumlahBaris; i++) {

            if (i === barisPivot) {
                continue;
            }

            const faktor = matriks[i][kolom];

            if (Math.abs(faktor) <= epsOBE) {
                matriks[i][kolom] = 0;
                continue;
            }

            for (let j = 0; j < jumlahKolom; j++) {

                matriks[i][j] -=
                    faktor * matriks[barisPivot][j];

                if (Math.abs(matriks[i][j]) <= epsOBE) {
                    matriks[i][j] = 0;
                }
            }

            simpanLangkahOBE(
                daftarLangkah,
                `R${i + 1} → R${i + 1} - (${formatAngkaOBE(faktor)})R${barisPivot + 1}.`,
                matriks
            );
        }


        // Pindah ke baris pivot berikutnya
        barisPivot++;
    }


    // Hasil akhir berbentuk RREF
    return {

        hasil: matriks,

        rank: barisPivot,

        langkah: daftarLangkah

    };
}


// ====================================
// 6. MEMBUAT TAMPILAN MATRIKS
// ====================================

function buatGridTampilanOBE(matriks) {

    const grid = document.createElement("div");

    grid.className = "obe-matrix-grid";

    grid.style.gridTemplateColumns =
        `repeat(${matriks[0].length}, minmax(48px, auto))`;

    for (let i = 0; i < matriks.length; i++) {

        for (let j = 0; j < matriks[0].length; j++) {

            const elemen = document.createElement("span");

            elemen.textContent =
                formatAngkaOBE(matriks[i][j]);

            grid.appendChild(elemen);
        }
    }

    return grid;
}


// ====================================
// 7. MENAMPILKAN SEMUA LANGKAH OBE
// ====================================

function tampilkanLangkahOBE(daftarLangkah) {

    obeSteps.innerHTML = "";

    daftarLangkah.forEach(function (langkah, indeks) {

        const kartu = document.createElement("div");

        kartu.className = "obe-step-card";

        const judul = document.createElement("h4");

        if (indeks === 0) {

            judul.textContent = "Matriks Awal";

        } else {

            judul.textContent = `Langkah ${indeks}`;
        }

        const keterangan = document.createElement("p");

        keterangan.textContent = langkah.keterangan;

        const matriks = buatGridTampilanOBE(langkah.matriks);

        kartu.appendChild(judul);
        kartu.appendChild(keterangan);
        kartu.appendChild(matriks);

        obeSteps.appendChild(kartu);
    });
}


// ====================================
// 8. MENAMPILKAN HASIL AKHIR DAN RANK
// ====================================

function tampilkanHasilOBE(hasil, rank) {

    obeFinalResult.innerHTML = "";

    const judul = document.createElement("h4");

    judul.textContent = "Matriks Eselon Baris Tereduksi (RREF)";

    const matriks = buatGridTampilanOBE(hasil);

    const informasiRank = document.createElement("div");

    informasiRank.className = "obe-rank";

    informasiRank.textContent = `Rank Matriks = ${rank}`;

    const catatan = document.createElement("p");

    catatan.className = "obe-note";

    catatan.textContent =
        `Terdapat ${rank} baris pivot atau baris yang memiliki leading 1.`;

    obeFinalResult.appendChild(judul);
    obeFinalResult.appendChild(matriks);
    obeFinalResult.appendChild(informasiRank);
    obeFinalResult.appendChild(catatan);
}


// ====================================
// 9. MENJALANKAN PROSES OBE
// ====================================

function jalankanOBE() {

    try {
        obeFinalResult.style.color = "";

        obeFinalResult.innerHTML = "";
        obeSteps.innerHTML = "";

        const matriksAwal = bacaMatriksOBE();

        const hasilPerhitungan = hitungOBE(matriksAwal);

        tampilkanHasilOBE(
            hasilPerhitungan.hasil,
            hasilPerhitungan.rank
        );

        tampilkanLangkahOBE(
            hasilPerhitungan.langkah
        );

    } catch (error) {

        obeFinalResult.textContent = error.message;

        obeFinalResult.style.color = "#DC2626";
    }
}


// ====================================
// 10. EVENT LISTENER
// ====================================

// Tombol membuat matriks
document.getElementById("generateOBEMatrix")
    .addEventListener("click", function () {

        buatInputOBE();
    });


// Tombol memproses OBE
document.getElementById("calculateOBE")
    .addEventListener("click", function () {

        jalankanOBE();
    });


// ====================================
// 11. INISIALISASI MATRIKS AWAL
// ====================================

buatInputOBE();

// Muat dan proses matriks transformasi gabungan dengan algoritma OBE yang sama.
document.getElementById("loadSimulatorMatrixOBE").addEventListener("click", function () {
    obeRowsInput.value = 2;
    obeColsInput.value = 2;
    buatInputOBE();
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            document.getElementById(`obe_${i}_${j}`).value = matriksTransformasi[i][j];
        }
    }
    jalankanOBE();
    const hasil = hitungOBE(matriksTransformasi);
    const dimensi = hasil.rank === 2 ? "bidang (R²)" : hasil.rank === 1 ? "garis" : "titik asal";
    document.getElementById("obeSimulatorInfo").textContent =
        `Matriks gabungan dianalisis. Rank(A) = ${hasil.rank}, sehingga dimensi Im(A) = ${hasil.rank} (${dimensi}).`;
});


// ====================================
// MODUL SISTEM PERSAMAAN LINIER (SPL)
// METODE GAUSS-JORDAN
// ====================================

const splRowsInput = document.getElementById("splEquations");
const splVariablesInput = document.getElementById("splVariables");

const splMatrixInputs = document.getElementById("splMatrixInputs");
const splConstantInputs = document.getElementById("splConstantInputs");

const splAugmented = document.getElementById("splAugmented");
const splResult = document.getElementById("splResult");
const splSteps = document.getElementById("splSteps");

const SPL_EPSILON = 1e-10;


// ====================================
// 1. MEMBUAT INPUT SPL
// ====================================

function buatInputSPL() {

    const jumlahPersamaan = Number(splRowsInput.value);
    const jumlahVariabel = Number(splVariablesInput.value);

    if (
        !Number.isInteger(jumlahPersamaan) ||
        !Number.isInteger(jumlahVariabel) ||
        jumlahPersamaan < 1 ||
        jumlahPersamaan > 5 ||
        jumlahVariabel < 1 ||
        jumlahVariabel > 5
    ) {
        alert("Jumlah persamaan dan variabel harus 1 sampai 5.");
        return;
    }

    splMatrixInputs.innerHTML = "";
    splConstantInputs.innerHTML = "";

    splMatrixInputs.style.gridTemplateColumns =
        `repeat(${jumlahVariabel}, minmax(65px, 85px))`;

    splConstantInputs.style.gridTemplateColumns =
        "minmax(65px, 85px)";

    // Membuat input koefisien A
    for (let i = 0; i < jumlahPersamaan; i++) {

        for (let j = 0; j < jumlahVariabel; j++) {

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.value = "0";
            input.id = `spl_a_${i}_${j}`;

            input.setAttribute(
                "aria-label",
                `Koefisien persamaan ${i + 1}, variabel ${j + 1}`
            );

            splMatrixInputs.appendChild(input);
        }
    }

    // Membuat input konstanta b
    for (let i = 0; i < jumlahPersamaan; i++) {

        const input = document.createElement("input");

        input.type = "number";
        input.step = "any";
        input.value = "0";
        input.id = `spl_b_${i}`;

        input.setAttribute(
            "aria-label",
            `Konstanta persamaan ${i + 1}`
        );

        splConstantInputs.appendChild(input);
    }

    splAugmented.textContent =
        "Matriks augmented akan ditampilkan setelah SPL dihitung.";

    splResult.textContent =
        "Hasil penyelesaian akan ditampilkan di sini.";

    splSteps.textContent =
        "Langkah-langkah eliminasi akan ditampilkan di sini.";
}


// ====================================
// 2. MEMBACA INPUT SPL
// ====================================

function bacaInputSPL() {

    const jumlahPersamaan = Number(splRowsInput.value);
    const jumlahVariabel = Number(splVariablesInput.value);

    const A = [];
    const b = [];

    for (let i = 0; i < jumlahPersamaan; i++) {

        const baris = [];

        for (let j = 0; j < jumlahVariabel; j++) {

            const input = document.getElementById(`spl_a_${i}_${j}`);

            if (!input || input.value.trim() === "") {
                throw new Error(
                    `Koefisien persamaan ${i + 1} belum diisi lengkap.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Koefisien harus berupa angka yang valid.");
            }

            baris.push(nilai);
        }

        const inputKonstanta =
            document.getElementById(`spl_b_${i}`);

        if (
            !inputKonstanta ||
            inputKonstanta.value.trim() === ""
        ) {
            throw new Error(
                `Konstanta persamaan ${i + 1} belum diisi.`
            );
        }

        const nilaiKonstanta = Number(inputKonstanta.value);

        if (!Number.isFinite(nilaiKonstanta)) {
            throw new Error("Konstanta harus berupa angka yang valid.");
        }

        A.push(baris);
        b.push(nilaiKonstanta);
    }

    return { A, b };
}


// ====================================
// 3. MEMBENTUK MATRIKS AUGMENTED
// ====================================

function bentukMatriksAugmentedSPL(A, b) {

    return A.map(function (baris, indeks) {

        return [...baris, b[indeks]];

    });
}


// ====================================
// 4. FORMAT ANGKA SPL
// ====================================

function formatAngkaSPL(nilai) {
    return formatNilaiNumerik(nilai, 6);
}


// ====================================
// 5. MENYIMPAN LANGKAH SPL
// ====================================

function simpanLangkahSPL(daftar, keterangan, matriks) {

    daftar.push({

        keterangan: keterangan,

        matriks: matriks.map(function (baris) {
            return [...baris];
        })

    });
}


// ====================================
// 6. ALGORITMA GAUSS-JORDAN SPL
// ====================================

function hitungGaussJordanSPL(A, b) {

    const matriks = bentukMatriksAugmentedSPL(A, b);

    const jumlahBaris = matriks.length;
    const jumlahVariabel = A[0].length;

    let maxAbsSPL = 0;
    for (let i = 0; i < jumlahBaris; i++) {
        for (let j = 0; j <= jumlahVariabel; j++) {
            const v = Math.abs(matriks[i][j]);
            if (v > maxAbsSPL) maxAbsSPL = v;
        }
    }
    const epsSPL = maxAbsSPL === 0 ? 0 : Math.max(Number.EPSILON * 10, SPL_EPSILON * maxAbsSPL);

    let barisPivot = 0;

    const kolomPivot = [];
    const daftarLangkah = [];

    simpanLangkahSPL(
        daftarLangkah,
        "Membentuk matriks augmented [A | b].",
        matriks
    );


    // Memproses setiap kolom variabel
    for (
        let kolom = 0;
        kolom < jumlahVariabel && barisPivot < jumlahBaris;
        kolom++
    ) {

        // Mencari pivot terbaik
        let barisTerbaik = barisPivot;

        for (let i = barisPivot + 1; i < jumlahBaris; i++) {

            if (
                Math.abs(matriks[i][kolom]) >
                Math.abs(matriks[barisTerbaik][kolom])
            ) {
                barisTerbaik = i;
            }
        }

        // Lewati kolom jika tidak memiliki pivot
        if (
            Math.abs(matriks[barisTerbaik][kolom]) <=
            epsSPL
        ) {
            continue;
        }


        // A. PERTUKARAN BARIS
        if (barisTerbaik !== barisPivot) {

            const sementara = matriks[barisPivot];

            matriks[barisPivot] = matriks[barisTerbaik];

            matriks[barisTerbaik] = sementara;

            simpanLangkahSPL(
                daftarLangkah,
                `Tukar R${barisPivot + 1} dengan R${barisTerbaik + 1}.`,
                matriks
            );
        }


        // B. NORMALISASI PIVOT
        const nilaiPivot = matriks[barisPivot][kolom];

        if (Math.abs(nilaiPivot - 1) >= SPL_EPSILON) {

            for (let j = 0; j <= jumlahVariabel; j++) {

                matriks[barisPivot][j] /= nilaiPivot;

                if (
                    Math.abs(matriks[barisPivot][j]) <=
                    epsSPL
                ) {
                    matriks[barisPivot][j] = 0;
                }
            }

            simpanLangkahSPL(
                daftarLangkah,
                `R${barisPivot + 1} → R${barisPivot + 1} / ${formatAngkaSPL(nilaiPivot)}.`,
                matriks
            );
        }


        // C. ELIMINASI BARIS LAIN
        for (let i = 0; i < jumlahBaris; i++) {

            if (i === barisPivot) {
                continue;
            }

            const faktor = matriks[i][kolom];

            if (Math.abs(faktor) <= epsSPL) {
                matriks[i][kolom] = 0;
                continue;
            }

            for (let j = 0; j <= jumlahVariabel; j++) {

                matriks[i][j] -=
                    faktor * matriks[barisPivot][j];

                if (
                    Math.abs(matriks[i][j]) <=
                    epsSPL
                ) {
                    matriks[i][j] = 0;
                }
            }

            simpanLangkahSPL(
                daftarLangkah,
                `R${i + 1} → R${i + 1} - (${formatAngkaSPL(faktor)})R${barisPivot + 1}.`,
                matriks
            );
        }

        kolomPivot.push(kolom);

        barisPivot++;
    }


    // Membersihkan angka yang sangat kecil
    for (let i = 0; i < jumlahBaris; i++) {

        for (let j = 0; j <= jumlahVariabel; j++) {

            if (Math.abs(matriks[i][j]) <= epsSPL) {
                matriks[i][j] = 0;
            }
        }
    }


    // Menghitung rank A dan rank augmented
    const rankA = kolomPivot.length;

    let tidakKonsisten = false;

    for (let i = 0; i < jumlahBaris; i++) {

        let semuaKoefisienNol = true;

        for (let j = 0; j < jumlahVariabel; j++) {

            if (Math.abs(matriks[i][j]) > epsSPL) {
                semuaKoefisienNol = false;
                break;
            }
        }

        if (
            semuaKoefisienNol &&
            Math.abs(matriks[i][jumlahVariabel]) > epsSPL
        ) {
            tidakKonsisten = true;
        }
    }

    const rankAugmented = rankA + (tidakKonsisten ? 1 : 0);


    return {

        matriks: matriks,

        rankA: rankA,

        rankAugmented: rankAugmented,

        kolomPivot: kolomPivot,

        langkah: daftarLangkah,

        tidakKonsisten: tidakKonsisten,

        jumlahVariabel: jumlahVariabel
    };
}


// ====================================
// 7. MENAMPILKAN MATRIKS AUGMENTED
// ====================================

function tampilkanMatriksAugmentedSPL(matriks, container) {

    container.innerHTML = "";

    const jumlahKolom = matriks[0].length;
    const jumlahKoefisien = jumlahKolom - 1;

    const grid = document.createElement("div");

    grid.className = "spl-matrix-grid";

    grid.style.gridTemplateColumns =
        `repeat(${jumlahKolom}, minmax(48px, auto))`;

    for (let i = 0; i < matriks.length; i++) {

        for (let j = 0; j < jumlahKolom; j++) {

            const elemen = document.createElement("span");

            elemen.textContent =
                formatAngkaSPL(matriks[i][j]);

            if (j === jumlahKoefisien - 1) {
                elemen.classList.add("spl-aug-divider");
            }

            grid.appendChild(elemen);
        }
    }

    container.appendChild(grid);
}


// ====================================
// 8. MEMBUAT EKSPRESI SOLUSI PARAMETRIK
// ====================================

function buatEkspresiSPL(konstanta, suku) {

    const bagian = [];

    if (Math.abs(konstanta) >= SPL_EPSILON) {
        bagian.push(formatAngkaSPL(konstanta));
    }

    for (const item of suku) {

        // x_pivot = konstanta - koefisien * parameter
        const koefisien = -item.koefisien;

        if (Math.abs(koefisien) < SPL_EPSILON) {
            continue;
        }

        const negatif = koefisien < 0;

        const nilaiAbsolut = Math.abs(koefisien);

        let teks = "";

        if (Math.abs(nilaiAbsolut - 1) < SPL_EPSILON) {
            teks = item.parameter;
        } else {
            teks =
                `${formatAngkaSPL(nilaiAbsolut)}${item.parameter}`;
        }

        if (bagian.length === 0) {

            bagian.push(negatif ? `-${teks}` : teks);

        } else {

            bagian.push(
                negatif ? ` - ${teks}` : ` + ${teks}`
            );
        }
    }

    return bagian.length > 0 ? bagian.join("") : "0";
}


// ====================================
// 9. MENAMPILKAN JENIS SOLUSI
// ====================================

function tampilkanHasilSPL(data) {

    splResult.innerHTML = "";

    const status = document.createElement("div");

    status.className = "spl-solution-status";

    const informasiRank = document.createElement("p");

    informasiRank.className = "spl-explanation";

    informasiRank.textContent =
        `Rank(A) = ${data.rankA} | ` +
        `Rank([A|b]) = ${data.rankAugmented}`;

    splResult.appendChild(informasiRank);


    // KASUS 1: TIDAK ADA SOLUSI
    if (data.tidakKonsisten) {

        status.textContent = "SPL TIDAK MEMILIKI SOLUSI";

        status.style.backgroundColor = "#FEE2E2";
        status.style.color = "#B91C1C";

        const penjelasan = document.createElement("p");

        penjelasan.className = "spl-explanation";

        penjelasan.textContent =
            "Rank(A) tidak sama dengan Rank([A|b]). " +
            "Sistem persamaan tidak konsisten sehingga tidak memiliki solusi.";

        splResult.appendChild(status);
        splResult.appendChild(penjelasan);

        return;
    }


    // Menentukan variabel bebas
    const kolomBebas = [];

    for (let j = 0; j < data.jumlahVariabel; j++) {

        if (!data.kolomPivot.includes(j)) {
            kolomBebas.push(j);
        }
    }


    // KASUS 2: SOLUSI TUNGGAL
    if (data.rankA === data.jumlahVariabel) {

        status.textContent = "SPL MEMILIKI SOLUSI TUNGGAL";

        status.style.backgroundColor = "#DCFCE7";
        status.style.color = "#166534";

        splResult.appendChild(status);

        data.kolomPivot.forEach(function (kolom, indeksBaris) {

            const nilai =
                data.matriks[indeksBaris][data.jumlahVariabel];

            const variabel = document.createElement("div");

            variabel.className = "spl-solution-variable";

            variabel.textContent =
                `x${kolom + 1} = ${formatAngkaSPL(nilai)}`;

            splResult.appendChild(variabel);
        });

        return;
    }


    // KASUS 3: SOLUSI TAK HINGGA
    status.textContent = "SPL MEMILIKI TAK HINGGA BANYAK SOLUSI";

    status.style.backgroundColor = "#FEF3C7";
    status.style.color = "#92400E";

    splResult.appendChild(status);


    // Menentukan parameter untuk variabel bebas
    const namaParameter = {};

    kolomBebas.forEach(function (kolom, indeks) {

        namaParameter[kolom] = `t${indeks + 1}`;
    });


    // Menampilkan setiap variabel
    for (let kolom = 0; kolom < data.jumlahVariabel; kolom++) {

        const posisiPivot = data.kolomPivot.indexOf(kolom);

        let ekspresi = "";

        if (posisiPivot === -1) {

            // Variabel bebas
            ekspresi = namaParameter[kolom];

        } else {

            const konstanta =
                data.matriks[posisiPivot][data.jumlahVariabel];

            const suku = kolomBebas.map(function (kolomBebasItem) {

                return {

                    koefisien:
                        data.matriks[posisiPivot][kolomBebasItem],

                    parameter:
                        namaParameter[kolomBebasItem]
                };
            });

            ekspresi = buatEkspresiSPL(konstanta, suku);
        }

        const variabel = document.createElement("div");

        variabel.className = "spl-solution-variable";

        variabel.textContent =
            `x${kolom + 1} = ${ekspresi}`;

        splResult.appendChild(variabel);
    }

    const penjelasan = document.createElement("p");

    penjelasan.className = "spl-explanation";

    penjelasan.textContent =
        "Variabel bebas dapat memiliki nilai sembarang. " +
        "Variabel lainnya bergantung pada parameter tersebut.";

    splResult.appendChild(penjelasan);
}


// ====================================
// 10. MENAMPILKAN LANGKAH SPL
// ====================================

function tampilkanLangkahSPL(daftarLangkah) {

    splSteps.innerHTML = "";

    daftarLangkah.forEach(function (langkah, indeks) {

        const kartu = document.createElement("div");

        kartu.className = "spl-step-card";

        const judul = document.createElement("h4");

        judul.textContent =
            indeks === 0
                ? "Matriks Awal"
                : `Langkah ${indeks}`;

        const keterangan = document.createElement("p");

        keterangan.textContent = langkah.keterangan;

        kartu.appendChild(judul);
        kartu.appendChild(keterangan);

        const tempatMatriks = document.createElement("div");

        tampilkanMatriksAugmentedSPL(
            langkah.matriks,
            tempatMatriks
        );

        kartu.appendChild(tempatMatriks);

        splSteps.appendChild(kartu);
    });
}


// ====================================
// 11. MENJALANKAN PENYELESAIAN SPL
// ====================================

function jalankanSPL() {

    try {
        splResult.style.color = "";

        const input = bacaInputSPL();

        const augmented = bentukMatriksAugmentedSPL(
            input.A,
            input.b
        );

        const hasil = hitungGaussJordanSPL(
            input.A,
            input.b
        );

        // Menampilkan matriks augmented awal
        tampilkanMatriksAugmentedSPL(
            augmented,
            splAugmented
        );

        // Menampilkan hasil solusi
        tampilkanHasilSPL(hasil);

        // Menampilkan proses eliminasi
        tampilkanLangkahSPL(hasil.langkah);

    } catch (error) {

        splResult.textContent = error.message;

        splResult.style.color = "#DC2626";
    }
}


// ====================================
// 12. EVENT LISTENER SPL
// ====================================

document.getElementById("generateSPL")
    .addEventListener("click", function () {

        buatInputSPL();
    });


document.getElementById("calculateSPL")
    .addEventListener("click", function () {

        jalankanSPL();
    });


// ====================================
// 13. INISIALISASI SPL
// ====================================

buatInputSPL();


// ====================================
// INVERSE MAPPING: A x = b
// ====================================

function tampilkanLangkahInverseMapping(daftarLangkah) {
    const target = document.getElementById("inverseMappingSteps");
    target.innerHTML = "";
    daftarLangkah.forEach((langkah, indeks) => {
        const kartu = document.createElement("div");
        kartu.className = "spl-step-card";
        const judul = document.createElement("h4");
        judul.textContent = indeks === 0 ? "Matriks Augmented Awal" : `Langkah ${indeks}`;
        const keterangan = document.createElement("p");
        keterangan.textContent = langkah.keterangan;
        kartu.appendChild(judul);
        kartu.appendChild(keterangan);
        const grid = document.createElement("div");
        tampilkanMatriksAugmentedSPL(langkah.matriks, grid);
        kartu.appendChild(grid);
        target.appendChild(kartu);
    });
}

function muatMatriksSimulatorKeInverseMapping() {
    const A = salinMatriksKoordinat(matriksTransformasi);
    document.getElementById("inverseMappingMatrixInfo").textContent =
        `Matriks A yang digunakan: [[${A[0].map(formatAngkaUmum).join(", ")}], [${A[1].map(formatAngkaUmum).join(", ")}]].`;
    return A;
}

function jalankanInverseMapping() {
    try {
        const A = muatMatriksSimulatorKeInverseMapping();
        const bxInput = document.getElementById("inverseTargetX");
        const byInput = document.getElementById("inverseTargetY");
        if (!bxInput.value.trim() || !byInput.value.trim()) {
            throw new Error("Koordinat hasil b harus diisi.");
        }
        const b = [Number(bxInput.value), Number(byInput.value)];
        if (!b.every(Number.isFinite)) throw new Error("Koordinat hasil harus berupa angka valid.");

        const data = hitungGaussJordanSPL(A, b);
        const result = document.getElementById("inverseMappingResult");
        result.innerHTML = "";

        const infoRank = document.createElement("p");
        infoRank.className = "spl-explanation";
        infoRank.textContent = `Rank(A) = ${data.rankA} | Rank([A|b]) = ${data.rankAugmented}`;
        result.appendChild(infoRank);

        const status = document.createElement("div");
        status.className = "spl-solution-status";

        if (data.tidakKonsisten) {
            status.textContent = "TIDAK ADA KOORDINAT ASAL";
            status.style.backgroundColor = "#FEE2E2";
            status.style.color = "#B91C1C";
            result.appendChild(status);
            const note = document.createElement("p");
            note.className = "spl-explanation";
            note.textContent = "Koordinat hasil b berada di luar image/range matriks A. Tidak ada x yang memenuhi A·x = b.";
            result.appendChild(note);
        } else if (data.rankA === 2) {
            status.textContent = "SOLUSI TUNGGAL: KOORDINAT ASAL DITEMUKAN";
            status.style.backgroundColor = "#DCFCE7";
            status.style.color = "#166534";
            result.appendChild(status);
            for (let j = 0; j < 2; j++) {
                const row = data.kolomPivot.indexOf(j);
                const item = document.createElement("div");
                item.className = "spl-solution-variable";
                item.textContent = `x${j + 1} = ${formatAngkaSPL(data.matriks[row][2])}`;
                result.appendChild(item);
            }
        } else {
            status.textContent = "TAK HINGGA BANYAK KOORDINAT ASAL";
            status.style.backgroundColor = "#FEF3C7";
            status.style.color = "#92400E";
            result.appendChild(status);
            const freeColumns = [0, 1].filter(j => !data.kolomPivot.includes(j));
            const names = {};
            freeColumns.forEach((col, idx) => names[col] = `t${idx + 1}`);
            for (let j = 0; j < 2; j++) {
                const pivotRow = data.kolomPivot.indexOf(j);
                let expression;
                if (pivotRow < 0) {
                    expression = names[j];
                } else {
                    const constant = data.matriks[pivotRow][2];
                    const terms = freeColumns.map(col => ({
                        koefisien: data.matriks[pivotRow][col],
                        parameter: names[col]
                    }));
                    expression = buatEkspresiSPL(constant, terms);
                }
                const item = document.createElement("div");
                item.className = "spl-solution-variable";
                item.textContent = `x${j + 1} = ${expression}`;
                result.appendChild(item);
            }
            const note = document.createElement("p");
            note.className = "spl-explanation";
            note.textContent = "Transformasi tidak satu-ke-satu. Beberapa titik asal dapat menghasilkan koordinat hasil yang sama.";
            result.appendChild(note);
        }

        tampilkanLangkahInverseMapping(data.langkah);
    } catch (error) {
        document.getElementById("inverseMappingResult").textContent = error.message;
        document.getElementById("inverseMappingSteps").textContent = "Tidak ada langkah yang dapat ditampilkan.";
    }
}

document.getElementById("loadSimulatorMatrixSPL").addEventListener("click", jalankanInverseMapping);
document.getElementById("solveInverseMapping").addEventListener("click", jalankanInverseMapping);

// Tampilkan matriks aktif saat modul dibuka.
muatMatriksSimulatorKeInverseMapping();


// ====================================
// MODUL RUANG VEKTOR (R2)
// ====================================

// Mengambil elemen HTML
const vektorCanvas = document.getElementById("vectorCanvas");
const vektorCtx = vektorCanvas.getContext("2d");

const hasilKombinasiVektor =
    document.getElementById("vectorCombinationResult");

const hasilSpanVektor =
    document.getElementById("vectorSpanResult");

const hasilKebebasanVektor =
    document.getElementById("vectorIndependenceResult");

const VEKTOR_EPSILON = 1e-10;

let dataVektorTerakhir = null;


// ====================================
// 1. MEMBACA INPUT VEKTOR
// ====================================

function bacaInputVektor(id) {

    const labelMap = {
        vectorU1: "Vektor u komponen X",
        vectorU2: "Vektor u komponen Y",
        vectorV1: "Vektor v komponen X",
        vectorV2: "Vektor v komponen Y",
        vectorAlpha: "Koefisien α",
        vectorBeta: "Koefisien β"
    };
    const label = labelMap[id] || id;
    const input = document.getElementById(id);

    if (!input || input.value.trim() === "") {
        throw new Error(`${label} belum diisi.`);
    }

    const nilai = Number(input.value);

    if (!Number.isFinite(nilai)) {
        throw new Error(`${label} harus berupa angka yang valid.`);
    }

    return nilai;
}


// ====================================
// 2. FORMAT ANGKA VEKTOR
// ====================================

function formatAngkaVektor(nilai) {
    return formatNilaiNumerik(nilai, 6);
}


// ====================================
// 3. MENGHITUNG KOMBINASI LINIER
// w = αu + βv
// ====================================

function hitungKombinasiVektor(u, v, alpha, beta) {

    const w1 = alpha * u[0] + beta * v[0];
    const w2 = alpha * u[1] + beta * v[1];

    return [w1, w2];
}


// ====================================
// 4. MENGANALISIS DETERMINAN DAN SPAN
// ====================================

function analisisRuangVektor(u, v) {

    const determinan =
        u[0] * v[1] - u[1] * v[0];

    const skala = Math.max(
        Math.abs(u[0]), Math.abs(u[1]),
        Math.abs(v[0]), Math.abs(v[1])
    );

    const batas = skala === 0
        ? 0
        : VEKTOR_EPSILON * skala * skala;

    const batasVektor = skala === 0
        ? 0
        : VEKTOR_EPSILON * skala;

    const uNol =
        Math.abs(u[0]) <= batasVektor &&
        Math.abs(u[1]) <= batasVektor;

    const vNol =
        Math.abs(v[0]) <= batasVektor &&
        Math.abs(v[1]) <= batasVektor;

    const bebasLinier = Math.abs(determinan) > batas;

    let rank;
    let span;
    let vektorPembentuk = null;

    if (bebasLinier) {

        rank = 2;

        span =
            "Span kedua vektor adalah seluruh R².";

    } else if (uNol && vNol) {

        rank = 0;

        span =
            "Span kedua vektor hanya berisi vektor nol {0}.";

    } else {

        rank = 1;

        vektorPembentuk = uNol ? v : u;

        span =
            `Span kedua vektor membentuk sebuah garis melalui titik asal.`;

    }

    return {
        determinan,
        bebasLinier,
        rank,
        span,
        vektorPembentuk
    };
}


// ====================================
// 5. MEMBANTU MENAMPILKAN HASIL
// ====================================

function tampilkanDaftarHasilVektor(
    container,
    statusText,
    statusClass,
    daftarKeterangan
) {

    container.innerHTML = "";

    const status = document.createElement("div");

    status.className =
        `vector-result-status ${statusClass}`;

    status.textContent = statusText;

    container.appendChild(status);

    daftarKeterangan.forEach(function (keterangan) {

        const item = document.createElement("div");

        item.className = "vector-result-item";

        item.textContent = keterangan;

        container.appendChild(item);
    });
}


// ====================================
// 6. MENAMPILKAN HASIL KOMBINASI LINIER
// ====================================

function tampilkanKombinasiVektor(u, v, w, alpha, beta) {

    hasilKombinasiVektor.innerHTML = "";

    const daftar = [
        `u = (${formatAngkaVektor(u[0])}, ${formatAngkaVektor(u[1])})`,
        `v = (${formatAngkaVektor(v[0])}, ${formatAngkaVektor(v[1])})`,
        `α = ${formatAngkaVektor(alpha)}, β = ${formatAngkaVektor(beta)}`,
        `w = αu + βv`,
        `w = (${formatAngkaVektor(w[0])}, ${formatAngkaVektor(w[1])})`
    ];

    daftar.forEach(function (teks) {

        const item = document.createElement("div");

        item.className = "vector-result-item";

        item.textContent = teks;

        hasilKombinasiVektor.appendChild(item);
    });
}


// ====================================
// 7. ANALISIS SPAN
// ====================================

function tampilkanSpanVektor(analisis) {

    const daftar = [
        `Dimensi span = ${analisis.rank}`,
        analisis.span
    ];

    if (analisis.rank === 2) {

        daftar.push(
            "Kedua vektor dapat membentuk setiap vektor pada R²."
        );

    } else if (analisis.rank === 1) {

        const u = analisis.vektorPembentuk;

        daftar.push(
            `Vektor pembentuk garis = (${formatAngkaVektor(u[0])}, ${formatAngkaVektor(u[1])}).`
        );

    } else {

        daftar.push(
            "Tidak ada vektor nonnol yang membentuk span."
        );
    }

    tampilkanDaftarHasilVektor(
        hasilSpanVektor,
        "Hasil Analisis Span",
        analisis.rank === 0
            ? "vector-status-warning"
            : "vector-status-success",
        daftar
    );
}


// ====================================
// 8. ANALISIS KEBEBASAN LINIER
// ====================================

function tampilkanKebebasanVektor(analisis) {

    const bebas = analisis.bebasLinier;

    const daftar = [

        `Determinan matriks [u v] = ${formatAngkaVektor(analisis.determinan)}`,

        bebas
            ? "Determinan tidak sama dengan nol."
            : "Determinan sama dengan nol.",

        bebas
            ? "Vektor u dan v saling bebas linier."
            : "Vektor u dan v saling bergantung linier.",

        bebas
            ? "Kedua vektor membentuk basis R²."
            : "Kedua vektor tidak membentuk basis R²."
    ];

    tampilkanDaftarHasilVektor(
        hasilKebebasanVektor,
        bebas
            ? "VEKTOR BEBAS LINIER"
            : "VEKTOR BERGANTUNG LINIER",
        bebas
            ? "vector-status-success"
            : "vector-status-warning",
        daftar
    );
}


// ====================================
// 9. MENGATUR UKURAN CANVAS
// ====================================

function aturUkuranCanvasVektor() {

    const ukuran = vektorCanvas.getBoundingClientRect();

    const dpr = window.devicePixelRatio || 1;

    if (ukuran.width <= 0 || ukuran.height <= 0) {
        return;
    }

    vektorCanvas.width =
        Math.round(ukuran.width * dpr);

    vektorCanvas.height =
        Math.round(ukuran.height * dpr);

    vektorCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (dataVektorTerakhir) {

        gambarGrafikVektor(
            dataVektorTerakhir.u,
            dataVektorTerakhir.v,
            dataVektorTerakhir.w,
            dataVektorTerakhir.alpha,
            dataVektorTerakhir.beta
        );
    }
}


// ====================================
// 10. MENGGAMBAR GRID DAN SUMBU
// ====================================

function gambarGridVektor(context, lebar, tinggi, pusatX, pusatY, skala) {

    const extent = Math.max(
        1,
        (lebar / 2 - 35) / skala,
        (tinggi / 2 - 35) / skala
    );

    const langkah = Math.max(1, Math.ceil(extent / 8));

    context.strokeStyle = "#E8EDF4";
    context.lineWidth = 1;

    // Garis vertikal
    for (
        let i = -Math.ceil(extent);
        i <= Math.ceil(extent);
        i += langkah
    ) {

        const x = pusatX + i * skala;

        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, tinggi);
        context.stroke();
    }

    // Garis horizontal
    for (
        let i = -Math.ceil(extent);
        i <= Math.ceil(extent);
        i += langkah
    ) {

        const y = pusatY - i * skala;

        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(lebar, y);
        context.stroke();
    }

    // Sumbu X dan Y
    context.strokeStyle = "#526174";
    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(0, pusatY);
    context.lineTo(lebar, pusatY);
    context.stroke();

    context.beginPath();
    context.moveTo(pusatX, 0);
    context.lineTo(pusatX, tinggi);
    context.stroke();

    // Label sumbu
    context.fillStyle = "#526174";
    context.font = "13px Arial";

    context.textAlign = "right";
    context.fillText("X", lebar - 12, pusatY - 12);

    context.textAlign = "left";
    context.fillText("Y", pusatX + 12, 16);

    context.fillText("0", pusatX + 6, pusatY + 16);
}


// ====================================
// 11. MENGGAMBAR PANAH VEKTOR
// ====================================


function gambarPanahDariTitik(
    context,
    pusatX,
    pusatY,
    skala,
    titikAwal,
    vektor,
    warna,
    label,
    garisPutus = false
) {

    // Posisi awal panah
    const awalX = pusatX + titikAwal[0] * skala;
    const awalY = pusatY - titikAwal[1] * skala;

    // Posisi akhir panah
    const akhirX = pusatX +
        (titikAwal[0] + vektor[0]) * skala;

    const akhirY = pusatY -
        (titikAwal[1] + vektor[1]) * skala;

    const deltaX = akhirX - awalX;
    const deltaY = akhirY - awalY;

    const panjang = Math.sqrt(
        deltaX * deltaX + deltaY * deltaY
    );

    context.strokeStyle = warna;
    context.fillStyle = warna;
    context.lineWidth = garisPutus ? 2 : 3;

    context.setLineDash(
        garisPutus ? [6, 5] : []
    );

    // Menggambar garis panah
    context.beginPath();
    context.moveTo(awalX, awalY);
    context.lineTo(akhirX, akhirY);
    context.stroke();

    context.setLineDash([]);

    // Menggambar kepala panah
    if (panjang > 1) {

        const sudut = Math.atan2(deltaY, deltaX);
        const ukuranPanah = 11;

        context.beginPath();

        context.moveTo(akhirX, akhirY);

        context.lineTo(
            akhirX - ukuranPanah *
            Math.cos(sudut - Math.PI / 6),
            akhirY - ukuranPanah *
            Math.sin(sudut - Math.PI / 6)
        );

        context.lineTo(
            akhirX - ukuranPanah *
            Math.cos(sudut + Math.PI / 6),
            akhirY - ukuranPanah *
            Math.sin(sudut + Math.PI / 6)
        );

        context.closePath();
        context.fill();
    }

    // Label panah
    context.font = "bold 13px Arial";
    context.textAlign = "left";

    context.fillText(
        label,
        akhirX + 7,
        akhirY - 7
    );
}



// ====================================
// 12. MENGGAMBAR GRAFIK VEKTOR
// ====================================


function gambarGrafikVektor(u, v, w, alpha, beta) {

    const ukuran = vektorCanvas.getBoundingClientRect();

    const lebar = ukuran.width;
    const tinggi = ukuran.height;

    if (lebar <= 0 || tinggi <= 0) {
        return;
    }

    vektorCtx.clearRect(0, 0, lebar, tinggi);

    const pusatX = lebar / 2;
    const pusatY = tinggi / 2;

    // Menghitung komponen alpha * u
    const alphaU = [
        alpha * u[0],
        alpha * u[1]
    ];

    // Menghitung komponen beta * v
    const betaV = [
        beta * v[0],
        beta * v[1]
    ];

    // Mengatur skala grafik
    const nilaiTerbesar = Math.max(
        1,
        Math.abs(alphaU[0]),
        Math.abs(alphaU[1]),
        Math.abs(w[0]),
        Math.abs(w[1])
    );

    const skala = Math.min(
        (lebar / 2 - 45) / (nilaiTerbesar * 1.25),
        (tinggi / 2 - 40) / (nilaiTerbesar * 1.25)
    );

    // Menggambar grid
    gambarGridVektor(
        vektorCtx,
        lebar,
        tinggi,
        pusatX,
        pusatY,
        skala
    );

    // 1. Resultan w dari titik asal (garis putus-putus)
    gambarPanahDariTitik(
        vektorCtx,
        pusatX,
        pusatY,
        skala,
        [0, 0],
        w,
        "#E58A24",
        "w",
        true
    );

    // 2. Panah alpha*u dari titik asal
    gambarPanahDariTitik(
        vektorCtx,
        pusatX,
        pusatY,
        skala,
        [0, 0],
        alphaU,
        "#3979D6",
        "αu"
    );

    // 3. Panah beta*v dari ujung alpha*u
    gambarPanahDariTitik(
        vektorCtx,
        pusatX,
        pusatY,
        skala,
        alphaU,
        betaV,
        "#16A34A",
        "βv"
    );
}



// ====================================
// 13. MENJALANKAN ANALISIS VEKTOR
// ====================================

function jalankanAnalisisVektor() {

    try {

        // Membaca vektor u
        const u = [
            bacaInputVektor("vectorU1"),
            bacaInputVektor("vectorU2")
        ];

        // Membaca vektor v
        const v = [
            bacaInputVektor("vectorV1"),
            bacaInputVektor("vectorV2")
        ];

        // Membaca koefisien
        const alpha = bacaInputVektor("vectorAlpha");
        const beta = bacaInputVektor("vectorBeta");

        // Menghitung kombinasi linier
        const w = hitungKombinasiVektor(
            u,
            v,
            alpha,
            beta
        );

        // Menganalisis span dan kebebasan linier
        const analisis = analisisRuangVektor(u, v);

        // Menampilkan hasil perhitungan
        tampilkanKombinasiVektor(
            u,
            v,
            w,
            alpha,
            beta
        );

        tampilkanSpanVektor(analisis);

        tampilkanKebebasanVektor(analisis);

        // Menyimpan data untuk penggambaran ulang
        dataVektorTerakhir = {
            u: u,
            v: v,
            w: w,
            alpha: alpha,
            beta: beta
        };

        // Menggambar grafik
        aturUkuranCanvasVektor();

    } catch (error) {

        hasilKombinasiVektor.textContent = error.message;
        hasilSpanVektor.textContent = error.message;
        hasilKebebasanVektor.textContent = error.message;

    }
}


// ====================================
// 14. EVENT LISTENER
// ====================================

document.getElementById("calculateVector")
    .addEventListener("click", function () {

        jalankanAnalisisVektor();
    });


// ====================================
// 15. RESPONSIVE CANVAS
// ====================================

window.addEventListener(
    "resize",
    aturUkuranCanvasVektor
);


// ====================================
// 16. INISIALISASI
// ====================================

jalankanAnalisisVektor();



// ====================================
// TRANSFORMASI BASIS STANDAR
// ====================================

// Mengambil elemen HTML
const basisMatrixInputs =
    document.getElementById("basisMatrixInputs");

const basisTransformResult =
    document.getElementById("basisTransformResult");

const basisCanvas =
    document.getElementById("basisCanvas");

const basisCtx =
    basisCanvas.getContext("2d");

const BASIS_EPSILON = 1e-10;

let dataBasisTerakhir = null;


// ====================================
// 1. MEMBUAT INPUT MATRIKS A
// ====================================

function buatInputMatriksBasis() {

    basisMatrixInputs.innerHTML = "";

    const nilaiAwal = [
        [2, 1],
        [1, 3]
    ];

    basisMatrixInputs.style.gridTemplateColumns =
        "repeat(2, minmax(65px, 85px))";

    for (let i = 0; i < 2; i++) {

        for (let j = 0; j < 2; j++) {

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.value = nilaiAwal[i][j];

            input.id = `basis_${i}_${j}`;

            input.setAttribute(
                "aria-label",
                `Matriks A baris ${i + 1} kolom ${j + 1}`
            );

            basisMatrixInputs.appendChild(input);
        }
    }
}


// ====================================
// 2. MEMBACA MATRIKS A
// ====================================

function bacaMatriksBasis() {

    const matriks = [];

    for (let i = 0; i < 2; i++) {

        const baris = [];

        for (let j = 0; j < 2; j++) {

            const input = document.getElementById(
                `basis_${i}_${j}`
            );

            if (!input || input.value.trim() === "") {
                throw new Error(
                    `Elemen matriks A baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Matriks A harus berisi angka yang valid.");
            }

            baris.push(nilai);
        }

        matriks.push(baris);
    }

    return matriks;
}


// ====================================
// 3. MENGHITUNG A × e1 DAN A × e2
// ====================================

function hitungTransformasiBasis(A) {

    // Basis standar pertama
    const e1 = [1, 0];

    // Basis standar kedua
    const e2 = [0, 1];

    // Perkalian matriks A dengan e1
    const Ae1 = [
        A[0][0] * e1[0] + A[0][1] * e1[1],
        A[1][0] * e1[0] + A[1][1] * e1[1]
    ];

    // Perkalian matriks A dengan e2
    const Ae2 = [
        A[0][0] * e2[0] + A[0][1] * e2[1],
        A[1][0] * e2[0] + A[1][1] * e2[1]
    ];

    // Determinan matriks A
    const determinan =
        A[0][0] * A[1][1] -
        A[0][1] * A[1][0];

    return {
        e1,
        e2,
        Ae1,
        Ae2,
        determinan
    };
}


// ====================================
// 4. FORMAT ANGKA
// ====================================

function formatAngkaBasis(nilai) {
    return formatNilaiNumerik(nilai, 6);
}


// ====================================
// 5. MENAMPILKAN HASIL TRANSFORMASI
// ====================================

function tampilkanHasilTransformasiBasis(A, hasil) {

    basisTransformResult.innerHTML = "";

    const daftar = [

        `Matriks A = [[${formatAngkaBasis(A[0][0])}, ${formatAngkaBasis(A[0][1])}], [${formatAngkaBasis(A[1][0])}, ${formatAngkaBasis(A[1][1])}]]`,

        `e₁ = (${formatAngkaBasis(hasil.e1[0])}, ${formatAngkaBasis(hasil.e1[1])})`,

        `e₂ = (${formatAngkaBasis(hasil.e2[0])}, ${formatAngkaBasis(hasil.e2[1])})`,

        `Ae₁ = (${formatAngkaBasis(hasil.Ae1[0])}, ${formatAngkaBasis(hasil.Ae1[1])})`,

        `Ae₂ = (${formatAngkaBasis(hasil.Ae2[0])}, ${formatAngkaBasis(hasil.Ae2[1])})`,

        `det(A) = ${formatAngkaBasis(hasil.determinan)}`

    ];

    daftar.forEach(function (teks) {

        const item = document.createElement("div");

        item.className = "basis-result-item";

        item.textContent = teks;

        basisTransformResult.appendChild(item);
    });


    // Menentukan apakah hasil transformasi
    // masih membentuk basis R2
    const status = document.createElement("div");

    status.className = "basis-status";

    const skalaDet = Math.max(
        1,
        Math.abs(A[0][0] * A[1][1]) +
        Math.abs(A[0][1] * A[1][0])
    );

    const bebasLinier =
        Math.abs(hasil.determinan) >
        BASIS_EPSILON * skalaDet;

    if (bebasLinier) {

        status.classList.add("basis-status-success");

        status.textContent =
            "Ae₁ dan Ae₂ bebas linier serta membentuk basis R².";

    } else {

        status.classList.add("basis-status-warning");

        status.textContent =
            "Ae₁ dan Ae₂ bergantung linier dan tidak membentuk basis R².";
    }

    basisTransformResult.appendChild(status);
}


// ====================================
// 6. MENGATUR UKURAN CANVAS
// ====================================

function aturUkuranBasisCanvas() {

    const ukuran = basisCanvas.getBoundingClientRect();

    const dpr = window.devicePixelRatio || 1;

    if (ukuran.width <= 0 || ukuran.height <= 0) {
        return;
    }

    basisCanvas.width =
        Math.round(ukuran.width * dpr);

    basisCanvas.height =
        Math.round(ukuran.height * dpr);

    basisCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (dataBasisTerakhir) {

        gambarGrafikBasis(
            dataBasisTerakhir
        );
    }
}


// ====================================
// 7. MENGGAMBAR PANAH BASIS
// ====================================

function gambarPanahBasis(
    context,
    pusatX,
    pusatY,
    skala,
    vektor,
    warna,
    label
) {

    const akhirX =
        pusatX + vektor[0] * skala;

    const akhirY =
        pusatY - vektor[1] * skala;

    const awalX = pusatX;
    const awalY = pusatY;

    const deltaX = akhirX - awalX;
    const deltaY = akhirY - awalY;

    const panjang = Math.sqrt(
        deltaX * deltaX + deltaY * deltaY
    );

    context.strokeStyle = warna;
    context.fillStyle = warna;
    context.lineWidth = 3;

    // Vektor nol
    if (panjang < 1) {

        context.beginPath();

        context.arc(
            pusatX,
            pusatY,
            5,
            0,
            Math.PI * 2
        );

        context.fill();

        return;
    }

    // Garis vektor
    context.beginPath();

    context.moveTo(awalX, awalY);
    context.lineTo(akhirX, akhirY);

    context.stroke();

    // Kepala panah
    const sudut = Math.atan2(deltaY, deltaX);
    const ukuranPanah = 11;

    context.beginPath();

    context.moveTo(akhirX, akhirY);

    context.lineTo(
        akhirX - ukuranPanah *
        Math.cos(sudut - Math.PI / 6),
        akhirY - ukuranPanah *
        Math.sin(sudut - Math.PI / 6)
    );

    context.lineTo(
        akhirX - ukuranPanah *
        Math.cos(sudut + Math.PI / 6),
        akhirY - ukuranPanah *
        Math.sin(sudut + Math.PI / 6)
    );

    context.closePath();

    context.fill();

    // Label vektor
    context.fillStyle = warna;
    context.font = "bold 13px Arial";
    context.textAlign = "left";

    context.fillText(
        label,
        akhirX + 7,
        akhirY - 7
    );
}


// ====================================
// 8. MENGGAMBAR GRAFIK BASIS
// ====================================

function gambarGrafikBasis(data) {

    const ukuran = basisCanvas.getBoundingClientRect();

    const lebar = ukuran.width;
    const tinggi = ukuran.height;

    if (lebar <= 0 || tinggi <= 0) {
        return;
    }

    basisCtx.clearRect(0, 0, lebar, tinggi);

    const pusatX = lebar / 2;
    const pusatY = tinggi / 2;

    // Menentukan jangkauan grafik agar semua
    // vektor dapat terlihat
    const nilaiTerbesar = Math.max(
        1,
        Math.abs(data.Ae1[0]),
        Math.abs(data.Ae1[1]),
        Math.abs(data.Ae2[0]),
        Math.abs(data.Ae2[1])
    );

    const batas = nilaiTerbesar * 1.3;

    const skala = Math.min(
        (lebar / 2 - 45) / batas,
        (tinggi / 2 - 40) / batas
    );

    // Menggambar grid
    gambarGridVektor(
        basisCtx,
        lebar,
        tinggi,
        pusatX,
        pusatY,
        skala
    );

    // e1 - biru
    gambarPanahBasis(
        basisCtx,
        pusatX,
        pusatY,
        skala,
        data.e1,
        "#3979D6",
        "e₁"
    );

    // e2 - hijau
    gambarPanahBasis(
        basisCtx,
        pusatX,
        pusatY,
        skala,
        data.e2,
        "#16A34A",
        "e₂"
    );

    // Ae1 - oranye
    gambarPanahBasis(
        basisCtx,
        pusatX,
        pusatY,
        skala,
        data.Ae1,
        "#E58A24",
        "Ae₁"
    );

    // Ae2 - ungu
    gambarPanahBasis(
        basisCtx,
        pusatX,
        pusatY,
        skala,
        data.Ae2,
        "#9333EA",
        "Ae₂"
    );
}


// ====================================
// 9. MENJALANKAN TRANSFORMASI BASIS
// ====================================

function jalankanTransformasiBasis() {

    try {

        const A = bacaMatriksBasis();

        const hasil = hitungTransformasiBasis(A);

        tampilkanHasilTransformasiBasis(A, hasil);

        // Simpan data agar grafik bisa digambar ulang
        dataBasisTerakhir = hasil;

        // Gambar grafik
        aturUkuranBasisCanvas();

    } catch (error) {

        basisTransformResult.textContent = error.message;

    }
}


// ====================================
// 10. EVENT LISTENER
// ====================================

document.getElementById("calculateBasisTransform")
    .addEventListener("click", function () {

        jalankanTransformasiBasis();
    });


// Menggambar ulang ketika ukuran browser berubah
window.addEventListener(
    "resize",
    aturUkuranBasisCanvas
);


// ====================================
// 11. INISIALISASI
// ====================================

buatInputMatriksBasis();

jalankanTransformasiBasis();



// ====================================
// MODUL NILAI DAN VEKTOR EIGEN (2x2)
// ====================================

const eigenMatrixInputs =
    document.getElementById("eigenMatrixInputs");

const eigenCharacteristic =
    document.getElementById("eigenCharacteristic");

const eigenValueResult =
    document.getElementById("eigenValueResult");

const eigenVectorResult =
    document.getElementById("eigenVectorResult");

const eigenVerificationResult =
    document.getElementById("eigenVerificationResult");

const eigenCanvas =
    document.getElementById("eigenCanvas");

const eigenCtx = eigenCanvas.getContext("2d");

const EIGEN_EPSILON = 1e-10;

let dataEigenTerakhir = null;


// ====================================
// 1. MEMBUAT INPUT MATRIKS A
// ====================================

function buatInputMatriksEigen() {

    eigenMatrixInputs.innerHTML = "";

    const nilaiAwal = [
        [2, 0],
        [0, 3]
    ];

    eigenMatrixInputs.style.gridTemplateColumns =
        "repeat(2, minmax(65px, 85px))";

    for (let i = 0; i < 2; i++) {

        for (let j = 0; j < 2; j++) {

            const input = document.createElement("input");

            input.type = "number";
            input.step = "any";
            input.value = nilaiAwal[i][j];

            input.id = `eigen_${i}_${j}`;

            input.setAttribute(
                "aria-label",
                `Matriks eigen baris ${i + 1}, kolom ${j + 1}`
            );

            eigenMatrixInputs.appendChild(input);
        }
    }
}


// ====================================
// 2. MEMBACA MATRIKS A
// ====================================

function bacaMatriksEigen() {

    const matriks = [];

    for (let i = 0; i < 2; i++) {

        const baris = [];

        for (let j = 0; j < 2; j++) {

            const input = document.getElementById(
                `eigen_${i}_${j}`
            );

            if (!input || input.value.trim() === "") {
                throw new Error(
                    `Elemen matriks baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai)) {
                throw new Error("Matriks harus berisi angka yang valid.");
            }

            baris.push(nilai);
        }

        matriks.push(baris);
    }

    return matriks;
}


// ====================================
// 3. FORMAT ANGKA EIGEN
// ====================================

function formatAngkaEigen(nilai) {
    return formatNilaiNumerik(nilai, 6);
}


// ====================================
// 4. MENCARI VEKTOR EIGEN
// ====================================

function cariVektorEigen(A, lambda) {

    // Membentuk matriks (A - λI)
    const p = A[0][0] - lambda;
    const q = A[0][1];

    const r = A[1][0];
    const s = A[1][1] - lambda;

    const ukuran = Math.max(
        Math.abs(A[0][0]),
        Math.abs(A[0][1]),
        Math.abs(A[1][0]),
        Math.abs(A[1][1]),
        Math.abs(lambda)
    );

    const toleransi = ukuran === 0 ? 0 : EIGEN_EPSILON * ukuran;

    // Panjang masing-masing baris
    const panjangBaris1 = Math.hypot(p, q);
    const panjangBaris2 = Math.hypot(r, s);

    // Jika A - λI mendekati matriks nol,
    // setiap vektor nonnol adalah vektor eigen.
    if (
        panjangBaris1 <= toleransi &&
        panjangBaris2 <= toleransi
    ) {

        return {
            basis: [
                [1, 0],
                [0, 1]
            ],
            dimensi: 2,
            semuaVektor: true
        };
    }

    // Memilih baris dengan nilai terbesar
    // untuk mengurangi kesalahan numerik
    let x;
    let y;

    if (panjangBaris1 >= panjangBaris2) {

        x = -q;
        y = p;

    } else {

        x = -s;
        y = r;
    }

    // Normalisasi agar panjang vektor = 1
    const panjang = Math.hypot(x, y);

    if (panjang <= toleransi) {
        throw new Error(
            "Vektor eigen tidak dapat dihitung dengan stabil."
        );
    }

    x /= panjang;
    y /= panjang;

    // Menyamakan orientasi tanda agar lebih konsisten
    if (
        x < -toleransi ||
        (Math.abs(x) <= toleransi && y < 0)
    ) {
        x = -x;
        y = -y;
    }

    return {
        basis: [[x, y]],
        dimensi: 1,
        semuaVektor: false
    };
}


// ====================================
// 5. MENGHITUNG NILAI EIGEN
// ====================================

function hitungNilaiEigen(A) {

    const a = A[0][0];
    const b = A[0][1];
    const c = A[1][0];
    const d = A[1][1];

    // Trace dan determinan
    const trace = a + d;
    const determinan = a * d - b * c;

    // Persamaan karakteristik:
    // λ² - trace(A)λ + det(A) = 0

    const diskriminan =
        trace * trace - 4 * determinan;

    const skalaDiskriminan = Math.max(
        Math.abs(trace * trace),
        Math.abs(4 * determinan)
    );
    const toleransi = skalaDiskriminan === 0
        ? 0
        : EIGEN_EPSILON * skalaDiskriminan;

    const hasil = {
        A,
        trace,
        determinan,
        diskriminan,
        kompleks: false,
        pasangan: []
    };


    // --------------------------------
    // EIGENVALUE KOMPLEKS
    // --------------------------------

    if (diskriminan < -toleransi) {

        hasil.kompleks = true;

        const bagianReal = trace / 2;
        const bagianImajiner =
            Math.sqrt(-diskriminan) / 2;

        hasil.nilaiKompleks = {
            real: bagianReal,
            imajiner: bagianImajiner
        };

        return hasil;
    }


    // --------------------------------
    // EIGENVALUE REAL
    // --------------------------------

    const akarDiskriminan = Math.sqrt(
        Math.max(0, diskriminan)
    );

    const lambda1 =
        (trace + akarDiskriminan) / 2;

    const lambda2 =
        (trace - akarDiskriminan) / 2;


    // Eigenvalue berulang cukup diproses sekali
    const daftarLambda =
        Math.abs(lambda1 - lambda2) <= toleransi
            ? [trace / 2]
            : [lambda1, lambda2];


    daftarLambda.forEach(function (lambda, indeks) {

        const hasilVektor = cariVektorEigen(A, lambda);

        hasil.pasangan.push({

            lambda,

            vektor: hasilVektor.basis,

            dimensiRuangEigen: hasilVektor.dimensi,

            semuaVektor: hasilVektor.semuaVektor,

            label: `λ${indeks + 1}`

        });
    });

    return hasil;
}


// ====================================
// 6. MENGHITUNG AV
// ====================================

function hitungAv(A, v) {

    return [
        A[0][0] * v[0] + A[0][1] * v[1],
        A[1][0] * v[0] + A[1][1] * v[1]
    ];
}


// ====================================
// 7. MENAMPILKAN PERSAMAAN KARAKTERISTIK
// ====================================

function tampilkanKarakteristik(hasil) {

    eigenCharacteristic.innerHTML = "";

    const keterangan = document.createElement("p");

    keterangan.textContent =
        "Persamaan karakteristik: det(A - λI) = 0";

    const persamaan = document.createElement("div");

    persamaan.className = "eigen-result-item";

    persamaan.textContent =
        `λ² - (${formatAngkaEigen(hasil.trace)})λ ` +
        `+ (${formatAngkaEigen(hasil.determinan)}) = 0`;

    const diskriminan = document.createElement("div");

    diskriminan.className = "eigen-result-item";

    diskriminan.textContent =
        `Diskriminan = ${formatAngkaEigen(hasil.diskriminan)}`;

    eigenCharacteristic.appendChild(keterangan);
    eigenCharacteristic.appendChild(persamaan);
    eigenCharacteristic.appendChild(diskriminan);
}


// ====================================
// 8. MENAMPILKAN EIGENVALUE
// ====================================

function tampilkanNilaiEigen(hasil) {

    eigenValueResult.innerHTML = "";

    if (hasil.kompleks) {

        const nilai = hasil.nilaiKompleks;

        const bagianReal = formatAngkaEigen(nilai.real);
        const bagianImajiner =
            formatAngkaEigen(nilai.imajiner);

        const item = document.createElement("div");

        item.className = "eigen-result-item";

        item.textContent =
            `λ₁ = ${bagianReal} + ${bagianImajiner}i`;

        eigenValueResult.appendChild(item);

        const item2 = document.createElement("div");

        item2.className = "eigen-result-item";

        item2.textContent =
            `λ₂ = ${bagianReal} - ${bagianImajiner}i`;

        eigenValueResult.appendChild(item2);

        const penjelasan = document.createElement("p");

        penjelasan.className = "eigen-explanation";

        penjelasan.textContent =
            "Matriks memiliki eigenvalue kompleks. Tidak ada eigenvector real, sehingga visualisasi vektor eigen real tidak dapat ditampilkan.";

        eigenValueResult.appendChild(penjelasan);

        return;
    }

    hasil.pasangan.forEach(function (pasangan, indeks) {

        const item = document.createElement("div");

        item.className = "eigen-result-item";

        item.textContent =
            `λ${indeks + 1} = ${formatAngkaEigen(pasangan.lambda)}`;

        eigenValueResult.appendChild(item);
    });
}


// ====================================
// 9. MENAMPILKAN EIGENVECTOR
// ====================================

function tampilkanVektorEigen(hasil) {

    eigenVectorResult.innerHTML = "";

    if (hasil.kompleks) {

        eigenVectorResult.textContent =
            "Tidak terdapat eigenvector real untuk pasangan eigenvalue ini.";

        return;
    }

    hasil.pasangan.forEach(function (pasangan, indeks) {

        const judul = document.createElement("div");

        judul.className = "eigen-result-item";

        judul.textContent =
            `Untuk λ${indeks + 1} = ${formatAngkaEigen(pasangan.lambda)}`;

        eigenVectorResult.appendChild(judul);


        if (pasangan.semuaVektor) {

            const keterangan = document.createElement("p");

            keterangan.className = "eigen-explanation";

            keterangan.textContent =
                "Matriks A merupakan kelipatan matriks identitas. Semua vektor real nonnol merupakan eigenvector. Berikut dua contoh basis ruang eigennya.";

            eigenVectorResult.appendChild(keterangan);
        }

        pasangan.vektor.forEach(function (v, nomor) {

            const item = document.createElement("div");

            item.className = "eigen-result-item";

            const label =
                pasangan.semuaVektor
                    ? `Contoh eigenvector ${nomor + 1}`
                    : "Eigenvector";

            item.textContent =
                `${label}: v = (${formatAngkaEigen(v[0])}, ${formatAngkaEigen(v[1])})`;

            eigenVectorResult.appendChild(item);
        });

        if (
            pasangan.dimensiRuangEigen === 1 &&
            hasil.pasangan.length === 1
        ) {

            const keterangan = document.createElement("p");

            keterangan.className = "eigen-explanation";

            keterangan.textContent =
                "Eigenvalue memiliki multiplicity aljabar 2, sedangkan dimensi ruang eigennya 1.";

            eigenVectorResult.appendChild(keterangan);
        }
    });
}


// ====================================
// 10. VERIFIKASI AV = λv
// ====================================

function tampilkanVerifikasiEigen(hasil) {

    eigenVerificationResult.innerHTML = "";

    if (hasil.kompleks) {

        eigenVerificationResult.textContent =
            "Verifikasi vektor eigen real tidak dapat dilakukan karena eigenvalue bersifat kompleks.";

        return;
    }

    hasil.pasangan.forEach(function (pasangan, indeks) {

        const judul = document.createElement("div");

        judul.className = "eigen-result-item";

        judul.textContent =
            `Verifikasi untuk λ${indeks + 1} = ${formatAngkaEigen(pasangan.lambda)}`;

        eigenVerificationResult.appendChild(judul);


        pasangan.vektor.forEach(function (v, nomor) {

            const Av = hitungAv(hasil.A, v);

            const lambdaV = [
                pasangan.lambda * v[0],
                pasangan.lambda * v[1]
            ];

            const selisih = Math.hypot(
                Av[0] - lambdaV[0],
                Av[1] - lambdaV[1]
            );

            const skalaVerifikasi = Math.max(
                Math.hypot(Av[0], Av[1]),
                Math.hypot(lambdaV[0], lambdaV[1])
            );
            const toleransiVerifikasi = skalaVerifikasi === 0
                ? 1e-12
                : 1e-8 * skalaVerifikasi;
            const benar = selisih <= toleransiVerifikasi;

            const item = document.createElement("div");

            item.className = "eigen-result-item";

            item.textContent =
                `Av = (${formatAngkaEigen(Av[0])}, ${formatAngkaEigen(Av[1])})`;

            eigenVerificationResult.appendChild(item);

            const item2 = document.createElement("div");

            item2.className = "eigen-result-item";

            item2.textContent =
                `λv = (${formatAngkaEigen(lambdaV[0])}, ${formatAngkaEigen(lambdaV[1])})`;

            eigenVerificationResult.appendChild(item2);

            const status = document.createElement("div");

            status.className =
                benar
                    ? "eigen-status eigen-status-success"
                    : "eigen-status eigen-status-error";

            status.textContent =
                benar
                    ? "Verifikasi berhasil: Av = λv."
                    : "Verifikasi tidak sesuai. Periksa ketelitian numerik.";

            eigenVerificationResult.appendChild(status);
        });
    });
}


// ====================================
// 11. MENGATUR UKURAN CANVAS EIGEN
// ====================================

function aturUkuranCanvasEigen() {

    const ukuran = eigenCanvas.getBoundingClientRect();

    const dpr = window.devicePixelRatio || 1;

    if (ukuran.width <= 0 || ukuran.height <= 0) {
        return;
    }

    eigenCanvas.width =
        Math.round(ukuran.width * dpr);

    eigenCanvas.height =
        Math.round(ukuran.height * dpr);

    eigenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (dataEigenTerakhir) {

        gambarGrafikEigen(dataEigenTerakhir);
    }
}


// ====================================
// 12. MENGGAMBAR PANAH EIGEN
// ====================================

function gambarPanahEigen(
    context,
    pusatX,
    pusatY,
    skala,
    vektor,
    warna,
    label,
    garisPutus
) {

    const akhirX = pusatX + vektor[0] * skala;
    const akhirY = pusatY - vektor[1] * skala;

    const deltaX = akhirX - pusatX;
    const deltaY = akhirY - pusatY;

    const panjang = Math.hypot(deltaX, deltaY);

    context.strokeStyle = warna;
    context.fillStyle = warna;
    context.lineWidth = 3;

    context.setLineDash(
        garisPutus ? [7, 5] : []
    );

    if (panjang < 1) {

        context.beginPath();

        context.arc(
            pusatX,
            pusatY,
            5,
            0,
            Math.PI * 2
        );

        context.fill();

        context.setLineDash([]);

        return;
    }

    // Garis vektor
    context.beginPath();

    context.moveTo(pusatX, pusatY);
    context.lineTo(akhirX, akhirY);

    context.stroke();

    context.setLineDash([]);

    // Kepala panah
    const sudut = Math.atan2(deltaY, deltaX);
    const ukuranPanah = 11;

    context.beginPath();

    context.moveTo(akhirX, akhirY);

    context.lineTo(
        akhirX - ukuranPanah *
        Math.cos(sudut - Math.PI / 6),
        akhirY - ukuranPanah *
        Math.sin(sudut - Math.PI / 6)
    );

    context.lineTo(
        akhirX - ukuranPanah *
        Math.cos(sudut + Math.PI / 6),
        akhirY - ukuranPanah *
        Math.sin(sudut + Math.PI / 6)
    );

    context.closePath();
    context.fill();

    // Label
    context.font = "bold 13px Arial";
    context.textAlign = "left";

    context.fillText(
        label,
        akhirX + 7,
        akhirY - 7
    );
}


// ====================================
// 13. MENGGAMBAR GRAFIK EIGEN
// ====================================

function gambarGrafikEigen(hasil) {

    const ukuran = eigenCanvas.getBoundingClientRect();

    const lebar = ukuran.width;
    const tinggi = ukuran.height;

    if (lebar <= 0 || tinggi <= 0) {
        return;
    }

    eigenCtx.clearRect(0, 0, lebar, tinggi);

    if (hasil.kompleks) {

        eigenCtx.fillStyle = "#64748B";
        eigenCtx.font = "14px Arial";
        eigenCtx.textAlign = "center";

        eigenCtx.fillText(
            "Eigenvalue kompleks: tidak ada eigenvector real untuk divisualisasikan.",
            lebar / 2,
            tinggi / 2
        );

        return;
    }

    const vektorGrafik = [];

    hasil.pasangan.forEach(function (pasangan) {

        pasangan.vektor.forEach(function (v) {

            const Av = hitungAv(hasil.A, v);

            vektorGrafik.push({
                v,
                Av,
                lambda: pasangan.lambda
            });
        });
    });


    // Menentukan batas grafik berdasarkan nilai terbesar
    let nilaiTerbesar = 1;

    vektorGrafik.forEach(function (item) {

        nilaiTerbesar = Math.max(
            nilaiTerbesar,
            Math.abs(item.v[0]),
            Math.abs(item.v[1]),
            Math.abs(item.Av[0]),
            Math.abs(item.Av[1])
        );
    });

    const pusatX = lebar / 2;
    const pusatY = tinggi / 2;

    const skala = Math.min(
        (lebar / 2 - 55) / (nilaiTerbesar * 1.25),
        (tinggi / 2 - 40) / (nilaiTerbesar * 1.25)
    );

    // Grid dan sumbu menggunakan helper grafik vektor
    gambarGridVektor(
        eigenCtx,
        lebar,
        tinggi,
        pusatX,
        pusatY,
        skala
    );


    // Gambar Av dahulu agar v tetap terlihat
    vektorGrafik.forEach(function (item, indeks) {

        gambarPanahEigen(
            eigenCtx,
            pusatX,
            pusatY,
            skala,
            item.Av,
            "#E58A24",
            `Av${indeks + 1}`,
            true
        );
    });


    // Gambar vektor eigen
    vektorGrafik.forEach(function (item, indeks) {

        gambarPanahEigen(
            eigenCtx,
            pusatX,
            pusatY,
            skala,
            item.v,
            "#3979D6",
            `v${indeks + 1}`,
            false
        );
    });
}


// ====================================
// 14. MENJALANKAN SELURUH PERHITUNGAN
// ====================================

function jalankanPerhitunganEigen() {

    try {

        const A = bacaMatriksEigen();

        // Hitung eigenvalue dan eigenvector
        const hasil = hitungNilaiEigen(A);

        // Simpan hasil untuk grafik
        dataEigenTerakhir = hasil;

        // Tampilkan persamaan karakteristik
        tampilkanKarakteristik(hasil);

        // Tampilkan nilai eigen
        tampilkanNilaiEigen(hasil);

        // Tampilkan vektor eigen
        tampilkanVektorEigen(hasil);

        // Verifikasi hubungan Av = λv
        tampilkanVerifikasiEigen(hasil);

        // Gambar grafik
        aturUkuranCanvasEigen();

    } catch (error) {

        eigenCharacteristic.textContent = error.message;
        eigenValueResult.textContent = error.message;
        eigenVectorResult.textContent = error.message;
        eigenVerificationResult.textContent = error.message;
    }
}


// ====================================
// 15. EVENT LISTENER
// ====================================

document.getElementById("calculateEigen")
    .addEventListener("click", function () {

        jalankanPerhitunganEigen();
    });


// Gambar ulang ketika ukuran browser berubah
window.addEventListener(
    "resize",
    aturUkuranCanvasEigen
);


// ====================================
// 16. INISIALISASI
// ====================================

buatInputMatriksEigen();

jalankanPerhitunganEigen();

// Menggunakan matriks gabungan Simulator 2D pada modul eigen.
document.getElementById("loadSimulatorMatrixEigen").addEventListener("click", function () {
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            document.getElementById(`eigen_${i}_${j}`).value = matriksTransformasi[i][j];
        }
    }
    document.getElementById("eigenSimulatorMatrixInfo").textContent =
        "Matriks eigen diisi dari matriks gabungan Simulator 2D saat tombol ditekan.";
    jalankanPerhitunganEigen();
});


// Render awal analisis matriks transformasi.
tampilkanAnalisisTransformasi();
