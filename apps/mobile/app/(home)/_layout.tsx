import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, title: "TechDr" }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
