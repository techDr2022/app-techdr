import { Stack } from "expo-router";

export default function AppointmentsLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, title: "My Appointments" }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
