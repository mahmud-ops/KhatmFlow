import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  ChakraProvider,
  ColorModeScript,
  type ThemeConfig,
} from "@chakra-ui/react";
import App from "./App.tsx";
import { extendTheme } from "@chakra-ui/react";
import { initAuth, auth } from "./lib/firebase";
import { getRedirectResult } from "firebase/auth";
import { AuthProvider } from "./context/AuthContext";

const config: ThemeConfig = {
  initialColorMode: "system",
  useSystemColorMode: false,
};

const theme = extendTheme({
  config,
  styles: {
    global: {
      "@keyframes fadeSlideUp": {
        "0%": { opacity: 0, transform: "translateY(20px)" },
        "100%": { opacity: 1, transform: "translateY(0)" },
      },
    },
  },
});

// Initialize Firebase Auth persistence and handle any redirect results
(async () => {
  try {
    await initAuth();
  } catch (error) {
    console.error("Failed to set auth persistence:", error);
    // Continue anyway - will use default persistence
  }

  try {
    const result = await getRedirectResult(auth);
    if (result) {
      console.log("Redirect sign-in successful:", result.user.uid);
    }
  } catch (error) {
    console.error("Redirect sign-in error:", error);
  }

  // Now render the app
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ChakraProvider theme={theme}>
        <ColorModeScript initialColorMode={theme.config.initialColorMode} />
        <AuthProvider>
          <App />
        </AuthProvider>
      </ChakraProvider>
    </StrictMode>,
  );
})();
