# Firebase Setup Guide (Spark Plan)

This project uses the **Firebase Spark (free) plan** with **Email/Password Authentication** and **Cloud Firestore**. Firebase Storage is intentionally not used; image references are stored as external HTTPS URLs.

---

## 1. Create or Select a Firebase Project

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** (or select your existing project).
3. Keep the project on the **Spark (No-cost)** billing plan.

---

## 2. Register the Web App & Configure `.env`

1. In Project Overview, click the **Web (`</>`)** icon to register a web app.
2. Copy the six public Firebase web configuration values.
3. In the project root, copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Fill in all six variables in `.env` (never commit `.env` to Git):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

---

## 3. Enable Authentication & Cloud Firestore

1. In Firebase Console → **Authentication** → **Sign-in method**, enable **Email/Password**.
2. In Firebase Console → **Firestore Database**, click **Create database** (start in **Production mode**).
3. Copy the contents of `firestore.rules` from this repository into **Firestore Database → Rules** and publish them (or deploy them via Firebase CLI when approved).

---

## 4. Create the First Admin Account Securely

Admin role documents **must** be created through the trusted Firebase Console (or a secure server-side Admin SDK script), never through public client registration.

1. Go to **Firebase Console → Authentication → Users** and click **Add user**.
2. Enter the business owner's actual email address and a strong password, then click **Add user**.
3. Copy the newly generated **User UID** from the Users table.
4. Go to **Firestore Database → Data** and create a collection named `adminUsers`.
5. Add a document with **Document ID** = `<User UID>` and these exact fields:
   - `email` (string): the owner's actual email address
   - `name` (string): the owner's actual name
   - `role` (string): `"admin"`
   - `isActive` (boolean): `true`

Only accounts with a matching `adminUsers/{uid}` document where `role == "admin"` and `isActive == true` are granted access to `/admin`.
