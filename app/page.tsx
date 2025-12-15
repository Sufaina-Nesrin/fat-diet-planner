"use client";
import "./globals.css";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { Pencil, Printer } from "lucide-react";
import { CheckCircle2, Eye } from "lucide-react";
import { ShoppingCart, CalendarDays, Check } from "lucide-react";
import { useRouter } from "next/navigation";

type Profile = {
  age: number;
  sex: "male" | "female";
  height: number;
  weight: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  goalSpeed: "moderate" | "fast";
  preferences: string[];
  gainOrLoss: string;
  region?: string;
};

type MealType = "veg" | "non-veg" | "mixed";

type Meal = {
  time: string;
  title: string;
  description: string;
  type: MealType;
};




export default function DietPlanGenerator() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth", {
          method: "GET",
          credentials: "include",
        });

        if (res.ok) {
          router.replace("/");
        } else {
          router.replace("/login");
        }
      } catch (error) {
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);

  const [step, setStep] = useState<number>(1);
  const [profile, setProfile] = useState<Profile>({
    age: 28,
    sex: "female",
    height: 165,
    weight: 68,
    activityLevel: "light",
    goalSpeed: "moderate",
    preferences: ["veg"],
    region: "north",
    gainOrLoss: "loss",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);
  const [metrics, setMetrics] = useState<any | null>(null);
  const [calorieTargets, setCalorieTargets] = useState<any | null>(null);
  const [mealPlan, setMealPlan] = useState<any | null>(null);

  function updateField<K extends keyof Profile>(k: K, v: Profile[K]) {
    setProfile((prev) => ({ ...prev, [k]: v }));
  }

  async function handleGenerate(e?: React.FormEvent) {
    console.log("function called!");
    e?.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);
 

    try {
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      setResult(data);
      setMetrics(data?.metrics);
      setCalorieTargets(data?.calorieTargets);
      setMealPlan(data?.mealPlan);
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }
  const handleDelete = async() => {

      try {
        const res = await fetch("/api/preference", {
          method: "DELETE",
        });
    
        const data = await res.json();
    
        if (!res.ok) {
          alert(data.message || "Failed to delete");
          return;
        }

        setResult(null);
        setMetrics(null);
        setCalorieTargets(null);
        setMealPlan(null);
        setStep(1);
     
        router.replace("/");  
    
      } catch (error) {
   
      }
    
  }
  const [view, setView] = useState<"daily" | "weekly">("daily");
  const getTodayName = () =>
    new Date().toLocaleDateString("en-US", { weekday: "long" });

  const [selectedDay, setSelectedDay] = useState(getTodayName());
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [groceryList, setGroceryList] = useState<string[]>([]);

  const meals = mealPlan?.find((m: any) => m.day == selectedDay);

  useEffect(() => {
    if (view === "daily") {
      const dailyGrocery: string[] = [
        ...new Set(
          ["breakfast", "lunch", "dinner"].flatMap(
            (time) => meals?.[time]?.ingredientsListFlat ?? []
          )
        ),
      ];

      setGroceryList(dailyGrocery);
    } else if (view === "weekly") {
      const weeklyGrocery: string[] = Array.from(
        new Set(
          mealPlan?.flatMap((day: any) =>
            ["breakfast", "lunch", "dinner"].flatMap(
              (time) =>
                day?.[time]?.ingredientsListFlat?.map((i: string) =>
                  i.toLowerCase()
                ) ?? []
            )
          ) ?? []
        )
      ) as string[];

      setGroceryList(weeklyGrocery);
    }
  }, [view, mealPlan]);

  const badgeStyles = {
    vegetarian: "bg-green-100 text-green-700",
    nonveg: "bg-red-100 text-red-700",
    mixed: "bg-yellow-100 text-yellow-700",
  };

  function getBadgeStyleKey(
    dietType: string | undefined
  ): keyof typeof badgeStyles {
    if (!dietType) return "mixed";
    const normalized = dietType.replace(/[-_]/g, "").toLowerCase();
    if (normalized === "veg" || normalized === "vegetarian")
      return "vegetarian";
    if (
      normalized === "nonveg" ||
      normalized === "nonvegetarian" ||
      normalized === "non-veg"
    )
      return "nonveg";
    if (normalized === "mixed") return "mixed";
    return "mixed";
  }

  function TogglePreference({ pref }: { pref: string }) {
    const checked = profile.preferences.includes(pref);
    function toggle() {
      setProfile((prev) => ({
        ...prev,
        preferences: checked
          ? prev.preferences.filter((p) => p !== pref)
          : [...prev.preferences, pref],
      }));
    }
    return (
      <button
        onClick={toggle}
        type="button"
        className={`px-3 py-1 rounded-full border ${
          checked ? "bg-indigo-600 text-white" : "bg-white text-gray-700"
        } shadow-sm`}
      >
        {pref}
      </button>
    );
  }

  const items = groceryList;

  const handleLogout = async () => {
    await fetch("/api/auth", {
      method: "POST",
    });

    router.push("/login");
    router.refresh();
  };
  useEffect(() => {
    const fetchData = async () => {
      let res = await fetch("/api/preference", {
        method: "GET",
      });
      if (!res.ok){
        return
      }
      const data = await res.json();

      setResult(data?.data);
      setMetrics(data?.data?.metrics);
      setCalorieTargets(data?.calorieTargets);
      setMealPlan(data.data?.mealPlan);
      setProfile({
        age: data?.data?.age ?? "",
        sex: data?.data?.sex ?? "",
        height: data?.data?.height ?? "",
        weight: data?.data?.weight ?? "",
        activityLevel: data?.data?.activityLevel ?? "",
        goalSpeed: data?.data?.goalSpeed ?? "",
        region: data?.data?.region ?? "",
        preferences: data?.data?.preferences ?? [],
        gainOrLoss: data?.data?.gainOrLoss ?? "",
      });
      setStep(3);
    };
    fetchData();
  }, []);
 

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="w-full border-b border-gray-200">
        <div className="w-full mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-indigo-600">
              DietPlanner
            </span>
            <span className="hidden sm:inline text-sm text-gray-500">
              Fat-Loss & Meal Planning
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="
          px-4 py-2 text-sm font-medium
          text-gray-700
          rounded-lg
          border
          px-6 py-3
          text-3xl font-bold
          border-indigo-500
          hover:bg-gray-100
          transition"
              onClick={handleLogout}
            >
              Logout
            </button>

            <button
              className="
          px-4 py-2 text-sm font-medium
          text-white
          px-6 py-3
          text-3xl font-bold
          bg-indigo-600
          rounded-lg
          hover:bg-indigo-700
          transition
          shadow-sm

        "
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto bg-grau-100 rounded-2xl shadow-lg mt-9 overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/3 p-6 bg-gradient-to-b from-indigo-600 to-indigo-500 text-white">
            <h1 className="text-2xl font-bold mb-2">Fat-Loss Diet Planner</h1>
            <p className="text-sm opacity-90 mb-4">
              Enter a few details and get a 7-day Indian food focused fat-loss
              plan.
            </p>
            <div className="space-y-2">
              <div className="text-xs uppercase opacity-80">Step</div>
              <div className="flex space-x-2">
                <div
                  className={`px-2 py-1 rounded ${
                    step === 1
                      ? "bg-white text-indigo-600 font-semibold"
                      : "bg-indigo-700/30"
                  }`}
                >
                  Profile
                </div>
                <div
                  className={`px-2 py-1 rounded ${
                    step === 2
                      ? "bg-gray-100text-indigo-600 font-semibold"
                      : "bg-indigo-700/30"
                  }`}
                >
                  Review
                </div>
                <div
                  className={`px-2 py-1 rounded ${
                    step === 3
                      ? "bg-gray-100 text-indigo-600 font-semibold"
                      : "bg-indigo-700/30"
                  }`}
                >
                  Results
                </div>
              </div>
            </div>

            <div className="mt-6 text-sm space-y-3">
              <div>
                <strong>BMR:</strong> {metrics?.bmr ?? "—"}
              </div>
              <div>
                <strong>TDEE:</strong> {metrics?.tdee ?? "—"}
              </div>
              <div>
                <strong>Target kcal/day:</strong> {metrics?.kcalPerDay ?? "—"}
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={() => {
                  setStep(1);
                  setResult(null);
                  setError(null);
                }}
                className="text-sm px-3 py-2 bg-white text-indigo-600 rounded-lg shadow-sm"
              >
                Edit Profile
              </button>
            </div>
          </div>

          <div className="md:flex-1 p-6">
            {step === 1 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(2);
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Age
                    </span>
                    <input
                      type="number"
                      value={profile.age}
                      onChange={(e) =>
                        updateField("age", Number(e.target.value))
                      }
                      className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-2 focus:ring-indigo-300 text-gray-700"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Sex
                    </span>
                    <select
                      value={profile.sex}
                      onChange={(e) =>
                        updateField("sex", e.target.value as any)
                      }
                      className="mt-1 block w-full rounded-md border-gray-200 text-gray-700"
                    >
                      <option value="female" className="text-gray-700">
                        Female
                      </option>
                      <option value="male" className="text-gray-700">
                        Male
                      </option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Height (cm)
                    </span>
                    <input
                      type="number"
                      value={profile?.height}
                      onChange={(e) =>
                        updateField("height", Number(e.target.value))
                      }
                      className="mt-1 block w-full rounded-md border-gray-200 text-gray-700"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Weight (kg)
                    </span>
                    <input
                      type="number"
                      value={profile.weight}
                      onChange={(e) =>
                        updateField("weight", Number(e.target.value))
                      }
                      className="mt-1 block w-full rounded-md border-gray-200 text-gray-700"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Gain/Loss
                    </span>
                    <select
                      value={profile.gainOrLoss}
                      onChange={(e) =>
                        updateField("gainOrLoss", e.target.value as any)
                      }
                      className="mt-1 block w-full rounded-md border-gray-200 text-gray-700"
                    >
                      <option value="gain" className="text-gray-700">
                        Gain
                      </option>
                      <option value="loss" className="text-gray-700">
                        Loss
                      </option>
                    </select>
                  </label>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2 text-gray-700">
                    Activity level
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "sedentary",
                      "light",
                      "moderate",
                      "active",
                      "very_active",
                    ].map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => updateField("activityLevel", a as any)}
                        className={`px-3 py-1 rounded ${
                          profile.activityLevel === a
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {a.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2 text-gray-700">
                    Goal speed
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateField("goalSpeed", "moderate")}
                      className={`px-3 py-1 rounded ${
                        profile.goalSpeed === "moderate"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      Moderate
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField("goalSpeed", "fast")}
                      className={`px-3 py-1 rounded ${
                        profile.goalSpeed === "fast"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      Fast
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2">Preferences</div>
                  <div className="flex gap-2 flex-wrap">
                    <TogglePreference pref="veg" />
                    <TogglePreference pref="non-veg" />
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-2 text-gray-700">
                    Region
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateField("region", "south")}
                      className={`px-3 py-1 rounded ${
                        profile?.region === "south"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      South
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField("region", "north")}
                      className={`px-3 py-1 rounded ${
                        profile?.region === "north"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      North
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">Step 1 of 2</div>
                  <div className="space-x-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-indigo-500">
                  Review & generate
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded">
                    <div className="text-sm text-gray-800 font-bold">
                      Profile
                    </div>
                    <div className="mt-2 space-y-1 text-gray-500">
                      <div>Age: {profile.age}</div>
                      <div>Sex: {profile.sex}</div>
                      <div>Height: {profile.height} cm</div>
                      <div>Weight: {profile.weight} kg</div>
                      <div>Activity: {profile.activityLevel}</div>
                      <div>Goal: {profile.goalSpeed}</div>
                      <div>Preferences: {profile?.preferences.join(", ")}</div>
                    </div>
                  </div>

                  <div className="p-4 border rounded">
                    <div className="text-sm text-gray-700 text-bold">
                      Options
                    </div>
                    <div className="mt-3">
                      <p className="text-sm text-gray-500">
                        The generated plan will use Indian foods and try to
                        match calories to within ±5%.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded border border-indigo-500 text-indigo-500 font-semibold"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="px-4 py-2 bg-indigo-600 text-white rounded"
                  >
                    {loading ? "Generating..." : "Generate 7-day Plan"}
                  </button>
                </div>

                {error && <div className="text-red-600">{error}</div>}
              </div>
            )}

            {step === 3 && result && (
              <div className="flex items-center justify-center">
                <div
                  className="
        relative w-full max-w-md
  
       
        animate-success-pop
      "
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-indigo-100">
                    <CheckCircle2 className="w-10 h-10 text-indigo-600" />
                  </div>

                  <div className="mt-4 text-center space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Generated Successfully
                    </h3>
                    <p className="text-sm text-gray-600">
                      Your meal plan has been created and is ready to use.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {step !== 3 && (
              <div className="mt-6 text-xs text-gray-400">
                Your data is processed locally in the browser and sent to
                /api/generate-plan for computation. Replace the endpoint with
                your serverless function URL if needed.
              </div>
            )}
          </div>
        </div>
      </div>
      {step === 3 && (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 print:p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
              Meal Planner
            </h2>

            <div className="flex gap-2">
            <button
                onClick={() => handleDelete()}
                className="px-4 py-2 text-sm bg-red-500 rounded-lg hover:bg-gray-300 text-gray-100 font-bold"
              >
                Delete
              </button>
              <button
                onClick={() => setView(view === "daily" ? "weekly" : "daily")}
                className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300 text-gray-800 font-bold"
              >
                {view === "daily" ? "Weekly View" : "Daily View"}
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 text-sm
             bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Printer size={16} />
                Print
              </button>
            </div>
          </div>

          {view === "weekly" && (
            <div className="flex gap-2 mb-6 overflow-x-auto print:hidden">
              {[
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ].map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium
               ${
                 selectedDay === day
                   ? "bg-blue-600 text-white"
                   : "bg-gray-100 text-gray-700"
               }`}
                >
                  {day}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-4" id="print-area">
            {meals?.breakfast && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="sm:w-32 font-semibold text-blue-600">
                  {meals?.breakfast?.time ?? "7:30 AM"}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-gray-900">
                      {meals?.breakfast?.name}
                    </h3>

                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        badgeStyles[
                          getBadgeStyleKey(meals?.breakfast?.dietType)
                        ]
                      }`}
                    >
                      {meals?.breakfast?.dietType?.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mt-1">
                    {meals?.breakfast?.ingredientsListFlat
                      ?.map((l: any) => l)
                      .join(",")}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
                    <span
                      className="inline-flex items-center px-3 py-1 rounded-full
      bg-blue-50 text-blue-700 font-medium"
                    >
                      {meals?.breakfast?.calories} kcal
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <span className="text-gray-500">Cooking:</span>
                      <span className="font-medium">
                        {meals?.breakfast?.cookingTimeMin} min
                      </span>
                    </span>

                    {/* Cost */}
                    <span className="inline-flex items-center gap-1"></span>
                  </div>
                </div>
              </div>
            )}

            {meals?.lunch && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="sm:w-32 font-semibold text-blue-600">
                  {meals?.lunch?.time ?? "1:30 PM"}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-gray-900">
                      {meals?.lunch?.name}
                    </h3>

                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        badgeStyles[getBadgeStyleKey(meals?.lunch?.dietType)]
                      }`}
                    >
                      {meals?.lunch?.dietType?.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mt-1">
                    {meals?.lunch?.ingredientsListFlat
                      ?.map((l: any) => l)
                      .join(",")}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
                    <span
                      className="inline-flex items-center px-3 py-1 rounded-full
      bg-blue-50 text-blue-700 font-medium"
                    >
                      {meals?.lunch?.calories} kcal
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <span className="text-gray-500">Cooking:</span>
                      <span className="font-medium">
                        {meals?.lunch?.cookingTimeMin} min
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1"></span>
                  </div>
                </div>
              </div>
            )}

            {meals?.dinner && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="sm:w-32 font-semibold text-blue-600">
                  {meals?.dinner?.time ?? "8:00 PM"}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-gray-900">
                      {meals?.dinner?.name}
                    </h3>

                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        badgeStyles[getBadgeStyleKey(meals?.dinner?.dietType)]
                      }`}
                    >
                      {meals?.dinner?.dietType?.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mt-1">
                    {meals?.dinner?.ingredientsListFlat
                      ?.map((l: any) => l)
                      .join(",")}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
                    <span
                      className="inline-flex items-center px-3 py-1 rounded-full
      bg-blue-50 text-blue-700 font-medium"
                    >
                      {meals?.dinner?.calories} kcal
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <span className="text-gray-500">Cooking:</span>
                      <span className="font-medium">
                        {meals?.dinner?.cookingTimeMin} min
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1"></span>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 shadow-sm border ">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Grocery List
                    </h3>
                    <p className="text-xs text-gray-500">
                      Items required for your meals
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {items.map((item, index) => (
                    <span
                      key={index}
                      className="
              px-4 py-1.5
              rounded-full
              text-sm font-medium
              text-blue-700
              border border-blue-100 dark:border-blue-800
              hover:scale-105 transition-transform
            "
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {editingMeal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 print:hidden">
              <div className="bg-white rounded-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-semibold mb-4">Edit Meal</h3>

                <input
                  defaultValue={editingMeal.description}
                  className="w-full border rounded-lg p-2 mb-4"
                />

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setEditingMeal(null)}
                    className="px-4 py-2 bg-gray-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setEditingMeal(null)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
