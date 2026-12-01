import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "fs";

const serviceAccount = JSON.parse(
  readFileSync(new URL("./firebase-service-account.json", import.meta.url))
);

// Use getApps() instead of admin.apps
if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount)
  });
}

// Use getAuth() instead of admin.auth()
export const firebaseAuth = getAuth();