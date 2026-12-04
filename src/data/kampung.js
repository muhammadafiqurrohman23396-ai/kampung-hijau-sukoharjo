/*
  KONTEN FIKTIF: Kampung Hijau Sukoharjo, RW 05.
  Semua teks di website diambil dari file ini. Ubah di sini, tampilan ikut berubah.
  Catatan: nomor telepon RT/RW/UMKM adalah CONTOH (berakhiran 0000), ganti sebelum dipakai.
*/

export const identitas = {
  nama: 'Kampung Hijau Sukoharjo',
  namaPendek: 'Kampung Hijau',
  rw: 'RW 05',
  kelurahan: 'Kelurahan Sukoharjo',
  kecamatan: 'Kecamatan Sukoharjo',
  kota: 'Surabaya',
  jumlahRT: 8,
  alamatBalai: 'Balai RW 05, Gang Hijau III No. 1, Sukoharjo, Surabaya',
  jamLayanan: 'Senin-Jumat 16.00-20.00 · Sabtu 08.00-12.00',
  nilai: ['Guyub', 'Resik', 'Aman', 'Melek Digital'],
}

export const loader = {
  label: 'Sugeng rawuh',
  subLabel: 'Kampung Hijau · RW 05',
}

// Menu utama di header (menempel di atas semua halaman)
export const navigasi = [
  { label: 'Tentang', to: '/tentang' },
  { label: 'Kabar', to: '/kabar' },
  { label: 'Pengurus', to: '/pengurus' },
  { label: 'Hubungi', to: '/hubungi' },
]

export const hero = {
  judul: ['Satu Desa,', 'Satu Suara'],
  subjudul: 'Kampung Hijau Sukoharjo, RW 05. Guyub dalam kegiatan, sigap dalam laporan.',
  ctaUtama: { label: 'Ajukan Pengaduan', href: '/masuk' },
  ctaHeader: { label: 'Lapor Warga', href: '/masuk' },
  video: {
    desktop: '/video/hero.mp4',
    mobile: '/video/hero-mobile.mp4',
    poster: '/video/hero-poster.webp',
  },
}

export const kataWarga = [
  { kutipan: 'Lampu gang mati, dilaporkan malam, besok sore sudah nyala.', nama: 'Bu Sri', rt: 'RT 03' },
  { kutipan: 'Anak-anak sekarang ikut nyiram tanaman tiap Minggu pagi.', nama: 'Pak Darmo', rt: 'RT 01' },
  { kutipan: 'Lapor saluran mampet nggak perlu nunggu rapat RT lagi.', nama: 'Mas Yoga', rt: 'RT 06' },
  { kutipan: 'Posyandu lansianya rutin, saya jadi ada teman ngobrol.', nama: 'Mbah Tini', rt: 'RT 08' },
  { kutipan: 'Kas RW bisa dicek siapa saja. Jadi tenang bayar iuran.', nama: 'Bu Ratna', rt: 'RT 05' },
]

// Empat nilai kampung, masing-masing dengan bukti nyata (dipakai di bagian 02)
export const nilaiKampung = [
  { kata: 'Guyub', kalimat: 'Rukun dan saling bantu, dari hajatan sampai musibah.', arti: 'Rukun dan saling bantu, dari hajatan sampai musibah. Keputusan kampung diambil lewat musyawarah di balai RW.', angka: 48, akhiran: '×', buktiLabel: 'kerja bakti bareng tahun ini', foto: '/img/nilai-guyub.jpg', video: '/video/nilai-guyub.mp4' },
  { kata: 'Resik', kalimat: 'Bersih dari depan rumah sampai ujung saluran.', arti: 'Bersih dari depan rumah sampai ujung saluran. Sampah dipilah, ditabung, dan diolah kembali.', angka: 1.2, desimal: 1, akhiran: ' ton', buktiLabel: 'sampah didaur ulang', foto: '/img/nilai-resik.jpg', video: '/video/nilai-resik.mp4' },
  { kata: 'Aman', kalimat: 'Saling jaga, siang maupun malam.', arti: 'Saling jaga siang maupun malam. Ronda bergilir dibantu kamera yang dipantau bersama.', angka: 12, buktiLabel: 'titik CCTV + ronda bergilir', foto: '/img/nilai-aman.jpg', video: '/video/nilai-aman.mp4' },
  { kata: 'Melek Digital', kalimat: 'Semua warga bisa melapor cukup dari HP.', arti: 'Semua warga, termasuk yang sepuh, bisa melapor cukup dari HP dan memantau tindak lanjutnya.', angka: 312, buktiLabel: 'laporan beres lewat SIPEWA', foto: '/img/nilai-digital.jpg', video: '/video/nilai-digital.mp4' },
]

