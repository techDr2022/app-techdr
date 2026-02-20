import { Stack } from "expo-router";

export default function DoctorLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, title: "Doctor" }}>
      <Stack.Screen name="[id]" options={{ title: "Profile" }} />
    </Stack>
  );
}
