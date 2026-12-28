# MatrixLab — Simulator Transformasi Geometri 2D

Aplikasi web statis untuk proyek Aljabar Matriks, Alternatif Proyek 5: **Simulator Transformasi Geometri 2D**.

MatrixLab memodelkan titik dan bangun 2D sebagai matriks koordinat berukuran `2 × n`, kemudian menerapkan matriks transformasi `2 × 2` dan membandingkan objek sebelum serta sesudah transformasi.

## 1. Menjalankan aplikasi

Aplikasi tidak memerlukan PHP, Node.js, database, atau library matematika eksternal.

### Menggunakan VS Code Live Server

1. Ekstrak folder proyek.
2. Buka folder `Simulator-Transformasi-2D-Git` di VS Code.
3. Pasang ekstensi **Live Server** bila belum tersedia.
4. Klik kanan `index.html`, lalu pilih **Open with Live Server**.

### Menggunakan Python

Dari terminal di folder proyek, jalankan:

```bash
python -m http.server 8000
```

Kemudian buka `http://localhost:8000` di browser.

## 2. Pembagian fitur sesuai pedoman proyek

Pedoman proyek meminta pemisahan antara fitur utama (*Core Engine*) dan modul eksplorasi/validasi matematis.

### Fitur utama — Core Engine

**Simulator 2D** adalah fitur utama MatrixLab. Modul ini menyediakan:

- Bangun bawaan: huruf F, segitiga, dan persegi.
- Input 1–12 titik koordinat custom.
- Representasi koordinat sebagai matriks `2 × n`.
- Scaling, rotasi, refleksi sumbu X/Y, horizontal/vertical shear, dan matriks transformasi custom.
- Transformasi berurutan melalui perkalian matriks manual.
- Dua canvas untuk membandingkan bentuk sebelum dan sesudah transformasi.
- Zoom dan reset semua transformasi.
- Analisis `det(A)`, faktor skala luas `|det(A)|`, orientasi, rank, dan dimensi hasil transformasi.

### Modul eksplorasi / validasi matematis

- **Operasi Matriks:** penjumlahan, perkalian skalar, transpose, dan perkalian matriks.
- **Determinan & OBE:** determinan, ekspansi kofaktor, RREF, dan rank. Tombol integrasi dapat memuat matriks gabungan dari Simulator 2D.
- **SPL:** penyelesaian sistem dengan Gauss-Jordan dan klasifikasi solusi tunggal, tak hingga, atau tidak ada solusi.
- **Inverse Mapping:** menggunakan matriks transformasi gabungan untuk menyelesaikan `A x = b` dan mencari koordinat asal.
- **Ruang Vektor:** basis standar, `A e1`, `A e2`, kombinasi linier, span, kebebasan linier, dan grafik vektor.
- **Nilai & Vektor Eigen:** eigenvalue/eigenvector matriks 2×2, grafik `v` dan `Av`, serta verifikasi `Av = λv`. Tombol integrasi dapat memuat matriks gabungan Simulator 2D.

## 3. Algoritma yang diimplementasikan manual

Aplikasi tidak memanggil solver matriks instan untuk perhitungan inti. Beberapa fungsi utama:

| Algoritma | Fungsi di `script.js` | Metode |
|---|---|---|
| Perkalian matriks 2×2 | `kaliMatriks(A, B)` | Penjumlahan hasil kali baris-kolom |
| Determinan | `hitungDeterminan(matriks)` | Rumus 2×2 dan ekspansi kofaktor rekursif |
| OBE / rank | `hitungOBE(matriksInput)` | Gauss-Jordan dengan pemilihan pivot terbesar pada kolom aktif |
| SPL / inverse mapping | `hitungGaussJordanSPL(A, b)` | Eliminasi Gauss-Jordan pada matriks augmented |
| Kombinasi linier | `hitungKombinasiVektor(u, v, alpha, beta)` | Komponen `αu + βv` dihitung langsung |
| Eigenvalue 2×2 | `hitungNilaiEigen(A)` | Persamaan karakteristik kuadrat secara analitis |
| Verifikasi eigen | `hitungAv(A, v)` | Menghitung `Av` dan membandingkannya dengan `λv` |

## 4. Kasus uji

Kasus uji dan perhitungan manual ringkas tersedia di:

- `docs/VALIDASI-MANUAL.md`
- `docs/TEST-RESULTS.md`

Tidak ada dataset eksternal yang diperlukan. Proyek menggunakan koordinat bangun bawaan dan kasus uji deterministik yang dapat dimasukkan ulang.

## 5. Batasan dan asumsi

- Transformasi pada mesin utama adalah transformasi linear 2D yang berpusat di titik asal. Translasi tidak dimodelkan sebagai matriks 2×2 karena translasi bukan transformasi linear pada `R²`; perlu koordinat homogen 3×3 bila ingin menambahkannya.
- Bangun custom dibatasi hingga 12 titik agar input tetap mudah dikelola.
- Matriks transformasi utama berukuran 2×2.
- Kalkulator determinan menyediakan ordo 2×2 hingga 4×4; pedoman minimum proyek meminta matriks kecil 2×2 atau 3×3.
- OBE dan SPL dibatasi maksimal 5 baris/kolom/variabel pada antarmuka.
- Eigenvalue/eigenvector dihitung untuk matriks 2×2. Jika eigenvalue kompleks, aplikasi menampilkan nilai kompleks dan menjelaskan bahwa grafik eigenvector real tidak tersedia.
- Perhitungan menggunakan angka floating-point. Kode memakai toleransi numerik; hasil sangat kecil dapat diperlakukan sebagai nol. Tampilan angka dibulatkan, sedangkan perhitungan memakai nilai internal.
- Pada `det(A)=0`, dimensi hasil transformasi ditentukan dari rank: rank 1 berarti garis dan rank 0 berarti titik.

## 6. Struktur folder

```text
Simulator-Transformasi-2D-Git/
├── index.html
├── style.css
├── script.js
├── README.md
└── docs/
    ├── VALIDASI-MANUAL.md
    ├── TEST-RESULTS.md
    ├── LOG-PENGGUNAAN-AI.md
    ├── PEMBAGIAN-TUGAS-TEMPLATE.md
    └── NASKAH-VIDEO-DEMO.md
```

## 7. Checklist sebelum pengumpulan

- [ ] Jalankan aplikasi dari folder hasil ekstrak, bukan hanya dari folder kerja.
- [ ] Jalankan semua kasus di `docs/VALIDASI-MANUAL.md` dan simpan screenshot hasil.
- [ ] Isi nama/NIM anggota dan kontribusi sebenarnya pada dokumen pembagian tugas.
- [ ] Lengkapi log penggunaan AI dan lampirkan screenshot prompt/jawaban sesuai instruksi dosen.
- [ ] Susun laporan akhir menggunakan template PA/KP resmi Prodi TI PCR.
- [ ] Buat video demo vertikal 9:16, 1080×1920, durasi 2:30–3:00 menit.
- [ ] Pastikan tautan YouTube Shorts dan seluruh berkas tercantum dalam laporan.

## 8. Lisensi dan atribusi

Proyek ini merupakan tugas pembelajaran. Cantumkan dosen, anggota kelompok, sumber pustaka, serta kontribusi masing-masing anggota pada laporan akhir sesuai kondisi sebenarnya.
