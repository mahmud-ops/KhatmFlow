import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./lib/firebase";
import { loginWithGoogle } from "./auth/login";
import { useParas } from "./hooks/useParas";
import { occupyPara } from "./actions/occupyPara";
import { releasePara } from "./actions/releasePara";
import {
  Badge,
  useToast,
  HStack,
  useColorMode,
  Text,
  Button,
  Box,
  SimpleGrid,
  VStack,
  Heading,
} from "@chakra-ui/react";
import { MdDarkMode, MdLightMode } from "react-icons/md";
import { FcGoogle } from "react-icons/fc";

export default function App() {
  const paras = useParas();
  const [loadingPara, setLoadingPara] = useState<number | null>(null);
  const toast = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const takenCount = paras.filter((p) => p.status === "occupied").length;
  const { colorMode, toggleColorMode } = useColorMode();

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
      <Box
        p={6}
        minH="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
        position="relative"
      >
        <VStack spacing={4}>
          <Heading
            textAlign="center"
            fontFamily="'Noto Naskh Arabic', serif"
            fontSize="md"
            dir="rtl"
          >
            بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </Heading>
          <Heading
            as="h1"
            fontSize="4xl"
            fontFamily="Poppins"
            fontWeight="semibold"
            animation="fadeSlideUp 0.8s ease-out"
          >
            KhatmFlow
          </Heading>
          <Text
            fontSize="md"
            fontFamily="Inter"
            color="gray.600"
            textAlign="center"
            maxW="md"
          >
            A simple way to track Quran Khatm together. Pick a para, complete
            it, and stay in sync with everyone.
          </Text>
          <Button onClick={loginWithGoogle}>
            <FcGoogle
              style={{
                marginRight: "10px",
              }}
            />
            Login with Google
          </Button>
        </VStack>
        <Text fontSize="sm" color="gray.500" position="absolute" bottom={6}>
          Version 1.0.0
        </Text>
      </Box>
    );
  }
  // 3. Logged in (main app)
  return (
    <Box p={6}>
      <HStack mb={4} justify="space-between" wrap="wrap" spacing={4}>
        <VStack align={"start"}>
          <Text>{user.displayName}</Text>
          <Button size="sm" onClick={() => signOut(auth)}>
            Logout
          </Button>
        </VStack>
        <HStack>
          <Text fontSize="sm" color="gray.600">
            {takenCount} / 30 paras occupied
          </Text>
        </HStack>
        <Button variant={"ghost"} onClick={toggleColorMode}>
          {colorMode === "dark" ? <MdLightMode /> : <MdDarkMode />}
        </Button>
      </HStack>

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
              <Badge fontSize="xs" colorScheme="green">
                Your para
              </Badge>
            ) : p.status === "free" ? (
              <Badge>Free</Badge>
            ) : (
              <>
                <Text fontSize={"xs"}>Occupied by:</Text>{" "}
                <Badge>{p.owner?.name}</Badge>
              </>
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
