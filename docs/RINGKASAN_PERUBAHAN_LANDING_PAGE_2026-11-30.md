# Ringkasan Perubahan Landing Page (30 November 2026)

Dokumen ini merangkum seluruh perubahan pada landing page **nook & cake** yang dilakukan pada tanggal **30 November 2026** (berdasarkan riwayat commit `681d7db` hingga `0482d62`).

---

## 1. Menu Baru: The Ube Basque
- Menambahkan produk bento baru **The Ube Basque** (`id: "prod-ube-basque"`, `sku: "CAKE-UBE-BASQUE-10CM"`) dengan harga **Rp 45.000** (ukuran `10 cm`, porsi `1 - 2 Orang`) di `src/data/catalogData.ts`.
- Menambahkan foto produk baru `public/products/bento-ube.webp` (`1000x750`, format WebP) yang menampilkan layer ube dan cheesecake dalam kemasan bento box bagasse.
- Menyesuaikan grid katalog pada `src/components/catalog/CakeCatalog.tsx` menjadi `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` agar tampilan 5 kartu menu tetap seimbang.

## 2. Opsi Pilihan Base pada Setiap Kartu Katalog
- Menambahkan tipe `BaseOption` (`'none' | 'brownies' | 'ube'`) dan `BASE_OPTION_LABELS` di `src/types/catalog.ts`, serta properti opsional `availableBaseOptions`, `defaultBaseOption`, dan `baseOption` pada `CartItem`.
- Menambahkan bagian **Pilihan Base** pada `src/components/catalog/CakeCard.tsx`:
  - **The Ube Basque**: menyediakan 3 opsi (`None`, `Brownies`, `Ube`), default `Ube`.
  - **Menu lainnya**: menyediakan 2 opsi (`Brownies`, `None`), default `Brownies` untuk varian `BENTO` dan `None` untuk varian `WHOLE`.
- Memperbarui `src/store/useCartStore.ts` agar `baseOption` ikut menjadi bagian dari `cartItemId`, sehingga item dengan pilihan base berbeda tercatat sebagai entri terpisah di keranjang.

## 3. Modal Pengumuman Interaktif (2 Slide)
- Menambahkan `PriceAnnouncementModal` di `src/app/page.tsx` dan mengembangkannya menjadi carousel interaktif 2 slide di `src/components/showcase/PriceAnnouncementModal.tsx`:
  - **Slide 1 — Menu Baru**: Memperkenalkan **The Ube Basque** (`Rp 45.000`) beserta pilihan base `None · Brownies · Ube` menggunakan gambar `public/products/bento-ube.webp`.
  - **Slide 2 — Info Harga**: Menginformasikan pembaruan bahan & packaging Bento Cake dengan penyesuaian harga `+Rp 5.000` menggunakan gambar `public/images/bento-price-notice.jpg`.
- Fitur interaksi yang ditambahkan:
  - Dukungan geser/swipe horizontal (`drag="x"` dengan `touch-pan-y`).
  - Tombol navigasi `<` dan `>` di sisi kiri dan kanan luar kartu modal pada layar desktop/tablet.
  - Bar keterangan **`← Geser untuk info lainnya →`** dan dot indicator (`tablist`) di bagian bawah luar kartu modal, serta navigasi keyboard (`ArrowLeft`, `ArrowRight`, `Escape`).

## 4. Perbaikan Layout Mobile
- Menambahkan `overflow-x-clip` pada `<main>` di `src/app/page.tsx` untuk mencegah horizontal overflow pada layar kecil.
- Pada `src/components/showcase/PriceAnnouncementModal.tsx`:
  - Men-pin footer tombol aksi (**Oke, siap** & **Lihat Menu**) di bagian bawah modal dengan layout `grid-cols-2` di mobile agar selalu terlihat dan mudah ditekan.
  - Menambahkan `overflow-x-hidden` pada area konten modal dan `touch-pan-y` pada area swipe agar scroll vertikal tetap lancar.
- Pada `src/components/catalog/CakeCard.tsx`:
  - Menyesuaikan padding, ukuran ikon, dan teks (`text-[11px] sm:text-xs`) pada tombol **Pilihan Base** agar 3 opsi (`None`, `Brownies`, `Ube`) tidak terpotong di layar mobile sempit.

## 5. Perbaikan Checkout & Template Pesan WhatsApp
Di `src/components/checkout/CartDrawer.tsx`:
- Menambahkan pemilih **Metode Pengambilan** (**Kirim Kurir** / **Ambil Sendiri**).
- Mengubah tombol **Pesan via WhatsApp ↗** menjadi tautan native `<a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">` dan menambahkan `data-vaul-no-drag` pada `.drawer-footer` agar tidak terhalang popup blocker atau gesture drag drawer.
- Memperbaiki validasi **Nama Pemesan** dengan `scrollIntoView({ behavior: "smooth", block: "center" })`, `.focus()`, serta pesan peringatan langsung di atas tombol WhatsApp.
- Memperbarui template pesan WhatsApp (`getOrderSummaryText`) dengan format bold/bullet yang lebih rapi, menampilkan nama pemesan, metode pengambilan, detail tiap item (`Base`, `Saus`, `Ucapan`), dan total produk.

## 6. Pembaruan Visual Hero 3D
- Memperbarui shader dan engine 3D pada `src/components/hero/shaders/cheesecakeShaders.ts` dan `src/components/hero/three/ThreeCheesecakeEngine.ts` (commit `681d7db`).

---

## Ringkasan Commit (30 November 2026)
| Commit | Pesan Commit |
| :--- | :--- |
| `0482d62` | `Fix checkout flow, WhatsApp template, and WhatsApp button` |
| `9c367e9` | `Update home page, CakeCard, PriceAnnouncementModal, and catalogData` |
| `80d94f7` | `Add bento-ube product and update catalog, cart, and finance` |
| `44a9dfa` | `Update PriceAnnouncementModal` |
| `068a24b` | `Update PriceAnnouncementModal` |
| `681d7db` | `Add admin PWA, price announcement modal, and catalog/cart updates` |
