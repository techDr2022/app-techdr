import { NextRequest, NextResponse } from "next/server";
import { createAppointmentSchema } from "@techdr/shared";
import { prisma } from "@/lib/prisma";
import { getBearerToken, verifyToken } from "@/lib/auth";
import {
  getSlotLockHolder,
  releaseSlotLock,
} from "@/lib/redis";

const SLOT_MAP: Record<string, string> = {
  "slot-1": "09:00-09:30",
  "slot-2": "09:30-10:00",
  "slot-3": "10:00-10:30",
  "slot-4": "10:30-11:00",
  "slot-5": "11:00-11:30",
  "slot-6": "14:00-14:30",
  "slot-7": "14:30-15:00",
};

const SLOT_START_MAP: Record<string, string> = {
  "slot-1": "09:00",
  "slot-2": "09:30",
  "slot-3": "10:00",
  "slot-4": "10:30",
  "slot-5": "11:00",
  "slot-6": "14:00",
  "slot-7": "14:30",
};

function toStartISO(date: string, slotId: string): string {
  const startTime = SLOT_START_MAP[slotId];
  if (!startTime) {
    throw new Error(`Invalid slotId: ${slotId}`);
  }
  return `${date}T${startTime}:00.000Z`;
}

export async function POST(req: NextRequest) {
  try {
    const token = getBearerToken(req.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);

    const body = await req.json();
    const parsed = createAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { doctorId, slotId, date, patientName, patientPhone } = parsed.data;

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
    });
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const startISO = toStartISO(date, slotId);
    const lockHolder = await getSlotLockHolder(doctorId, startISO);

    if (!lockHolder) {
      return NextResponse.json(
        { error: "Slot lock expired or not acquired. Please lock the slot first." },
        { status: 409 }
      );
    }

    if (lockHolder !== payload.userId) {
      return NextResponse.json(
        { error: "Slot is locked by another user." },
        { status: 409 }
      );
    }

    const existing = await prisma.appointment.findFirst({
      where: { doctorId, date, slotId },
    });
    if (existing) {
      await releaseSlotLock(doctorId, startISO, payload.userId);
      return NextResponse.json(
        { error: "Slot already booked" },
        { status: 409 }
      );
    }

    const slotTime = SLOT_MAP[slotId] || `${slotId}`;

    const appointment = await prisma.appointment.create({
      data: {
        doctorId,
        userId: payload.userId,
        slotId,
        date,
        slotTime,
        patientName,
        patientPhone,
      },
      include: { doctor: true },
    });

    await releaseSlotLock(doctorId, startISO, payload.userId);

    return NextResponse.json({
      id: appointment.id,
      doctorId: appointment.doctorId,
      doctorName: doctor.name,
      date: appointment.date,
      slotId: appointment.slotId,
      slotTime: appointment.slotTime,
      patientName: appointment.patientName,
      patientPhone: appointment.patientPhone,
      status: appointment.status,
    });
  } catch (error) {
    console.error("confirm appointment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
