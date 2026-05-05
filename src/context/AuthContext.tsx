import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../lib/firebase";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  initialized: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  initialized: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!cancelled) {
        setUser(u);
        setInitialized(true);
      }
    }, (error) => {
      console.error("Auth state error:", error);
      if (!cancelled) setInitialized(true);
    });

    // Safety timeout: if auth state not resolved within 5 seconds, stop loading
    const timeout = setTimeout(() => {
      if (!cancelled && !initialized) {
        console.warn("Auth initialization timeout - proceeding");
        setInitialized(true);
      }
    }, 5000);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  const value = {
    user,
    loading: !initialized,
    initialized,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
