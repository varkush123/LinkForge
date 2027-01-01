import auth from "./auth.js";

// Get form elements
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const verifyForm = document.getElementById("verifyForm");

// Get tab buttons
const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

// Message area
const authMessage = document.getElementById("authMessage");

// Store email temporarily during verification
let pendingEmail = "";

// Show a message
function showMessage(message) {
    authMessage.textContent = message;
}

// Switch between Sign Up and Login
signupTab.addEventListener("click", function () {
    signupForm.hidden = false;
    loginForm.hidden = true;
    verifyForm.hidden = true;

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    showMessage("");
});

loginTab.addEventListener("click", function () {
    signupForm.hidden = true;
    loginForm.hidden = false;
    verifyForm.hidden = true;

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    showMessage("");
});

// Register a new user
signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    try {
        showMessage("Creating your account...");

        await auth.signUp.email({
            name: name,
            email: email,
            password: password
        });

        pendingEmail = email;

        signupForm.hidden = true;
        loginForm.hidden = true;
        verifyForm.hidden = false;

        signupTab.classList.remove("active");
        loginTab.classList.remove("active");

        showMessage("Verification code sent to your email.");

    } catch (error) {
        showMessage(error.message || "Registration failed.");
    }
});

// Verify email using OTP
verifyForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const otp = document.getElementById("verificationCode").value.trim();

    try {
        showMessage("Verifying your email...");

        await auth.emailOtp.verifyEmail({
            email: pendingEmail,
            otp: otp
        });

        verifyForm.hidden = true;
        loginForm.hidden = false;

        loginTab.classList.add("active");

        showMessage("Email verified! You can now log in.");

    } catch (error) {
        showMessage(error.message || "Email verification failed.");
    }
});



// Login existing user
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        showMessage("Logging in...");

        await auth.signIn.email({
            email: email,
            password: password
        });

        // Get logged-in session
        const sessionResult = await auth.getSession();

        if (sessionResult.data?.session) {

            // Get JWT token
            const token = sessionResult.data.session.token;

            // Check user role from backend
            const response = await fetch(
                "http://127.0.0.1:8000/api/me/role",
                {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to verify user role.");
            }

            const userData = await response.json();

            showMessage("Login successful! Redirecting...");

            // Redirect according to user role
            if (userData.role === "admin") {
                window.location.href = "admin-dashboard.html";
            } else {
                window.location.href = "dashboard.html";
            }

        } else {
            showMessage("Login successful, but session not found.");
        }

    } catch (error) {
        showMessage(error.message || "Login failed.");
    }
});