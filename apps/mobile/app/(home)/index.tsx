import { View, Text, StyleSheet, Pressable } from "react-native";
import { Link } from "expo-router";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>TechDr</Text>
      <Text style={styles.subtitle}>Book doctors easily</Text>
      <View style={styles.links}>
        <Link href="/auth/login" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Login</Text>
          </Pressable>
        </Link>
        <Link href="/doctors" asChild>
          <Pressable style={[styles.button, styles.buttonSecondary]}>
            <Text style={styles.buttonTextSecondary}>Browse Doctors</Text>
          </Pressable>
        </Link>
        <Link href="/appointments" asChild>
          <Pressable style={[styles.button, styles.buttonSecondary]}>
            <Text style={styles.buttonTextSecondary}>My Appointments</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 8,
  },
  links: {
    marginTop: 32,
    gap: 12,
    width: "100%",
    maxWidth: 280,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonSecondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#2563eb",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonTextSecondary: {
    color: "#2563eb",
    fontSize: 16,
    fontWeight: "600",
  },
});
