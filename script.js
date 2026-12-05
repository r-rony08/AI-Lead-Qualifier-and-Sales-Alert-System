// ====== CONFIG ======
const WEBHOOK_URL = "/.netlify/functions/submit-lead"; // Netlify Function
// ====================

const form = document.getElementById("lead-form");
const statusBox = document.getElementById("status");
const submitBtn = document.getElementById("submit-btn");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function showStatus(type, text) {
  statusBox.className = type;
  statusBox.textContent = text;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusBox.className = "";

  const data = Object.fromEntries(new FormData(form).entries());

  // Bots fill the hidden field
  if (data.website) {
    showStatus("ok", "Thank you. Your request has been received.");
    return;
  }
  delete data.website;

  // Client-side validation
  for (const field of ["full_name", "email", "service_interest", "message"]) {
    if (!String(data[field] || "").trim()) {
      showStatus("err", "Please fill in all required fields.");
      return;
    }
  }
  if (!EMAIL_RE.test(data.email.trim())) {
    showStatus("err", "Please enter a valid email address.");
    return;
  }

  data.source = "website_form";

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    });

    let result = {};
    try {
      result = await response.json();
    } catch (_) {}

   if (response.ok && (result.status === "received" || !result.status)) {
      showStatus("ok", result.message || "Thank you. Your request has been received.");
      form.reset();
    } else if (response.status === 400 && Array.isArray(result.errors)) {
      showStatus("err", "Please check your details: " + result.errors.join(", ") + ".");
    } else {
      showStatus("err", result.message || "Something went wrong on our side. Please try again in a moment.");
    }
  } catch (error) {
    const timedOut = error.name === "AbortError";
    showStatus(
      "err",
      timedOut
        ? "The request timed out. Please try again."
        : "Network error. Please check your connection and try again."
    );
  } finally {
    clearTimeout(timer);
    submitBtn.disabled = false;
    submitBtn.textContent = "Send request";
  }
});