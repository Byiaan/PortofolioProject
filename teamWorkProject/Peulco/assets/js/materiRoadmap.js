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

// materiRoadmap.js - materiRoadmap.html?id=<isiRoadMapId>&m=<materiId>
// Semua konten (judul, deskripsi, isi) diambil dari database.js (localStorage),
// untuk semua materi (Web Lanjut, Basis Data, dst) dan semua role.
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

document.addEventListener("DOMContentLoaded", () => {
  const sessionUser = localStorage.getItem("sessionUser");
  if (!sessionUser) return (window.location.href = "login.html");

  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const currentUser = users.find((u) => u.id === parseInt(sessionUser));
  if (!currentUser) return (window.location.href = "login.html");

  const params = new URLSearchParams(window.location.search);
  const itemId = parseInt(params.get("id")) || 1;

  const roadMap = JSON.parse(localStorage.getItem("roadMap") || "[]");
  const item = roadMap.find((r) => r.id === itemId);
  if (!item) return (window.location.href = "kurikulum.html");

  const materiId = item.materiId; // materi induk, dari data (bukan dari URL)
  const urutan = roadMap
    .filter((r) => r.materiId === materiId)
    .sort((a, b) => a.id - b.id);
  const idx = urutan.findIndex((r) => r.id === itemId);
  const kembali = `roadmap.html?id=${materiId}`;

  const instrukturSection = document.getElementById("materiRoadmapInstruktur");
  const siswaSection = document.getElementById("materiRoadmapSiswa");
  instrukturSection?.classList.add("d-none");
  siswaSection?.classList.add("d-none");

  if (currentUser.role === "instruktur" || currentUser.role === "admin") {
    tampilkanMateri(instrukturSection, item, materiId, kembali, false);
    instrukturSection?.classList.remove("d-none");
  } else if (currentUser.role === "siswa") {
    const selesaiIds = getSelesaiIds(currentUser.id);
    // wajib selesai materi sebelumnya (dalam materi yang sama)
    if (idx > 0 && !selesaiIds.includes(urutan[idx - 1].id)) {
      alert("Selesaikan materi sebelumnya terlebih dahulu.");
      return (window.location.href = kembali);
    }
    tampilkanMateri(siswaSection, item, materiId, kembali, true);
    siswaSection?.classList.remove("d-none");
    setupTombolSelesai(currentUser, item.id, selesaiIds, kembali);
  }
});

function getSelesaiIds(userId) {
  const progress = JSON.parse(localStorage.getItem("progressSiswa") || "[]");
  return progress
    .filter((p) => p.userId === userId && p.status === "Selesai")
    .map((p) => p.isiRoadMapId);
}

// Bangun halaman materi sepenuhnya dari data (roadMap + isiRoadMap + materi).
function tampilkanMateri(section, item, materiId, kembali, untukSiswa) {
  if (!section) return;

  const isi = JSON.parse(localStorage.getItem("isiRoadMap") || "[]").find(
    (m) => m.id === item.id,
  );
  const materi = JSON.parse(localStorage.getItem("materi") || "[]").find(
    (m) => m.id === materiId,
  );

  // deskripsi panjang dari isiRoadMap; kalau kosong pakai deskripsi singkat.
  // Baris baru dipisah jadi paragraf sendiri.
  const teks = (isi && isi.deskripsi) || item.deskripsi || "";
  const paragraf = String(teks)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="text-muted">${esc(p)}</p>`)
    .join("");

  const tombol = untukSiswa
    ? `<div class="d-flex justify-content-end mt-4">
         <button type="button" class="btn btn-info btn-selesai text-white px-4 py-2 fw-semibold shadow-sm rounded-pill">
           Selesaikan Materi <i class="bi bi-arrow-right ms-2"></i>
         </button>
       </div>`
    : "";

  section.innerHTML = `
    <div class="m-5" data-materi="${item.id}">
      <div class="row d-flex justify-content-between">
        <div class="col-auto">
          <h6 class="text-secondary">${esc(materi ? materi.judul : "")}</h6>
          <h1 class="fw-bold">${esc(item.daftarMateri)}</h1>
          <h6 class="text-secondary">${esc(item.deskripsi)}</h6>
        </div>
        <div class="col-auto">
          <a class="fw-bold i-hover" href="${kembali}">Kembali</a>
        </div>
      </div>
      <hr class="mt-4" />
      <section>
        <div class="${untukSiswa ? "panel" : "card"} border-0 shadow-sm p-4 mb-4">
          <h5 class="fw-bold mb-3 text-dark">Apa itu ${esc(item.daftarMateri)} ?</h5>
          ${paragraf}
          ${tombol}
        </div>
      </section>
    </div>`;
}

function setupTombolSelesai(user, itemId, selesaiIds, kembali) {
  const tombol = document.querySelector(
    `#materiRoadmapSiswa [data-materi="${itemId}"] .btn-selesai`,
  );
  if (!tombol) return;

  if (selesaiIds.includes(itemId)) {
    tombol.disabled = true;
    tombol.textContent = "Sudah Selesai";
    return;
  }

  tombol.addEventListener("click", () => {

    const progressData = JSON.parse(
      localStorage.getItem("progressSiswa") || "[]",
    );
    const ada = progressData.find(
      (p) => p.userId === user.id && p.isiRoadMapId === itemId,
    );

    // bikin id baru secara berurutan
    const generateNewId = () => {
      if (progressData.length === 0) return 1;

      const allIds = progressData.map((note) => note.id);
      const maxId = Math.max(...allIds);
      return maxId + 1;
    };

    // push ke localstorage 
    const isiRoadMap = JSON.parse(localStorage.getItem("isiRoadMap"))
    const findProgress = 100 / isiRoadMap.length
    if (ada) {
      ada.progressRate = findProgress;
      ada.status = "Selesai";
    } else {
      progressData.push({
        id: generateNewId(),
        userId: user.id,
        isiRoadMapId: itemId,
        progressRate: parseInt(findProgress),
        status: "Selesai",
      });
    }

    localStorage.setItem("progressSiswa", JSON.stringify(progressData));
    alert("Selamat! Anda telah menyelesaikan materi ini.");
    window.location.href = kembali;
  });
}
