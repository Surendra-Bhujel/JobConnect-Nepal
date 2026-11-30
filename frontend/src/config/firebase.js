import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "jobconnect-nepal.firebaseapp.com",
  projectId: "jobconnect-nepal",
  storageBucket: "jobconnect-nepal.firebasestorage.app",
  messagingSenderId: "121108557861",
  appId: "1:121108557861:web:c7f02134decc91272bcfcc",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export { app };