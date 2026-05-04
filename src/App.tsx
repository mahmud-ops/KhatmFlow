import { useState } from "react";
import { loginWithGoogle } from "./auth/login";

export default function App() {
  const [user, setUser] = useState<any>(null);

  const handleLogin = async () => {
    const u = await loginWithGoogle();
    setUser(u);
  };

  return (
    <div style={{ padding: 20 }}>
      {!user ? (
        <button onClick={handleLogin}>Login with Google</button>
      ) : (
        <div>
          <h2>Logged in</h2>
          <p>{user.displayName}</p>
        </div>
      )}
    </div>
  );
}