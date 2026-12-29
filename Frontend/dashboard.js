import auth from "./auth.js";

// Get HTML elements
const userInfo = document.getElementById("userInfo");
const logoutBtn = document.getElementById("logoutBtn");

// Check login session
async function checkSession() {
    try {
        const result = await auth.getSession();

        if (result.data?.session) {
            const user = result.data.user;
            const token = result.data.session.token;

            userInfo.textContent = `Welcome, ${user.name || user.email}`;


            // Get current user's URLs
            const myUrlsResponse = await fetch("http://127.0.0.1:8000/api/my-urls", {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const myUrlsData = await myUrlsResponse.json();

            if (!myUrlsResponse.ok) {
                throw new Error(myUrlsData.detail || "Unable to fetch URLs");
            }

        } else {
            window.location.href = "auth.html";
        }

    } catch (error) {
        console.error("Session error:", error);
        window.location.href = "auth.html";
    }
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
