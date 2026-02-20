import { z } from "zod";

export const createAppointmentSchema = z.object({
  doctorId: z.string().min(1),
  slotId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  patientName: z.string().min(2, "Name must be at least 2 characters"),
  patientPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number"),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

export const lockSlotSchema = z.object({
  doctorId: z.string().min(1),
  slotId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

export type LockSlotInput = z.infer<typeof lockSlotSchema>;
