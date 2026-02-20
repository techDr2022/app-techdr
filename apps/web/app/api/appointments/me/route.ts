import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getBearerToken, verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = getBearerToken(req.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);

    const appointments = await prisma.appointment.findMany({
      where: { userId: payload.userId },
      include: { doctor: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      appointments.map((a) => ({
        id: a.id,
        doctorId: a.doctorId,
        doctorName: a.doctor.name,
        date: a.date,
        slotId: a.slotId,
        slotTime: a.slotTime,
        patientName: a.patientName,
        patientPhone: a.patientPhone,
        status: a.status,
      }))
    );
  } catch (error) {
    console.error("appointments/me error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
