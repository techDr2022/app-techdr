import { NextRequest, NextResponse } from "next/server";
import { lockSlotSchema } from "@techdr/shared";
import { prisma } from "@/lib/prisma";
import { getBearerToken, verifyToken } from "@/lib/auth";
import { acquireSlotLock } from "@/lib/redis";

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
    const parsed = lockSlotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { doctorId, slotId, date } = parsed.data;

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
    });
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const startISO = toStartISO(date, slotId);

    const existing = await prisma.appointment.findFirst({
      where: { doctorId, date, slotId },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Slot already booked" },
        { status: 409 }
      );
    }

    const acquired = await acquireSlotLock(doctorId, startISO, payload.userId);
    if (!acquired) {
      return NextResponse.json(
        { error: "Slot is locked by another user. Please try again later." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      locked: true,
      doctorId,
      slotId,
      date,
      startISO,
      expiresIn: 300,
    });
  } catch (error) {
    console.error("lock-slot error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
