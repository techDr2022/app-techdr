import { Stack } from "expo-router";

export default function DoctorsLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, title: "Doctors" }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
