import "dotenv/config";

const required = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_PRIVATE_KEY",
  "FIREBASE_CLIENT_EMAIL",
  "SUPERUSER_UID",
];

for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`);
}

export const env = {
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
  FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
  FIREBASE_STORAGE_BUCKET:
    process.env.FIREBASE_STORAGE_BUCKET ??
    `${process.env.FIREBASE_PROJECT_ID}.firebasestorage.app`,
  TRELLO_API_KEY: process.env.TRELLO_API_KEY,
  TRELLO_TOKEN: process.env.TRELLO_TOKEN,
  GITHUB_APP_TOKEN: process.env.GITHUB_APP_TOKEN,
  GITHUB_WEBHOOK_SECRET: process.env.GITHUB_WEBHOOK_SECRET,
  SUPERUSER_UID: process.env.SUPERUSER_UID,
  WEB_URL: process.env.WEB_URL ?? "http://localhost:3000",
  PORT: process.env.PORT ?? 4000,
};
