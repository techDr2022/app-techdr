import { NextRequest, NextResponse } from "next/server";
import { verifyOtpSchema } from "@techdr/shared";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";

const DEV_OTP = "123456";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { phone, otp } = parsed.data;

    // Dev mode: accept otp 123456 (or any 6-digit for flexibility)
    // TODO: In production, verify against stored OTP from SMS provider
    const isValidOtp =
      process.env.NODE_ENV === "development"
        ? otp === DEV_OTP || otp.length === 6
        : otp === DEV_OTP;

    if (!isValidOtp) {
      return NextResponse.json({ error: "Invalid OTP" }, { status: 401 });
    }

    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({ data: { phone } });
    }

    const token = await signToken({
      userId: user.id,
      phone: user.phone,
    });

    return NextResponse.json({
      token,
      user: { id: user.id, phone: user.phone },
    });
  } catch (error) {
    console.error("verify-otp error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
