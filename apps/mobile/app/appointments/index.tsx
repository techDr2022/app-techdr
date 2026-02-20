import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Link } from "expo-router";
import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";
const TOKEN_KEY = "techdr_jwt";

interface Appointment {
  id: string;
  doctorName: string;
  date: string;
  slotTime: string;
  patientName: string;
  status: string;
}

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync(TOKEN_KEY).then((token) => {
      if (!token) {
        setError("Please login to view appointments");
        setLoading(false);
        return;
      }
      fetch(`${API_URL}/api/appointments/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (res.status === 401) {
            setError("Session expired. Please login again.");
            return [];
          }
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data)) setAppointments(data);
          else if (!data.length) setAppointments([]);
        })
        .catch(() => setError("Network error"))
        .finally(() => setLoading(false));
    });
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
        <Link href="/auth/login" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Login</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  if (appointments.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.empty}>No appointments yet</Text>
        <Link href="/doctors" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Browse Doctors</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.doctorName}>{item.doctorName}</Text>
            <Text style={styles.date}>{item.date} • {item.slotTime}</Text>
            <Text style={styles.patient}>{item.patientName}</Text>
            <Text style={[styles.status, item.status === "cancelled" && styles.statusCancelled]}>
              {item.status}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    marginBottom: 12,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111",
  },
  date: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  patient: {
    fontSize: 13,
    color: "#374151",
    marginTop: 4,
  },
  status: {
    fontSize: 12,
    color: "#16a34a",
    marginTop: 8,
    textTransform: "capitalize",
  },
  statusCancelled: {
    color: "#dc2626",
  },
  empty: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
  },
  error: {
    color: "#dc2626",
    fontSize: 16,
    marginBottom: 16,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
