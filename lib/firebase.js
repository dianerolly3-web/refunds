const {
  initializeApp,
  getApps,
  cert
} = require("firebase-admin/app");

function getFirebaseApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    throw new Error("Firebase credentials are missing.");
  }

  let serviceAccount;

  try {
    serviceAccount = JSON.parse(raw);
  } catch {
    throw new Error("Firebase service-account JSON is invalid.");
  }

  return initializeApp({
    credential: cert(serviceAccount)
  });
}

module.exports = { getFirebaseApp };
