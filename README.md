# Proscoop — Prototipe Web Interaktif (MVP)

Prototipe *mobile-first* katalog & pre-order WhatsApp untuk proyek UAS **Technopreneurship (SIM124301) — Kelas B**, Program Studi S1 Sistem Informasi, FIK UPN “Veteran” Jakarta (2026).

## Fitur Utama
- **Katalog Varian MVP & Paket:** Tempe Choco-Banana (100 ml), Susu Kedelai Matcha Bebas Laktosa (100 ml), Paket Bundling 3 Cup, Langganan Mingguan 5 Cup, dan tanda minat *Fase 2* (Dada Ayam Salted Caramel).
- **Modal Detail & Komposisi:** Menampilkan estimasi protein (`~10–12 g*`), komposisi bahan lokal, status laktosa, dan catatan uji lab menyusul.
- **Keranjang & Pre-Order WhatsApp Otomatis:** Menghitung total harga & kuota batch (50 cup), membuat pratinjau pesan, menyalin teks, dan membuka link `wa.me` tanpa komisi platform.
- **Perbandingan Kompetitor & Persona:** Tabel perbandingan interaktif + switcher persona (Rizky & Dinda).
- **Hub QR Kemasan (3 Tab):**
  1. *Form Uji Rasa (Blind Taste Test)* dengan rekap KPI otomatis (rata-rata skor & % aroma tempe tersamarkan) + **Ekspor CSV**.
  2. *Kartu Loyalitas Digital* (5 stempel → klaim 1 cup gratis via WA).
  3. *Voting & Usul Varian Rasa Baru* dari komunitas.
- **Preview & Cetak Stiker Kemasan 100 ml (Monokrom):** Sesuai rancangan MVP (bisa langsung di-print).
- **SEO Dasar:** Meta tags, Open Graph, struktur heading semantik, dan *JSON-LD structured data*.

## Cara Ganti Foto Produk Asli (Saat Sudah Ada)
Cukup timpa file di folder `assets/` dengan nama yang sama:
- `assets/hero-cup.png` — foto hero cup utama (rasio kotak 1:1)
- `assets/varian-choco-banana.png` — foto varian Tempe Choco-Banana
- `assets/varian-matcha.png` — foto varian Susu Kedelai Matcha

*(Saat ini memakai crop contoh dari Pitch Deck Canva Proscoop.)*

## Cara Ganti Nomor WhatsApp Business
Buka `app.js` baris 6, lalu ganti:
```js
const WA_NUMBER = '6281298341644'; // nomor WA Proscoop (+62 812-9834-1644)
```

## Cara Deploy Gratis (1 Menit)
Karena murni HTML + CSS + JS statis (tanpa build step), tinggal pilih salah satu:
1. **Netlify Drop:** drag-and-drop folder `proscoop-web` ke `https://app.netlify.com/drop` → langsung dapat link HTTPS.
2. **Vercel / GitHub Pages:** upload folder ini ke repo GitHub → aktifkan GitHub Pages / import ke Vercel.
