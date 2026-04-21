import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppProvider } from "@/providers/AppProvider";

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="start" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="steps" />
        <Stack.Screen name="auth-callback" />
        <Stack.Screen name="shoe/outsole" />
        <Stack.Screen name="shoe/recommend/index" />
        <Stack.Screen name="shoe/recommend/result" />
        <Stack.Screen name="policy" />
        <Stack.Screen name="service" />
        <Stack.Screen name="contact" />
      </Stack>
    </AppProvider>
  );
}
