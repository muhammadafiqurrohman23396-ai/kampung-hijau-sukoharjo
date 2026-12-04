/*
  Isi halaman Tentang Kampung (/tentang). Semua fiktif.
  Angka di sini sengaja disamakan dengan data beranda (8 RT, 640 KK, ±2.300 warga).
*/

export const profilWilayah = {
  paragraf: [
    'Kampung Hijau Sukoharjo adalah wilayah RW 05 di Kelurahan Sukoharjo, Kecamatan Sukoharjo, Surabaya. Letaknya di pinggir kota, diapit kali kecil di selatan dan jalan raya di utara, dengan gang-gang sempit yang kini dipenuhi pot tanaman.',
    'Warganya beragam, dari keluarga petani dan nelayan generasi pertama sampai pekerja kantoran dan pelaku usaha rumahan. Kegiatan kampung dipusatkan di Balai RW di Gang Hijau III.',
  ],
  data: [
    { label: 'Alamat balai', isi: 'Gang Hijau III No. 1, Sukoharjo, Surabaya' },
    { label: 'Kelurahan', isi: 'Sukoharjo' },
    { label: 'Kecamatan', isi: 'Sukoharjo' },
    { label: 'Luas wilayah', isi: '± 14,6 hektare' },
    { label: 'Jumlah RT', isi: '8 RT' },
    { label: 'Jam layanan balai', isi: 'Senin–Jumat 16.00–20.00, Sabtu 08.00–12.00' },
  ],
  batas: [
    { arah: 'Utara', isi: 'Jalan Raya Sukoharjo' },
    { arah: 'Selatan', isi: 'Kali Sukoharjo' },
    { arah: 'Barat', isi: 'RW 04 Kelurahan Sukoharjo' },
    { arah: 'Timur', isi: 'RW 06 Kelurahan Sukoharjo' },
  ],
}

export const visiMisi = {
  visi: 'Kampung yang guyub, resik, aman, dan melek digital, tempat setiap suara warga didengar dan ditindaklanjuti.',
  misi: [
    'Menjaga kerukunan warga lewat musyawarah dan kegiatan bersama.',
    'Membiasakan hidup bersih: memilah sampah, merawat saluran, dan menanam di setiap rumah.',
    'Menjaga keamanan lewat ronda bergilir dan pemantauan bersama.',
    'Membuka jalur pengaduan yang tertib, cepat, dan bisa dipantau semua warga lewat SIPEWA.',
    'Mendukung usaha warga dan kegiatan anak muda agar kampung tumbuh bersama.',
  ],
}

// Sejarah lengkap. Zaman yang punya 'foto' ditampilkan besar, sisanya sebagai catatan singkat.
export const sejarahLengkap = [
  {
    tahun: '1952',
    judul: 'Rawa dan tambak',
    foto: '/img/sejarah-1952.jpg',
    isi: [
      'Wilayah ini masih berupa rawa dan tambak bandeng di pinggiran kota. Beberapa keluarga petani dan nelayan mendirikan rumah panggung pertama di atas tanah yang sering tergenang.',
      'Jalan setapak dibuat dari tanah urukan di pematang tambak. Saat air pasang, warga berpindah dari satu rumah ke rumah lain memakai perahu kecil.',
    ],
  },
  {
    tahun: '1974',
    judul: 'Kampung buruh pelabuhan',
    foto: '/img/sejarah-1974.jpg',
    isi: [
      'Pekerja pelabuhan dan pabrik berdatangan. Tambak diurug, rumah kayu berdiri rapat, dan gang-gang sempit mulai terbentuk.',
      'Nama "Sukoharjo" mulai dipakai warga, yang artinya "suka pada kesejahteraan". Sore hari gang ramai anak bermain sementara para bapak pulang memikul karung.',
    ],
  },
  {
    tahun: '1998',
    judul: 'Kampung swadaya',
    foto: '/img/sejarah-1998.jpg',
    isi: [
      'Di tengah krisis ekonomi, warga memilih tidak menunggu bantuan. Dari iuran sendiri, mereka bergotong royong membangun saluran air dan pos kamling.',
      'Tahun itu RW 05 resmi terbentuk dengan 8 RT. Kebiasaan musyawarah di balai RW yang dimulai saat itu bertahan sampai sekarang.',
    ],
  },
  {
    tahun: '2012',
    judul: 'Gerakan satu rumah sepuluh pot',
    isi: ['Ibu-ibu PKK mengajak setiap rumah merawat sepuluh pot tanaman. Gang yang dulu panas dan gersang perlahan berubah hijau.'],
  },
  {
    tahun: '2019',
    judul: 'Bank Sampah Resik Barokah berdiri',
    isi: ['Berawal dari lima keluarga di RT 05, sampah terpilah mulai ditabung dan saldonya bisa ditukar sembako atau untuk membayar iuran.'],
  },
  {
    tahun: '2023',
    judul: 'Juara 1 Lomba Kampung Hijau',
    isi: ['Kerja bertahun-tahun berbuah penghargaan tingkat Kota Surabaya. Julukan "Kampung Hijau" melekat sejak saat itu.'],
  },
  {
    tahun: '2026',
    judul: 'Kampung hijau dan digital',
    foto: '/img/sejarah-2026.jpg',
    isi: [
      'Kebun gang, hidroponik, dan bank sampah tetap berjalan. Kini setiap keluhan warga tercatat dan terlacak lewat SIPEWA, dari lampu gang mati sampai saluran mampet.',
      'Warga sepuh dibantu anak muda belajar melapor dari ponsel, sehingga semua bisa ikut menjaga kampung.',
    ],
  },
]

