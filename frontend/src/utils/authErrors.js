const messages = {
  "auth/operation-not-allowed":
    "Email/Password sign-in is turned off. In Firebase Console go to Authentication, then Sign-in method, and enable Email/Password.",
  "auth/configuration-not-found":
    "Firebase Authentication is not set up. In Firebase Console open Authentication and click Get started.",
  "auth/email-already-in-use":
    "This email already has an account. Try logging in, or delete the user in Firebase Console and register again.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "That email address is not valid.",
  "auth/invalid-api-key":
    "The Firebase API key is missing or wrong. Check VITE_FIREBASE_API_KEY in frontend/.env and restart npm run dev.",
  "auth/network-request-failed": "Network error. Check your internet connection.",
  "auth/popup-closed-by-user": "The Google window was closed before finishing.",
  "auth/unauthorized-domain": "This domain is not allowed in Firebase. Open the site at http://localhost:5173.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
};

export function getErrorMessage(err) {
  console.error("AUTH ERROR:", err.code, err.message, err);
  if (err.code && messages[err.code]) return messages[err.code];
  if (err.code) return `${err.code}: ${err.message}`;
  if (err.response) return err.response.data?.message || `Server error (${err.response.status})`;
  if (err.request) return "Cannot reach the server. Make sure the backend is running on port 5000.";
  return err.message || "Something went wrong.";
}