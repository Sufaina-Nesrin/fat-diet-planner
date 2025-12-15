import mongoose, { Schema, Types } from "mongoose";

/* -------------------- Unit -------------------- */
export interface IUnit {
  day: string;
  breakfast: Types.ObjectId;
  lunch: Types.ObjectId;
  dinner: Types.ObjectId;
}

const UnitSchema = new Schema<IUnit>(
  {
    day: {
      type: String,
      required: true,
    },
    breakfast: {
      type: Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    lunch: {
      type: Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    dinner: {
      type: Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
  },
  { _id: false } // no extra _id per unit
);

/* -------------------- Metrics -------------------- */
export interface IMetrics {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  kcalPerDay: number;
}

const MetricsSchema = new Schema<IMetrics>(
  {
    bmi: { type: Number, required: true },
    bmiCategory: { type: String, required: true },
    bmr: { type: Number, required: true },
    tdee: { type: Number, required: true },
    kcalPerDay: { type: Number, required: true },
  },
  { _id: false }
);

/* -------------------- Calorie Target -------------------- */
export interface ITarget {
  breakfast: number;
  lunch: number;
  dinner: number;
}

const TargetSchema = new Schema<ITarget>(
  {
    breakfast: { type: Number, required: true },
    lunch: { type: Number, required: true },
    dinner: { type: Number, required: true },
  },
  { _id: false }
);

/* -------------------- Preference -------------------- */
export interface IPreference {
  userId: Types.ObjectId;
  units: IUnit[];
  metrics: IMetrics;
  calorieTargets: ITarget;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  activityLevel?: string;
  goalSpeed?: string;
  region?: string;
  preferences?: string[];
  gainOrLoss?: string;
}

const PreferenceSchema = new Schema<IPreference>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // one preference per user
      index: true,
    },

    units: {
      type: [UnitSchema],
      required: true,
    },

    metrics: {
      type: MetricsSchema,
      required: true,
    },

    calorieTargets: {
      type: TargetSchema,
      required: true,
    },

    age: Number,
    sex: String,
    height: Number,
    weight: Number,
    activityLevel: String,
    goalSpeed: String,
    region: String,
    gainOrLoss: String,

    preferences: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

/* -------------------- Model -------------------- */
const Preference =
  mongoose.models.Preference ||
  mongoose.model<IPreference>("Preference", PreferenceSchema);

export default Preference;
