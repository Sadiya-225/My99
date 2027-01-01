import React, { useCallback, useEffect, useState } from "react";
import { SplashScreen, Stack } from "expo-router";
import "./global.css";
import { useFonts } from "expo-font";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { WelcomeContext } from "@/context/WelcomeContext";
import { StatusBar } from "expo-status-bar";

function RootLayoutContent() {
  const { isDark } = useTheme();
  const [entered, setEntered] = useState(false);
  const enterApp = useCallback(() => setEntered(true), []);

  return (
    <>
      {/* Edge-to-edge is always enabled from SDK 54+; `backgroundColor` and
          `translucent` are deprecated/no-op on Android and are intentionally
          omitted. Content insets are handled per-screen via SafeAreaView /
          useSafeAreaInsets instead. */}
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Guards pick the first screen without a redirect at launch, which
          could run before navigation was ready and leave a blank screen. */}
      <WelcomeContext.Provider value={enterApp}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!entered}>
            <Stack.Screen name="sign-in" />
          </Stack.Protected>
          <Stack.Protected guard={entered}>
            <Stack.Screen name="(root)" />
          </Stack.Protected>
        </Stack>
      </WelcomeContext.Provider>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Rubik-Bold": require("../assets/fonts/Rubik-Bold.ttf"),
    "Rubik-ExtraBold": require("../assets/fonts/Rubik-ExtraBold.ttf"),
    "Rubik-Light": require("../assets/fonts/Rubik-Light.ttf"),
    "Rubik-Medium": require("../assets/fonts/Rubik-Medium.ttf"),
    "Rubik-Regular": require("../assets/fonts/Rubik-Regular.ttf"),
    "Rubik-SemiBold": require("../assets/fonts/Rubik-SemiBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}
