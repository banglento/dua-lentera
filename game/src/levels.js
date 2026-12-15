// Data tiga level Dua Lentera. Setiap perbedaan didefinisikan sebagai data:
// posisi (dalam koordinat panel 560x400), radius toleransi klik, jenis
// perubahan visualnya, dan label Bahasa Indonesia yang muncul saat ketemu.
// scene.js membaca id yang sama untuk menggambar versi kanan yang berubah,
// jadi data di sini dan gambarnya tidak pernah bergeser sendiri-sendiri.

export const PANEL_W = 560;
export const PANEL_H = 400;

export const LEVELS = [
  {
    id: 'pasar',
    name: 'Pasar Lentera',
    subtitle: 'Kios-kios baru menyala, bulan baru naik',
    time: 180,
    hints: 3,
    differences: [
      { id: 'bulan', x: 468, y: 64, r: 40, kind: 'bentuk berubah', label: 'Bulan jadi sabit' },
      { id: 'lentera-teal', x: 112, y: 127, r: 34, kind: 'warna berubah', label: 'Lentera merah jadi tosca' },
      { id: 'bintang-papan', x: 302, y: 124, r: 32, kind: 'objek hilang', label: 'Bintang di atas papan nama hilang' },
      { id: 'tenda', x: 96, y: 252, r: 42, kind: 'pola berubah', label: 'Garis tenda kios berubah warna' },
      { id: 'jendela', x: 392, y: 208, r: 34, kind: 'cahaya hilang', label: 'Jendela loteng padam' },
      { id: 'kucing', x: 452, y: 344, r: 38, kind: 'objek hilang', label: 'Kucing oranye pergi' },
      { id: 'jeruk', x: 214, y: 352, r: 38, kind: 'warna berubah', label: 'Jeruk di peti jadi ungu' },
    ],
  },
  {
    id: 'dermaga',
    name: 'Dermaga Senja',
    subtitle: 'Perahu pulang, air memantulkan langit',
    time: 180,
    hints: 3,
    differences: [
      { id: 'layar', x: 168, y: 228, r: 46, kind: 'warna berubah', label: 'Layar perahu jadi biru' },
      { id: 'burung', x: 428, y: 82, r: 36, kind: 'objek hilang', label: 'Satu burung camar hilang' },
      { id: 'bendera', x: 344, y: 109, r: 34, kind: 'warna berubah', label: 'Bendera menara jadi hijau' },
      { id: 'pelampung', x: 524, y: 314, r: 36, kind: 'warna berubah', label: 'Pelampung jadi kuning' },
      { id: 'lentera-dermaga', x: 262, y: 252, r: 34, kind: 'objek hilang', label: 'Lentera dermaga hilang' },
      { id: 'ikan', x: 96, y: 322, r: 36, kind: 'objek hilang', label: 'Ikan yang melompat hilang' },
      { id: 'jendela-menara', x: 330, y: 196, r: 34, kind: 'cahaya berubah', label: 'Lampu menara jadi merah' },
    ],
  },
  {
    id: 'taman',
    name: 'Taman Kunang-Kunang',
    subtitle: 'Jembatan kecil, kolam tenang, cahaya beterbangan',
    time: 180,
    hints: 3,
    differences: [
      { id: 'burung-hantu', x: 96, y: 132, r: 38, kind: 'objek hilang', label: 'Burung hantu pergi' },
      { id: 'bunga', x: 178, y: 348, r: 38, kind: 'warna berubah', label: 'Bunga merah muda jadi biru' },
      { id: 'kupu', x: 404, y: 150, r: 36, kind: 'objek hilang', label: 'Kupu-kupu hilang' },
      { id: 'lentera-batu', x: 300, y: 282, r: 38, kind: 'cahaya berubah', label: 'Lentera batu menyala ungu' },
      { id: 'jamur', x: 470, y: 352, r: 38, kind: 'ukuran berubah', label: 'Jamur membesar' },
      { id: 'kunang', x: 452, y: 96, r: 40, kind: 'objek hilang', label: 'Gerombolan kunang-kunang hilang' },
      { id: 'pantulan', x: 150, y: 320, r: 38, kind: 'pola berubah', label: 'Pantulan bulan di kolam hilang' },
    ],
  },
];
