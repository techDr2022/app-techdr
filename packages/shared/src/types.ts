export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio?: string;
  imageUrl?: string;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  date: string;
  slotId: string;
  slotTime: string;
  patientName: string;
  patientPhone: string;
  status: "confirmed" | "cancelled" | "completed";
}
