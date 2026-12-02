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

// roadmap.js - Roadmap dinamis per materi (roadmap.html?id=<materiId>)
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

const IKON = [
  ["array", "fa-database"],
  ["dom", "fa-file-lines"],
  ["try", "fa-triangle-exclamation"],
  ["localstorage", "fa-floppy-disk"],
  ["asynchronous", "fa-stopwatch"],
  ["relational", "fa-table"],
  ["normalisasi", "fa-diagram-project"],
  ["ddl", "fa-screwdriver-wrench"],
  ["dml", "fa-pen-to-square"],
  ["select", "fa-magnifying-glass"],
];
function ikonUntuk(nama) {
  const n = nama.toLowerCase();
  const hit = IKON.find(([kunci]) => n.includes(kunci));
  return hit ? hit[1] : "fa-book";
}

document.addEventListener("DOMContentLoaded", () => {
  const sessionUser = localStorage.getItem("sessionUser");
  if (!sessionUser) return (window.location.href = "login.html");

  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const currentUser = users.find((u) => u.id === parseInt(sessionUser));
  if (!currentUser) return (window.location.href = "login.html");

  // materi dari URL: roadmap.html?id=2 (default: 1)
  const materiId =
    parseInt(new URLSearchParams(location.search).get("id")) || 1;
  const materi = JSON.parse(localStorage.getItem("materi") || "[]").find(
    (m) => m.id === materiId,
  );
  if (!materi) {
    alert("Materi tidak ditemukan.");
    return (window.location.href = "kurikulum.html");
  }
  document
    .querySelectorAll("[data-judul]")
    .forEach((el) => (el.textContent = materi.judul));

  const items = getItems(materiId);
  const instrukturSection = document.getElementById("roadmapInstruktur");
  const siswaSection = document.getElementById("roadmapSiswa");
  instrukturSection?.classList.add("d-none");
  siswaSection?.classList.add("d-none");

  if (currentUser.role === "instruktur" || currentUser.role === "admin") {
    instrukturSection?.classList.remove("d-none");
    renderKartu("carouselTrack", items, [], false, materiId); // semua terbuka
    setupFormTambahRoadmap(materiId);
  } else if (currentUser.role === "siswa") {
    siswaSection?.classList.remove("d-none");
    const selesaiIds = getSelesaiIds(currentUser.id);
    renderIkon(items, selesaiIds);
    renderKartu("carouselTrackSiswa", items, selesaiIds, true, materiId);
  }
});

// Daftar tahap roadmap milik satu materi (id item = id isiRoadMap)
function getItems(materiId) {
  const roadMap = JSON.parse(localStorage.getItem("roadMap") || "[]");
  return roadMap
    .filter((r) => r.materiId === materiId)
    .sort((a, b) => a.id - b.id);
}

function getSelesaiIds(userId) {
  const progress = JSON.parse(localStorage.getItem("progressSiswa") || "[]");
  return progress
    .filter((p) => p.userId === userId && p.status === "Selesai")
    .map((p) => p.isiRoadMapId);
}

function renderKartu(trackId, items, selesaiIds, kunciBerurutan, materiId) {
  const track = document.getElementById(trackId);
  if (!track) return;

  if (!items.length) {
    track.innerHTML =
      '<p class="text-secondary m-0 py-4">Roadmap untuk materi ini belum tersedia.</p>';
    return;
  }

  track.innerHTML = items
    .map((it, i) => {
      const terbuka =
        !kunciBerurutan || i === 0 || selesaiIds.includes(items[i - 1].id);
      return `
      <a href="materiRoadmap.html?id=${it.id}&m=${materiId}"
         data-terkunci="${!terbuka}"
         class="card card-materi bg-white flex-shrink-0 card-item text-decoration-none shadow-sm ${terbuka ? "" : "opacity-50"}"
         style="height:180px;cursor:${terbuka ? "pointer" : "not-allowed"}">
        <div class="card-body d-flex flex-column align-items-center justify-content-center text-center">
          <p class="text-dark fw-bold fs-5 mb-1">${esc(it.daftarMateri)}</p>
          <p class="small text-secondary mb-0">${esc(it.deskripsi)}</p>
        </div>
      </a>`;
    })
    .join("");

  // kartu terkunci tidak bisa dibuka
  track.onclick = (e) => {
    const a = e.target.closest('a[data-terkunci="true"]');
    if (a) {
      e.preventDefault();
      alert("Selesaikan materi sebelumnya terlebih dahulu.");
    }
  };
}

