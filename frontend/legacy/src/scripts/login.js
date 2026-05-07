import { supabasecl } from './common.js';

document.addEventListener("DOMContentLoaded", () => {
  const btnSignin = document.getElementById("btnSignin");
  const logemail = document.getElementById("upEmail1");
  const logpassword = document.getElementById("upPass");
  const hint = document.getElementById("emailHint");
  
  // Email hint validation
  logemail.addEventListener("input", () => {
    const value = logemail.value;
    if (!value.includes("@")) {
      hint.style.display = "block";   // show hint
    } else {
      hint.style.display = "none";    // hide hint
    }
  });

  async function login() {
    const email = logemail.value.toLowerCase();
    const password = logpassword.value;

    const { data, error } = await supabasecl.auth.signInWithPassword({ email, password });
    if (error) {
      alert(error.message);
      const forgotlink = document.getElementById("aForgot");
      if (forgotlink) forgotlink.style.display = "block";
      return;
    }

    // ✅ Store token and truncated username in localStorage
    const token = data.session?.access_token;
    const fullEmail = data.user?.email;
    const username = fullEmail ? fullEmail.split("@")[0] : null;

    if (token) {
      localStorage.setItem("token", token);
    }
    if (username) {
      localStorage.setItem("username", username);
    }

    console.log("User logged in:", data.user);

    // Redirect to homepage
    window.location.href = "http://localhost:5173/";
  }

  if (btnSignin) {
    btnSignin.addEventListener("click", e => {
      e.preventDefault();
      login();
    });
  }
});
