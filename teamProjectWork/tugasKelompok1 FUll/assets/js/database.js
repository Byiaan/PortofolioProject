// dataLocalStorage
const kelas = [
  {
    id: 1,
    kode: "PPW",
    namaKelas: "peminatan pemrograman web",
    deskripsi: "",
  },
  {
    id: 2,
    kode: "PPM",
    namaKelas: "peminatan pemrograman mobile",
    deskripsi: "",
  },
  {
    id: 3,
    kode: "PSJ",
    namaKelas: "pengelolaan sistem jaringan",
    deskripsi: "",
  },
];

const users = [
  {
    id: 1,
    username: "admin",
    namaPengguna: "Mimin Ganteng",
    email: "admin123@gmail.com",
    password: "admin123",
    role: "admin",
    status: "aktif",
  },
  {
    id: 2,
    username: "iqbal",
    namaPengguna: "Muhammad Iqbal Abdullah",
    email: "iqbal123@gmail.com",
    password: "belajar123",
    role: "siswa",
    status: "aktif",
    kelas: "peminatan pemrograman web",
  },
  {
    id: 3,
    username: "bambang",
    namaPengguna: "Bambang Hidayatullah",
    email: "bambang123@gmail.com",
    password: "ajar123",
    role: "instruktur",
    status: "aktif",
    kelas: "peminatan pemrograman web",
  },
  {
    id: 4,
    username: "rizky",
    namaPengguna: "rizky ramadhan al faruqi",
    email: "rizkyramadhan@gmail.com",
    password: "belajar111",
    role: "siswa",
    status: "aktif",
    kelas: "peminatan pemrograman web",
  },
];

const materi = [
  {
    id: 1,
    judul: "Web Lanjutan",
    deskripsi:
      "Kita akan mempelajari materi-materi yang satu tingkat di atas web-dasar, kita akan belajar bagaimana caranya manipulasi html pake javascript, error handling,localstorage dan masih banyak lagi.",
    guruId: 3,
    kelasId: 1,
  },
  {
    id: 2,
    judul: "Basis Data",
    deskripsi:
      "Kita akan mempelajari materi-materi yang satu tingkat di atas web-dasar, kita akan belajar bagaimana caranya manipulasi html pake javascript, error handling,localstorage dan masih banyak lagi.",
    guruId: 3,
    kelasId: 1,
  },
];

const roadMap = [
  {
    id: 1,
    materiId: 1, // Relasi ke kurikulum.html (Materi Web - Lanjutan)
    daftarMateri: "Array & Object",
    deskripsi:
      "Variabel yang dapat menampung banyak data dan lebih dari satu jenis data",
  },
  {
    id: 2,
    materiId: 1,
    daftarMateri: "DOM",
    deskripsi:
      "Document Object Model - Cara memanipulasi elemen HTML, CSS, dan event handling di browser",
  },
  {
    id: 3,
    materiId: 1,
    daftarMateri: "Try Catch",
    deskripsi:
      "Error handling untuk menangkap dan menangani error pada kode JavaScript",
  },
  {
    id: 4,
    materiId: 1,
    daftarMateri: "LocalStorage",
    deskripsi:
      "Menyimpan data di browser secara persisten meskipun browser ditutup",
  },
  {
    id: 5,
    materiId: 1,
    daftarMateri: "Asynchronous",
    deskripsi:
      "Pemrograman asinkron dengan Promise, Async/Await untuk operasi non-blocking",
  },
  {
    id: 6,
    materiId: 2,
    daftarMateri: "Relational Model Data",
    deskripsi:
      "Konsep dasar model data relasional, tabel, relasi antar tabel, dan primary key",
  },
  {
    id: 7,
    materiId: 2,
    daftarMateri: "Normalisasi",
    deskripsi:
      "Teknik normalisasi database (1NF, 2NF, 3NF) untuk menghindari redundansi data",
  },
  {
    id: 8,
    materiId: 2,
    daftarMateri: "DDL",
    deskripsi:
      "Data Definition Language - Perintah CREATE, ALTER, DROP untuk membuat dan mengelola struktur database",
  },
  {
    id: 9,
    materiId: 2,
    daftarMateri: "DML",
    deskripsi:
      "Data Manipulation Language - Perintah INSERT, UPDATE, DELETE untuk memanipulasi data",
  },
  {
    id: 10,
    materiId: 2,
    daftarMateri: "Advanced Select",
    deskripsi:
      "Query kompleks dengan JOIN, subquery, aggregate functions, dan grouping",
  },
];

