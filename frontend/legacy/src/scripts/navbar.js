export function setupNavbar(){

      // Navbar user logic
  const userText = document.getElementById("userText");
  const welcomeText = document.getElementById("welcomeText");
  const signOut = document.getElementById("signOut");
  const signIn = document.getElementById("signIn");

  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username");

  if (token && username) {
    userText.textContent = `Hi, ${username}`;
    welcomeText.textContent = `Welcome back, ${username}`;
    signOut.style.display = "block";
    signIn.style.display = "none";

    signOut.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("username");
      window.location.reload();
    });
  } else {
    userText.textContent = "Sign In";
    welcomeText.textContent = "Please Sign In";
    signOut.style.display = "none";
    signIn.style.display = "block";
  }
}