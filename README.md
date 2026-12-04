# Dipatung — Kalkulator Patungan

Website untuk membagi tagihan makan bareng: rata, per porsi, atau per item. Service charge, pajak, diskon, ongkir, dan pembulatan ikut dihitung. Hasilnya bisa disalin sebagai ringkasan untuk grup WhatsApp.

## Isi folder
- `index.html`: seluruh halaman (tampilan dan logika)
- `struk.js`: pembaca struk, mengubah teks hasil scan menjadi daftar item, service, pajak, dan diskon. Pembacaan foto memakai Tesseract.js yang dimuat dari CDN saat pertama kali scan.
- `manifest.webmanifest`, `icon*.png`, `icon.svg`: ikon dan dukungan "Tambahkan ke layar utama"
- `netlify.toml`: pengaturan Netlify (tanpa proses build, folder ini langsung dipublikasikan)

## Cara ikut mengubah
1. Ubah `index.html`.
2. Buka filenya langsung di browser untuk mencoba.
3. Commit lalu push ke `main`. Netlify otomatis memperbarui situs.
