import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./lib/firebase";
import { loginWithGoogle } from "./auth/login";
import { useParas } from "./hooks/useParas";
import { occupyPara } from "./actions/occupyPara";
import { releasePara } from "./actions/releasePara";

import {
  Box,
  Button,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const paras = useParas();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 1. Loading state (important)
  if (loading) {
    return <Box p={6}>Loading...</Box>;
  }

  // 2. Not logged in
  if (!user) {
    return (
      <Box p={6}>
        <Button onClick={loginWithGoogle}>
          Login with Google
        </Button>
      </Box>
    );
  }

  // 3. Logged in (main app)
  return (
    <Box p={6}>
      <Box mb={4} display="flex" justifyContent="space-between">
        <Text>{user.displayName}</Text>
        <Button size="sm" onClick={() => signOut(auth)}>
          Logout
        </Button>
      </Box>

      <SimpleGrid columns={5} spacing={3}>
        {paras.map((p) => (
          <Box key={p.paraId} p={3} borderWidth="1px" borderRadius="md">
            <Text>Para {p.paraId}</Text>

            <Text fontSize="sm">
              {p.status === "free"
                ? "Free"
                : `Occupied by ${p.owner?.name}`}
            </Text>

            <Button
              size="xs"
              mt={2}
              onClick={async () => {
                try {
                  if (p.status === "free") {
                    await occupyPara(p.paraId, user);
                  } else if (p.owner?.uid === user.uid) {
                    await releasePara(p.paraId, user);
                  }
                } catch (e: any) {
                  alert(e.message);
                }
              }}
              isDisabled={
                p.status === "occupied" &&
                p.owner?.uid !== user.uid
              }
            >
              {p.status === "free"
                ? "Take"
                : p.owner?.uid === user.uid
                ? "Done"
                : "Occupied"}
            </Button>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  );
}