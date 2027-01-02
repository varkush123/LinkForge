import auth from "./auth.js";

// Get HTML elements
const userInfo = document.getElementById("userInfo");
const logoutBtn = document.getElementById("logoutBtn");

const totalUrls = document.getElementById("totalUrls");
const totalClicks = document.getElementById("totalClicks");
const activeUrls = document.getElementById("activeUrls");
const expiredUrls = document.getElementById("expiredUrls");

const urlTableBody = document.getElementById("urlTableBody");


// Check login session
async function checkSession() {
    try {
        const result = await auth.getSession();

        if (!result.data?.session) {
            window.location.href = "auth.html";
            return;
        }

        const user = result.data.user;
        const token = result.data.session.token;
        
        userInfo.textContent = `Welcome, ${user.name || user.email}`;

        // Load dashboard data
        await loadMyUrls(token);
        await loadDailyAnalytics(token);

    } catch (error) {
        console.error("Session error:", error);
        window.location.href = "auth.html";
    }
}


// Get current user's URLs and summary
async function loadMyUrls(token) {
    const response = await fetch("http://127.0.0.1:8000/api/my-urls", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to fetch URLs");
    }

    // Update summary cards
    totalUrls.textContent = data.total_urls;
    totalClicks.textContent = data.total_clicks;
    activeUrls.textContent = data.active_urls;
    expiredUrls.textContent = data.expired_urls;

    // Display URL table
    displayUrls(data.urls);
}


// Display URLs in table
function displayUrls(urls) {
    urlTableBody.innerHTML = "";

    if (urls.length === 0) {
        urlTableBody.innerHTML = `
            <tr>
                <td colspan="8">You haven't created any URLs yet.</td>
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

        // Display URL visibility
        const visibilityCell = document.createElement("td");
        visibilityCell.textContent = url.is_public ? "Public" : "Private";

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
                `preview.html?id=${url.id}`,
                "_blank",
                "noopener,noreferrer"
            );
        });

    
        // Create Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", async function () {

            const confirmDelete = confirm(
                "Are you sure you want to delete this URL?"
            );

            if (!confirmDelete) {
                return;
            }

            try {
                const result = await auth.getSession();
                const token = result.data.session.token;
               

                const response = await fetch(
                    `http://127.0.0.1:8000/api/my-urls/${url.id}`,
                    {
                        method: "DELETE",

                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.detail || "Unable to delete URL");
                }

                alert("URL deleted successfully!");

                // Refresh dashboard data
                await loadMyUrls(token);
                await loadDailyAnalytics(token);

            } catch (error) {
                console.error("Delete error:", error);
                alert(error.message);
            }
        });
       




        // Add buttons to Actions column
        actionsCell.append(copyBtn, previewBtn, deleteBtn);


        row.append(
            originalCell,
            shortCell,
            createdCell,
            expiresCell,
            clicksCell,
            statusCell,
            visibilityCell,
            actionsCell
        );

        urlTableBody.appendChild(row);
    });
}


let dailyChart = null;
// Get daily click analytics
async function loadDailyAnalytics(token) {
    const response = await fetch("http://127.0.0.1:8000/api/analytics/daily", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to fetch daily analytics");
    }

    // Prepare chart data
    const dates = data.daily_analytics.map(item => item.date);
    const clicks = data.daily_analytics.map(item => item.total_clicks);

    // Create daily analytics chart
    const chartCanvas = document.getElementById("dailyAnalyticsChart");

    if (dailyChart) {
        dailyChart.destroy();
    }

    dailyChart = new Chart(chartCanvas, {
        type: "line",

        data: {
            labels: dates,

            datasets: [{
                label: "Daily Clicks",
                data: clicks,
                borderWidth: 2,
                tension: 0.3,
                fill: false
            }]
        },

        options: {
            responsive: true,

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


// Logout user
logoutBtn.addEventListener("click", async function () {
    try {
        await auth.signOut();
        window.location.href = "auth.html";

    } catch (error) {
        console.error("Logout failed:", error);
        alert("Unable to logout. Please try again.");
    }
});


// Run session check
checkSession();
