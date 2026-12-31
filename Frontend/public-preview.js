import auth from "./auth.js";

// Get URL ID from page URL
const params = new URLSearchParams(window.location.search);
const urlId = params.get("id");


// Load public URL details
async function loadPublicPreview() {

    try {

        // Get login session token
        const result = await auth.getSession();
        const token = result.data.session.token;

        // Fetch public URL details
        const response = await fetch(
            `http://127.0.0.1:8000/api/public-urls/${urlId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load URL preview");
        }

        // Display URL details
        document.getElementById("originalUrl").textContent = data.original_url;

        document.getElementById("shortUrl").textContent = data.short_url;

        document.getElementById("expiresAt").textContent =
            new Date(data.expires_at).toLocaleDateString();

        document.getElementById("urlStatus").textContent = data.status;

    } catch (error) {

        console.error("Preview error:", error);
        alert(error.message);

    }
}


// Load preview when page opens
loadPublicPreview();