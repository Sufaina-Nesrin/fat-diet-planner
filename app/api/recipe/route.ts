import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongo";
import { Recipe } from "@/models/Note";
import Preference from "@/models/Preference";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { revalidatePath } from "next/cache";

function dietFilter(type: string) {
  console.log("tu[e------", type);
  if (type === "vegetarian" || type === "veg")
    return { dietType: "vegetarian" };
  if (type === "nonveg" || type === "nonveg") return { dietType: "nonveg" };
  return {}; 
}

const MEAL_SPLIT = {
  breakfast: 0.25,
  lunch: 0.4,
  dinner: 0.35,
};

type DietRequestBody = {
  activityLevel: string;
  goalSpeed: string;
  age: string | number;
  weight: string | number;
  height: string | number;
  sex: "female" | "male";
  gainOrLoss: "gain" | "loss";
  region?: string;
  preferences?: string[];
};

export async function POST(request: Request) {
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
    console.log("decoded", decoded);
    const body: DietRequestBody = await request.json();

    

   
    const weight = Number(body.weight);
    const height = Number(body.height);
    const age = Number(body.age);

    const {
      activityLevel,
      goalSpeed,
      sex,
      gainOrLoss,
      region,
      preferences = [],
    } = body;

   
    let type = "vegetarian";

    if (preferences.includes("non-veg") && !preferences.includes("veg")) {
      type = "nonveg";
    } else if (preferences.includes("non-veg") && preferences.includes("veg")) {
      type = "mixed";
    }
   
    const bmi = +(weight / (height / 100) ** 2).toFixed(2);

 
    const bmr =
      sex === "male"
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;


    const activityMultiplier: Record<string, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };

    const tdee = Math.round(bmr * (activityMultiplier[activityLevel] || 1.2));

    const goalDelta: Record<string, number> = {
      slow: 250,
      medium: 500,
      fast: 750,
    };

    const kcalPerDay =
      gainOrLoss === "gain"
        ? tdee + (goalDelta[goalSpeed] || 500)
        : tdee - (goalDelta[goalSpeed] || 500);


    const targets = {
      breakfast: Math.round(kcalPerDay * 0.25),
      lunch: Math.round(kcalPerDay * 0.4),
      dinner: Math.round(kcalPerDay * 0.35),
    };


    const baseQuery: any = {
      ...dietFilter(type),
      ...(region ? { region } : {}),
      suitableForGoals: { $in: [goalSpeed] },
    };

    const [breakfastMeals, lunchMeals, dinnerMeals] = await Promise.all([
      Recipe.find({ ...baseQuery, mealType: "breakfast" }),
      Recipe.find({ ...baseQuery, mealType: "lunch" }),
      Recipe.find({ ...baseQuery, mealType: "dinner" }),
    ]);

    function pickMeal(meals: any[], targetCalories: number, dayIndex: number) {
      if (!meals.length) return null;

      const sorted = meals
        .map((m) => ({
          ...m.toObject(),
          diff: Math.abs(m.calories - targetCalories),
        }))
        .sort((a, b) => a.diff - b.diff);


      return sorted[dayIndex % Math.min(sorted.length, 7)];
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

    const mealPlan = DAYS.map((day, i) => ({
      day,
      breakfast: pickMeal(breakfastMeals, targets.breakfast, i),
      lunch: pickMeal(lunchMeals, targets.lunch, i),
      dinner: pickMeal(dinnerMeals, targets.dinner, i),
    }));

    const timeSlots = ["breakfast", "lunch", "dinner"];


    const deletedPref = await Preference.findOneAndDelete({ userId });


  
    // 2️⃣ Build units
    const units: Record<string, any>[] = [];

    DAYS?.forEach((day) => {
      const unit: Record<string, any> = { day };

      const mealForDay = mealPlan?.find((m) => m.day === day);

      timeSlots.forEach((slot) => {
        const mealSlot = slot as 'breakfast' | 'lunch' | 'dinner';
        unit[mealSlot] = (mealForDay && mealForDay[mealSlot]) ? mealForDay[mealSlot]._id : null;
      });

      units.push(unit);
    });


    const newPreference = await Preference.create({
      userId,
      units,
      metrics: {
        bmi,
        bmiCategory:
          bmi < 18.5
            ? "Underweight"
            : bmi < 25
            ? "Normal"
            : bmi < 30
            ? "Overweight"
            : "Obese",
        bmr: Math.round(bmr),
        tdee,
        kcalPerDay,
      },
      calorieTargets: targets,
      age,
      sex,
      height,
      weight,
      activityLevel,
      goalSpeed,
      region,
      preferences,
      gainOrLoss,
    });

    revalidatePath("/api/preference");
    return Response.json({
      success: true,
      metrics: {
        bmi,
        bmiCategory:
          bmi < 18.5
            ? "Underweight"
            : bmi < 25
            ? "Normal"
            : bmi < 30
            ? "Overweight"
            : "Obese",
        bmr: Math.round(bmr),
        tdee,
        kcalPerDay,
      },
      calorieTargets: targets,
      mealPlan,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
   console.log("error message--",message)
    return Response.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    await dbConnect();

    const allDocs = await Recipe.find({}).sort({ createdAt: -1 });

    return Response.json({
      success: true,
      count: allDocs.length,
      data: allDocs,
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
