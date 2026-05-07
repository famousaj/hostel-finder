import { supabasecl, checkPasswordStrength } from './common';

document.addEventListener("DOMContentLoaded", () => {
  const resetBtn = document.getElementById("btnForgot");
  const confPass1 = document.getElementById("iptForgotPassword");
  const confPass2 = document.getElementById("iptForgotPassword2");
  const feedback = document.getElementById("output");
  const paragraph = document.getElementById("weakpass");
  const bar = document.getElementById("strength-bar");
  const logemail = document.getElementById("iptForgotEmail");
    const hint = document.getElementById("emailHint");
  
    logemail.addEventListener("input", () => {
    const value = logemail.value;
    if (!value.includes("@")) {
      hint.style.display = "block";   // show hint
    } else {
      hint.style.display = "none";    // hide hint
    }
  });
  

  if (confPass1) {
    confPass1.addEventListener("input", () => checkPasswordStrength(confPass1.value, paragraph, bar));
  }

  if (confPass2) {
    confPass2.addEventListener("input", () => {
      if (confPass2.value === "") {
        confPass2.style.border = "";
        return;
      }
      confPass2.style.border = confPass2.value !== confPass1.value ? "2px solid red" : "2px solid green";
    });
  }

  async function resetPassword() {
    const password = confPass1.value;
    const confirmPassword = confPass2.value;

    if (password !== confirmPassword) {
      feedback.textContent = "Passwords do not match!";
      feedback.style.color = "red";
      return;
    }

    const { data, error } = await supabasecl.auth.updateUser({ password });
    if (error) {
      feedback.textContent = error.message.includes("different")
        ? "Your new password must be different from the old one."
        : "Error: " + error.message;
      feedback.style.color = "red";
      return;
    }

    feedback.textContent = "Password successfully updated! You can now log in.";
    feedback.style.color = "green";

    setTimeout(() => window.location.href = "signin.html", 2000);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", e => {
      e.preventDefault();
      resetPassword();
    });
  }
});