const loginsession = localStorage.getItem("sessionUser");
const datasession = JSON.parse(loginsession);
const profilAkun = document.getElementById("ProfilAkun");
const FotoProfile = document.getElementById("FotoProfil");
const getUser = localStorage.getItem("users");
const dataUser = JSON.parse(getUser);

if (datasession === 1) {
  FotoProfile.src = "../assets/images/avatar/pp2.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}
if (datasession === 2) {
  FotoProfile.src = "../assets/images/avatar/pp.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}
if (datasession === 3) {
  FotoProfile.src = "../assets/images/avatar/pp3.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}

if (datasession === 4) {
  FotoProfile.src = "../assets/images/avatar/pp4.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}

// kurikulum.js - Role-based visibility & CRUD Materi
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

// kelas milik user: pakai kelasId, kalau tidak ada cari lewat nama kelas
function getKelasIdUser(user) {
  if (user.kelasId) return user.kelasId;
  const kelas = JSON.parse(localStorage.getItem("kelas") || "[]");
  const nama = user.Kelas || user.kelas;
  const k = kelas.find((x) => x.namaKelas === nama);
  return k ? k.id : null;
}

document.addEventListener("DOMContentLoaded", () => {
  // Ambil session user
  const sessionUser = localStorage.getItem("sessionUser");

  if (!sessionUser) {
    window.location.href = "login.html";
    return;
  }

  const userId = parseInt(sessionUser);

  // Ambil data users dari database
  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const currentUser = users.find((u) => u.id === userId);

  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  // Elemen-elemen yang akan di-toggle
  const instrukturSection = document.getElementById("kurikulumInstruktur");
  const siswaSection = document.getElementById("kurikulumSiswa");

  // Sembunyikan semua section dulu
  if (instrukturSection) instrukturSection.classList.add("d-none");
  if (siswaSection) siswaSection.classList.add("d-none");

  // Tampilkan section sesuai role
  if (currentUser.role === "instruktur" || currentUser.role === "admin") {
    if (instrukturSection) instrukturSection.classList.remove("d-none");
    renderMateriAdmin(currentUser);
    setupFormTambahMateri();
  } else if (currentUser.role === "siswa") {
    if (siswaSection) siswaSection.classList.remove("d-none");
    renderMateriSiswa(currentUser);
  }
});

// Fungsi render materi untuk admin/instruktur
function renderMateriAdmin(user) {
  const materiData = JSON.parse(localStorage.getItem("materi") || "[]");
  const container = document.getElementById("materiAdminContainer");

  if (!container) return;

  // Filter materi (admin lihat semua, instruktur lihat miliknya saja)
  let materiToShow = materiData;
  if (user.role === "instruktur") {
    materiToShow = materiData.filter((m) => m.guruId === user.id);
  }

  // Render HTML
  container.innerHTML = materiToShow
    .map(
      (materi, index) => `
    <section class="row g-3">
      <div class="col-12 col-xl-12">
        <a href="roadmap.html?id=${materi.id}" class="text-decoration-none text-dark">
          <div class="panel-petik d-flex gap-3">
            <img src="../assets/images/svg/kurikulum 1 photo.svg" alt="" class="w-15 h-auto" />
            <div>
              <h5 class="fw-bold">${esc(materi.judul)}</h5>
              <p class="text-secondary">${esc(materi.deskripsi)}</p>
            </div>
          </div>
        </a>
      </div>
    </section>
    ${index < materiToShow.length - 1 ? "<br>" : ""}
  `,
    )
    .join("");
}

// Fungsi render materi untuk siswa
function renderMateriSiswa(user) {
  const materiData = JSON.parse(localStorage.getItem("materi") || "[]");
  const container = document.getElementById("materiSiswaContainer");

  if (!container) return;

  // Filter materi untuk kelas siswa
  const materiUntukSiswa = materiData.filter(
    (m) => m.kelasId === getKelasIdUser(user),
  );

  // Render HTML
  container.innerHTML = materiUntukSiswa
    .map(
      (materi, index) => `
    <section class="row g-3">
      <div class="col-12 col-xl-12">
        <a href="roadmap.html?id=${materi.id}" class="text-decoration-none text-dark">
          <div class="panel-petik d-flex gap-3">
            <img src="../assets/images/svg/kurikulum 1 photo.svg" alt="" class="w-15 h-auto" />
            <div>
              <h5 class="fw-bold">${esc(materi.judul)}</h5>
              <p class="text-secondary">${esc(materi.deskripsi)}</p>
            </div>
          </div>
        </a>
      </div>
    </section>
    ${index < materiUntukSiswa.length - 1 ? "<br>" : ""}
  `,
    )
    .join("");
}

// Fungsi setup form tambah materi
function setupFormTambahMateri() {
  const form = document.getElementById("formTambahMateri");

  if (!form) {
    console.error("Form #formTambahMateri tidak ditemukan!");
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const materiData = JSON.parse(localStorage.getItem("materi") || "[]");
    console.log("Form disubmit!");

    // Ambil data dari form
    const judul = document.getElementById("judulMateri").value;
    const deskripsi = document.getElementById("deskripsiMateri").value;

    // Ambil data user yang login
    const sessionUser = JSON.parse(localStorage.getItem("sessionUser"));
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const currentUser = users.find((u) => u.id === sessionUser);

    const generateNewId = () => {
      if (materiData.length === 0) return 1;
      const allIds = materiData.map((user) => user.id);
      const maxId = Math.max(...allIds);
      return maxId + 1;
    };

    // Buat objek materi baru
    const materiBaru = {
      id: generateNewId(),
      judul: judul,
      deskripsi: deskripsi,
      guruId: currentUser.id,
      kelasId: getKelasIdUser(currentUser) || 1,
    };

    // Simpan ke localStorage

    materiData.push(materiBaru);
    localStorage.setItem("materi", JSON.stringify(materiData));

    // Tutup modal
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("modalTambahKurikulum"),
    );
    modal.hide();

    // Reset form
    form.reset();

    // Render ulang materi
    renderMateriAdmin(currentUser);

    // Tampilkan alert sukses
    alert("Materi berhasil ditambahkan!");
  });
}
