// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries


// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCYa56H1RfjOWDHAH83V1Ww8qY9VmW7sEY",
  authDomain: "perplexum.firebaseapp.com",
  projectId: "perplexum",
  storageBucket: "perplexum.firebasestorage.app",
  messagingSenderId: "6742614557",
  appId: "1:6742614557:web:4fee1f4dbd285f7cdfdcf4",
  measurementId: "G-HC5SDTTM19"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Initialize Analytics only on the client side
isSupported().then((supported) => {
    if (supported) {
        getAnalytics(app);
    }
});


// Extend the Window interface to include recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}
