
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

const matriksF = [
    [0, 1, 1, 3, 3, 1, 1, 4, 4, 0],
    [0, 0, 2, 2, 3, 3, 4, 4, 5, 5]
];

// Menyimpan semua transformasi yang diterapkan
let daftarTransformasi = [];

// Matriks hasil gabungan
let matriksTransformasi = [
    [1, 0],
    [0, 1]
];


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

    // Angka koordinat
    context.fillStyle = "#68778A";
    context.font = "12px Arial";

    for (let i = -5; i <= 10; i++) {

        if (i !== 0) {

            context.textAlign = "center";
            context.fillText(i, pusatX + i * skala, pusatY + 18);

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

    // Perbarui tampilan informasi
    tampilkanMatriksGabungan();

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
}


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

const menuNavigasi = document.querySelectorAll(
    "#mainNavigation a"
);

menuNavigasi.forEach(function (menu) {

    menu.addEventListener("click", function () {

        // Hapus status aktif dari semua menu
        menuNavigasi.forEach(function (item) {
            item.classList.remove("active");
        });

        // Aktifkan menu yang diklik
        this.classList.add("active");
    });

});
