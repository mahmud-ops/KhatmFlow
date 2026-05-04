import { SimpleGrid, Box, Text, Button } from "@chakra-ui/react";
import { useParas } from "./hooks/useParas";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./lib/firebase";
import { useEffect, useState } from "react";
import { occupyPara } from "./actions/occupyPara";

export default function App() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  const paras = useParas();

  return (
    <Box p={6}>
      <Text fontSize="2xl" mb={4}>
        KhatmFlow
      </Text>

      <SimpleGrid columns={5} spacing={3}>
        {paras.map((p) => (
          <Box key={p.paraId} p={3} borderWidth="1px" borderRadius="md">
            <Text>Para {p.paraId}</Text>

            <Text fontSize="sm">
              {p.status === "free" ? "Free" : `Occupied by ${p.owner?.name}`}
            </Text>

            <Button
              size="xs"
              mt={2}
              onClick={async () => {
                try {
                  await occupyPara(p.paraId, user);
                } catch (e: any) {
                  alert(e.message);
                }
              }}
              isDisabled={!user || p.status === "occupied"}
            >
              {p.status === "free" ? "Take" : "Occupied"}
            </Button>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  );
}
