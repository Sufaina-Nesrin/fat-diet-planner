import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }

  try {
    const decoded = verifyToken(token);

    return NextResponse.json({
      authenticated: true,
      user: decoded,
    });
  } catch {
    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }
}

export async function POST() {
   
    const cookieStore = await cookies();
    cookieStore?.delete("token")
  
    return NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { status: 200 }
    );
  }
  