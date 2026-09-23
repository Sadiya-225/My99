import React, { useEffect, useState } from "react";
import { router, SplashScreen, Stack } from "expo-router";
import "./global.css";
import { useFonts } from "expo-font";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { StatusBar } from "expo-status-bar";

function RootLayoutContent() {
  const { isDark } = useTheme();

  return (
    <>
      {/* Edge-to-edge is always enabled from SDK 54+; `backgroundColor` and
          `translucent` are deprecated/no-op on Android and are intentionally
          omitted. Content insets are handled per-screen via SafeAreaView /
          useSafeAreaInsets instead. */}
      <StatusBar style={isDark ? "light" : "dark"} />

      <Stack>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="(root)" options={{ headerShown: false }} />
      </Stack>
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

  const [isAuthenticated] = useState(false);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
      if (!isAuthenticated) {
        router.replace("/sign-in");
      }
    }
  }, [fontsLoaded, isAuthenticated]);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}
