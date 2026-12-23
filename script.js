
// ====================================
// 1. MENGAMBIL ELEMEN CANVAS
// ====================================

const canvas = document.getElementById("canvasTransformasi");
const ctx = canvas.getContext("2d");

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

function aturUkuranCanvas() {
    const ukuran = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = ukuran.width * dpr;
    canvas.height = ukuran.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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


function gambarGrid() {
    const lebar = canvas.clientWidth;
    const tinggi = canvas.clientHeight;

    const pusatX = 300;
    const pusatY = 450;

    ctx.strokeStyle = "#E5EAF1";
    ctx.lineWidth = 1;

    // Garis vertikal mengikuti titik pusat
    const minX = Math.ceil(-pusatX / skala);
    const maxX = Math.floor((lebar - pusatX) / skala);

    for (let i = minX; i <= maxX; i++) {
        const x = pusatX + i * skala;

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, tinggi);
        ctx.stroke();
    }

    // Garis horizontal mengikuti titik pusat
    const minY = Math.ceil((pusatY - tinggi) / skala);
    const maxY = Math.floor(pusatY / skala);

    for (let i = minY; i <= maxY; i++) {
        const y = pusatY - i * skala;

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(lebar, y);
        ctx.stroke();
    }
}


// ====================================
// 5. MENGGAMBAR SUMBU X DAN Y
// ====================================

function gambarSumbu() {
    const lebar = canvas.clientWidth;
    const tinggi = canvas.clientHeight;

    const pusatX = 300;
    const pusatY = 450;

    ctx.strokeStyle = "#526174";
    ctx.lineWidth = 2;

    // Sumbu X
    ctx.beginPath();
    ctx.moveTo(0, pusatY);
    ctx.lineTo(lebar, pusatY);
    ctx.stroke();

    // Sumbu Y
    ctx.beginPath();
    ctx.moveTo(pusatX, 0);
    ctx.lineTo(pusatX, tinggi);
    ctx.stroke();

    // Angka koordinat
    ctx.fillStyle = "#68778A";
    ctx.font = "12px Arial";

    for (let i = -5; i <= 10; i++) {
        if (i !== 0) {
            ctx.textAlign = "center";
            ctx.fillText(i, pusatX + i * skala, pusatY + 18);

            ctx.textAlign = "right";
            ctx.fillText(i, pusatX - 12, pusatY - i * skala + 4);
        }
    }

    // Label sumbu
    ctx.fillStyle = "#263449";
    ctx.font = "bold 14px Arial";

    ctx.textAlign = "center";
    ctx.fillText("X", lebar - 15, pusatY - 12);
    ctx.fillText("Y", pusatX + 15, 15);
    ctx.fillText("0", pusatX - 12, pusatY + 18);
}

// ====================================
// 6. MENGGAMBAR HURUF F
// ====================================



function gambarHurufF() {

    // Menggambar huruf F asli
    gambarBangun(matriksF, "#94A3B8", true);

    // Menyiapkan matriks hasil transformasi
    const hasilTransformasi = [[], []];

    for (let i = 0; i < matriksF[0].length; i++) {

        const x = matriksF[0][i];
        const y = matriksF[1][i];

        // Perkalian matriks secara manual
        const xBaru =
            matriksTransformasi[0][0] * x +
            matriksTransformasi[0][1] * y;

        const yBaru =
            matriksTransformasi[1][0] * x +
            matriksTransformasi[1][1] * y;

        // Simpan koordinat X dan Y secara terpisah
        hasilTransformasi[0].push(xBaru);
        hasilTransformasi[1].push(yBaru);
    }

    // Menggambar huruf F hasil transformasi
    gambarBangun(hasilTransformasi, "#3979D6", false);
}


// Fungsi untuk menggambar poligon
function gambarBangun(data, warna, garisPutus) {

    ctx.beginPath();

    for (let i = 0; i < data[0].length; i++) {

        const titik = keCanvas(data[0][i], data[1][i]);

        if (i === 0) {
            ctx.moveTo(titik.x, titik.y);
        } else {
            ctx.lineTo(titik.x, titik.y);
        }
    }

    ctx.closePath();

    ctx.fillStyle = garisPutus
        ? "rgba(148, 163, 184, 0.05)"
        : "rgba(57, 121, 214, 0.25)";

    ctx.fill();

    ctx.strokeStyle = warna;
    ctx.lineWidth = 3;

    if (garisPutus) {
        ctx.setLineDash([7, 5]);
    } else {
        ctx.setLineDash([]);
    }

    ctx.stroke();
    ctx.setLineDash([]);

    // Titik sudut
    for (let i = 0; i < data[0].length; i++) {

        const titik = keCanvas(data[0][i], data[1][i]);

        ctx.beginPath();
        ctx.arc(titik.x, titik.y, 4, 0, Math.PI * 2);

        ctx.fillStyle = warna;
        ctx.fill();
    }
}


// ====================================
// 7. MENJALANKAN SEMUA GAMBAR
// ====================================

function gambarKoordinat() {

    const lebar = canvas.clientWidth;
    const tinggi = canvas.clientHeight;

    ctx.clearRect(0, 0, lebar, tinggi);

    gambarGrid();
    gambarSumbu();
    gambarHurufF();
}

// ====================================
// 8. RESPONSIVE CANVAS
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