function renderIkon(items, selesaiIds) {
  const row = document.getElementById("iconRow");
  if (row) {
    row.innerHTML = items
      .map((it, i) => {
        const selesai = selesaiIds.includes(it.id);
        return `
        ${i > 0 ? '<div class="col-auto"><i class="fa-solid fa-arrow-right"></i></div>' : ""}
        <div class="col-auto ${selesai ? "text-petik" : "text-secondary"} d-flex flex-column justify-content-center align-items-center" data-icon="${it.id}">
          <i class="fa-solid ${ikonUntuk(it.daftarMateri)} fs-1 mb-2"></i>
          <small>${esc(it.daftarMateri)}</small>
        </div>`;
      })
      .join("");
  }

  const total = items.length;
  const jumlah = items.filter((it) => selesaiIds.includes(it.id)).length;

  const counter = document.getElementById("progress-count");
  if (counter) counter.textContent = jumlah;
  const totalEl = document.getElementById("progress-total");
  if (totalEl) totalEl.textContent = total;

  const label = document.getElementById("status-label");
  if (label) {
    const semua = total > 0 && jumlah === total;
    label.textContent = semua ? "Sudah Selesai" : "Belum Selesai";
    label.style.color = semua ? "#069DBB" : "";
  }
}

// Form modal "Tambah Materi Roadmap": simpan ke roadMap + isiRoadMap (id sama),
// lalu kartu muncul di roadmap instruktur dan otomatis di roadmap siswa.
function setupFormTambahRoadmap(materiId) {
  const form = document.getElementById("formTambahRoadmap");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const judul = document.getElementById("judulRoadmap").value.trim();
    const isi = document.getElementById("isiRoadmap").value.trim();
    let singkat = document
      .getElementById("deskripsiSingkatRoadmap")
      .value.trim();
    if (!judul || !isi) return;

    // kalau deskripsi singkat kosong, ambil dari awal isi materi
    if (!singkat) {
      const awal = isi.replace(/\s+/g, " ");
      singkat = awal.length > 100 ? awal.slice(0, 100).trim() + "..." : awal;
    }

    const roadMap = JSON.parse(localStorage.getItem("roadMap") || "[]");
    const isiRoadMap = JSON.parse(localStorage.getItem("isiRoadMap") || "[]");
    const materi = JSON.parse(localStorage.getItem("materi") || "[]");


    // id baru = id terbesar + 1 (dipakai sama di roadMap & isiRoadMap)
    const idBaru =
      Math.max(0, ...roadMap.map((r) => r.id), ...isiRoadMap.map((r) => r.id)) +
      1;

    // cari id buat materi

    roadMap.push({
      id: idBaru,
      materiId: materiId,
      daftarMateri: judul,
      deskripsi: singkat,
    });
    isiRoadMap.push({
      id: idBaru,
      roadMapId: idBaru,
      daftarMateri: judul,
      deskripsi: isi,
    });
    localStorage.setItem("roadMap", JSON.stringify(roadMap));
    localStorage.setItem("isiRoadMap", JSON.stringify(isiRoadMap));

    bootstrap.Modal.getInstance(
      document.getElementById("modalTambahRoadmap"),
    )?.hide();
    form.reset();

    renderKartu("carouselTrack", getItems(materiId), [], false, materiId);
    const track = document.getElementById("carouselTrack");
    track?.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    alert("Materi roadmap berhasil ditambahkan!");
  });
}