export const sambutan = {
  judul: 'Sugeng rawuh di Kampung Hijau',
  nama: 'H. Bambang Suryanto',
  jabatan: 'Ketua RW 05 · Periode 2024-2029',
  foto: '/img/ketua-rw.jpg',
  fotoAlt: 'H. Bambang Suryanto, Ketua RW 05, berdiri di gang hijau yang dipenuhi pot tanaman, mengenakan kemeja batik dan peci hitam',
  lokasiFoto: 'Gang Hijau III, RT 03',
  kutipan:
    'Kampung ini tumbuh karena warganya mau saling dengar. Lewat SIPEWA, setiap keluhan, sekecil apa pun, punya jalur yang jelas dan bisa dipantau bersama.',
  paragraf: [
    'Sugeng rawuh di Kampung Hijau Sukoharjo. Dari gang-gang sempit yang dulu langganan banjir, kita belajar bahwa perubahan dimulai dari kebiasaan kecil: menanam satu pot, menyapu depan rumah, dan berani menyampaikan masalah.',
    'Website ini adalah rumah digital kita bersama, tempat mengenal kampung, mengikuti kegiatan, dan menyampaikan pengaduan dengan cara yang tertib dan terbuka.',
  ],
}

// Empat zaman untuk bagian Sejarah. 'tokoh' menentukan bawaan si stickman.
export const sejarah = [
  {
    tahun: '1952',
    judul: 'Rawa dan tambak',
    isi: 'Wilayah ini masih rawa dan tambak bandeng di pinggiran kota. Beberapa keluarga petani dan nelayan mendirikan rumah panggung pertama di atas tanah yang sering tergenang.',
    tokoh: 'petani',
    foto: '/img/sejarah-1952.jpg',
  },
  {
    tahun: '1974',
    judul: 'Kampung buruh pelabuhan',
    isi: 'Pekerja pelabuhan dan pabrik berdatangan. Gang-gang sempit terbentuk, dan nama "Sukoharjo" mulai dipakai, yang artinya "suka pada kesejahteraan".',
    tokoh: 'buruh',
    foto: '/img/sejarah-1974.jpg',
  },
  {
    tahun: '1998',
    judul: 'Kampung swadaya',
    isi: 'Di tengah krisis, warga bergotong royong membangun saluran air dan pos kamling dari iuran sendiri. RW 05 resmi terbentuk dengan 8 RT.',
    tokoh: 'swadaya',
    foto: '/img/sejarah-1998.jpg',
  },
  {
    tahun: '2026',
    judul: 'Kampung hijau dan digital',
    isi: 'Dari gerakan satu rumah sepuluh pot sampai juara kampung hijau tingkat kota. Kini setiap keluhan warga tercatat dan terlacak lewat SIPEWA.',
    tokoh: 'digital',
    foto: '/img/sejarah-2026.jpg',
  },
]

// Lima kartu Angka Kampung. 'jenis' menentukan animasi ilustrasinya.
export const angka = [
  { jenis: 'rt', label: 'RT', nilai: 8, satuan: 'RT', keterangan: 'Rukun Tetangga dalam satu RW' },
  { jenis: 'kk', label: 'KK', nilai: 640, akhiran: '+', satuan: 'KK', keterangan: 'Kepala keluarga terdata' },
  { jenis: 'warga', label: 'Warga', nilai: 2300, satuan: 'warga', keterangan: 'Jiwa yang tinggal di gang kami' },
  { jenis: 'umkm', label: 'UMKM', nilai: 45, satuan: 'UMKM', keterangan: 'Usaha milik warga' },
  { jenis: 'sampah', label: 'Sampah', nilai: 1.2, desimal: 1, satuan: 'ton', keterangan: 'Sampah didaur ulang setiap tahun' },
]

