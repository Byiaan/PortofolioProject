export type Role = "student" | "instructor" | "admin";
export type UserStatus = "active" | "pending" | "disabled";
export type Subject = "Web Lanjutan" | "Basis Data";

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  name: string;
  role: Role;
  status: UserStatus;
  classId?: string;
  assignedClassIds: string[];
  createdAt: string;
}

export interface CourseClass {
  id: string;
  name: string;
  code: string;
  active: boolean;
  cohortIndex: number;
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  content: string;
}

export interface Topic {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseModule {
  id: string;
  classId: string;
  subject: Subject;
  title: string;
  description: string;
  topics: Topic[];
}

export interface AssessmentQuestion {
  id: string;
  type: "mcq" | "essay";
  prompt: string;
  choices?: string[];
  answer?: string;
  explanation?: string;
}

export interface Quiz {
  id: string;
  classId: string;
  subject: Subject;
  moduleId: string;
  lessonId: string;
  title: string;
  description: string;
  passPercent: number;
  maxAttempts: number;
  showExplanation: boolean;
  questions: AssessmentQuestion[];
}

export interface Submission {
  id: string;
  quizId: string;
  userId: string;
  answers: Record<string, string>;
  score: number | null;
  feedback: string;
  status: "pending" | "graded";
  createdAt: string;
}

export interface Discussion {
  id: string;
  classId: string;
  subject: Subject;
  lessonId?: string;
  userId: string;
  userName: string;
  question: string;
  answer?: string;
  answerBy?: string;
  status: "unanswered" | "instructor" | "student";
  hidden: boolean;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  body: string;
  lessonId?: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: "material" | "essay" | "question" | "progress" | "announcement";
  classId?: string;
  userId?: string;
  recipientRole?: Role;
  read: boolean;
  createdAt: string;
}

export interface AppData {
  version: number;
  users: User[];
  classes: CourseClass[];
  modules: CourseModule[];
  quizzes: Quiz[];
  submissions: Submission[];
  discussions: Discussion[];
  notes: Note[];
  notifications: NotificationItem[];
  completedLessonIdsByUser: Record<string, string[]>;
  settings: { allowStudentRegistration: boolean; allowInstructorRegistration: boolean };
  sessionUserId: string | null;
}

export const SUBJECTS: Subject[] = ["Web Lanjutan", "Basis Data"];

const lessonVariants = [
  {
    web: [
      ["Rancang komponen yang bisa dipakai ulang", "Kelola state formulir dan validasi", "Pola komponen untuk halaman katalog", "Menghubungkan komponen dengan data"],
      ["Ambil data dari REST API", "Tampilkan status loading dan error", "Susun rute untuk aplikasi multi-halaman", "Kirim data dengan validasi"],
    ],
    database: [
      ["Petakan kebutuhan menjadi entitas", "Gambar ERD dan relasi tabel", "Susun tabel berdasarkan aturan normalisasi", "Pilih primary key dan foreign key"],
      ["Ambil data dengan SELECT", "Gabungkan tabel dengan JOIN", "Ubah data dengan INSERT dan UPDATE", "Gunakan transaksi untuk perubahan penting"],
    ],
  },
  {
    web: [
      ["Gunakan JavaScript async/await", "Konsumsi API dengan aman", "Bangun state UI yang dapat diprediksi", "Validasi input pengguna"],
      ["Rancang alur autentikasi di web", "Kelola error jaringan dan retry", "Susun struktur proyek frontend", "Integrasikan antarmuka dengan layanan"],
    ],
    database: [
      ["Kelola relasi satu-ke-banyak", "Terapkan constraint pada kolom", "Rancang skema untuk kebutuhan aplikasi", "Hindari data yang berulang"],
      ["Filter dan urutkan data SQL", "Gabungkan tabel dengan JOIN", "Gunakan agregasi dan GROUP BY", "Perbarui beberapa baris secara konsisten"],
    ],
  },
  {
    web: [
      ["Optimalkan gambar dan aset web", "Pahami cache pada browser", "Terapkan prinsip aksesibilitas", "Uji tampilan di berbagai ukuran"],
      ["Lindungi formulir dari input berbahaya", "Kelola sesi dan hak akses", "Tinjau risiko XSS dan CSRF", "Rancang pesan error yang aman"],
    ],
    database: [
      ["Normalisasi tabel hingga bentuk ketiga", "Pahami anomali penyimpanan data", "Gunakan index sesuai pola pencarian", "Tentukan constraint integritas"],
      ["Baca rencana eksekusi query", "Optimalkan pencarian dengan index", "Kelola transaksi dan rollback", "Batasi hak akses basis data"],
    ],
  },
];

const webTopicNames = [
  ["Arsitektur antarmuka", "Interaksi dan integrasi"],
  ["JavaScript modern", "Integrasi layanan web"],
  ["Kinerja dan kualitas", "Keamanan aplikasi web"],
];
const dbTopicNames = [
  ["Pemodelan relasional", "Fondasi SQL"],
  ["Desain skema", "Manipulasi data"],
  ["Integritas dan desain", "Kinerja dan transaksi"],
];

function lessonContentFor(subject: Subject, title: string) {
  const topic = title.toLowerCase();
  if (subject === "Web Lanjutan") {
    if (topic.includes("komponen")) return "Pecah antarmuka menjadi komponen dengan satu tanggung jawab, lalu teruskan data lewat props. Contoh: gunakan ProductCard berulang dengan data produk berbeda, bukan menyalin markup untuk setiap kartu. Komponen yang kecil lebih mudah dirawat dan diuji.";
    if (topic.includes("state") || topic.includes("formulir") || topic.includes("input") || topic.includes("validasi")) return "Kelola nilai input sebagai state, validasi sebelum mengirim, dan tampilkan pesan yang membantu. Bersihkan teks dengan trim, cek format yang diharapkan, dan jangan hanya mengandalkan validasi browser. Pastikan state error dan sukses terlihat jelas.";
    if (topic.includes("rest") || topic.includes("api") || topic.includes("layanan") || topic.includes("integrasi")) return "Konsumsi layanan web dengan fetch, periksa response.ok, lalu ubah respons JSON menjadi data antarmuka. Jaga state loading, berhasil, kosong, dan gagal agar halaman tetap informatif saat jaringan lambat atau layanan tidak tersedia.";
    if (topic.includes("loading") || topic.includes("error jaringan") || topic.includes("retry") || topic.includes("jaringan")) return "Pisahkan state loading, error, dan data berhasil. Beri opsi mencoba kembali untuk gangguan sementara, tetapi hindari retry tanpa batas. Pesan error harus memberi langkah berikutnya tanpa menampilkan token atau detail internal.";
    if (topic.includes("rute") || topic.includes("routing") || topic.includes("multi-halaman")) return "Peta rute menghubungkan URL dengan halaman, misalnya /kelas/:id. Gunakan parameter rute untuk konteks halaman dan tampilkan fallback untuk alamat yang tidak dikenal. Rute privat juga perlu pemeriksaan hak akses sebelum kontennya ditampilkan.";
    if (topic.includes("autentikasi") || topic.includes("sesi") || topic.includes("hak akses")) return "Alur autentikasi web memeriksa identitas, membuat sesi, lalu menerapkan otorisasi pada setiap halaman dan aksi. Sembunyikan data sensitif dari peran yang tidak berhak; status aktif pada tombol saja bukan kontrol akses.";
    if (topic.includes("struktur proyek") || topic.includes("struktur proyek frontend")) return "Pisahkan komponen UI, data/domain, dan halaman berdasarkan tanggung jawab. Nama folder yang konsisten memudahkan tim menemukan kode serta menjaga perubahan satu fitur agar tidak mengganggu bagian lain.";
    if (topic.includes("gambar") || topic.includes("aset")) return "Pilih dimensi gambar sesuai ruang tampil, kompres aset, dan gunakan format web modern jika sesuai. Tetapkan ukuran agar layout tidak meloncat saat gambar dimuat dan sediakan teks alternatif yang menggambarkan fungsi gambar.";
    if (topic.includes("cache")) return "Cache browser mengurangi unduhan berulang. Aset ber-hash dapat disimpan lebih lama, sementara HTML dan data yang berubah perlu kebijakan cache yang lebih singkat agar pengguna menerima versi terbaru.";
    if (topic.includes("aksesibilitas")) return "Gunakan elemen HTML semantik, label yang terhubung ke field, kontras yang cukup, dan urutan fokus logis. Uji alur utama dengan keyboard serta pastikan fokus terlihat dan informasi tidak hanya dibedakan lewat warna.";
    if (topic.includes("ukuran") || topic.includes("berbagai ukuran")) return "Rancang layout fleksibel dengan grid/flex yang bisa membungkus, bukan mengunci lebar desktop. Uji breakpoint sempit, target sentuh, tabel yang dapat digulir, serta menu yang tetap mudah dijangkau.";
    if (topic.includes("xss") || topic.includes("csrf") || topic.includes("berbahaya")) return "Perlakukan input sebagai tidak tepercaya. Hindari memasukkan string mentah sebagai HTML, lakukan encoding sesuai konteks, batasi aksi lintas situs, dan gunakan perlindungan CSRF pada permintaan yang mengubah data.";
    if (topic.includes("pesan error")) return "Berikan pesan yang menjelaskan masalah dan tindakan yang bisa dilakukan pengguna. Simpan detail teknis untuk log internal; jangan membocorkan query, path server, kredensial, atau isi respons sensitif.";
    return "Tentukan tujuan antarmuka, uraikan langkah implementasi, lalu uji perilaku pada beberapa state. Catat keputusan penting dan pastikan contoh yang dibuat tetap responsif, mudah diakses, dan terkait dengan aplikasi web.";
  }
  if (topic.includes("primary key") || topic.includes("foreign key") || topic.includes("kunci")) return "Primary key memberi identitas unik pada setiap baris, sedangkan foreign key menghubungkan baris ke tabel lain. Tetapkan tipe yang konsisten dan aturan referensial agar relasi tidak menunjuk record yang tidak ada.";
  if (topic.includes("erd") || topic.includes("entitas") || topic.includes("relasi") || topic.includes("satu-ke-banyak")) return "Mulai dari entitas dan hubungan yang dibutuhkan aplikasi, lalu gambarkan ERD. Pada relasi satu-ke-banyak, letakkan foreign key pada sisi banyak; dokumentasikan kardinalitas dan aturan optionality sebelum membuat tabel.";
  if (topic.includes("normalisasi") || topic.includes("anomali") || topic.includes("berulang")) return "Normalisasi mengurangi duplikasi dan anomali insert, update, atau delete. Pisahkan fakta yang berbeda ke tabel yang sesuai dan pastikan atribut bergantung pada kunci tabel; periksa bentuk normal sebelum menambah kolom berulang.";
  if (topic.includes("join")) return "JOIN menggabungkan baris dari tabel yang berelasi. Contoh: SELECT siswa.nama, kelas.nama FROM siswa JOIN kelas ON siswa.kelas_id = kelas.id; pilih kolom dan jenis join sesuai data yang ingin dipertahankan.";
  if (topic.includes("insert") || topic.includes("update") || topic.includes("ubah data") || topic.includes("manipulasi")) return "Gunakan INSERT untuk menambah record dan UPDATE untuk mengubah record yang dipilih. Sertakan kondisi WHERE pada UPDATE, gunakan parameter query, dan tinjau jumlah baris yang berubah untuk menghindari perubahan yang terlalu luas.";
  if (topic.includes("select") || topic.includes("filter") || topic.includes("urutkan") || topic.includes("sql")) return "SELECT membaca kolom yang dibutuhkan; WHERE menyaring baris dan ORDER BY mengurutkan hasil. Contoh: SELECT nama FROM siswa WHERE aktif = 1 ORDER BY nama; gunakan filter yang sesuai agar query tetap jelas.";
  if (topic.includes("constraint") || topic.includes("integritas")) return "Constraint seperti NOT NULL, UNIQUE, CHECK, PRIMARY KEY, dan FOREIGN KEY menjaga aturan data di tingkat basis data. Gunakan aturan eksplisit supaya aplikasi berbeda tetap menjaga integritas yang sama.";
  if (topic.includes("index") || topic.includes("rencana eksekusi") || topic.includes("pencarian")) return "Index dapat mempercepat pencarian pada kolom yang sering dipakai, tetapi menambah ruang dan biaya saat menulis data. Periksa rencana eksekusi sebelum menambah index dan ukur query pada pola penggunaan yang nyata.";
  if (topic.includes("transaksi") || topic.includes("rollback") || topic.includes("konsisten") || topic.includes("konsisten")) return "Kelompokkan operasi yang harus berhasil bersama ke dalam transaksi. Commit saat seluruh langkah berhasil dan rollback bila ada kegagalan agar saldo, relasi, atau status tidak tertinggal setengah jalan.";
  if (topic.includes("group by") || topic.includes("agregasi")) return "Fungsi COUNT, SUM, dan AVG merangkum beberapa baris; GROUP BY membentuk kelompok untuk tiap nilai kategori. Gunakan HAVING untuk menyaring hasil agregasi dan pastikan kolom non-agregat tercantum di GROUP BY.";
  if (topic.includes("skema") || topic.includes("tabel")) return "Rancang skema dari kebutuhan aplikasi: tentukan kolom, tipe data, kunci, relasi, dan batasan. Pilih tipe yang cukup presisi dan hindari menyimpan beberapa nilai tak terstruktur dalam satu kolom bila perlu dicari atau dihubungkan.";
  return "Petakan kebutuhan data, tulis query yang eksplisit, dan periksa hasilnya terhadap aturan bisnis. Catat asumsi relasi serta batasan integritas agar perubahan skema mudah dipahami dan aman.";
}

export function buildCurriculum(classId: string, cohortIndex: number): CourseModule[] {
  const variant = lessonVariants[cohortIndex % lessonVariants.length];
  const subjects: { subject: Subject; topics: string[]; lessonsByModule: string[][]; moduleTitles: string[] }[] = [
    {
      subject: "Web Lanjutan",
      topics: webTopicNames[cohortIndex % webTopicNames.length],
      lessonsByModule: variant.web,
      moduleTitles: [
        ["Komponen dan state", "Integrasi aplikasi web"],
        ["JavaScript asinkron", "Aplikasi berbasis layanan"],
        ["Kinerja dan aksesibilitas", "Keamanan aplikasi"],
      ][cohortIndex % 3],
    },
    {
      subject: "Basis Data",
      topics: dbTopicNames[cohortIndex % dbTopicNames.length],
      lessonsByModule: variant.database,
      moduleTitles: [
        ["Merancang basis data", "Menulis query SQL"],
        ["Skema dan relasi", "Mengolah data"],
        ["Normalisasi dan integritas", "Query dan transaksi"],
      ][cohortIndex % 3],
    },
  ];

  return subjects.flatMap(({ subject, topics, lessonsByModule, moduleTitles }, subjectIndex) =>
    moduleTitles.map((moduleTitle, moduleIndex) => {
      const moduleId = `${classId}-${subjectIndex}-m${moduleIndex + 1}`;
      const moduleLessons = lessonsByModule[moduleIndex] ?? [];
      const topicList: Topic[] = topics.map((topicTitle, topicIndex) => {
        const topicId = `${moduleId}-t${topicIndex + 1}`;
        const lessonA = moduleLessons[topicIndex * 2]!;
        const lessonB = moduleLessons[topicIndex * 2 + 1]!;
        return {
          id: topicId,
          title: topicTitle,
          lessons: [lessonA, lessonB].map((title, lessonIndex) => {
          const id = `${topicId}-l${lessonIndex + 1}`;
            const content = lessonContentFor(subject, title);
            const summary = `${content.split(". ")[0]}.`;
            return {
              id,
              title,
              minutes: 12 + moduleIndex * 4 + lessonIndex * 3,
              summary,
              content,
            };
          }),
        };
      });
      return {
        id: moduleId,
        classId,
        subject,
        title: moduleTitle,
        description: subject === "Web Lanjutan"
          ? "Membangun pengalaman web yang terstruktur, responsif, dan terhubung."
          : "Memodelkan data dan mengolahnya secara konsisten dengan SQL.",
        topics: topicList,
      };
    }),
  );
}

function getFirstLesson(module: CourseModule) {
  return module.topics[0].lessons[0];
}

export function buildSeedQuizzes(classId: string, modules: CourseModule[]): Quiz[] {
  const subjectModules = SUBJECTS.map((subject) => modules.find((module) => module.subject === subject)!);
  return subjectModules.map((module, index) => {
    const lesson = getFirstLesson(module);
    const isWeb = module.subject === "Web Lanjutan";
    return {
      id: `${classId}-quiz-${index + 1}`,
      classId,
      subject: module.subject,
      moduleId: module.id,
      lessonId: lesson.id,
      title: isWeb ? "Cek Pemahaman: Web Lanjutan" : "Cek Pemahaman: Basis Data",
      description: isWeb
        ? "Pastikan konsep pengembangan web pada modul ini sudah dipahami."
        : "Uji pemahamanmu tentang pemodelan dan pengolahan data.",
      passPercent: 70,
      maxAttempts: 3,
      showExplanation: true,
      questions: isWeb
        ? [
            { id: `${classId}-wq1`, type: "mcq", prompt: "Apa manfaat utama memecah antarmuka menjadi komponen kecil?", choices: ["Memudahkan penggunaan ulang dan pemeliharaan", "Menghapus kebutuhan struktur HTML", "Membuat semua data menjadi publik", "Menghindari seluruh validasi"], answer: "Memudahkan penggunaan ulang dan pemeliharaan", explanation: "Komponen terfokus dapat digunakan kembali dan lebih mudah diuji." },
            { id: `${classId}-wq2`, type: "mcq", prompt: "Saat meminta data dari layanan web, status apa yang sebaiknya ditangani antarmuka?", choices: ["Loading, berhasil, dan error", "Hanya warna tombol", "Hanya ukuran font", "Tidak perlu status apa pun"], answer: "Loading, berhasil, dan error", explanation: "State tersebut membantu pengguna memahami proses permintaan data." },
            { id: `${classId}-wq3`, type: "essay", prompt: "Jelaskan satu langkah yang akan kamu lakukan untuk memvalidasi input formulir sebelum diproses." },
          ]
        : [
            { id: `${classId}-dq1`, type: "mcq", prompt: "Apa fungsi primary key pada sebuah tabel?", choices: ["Mengidentifikasi setiap baris secara unik", "Menyimpan semua tabel lain", "Mengurutkan hasil query secara otomatis", "Menghapus relasi data"], answer: "Mengidentifikasi setiap baris secara unik", explanation: "Primary key memberi identitas unik untuk setiap record." },
            { id: `${classId}-dq2`, type: "mcq", prompt: "Kapan JOIN digunakan dalam SQL?", choices: ["Saat menggabungkan data dari tabel terkait", "Saat mengganti nama database", "Saat menghapus constraint", "Saat membuat tampilan halaman"], answer: "Saat menggabungkan data dari tabel terkait", explanation: "JOIN menggabungkan baris antar tabel melalui kolom yang berhubungan." },
            { id: `${classId}-dq3`, type: "essay", prompt: "Jelaskan mengapa relasi antar tabel perlu dirancang dengan konsisten." },
          ],
    };
  });
}

export function createInitialData(): AppData {
  const now = new Date().toISOString();
  const classes: CourseClass[] = [
    { id: "class-a", name: "PeTIK Web Development A", code: "PETIK-WEB-A", active: true, cohortIndex: 0 },
    { id: "class-b", name: "PeTIK Web Development B", code: "PETIK-WEB-B", active: true, cohortIndex: 1 },
    { id: "class-c", name: "PeTIK Web Development C", code: "PETIK-WEB-C", active: true, cohortIndex: 2 },
  ];
  const modules = classes.flatMap((courseClass) => buildCurriculum(courseClass.id, courseClass.cohortIndex));
  const quizzes = classes.flatMap((courseClass) => buildSeedQuizzes(courseClass.id, modules.filter((module) => module.classId === courseClass.id)));
  const allLessons = modules.flatMap((module) => module.topics.flatMap((topic) => topic.lessons));
  const studentDone = allLessons.filter((lesson) => lesson.id.startsWith("class-a-")).slice(0, 3).map((lesson) => lesson.id);
  return {
    version: 1,
    users: [
      { id: "admin-1", username: "admin", email: "admin@petik.local", password: "admin123", name: "Administrator PeTIK", role: "admin", status: "active", assignedClassIds: [], createdAt: now },
      { id: "student-1", username: "siswa", email: "siswa@petik.local", password: "belajar123", name: "Nadia Putri", role: "student", status: "active", classId: "class-a", assignedClassIds: [], createdAt: now },
      { id: "instructor-1", username: "instruktur", email: "instruktur@petik.local", password: "ajar123", name: "Bima Santoso", role: "instructor", status: "active", assignedClassIds: ["class-a"], createdAt: now },
    ],
    classes,
    modules,
    quizzes,
    submissions: [],
    discussions: [
      { id: "discussion-1", classId: "class-a", subject: "Web Lanjutan", lessonId: modules.find((module) => module.classId === "class-a" && module.subject === "Web Lanjutan")?.topics[0].lessons[0].id, userId: "student-1", userName: "Nadia Putri", question: "Kapan sebaiknya state formulir dipisah menjadi beberapa komponen?", answer: "Pisahkan ketika bagian form punya tanggung jawab yang jelas atau dapat digunakan kembali.", answerBy: "Bima Santoso", status: "instructor", hidden: false, createdAt: now },
      { id: "discussion-2", classId: "class-a", subject: "Basis Data", userId: "student-1", userName: "Nadia Putri", question: "Apa perbedaan primary key dan foreign key?", status: "unanswered", hidden: false, createdAt: now },
    ],
    notes: [
      { id: "note-1", userId: "student-1", title: "Ingat tentang JOIN", body: "JOIN menghubungkan data dari tabel melalui kolom yang berkaitan. Coba ulangi contoh INNER JOIN.", lessonId: modules.find((module) => module.classId === "class-a" && module.subject === "Basis Data")?.topics[0].lessons[0].id, updatedAt: now },
    ],
    notifications: [
      { id: "notif-1", title: "Lanjutkan roadmap-mu", body: "Materi berikutnya sudah menunggu di kelas PeTIK Web Development A.", type: "material", classId: "class-a", recipientRole: "student", read: false, createdAt: now },
      { id: "notif-2", title: "Ada pertanyaan baru", body: "Siswa menanyakan relasi primary key dan foreign key.", type: "question", classId: "class-a", recipientRole: "instructor", read: false, createdAt: now },
    ],
    completedLessonIdsByUser: { "student-1": studentDone },
    settings: { allowStudentRegistration: true, allowInstructorRegistration: true },
    sessionUserId: null,
  };
}
