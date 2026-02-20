import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  TextInput,
  Alert,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";
const TOKEN_KEY = "techdr_jwt";

interface Slot {
  id: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export default function BookSlotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  });
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`${API_URL}/api/doctors/${id}/availability?date=${date}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.slots) setSlots(data.slots);
      })
      .finally(() => setLoading(false));
  }, [id, date]);

  const handleBook = async () => {
    if (!selectedSlot || !patientName.trim() || !patientPhone.trim()) {
      Alert.alert("Error", "Please fill all fields and select a slot");
      return;
    }
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (!token) {
      Alert.alert("Error", "Please login first");
      router.replace("/auth/login");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: id,
          slotId: selectedSlot.id,
          date,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.error || "Booking failed");
      }
      Alert.alert("Success", "Appointment booked!", [
        { text: "OK", onPress: () => router.replace("/appointments") },
      ]);
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Date</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Patient Name</Text>
      <TextInput
        style={styles.input}
        value={patientName}
        onChangeText={setPatientName}
        placeholder="Your name"
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>Patient Phone</Text>
      <TextInput
        style={styles.input}
        value={patientPhone}
        onChangeText={setPatientPhone}
        placeholder="+919876543210"
        placeholderTextColor="#999"
        keyboardType="phone-pad"
      />
      <Text style={styles.label}>Select Slot</Text>
      <FlatList
        data={slots}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.slots}
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.slot,
              !item.available && styles.slotDisabled,
              selectedSlot?.id === item.id && styles.slotSelected,
            ]}
            onPress={() => item.available && setSelectedSlot(item)}
            disabled={!item.available}
          >
            <Text
              style={[
                styles.slotText,
                !item.available && styles.slotTextDisabled,
                selectedSlot?.id === item.id && styles.slotTextSelected,
              ]}
            >
              {item.startTime}
            </Text>
          </Pressable>
        )}
      />
      <Pressable
        style={[styles.button, submitting && styles.buttonDisabled]}
        onPress={handleBook}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Confirm Booking</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: "#111",
  },
  slots: {
    gap: 8,
    marginVertical: 16,
    paddingBottom: 8,
  },
  slot: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 8,
    marginRight: 8,
  },
  slotDisabled: {
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
  },
  slotSelected: {
    backgroundColor: "#2563eb",
  },
  slotText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563eb",
  },
  slotTextDisabled: {
    color: "#9ca3af",
  },
  slotTextSelected: {
    color: "#fff",
  },
  button: {
    marginTop: 24,
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
