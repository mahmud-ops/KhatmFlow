import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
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
export const db = getFirestore(app);