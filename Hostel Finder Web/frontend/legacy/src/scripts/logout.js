import { supabasecl } from './common.js';

export async function logout() {
  const { error } = await supabasecl.auth.signOut();
  if (error) {
    alert("Error logging out: " + error.message);
    return;
  }
  localStorage.removeItem("token");
  window.location.href = "signin.html";
}