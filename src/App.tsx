import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./lib/firebase";
import { loginWithGoogle } from "./auth/login";
import { useParas } from "./hooks/useParas";
import { occupyPara } from "./actions/occupyPara";
import { releasePara } from "./actions/releasePara";
import { Badge, useToast } from "@chakra-ui/react";
import { Box, Button, SimpleGrid, Text } from "@chakra-ui/react";

export default function App() {
  const paras = useParas();
  const [loadingPara, setLoadingPara] = useState<number | null>(null);
  const toast = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const takenCount = paras.filter((p) => p.status === "occupied").length;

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
        <Button onClick={loginWithGoogle}>Login with Google</Button>
      </Box>
    );
  }
  // 3. Logged in (main app)
  return (
    <Box p={6}>
      <Box mb={4} display="flex" justifyContent="space-between">
        <Text m={3}>{user.displayName}</Text>
        <Text m={3} fontSize="sm" color="gray.600">
          {takenCount} / 30 paras occupied
        </Text>
        <Button size="sm" onClick={() => signOut(auth)}>
          Logout
        </Button>
      </Box>

      <SimpleGrid
        columns={{
          sm: 1,
          md: 4,
          lg: 5,
        }}
        spacing={3}
      >
        {paras.map((p) => (
          <Box
            key={p.paraId}
            p={3}
            borderWidth="1px"
            borderRadius="md"
            cursor="pointer"
            transition="0.15s"
            _hover={{ transform: "scale(1.03)" }}
          >
            <Text>Para {p.paraId}</Text>

            {p.owner?.uid === user.uid ? (
              <Badge fontSize="xs" color="blue.500">
                Your para
              </Badge>
            ) : (
                p.status === "free" ? <Badge>Free</Badge> : <><Text fontSize={'xs'}>Occupied by:</Text> <Badge>{p.owner?.name}</Badge></>
            )}
            <br />
            <Button
              isLoading={loadingPara === p.paraId}
              size="xs"
              mt={2}
              onClick={async () => {
                try {
                  setLoadingPara(p.paraId);

                  if (p.status === "free") {
                    await occupyPara(p.paraId, user);
                    toast({ title: "Para occupied", status: "success" });
                  } else if (p.owner?.uid === user.uid) {
                    await releasePara(p.paraId, user);
                    toast({ title: "Para released", status: "info" });
                  }
                } catch (e: any) {
                  toast({ title: e.message, status: "error" });
                } finally {
                  setLoadingPara(null);
                }
              }}
              isDisabled={p.status === "occupied" && p.owner?.uid !== user.uid}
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