export const daftarRT = [
  { rt: 'RT 01', foto: '/img/ketua-rt-01.jpg', ketua: 'Bapak Darmo Sutrisno', kk: 82, fasilitas: ['Pos Kamling 1', 'Kebun Gang'] },
  { rt: 'RT 02', foto: '/img/ketua-rt-02.jpg', ketua: 'Ibu Wahyuni', kk: 76, fasilitas: ['Taman Baca Pojok Ilmu'] },
  { rt: 'RT 03', foto: '/img/ketua-rt-03.jpg', ketua: 'Bapak Agus Prasetyo', kk: 88, fasilitas: ['Balai RW', 'Lapangan kecil'] },
  { rt: 'RT 04', foto: '/img/ketua-rt-04.jpg', ketua: 'Bapak Slamet Riyadi', kk: 71, fasilitas: ['Musholla Al-Ikhlas'] },
  { rt: 'RT 05', foto: '/img/ketua-rt-05.jpg', ketua: 'Ibu Ratna Dewi', kk: 84, fasilitas: ['Bank Sampah Resik Barokah'] },
  { rt: 'RT 06', foto: '/img/ketua-rt-06.jpg', ketua: 'Bapak Yoga Pratama', kk: 79, fasilitas: ['Pos Kamling 2'] },
  { rt: 'RT 07', foto: '/img/ketua-rt-07.jpg', ketua: 'Bapak Hadi Santoso', kk: 80, fasilitas: ['Posyandu Melati'] },
  { rt: 'RT 08', foto: '/img/ketua-rt-08.jpg', ketua: 'Ibu Kartini Lestari', kk: 80, fasilitas: ['Kebun Hidroponik'] },
]

export const program = [
  { judul: 'Bank Sampah Resik Barokah', isi: 'Sampah dipilah, ditimbang, dan ditabung. Saldo bisa ditukar sembako atau bayar iuran.', ukuran: 'besar' },
  { judul: 'Urban Farming Gang', isi: 'Cabai, kangkung, dan tanaman obat di sepanjang gang serta kebun hidroponik RT 08.', ukuran: 'sedang' },
  { judul: 'Kerja Bakti Minggu Pagi', isi: 'Dua minggu sekali, bersih saluran dan rapikan tanaman bersama.', ukuran: 'kecil' },
  { judul: 'Ronda Digital', isi: 'Jadwal ronda dan 12 titik CCTV yang terhubung ke grup keamanan.', ukuran: 'kecil' },
  { judul: 'Posyandu Lansia & Balita', isi: 'Pemeriksaan rutin tiap tanggal 10 di Posyandu Melati.', ukuran: 'sedang' },
]

// Kabar Kampung: kartu kiri = program, kartu kanan = pencapaian (urutan bergantian).
// 'foto' = foto khusus kegiatan, 'cadangan' = foto yang sudah ada dipakai sementara.
export const kabar = [
  { jenis: 'Program', judul: 'Bank Sampah Resik Barokah mengubah sampah rumah tangga jadi tabungan warga.', foto: '/img/kabar-bank-sampah.jpg', cadangan: '/img/nilai-resik.jpg' },
  { jenis: 'Pencapaian', judul: 'Juara 1 Lomba Kampung Hijau tingkat Kota Surabaya 2023.', foto: '/img/kabar-juara-kampung-hijau.jpg' },
  { jenis: 'Program', judul: 'Urban farming gang: cabai, kangkung, dan tanaman obat tumbuh di setiap sudut.', foto: '/img/kabar-urban-farming.jpg', cadangan: '/img/nilai-guyub.jpg' },
  { jenis: 'Pencapaian', judul: 'Ditetapkan sebagai Kampung Proklim Utama 2024 berkat aksi iklim warga.', foto: '/img/kabar-proklim.jpg' },
  { jenis: 'Program', judul: 'Ronda digital: jadwal jaga dan 12 titik CCTV dipantau bersama setiap malam.', foto: '/img/kabar-ronda-digital.jpg', cadangan: '/img/nilai-aman.jpg' },
  { jenis: 'Pencapaian', judul: 'Taman Baca Pojok Ilmu meraih penghargaan Kampung Literasi Terbaik 2025.', foto: '/img/kabar-kampung-literasi.jpg' },
]

export const umkm = [
  { nama: 'Catering Bu Sri', kategori: 'Kuliner', rt: 'RT 03', wa: '6281200000301' },
  { nama: 'Kue Basah Mbak Ning', kategori: 'Kuliner', rt: 'RT 02', wa: '6281200000302' },
  { nama: 'Jahit Permak Pak Min', kategori: 'Jasa', rt: 'RT 04', wa: '6281200000303' },
  { nama: 'Laundry Resik', kategori: 'Jasa', rt: 'RT 06', wa: '6281200000304' },
  { nama: 'Sambal Ijo Arek Hijau', kategori: 'Produk', rt: 'RT 08', wa: '6281200000305' },
  { nama: 'Kerajinan Ecobrick', kategori: 'Produk', rt: 'RT 05', wa: '6281200000306' },
]

