import { supabasecl } from './common.js';

console.log("Forgot.js Loaded")

document.addEventListener("DOMContentLoaded", () => {
  const forgotBtn = document.getElementById("btnForgot");
  const regEmail = document.getElementById("iptForgotEmail");
    
    const hint = document.getElementById("emailHint");


    regEmail.addEventListener("input", () => {
    const value = regEmail.value;
    if (!value.includes("@")) {
      hint.style.display = "block";   // show hint
    } else {
      hint.style.display = "none";    // hide hint
    }
  });
  
  if (!forgotBtn) return;

  forgotBtn.addEventListener("click", async e => {
    e.preventDefault();
    const emailInput = document.getElementById("iptForgotEmail");
    if (!emailInput) return;
    const email = emailInput.value.toLowerCase();

    const { data, error } = await supabasecl.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/src/html/reset.html"
    });

    const outdiv = document.getElementById("output");
    if (error) {
      outdiv.textContent = "Error: " + error.message;
      outdiv.style.color = "red";
      return;
    }
    outdiv.textContent = "Password reset email sent! Check your inbox.";
    outdiv.style.color = "green";
  });
});