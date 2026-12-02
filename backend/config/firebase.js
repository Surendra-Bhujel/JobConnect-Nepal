import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import "dotenv/config";

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};

// Use getApps() instead of admin.apps
if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount),
  });
}

// Modular getAuth()
export const firebaseAuth = getAuth();