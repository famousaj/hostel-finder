console.log("JS loaded");

import { createClient } from '@supabase/supabase-js';

// ✅ ENV VARIABLES
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ✅ INIT CLIENT
window.supabasecl = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener("DOMContentLoaded", () => {

  const btnSignin = document.getElementById("btnSignin");
  const btnSignup = document.getElementById("btnSignup");
  const regEmail = document.getElementById("iptEmail1");
  const pass1 = document.getElementById("iptPass1");
  const pass2 = document.getElementById("iptPass2");
  const logemail = document.getElementById("upEmail1");
  const logpassword = document.getElementById("upPass");

  const paragraph = document.getElementById("weakpass");
  const bar = document.getElementById("strength-bar");

  // ✅ Hide strength UI initially
  if (paragraph && bar) {
    paragraph.style.display = "none";
    bar.style.display = "none";
  }

  // ---------------- LOGIN ----------------
  if (btnSignin) {
    btnSignin.addEventListener("click", function (event) {
      event.preventDefault();
      login();
    });
  }

  // ---------------- SIGNUP ----------------
  if (btnSignup) {
    btnSignup.addEventListener("click", function (event) {
      event.preventDefault();
      signup();
    });
  }

  // ---------------- PASSWORD INPUT ----------------
  if (pass1 && pass2) {
    pass1.addEventListener("input", function () {
      checkPasswordStrength(pass1.value);

      // Re-check confirm password match
      if (pass2.value !== "") {
        if (pass2.value !== pass1.value) {
          pass2.style.border = "2px solid red";
        } else {
          pass2.style.border = "2px solid green";
        }
      }
    });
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

  // ---------------- LOGIN FUNCTION ----------------
  async function login() {
    const email = logemail.value.toLowerCase();
    const password = logpassword.value;


    const { data, error } = await supabasecl.auth.signInWithPassword({ email, password });

    if (error) {
      alert(error.message);

      const forgotlink = document.getElementById("aForgot");
      forgotlink.style.display = "block";
       return;
    }

    

    console.log("User logged in:", data.user);
    window.location.href = "dashboard.html";
  }

  // ---------------- SIGNUP FUNCTION ----------------
  async function signup() {
    const email = regEmail.value.toLowerCase();
    const password = pass1.value;
    const confirmPassword = pass2.value;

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
    alert("Signup successful! Check your email.");
  }

  // ---------------- PASSWORD STRENGTH ----------------
  function checkPasswordStrength(password) {

    if (!paragraph || !bar) return;

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    let strength = "";
    let color = "";

    switch (score) {
      case 0:
      case 1:
        strength = "Very Weak"; color = "red"; break;
      case 2:
        strength = "Weak"; color = "orange"; break;
      case 3:
        strength = "Moderate"; color = "gold"; break;
      case 4:
        strength = "Strong"; color = "green"; break;
      case 5:
        strength = "Very Strong"; color = "darkgreen"; break;
    }

    // ✅ Show UI when typing starts
    paragraph.style.display = "block";
    bar.style.display = "block";

    paragraph.textContent = `Password strength: ${strength}`;
    bar.style.width = `${score * 10}%`; // fixed scaling
    bar.style.background = color;
  }




async function logout() {
  const { error } = await supabasecl.auth.signOut();

  if (error) {
    console.error("Logout failed:", error.message);
    alert("Error logging out: " + error.message);
    return;
  }

  // Clear any stored tokens if you saved them
  localStorage.removeItem("token");

  console.log("User logged out successfully");
  // Redirect to login page
  window.location.href = "signin.html";
}


    // ===== Forgot Password =====
    const forgotEmail = document.getElementById("btnForgot");
    forgotEmail.addEventListener("click", function(){ 

      const Frgemail = document.getElementById("iptForgotEmail");
      const email = Frgemail.value.toLowerCase();
      resetPassword(email);
      event.preventDefault();

    });

    async function resetPassword(email) {
      const outdiv = document.getElementById("output");
      const { data, error } = await supabasecl.auth.resetPasswordForEmail(email, {
        redirectTo: "http://localhost:5173/update-password.html" // page where user sets new password
      });

      if (error) {
        console.error("Error sending reset email:", error.message);
        alert(error.message);
        return;
      }

      console.log("Password reset email sent:", data);
      outdiv.style.display = "block";
      
    }

    //===== Reset Password ====
    const confPass1 = document.getElementById("iptForgotPassword");
    const confPass2 = document.getElementById("iptForgotPassword2");
      // ---------------- PASSWORD INPUT ----------------
      if (confPass1 && confPass2) {
        confPass1.addEventListener("input", function () {
          checkPasswordStrength(confPass1.value);

          // Re-check confirm password match
          if (confPass2.value !== "") {
            if (confPass2.value !== confPass2.value) {
              confPass2.style.border = "2px solid red";
            } else {
              confPass2.style.border = "2px solid green";
            }
          }
        });
      }

  // ---------------- CONFIRM PASSWORD ----------------


  if (confPass1 && confPass2) {
    confPass2.addEventListener("input", function () {

      if (confPass2.value === "") {
        confPass2.style.border = "";
        return;
      }

      if (confPass2.value !== confPass1.value) {
        confPass2.style.border = "2px solid red";
      } else {
        confPass2.style.border = "2px solid green";
      }
    });
  }


// Reset password handler
async function resetPassword() {
  const email = document.getElementById("iptForgotEmail").value.toLowerCase();
  const password = document.getElementById("iptForgotPassword").value;
  const confirmPassword = document.getElementById("iptForgotPassword2").value;
  const feedback = document.getElementById("output");

  // Double-check match (strength is already handled elsewhere)
  if (password !== confirmPassword) {
    feedback.textContent = "Passwords do not match!";
    feedback.style.color = "red";
    return;
  }

  // Call Supabase to update password
  const { data, error } = await supabasecl.auth.updateUser({ password });

  if (error) {
    console.error("Error updating password:", error.message);

    // Friendlier feedback for common errors
    if (error.message.includes("New password should be different")) {
      feedback.textContent = "Your new password must be different from the old one.";
    } else {
      feedback.textContent = "Error: " + error.message;
    }

    feedback.style.color = "red";
    return;
  }

  console.log("Password updated:", data);
  feedback.textContent = "Password successfully updated! You can now log in.";
  feedback.style.color = "green";

  // Optional redirect after success
  setTimeout(() => {
    window.location.href = "signin.html";
  }, 2000);
}

// Attach to button
document.getElementById("btnForgot").addEventListener("click", function (event) {
  event.preventDefault();
  resetPassword();
});


  });