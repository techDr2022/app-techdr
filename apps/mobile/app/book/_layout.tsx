import { Stack } from "expo-router";

export default function BookLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, title: "Book Appointment" }}>
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
