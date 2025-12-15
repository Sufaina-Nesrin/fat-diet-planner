import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongo";
import { z } from "zod";
import User from "@/models/User";
import bcrypt from "bcryptjs";

const RegisterSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address"),

    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can contain only letters, numbers, and underscores"
      ),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be at most 100 characters"),
  })
  .strict();

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    console.log("body-", body);

    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      console.log(
        "parsed.error.flatten().fieldErrors",
        parsed.error.flatten().fieldErrors
      );

      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, username, password } = parsed.data;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      console.log("existingUser--", existingUser);
      return NextResponse.json(
        { success: false, message: "Email or username already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      email,
      username,
      password: hashedPassword,
    });

    return NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
        userId: user._id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("REGISTER_ERROR:", err);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
