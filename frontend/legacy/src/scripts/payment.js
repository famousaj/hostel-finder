import {setupNavbar} from "./navbar";

document.addEventListener("DOMContentLoaded", () => {
  setupNavbar();

  const bookingDetails = JSON.parse(localStorage.getItem("pendingBooking"));
  if (!bookingDetails) {
    alert("No booking details found. Please go back.");
    return;
  }

  // Show booking summary
  document.getElementById("bookingSummary").innerHTML = `
    <p><strong>Hostel ID:</strong> ${bookingDetails.hostel_id}</p>
    <p><strong>Tour Type:</strong> ${bookingDetails.tour_type}</p>
    <p><strong>Price:</strong> Ksh ${bookingDetails.tour_price}</p>
    <p><strong>Date & Time:</strong> ${new Date(bookingDetails.scheduled_at).toLocaleString()}</p>
  `;

  // Conversion helper
  function convertKshToUsd(kshAmount) {
    const exchangeRate = 130; // static demo rate
    return (kshAmount / exchangeRate).toFixed(2);
  }

  // PayPal integration
  paypal.Buttons({
    createOrder: (data, actions) => {
      const usdPrice = convertKshToUsd(bookingDetails.tour_price);
      return actions.order.create({
        purchase_units: [{
          amount: {
            value: usdPrice,
            currency_code: "USD"
          }
        }]
      });
    },
    onApprove: async (data, actions) => {
      const order = await actions.order.capture();
      await createBooking({
        ...bookingDetails,
        usd_price: convertKshToUsd(bookingDetails.tour_price),
        ksh_price: bookingDetails.tour_price
      }, "paypal", order.id);
    }
  }).render('#paypal-button-container');

  // M-Pesa integration
  document.getElementById("mpesaSubmit").addEventListener("click", async () => {
    const phone = document.getElementById("mpesaPhone").value;
    if (!phone) {
      alert("Please enter your phone number.");
      return;
    }
    await startMpesaPayment(phone, bookingDetails);
  });

  async function startMpesaPayment(phone, details) {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch("http://127.0.0.1:8000/payments/mpesa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          phone: phone,
          amount: details.tour_price,
          booking: details
        })
      });

      if (response.ok) {
        alert("STK Push sent. Please approve on your phone.");
      } else {
        const errorData = await response.json();
        alert("Failed to initiate M-Pesa payment: " + errorData.detail);
      }
    } catch (err) {
      console.error("M-Pesa error:", err);
      alert("Something went wrong with M-Pesa payment.");
    }
  }

  async function createBooking(details, method, paymentId) {
    const token = localStorage.getItem("token");
    const response = await fetch("http://127.0.0.1:8000/bookings/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        ...details,
        payment_method: method,
        payment_id: paymentId
      })
    });

    if (response.ok) {
      const booking = await response.json();
      alert(`Booking created! Status: ${booking.status}`);
      localStorage.removeItem("pendingBooking");
      window.location.href = "/bookings.html";
    } else {
      const errorData = await response.json();
      alert("Failed to create booking: " + errorData.detail);
    }
  }
});
