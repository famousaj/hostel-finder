import {setupNavbar} from "./navbar";

document.addEventListener("DOMContentLoaded", async () => {


setupNavbar();

  const params = new URLSearchParams(window.location.search);
  const hostelId = params.get("id");

  const token = localStorage.getItem("token");

  const leftSection = document.querySelector(".details-left");
  const rightSection = document.querySelector(".details-right");

  async function loadHostel() {
    try {
      let url = `http://127.0.0.1:8000/hostels/${hostelId}`;
      let headers = {};

      if (token) {
        url = `http://127.0.0.1:8000/hostels/auth/${hostelId}`;
        headers = { "Authorization": `Bearer ${token}` };
      }

      const response = await fetch(url, { headers });
      if (!response.ok) throw new Error("Failed to fetch hostel details");

      const hostel = await response.json();
      renderHostel(hostel);
    } catch (err) {
      console.error("Error loading hostel:", err);
      rightSection.innerHTML = "<p>Unable to load hostel details.</p>";
    }
  }

  function renderHostel(hostel) {
    // Render images
    const slider = document.querySelector(".image-slider");
    slider.innerHTML = "";
    hostel.images.forEach((img, index) => {
      const imageEl = document.createElement("img");
      imageEl.src = img.image_url;
      if (index === 0) imageEl.classList.add("active");
      slider.appendChild(imageEl);
    });

    // Bookmark icon
    const bookmarkIcon = document.querySelector(".bookmark-icon");
    bookmarkIcon.textContent = hostel.bookmarked ? "♥" : "♡";
    if (hostel.bookmarked) bookmarkIcon.classList.add("active");
    else bookmarkIcon.classList.remove("active");

    // Hostel details
    rightSection.querySelector(".hostel-name").textContent = hostel.name;
    rightSection.querySelector(".location").textContent = hostel.location;
    rightSection.querySelector(".university").textContent = `Closest University: ${hostel.university}`;
    rightSection.querySelector(".distance").textContent = `Distance: ${hostel.distance} KM`;
    rightSection.querySelector(".rent").textContent = `Rent: ${hostel.price} / month`;
    rightSection.querySelector(".rooms").textContent = `Rooms: ${hostel.rooms}`;
    rightSection.querySelector(".roommates").textContent = `Roommates: ${hostel.roommates}`;

    // Bookmark toggle
    bookmarkIcon.addEventListener("click", async () => {
      if (!token) {
        alert("You must be signed in to bookmark hostels.");
        return;
      }

      const isActive = bookmarkIcon.classList.contains("active");

      try {
        if (!isActive) {
          // Create bookmark
          const response = await fetch("http://127.0.0.1:8000/bookmarks/", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ hostel_id: hostelId })
          });

          if (response.ok) {
            bookmarkIcon.classList.add("active");
            bookmarkIcon.textContent = "♥";
          } else {
            const errorData = await response.json();
            alert("Failed to bookmark: " + errorData.detail);
          }
        } else {
          // Delete bookmark
          const response = await fetch(`http://127.0.0.1:8000/bookmarks/${hostelId}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}` }
          });

          if (response.ok) {
            bookmarkIcon.classList.remove("active");
            bookmarkIcon.textContent = "♡";
          } else {
            const errorData = await response.json();
            alert("Failed to remove bookmark: " + errorData.detail);
          }
        }
      } catch (err) {
        console.error("Bookmark error:", err);
        alert("Something went wrong with bookmarks.");
      }
    });
  }

  // Load hostel on page start
  loadHostel();
});


document.addEventListener("DOMContentLoaded", () => {
  const bookBtn = document.querySelector(".btn-primary"); // Book Hostel Tour button
  const modal = document.getElementById("bookTourModal");
  const cancelBtn = document.getElementById("cancelModal");
  const physicalBtn = document.getElementById("physicalGuide");
  const virtualBtn = document.getElementById("virtualGuide");
  const tourDateInput = document.getElementById("tourDate");

  // Get hostelId from query string
  const params = new URLSearchParams(window.location.search);
  const hostelId = params.get("id");

  // Show modal when Book button is clicked
  bookBtn.addEventListener("click", () => {
    modal.style.display = "block";
  });

  // Close modal
  cancelBtn.addEventListener("click", () => {
    modal.style.display = "none";
  });

  // Handle physical guide selection
physicalBtn.addEventListener("click", () => {
  const scheduledAt = tourDateInput.value;
  if (!scheduledAt) {
    alert("Please select a date and time for your tour.");
    return;
  }

  // Save booking details temporarily
  const bookingDetails = {
    hostel_id: hostelId,
    tour_type: "physical",
    tour_price: 2,
    scheduled_at: scheduledAt
  };

  // Redirect to payment page with booking details
  localStorage.setItem("pendingBooking", JSON.stringify(bookingDetails));
  window.location.href = "/src/html/payment.html";
});


  // Handle virtual guide selection
    virtualBtn.addEventListener("click", () => {
      const scheduledAt = tourDateInput.value;
      if (!scheduledAt) {
        alert("Please select a date and time for your tour.");
        return;
      }

      // Save booking details temporarily
      const bookingDetails = {
        hostel_id: hostelId,
        tour_type: "virtual",
        tour_price: 1,
        scheduled_at: scheduledAt
      };

      // Redirect to payment page with booking details
      localStorage.setItem("pendingBooking", JSON.stringify(bookingDetails));
      window.location.href = "/src/html/payment.html";
    });




  // Close modal if user clicks outside
  window.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.style.display = "none";
    }
  });

  /* Booking API call
  async function createBooking(tourType) {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("You must be signed in to book a tour.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/bookings/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          hostel_id: hostelId,   // using hostelId from query params
          tour_type: tourType,
          scheduled_at: new Date().toISOString() 

        })
      });

      if (response.ok) {
        const booking = await response.json();
        alert(`Booking created! Status: ${booking.status}`);
      } else {
        const errorData = await response.json();
        alert("Failed to create booking: " + errorData.detail);
      }
    } catch (err) {
      console.error("Booking error:", err);
      alert("Something went wrong with booking.");
    }
  }*/
});
