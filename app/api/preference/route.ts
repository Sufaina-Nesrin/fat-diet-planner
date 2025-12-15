import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongo";
import Preference from "@/models/Preference";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";
import jwt, { JwtPayload } from "jsonwebtoken";
import Recipe from "@/models/Note";
import { Types } from "mongoose";
import {
  getPreferenceByUser,
  getRecipesByIds,
} from "@/lib/cache/preference";

export const revalidate = 60;

export async function GET(request: Request) {
  try {
    await dbConnect();


    const cookieStore = await cookies(); 
    const token = cookieStore.get("token")?.value;


    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !("userId" in decoded)
    ) {
      return NextResponse.json({ message: "Invalid token" }, { status: 401 });
    }

    const userId = new Types.ObjectId(
      (decoded as JwtPayload & { userId: string }).userId
    );


    const doc = await getPreferenceByUser(userId);

    if (!doc) {
      return NextResponse.json(
        { success: false, message: "Preference not found" },
        { status: 404 }
      );
    }

    const DAYS = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    const timeSlots = ["breakfast", "lunch", "dinner"] as const;

    const ids: Types.ObjectId[] = [];

    DAYS.forEach((day) => {
      const mealForDay = doc.units.find((u: any) => u.day === day);

      if (!mealForDay) return;

      timeSlots.forEach((slot) => {
        const id = mealForDay[slot];
        if (id) ids.push(id);
      });
    });


    const recipeDocs = await getRecipesByIds(ids);


    const recipeMap = recipeDocs.reduce<Record<string, any>>((acc, r) => {
      acc[r._id.toString()] = r;
      return acc;
    }, {});


    const mealPlan: any[] = [];

    DAYS.forEach((day) => {
      const unit: Record<string, any> = { day };
      const mealForDay = doc.units.find((u: any) => u.day === day);

      if (!mealForDay) {
        mealPlan.push(unit);
        return;
      }

      timeSlots.forEach((slot) => {
        const id = mealForDay[slot];
        unit[slot] = id ? recipeMap[id.toString()] ?? null : null;
      });

      mealPlan.push(unit);
    });


    return NextResponse.json(
      {
        success: true,
        data: {
          ...doc,
          mealPlan,
        },
      },
      {
        headers: {
          "Cache-Control": "private, max-age=60",
        },
      }
    );    
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch recipes";

    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const cookieStore = await cookies(); 
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    let userId: string | undefined = undefined;
    if (
      typeof decoded === "object" &&
      decoded !== null &&
      "userId" in decoded
    ) {
      userId = (decoded as JwtPayload & { userId?: string }).userId;
    }

    const doc = await Preference.findOneAndDelete({ userId });

    return Response.json({
      success: true,
      data: doc,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch recipes";

    return Response.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  }
}
