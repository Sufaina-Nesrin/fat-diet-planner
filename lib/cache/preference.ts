import { cache } from "react";
import Preference from "@/models/Preference";
import Recipe from "@/models/Note";
import { Types } from "mongoose";

export const getPreferenceByUser = cache(async (userId: Types.ObjectId) => {
  return Preference.findOne({
    userId: new Types.ObjectId(userId),
  }).lean();
});

export const getRecipesByIds = cache(async (ids: Types.ObjectId[]) => {
  return Recipe.find({
    _id: { $in: ids.map(id => new Types.ObjectId(id)) },
  }).lean();
});
