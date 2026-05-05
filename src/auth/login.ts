import { signInWithPopup, signInWithRedirect } from "firebase/auth";
import { auth, provider } from "../lib/firebase";

export async function loginWithGoogle(): Promise<void> {
  try {
    await signInWithPopup(auth, provider);
  } catch (popupError: any) {
    console.warn("Popup sign-in failed, falling back to redirect:", popupError.message);
    try {
      await signInWithRedirect(auth, provider);
    } catch (redirectError: any) {
      console.error("Redirect sign-in failed:", redirectError);
    }
  }
}
}