export const pencapaian = [
  { tahun: '2023', judul: 'Juara 1 Lomba Kampung Hijau', pemberi: 'Tingkat Kota Surabaya' },
  { tahun: '2024', judul: 'Kampung Proklim Utama', pemberi: 'Program Kampung Iklim' },
  { tahun: '2024', judul: 'Kampung Tangguh Bencana', pemberi: 'Tingkat Kecamatan' },
  { tahun: '2025', judul: 'Kampung Literasi Terbaik', pemberi: 'Taman Baca Pojok Ilmu' },
  { tahun: '2026', judul: 'Rintisan Kampung Digital', pemberi: 'Peluncuran SIPEWA' },
]

export const laporanJadiPerubahan = {
  sebelumSesudah: [
    { judul: 'Jalan berlubang Gang Hijau II', sebelum: '/img/before-jalan.webp', sesudah: '/img/after-jalan.webp', hari: 4 },
    { judul: 'Saluran mampet RT 06', sebelum: '/img/before-saluran.webp', sesudah: '/img/after-saluran.webp', hari: 2 },
    { judul: 'Lampu gang mati RT 03', sebelum: '/img/before-lampu.webp', sesudah: '/img/after-lampu.webp', hari: 1 },
  ],
  // sesuai alur status di Figma SIPEWA
  langkah: [
    { status: 'Baru', isi: 'Warga mengisi laporan: kategori, lokasi, foto, dan keterangan singkat.' },
    { status: 'Diproses', isi: 'Pengurus RT memeriksa laporan dan menindaklanjuti di tingkat RT.' },
    { status: 'Diteruskan', isi: 'Jika di luar wewenang RT, laporan diteruskan ke pengurus RW.' },
    { status: 'Selesai', isi: 'Masalah beres, warga menerima pemberitahuan dan bisa memberi penilaian.' },
  ],
  statistik: [
    { nilai: 312, label: 'Laporan selesai' },
    { nilai: 2.4, desimal: 1, akhiran: ' hari', label: 'Rata-rata penanganan' },
    { nilai: 94, akhiran: '%', label: 'Warga puas' },
  ],
}

/*
  Ulasan warga untuk bagian "Dari Laporan Jadi Perubahan" (referensi: testimoni wearestokt.com).
  Nama & cerita fiktif. Foto dari Unsplash (lisensi Unsplash, bebas dipakai):
  nenek 1594999791384, ibu 1654729504239, pemuda 1518725522904,
  mbak 1718048170732, bapak 1710563849800, kakek 1601737049114.
*/
export const ulasanWarga = [
  {
    kutipan:
      'Lampu gang depan rumah mati hampir seminggu. Saya lapor lewat SIPEWA sore hari, besok malamnya sudah terang lagi. Sekarang anak-anak pulang ngaji tidak takut lewat gang.',
    nama: 'Ibu Siti Aminah',
    peran: ['Warga RT 03', 'Lapor lampu gang mati'],
    foto: '/img/warga-ibu.jpg',
  },
  {
    kutipan:
      'Saya sudah tua, tidak paham ponsel. Cucu saya yang bantu foto saluran yang mampet, terus statusnya bisa saya lihat sendiri. Dua hari kemudian sudah dikeruk bareng-bareng.',
    nama: 'Mbah Painem',
    peran: ['Warga RT 06', 'Lapor saluran mampet'],
    foto: '/img/warga-nenek.jpg',
  },
  {
    kutipan:
      'Dulu lapor ke Pak RT harus menunggu ketemu di pos ronda, kadang lupa. Sekarang tinggal isi, ada fotonya, ada lokasinya. Pengurus juga membalas dengan jelas kapan dikerjakan.',
    nama: 'Rizky Maulana',
    peran: ['Karang Taruna RT 02', 'Lapor tiang listrik miring'],
    foto: '/img/warga-pemuda.jpg',
  },
  {
    kutipan:
      'Jalan berlubang di Gang Hijau II sering bikin motor jatuh. Laporan saya diteruskan ke RW, empat hari kemudian sudah ditambal. Senang rasanya suara warga benar-benar didengar.',
    nama: 'Nur Aisyah',
    peran: ['Warga RT 05', 'Lapor jalan berlubang'],
    foto: '/img/warga-mbak.jpg',
  },
  {
    kutipan:
      'Pipa air bersih di dekat kebun gang bocor terus. Begitu dilaporkan, RT langsung kirim tukang. Yang saya suka, semua laporan bisa dilihat warga lain, jadi tidak ada yang ditutup-tutupi.',
    nama: 'Bapak Sugeng Widodo',
    peran: ['Warga RT 08', 'Lapor pipa air bocor'],
    foto: '/img/warga-bapak.jpg',
  },
  {
    kutipan:
      'Pohon di depan musholla dahannya hampir patah, takut menimpa orang lewat. Pagi saya lapor, siangnya sudah dipangkas bersama Linmas. Kampung ini memang guyub dan sigap.',
    nama: 'Mbah Karto',
    peran: ['Warga RT 04', 'Lapor dahan pohon rawan'],
    foto: '/img/warga-kakek.jpg',
  },
]

