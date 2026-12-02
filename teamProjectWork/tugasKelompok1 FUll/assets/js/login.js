// Ambil elemen DOM
document.addEventListener("DOMContentLoaded", (e) => {
  const loginForm = document.getElementById("Form_Login");
  const loginUsername = document.getElementById("Login_Username");
  const loginPassword = document.getElementById("Login_Password");
  const loginUserErr = document.getElementById("Login_Username_Err");
  const loginPassErr = document.getElementById("Login_Password_Err");

  // Event listener saat user mengetik untuk menghapus error
  if (loginUsername) {
    loginUsername.addEventListener("input", function () {
      if (loginUserErr) loginUserErr.textContent = "";
      loginUsername.classList.remove("is-invalid");
    });
  }

  if (loginPassword) {
    loginPassword.addEventListener("input", function () {
      if (loginPassErr) loginPassErr.textContent = "";
      loginPassword.classList.remove("is-invalid");
    });
  }

  // Event listener saat form disubmit
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const usernameVal = loginUsername ? loginUsername.value.trim() : "";
      const passwordVal = loginPassword ? loginPassword.value.trim() : "";

      try {
        const emptyForm = usernameVal === "" && passwordVal === "";

        if (emptyForm) {
          const err = new Error();
          err.type = "allEmpty";
          throw err;
        }

        const dataAkun = localStorage.getItem("users");
        const akunVal = JSON.parse(dataAkun);

        // Pencocokan akun
        const foundUser = akunVal.find(
          (u) => u.username === usernameVal && u.password === passwordVal,
        );

        if (foundUser) {
          // Simpan session user

          if (foundUser.id > 4) {
            window.location.href = "403.html";
            return;
          }

          localStorage.setItem("sessionUser", foundUser.id);

          window.location.href = "dashboard.html";
        } else {
          const err = new Error();
          err.type = "allWrong";
          throw err;
        }
      } catch (error) {
        if (error.type === "allWrong") {
          if (loginUsername) {
            loginUsername.classList.add("is-invalid");
            loginUserErr.textContent = "Maaf, username anda salah!";
          }
          if (loginPassword) {
            loginPassword.classList.add("is-invalid");
            loginPassErr.textContent = "Maaf, password anda salah!";
          }
        }

        if (error.type === "allEmpty") {
          if (loginUsername) {
            loginUsername.classList.add("is-invalid");
            loginUserErr.textContent = "Maaf, username anda kosong!";
          }
          if (loginPassword) {
            loginPassword.classList.add("is-invalid");
            loginPassErr.textContent = "Maaf, password anda kosong!";
          }
        }
      }
    });
  }
});
