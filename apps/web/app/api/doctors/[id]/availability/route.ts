import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SAMPLE_SLOTS = [
  { id: "slot-1", startTime: "09:00", endTime: "09:30", available: true },
  { id: "slot-2", startTime: "09:30", endTime: "10:00", available: true },
  { id: "slot-3", startTime: "10:00", endTime: "10:30", available: false },
  { id: "slot-4", startTime: "10:30", endTime: "11:00", available: true },
  { id: "slot-5", startTime: "11:00", endTime: "11:30", available: true },
  { id: "slot-6", startTime: "14:00", endTime: "14:30", available: true },
  { id: "slot-7", startTime: "14:30", endTime: "15:00", available: true },
];

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(_req.url);
    const date = searchParams.get("date");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Valid date query (YYYY-MM-DD) required" },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id },
    });
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    return NextResponse.json({
      doctorId: id,
      date,
      slots: SAMPLE_SLOTS,
    });
  } catch (error) {
    console.error("availability error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
