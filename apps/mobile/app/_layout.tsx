import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(home)" />
      <Stack.Screen name="auth/login" options={{ headerShown: true, title: "Login" }} />
      <Stack.Screen name="auth/otp" options={{ headerShown: true, title: "Verify OTP" }} />
      <Stack.Screen name="doctors" />
      <Stack.Screen name="doctor/[id]" />
      <Stack.Screen name="book/[id]" />
      <Stack.Screen name="appointments" />
    </Stack>
  );
}
