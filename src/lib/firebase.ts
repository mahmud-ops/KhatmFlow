import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyBr7JcTzzuI10ws8KCnZtf9xmnaXQKkDp4",
  authDomain: "khatmflow.firebaseapp.com",
  projectId: "khatmflow",
  storageBucket: "khatmflow.firebasestorage.app",
  messagingSenderId: "1010255907555",
  appId: "1:1010255907555:web:e3a454aef22c4b9c91d3d6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

// Initialize auth persistence - MUST be awaited before any sign-in attempts
export async function initAuth() {
  try {
    await setPersistence(auth, browserLocalPersistence);
    console.log("Auth persistence set to LOCAL");
  } catch (error) {
    console.error("Failed to set auth persistence:", error);
    // Fallback to default persistence if localStorage is blocked
  }
}

export const db = getFirestore(app);