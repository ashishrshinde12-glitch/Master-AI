import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyASpGFV97bDz6Nn04QI0sXjMyUvzlVo_QQ",
  authDomain: "angelic-correlate-jpp0d.firebaseapp.com",
  projectId: "angelic-correlate-jpp0d",
  storageBucket: "angelic-correlate-jpp0d.firebasestorage.app",
  messagingSenderId: "351381080910",
  appId: "1:351381080910:web:567363e96654090c4bac1f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, "ai-studio-414561a7-b47c-4a24-b5e4-7e99b2fb1138");

export { app, auth, db, GoogleAuthProvider, signInWithPopup, RecaptchaVerifier, signInWithPhoneNumber };
export type { ConfirmationResult };
