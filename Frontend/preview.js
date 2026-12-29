import auth from "./auth.js";

// Get HTML elements
const destinationDomain = document.getElementById("destinationDomain");
const previewShortUrl = document.getElementById("previewShortUrl");
const previewStatus = document.getElementById("previewStatus");
const previewExpiry = document.getElementById("previewExpiry");
const continueBtn = document.getElementById("continueBtn");

// Store original URL
let originalUrl = "";


// Load preview details
async function loadPreview() {
    try {
        // Check login session
        const result = await auth.getSession();

        if (!result.data?.session) {
            window.location.href = "auth.html";
            return;
        }

        const token = result.data.session.token;

        // Get URL ID from page address
        const params = new URLSearchParams(window.location.search);
        const urlId = params.get("id");

        if (!urlId) {
            throw new Error("URL ID is missing");
        }

        // Fetch URL details from backend
        const response = await fetch(
            `http://127.0.0.1:8000/api/my-urls/${urlId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load preview");
        }

        // Save original URL for Continue button
        originalUrl = data.original_url;

        // Display URL details
        destinationDomain.textContent = new URL(data.original_url).hostname;
        previewShortUrl.textContent = data.short_url;
        previewStatus.textContent = data.status;
        previewExpiry.textContent = new Date(data.expires_at).toLocaleString();

        // Disable Continue button if URL has expired
        if (data.status === "Expired") {
            continueBtn.disabled = true;
            continueBtn.textContent = "Link Expired";
        }

    } catch (error) {
        console.error("Preview error:", error);
        alert(error.message);
        window.location.href = "dashboard.html";
    }
}


// Continue to original website
continueBtn.addEventListener("click", function () {
    if (originalUrl) {
        window.open(originalUrl, "_blank", "noopener,noreferrer");
    }
});


// Run preview
loadPreview();