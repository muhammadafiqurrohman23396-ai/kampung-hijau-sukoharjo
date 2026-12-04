/*
  Isi halaman Kabar Kampung (/kabar). Semua fiktif.
  jenis   : 'program' | 'pencapaian' | 'umkm'  (menentukan tab & pil filter)
  label   : kategori kecil berwarna hijau di kartu
  foto    : foto khusus (boleh belum ada) → cadangan → latar warna sementara
  Nomor WhatsApp UMKM adalah CONTOH (berakhiran 0000-an), ganti sebelum dipakai.

  Foto kabar-* dan umkm-* diambil dari Unsplash (lisensi Unsplash, bebas dipakai tanpa izin).
  ID foto: bank-sampah 1778372670019, urban-farming 1759692071961, ronda-digital 1589935447067,
  kerja-bakti 1674484356491, posyandu 1623658045230, taman-baca 1589104760192,
  juara-kampung-hijau 1637635753380, proklim 1598335624134, tangguh-bencana 1774599730994,
  kampung-literasi 1542810634, sipewa 1620856902651, catering 1707999251954,
  kue-basah 1738225734433, jahit 1728939254912, laundry 1635274605638,
  sambal 1524593410820, ecobrick 1557044353.
*/

export const artikelKabar = [
  /* ========================= PROGRAM ========================= */
  {
    slug: 'bank-sampah-resik-barokah',
    jenis: 'program',
    label: 'Lingkungan',
    tanggal: '2026-10-18',
    menit: 5,
    judul: 'Bank Sampah Resik Barokah: sampah jadi tabungan warga',
    ringkas: 'Setiap Sabtu pagi, warga menimbang sampah terpilah dan saldonya bisa ditukar sembako atau untuk bayar iuran.',
    foto: '/img/kabar-bank-sampah.jpg',
    cadangan: '/img/nilai-resik.jpg',
    isi: [
      'Bank Sampah Resik Barokah berdiri sejak 2019 di RT 05. Awalnya hanya lima keluarga yang rutin menyetor botol plastik dan kardus, kini hampir seluruh RT ikut menabung.',
      'Sampah ditimbang dan dicatat di buku tabungan masing-masing keluarga. Saldo bisa ditukar dengan beras, minyak goreng, atau dipakai untuk membayar iuran bulanan RW.',
      'Sepanjang 2026, bank sampah berhasil mengolah sekitar 1,2 ton sampah. Hasil penjualannya juga membiayai perawatan kebun gang dan beasiswa kecil untuk anak kampung.',
    ],
  },
  {
    slug: 'urban-farming-gang',
    jenis: 'program',
    label: 'Ketahanan Pangan',
    tanggal: '2026-09-27',
    menit: 4,
    judul: 'Urban farming gang: cabai dan kangkung dari depan rumah',
    ringkas: 'Gerakan satu rumah sepuluh pot berkembang jadi kebun gang dan kebun hidroponik yang hasilnya dinikmati bersama.',
    foto: '/img/kabar-urban-farming.jpg',
    cadangan: '/img/nilai-guyub.jpg',
    isi: [
      'Sejak 2012, ibu-ibu PKK mengajak setiap rumah merawat sepuluh pot tanaman. Gang yang dulu gersang kini rimbun oleh cabai, kangkung, tomat, dan tanaman obat keluarga.',
      'Di RT 08, warga membangun kebun hidroponik sederhana dari pipa bekas. Panennya dijual murah ke warga sendiri, dan sebagian dibagikan ke lansia.',
      'Kebun gang juga menjadi tempat belajar anak-anak tentang menanam, menyiram, dan memilah sampah organik untuk kompos.',
    ],
  },
  {
    slug: 'ronda-digital',
    jenis: 'program',
    label: 'Keamanan',
    tanggal: '2026-09-05',
    menit: 3,
    judul: 'Ronda digital: jadwal jaga dan CCTV dalam satu grup',
    ringkas: 'Bapak-bapak tetap ronda bergiliran, kini dibantu 12 titik CCTV yang bisa dipantau bersama lewat ponsel.',
    foto: '/img/kabar-ronda-digital.jpg',
    cadangan: '/img/nilai-aman.jpg',
    isi: [
      'Ronda malam tetap jadi tradisi RW 05. Bedanya, jadwal jaga kini dibagikan lewat grup warga sehingga tidak ada lagi pos kamling yang kosong.',
      'Dua belas titik CCTV dipasang di mulut gang dan sudut rawan. Petugas ronda dan pengurus keamanan bisa memantau rekamannya bersama.',
      'Sejak program ini berjalan, laporan kehilangan sepeda motor di wilayah RW 05 turun drastis.',
    ],
  },
  {
    slug: 'kerja-bakti-minggu-pagi',
    jenis: 'program',
    label: 'Gotong Royong',
    tanggal: '2026-08-16',
    menit: 3,
    judul: 'Kerja bakti Minggu pagi, dua minggu sekali',
    ringkas: 'Membersihkan saluran, merapikan tanaman, dan mengecat gapura. Selesai kerja bakti, ditutup sarapan bersama.',
    foto: '/img/kabar-kerja-bakti.jpg',
    cadangan: '/img/nilai-guyub.jpg',
    isi: [
      'Kerja bakti dilakukan setiap dua minggu sekali di hari Minggu pukul enam pagi. Setiap RT bergiliran menjadi koordinator.',
      'Fokus utamanya membersihkan saluran air agar gang tidak tergenang saat musim hujan, lalu merapikan tanaman dan fasilitas umum.',
      'Tahun ini warga sudah 48 kali kerja bakti bersama. Kegiatan ini juga jadi ajang warga baru berkenalan dengan tetangga.',
    ],
  },
  {
    slug: 'posyandu-lansia-balita',
    jenis: 'program',
    label: 'Kesehatan',
    tanggal: '2026-07-10',
    menit: 4,
    judul: 'Posyandu Melati untuk balita dan lansia',
    ringkas: 'Setiap tanggal 10, kader Posyandu Melati menimbang balita dan memeriksa tekanan darah warga lansia.',
    foto: '/img/kabar-posyandu.jpg',
    cadangan: '/img/nilai-digital.jpg',
    isi: [
      'Posyandu Melati di RT 07 buka setiap tanggal 10. Kader kesehatan menimbang balita, mencatat tumbuh kembang, dan memberikan makanan tambahan.',
      'Di sesi lansia, warga diperiksa tekanan darah dan gula darahnya, lalu diajak senam ringan bersama.',
      'Kader juga mengunjungi rumah warga lansia yang sulit berjalan, supaya tidak ada yang terlewat.',
    ],
  },
  {
    slug: 'taman-baca-pojok-ilmu',
    jenis: 'program',
    label: 'Pendidikan',
    tanggal: '2026-06-21',
    menit: 3,
    judul: 'Taman Baca Pojok Ilmu buka setiap sore',
    ringkas: 'Ratusan buku sumbangan warga dan relawan Karang Taruna yang menemani anak-anak belajar sepulang sekolah.',
    foto: '/img/kabar-taman-baca.jpg',
    isi: [
      'Taman Baca Pojok Ilmu menempati satu ruangan kecil di RT 02. Koleksinya berasal dari sumbangan warga dan donatur.',
      'Setiap sore, relawan Karang Taruna "Arek Hijau" menemani anak-anak membaca dan mengerjakan PR.',
      'Sebulan sekali ada kegiatan mendongeng dan lomba menggambar untuk anak-anak kampung.',
    ],
  },

  /* ======================= PENCAPAIAN ======================= */
  {
    slug: 'juara-kampung-hijau-2023',
    jenis: 'pencapaian',
    label: 'Tingkat Kota',
    tanggal: '2023-11-20',
    menit: 4,
    judul: 'Juara 1 Lomba Kampung Hijau tingkat Kota Surabaya',
    ringkas: 'Penghargaan yang membuat julukan "Kampung Hijau Sukoharjo" melekat hingga sekarang.',
    foto: '/img/kabar-juara-kampung-hijau.jpg',
    isi: [
      'Pada 2023, RW 05 meraih Juara 1 Lomba Kampung Hijau tingkat Kota Surabaya. Juri menilai kebersihan gang, jumlah tanaman, pengelolaan sampah, dan partisipasi warga.',
      'Kemenangan ini lahir dari kebiasaan kecil yang dijalankan bertahun-tahun: satu rumah sepuluh pot, kerja bakti rutin, dan bank sampah.',
      'Sejak itu, warga sepakat memakai nama "Kampung Hijau Sukoharjo" sebagai identitas kampung.',
    ],
  },
  {
    slug: 'kampung-proklim-utama-2024',
    jenis: 'pencapaian',
    label: 'Program Kampung Iklim',
    tanggal: '2024-10-02',
    menit: 3,
    judul: 'Ditetapkan sebagai Kampung Proklim Utama',
    ringkas: 'Diberikan atas aksi warga dalam mengurangi sampah, menanam pohon, dan menampung air hujan.',
    foto: '/img/kabar-proklim.jpg',
    isi: [
      'Program Kampung Iklim (Proklim) memberi penghargaan pada wilayah yang aktif melakukan adaptasi dan mitigasi perubahan iklim.',
      'RW 05 dinilai berhasil lewat bank sampah, kebun gang, sumur resapan, dan penampungan air hujan di beberapa rumah.',
      'Predikat Proklim Utama menjadi penyemangat warga untuk terus menjaga lingkungan.',
    ],
  },
  {
    slug: 'kampung-tangguh-bencana',
    jenis: 'pencapaian',
    label: 'Tingkat Kecamatan',
    tanggal: '2024-04-15',
    menit: 3,
    judul: 'Kampung Tangguh Bencana tingkat Kecamatan Sukoharjo',
    ringkas: 'Warga dilatih menghadapi banjir dan kebakaran, lengkap dengan jalur evakuasi dan posko darurat.',
    foto: '/img/kabar-tangguh-bencana.jpg',
    isi: [
      'Bersama Linmas dan relawan, warga RW 05 mengikuti pelatihan penanganan banjir dan kebakaran.',
      'Jalur evakuasi dipasang di setiap RT, dan balai RW disiapkan sebagai posko darurat lengkap dengan perlengkapan P3K.',
      'Hasilnya, RW 05 ditetapkan sebagai Kampung Tangguh Bencana tingkat kecamatan.',
    ],
  },
  {
    slug: 'kampung-literasi-terbaik-2025',
    jenis: 'pencapaian',
    label: 'Literasi',
    tanggal: '2025-09-08',
    menit: 3,
    judul: 'Taman Baca Pojok Ilmu jadi Kampung Literasi Terbaik',
    ringkas: 'Diraih berkat kegiatan membaca rutin, mendongeng, dan koleksi buku yang terus bertambah.',
    foto: '/img/kabar-kampung-literasi.jpg',
    isi: [
      'Penghargaan Kampung Literasi Terbaik 2025 diberikan atas konsistensi Taman Baca Pojok Ilmu menemani anak-anak belajar.',
      'Koleksi bukunya kini lebih dari 600 judul, dan relawan bergiliran membuka taman baca setiap sore.',
    ],
  },
  {
    slug: 'rintisan-kampung-digital-2026',
    jenis: 'pencapaian',
    label: 'Digital',
    tanggal: '2026-08-30',
    menit: 4,
    judul: 'Rintisan Kampung Digital lewat peluncuran SIPEWA',
    ringkas: 'Pengaduan warga kini tercatat, terlacak, dan bisa dipantau bersama hanya dari ponsel.',
    foto: '/img/kabar-sipewa.jpg',
    cadangan: '/img/nilai-digital.jpg',
    isi: [
      'Pada 2026, RW 05 meluncurkan SIPEWA (Sistem Informasi Pengaduan Warga). Warga bisa melaporkan jalan rusak, lampu mati, atau saluran mampet langsung dari ponsel.',
      'Setiap laporan diteruskan ke pengurus RT, lalu ke RW bila perlu, dan statusnya bisa dipantau sampai selesai.',
      'Langkah ini membuat RW 05 tercatat sebagai rintisan kampung digital di Kecamatan Sukoharjo.',
    ],
  },

  /* ========================== UMKM ========================== */
  { slug: 'catering-bu-sri', jenis: 'umkm', label: 'Kuliner', rt: 'RT 03', judul: 'Catering Bu Sri', ringkas: 'Nasi kotak, tumpeng, dan jajanan pasar untuk hajatan maupun rapat. Pesan sehari sebelumnya.', wa: '6281200000301', foto: '/img/umkm-catering.jpg' },
  { slug: 'kue-basah-mbak-ning', jenis: 'umkm', label: 'Kuliner', rt: 'RT 02', judul: 'Kue Basah Mbak Ning', ringkas: 'Klepon, lemper, dan kue lapis buatan rumah. Tersedia setiap pagi di depan rumah.', wa: '6281200000302', foto: '/img/umkm-kue-basah.jpg' },
  { slug: 'jahit-permak-pak-min', jenis: 'umkm', label: 'Jasa', rt: 'RT 04', judul: 'Jahit Permak Pak Min', ringkas: 'Permak celana, ganti resleting, dan jahit seragam sekolah. Bisa ditunggu.', wa: '6281200000303', foto: '/img/umkm-jahit.jpg' },
  { slug: 'laundry-resik', jenis: 'umkm', label: 'Jasa', rt: 'RT 06', judul: 'Laundry Resik', ringkas: 'Cuci kering setrika kiloan, selesai dalam dua hari. Bisa antar-jemput di dalam RW.', wa: '6281200000304', foto: '/img/umkm-laundry.jpg' },
  { slug: 'sambal-ijo-arek-hijau', jenis: 'umkm', label: 'Produk', rt: 'RT 08', judul: 'Sambal Ijo Arek Hijau', ringkas: 'Sambal cabai hijau dari kebun gang sendiri. Dikemas botol, tahan seminggu.', wa: '6281200000305', foto: '/img/umkm-sambal.jpg' },
  { slug: 'kerajinan-ecobrick', jenis: 'umkm', label: 'Produk', rt: 'RT 05', judul: 'Kerajinan Ecobrick', ringkas: 'Kursi, meja kecil, dan pot dari botol plastik padat. Hasil kreasi warga bank sampah.', wa: '6281200000306', foto: '/img/umkm-ecobrick.jpg' },
]

export const cariArtikel = (slug) => artikelKabar.find((a) => a.slug === slug)

export const formatTanggal = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
