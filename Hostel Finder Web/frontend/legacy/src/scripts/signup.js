import { supabasecl, checkPasswordStrength } from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  const btnSignup = document.getElementById("btnSignup");
  const regEmail = document.getElementById("iptEmail1");
  const pass1 = document.getElementById("iptPass1");
  const pass2 = document.getElementById("iptPass2");
  const paragraph = document.getElementById("weakpass");
  const bar = document.getElementById("strength-bar");
  const hint = document.getElementById("emailHint");


    regEmail.addEventListener("input", () => {
    const value = regEmail.value;
    if (!value.includes("@")) {
      hint.style.display = "block";   // show hint
    } else {
      hint.style.display = "none";    // hide hint
    }
  });



  async function signup() {
    const email = regEmail.value.toLowerCase();
    const password = pass1.value;
    const confirmPassword = pass2.value;
    btnSignup.disabled = true; // disable while processing


    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const { data, error } = await supabasecl.auth.signUp({ email, password });
    if (error) {
      alert(error.message);
      return;
    }
    console.log("User signed up:", data.user);
    alert("Signup successful!.");
  }

  if (btnSignup) {
    btnSignup.addEventListener("click", e => {
      e.preventDefault();
      signup();
    });
  }

  if (pass1) {
    pass1.addEventListener("input", () => checkPasswordStrength(pass1.value, paragraph, bar));
  }


  
  // ---------------- CONFIRM PASSWORD ----------------
  if (pass2 && pass1) {
    pass2.addEventListener("input", function () {

      if (pass2.value === "") {
        pass2.style.border = "";
        return;
      }

      if (pass2.value !== pass1.value) {
        pass2.style.border = "2px solid red";
      } else {
        pass2.style.border = "2px solid green";
      }
    });
  }

});