/*
  Kontak darurat (referensi tampilan: bagian "Need Help Now?" di redcross.org).
  112, 119, 113, 110, dan 123 adalah nomor layanan umum yang berlaku di Indonesia.
  Nomor Puskesmas, Ketua RW, dan Pos Kamling masih CONTOH, ganti sebelum dipakai sungguhan.
*/
// Kontak Darurat. Yang pertama (112) tampil sebagai kartu utama; sisanya dikelompokkan.
// Nomor kampung (Puskesmas, Pos Kamling) masih contoh/fiktif.
export const kontakDarurat = [
  { ikon: 'telepon', judul: 'Keadaan darurat apa pun', isi: 'Command Center Surabaya, gratis dan buka 24 jam. Petugas akan meneruskan ke ambulans, pemadam, atau polisi.', tautan: 'Telepon 112', nomor: '112', href: 'tel:112', kelompok: 'utama' },
  { ikon: 'ambulans', judul: 'Butuh ambulans', isi: 'Warga pingsan, sakit berat, atau korban kecelakaan.', tautan: 'Telepon 119', nomor: '119', href: 'tel:119', kelompok: 'kota' },
  { ikon: 'api', judul: 'Ada kebakaran', isi: 'Kebakaran rumah, korsleting listrik, atau hewan berbahaya masuk rumah.', tautan: 'Telepon 113', nomor: '113', href: 'tel:113', kelompok: 'kota' },
  { ikon: 'polisi', judul: 'Gangguan keamanan', isi: 'Pencurian, perkelahian, atau orang mencurigakan di sekitar kampung.', tautan: 'Telepon 110', nomor: '110', href: 'tel:110', kelompok: 'kota' },
  { ikon: 'listrik', judul: 'Listrik padam atau kabel putus', isi: 'Laporkan ke PLN, jangan sentuh kabel yang jatuh ke jalan.', tautan: 'Telepon PLN', nomor: '123', href: 'tel:123', kelompok: 'kota' },
  { ikon: 'puskesmas', judul: 'Puskesmas Sukoharjo', isi: 'Senin sampai Sabtu pukul 07.30-14.00. Di luar jam itu, hubungi 119.', tautan: 'Telepon Puskesmas', nomor: '031 0000 505', href: 'tel:0310000505', kelompok: 'kampung' },
  { ikon: 'pos', judul: 'Pos Kamling RW 05', isi: 'Petugas ronda berjaga setiap malam pukul 22.00-04.00.', tautan: 'Telepon Pos Kamling', nomor: '0812 0000 510', href: 'tel:081200000510', kelompok: 'kampung' },
]

// Halaman Hubungi Kami (/hubungi): saluran langsung + formulir kerja sama.
// Nomor WhatsApp dan akun media sosial masih contoh/fiktif.
export const hubungi = {
  emailTujuan: 'muhammadafiqurrohman.23396@mhs.unesa.ac.id',
  whatsapp: { label: '+62 812-0000-0500', href: 'https://wa.me/6281200000500' },
  jamBalas: 'Dibalas setiap hari, 08.00-20.00 WIB',
  sosmed: [
    { ikon: 'instagram', nama: 'Instagram', akun: '@kampunghijau.rw05', href: 'https://instagram.com/kampunghijau.rw05' },
    { ikon: 'tiktok', nama: 'TikTok', akun: '@kampunghijau.rw05', href: 'https://www.tiktok.com/@kampunghijau.rw05' },
    { ikon: 'youtube', nama: 'YouTube', akun: 'Kampung Hijau RW 05', href: 'https://www.youtube.com/@kampunghijaurw05' },
  ],
  jenisKerjaSama: ['Antar kampung / desa', 'Kampus & KKN', 'Komunitas', 'UMKM & sponsor', 'Media & liputan', 'Lainnya'],
}
