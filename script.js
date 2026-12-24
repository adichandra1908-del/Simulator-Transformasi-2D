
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
                Number(matriks[i][j].toFixed(6));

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

    const hasil = Number(nilai.toFixed(6));

    return Object.is(hasil, -0) ? "0" : String(hasil);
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

        proses = `
            <p><strong>Rumus determinan 2 × 2:</strong></p>

            <p>
                det(A) = (a × d) - (b × c)
            </p>

            <p>
                det(A) =
                (${a} × ${d}) -
                (${b} × ${c})
            </p>

            <p>
                det(A) =
                ${formatDeterminan(a * d)} -
                ${formatDeterminan(b * c)}
            </p>
        `;

    } else {

        const daftarMinor = [];

        let ekspansi = [];

        for (let j = 0; j < ordo; j++) {

            const minor = buatMinorDeterminan(
                matriks,
                0,
                j
            );

            const nilaiMinor = hitungDeterminan(minor);

            const tanda = j % 2 === 0 ? "+" : "-";

            ekspansi.push(
                `(${matriks[0][j]} × ${formatDeterminan(nilaiMinor)})`
            );

            daftarMinor.push(`
                <p>
                    <strong>Minor M₁${j + 1}:</strong>
                    det(M₁${j + 1}) =
                    ${formatDeterminan(nilaiMinor)}
                </p>
            `);

            // Menampilkan perhitungan minor 2 × 2
            if (minor.length === 2) {

                const nilai =
                    `(${minor[0][0]} × ${minor[1][1]}) - ` +
                    `(${minor[0][1]} × ${minor[1][0]})`;

                daftarMinor.push(`
                    <p class="det-explanation">
                        = ${nilai} =
                        ${formatDeterminan(nilaiMinor)}
                    </p>
                `);
            }
        }

        proses = `
            <p>
                <strong>Metode ekspansi kofaktor baris pertama:</strong>
            </p>

            <p>
                det(A) =
                ${ekspansi.map((item, index) =>
                    index === 0
                        ? item
                        : (index % 2 === 0 ? " + " : " - ") +
                          item.replace(/^\(/, "").replace(/\)$/, "")
                ).join("")}
            </p>

            <p><strong>Nilai determinan minor:</strong></p>

            ${daftarMinor.join("")}
        `;
    }

    hasilDeterminan.innerHTML = `
        ${proses}

        <hr>

        <p>
            <strong>Hasil akhir:</strong>
        </p>

        <p class="det-value">
            det(A) = ${formatDeterminan(hasil)}
        </p>
    `;
}


// ====================================
// 7. MENAMPILKAN STATUS MATRIKS
// ====================================

function tampilkanStatusDeterminan(hasil) {

    const status = document.createElement("p");

    status.className = "det-status";

    const toleransi = 1e-10;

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

        const matriks = bacaMatriksDeterminan();

        const hasil = hitungDeterminan(matriks);

        tampilkanProsesDeterminan(matriks, hasil);

        tampilkanStatusDeterminan(hasil);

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



// ====================================
// MODUL OPERASI BARIS ELEMENTER (OBE)
// METODE GAUSS-JORDAN
// ====================================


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

    if (Math.abs(nilai) < OBE_EPSILON) {
        return "0";
    }

    const hasil = Number(nilai.toFixed(6));

    return String(hasil);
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
            Math.abs(matriks[barisTerbaik][kolom]) <
            OBE_EPSILON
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

                if (Math.abs(matriks[barisPivot][j]) < OBE_EPSILON) {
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

            if (Math.abs(faktor) < OBE_EPSILON) {
                matriks[i][kolom] = 0;
                continue;
            }

            for (let j = 0; j < jumlahKolom; j++) {

                matriks[i][j] -=
                    faktor * matriks[barisPivot][j];

                if (Math.abs(matriks[i][j]) < OBE_EPSILON) {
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

    if (Math.abs(nilai) < SPL_EPSILON) {
        return "0";
    }

    const hasil = Number(nilai.toFixed(6));

    return String(hasil);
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
            Math.abs(matriks[barisTerbaik][kolom]) <
            SPL_EPSILON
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
                    Math.abs(matriks[barisPivot][j]) <
                    SPL_EPSILON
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

            if (Math.abs(faktor) < SPL_EPSILON) {
                matriks[i][kolom] = 0;
                continue;
            }

            for (let j = 0; j <= jumlahVariabel; j++) {

                matriks[i][j] -=
                    faktor * matriks[barisPivot][j];

                if (
                    Math.abs(matriks[i][j]) <
                    SPL_EPSILON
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

            if (Math.abs(matriks[i][j]) < SPL_EPSILON) {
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

            if (Math.abs(matriks[i][j]) >= SPL_EPSILON) {
                semuaKoefisienNol = false;
                break;
            }
        }

        if (
            semuaKoefisienNol &&
            Math.abs(matriks[i][jumlahVariabel]) >= SPL_EPSILON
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

    const input = document.getElementById(id);

    if (!input || input.value.trim() === "") {
        throw new Error(`Input ${id} belum diisi.`);
    }

    const nilai = Number(input.value);

    if (!Number.isFinite(nilai)) {
        throw new Error(`Input ${id} harus berupa angka yang valid.`);
    }

    return nilai;
}


// ====================================
// 2. FORMAT ANGKA VEKTOR
// ====================================

function formatAngkaVektor(nilai) {

    if (Math.abs(nilai) < VEKTOR_EPSILON) {
        return "0";
    }

    return String(Number(nilai.toFixed(6)));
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

    const batas =
        VEKTOR_EPSILON *
        Math.max(
            1,
            Math.abs(u[0] * v[1]) +
            Math.abs(u[1] * v[0])
        );

    const uNol =
        Math.abs(u[0]) < VEKTOR_EPSILON &&
        Math.abs(u[1]) < VEKTOR_EPSILON;

    const vNol =
        Math.abs(v[0]) < VEKTOR_EPSILON &&
        Math.abs(v[1]) < VEKTOR_EPSILON;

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
