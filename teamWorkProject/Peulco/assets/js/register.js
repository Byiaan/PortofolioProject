// function tampil select jurusan
function tampilSelectJurusan() {
  const select = document.getElementById("Pilih_Kelas");

  const getJurusan = localStorage.getItem("kelas");
  const objJurusan = JSON.parse(getJurusan);

  objJurusan.forEach((element, index) => {
    select.innerHTML += `
        <option value="${index + 1}">${element.namaKelas}</option>
        `;
  });
}
tampilSelectJurusan();

// registerForm

document.addEventListener("DOMContentLoaded", (e) => {
  const registerForm = document.getElementById("Register_Form");
  const registerUsername = document.getElementById("Register_Username");
  const registerNamaPengguna = document.getElementById("Nama_Pengguna");
  const registerPassword = document.getElementById("Register_Password");
  const registerEmail = document.getElementById("Register_Email");
  const select = document.getElementById("Pilih_Kelas");

  const userErr = document.getElementById("usernameRegisterErr");
  const namaErr = document.getElementById("namaPenggunaRegisterErr");
  const emailErr = document.getElementById("emailRegisterErr");
  const passErr = document.getElementById("passwordRegisterErr");
  const selectErr = document.getElementById("registerSelectErr");

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const usernameVal = registerUsername.value.trim();
    const namaPenggunaVal = registerNamaPengguna.value.trim();
    const emailVal = registerEmail.value.trim();
    const passwordVal = registerPassword.value.trim();
    const selectVal = select.value;

    const authNo =
      !usernameVal ||
      !namaPenggunaVal ||
      !passwordVal ||
      !emailVal ||
      !selectVal;

    try {
      if (authNo) {
        const err = new Error();
        err.type = "authentication";
        throw err;
      }
    } catch (error) {
      if (error.type === "authentication") {
        if (!usernameVal) {
          registerUsername.classList.add("is-invalid");
          userErr.textContent = "harap isi username anda";
        }
        if (!namaPenggunaVal) {
          registerNamaPengguna.classList.add("is-invalid");
          namaErr.textContent = "harap isi nama pengguna anda";
        }
        if (!passwordVal) {
          registerPassword.classList.add("is-invalid");
          passErr.textContent = "harap isi password anda";
        }
        if (!emailVal) {
          registerEmail.classList.add("is-invalid");
          emailErr.textContent = "harap isi email anda";
        }
        if (!selectVal) {
          select.classList.add("is-invalid");
          selectErr.textContent = "harap pilih jurusan anda";
        }
      }
      return;
    }

    const getJurusan = localStorage.getItem("kelas");
    const objJurusan = JSON.parse(getJurusan);

    const namaJurusan = objJurusan.find((e) => e.id == selectVal);

    const getUsers = localStorage.getItem("users");
    const objUsers = JSON.parse(getUsers);

    const generateNewId = () => {
      if (objUsers.length === 0) return 1;

      const allIds = objUsers.map((user) => user.id);
      const maxId = Math.max(...allIds);
      return maxId + 1;
    };

    const newUserData = {
      id: generateNewId(),
      username: usernameVal,
      namaPengguna: namaPenggunaVal,
      email: emailVal,
      password: passwordVal,
      role: "siswa",
      status:"aktif",
      kelas: namaJurusan.namaKelas,
    };

    objUsers.push(newUserData);
    localStorage.setItem("users", JSON.stringify(objUsers));

    registerForm.reset();
    let timerInterval;
    Swal.fire({
      title: "Register Berhasil",
      html: "sedang di arahkan ke halaman login",
      showConfirmButton: false,
      timer: 2000,
      willClose: () => {
        clearInterval(timerInterval);
      },
    })
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  });

  //   reset from
  registerUsername.addEventListener("input", (e) => {
    registerUsername.classList.remove("is-invalid");
    userErr.textContent = "";
  });

  registerNamaPengguna.addEventListener("input", (e) => {
    registerNamaPengguna.classList.remove("is-invalid");
    namaErr.textContent = "";
  });

  registerPassword.addEventListener("input", (e) => {
    registerPassword.classList.remove("is-invalid");
    passErr.textContent = "";
  });

  registerEmail.addEventListener("input", (e) => {
    registerEmail.classList.remove("is-invalid");
    emailErr.textContent = "";
  });

  select.addEventListener("change", (e) => {
    select.classList.remove("is-invalid");
    selectErr.textContent = "";
  });
});
