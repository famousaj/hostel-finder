import {setupNavbar} from "./navbar";

document.addEventListener("DOMContentLoaded", () => {
    setupNavbar();
  const token = localStorage.getItem("token");
  if (!token) {
    alert("You must be signed in to view bookings.");
    window.location.href = "./signin.html";
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const bookingId = urlParams.get("id");

  async function fetchBooking() {
    try {
      const response = await fetch(`http://127.0.0.1:8000/bks/${bookingId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const booking = await response.json();
        renderBooking(booking);
      } else {
        alert("Failed to load booking.");
      }
    } catch (err) {
      console.error("Error fetching booking:", err);
    }
  }

  function renderBooking(b) {
  const slider = document.getElementById("imageSlider");
  slider.innerHTML = b.image ? `<img src="${b.image}" alt="Hostel image">` : "";

  document.getElementById("hostelName").textContent = b.hostel_name;
  document.getElementById("location").textContent = `Location: ${b.location}`;
  document.getElementById("university").textContent = `Closest University: ${b.university}`;
  document.getElementById("distance").textContent = `Distance: ${b.distance} km`;
  document.getElementById("rent").textContent = `Rent: ${b.price}`;
  document.getElementById("rooms").textContent = `Rooms: ${b.rooms}`;
  document.getElementById("roommates").textContent = `Roommates: ${b.roommates}`;
  document.getElementById("mapsLink").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.location)}`;
  document.getElementById("agent").textContent = `Agent: ${b.agent}`;

    // Status dropdown
    const statusSelect = document.getElementById("status");
    statusSelect.value = b.status || "TBD";
    statusSelect.addEventListener("change", async () => {
      await updateStatus(b.id, statusSelect.value);
    });

    // Delete booking
    document.getElementById("deleteBooking").addEventListener("click", async () => {
      await deleteBooking(b.id);
    });

    // Image slider

  }

  async function updateStatus(id, status) {
    try {
      await fetch(`http://127.0.0.1:8000/bookings/${id}/status`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
    } catch (err) {
      console.error("Error updating status:", err);
    }
  }

  async function deleteBooking(id) {
    try {
      const response = await fetch(`http://127.0.0.1:8000/bookings/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        window.location.href = "./bookings.html";
      } else {
        alert("Failed to delete booking.");
      }
    } catch (err) {
      console.error("Error deleting booking:", err);
    }
  }

  fetchBooking();
});
