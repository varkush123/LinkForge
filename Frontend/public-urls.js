import auth from "./auth.js";

// Get table body
const publicUrlTableBody = document.getElementById("publicUrlTableBody");


// Load public URLs
async function loadPublicUrls() {

    try {

        // Get login session token
        const result = await auth.getSession();
        const token = result.data.session.token;

        // Fetch public URLs from backend
        const response = await fetch(
            "http://127.0.0.1:8000/api/public-urls",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load public URLs");
        }

        // Display public URLs
        displayPublicUrls(data.urls);

    } catch (error) {

        console.error("Error loading public URLs:", error);
        alert(error.message);

    }
}


// Display public URLs in table
function displayPublicUrls(urls) {

    publicUrlTableBody.innerHTML = "";

    if (urls.length === 0) {

        publicUrlTableBody.innerHTML = `
            <tr>
                <td colspan="7">No public URLs available.</td>
            </tr>
        `;

        return;
    }

    urls.forEach(url => {

        const row = document.createElement("tr");

        const originalCell = document.createElement("td");
        originalCell.textContent = url.original_url;

        const shortCell = document.createElement("td");
        shortCell.textContent = url.short_url;

        const createdCell = document.createElement("td");
        createdCell.textContent = new Date(url.created_at).toLocaleDateString();

        const expiresCell = document.createElement("td");
        expiresCell.textContent = new Date(url.expires_at).toLocaleDateString();

        const clicksCell = document.createElement("td");
        clicksCell.textContent = url.clicks;

        const statusCell = document.createElement("td");
        statusCell.textContent = url.status;

        const actionsCell = document.createElement("td");
        actionsCell.className = "actions-cell";

        // Create Copy button
        const copyBtn = document.createElement("button");
        copyBtn.textContent = "Copy";
        copyBtn.className = "copy-btn";

        copyBtn.addEventListener("click", async function () {
            try {
                await navigator.clipboard.writeText(url.short_url);
                alert("Short URL copied!");
            } catch (error) {
                console.error("Copy failed:", error);
                alert("Unable to copy URL.");
            }
        });


        // Create Preview button
        const previewBtn = document.createElement("button");
        previewBtn.textContent = "Preview";
        previewBtn.className = "preview-btn";

        previewBtn.addEventListener("click", function () {
            window.open(
                `public-preview.html?id=${url.id}`,
                "_blank",
                "noopener,noreferrer"
            );
        });

        // Add buttons to Actions column
        actionsCell.append(copyBtn, previewBtn);

        row.append(
            originalCell,
            shortCell,
            createdCell,
            expiresCell,
            clicksCell,
            statusCell,
            actionsCell
        );

        publicUrlTableBody.appendChild(row);

    });

}


// Load URLs when page opens
loadPublicUrls();