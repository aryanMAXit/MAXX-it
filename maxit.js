let qrScanner = null;

function scanQR() {
  const reader = document.getElementById("qr-reader");
  const status = document.getElementById("scanStatus");

  if (typeof Html5Qrcode === "undefined") {
    status.textContent = "QR library not loaded. Check your internet connection.";
    return;
  }

  reader.hidden = false;
  status.textContent = "Starting camera...";

  if (!qrScanner) {
    qrScanner = new Html5Qrcode("qr-reader");
  }

  qrScanner.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: { width: 220, height: 220 } },

    async function(decodedText) {
      try {
        const url = new URL(decodedText);

        if (url.protocol !== "upi:") {
          status.textContent = "This is not a UPI payment QR.";
          return;
        }

        const upi = url.searchParams.get("pa");
        const amount = url.searchParams.get("am");

        if (!upi || !/^[\w.-]+@[\w.-]+$/.test(upi)) {
          status.textContent = "Invalid merchant UPI ID.";
          return;
        }

        document.getElementById("upiId").value = upi;

        if (amount && Number(amount) > 0) {
          document.getElementById("amount").value = amount;
        }

        status.textContent = "UPI QR scanned successfully!";

        await qrScanner.stop();
        reader.hidden = true;

      } catch (error) {
        status.textContent = "Unable to read this payment QR.";
      }
    },

    function(errorMessage) {
      // Normal camera scanning continues.
    }
  ).then(() => {
    status.textContent = "Camera active. Point it at a UPI QR code.";
  }).catch(error => {
    status.textContent = "Camera unavailable. Check camera permission and HTTPS.";
  });
}


function compareOffers() {
  const upi = document.getElementById("upiId").value.trim();
  const amount = Number(document.getElementById("amount").value);

  if (!/^[\w.-]+@[\w.-]+$/.test(upi)) {
    alert("Please enter a valid UPI ID.");
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid payment amount.");
    return;
  }

  // Fictional offers for testing only.
  const offers = [
    { app: "PhonePe", rate: 5, cap: 30 },
    { app: "Google Pay", rate: 3, cap: 50 },
    { app: "Paytm", rate: 2, cap: 20 }
  ];

  const eligible = offers.map(offer => ({
    ...offer,
    cashback: Math.min(amount * offer.rate / 100, offer.cap)
  }));

  eligible.sort((a, b) => b.cashback - a.cashback);

  const best = eligible[0];

  document.getElementById("results").hidden = false;

  document.getElementById("offerResult").innerHTML = `
    <h3>${best.app}</h3>
    <p>Estimated demo cashback: ₹${best.cashback.toFixed(2)}</p>
    <p>These are fictional test offers, not live promotions.</p>
  `;
}

function openAnyUPIApp() {
  const upi = document.getElementById("upiId").value.trim();
  const amount = Number(document.getElementById("amount").value);

  if (!/^[\w.-]+@[\w.-]+$/.test(upi)) {
    alert("Please check the merchant UPI ID.");
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  const confirmed = confirm(
    "Open another available UPI app?\n\n" +
    "Merchant: " + upi +
    "\nAmount: ₹" + amount.toFixed(2)
  );

  if (!confirmed) return;

  const params = new URLSearchParams({
    pa: upi,
    am: amount.toFixed(2),
    cu: "INR"
  });

  window.location.href = "upi://pay?" + params.toString();
}

