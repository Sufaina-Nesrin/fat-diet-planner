import mongoose, { Document, Schema } from "mongoose";

/**
 * TypeScript interface for a recipe document
 */
export interface IProvenance {
  source: string;
  confidence: number; // 0..1
  createdAt: Date;
  notes?: string;
}

export interface IRecipe extends Document {
  name: string;
  dietType: "vegetarian" | "fish" | "nonveg" | "egg";
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  mealWeight_g: number;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  region: "north" | "south" | string;
  difficultyLevel: "easy" | "medium" | "hard";
  cookingTimeMin: number;
  tags: string[];                 // e.g. ["high-protein","low-oil"]
  allergens: string[];           // e.g. ["dairy","gluten"]
  suitableForGoals: string[];    // e.g. ["fast","moderate","maintenance"]
  ingredientsListFlat: string[]; // normalized ingredient names
  estimatedCost?: number;        // optional, currency unit assumed by app
  provenance?: IProvenance;
  createdAt?: Date;
  updatedAt?: Date;
  notes?: string;
  // optional fields for search/optimizer (computed)
  perServing?: {
    calories?: number;
    protein_g?: number;
    carbs_g?: number;
    fat_g?: number;
  };
}

/**
 * Mongoose schema definition
 */
const ProvenanceSchema = new Schema<IProvenance>({
  source: { type: String, required: true },
  confidence: { type: Number, required: true, min: 0, max: 1 },
  createdAt: { type: Date, required: true },
  notes: { type: String }
}, { _id: false });

const RecipeSchema = new Schema<IRecipe>({
  name: { type: String, required: true, trim: true, index: true },
  dietType: { type: String, required: true, enum: ["vegetarian","fish","nonveg","egg"], index: true },
  calories: { type: Number, required: true, min: 0 },
  protein_g: { type: Number, required: true, min: 0 },
  carbs_g: { type: Number, required: true, min: 0 },
  fat_g: { type: Number, required: true, min: 0 },
  mealWeight_g: { type: Number, required: true, min: 0 },
  mealType: { type: String, required: true, enum: ["breakfast","lunch","dinner","snack"], index: true },
  region: { type: String, required: true, enum: ["north","south"], index: true },
  difficultyLevel: { type: String, enum: ["easy","medium","hard"], default: "easy" },
  cookingTimeMin: { type: Number, default: 15, min: 0 },
  tags: { type: [String], default: [], index: true },
  allergens: { type: [String], default: [] },
  suitableForGoals: { type: [String], default: ["moderate"] },
  ingredientsListFlat: { type: [String], required: true },
  estimatedCost: { type: Number, default: null, min: 0 },
  provenance: { type: ProvenanceSchema, required: false },
  notes: { type: String, default: "" }
}, {
  timestamps: true
});

/**
 * Text index for searching by name + ingredients + tags
 * and a compound index useful for fast retrieval by region/mealType/dietType
 */
RecipeSchema.index({ name: "text", ingredientsListFlat: "text", tags: "text" }, { name: "RecipeTextIndex" });
RecipeSchema.index({ region: 1, mealType: 1, dietType: 1 });
RecipeSchema.index({ tags: 1 });

export const Recipe = mongoose.models.Recipe || mongoose.model<IRecipe>("Recipe", RecipeSchema);
export default Recipe;
