import { createAuthClient } from "@neon/auth";

// Connect to Neon Auth using the URL from .env
const auth = createAuthClient(
    import.meta.env.VITE_NEON_AUTH_URL
);

// Make auth available to other JavaScript files
console.log("Neon Auth client initialized successfully!");
export default auth;
