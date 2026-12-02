document.addEventListener("DOMContentLoaded", (e) => {
  e.preventDefault();

  const profilAkun = document.getElementById("ProfilAkun");
  const FotoProfile = document.getElementById("FotoProfil");
  const getUser = localStorage.getItem("users");
  const dataUser = JSON.parse(getUser);

  //   authentication sessionUser
  const notesSiswa = document.getElementById("notesSiswa");
  const notesInstruktur = document.getElementById("notesInstruktur");
  const notesAdmin = document.getElementById("notesAdmin");

  const loginsession = localStorage.getItem("sessionUser");
  const datasession = JSON.parse(loginsession);

  const kurikulumSidebar = document.getElementById("kurikulumSidebar");
  const soalSoalSidebar = document.getElementById("soalSoalSidebar");

  if (datasession === 2) {
    notesInstruktur.classList.add("d-none");
    notesAdmin.classList.add("d-none");

    FotoProfile.src = "../assets/images/avatar/pp.jpg";
    const findUsername = dataUser.find((e) => e.id === datasession);
    profilAkun.textContent = findUsername.namaPengguna;
  }

  if (datasession === 1) {
    notesInstruktur.classList.add("d-none");
    notesSiswa.classList.add("d-none");
    kurikulumSidebar.classList.add("d-none");
    soalSoalSidebar.classList.add("d-none");

    FotoProfile.src = "../assets/images/avatar/pp2.jpg";
    const findUsername = dataUser.find((e) => e.id === datasession);
    profilAkun.textContent = findUsername.namaPengguna;
  }

  if (datasession === 3) {
    notesSiswa.classList.add("d-none");
    notesAdmin.classList.add("d-none");

    FotoProfile.src = "../assets/images/avatar/pp3.jpg";
    const findUsername = dataUser.find((e) => e.id === datasession);
    profilAkun.textContent = findUsername.namaPengguna;
  }

  if (datasession === 4) {
    notesInstruktur.classList.add("d-none");
    notesAdmin.classList.add("d-none");
    FotoProfile.src = "../assets/images/avatar/pp4.jpg";
    const findUsername = dataUser.find((e) => e.id === datasession);
    profilAkun.textContent = findUsername.namaPengguna;
  }

  //   modal buat push isi notes
  const formInputNotes = document.getElementById("formAddNotes");
  const desc = document.getElementById("noteDescription");
  const title = document.getElementById("noteTitle");
  const errModal = document.getElementById("errModal");

  // form modal
  formInputNotes.addEventListener("submit", (event) => {
    const valTitle = title.value.trim();
    const valDesc = desc.value.trim();

    const authModal = valTitle === "" || valDesc === "";
    if (authModal) {
      event.preventDefault();
      title.classList.add("is-invalid");
      desc.classList.add("is-invalid");

      errModal.textContent = "harap isi terlebih dahulu";
      return;
    }

    // ambil data localtrorage notes
    const getNotes = localStorage.getItem("notes");
    const objNotes = JSON.parse(getNotes);

    const generateNewId = () => {
      if (objNotes.length === 0) return 1;

      const allIds = objNotes.map((note) => note.id);
      const maxId = Math.max(...allIds);
      return maxId + 1;
    };

    // ambil data user localstorage
    const getUsers = localStorage.getItem("users");
    const objUsers = JSON.parse(getUsers);

    const findUserId = objUsers.find((e) => e.id === datasession);

    const newNotes = {
      id: generateNewId(),
      usersId: findUserId.id,
      judul: valTitle,
      deskripsi: valDesc,
    };

    objNotes.push(newNotes);
    localStorage.setItem("notes", JSON.stringify(objNotes));
  });

  // reset form
  title.addEventListener("input", (e) => {
    title.classList.remove("is-invalid");
    errModal.textContent = "";
  });

  desc.addEventListener("input", (e) => {
    desc.classList.remove("is-invalid");
    errModal.textContent = "";
  });

  // reset modal
  const modalCatatan = document.getElementById("modalTambahCatatan");
  // hidden.bs.modal = event bawaan bootstrap buat event ketika modal di tutup
  modalCatatan.addEventListener("hidden.bs.modal", function () {
    document.getElementById("formAddNotes").reset();

    title.classList.remove("is-invalid");
    desc.classList.remove("is-invalid");

    errModal.textContent = "";
  });

  // function tampilin notes
  const notesPlaceSiswa = document.getElementById("notesPlaceSiswa");
  const notesPlaceInstruktur = document.getElementById("notesPlaceInstruktur");
  const notesPlaceAdmin = document.getElementById("notesPlaceAdmin");

  // ambil data localtrorage notes
  const getNotes = localStorage.getItem("notes");
  const objNotes = JSON.parse(getNotes);
  const findNotes = objNotes.filter((e) => e.usersId === datasession);

  function showNotes() {
    if (datasession === 2) {
      notesPlaceSiswa.innerHTML = "";
      findNotes.forEach((element, index) => {
        notesPlaceSiswa.innerHTML += `
        <div class="col-12 col-md-6 col-lg-4">
              <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <h5 class="text-dark mb-0">${element.judul}</h5>
                  <div class="d-flex gap-2 text-muted">
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;" onclick="deleteNotes(${index})">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
                <div class="card-body bg-light rounded-3 p-3">
                  <p class="text-muted mb-0">${element.deskripsi}</p>
                </div>
              </div>
            </div>
        `;
      });
    }

    if (datasession === 4) {
      notesPlaceSiswa.innerHTML = "";
      findNotes.forEach((element, index) => {
        notesPlaceSiswa.innerHTML += `
        <div class="col-12 col-md-6 col-lg-4">
              <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <h5 class="text-dark mb-0">${element.judul}</h5>
                  <div class="d-flex gap-2 text-muted">
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;" onclick="deleteNotes(${index})">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
                <div class="card-body bg-light rounded-3 p-3">
                  <p class="text-muted mb-0">${element.deskripsi}</p>
                </div>
              </div>
            </div>
        `;
      });
    }

    if (datasession === 1) {
      notesPlaceAdmin.innerHTML = "";
      findNotes.forEach((element, index) => {
        notesPlaceAdmin.innerHTML += `
        <div class="col-12 col-md-6 col-lg-4">
              <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <h5 class="text-dark mb-0">${element.judul}</h5>
                  <div class="d-flex gap-2 text-muted">
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;" onclick="deleteNotes(${index})">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
                <div class="card-body bg-light rounded-3 p-3">
                  <p class="text-muted mb-0">${element.deskripsi}</p>
                </div>
              </div>
            </div>
        `;
      });
    }

    if (datasession === 3) {
      notesPlaceInstruktur.innerHTML = "";
      findNotes.forEach((element, index) => {
        notesPlaceInstruktur.innerHTML += `
        <div class="col-12 col-md-6 col-lg-4">
              <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <h5 class="text-dark mb-0">${element.judul}</h5>
                  <div class="d-flex gap-2 text-muted">
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-light rounded-3 p-1" style="width: 24px; height: 24px;" onclick="deleteNotes(${index})">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
                <div class="card-body bg-light rounded-3 p-3">
                  <p class="text-muted mb-0">${element.deskripsi}</p>
                </div>
              </div>
            </div>
        `;
      });
    }
    
  }
  showNotes();
  // function hapus notes
  window.deleteNotes = function (index) {
    Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Notes yang dihapus tidak dapat dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        const objNotes = JSON.parse(localStorage.getItem("notes"));
        objNotes.splice(index, 1);
        localStorage.setItem("notes", JSON.stringify(objNotes));
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Notes berhasil dihapus",
          timer: 3000,
          showConfirmButton: false,
        });
        showNotes();
        location.reload();
      }
    });
  };
});
