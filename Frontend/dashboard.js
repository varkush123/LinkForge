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

            userInfo.textContent = `Welcome, ${user.name || user.email}`;

            console.log("Current user:", user);

        } else {
            // Redirect to login if session is not available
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