// Komposisi usia warga (jumlahnya 2.300 jiwa)
export const komposisiUsia = [
  { label: 'Anak', rentang: '0–14 tahun', jumlah: 506, warna: '#c9d6c1' },
  { label: 'Remaja & dewasa muda', rentang: '15–29 tahun', jumlah: 552, warna: '#8fad8f' },
  { label: 'Dewasa', rentang: '30–59 tahun', jumlah: 897, warna: '#4f7a62' },
  { label: 'Lansia', rentang: '60 tahun ke atas', jumlah: 345, warna: '#1f3d30' },
]

// Fasilitas umum. Foto dari Unsplash (lisensi Unsplash), ID: balai 1747778148316, musholla 1642547352131,
// posyandu 1667132713689, taman baca 1658611694395, bank sampah 1653406384710, hidroponik 1759509295194,
// pos kamling 1760310509328, lapangan 1652355301033.
export const fasilitas = [
  { nama: 'Balai RW 05', kategori: 'Pelayanan', rt: 'RT 03', jam: 'Senin–Sabtu', isi: 'Tempat rapat, musyawarah, dan layanan surat-menyurat warga.', foto: '/img/fasilitas-balai.jpg' },
  { nama: 'Musholla Al-Ikhlas', kategori: 'Ibadah', rt: 'RT 04', jam: 'Setiap hari', isi: 'Sholat berjamaah, pengajian rutin ibu-ibu, dan TPQ anak-anak sore hari.', foto: '/img/fasilitas-musholla.jpg' },
  { nama: 'Posyandu Melati', kategori: 'Kesehatan', rt: 'RT 07', jam: 'Setiap tanggal 10', isi: 'Penimbangan balita dan pemeriksaan tekanan darah warga lansia.', foto: '/img/fasilitas-posyandu.jpg' },
  { nama: 'Taman Baca Pojok Ilmu', kategori: 'Pendidikan', rt: 'RT 02', jam: 'Setiap sore', isi: 'Lebih dari 600 buku sumbangan warga, ditemani relawan Karang Taruna.', foto: '/img/fasilitas-taman-baca.jpg' },
  { nama: 'Bank Sampah Resik Barokah', kategori: 'Lingkungan', rt: 'RT 05', jam: 'Setiap Sabtu pagi', isi: 'Menimbang sampah terpilah warga dan mencatatnya di buku tabungan.', foto: '/img/fasilitas-bank-sampah.jpg' },
  { nama: 'Kebun Hidroponik', kategori: 'Lingkungan', rt: 'RT 08', jam: 'Setiap hari', isi: 'Kangkung, selada, dan cabai yang hasil panennya dibagi untuk warga.', foto: '/img/fasilitas-hidroponik.jpg' },
  { nama: 'Pos Kamling 1 & 2', kategori: 'Keamanan', rt: 'RT 01 & RT 06', jam: 'Setiap malam', isi: 'Pusat ronda bergilir dan pemantauan 12 titik CCTV kampung.', foto: '/img/fasilitas-pos-kamling.jpg' },
  { nama: 'Lapangan Kecil', kategori: 'Olahraga', rt: 'RT 03', jam: 'Setiap hari', isi: 'Senam lansia tiap Minggu pagi, tempat bermain anak, dan lomba 17-an.', foto: '/img/fasilitas-lapangan.jpg' },
]
