// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
// Do NOT import getAnalytics or isSupported here.

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAYiAQvmzoSlHMhIvtpbRNfv04Ft7Hmml0",
  authDomain: "anon-chatx.firebaseapp.com",
  projectId: "anon-chatx",
  storageBucket: "anon-chatx.firebasestorage.app",
  messagingSenderId: "13511951625",
  appId: "1:13511951625:web:0fd5f4fbda4d67e348bfd8",
  measurementId: "G-1ZJY27Y3GL"
};


// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);

// Initialize Analytics only on the client side
if (typeof window !== 'undefined') {
  import('firebase/analytics').then(({ getAnalytics, isSupported }) => {
    isSupported().then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    });
  });
}


// Extend the Window interface to include recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}