const isiRoadMap = [
  {
    id: 1,
    roadMapId: 1,
    daftarMateri: "Array Object",
    deskripsi:
      "Array of Objects (Array dari Objek) adalah struktur data di mana sebuah array menampung banyak objek di dalamnya. Struktur ini sangat populer dan banyak digunakan dalam pemrograman (khususnya JavaScript) untuk menyimpan data yang kompleks, terstruktur, dan jumlahnya lebih dari satu (banyak data),Karena ini adalah gabungan antara array dan objek, cara mengakses datanya menggunakan kombinasi indeks array dan nama kunci (key) objek.",
  },
  {
    id: 2,
    roadMapId: 2,
    daftarMateri: "DOM",
    deskripsi:
      "DOM (Document Object Model) adalah sebuah representasi struktur halaman HTML yang dibuat oleh browser dalam bentuk objek atau pohon elemen (tree structure). DOM memungkinkan JavaScript untuk mengakses, membaca, mengubah, menambahkan, dan menghapus elemen HTML serta CSS secara dinamis. Dengan DOM, kita dapat membuat website menjadi lebih interaktif, seperti mengubah teks, mengganti gambar, mengatur warna, membuat tombol berfungsi, dan menampilkan pesan tanpa harus memuat ulang halaman website.",
  },
  {
    id: 3,
    roadMapId: 3,
    daftarMateri: "TryCatch",
    deskripsi:
      "Try...Catch adalah struktur dalam JavaScript yang digunakan untuk menangani kesalahan (error) saat program dijalankan. Dengan menggunakan try...catch, program dapat mendeteksi kesalahan dan menjalankan kode alternatif tanpa harus menghentikan seluruh proses program. Kode yang berpotensi menghasilkan error diletakkan di dalam blok try, sedangkan blok catch digunakan untuk menangkap dan menangani error tersebut. Struktur ini sangat berguna untuk membuat program lebih aman dan mencegah aplikasi berhenti secara tiba-tiba ketika terjadi kesalahan.",
  },
  {
    id: 4,
    roadMapId: 4,
    daftarMateri: "LocalStorage",
    deskripsi:
      "Local Storage adalah fitur pada browser yang digunakan untuk menyimpan data secara lokal di perangkat pengguna dalam bentuk pasangan key dan value. Local Storage memungkinkan JavaScript menyimpan data meskipun halaman website ditutup atau browser dimuat ulang. Data yang tersimpan akan tetap ada sampai dihapus secara manual atau melalui kode program. Local Storage sering digunakan untuk menyimpan informasi seperti nama pengguna, keranjang belanja, pengaturan tema, dan riwayat transaksi. Karena Local Storage hanya dapat menyimpan data dalam bentuk teks (string), data berupa array atau object perlu diubah menggunakan JSON.stringify() saat menyimpan dan JSON.parse() saat mengambil data.",
  },
  {
    id: 5,
    roadMapId: 5,
    daftarMateri: "Asynchronous",
    deskripsi:
      "Asynchronous (Asinkron) adalah konsep dalam JavaScript yang memungkinkan program menjalankan suatu proses tanpa harus menunggu proses tersebut selesai untuk melanjutkan pekerjaan lainnya. Dengan menggunakan asynchronous, JavaScript dapat menangani proses yang membutuhkan waktu, seperti mengambil data dari server, membaca file, atau menjalankan timer, tanpa membuat seluruh program terhenti sementara. Konsep ini sangat berguna dalam pengembangan website agar aplikasi tetap responsif dan tidak terasa lambat ketika menjalankan proses tertentu.",
  },
  {
    id: 6,
    roadMapId: 6,
    daftarMateri: "Relational Model Data",
    deskripsi:
      "Relational Model Data (Model Data Relasional) adalah model database yang digunakan untuk menyimpan dan mengelola data dalam bentuk tabel yang terdiri dari baris (row) dan kolom (column). Setiap tabel digunakan untuk menyimpan jenis data tertentu dan dapat dihubungkan dengan tabel lainnya menggunakan kunci (key), seperti Primary Key dan Foreign Key. Model ini banyak digunakan dalam sistem manajemen database seperti MySQL, PostgreSQL, dan MariaDB untuk mengelola data agar lebih terstruktur, saling terhubung, dan mudah diakses.",
  },
  {
    id: 7,
    roadMapId: 7,
    daftarMateri: "Normalisasi",
    deskripsi:
      "Normalisasi Database adalah proses mengatur dan menyusun struktur tabel dalam database agar data menjadi lebih terorganisir, mengurangi pengulangan data (redundancy), serta mencegah terjadinya kesalahan saat menambah, mengubah, atau menghapus data. Normalisasi dilakukan dengan memisahkan data ke dalam beberapa tabel yang saling berhubungan menggunakan Primary Key dan Foreign Key. Dalam database relasional, normalisasi memiliki beberapa tahapan, yaitu First Normal Form (1NF), Second Normal Form (2NF), dan Third Normal Form (3NF).",
  },
  {
    id: 8,
    roadMapId: 8,
    daftarMateri: "DDL",
    deskripsi:
      "DDL (Data Definition Language) adalah bagian dari SQL (Structured Query Language) yang digunakan untuk membuat, mengubah, dan menghapus struktur database, seperti database, tabel, kolom, serta tipe data. DDL berfungsi untuk mengatur bagaimana data akan disimpan di dalam database, bukan untuk mengelola isi atau nilai data secara langsung. DDL sering digunakan dalam sistem database seperti MySQL untuk membangun dan mengatur struktur tabel sesuai kebutuhan aplikasi.",
  },
  {
    id: 9,
    roadMapId: 9,
    daftarMateri: "DML",
    deskripsi:
      "DML (Data Manipulation Language) adalah bagian dari SQL (Structured Query Language) yang digunakan untuk mengelola dan memanipulasi data yang terdapat di dalam tabel database. DML memungkinkan pengguna untuk menambahkan data baru, menampilkan data, mengubah data yang sudah ada, dan menghapus data tanpa harus mengubah struktur tabel. DML sering digunakan dalam pengembangan aplikasi untuk mengelola informasi seperti data siswa, pengguna, produk, dan transaksi.",
  },
  {
    id: 10,
    roadMapId: 10,
    daftarMateri: "Advanced Select",
    deskripsi:
      "Advanced SELECT adalah teknik lanjutan dalam SQL (Structured Query Language) yang digunakan untuk mengambil, menampilkan, menyaring, mengurutkan, dan menggabungkan data dari satu atau beberapa tabel berdasarkan kondisi tertentu. Advanced SELECT membantu pengguna mendapatkan informasi yang lebih spesifik dan kompleks dari database menggunakan berbagai klausa dan fungsi seperti WHERE, ORDER BY, GROUP BY, HAVING, JOIN, dan fungsi agregat. Teknik ini sangat berguna dalam pengembangan aplikasi untuk menampilkan data sesuai kebutuhan pengguna.",
  },
];

const progressSiswa = [];

const notes = [];

// inisialisasi
if (!localStorage.getItem("users")) {
  localStorage.setItem("users", JSON.stringify(users || []));
}

if (!localStorage.getItem("kelas")) {
  localStorage.setItem("kelas", JSON.stringify(kelas || []));
}

if (!localStorage.getItem("materi")) {
  localStorage.setItem("materi", JSON.stringify(materi || []));
}

if (!localStorage.getItem("roadMap")) {
  localStorage.setItem("roadMap", JSON.stringify(roadMap || []));
}

if (!localStorage.getItem("isiRoadMap")) {
  localStorage.setItem("isiRoadMap", JSON.stringify(isiRoadMap || []));
}

if (!localStorage.getItem("progressSiswa")) {
  localStorage.setItem("progressSiswa", JSON.stringify(progressSiswa || []));
}
if (!localStorage.getItem("notes")) {
  localStorage.setItem("notes", JSON.stringify(notes || []));
}
