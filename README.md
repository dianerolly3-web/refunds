# Vercel Refund Portal

## Included
- `index.html` and `regpost.js`: browser refund form
- `api/refunds.js`: Vercel serverless POST endpoint
- `api/health.js`: API health endpoint
- `lib/firebase.js`: Firebase Admin initialization
- Firestore collection: `refundRequests`
- Telegram Bot API notifications

## Request flow
The browser posts to `/api/refunds` on the same Vercel domain. The function validates the fields, writes the request to Firestore, and then attempts a Telegram notification. Firestore is the system of record: a Telegram outage does not discard a successfully stored request.

## Deploy
1. Extract this ZIP and import the project folder into Vercel (or push it to Git and import the repository).
2. Keep the project root as the folder containing `index.html`, `package.json`, `api/`, and `lib/`.
3. Use Node.js 20 or later.
4. In Vercel Project Settings > Environment Variables, add:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
5. Redeploy after setting the variables.

No cPanel server or CORS setup is required because the frontend and API share the Vercel origin.

## Firebase setup
Enable Cloud Firestore in your Firebase project. Create a dedicated service account with only the Firestore permissions the backend needs. Put its project ID, client email, and private key into Vercel environment variables. The `refundRequests` collection is created automatically on the first successful write.

The Firebase Admin SDK bypasses Firestore Security Rules. Protect the service-account credentials and restrict their IAM permissions. Never expose these credentials in browser code.

For `FIREBASE_PRIVATE_KEY`, paste the full private key into the Vercel variable. If entered as a single line, preserve line breaks as literal `\\n`; the Firebase helper converts them.

## Telegram setup
Create a bot using Telegram's official BotFather, obtain the bot token, start a chat with the bot (or add it to your private group), and set the destination chat ID. Store the token and chat ID only in Vercel environment variables. Redeploy after configuring them.

Notifications include the request ID, reference, amount, reason, name, email, and phone. Restrict access to the Telegram chat because it contains personal information. Rotate the bot token if exposed.

## Test
- Visit `/api/health` on your deployed Vercel domain; it should return a JSON health response.
- Submit a test request with sample data.
- Confirm a document appears in Firestore under `refundRequests`.
- Confirm the Telegram notification arrives.
- If Telegram does not arrive, check Vercel Function Logs. A successful Firestore write is retained even if Telegram is unavailable.

## Security notes
This portal intentionally does not collect or transmit payment-card numbers, CVV/security codes, passwords, government identification numbers, bank account/routing numbers, or online-banking credentials. Use your payment processor's secure, tokenized refund workflow for payout details.

The included honeypot is only a basic bot deterrent, not robust rate limiting. Before public production use, add durable rate limiting and bot protection (for example, Vercel Firewall or a managed rate-limit service), monitor abuse, and define retention/deletion policies. Do not expose a public endpoint that lists all customer records. Protect staff/admin access with authentication and authorization, and provide an appropriate privacy notice.
