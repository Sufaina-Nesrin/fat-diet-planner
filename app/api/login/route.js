import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongo";
import { z } from "zod";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/jwt";

const LoginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8).max(100),
  })
  .strict();

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();


    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      console.log("erro", parsed.error.flatten().fieldErrors)
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

  
    const user = await User.findOne({ email }).select("+password");
    console.log("user--",user)

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 }
      );
    }


    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 }
      );
    }


    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
    });


    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful",
        userId: user._id,
        email: user.email,
        username: user.username,
      },
      { status: 200 }
    );


    response.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, 
    });

    return response;

  } catch (err) {
    console.error("LOGIN_ERROR:", err);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
