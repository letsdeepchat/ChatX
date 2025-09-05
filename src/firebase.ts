// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAYiAQvmzoSlHMhIvtpbRNfv04Ft7Hmml0",
  authDomain: "anon-chatx.firebaseapp.com",
  projectId: "anon-chatx",
  storageBucket: "anon-chatx.firebasestorage.app",
  messagingSenderId: "13511951625",
  appId: "1:13511951625:web:7364599eb8dfaebd48bfd8",
  measurementId: "G-FHSB3ZSW7W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Extend the Window interface to include recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}
