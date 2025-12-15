import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongo";
import { Recipe } from "@/models/Note";

export async function GET() {
  await dbConnect();
  const notes = await Recipe.find({}).lean();
  console.log("notes--",notes);
  if(!notes || notes?.length <= 0){
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  return NextResponse.json({ ok: true }, { status: 200 });
}

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();


    if (!Array.isArray(body)) {
      return NextResponse.json(
        { error: "Expected JSON array of recipes" },
        { status: 400 }
      );
    }


    const required = [
      "name",
      "dietType",
      "calories",
      "protein_g",
      "carbs_g",
      "fat_g",
      "mealWeight_g",
      "mealType",
      "region",
      "ingredientsListFlat"
    ];

    for (const recipe of body) {
      for (const field of required) {
        if (!recipe[field]) {
          return NextResponse.json(
            { error: `Missing field '${field}' in one of the recipes` },
            { status: 400 }
          );
        }
      }
    }


    const inserted = await Recipe.insertMany(body, { ordered: false });

    return NextResponse.json(
      {
        message: "Recipes inserted successfully",
        insertedCount: inserted.length,
        inserted
      },
      { status: 201 }
    );

  } catch (err: any) {
    console.error("Error inserting recipes:", err);
    
    return NextResponse.json(
      { error: "Failed to insert recipes", details: err.message },
      { status: 500 }
    );
  }
}
