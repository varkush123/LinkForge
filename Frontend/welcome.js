// Get platform statistics from backend
async function loadPlatformStats() {

    try {

        // Call public statistics API
        const response = await fetch("http://127.0.0.1:8000/api/platform-stats");

        // Check API response
        if (!response.ok) {
            throw new Error("Failed to load platform statistics");
        }

        // Convert response into JSON
        const data = await response.json();

        // Display statistics on Welcome Page
        document.getElementById("platformTotalUsers").textContent = data.total_users;

        document.getElementById("platformTotalUrls").textContent = data.total_urls;

        document.getElementById("platformTotalClicks").textContent = data.total_clicks;

    } catch (error) {

        console.error("Error loading platform statistics:", error);

    }
}

// Load statistics when page opens
loadPlatformStats();