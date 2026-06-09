/**
 * @fileOverview Firebase Client Configuration
 * 
 * This file exports the configuration object required to initialize the Firebase SDK.
 * It uses environment variables prefixed with NEXT_PUBLIC_ to ensure they are 
 * accessible in the browser environment.
 */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Defensive check to warn developers if the config is missing at runtime
if (typeof window !== 'undefined' && !firebaseConfig.apiKey) {
  console.warn(
    'Firebase API Key is missing. Please ensure your .env file contains NEXT_PUBLIC_FIREBASE_API_KEY.'
  );
}
