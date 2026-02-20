import { NextRequest, NextResponse } from "next/server";
import { requestOtpSchema } from "@techdr/shared";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = requestOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { phone } = parsed.data;

    // Dev mode: always return otp=123456
    if (process.env.NODE_ENV === "development") {
      return NextResponse.json({
        success: true,
        message: "OTP sent (dev mode)",
        otp: "123456",
      });
    }

    // In production, integrate with SMS provider here
    // For now, create/ensure user exists
    await prisma.user.upsert({
      where: { phone },
      create: { phone },
      update: {},
    });

    return NextResponse.json({
      success: true,
      message: "OTP sent",
    });
  } catch (error) {
    console.error("request-otp error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
