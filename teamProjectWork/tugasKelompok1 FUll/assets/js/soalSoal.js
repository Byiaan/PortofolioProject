const profilAkun = document.getElementById("ProfilAkun");
const FotoProfile = document.getElementById("FotoProfil");
const loginsession = localStorage.getItem("sessionUser");
const datasession = JSON.parse(loginsession);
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