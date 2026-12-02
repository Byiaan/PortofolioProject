//Validasi session User
const dashboardSiswa = document.getElementById("dashboardSiswa");
const dashboardInstruktur = document.getElementById("dashboardInstruktur");
const dashboardAdmin = document.getElementById("dashboardAdmin");
const profilAkun = document.getElementById("ProfilAkun");
const FotoProfile = document.getElementById("FotoProfil");
const kurikulumSidebar = document.getElementById("kurikulumSidebar");
const soalSoalSidebar = document.getElementById("soalSoalSidebar");

const loginsession = localStorage.getItem("sessionUser");
const datasession = JSON.parse(loginsession);

const getUser = localStorage.getItem("users");
const dataUser = JSON.parse(getUser);

const getProgress = localStorage.getItem("progressSiswa");
const progressMateri = JSON.parse(getProgress);

const getIsiRoadmap = JSON.parse(localStorage.getItem("isiRoadMap"));
const tabelData = document.getElementById("tabelMateri");

const objKelas = JSON.parse(localStorage.getItem("kelas"))

const totalUsers = document.getElementById("totalUsers");
const totalClassActive = document.getElementById("totalClassActive");

// menampilkan total akun dan kelas di dashboard admin
totalUsers.innerHTML = dataUser.length
const findClassActive = dataUser.filter((e)=> e.kelas === objKelas.namaKelas);
totalClassActive.innerHTML = findClassActive.length

// Filter progress berdasarkan siswa yang sedang login
const filterProgress = progressMateri.filter(
  (data) => data.userId === datasession
);

// Tampilkan progress siswa
filterProgress.forEach((data, index) => {
  const findMateri = getIsiRoadmap.find(
    (e) => e.id === data.isiRoadMapId
  );
  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${index + 1}</td>
    <td>${findMateri ? findMateri.daftarMateri : "Materi tidak ditemukan"}</td>
    <td>${data.status}</td>
  `;

  tabelData.appendChild(tr);
});

//peringkat di halaman instruktur
const dataPeringkat = document.getElementById("dataPeringkat");
const dataSiswa = dataUser.filter((e) => e.role === "siswa");

const peringkatSiswa = dataSiswa.map((data) => {
  const findProgress = progressMateri.filter(
    (e) => e.userId === data.id
  );
  const totalProgress = findProgress.reduce(
    (acc, curr) => acc + curr.progressRate,
    0
  );
  return {
  nama: data.namaPengguna,
  kelas: data.kelas,
  progress: totalProgress
  };
});

peringkatSiswa.sort((a, b) => b.progress - a.progress);
dataPeringkat.innerHTML = "";
peringkatSiswa.forEach((data, index) => {
  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${index + 1}</td>
    <td>${data.nama}</td>
    <td>${data.kelas}</td>
  `;

  dataPeringkat.appendChild(tr);
});
console.table(peringkatSiswa);
console.log(progressMateri);
console.log(peringkatSiswa);

//progress perSiswa
dataSiswa.forEach((data, index) => {
  const findProgress = progressMateri.filter(
    (e) => e.userId === data.id
  );
  const totalProgress = findProgress.reduce(
  (acc, curr) => acc + Number(curr.progressRate),
  0
);
  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${index + 1}</td>
    <td>${data.namaPengguna}</td>
    <td>${data.kelas || "Tidak Termasuk"}</td>
    <td>${parseInt(totalProgress)}%</td>
  `;
  tabelInstruktur.appendChild(tr);
});

//login session dan nama profile
const namaDashboard = document.getElementById("namaDashboard");
const findUserLogin = dataUser.find(function (e) {
  return e.id === datasession;
});
if (findUserLogin) {
  namaDashboard.textContent = ("Hallo, ") + findUserLogin.namaPengguna;
}

if (datasession === 1) {
  dashboardInstruktur.classList.add("d-none");
  dashboardSiswa.classList.add("d-none");
  kurikulumSidebar.classList.add("d-none");
  soalSoalSidebar.classList.add("d-none");
  FotoProfile.src = "../assets/images/avatar/pp2.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}

if (datasession === 2) {
  dashboardInstruktur.classList.add("d-none");
  dashboardAdmin.classList.add("d-none");
  FotoProfile.src = "../assets/images/avatar/pp3.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}
if (datasession === 3) {
  dashboardSiswa.classList.add("d-none");
  dashboardAdmin.classList.add("d-none");
  FotoProfile.src = "../assets/images/avatar/pp.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}


if (datasession === 4) {
  dashboardInstruktur.classList.add("d-none");
  dashboardAdmin.classList.add("d-none");
  FotoProfile.src = "../assets/images/avatar/pp4.jpg";
  const findUsername = dataUser.find((e) => e.id === datasession);
  profilAkun.textContent = findUsername.namaPengguna;
}

// Fungsi untuk memperbarui progress bar

//circle buat guru
function setProgress(percent) {
  const circle = document.getElementById("progressCircle");
  const text = document.getElementById("progressValue");

  // Hitung derajat sudut (360 derajat = 100%)
  const degrees = (percent / 100) * 360;
  circle.style.background = `conic-gradient(#069DBB ${degrees}deg, #e0e0e0 ${degrees}deg)`;
  text.textContent = `${percent}%`;
}

const getObjProgressSiswa = JSON.parse(localStorage.getItem("progressSiswa"));
const findTotalProgress = getObjProgressSiswa.reduce((acc,curr)=> acc + Number(curr.progressRate),0);

const getObjUsersSiswa = JSON.parse(localStorage.getItem("users"));
const findUsersSiswa = getObjUsersSiswa.filter((e)=> e.role === "siswa");

const avgProgress = findUsersSiswa.length > 0 ? findTotalProgress / findUsersSiswa.length : 0;

let currentPercent = 0;
const targetPercent = Math.round(avgProgress); //nilai progres

const interval = setInterval(() => {
  if (currentPercent >= targetPercent) {
    clearInterval(interval);
  } else {
    currentPercent++;
    setProgress(currentPercent);
  }
}, 20);


// circle buat siswa
function setProgress1(percent1) {
  const circle1 = document.getElementById("progressCircle1");
  const text1 = document.getElementById("progressValue1");
  // Hitung derajat sudut (360 derajat = 100%)
  const degrees1 = (percent1 / 100) * 360;

  circle1.style.background = `conic-gradient(#069DBB ${degrees1}deg, #e0e0e0 ${degrees1}deg)`;
  text1.textContent = `${percent1}%`;
}


//tampilan persenan dari gweh
const objProgress = JSON.parse(localStorage.getItem("progressSiswa"));
const findProgress = objProgress
  .filter((e) => e.userId === datasession)
  .reduce((acc, curr) => acc + curr.progressRate, 0);

let currentPercent1 = 0;
const targetPercent1 = parseInt(findProgress);
const interval1 = setInterval(() => {
  if (currentPercent1 >= targetPercent1) {
    clearInterval(interval1);
  } else {
    currentPercent1++;
    setProgress1(currentPercent1);
  }
}, 20);

const tbodyPengguna = document.getElementById("tbody1");
function getPengguna() {
  tbodyPengguna.innerHTML = "";
  dataUser.forEach((element, index) => {
    let tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${element.namaPengguna}</td>
        <td>${element.role}</td>
        <td>${!element.kelas ? "Tidak Termasuk" : element.kelas}</td>
        <td>${element.status}</td>
    `;
    tbodyPengguna.appendChild(tr);
  });
}
getPengguna();