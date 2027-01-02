import auth from "./auth.js";

// Check login session when Shortener page opens
async function checkLogin() {

    const sessionResult = await auth.getSession();

    if (!sessionResult.data?.session) {
        alert("Please login first!");
        window.location.href = "auth.html";
    }

}

// Run login check when page loads
checkLogin();

// Get HTML elements
const originalUrlInput = document.getElementById("originalUrl");
const shortenBtn = document.getElementById("shortenBtn");
const urlVisibility = document.getElementById("urlVisibility");

const resultSection = document.getElementById("result");
const shortUrlElement = document.getElementById("shortUrl");

const copyBtn = document.getElementById("copyBtn");
const previewBtn = document.getElementById("previewBtn");

const previewSection = document.getElementById("previewSection");
const previewDomain = document.getElementById("previewDomain");
const previewUrl = document.getElementById("previewUrl");
const continueBtn = document.getElementById("continueBtn");


// Store the original URL
let currentOriginalUrl = "";


// Shorten URL when button is clicked
shortenBtn.addEventListener("click", async function () {

    const originalUrl = originalUrlInput.value.trim();

    // Check if input is empty
    if (!originalUrl) {
        alert("Please enter a URL!");
        return;
    }

    // Show loading state
    shortenBtn.textContent = "Shortening...";
    shortenBtn.disabled = true;

    // Hide previous result and preview
    resultSection.hidden = true;
    previewSection.hidden = true;

    try {

        // Get current login session
        const sessionResult = await auth.getSession();
        const token = sessionResult.data?.session?.token;

        if (!token) {
            alert("Please login first!");
            window.location.href = "auth.html";
            return;
        }

        // Send URL and JWT token to backend
        const response = await fetch("http://127.0.0.1:8000/api/shorten", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                original_url: originalUrl,
                is_public: urlVisibility.value === "true"
            })
        });

        if (response.status === 401) {
            alert("Session expired. Please login again.");
            window.location.href = "auth.html";
            return;
        }

        const data = await response.json();

        // Check for API errors
        if (!response.ok) {
            throw new Error(data.detail || "Something went wrong");
        }

        // Store original URL for preview
        currentOriginalUrl = data.original_url;

        // Display generated short URL
        shortUrlElement.textContent = data.short_url;
        shortUrlElement.href = data.short_url;

        // Show result section
        resultSection.hidden = false;

        // Reset copy button
        copyBtn.textContent = "Copy";

    } catch (error) {

        alert(error.message);

    } finally {

        // Reset button
        shortenBtn.textContent = "Shorten URL";
        shortenBtn.disabled = false;

    }

});


// Copy short URL
copyBtn.addEventListener("click", async function () {

    const shortUrl = shortUrlElement.href;

    try {

        await navigator.clipboard.writeText(shortUrl);

        copyBtn.textContent = "Copied!";

    } catch (error) {

        alert("Unable to copy URL");

    }

});


// Show link preview
previewBtn.addEventListener("click", function () {

    if (!currentOriginalUrl) {
        alert("Please create a short URL first!");
        return;
    }

    // Get website domain
    const website = new URL(currentOriginalUrl);

    previewDomain.textContent = website.hostname;

    // Display original URL
    previewUrl.textContent = currentOriginalUrl;

    // Set destination for Continue button
    continueBtn.href = currentOriginalUrl;

    // Show preview section
    previewSection.hidden = false;

});