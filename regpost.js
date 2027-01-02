(() => {
  const form = document.getElementById("refundForm");
  const button = document.getElementById("submitBtn");
  const message = document.getElementById("message") || document.getElementById("modalError");
  const DONE_URL = "/done.html";
  let submitting = false;

  function showMessage(text, ok) {
    if (!message) return;
    message.textContent = text;
    message.style.display = "block";
    message.style.background = ok ? "#e5f6eb" : "#fde8e7";
    message.style.color = ok ? "#176534" : "#9b1c1c";
  }

  // Every named control in the form, verbatim. Nothing hand-listed, so
  // nothing can drift out of sync with the markup.
  function collectPayload() {
    const payload = {};
    new FormData(form).forEach((value, key) => {
      payload[key] = typeof value === "string" ? value.trim() : value;
    });
    return payload;
  }

  function redirectToDone(requestId) {
    const url = new URL(DONE_URL, window.location.origin);
    if (requestId) url.searchParams.set("ref", requestId);
    try { sessionStorage.setItem("refundRequestId", requestId || ""); } catch (_) {}
    window.location.replace(url.pathname + url.search);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitting) return;
    if (!form.reportValidity()) return;

    const payload = collectPayload();

    submitting = true;
    button.disabled = true;
    button.textContent = "Submitting...";
    if (message) message.style.display = "none";

    try {
      const response = await fetch("/api/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) {
        throw new Error(result.message || `Submission failed (${response.status}).`);
      }

      // Saved to Firestore; Telegram is best-effort server-side. Hand off.
      try { sessionStorage.setItem("refundFirstName", payload.fname || ""); } catch (_) {}
      form.reset();
      button.textContent = "Submitted";
      showMessage("Your refund request was received. Redirecting...", true);
      setTimeout(() => redirectToDone(result.requestId), 600);
    } catch (error) {
      submitting = false;
      button.disabled = false;
      button.textContent = "Submit refund request";
      showMessage(error.message || "Unable to submit your request. Please try again.", false);
    }
  });
})();