// src/lib/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Define the Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID, // Use the appId from env
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, // Optional
};

// Use the appId from environment variables for Firestore paths
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || 'default-app-id';

// In a local environment, __initial_auth_token will not be defined.
// We will rely on signInAnonymously for public access.
const initialAuthToken = null; // Explicitly set to null for local development

let app;
let auth;
let db;

try {
  // Initialize Firebase app
  app = initializeApp(firebaseConfig);
  // Get Auth and Firestore instances
  auth = getAuth(app);
  db = getFirestore(app);

  // For local development, we'll always sign in anonymously for the customer side.
  // In a real production app, you might implement email/password or Google auth.
  signInAnonymously(auth).catch(error => console.error("Anonymous sign-in failed:", error));

} catch (error) {
  console.error("Error initializing Firebase:", error);
  // Handle error (e.g., display a message to the user)
}

export { db, auth, appId };