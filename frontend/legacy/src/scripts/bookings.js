import {setupNavbar} from "./navbar";

document.addEventListener("DOMContentLoaded", () => {
  setupNavbar();
  let allbookings = [];
  const token = localStorage.getItem("token");
  if (!token) {
    alert("You must be signed in to view bookings.");
    window.location.href = "./signin.html";
    return;
  }

  const searchBar = document.getElementById("searchBar");
  const bookingList = document.getElementById("bookingList");

  async function fetchBookings() {
    try {
      const response = await fetch("http://127.0.0.1:8000/bks/bookings", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const bookings = await response.json();

        allbookings = bookings; // Store all bookings for search filtering
        renderBookings(bookings);
      } else {
        alert("Failed to load bookings.");
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  }

  function renderBookings(bookings) {
    bookingList.innerHTML = "";
    if (bookings.length === 0) {
      bookingList.innerHTML = `<p>No bookings yet. <a href="./hostels.html">Browse hostels to make a booking</a></p>`;
      return;
    }

    bookings.forEach(b => {
      const div = document.createElement("div");
      div.className = "chat-view";

      div.innerHTML = `
        <div class="chat-info">
          <h3>${b.hostel_name}</h3>
          <p>${b.location}</p>
          <p>Booked: ${new Date(b.created_at).toLocaleString()}</p>
        </div>
      `;

      // Clicking opens details page
      div.addEventListener("click", () => {
        window.location.href = `./booked.html?id=${b.id}`;
      });

      bookingList.appendChild(div);
    });
  }

  // Search filter
  searchBar.addEventListener("input", () => {
    const query = searchBar.value.toLowerCase().trim();

    const filtered = allbookings.filter(b => {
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

    renderBookings(filtered);
  });

  fetchBookings();
});
