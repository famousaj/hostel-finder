document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("hostelGrid");
  let allHostels = [];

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

  // Render hostels
  function renderHostels(hostels) {
    grid.innerHTML = "";

    if (!hostels || hostels.length === 0) {
      grid.innerHTML = "<p>No hostels found.</p>";
      return;
    }

    hostels.forEach(hostel => {
      const thumbnail =
        hostel.images && hostel.images.length > 0
          ? hostel.images[0].image_url
          : "placeholder.jpg";

      const isBookmarked = !!hostel.bookmarked;
      const heart = isBookmarked ? "♥" : "♡";
      const activeClass = isBookmarked ? "active" : "";

      const card = document.createElement("div");
      card.className = "hostel-card";

      card.innerHTML = `
        <div class="card-header">
          <img src="${thumbnail}" alt="${hostel.name}">
          <span class="favorite-icon ${activeClass}" data-id="${hostel.id}">${heart}</span>
        </div>
        <h3>${hostel.name}</h3>
        <p class="location">${hostel.location}</p>
        <p class="university">${hostel.university} (${hostel.distance || 0} KM)</p>
        <p class="gender">Gender: ${hostel.gender}</p>
        <p class="rooms">Room(s): ${hostel.rooms}. Roommate(s): ${hostel.roommates}</p>
        <p class="price">From ${hostel.price} / month</p>
        
        <div class="actions">
          <button class="btn view-details-btn" data-id="${hostel.id}">View Details</button>
          <button class="btn-primary">Maps</button>
        </div>
      `;

      grid.appendChild(card);
    });
  }




  // Initial load
  try {
    let url = "http://127.0.0.1:8000/hostels/";
    if (token) {
      url = "http://127.0.0.1:8000/hostels/auth";
    }


    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    if (!response.ok) throw new Error("Failed to fetch hostels");

    const data = await response.json(); // ✅ FIXED (only once)
    console.log("HOSTELS:", data);



    allHostels = data;
    renderHostels(allHostels);

  } catch (err) {
    console.error("Error loading hostels:", err);
    grid.innerHTML = "<p>Unable to load hostels at the moment.</p>";
  }

  // Filters
  function applyFilters() {
    const nameQuery = document.getElementById("searchName").value.toLowerCase();
    const locationQuery = document.getElementById("cityFilter").value.toLowerCase();
    const universityQuery = document.getElementById("universityFilter").value.toLowerCase();
    const rentQuery = parseFloat(document.getElementById("maxRent").value);
    const roomsQuery = parseFloat(document.getElementById("minRooms").value);
    const genderQuery = document.getElementById("gender").value.toLowerCase();

    const filtered = allHostels.filter(h => {
      if (nameQuery && !h.name.toLowerCase().includes(nameQuery)) return false;
      if (locationQuery && !h.location.toLowerCase().includes(locationQuery)) return false;
      if (universityQuery && !h.university.toLowerCase().includes(universityQuery)) return false;
      if (rentQuery && parseFloat(h.price) > rentQuery) return false;
      if (roomsQuery && parseFloat(h.rooms) !== roomsQuery) return false;

      if (genderQuery) {
        const categories = (h.gender || "").toLowerCase().split(/\W+/);
        if (!categories.includes(genderQuery)) return false;
      }

      return true;
    });

    renderHostels(filtered);
  }

  // Attach filters
  ["searchName", "cityFilter", "universityFilter", "maxRent", "minRooms", "gender"]
    .forEach(id => document.getElementById(id).addEventListener("input", applyFilters));

  // Clear filters
  document.getElementById("clearFilters").addEventListener("click", (e) => {
    e.preventDefault();

    ["searchName", "cityFilter", "universityFilter", "maxRent", "minRooms", "gender"]
      .forEach(id => document.getElementById(id).value = "");

    renderHostels(allHostels);
  });

  // Favorites toggle
  document.addEventListener("click", async (e) => {
    if (!e.target.classList.contains("favorite-icon")) return;

    const hostelId = e.target.dataset.id;
    const token = localStorage.getItem("token");

    if (!token) {
      alert("You must be signed in to bookmark hostels.");
      return;
    }

    const isFavorited = e.target.classList.contains("active");

    try {
      if (!isFavorited) {
        // ADD bookmark
        const response = await fetch("http://127.0.0.1:8000/bookmarks/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ hostel_id: hostelId })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail);
        }

        e.target.classList.add("active");
        e.target.textContent = "♥";

      } else {
        // REMOVE bookmark
        const response = await fetch(`http://127.0.0.1:8000/bookmarks/${hostelId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail);
        }

        e.target.classList.remove("active");
        e.target.textContent = "♡";
      }

      // ✅ IMPORTANT: update local state
      const hostel = allHostels.find(h => h.id == hostelId);
      if (hostel) hostel.bookmarked = !isFavorited;

    } catch (err) {
      console.error("Bookmark error:", err);
      alert("Something went wrong with bookmarks.");
    }
  });

    document.addEventListener("click", (e) => {
  if (e.target.classList.contains("view-details-btn")) {
    const hostelId = e.target.dataset.id;
    // Redirect to details page with ID in query string
    window.location.href = `/src/html/view-details.html?id=${hostelId}`;
  }
});
});