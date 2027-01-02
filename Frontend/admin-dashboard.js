import auth from "./auth.js";

// Get dashboard elements
const totalUrls = document.getElementById("totalUrls");
const totalClicks = document.getElementById("totalClicks");
const adminUrlTableBody = document.getElementById("adminUrlTableBody");
const adminUserTableBody = document.getElementById("adminUserTableBody");
const logoutBtn = document.getElementById("logoutBtn");
const totalUsers = document.getElementById("totalUsers");

// Load admin dashboard data
async function loadAdminDashboard() {

    try {
        // Get current session
        const sessionResult = await auth.getSession();

        if (!sessionResult.data?.session) {
            window.location.href = "auth.html";
            return;
        }

        // Get JWT token
        const token = sessionResult.data.session.token;
      

        // Fetch admin analytics
        const response = await fetch(
            "http://127.0.0.1:8000/api/analytics",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 403) {
            window.location.href = "dashboard.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load admin analytics.");
        }

        const data = await response.json();

        // Fetch registered users
        const usersResponse = await fetch(
            "http://127.0.0.1:8000/api/admin/users",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!usersResponse.ok) {
            throw new Error("Failed to load registered users.");
        }

        const usersData = await usersResponse.json();

        // Update total users count
        totalUsers.textContent = usersData.total_users;
        // Clear existing user rows
        adminUserTableBody.innerHTML = "";

        // Display message if no users exist
        if (usersData.users.length === 0) {

            adminUserTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No registered users found.</td>
                </tr>
            `;

        } else {

            // Display all registered users
            usersData.users.forEach(function (user) {

                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>${user.name || "N/A"}</td>
                    <td>${user.email}</td>
                    <td>${user.role}</td>
                    <td>${user.email_verified ? "Verified" : "Not Verified"}</td>
                    <td>${user.role === "admin"
                            ? "-"
                            : user.banned
                                ? `<button class="unblock-btn" data-user-id="${user.user_id}">Unblock</button>`
                                : `<button class="block-btn" data-user-id="${user.user_id}">Block</button>`
                        } 
                    </td>
                `;

                adminUserTableBody.appendChild(row);

            });

        }

        // Update summary cards
        totalUrls.textContent = data.total_urls;
        totalClicks.textContent = data.total_clicks;

        // Clear existing table rows
        adminUrlTableBody.innerHTML = "";

        // Show message if no URLs exist
        if (data.urls.length === 0) {
            adminUrlTableBody.innerHTML = `
                <tr>
                    <td colspan="3">No URLs available.</td>
                </tr>
            `;
            return;
        }

        // Display all URLs
        data.urls.forEach(function (url) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${url.original_url}</td>
                <td>
                    <a href="${url.short_url}" target="_blank">
                        ${url.short_url}
                    </a>
                </td>
                <td>${url.total_clicks}</td>
                <td>
                    <button class="admin-delete-btn" data-url-id="${url.id}">
                        Delete
                    </button>
                </td>
            `;

            adminUrlTableBody.appendChild(row);

        });

    } catch (error) {
        console.error("Admin dashboard error:", error);
        adminUrlTableBody.innerHTML = `
            <tr>
                <td colspan="3">Unable to load dashboard data.</td>
            </tr>
        `;
    }
}


// Load Admin Daily Analytics Chart
async function loadAdminDailyChart() {

    try {

        // Get current session
        const sessionResult = await auth.getSession();

        if (!sessionResult.data?.session) {
            return;
        }

        // Get JWT token
        const token = sessionResult.data.session.token;

        // Fetch admin daily analytics
        const response = await fetch(
            "http://127.0.0.1:8000/api/admin/analytics/daily",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load daily analytics.");
        }

        const data = await response.json();

        // Get dates and clicks
        const dates = data.daily_analytics.map(
            function (item) {
                return item.date;
            }
        );

        const clicks = data.daily_analytics.map(
            function (item) {
                return item.total_clicks;
            }
        );

        // Create line chart
        new Chart(document.getElementById("adminClicksChart"), {

            type: "line",

            data: {
                labels: dates,

                datasets: [{
                    label: "Total Clicks",
                    data: clicks,
                    borderWidth: 2,
                    tension: 0.3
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

    } catch (error) {

        console.error("Admin chart error:", error);

    }

}



// Handle Block and Unblock buttons
adminUserTableBody.addEventListener("click", async function (event) {

    const button = event.target.closest(".block-btn, .unblock-btn");

    if (!button) {
        return;
    }

    const userId = button.dataset.userId;

    try {

        if (button.classList.contains("block-btn")) {

            await auth.admin.banUser({
                userId: userId,
                banReason: "Blocked by LinkForge administrator"
            });

            alert("User blocked successfully.");

        } else {

            await auth.admin.unbanUser({
                userId: userId
            });

            alert("User unblocked successfully.");

        }

        // Refresh user table
        await loadAdminDashboard();

    } catch (error) {

        console.error("Block/Unblock error:", error);
        alert("Unable to update user status.");

    }

});


// Handle Admin URL Delete
adminUrlTableBody.addEventListener("click", async function (event) {

    const button = event.target.closest(".admin-delete-btn");

    if (!button) {
        return;
    }

    const urlId = button.dataset.urlId;

    // Ask for confirmation
    const confirmDelete = confirm(
        "Are you sure you want to delete this URL?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const sessionResult = await auth.getSession();
        const token = sessionResult.data.session.token;

        const response = await fetch(
            `http://127.0.0.1:8000/api/admin/urls/${urlId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete URL.");
        }

        alert("URL deleted successfully.");

        // Refresh dashboard data
        await loadAdminDashboard();

    } catch (error) {

        console.error("Admin URL delete error:", error);
        alert("Unable to delete URL.");

    }

});


// Logout admin
logoutBtn.addEventListener("click", async function () {

    await auth.signOut();

    window.location.href = "auth.html";

});

// Load dashboard when page opens
loadAdminDashboard();
loadAdminDailyChart();