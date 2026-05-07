import {setupNavbar} from "./navbar";

document.addEventListener("DOMContentLoaded", () => {
  setupNavbar();

  let allBookmarks = []; // store all bookmarks for search filtering

  const token = localStorage.getItem("token");
  if (!token) {
    alert("You must be signed in to view bookmarks.");
    window.location.href = "./signin.html";
    return;
  }

  const searchBar = document.getElementById("searchBar");
  const bookmarkList = document.getElementById("bookmarkList");

  async function fetchBookmarks() {
    try {
      const response = await fetch("http://127.0.0.1:8000/bookmarks/books", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      
      if (response.ok) {
        const bookmarks = await response.json();
        allBookmarks = bookmarks; // Store all bookmarks
        renderBookmarks(bookmarks);
      } else {
        alert("Failed to load bookmarks.");
      }
    } catch (err) {
      console.error("Error fetching bookmarks:", err);
    }
  }

  function renderBookmarks(bookmarks) {

    
    bookmarkList.innerHTML = "";
    bookmarks.forEach(b => {
      const div = document.createElement("div");
      div.className = "chat-view";

      div.innerHTML = `
        <div class="chat-info">
          <h3>${b.hostel_name}</h3>
          <p>${b.location}</p>
          <p>Bookmarked: ${new Date(b.created_at).toLocaleString()}</p>
        </div>
        <span class="bookmark-icon"  data-id="${b.id}">♥</span>
      `;

      // Clicking the chat-view opens details page
      div.addEventListener("click", (e) => {
        if (e.target.classList.contains("bookmark-icon")) return; // skip if delete clicked
        window.location.href = `./view-details.html?id=${b.hostel_id}`;
      });

      // Delete bookmark
      div.querySelector(".bookmark-icon").addEventListener("click", async (e) => {
        e.stopPropagation();
        await deleteBookmark(b.id);
      });

      bookmarkList.appendChild(div);
    });
  }

  async function deleteBookmark(id) {
    try {
      const response = await fetch(`http://127.0.0.1:8000/bookmarks/books/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        fetchBookmarks();
      } else {
        alert("Failed to delete bookmark.");
      }
    } catch (err) {
      console.error("Error deleting bookmark:", err);
      console.log("Bookmark ID:", id);
    }
  }

  searchBar.addEventListener("input", () => {
    const query = searchBar.value.toLowerCase().trim();

    const filtered = allBookmarks.filter(b => {
      const name = (b.hostel_name || "").toLowerCase();
      const location = (b.location || "").toLowerCase();

      const date = new Date(b.created_at)
        .toLocaleString()
        .toLowerCase();

      return (
        name.includes(query) ||
        location.includes(query) ||
        date.includes(query)
      );
    });

    renderBookmarks(filtered);
  });

  fetchBookmarks();
});
