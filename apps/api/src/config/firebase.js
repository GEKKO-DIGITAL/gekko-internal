import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { env } from "./env.js";

const app = initializeApp({
  credential: cert({
    projectId: env.FIREBASE_PROJECT_ID,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
  }),
  storageBucket: env.FIREBASE_STORAGE_BUCKET,
});

export const db = getFirestore(app);
export const adminAuth = getAuth(app);
export const storage = getStorage(app);
export { FieldValue };
